const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '..', '..', '.env') });

const mysql = require('mysql2/promise');
const { blobToF32, arrToBlob, l2 } = require('../utils/vecio');

const MODEL = 'cbf-tfidf-v1';

// Trọng số hành vi (Key phải viết thường)
const W = {
  purchase: 3,
  add_to_cart: 2,
  favorite: 1.5,
  wishlist: 1.5,
  detail: 1.2,
  view: 1,
  click_reco: 0.5,
};

(async () => {
  console.log("--- BẮT ĐẦU TÍNH TOÁN USER VECTOR ---");

  // 1. Kết nối DB
  const MYSQL_HOST = process.env.MYSQL_HOST || process.env.DB_HOST || 'localhost';
  const MYSQL_PORT = Number(process.env.MYSQL_PORT || process.env.DB_PORT || 3306);
  const MYSQL_USER = process.env.MYSQL_USER || process.env.DB_USER;
  const MYSQL_PASSWORD = process.env.MYSQL_PASSWORD ?? process.env.DB_PASSWORD ?? '';
  const MYSQL_DATABASE = process.env.MYSQL_DATABASE || process.env.DB_NAME;

  if (!MYSQL_USER || !MYSQL_DATABASE) {
    throw new Error(`Thiếu cấu hình DB trong .env`);
  }

  const db = await mysql.createConnection({
    host: MYSQL_HOST,
    port: MYSQL_PORT,
    user: MYSQL_USER,
    password: MYSQL_PASSWORD,
    database: MYSQL_DATABASE,
  });

  // 2. Lấy danh sách User có hoạt động
  const [users] = await db.execute(`SELECT DISTINCT user_id FROM user_event`);
  console.log(`[INFO] Tìm thấy ${users.length} user có hoạt động.`);
  
  let updatedUsers = 0;
  let skippedUsers = 0;

  for (const u of users) {
    // Lấy 200 hành động gần nhất
    const [evs] = await db.execute(
      `SELECT product_id, event_type
       FROM user_event
       WHERE user_id = ?
       ORDER BY created_at DESC
       LIMIT 200`,
      [u.user_id]
    );
    if (!evs.length) {
        skippedUsers++;
        continue;
    }

    // Lấy danh sách ID sản phẩm duy nhất
    const ids = [...new Set(evs.map((e) => e.product_id))];
    if (!ids.length) continue;

    const placeholders = ids.map(() => '?').join(',');
    
    // Lấy Vector của các sản phẩm đó
    const [embs] = await db.query(
      `SELECT product_id, dim, vec
       FROM product_embedding
       WHERE product_id IN (${placeholders})`,
       ids
    );
    
    if (!embs.length) {
        // console.log(`[User ${u.user_id}] Không tìm thấy vector sản phẩm nào (có thể chưa chạy build_product).`);
        continue;
    }

    // Map: product_id -> Vector Array
    const dim = Number(embs[0].dim);
    const pmap = new Map(embs.map((r) => [r.product_id, blobToF32(r.vec)]));

    // Tính toán cộng dồn vector
    const acc = new Float32Array(dim);
    let usedEvents = 0;

    evs.forEach((e, idx) => {
      const v = pmap.get(e.product_id);
      
      // Bỏ qua nếu sản phẩm này chưa có vector hoặc sai chiều
      if (!v || v.length !== dim) return; 

      // 🔥 FIX: Ép về chữ thường để so sánh trọng số
      const type = (e.event_type || '').toLowerCase().trim();
      
      // Nếu không khớp key nào trong W, mặc định lấy 0.5 (hoặc 0 để bỏ qua)
      const weightBase = W[type] || 0.5; 

      // Decay: Hành động càng cũ càng ít quan trọng
      const decay = Math.pow(0.97, idx);
      const w = weightBase * decay;

      // Cộng vector
      for (let i = 0; i < dim; i++) acc[i] += w * v[i];
      usedEvents++;
    });

    if (!usedEvents) {
        continue;
    }

    // Chuẩn hóa Vector (L2 Norm)
    const uv = l2(acc);

    // Lưu vào DB
    await db.execute(
      `INSERT INTO user_embedding(user_id, model, dim, vec, updated_at)
       VALUES (?,?,?,?, CURRENT_TIMESTAMP)
       ON DUPLICATE KEY UPDATE
         model=VALUES(model),
         dim=VALUES(dim),
         vec=VALUES(vec),
         updated_at=CURRENT_TIMESTAMP`,
      [u.user_id, MODEL, uv.length, arrToBlob(uv)]
    );

    updatedUsers++;
  }

  console.log(`✅ HOÀN TẤT: Đã cập nhật vector cho ${updatedUsers} user.`);
  if (users.length - updatedUsers > 0) {
      console.log(`⚠️  Bỏ qua ${users.length - updatedUsers} user (Do thiếu dữ liệu vector sản phẩm hoặc không có event hợp lệ).`);
  }
  
  await db.end();
})().catch((err) => {
  console.error('❌ Script failed:', err);
  process.exit(1);
});