const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '..', '..', '.env') });
const mysql = require('mysql2/promise');

const WEIGHTS = { view: 1, detail: 2, add_to_cart: 4, purchase: 8, wishlist: 3, click_reco: 2, search_query: 1 };
const HALF_LIFE_DAYS = 30;
const LAMBDA = Math.log(2) / HALF_LIFE_DAYS;

function decayFromDays(days) { return Math.exp(-LAMBDA * Math.max(0, days)); }

(async function main() {
  console.log("--- START: BUILD USER CATEGORY PROFILES ---");
  const conn = await mysql.createConnection({
    host: process.env.MYSQL_HOST, port: process.env.MYSQL_PORT,
    user: process.env.MYSQL_USER, password: process.env.MYSQL_PASSWORD,
    database: process.env.MYSQL_DATABASE, multipleStatements: true
  });

  // Chỉ lấy thông tin Category
  const [events] = await conn.execute(`
    SELECT e.user_id, e.event_type, TIMESTAMPDIFF(DAY, e.created_at, NOW()) AS age_days, p.category_id
    FROM user_event e
    JOIN product p ON p.product_id = e.product_id
    WHERE e.user_id IS NOT NULL AND p.category_id IS NOT NULL
      AND e.created_at >= NOW() - INTERVAL 365 DAY
  `);

  const catAgg = new Map();
  for (const r of events) {
    const type = (r.event_type || '').toLowerCase().trim();
    const w = (WEIGHTS[type] || 0) * decayFromDays(Number(r.age_days || 0));
    if (!w) continue;
    
    const key = `${r.user_id}:${r.category_id}`;
    catAgg.set(key, (catAgg.get(key) || 0) + w);
  }

  if (catAgg.size > 0) {
    const rows = [];
    const now = new Date();
    for (const [k, score] of catAgg.entries()) {
      const [uid, cid] = k.split(':').map(Number);
      rows.push([uid, cid, score, now]);
    }
    
    const CHUNK = 1000;
    for (let i=0; i<rows.length; i+=CHUNK){
      const slice = rows.slice(i, i+CHUNK);
      const placeholders = slice.map(()=>'(?,?,?,?)').join(',');
      await conn.execute(
        `INSERT INTO user_profile_category (user_id, category_id, score, updated_at)
         VALUES ${placeholders}
         ON DUPLICATE KEY UPDATE score=VALUES(score), updated_at=VALUES(updated_at)`,
        slice.flat()
      );
    }
    console.log(` Đã cập nhật ${catAgg.size} dòng vào bảng user_profile_category.`);
  } else {
    console.log(" Không có dữ liệu category nào được tính.");
  }
  await conn.end();
})();