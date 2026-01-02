const router = require('express').Router();
const mysql = require('mysql2/promise');
const path = require('path');
const { exec } = require('child_process');
const { blobToF32 } = require('../utils/vecio');
const { topK } = require('../utils/knn');
const { loadProductIndex, getProductIndex } = require('../services/embeddingIndex');
const { auth, adminOnly } = require('../middlewares/auth');

// 1. Config DB Pool
const dbPool = mysql.createPool({
  host: process.env.MYSQL_HOST,
  port: process.env.MYSQL_PORT,
  user: process.env.MYSQL_USER,
  password: process.env.MYSQL_PASSWORD,
  database: process.env.MYSQL_DATABASE,
  waitForConnections: true, connectionLimit: 10,
});

// Lazy load
let LOADED = false;
async function ensureIndex() {
  if (!LOADED) {
    await loadProductIndex();
    LOADED = true;
  }
}

// Hàm phụ trợ: Giới hạn số lượng trả về (Bảo vệ Server)
function parseLimit(val, defaultVal = 12) {
    const n = Number(val);
    if (!Number.isFinite(n) || n <= 0) return defaultVal;
    return Math.min(n, 50); // Tối đa 50 sản phẩm 1 lần
}

// 2. HÀM LẤY CHI TIẾT SẢN PHẨM
async function hydrateProducts(recommendations) {
  if (!recommendations.length) return [];
  
  // Lấy danh sách ID
  const ids = recommendations.map(r => r.product_id);
  const placeholders = ids.map(() => '?').join(',');

  try {
    const query = `
      SELECT p.product_id, p.name, p.small_image, 
             COALESCE(v.price_min, 0) AS price 
      FROM product p
      LEFT JOIN v_product_price v ON p.product_id = v.product_id
      WHERE p.product_id IN (${placeholders})
    `;
    const [rows] = await dbPool.execute(query, ids);
    
    // Map lại để giữ đúng thứ tự sắp xếp của AI (Quan trọng)
    return recommendations.map(rec => {
      const info = rows.find(r => r.product_id === rec.product_id);
      return info ? { ...info, score: rec.score } : null;
    }).filter(item => item !== null);
  } catch (error) { 
    console.error('[Hydrate Error]', error);
    return []; 
  }
}

// 3. Hàm chạy script (Cross-platform)
const runScript = (scriptName) => {
  return new Promise((resolve, reject) => {
    // Tự động xử lý đường dẫn tương đối
    const scriptPath = path.join(__dirname, '..', 'scripts', scriptName);
    console.log(`[System] Executing: ${scriptPath}`);
    
    exec(`node "${scriptPath}"`, (error, stdout, stderr) => {
      if (error) {
        console.error(`[Script Error] ${scriptName}:`, error.message);
        return reject(error);
      }
      if (stderr) console.warn(`[Script Warn]`, stderr);
      console.log(`[Script OK]`, stdout);
      resolve(stdout);
    });
  });
};

// ==================================================================
// API 1: RELOAD (Admin Only)
// ==================================================================
router.post('/reload', auth, adminOnly, async (req, res) => {
  try {
    console.log('--- [AI] Bắt đầu cập nhật ---');
    await runScript('build_product_embeddings.js');
    await runScript('build_user_embeddings.js'); // Đảm bảo tên file này đúng
    await runScript('build_user_profiles.js');
    const info = await loadProductIndex();
    console.log('--- [AI] Cập nhật hoàn tất ---');
    return res.json({ success: true, ...info });
  } catch (e) {
    return res.status(500).json({ success: false, error: e.message });
  }
});

// ==================================================================
// API 2: GỢI Ý CHO USER (Personalized)
// ==================================================================
router.get('/for-user/:userId', async (req, res) => {
  try {
    await ensureIndex();
    const userId = Number(req.params.userId);
    const limit = parseLimit(req.query.limit, 12);

    if (isNaN(userId)) {
        return res.status(400).json({ success: false, error: 'Invalid User ID' });
    }

    const [rows] = await dbPool.execute('SELECT dim, vec FROM user_embedding WHERE user_id = ?', [userId]);
    
    // Nếu chưa có vector -> Trả về rỗng (Frontend sẽ dùng Fallback)
    if (!rows.length) {
        // console.log(`[AI] User ${userId} - Cold start (No vector)`);
        return res.json({ success: true, data: [], message: 'Cold start' });
    }

    const uvec = blobToF32(rows[0].vec);
    let exclude = new Set();
    
    // Lọc bỏ sản phẩm đã mua (Tránh gợi ý lại cái vừa mua)
    try {
      const [bought] = await dbPool.execute(
         `SELECT DISTINCT pi.product_id FROM order_item oi 
          JOIN \`order\` o ON o.order_id = oi.order_id 
          JOIN product_inventory pi ON pi.inventory_id = oi.inventory_id
          WHERE o.user_id = ? AND o.status = 'delivered'`, [userId]
      );
      if (bought.length > 0) bought.forEach(x => exclude.add(x.product_id));
    } catch (err) {}

    const { PRODUCT_INDEX } = getProductIndex();
    const rawRecs = topK(uvec, PRODUCT_INDEX, limit, exclude);
    const data = await hydrateProducts(rawRecs);

    return res.json({ success: true, data });
  } catch (e) {
    console.error('[For-User Error]', e);
    return res.status(500).json({ success: false, error: e.message });
  }
});

// ==================================================================
// API 3: SẢN PHẨM TƯƠNG TỰ (Item-to-Item)
// ==================================================================
router.get('/similar/:productId', async (req, res) => {
  try {
    await ensureIndex();
    const productId = Number(req.params.productId);
    const limit = parseLimit(req.query.limit, 6);

    if (isNaN(productId)) {
        return res.status(400).json({ success: false, error: 'Invalid Product ID' });
    }

    const { PRODUCT_INDEX } = getProductIndex();
    
    // 1. Tìm vector của sản phẩm gốc
    const sourceItem = PRODUCT_INDEX.find(item => item.id === productId);

    if (!sourceItem) {
      console.log(`[AI] Product ${productId} not in index (New product?)`);
      return res.json({ success: true, data: [], message: 'Product not in index' });
    }

    // 2. Tìm Top K (Trừ chính nó ra)
    const exclude = new Set([productId]);
    const rawRecs = topK(sourceItem.vec, PRODUCT_INDEX, limit, exclude);

    // 3. Lấy chi tiết
    const data = await hydrateProducts(rawRecs);

    return res.json({ success: true, data });

  } catch (e) {
    console.error('[Similar Error]', e);
    return res.status(500).json({ success: false, error: e.message });
  }
});

module.exports = router;