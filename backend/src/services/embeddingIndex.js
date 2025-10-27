// src/services/embeddingIndex.js
const mysql = require('mysql2/promise');
const { blobToF32 } = require('../utils/vecio');

let PRODUCT_INDEX = [];          // [{ id:number, vec:Float32Array }]
let PRODUCT_MAP = new Map();     // id:number -> { id, vec }
let DIM = 0;

async function loadProductIndex() {
  const conn = await mysql.createConnection({
    host: process.env.MYSQL_HOST,
    port: process.env.MYSQL_PORT,
    user: process.env.MYSQL_USER,
    password: process.env.MYSQL_PASSWORD,
    database: process.env.MYSQL_DATABASE,
  });

  const [rows] = await conn.execute(
    'SELECT product_id, dim, vec FROM product_embedding'
  );
  await conn.end();

  const out = [];
  const map = new Map();
  let dimFromFirst = rows?.[0]?.dim ? Number(rows[0].dim) : 0;

  for (const r of rows) {
    const id = Number(r.product_id);        // ⚠️ ép số để tránh '1' !== 1
    const vec = blobToF32(r.vec);
    const dim = Number(r.dim);

    // lọc an toàn: vec phải đúng chiều
    if (!Number.isFinite(id) || !vec || (dim && vec.length !== dim)) {
      // có thể log cảnh báo nếu cần
      continue;
    }
    out.push({ id, vec });
    map.set(id, { id, vec });
  }

  PRODUCT_INDEX = out;
  PRODUCT_MAP = map;
  DIM = dimFromFirst || (out[0]?.vec?.length ?? 0);

  return { size: PRODUCT_INDEX.length, dim: DIM };
}

// Tra cứu O(1)
function getById(id) {
  return PRODUCT_MAP.get(Number(id)) || null;
}

function getProductIndex() {
  return { PRODUCT_INDEX, DIM, getById };
}

module.exports = { loadProductIndex, getProductIndex };
