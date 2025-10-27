// src/utils/vecio.js
// Chuyển BLOB (Buffer) <-> Float32Array, đảm bảo canh 4 byte

function blobToF32(buf) {
  if (!Buffer.isBuffer(buf)) {
    throw new TypeError('blobToF32 expects a Buffer');
  }
  const byteLen = buf.length;

  if (byteLen === 0) return new Float32Array(0);
  if (byteLen % 4 !== 0) {
    throw new Error(`Embedding blob length ${byteLen} is not a multiple of 4`);
  }

  // Nếu offset không chia hết cho 4, copy sang buffer mới để canh thẳng 4 byte
  const misaligned = (buf.byteOffset % 4) !== 0;
  if (misaligned) {
    const copy = Buffer.allocUnsafe(byteLen);
    buf.copy(copy, 0, 0, byteLen);
    return new Float32Array(copy.buffer, copy.byteOffset, byteLen / 4);
  }

  return new Float32Array(buf.buffer, buf.byteOffset, byteLen / 4);
}

function f32ToBlob(arr) {
  // Chấp nhận Float32Array, number[] cũng ok
  let f32 = arr;
  if (!(arr instanceof Float32Array)) {
    f32 = new Float32Array(arr);
  }
  // Buffer.from với byteLength chính xác (không copy dữ liệu nếu có thể)
  return Buffer.from(f32.buffer, f32.byteOffset, f32.byteLength);
}

module.exports = { blobToF32, f32ToBlob };
