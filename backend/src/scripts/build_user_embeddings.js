// scripts/build_user_embeddings.js
// ✅ Nạp .env dựa trên vị trí file, không phụ thuộc thư mục chạy lệnh
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '..', '..', '.env') });

const mysql = require('mysql2/promise');
const { blobToF32, arrToBlob, l2 } = require('../utils/vecio');

const MODEL = 'cbf-tfidf-v1';
const W = { purchase: 3, cart: 2, fav: 1.5, view: 1 };

(async () => {
  // Đọc env với fallback cho cả hai cách đặt tên
  const MYSQL_HOST = process.env.MYSQL_HOST || process.env.DB_HOST || 'localhost';
  const MYSQL_PORT = Number(process.env.MYSQL_PORT || process.env.DB_PORT || 3306);
  const MYSQL_USER = process.env.MYSQL_USER || process.env.DB_USER;
  const MYSQL_PASSWORD = process.env.MYSQL_PASSWORD ?? process.env.DB_PASSWORD ?? '';
  const MYSQL_DATABASE = process.env.MYSQL_DATABASE || process.env.DB_NAME;

  if (!MYSQL_USER || !MYSQL_DATABASE) {
    throw new Error(
      `Missing DB envs. Got MYSQL_USER="${MYSQL_USER}" MYSQL_DATABASE="${MYSQL_DATABASE}". ` +
      `Check your .env at ${path.resolve(__dirname, '..', '.env')}`
    );
  }

  const db = await mysql.createConnection({
    host: MYSQL_HOST,
    port: MYSQL_PORT,
    user: MYSQL_USER,
    password: MYSQL_PASSWORD, // '' nếu không đặt mật khẩu
    database: MYSQL_DATABASE,
  });

  const [users] = await db.execute(`SELECT DISTINCT user_id FROM user_event`);
  for (const u of users) {
    const [evs] = await db.execute(
      `SELECT product_id, event_type
       FROM user_event
       WHERE user_id = ?
       ORDER BY created_at DESC
       LIMIT 200`,
      [u.user_id]
    );
    if (!evs.length) continue;

    const ids = [...new Set(evs.map((e) => e.product_id))];
    if (!ids.length) continue;

    const placeholders = ids.map(() => '?').join(',');
    const [embs] = await db.query(
      `SELECT product_id, dim, vec
       FROM product_embedding
       WHERE product_id IN (${placeholders})`,
      ids
    );
    if (!embs.length) continue;

    const dim = embs[0].dim;
    const map = new Map(embs.map((r) => [r.product_id, blobToF32(r.vec)]));
    const acc = new Float32Array(dim);
    let used = 0;

    evs.forEach((e, idx) => {
      const v = map.get(e.product_id);
      if (!v) return;
      const decay = Math.pow(0.97, idx);
      const w = (W[e.event_type] || 0.5) * decay;
      for (let i = 0; i < dim; i++) acc[i] += w * v[i];
      used++;
    });

    if (!used) continue;

    const uv = l2(acc);
    await db.execute(
      `INSERT INTO user_embedding(user_id, model, dim, vec)
       VALUES (?,?,?,?)
       ON DUPLICATE KEY UPDATE
         model=VALUES(model),
         dim=VALUES(dim),
         vec=VALUES(vec),
         updated_at=CURRENT_TIMESTAMP`,
      [u.user_id, MODEL, uv.length, arrToBlob(uv)]
    );
  }

  console.log('✅ OK user embeddings updated');
  await db.end();
})().catch((err) => {
  console.error('❌ Script failed:', err);
  process.exit(1);
});
