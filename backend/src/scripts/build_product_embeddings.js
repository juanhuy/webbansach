const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '..', '..', '.env') });

const mysql = require('mysql2/promise');
const natural = require('natural');
const removeAccents = require('remove-accents');

const MODEL = 'cbf-tfidf-v1';

function clean(s) {
  return removeAccents(String(s || '').toLowerCase())
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}
function l2norm(arr) {
  let s = 0;
  for (let i = 0; i < arr.length; i++) s += arr[i] * arr[i];
  s = Math.sqrt(s) || 1;
  return arr.map((x) => x / s);
}
const toBlob = (arr) => Buffer.from(new Float32Array(arr).buffer);

(async () => {
  const db = await mysql.createConnection({
    host: process.env.MYSQL_HOST,
    port: process.env.MYSQL_PORT,
    user: process.env.MYSQL_USER,
    password: process.env.MYSQL_PASSWORD,
    database: process.env.MYSQL_DATABASE,
  });

  // 1) Lấy text
  let textRows;
  try {
    // Nếu đã có view v_product_text(text_long)
    [textRows] = await db.execute('SELECT product_id, text_long FROM v_product_text');
  } catch {
    // Fallback: name + description
    [textRows] = await db.execute(
      'SELECT product_id, CONCAT_WS(" ", name, description) AS text_long FROM product'
    );
  }

  // 2) Lấy giá trung bình
  let priceRows;
  try {
    [priceRows] = await db.execute('SELECT product_id, price_avg FROM v_product_price');
  } catch {
    // Fallback: avg price từ product_inventory
    [priceRows] = await db.execute(
      `SELECT p.product_id, AVG(pi.price) AS price_avg
       FROM product p LEFT JOIN product_inventory pi ON pi.product_id=p.product_id
       GROUP BY p.product_id`
    );
  }
  const priceMap = new Map(priceRows.map((r) => [r.product_id, Number(r.price_avg || 0)]));

  // 3) TF-IDF vocab
  const TfIdf = natural.TfIdf;
  const tfidf = new TfIdf();
  const docs = textRows.map((r) => ({ id: r.product_id, text: clean(r.text_long) }));
  docs.forEach((d) => tfidf.addDocument(d.text, d.id));

  const vocab = new Map();
  tfidf.documents.forEach((doc) => {
    Object.keys(doc).forEach((k) => {
      if (k === '__key') return;
      if (!vocab.has(k)) vocab.set(k, vocab.size);
    });
  });
  const dimText = vocab.size;
  const dimNum = 1; // price z-score
  const dim = dimText + dimNum;

  const prices = docs.map((d) => priceMap.get(d.id) || 0);
  const mean = (a) => a.reduce((x, y) => x + y, 0) / Math.max(1, a.length);
  const std = (a) => {
    const m = mean(a);
    return Math.sqrt(mean(a.map((x) => (x - m) * (x - m)))) || 1;
  };
  const pm = mean(prices), ps = std(prices);

  const upsert = `
    INSERT INTO product_embedding(product_id, model, dim, vec)
    VALUES (?,?,?,?)
    ON DUPLICATE KEY UPDATE model=VALUES(model), dim=VALUES(dim), vec=VALUES(vec), updated_at=CURRENT_TIMESTAMP
  `;

  for (let i = 0; i < docs.length; i++) {
    const d = docs[i];
    const v = new Array(dim).fill(0);

    vocab.forEach((idx, term) => {
      const score = tfidf.tfidf(term, i);
      if (score) v[idx] = score;
    });
    v[dimText + 0] = ((priceMap.get(d.id) || 0) - pm) / ps;

    const vec = l2norm(v);
    await db.execute(upsert, [d.id, MODEL, dim, toBlob(vec)]);
  }

  console.log(`OK product embeddings: ${docs.length} items, dim=${dim}`);
  await db.end();
})();
