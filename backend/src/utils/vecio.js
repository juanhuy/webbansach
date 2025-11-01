// src/utils/vecio.js
// Chuyển đổi BLOB(Buffer) <-> Float32Array + chuẩn hoá L2

function toBufferLike(x) {
  if (Buffer.isBuffer(x)) return x;
  if (x instanceof ArrayBuffer) return Buffer.from(x);
  if (ArrayBuffer.isView(x)) {
    // TypedArray / DataView
    return Buffer.from(x.buffer, x.byteOffset, x.byteLength);
  }
  throw new TypeError('Expected Buffer/ArrayBuffer/TypedArray');
}

// BLOB -> Float32Array (giữ đúng byteOffset/byteLength, canh 4 byte)
function blobToF32(bufLike) {
  const buf = toBufferLike(bufLike);
  const byteLen = buf.length;

  if (byteLen === 0) return new Float32Array(0);
  if (byteLen % 4 !== 0) {
    throw new Error(`Embedding blob length ${byteLen} is not a multiple of 4`);
  }

  const misaligned = (buf.byteOffset % 4) !== 0;
  if (misaligned) {
    const copy = Buffer.allocUnsafe(byteLen);
    buf.copy(copy, 0, 0, byteLen);
    return new Float32Array(copy.buffer, copy.byteOffset, byteLen / 4);
  }
  return new Float32Array(buf.buffer, buf.byteOffset, byteLen / 4);
}

// Float32Array | number[] -> Buffer (ghi MySQL LONGBLOB)
function f32ToBlob(arr) {
  const f32 = arr instanceof Float32Array ? arr : new Float32Array(arr);
  return Buffer.from(f32.buffer, f32.byteOffset, f32.byteLength);
}

// Alias để tương thích các script cũ
const arrToBlob = f32ToBlob;

// Chuẩn hoá L2 (trả về Float32Array; nếu đầu vào là number[] sẽ tạo mới)
function l2(vec) {
  const f32 = vec instanceof Float32Array ? vec : new Float32Array(vec);
  let s = 0;
  for (let i = 0; i < f32.length; i++) {
    const v = f32[i];
    if (!Number.isFinite(v)) continue; // tránh NaN/Inf phá norm
    s += v * v;
  }
  const n = Math.sqrt(s) || 1;
  for (let i = 0; i < f32.length; i++) f32[i] = f32[i] / n;
  return f32;
}

module.exports = { blobToF32, f32ToBlob, arrToBlob, l2 };
