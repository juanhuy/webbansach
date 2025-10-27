// src/utils/knn.js
function cosineDot(a, b) {
  // yêu cầu a,b đã L2-normalized
  let s = 0;
  for (let i = 0; i < a.length; i++) s += a[i] * b[i];
  return s;
}

function topK(query, items, k = 20, exclude = new Set()) {
  const scored = [];
  for (const it of items) {
    if (exclude.has(it.id)) continue;
    scored.push([it.id, cosineDot(query, it.vec)]);
  }
  scored.sort((x, y) => y[1] - x[1]);
  return scored.slice(0, k).map(([id, score]) => ({ product_id: id, score }));
}

module.exports = { cosineDot, topK };
