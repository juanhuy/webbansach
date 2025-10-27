// src/scripts/build_user_profiles.js
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '..', '..', '.env') });

const mysql = require('mysql2/promise');
const { f32ToBlob } = require('../utils/vecio');

const WEIGHTS = { view:1, detail:2, add_to_cart:4, purchase:8, wishlist:3, click_reco:2, search_query:1 };
const HALF_LIFE_DAYS = 30;
const LAMBDA = Math.log(2) / HALF_LIFE_DAYS;

function decayFromDays(days) {
  return Math.exp(-LAMBDA * Math.max(0, days));
}

function l2normInPlace(v) {
  let s = 0.0;
  for (let i=0;i<v.length;i++) s += v[i]*v[i];
  const n = Math.sqrt(s) || 1.0;
  for (let i=0;i<v.length;i++) v[i] /= n;
  return v;
}

(async function main(){
  const conn = await mysql.createConnection({
    host: process.env.MYSQL_HOST,
    port: process.env.MYSQL_PORT,
    user: process.env.MYSQL_USER,
    password: process.env.MYSQL_PASSWORD,
    database: process.env.MYSQL_DATABASE,
    multipleStatements: true,
  });

  // 1) Lấy sự kiện 90 ngày gần nhất, join product -> category
  const [events] = await conn.execute(`
    SELECT
      e.user_id, e.product_id, e.event_type,
      TIMESTAMPDIFF(DAY, e.created_at, NOW()) AS age_days,
      p.category_id,
      pe.dim AS dim, pe.vec AS pvec
    FROM user_event e
    JOIN product p       ON p.product_id = e.product_id
    JOIN product_embedding pe ON pe.product_id = e.product_id
    WHERE e.user_id IS NOT NULL
      AND e.created_at >= NOW() - INTERVAL 90 DAY
      AND e.event_type IN ('view','detail','add_to_cart','purchase','wishlist','click_reco')
  `);

  // 2) Tích luỹ profile theo user
  const catAgg = new Map();        // key `${uid}:${cid}` -> score
  const embAgg = new Map();        // key uid -> { sum: Float64Array, wsum: number, dim }

  for (const r of events) {
    const wBase = WEIGHTS[r.event_type] || 0;
    if (!wBase) continue;
    const w = wBase * decayFromDays(Number(r.age_days || 0));

    // category score
    const key = `${r.user_id}:${r.category_id}`;
    catAgg.set(key, (catAgg.get(key) || 0) + w);

    // embedding weighted sum
    const dim = Number(r.dim);
    const f32 = new Float32Array(Buffer.from(r.pvec)); // vec đã là BLOB Float32
    // đảm bảo đúng dim
    if (f32.length !== dim) continue;

    let slot = embAgg.get(r.user_id);
    if (!slot) {
      slot = { sum: new Float64Array(dim), wsum: 0, dim };
      embAgg.set(r.user_id, slot);
    }
    for (let i=0;i<dim;i++) slot.sum[i] += f32[i] * w;
    slot.wsum += w;
  }

  // 3) Ghi user_profile_category (UPSERT)
  const now = new Date();
  if (catAgg.size) {
    const rows = [];
    for (const [k, score] of catAgg.entries()) {
      const [uid, cid] = k.split(':').map(Number);
      rows.push([uid, cid, score, now]);
    }
    // chunk insert
    const CHUNK = 1000;
    for (let i=0;i<rows.length;i+=CHUNK){
      const slice = rows.slice(i, i+CHUNK);
      const placeholders = slice.map(()=>'(?,?,?,?)').join(',');
      await conn.execute(
        `INSERT INTO user_profile_category (user_id, category_id, score, updated_at)
         VALUES ${placeholders}
         ON DUPLICATE KEY UPDATE score=VALUES(score), updated_at=VALUES(updated_at)`,
        slice.flat()
      );
    }
  }

  // 4) Tính và ghi user_embedding (UPSERT)
  for (const [uid, slot] of embAgg.entries()) {
    if (slot.wsum <= 0) continue;
    const f32 = new Float32Array(slot.sum.length);
    for (let i=0;i<f32.length;i++) f32[i] = slot.sum[i] / slot.wsum;
    l2normInPlace(f32);
    await conn.execute(
      `INSERT INTO user_embedding (user_id, dim, vec, updated_at)
       VALUES (?,?,?,?)
       ON DUPLICATE KEY UPDATE dim=VALUES(dim), vec=VALUES(vec), updated_at=VALUES(updated_at)`,
      [uid, f32.length, f32ToBlob(f32), now]
    );
  }

  await conn.end();
  console.log(`[profiles] updated users=${embAgg.size}, cats=${catAgg.size}`);
})().catch(e=>{
  console.error('[profiles] error:', e);
  process.exit(1);
});
