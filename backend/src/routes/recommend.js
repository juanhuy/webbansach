// src/routes/recommend.js
const router = require('express').Router();
const mysql = require('mysql2/promise');
const { blobToF32 } = require('../utils/vecio');
const { topK } = require('../utils/knn');
const { loadProductIndex, getProductIndex } = require('../services/embeddingIndex');

// Lazy load index lần đầu
let LOADED = false;
async function ensureIndex() {
  if (!LOADED) {
    const info = await loadProductIndex();
    console.log('[recommend] product index loaded:', info); // { size, dim }
    LOADED = true;
  }
}

// tiện ích: ép và kẹp limit
function parseLimit(q) {
  const n = Number(q);
  if (!Number.isFinite(n)) return 20;
  return Math.max(1, Math.min(50, Math.floor(n)));
}

// (1) Gợi ý theo sản phẩm tương tự
router.get('/similar/:productId', async (req, res) => {
  try {
    await ensureIndex();

    const pid = Number(req.params.productId);
    if (!Number.isFinite(pid)) {
      return res.status(400).json({ success: false, error: 'invalid productId' });
    }
    const limit = parseLimit(req.query.limit);

    const { PRODUCT_INDEX, getById, DIM } = getProductIndex();
    if (!Array.isArray(PRODUCT_INDEX) || PRODUCT_INDEX.length === 0) {
      return res.json({ success: true, items: [], message: 'product index is empty' });
    }

    // Lấy vector của sản phẩm gốc
    const base = typeof getById === 'function'
      ? getById(pid)
      : PRODUCT_INDEX.find(x => Number(x.id) === pid);

    if (!base || !base.vec || (DIM && base.vec.length !== DIM)) {
      // Không trả 404 để UI không gãy; cho phép FE fallback category/trending
      return res.json({ success: true, items: [], message: 'product embedding not found in RAM index' });
    }

    const exclude = new Set([pid]);
    const recs = topK(base.vec, PRODUCT_INDEX, limit, exclude); // [{id, score}]
    return res.json({ success: true, items: recs });
  } catch (e) {
    console.error('[recommend/similar] error:', e);
    return res.status(500).json({ success: false, error: e.message });
  }
});
// src/routes/recommend.js
router.post('/reload', async (req, res) => {
  try {
    const info = await loadProductIndex();
    console.log('[recommend] reloaded:', info); // mong đợi size=12
    return res.json({ success: true, ...info });
  } catch (e) {
    return res.status(500).json({ success:false, error:e.message });
  }
});

// (2) Gợi ý cá nhân hóa theo user_embedding
// (2) Gợi ý cá nhân hóa theo user_embedding
router.get('/for-user/:userId', async (req, res) => {
  const userId = Number(req.params.userId);
  if (!Number.isFinite(userId)) {
    return res.status(400).json({ success: false, error: 'invalid userId' });
  }

  try {
    await ensureIndex();
    const limit = parseLimit(req.query.limit);

    const db = await mysql.createConnection({
      host: process.env.MYSQL_HOST,
      port: process.env.MYSQL_PORT,
      user: process.env.MYSQL_USER,
      password: process.env.MYSQL_PASSWORD,
      database: process.env.MYSQL_DATABASE,
    });

    try {
      // Lấy user embedding
      const [rows] = await db.execute(
        'SELECT dim, vec FROM user_embedding WHERE user_id = ?',
        [userId]
      );

      if (!rows.length) {
        return res.json({
          success: true,
          items: [],
          message: 'no user_embedding yet — fallback to similar/trending',
        });
      }

      const dim = Number(rows[0].dim);
      const uvec = blobToF32(rows[0].vec);
      if (!uvec || (dim && uvec.length !== dim)) {
        return res.json({
          success: true,
          items: [],
          message: 'user embedding corrupted or dim mismatch',
        });
      }

      // ✅ Exclude sản phẩm đã mua: JOIN qua product_inventory để lấy product_id
      const [bought] = await db.execute(
        `SELECT DISTINCT pi.product_id
         FROM order_item oi
         JOIN \`order\` o ON o.order_id = oi.order_id
         JOIN product_inventory pi ON pi.inventory_id = oi.inventory_id
         WHERE o.user_id = ? AND o.status = 'delivered'`,
        [userId]
      );
      const exclude = new Set(
        (bought || []).map(r => Number(r.product_id)).filter(Number.isFinite)
      );

      // Lấy index sản phẩm trong RAM
      const { PRODUCT_INDEX, DIM: INDEX_DIM } = getProductIndex();
      if (!Array.isArray(PRODUCT_INDEX) || PRODUCT_INDEX.length === 0) {
        return res.json({ success: true, items: [], message: 'product index is empty' });
      }

      // ✅ Guard dim mismatch để dễ debug
      if (uvec.length !== INDEX_DIM) {
        return res.json({
          success: false,
          items: [],
          message: `dim mismatch: user=${uvec.length} index=${INDEX_DIM}`,
        });
      }

      // TopK theo cosine
      const recs = topK(uvec, PRODUCT_INDEX, limit, exclude); // [{id, score}]
      return res.json({ success: true, items: recs });
    } finally {
      await db.end();
    }
  } catch (e) {
    console.error('[recommend/for-user] error:', e);
    return res.status(500).json({ success: false, error: e.message });
  }
});


module.exports = router;
