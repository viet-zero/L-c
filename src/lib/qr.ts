// Small QR Version 1-L encoder for the app's eight-digit public player IDs.
const size = 21;
const gfMultiply = (x: number, y: number) => {
  let z = 0;
  for (let i = 7; i >= 0; i--) {
    z = (z << 1) ^ ((z >>> 7) * 0x11d);
    z ^= ((y >>> i) & 1) * x;
  }
  return z;
};
function ecc(data: number[], degree: number) {
  let divisor = [1];
  let root = 1;
  for (let i = 0; i < degree; i++) {
    const next = Array(divisor.length + 1).fill(0);
    divisor.forEach((value, index) => { next[index] ^= value; next[index + 1] ^= gfMultiply(value, root); });
    divisor = next;
    root = gfMultiply(root, 2);
  }
  const remainder = [...data, ...Array(degree).fill(0)];
  data.forEach((_, index) => {
    const factor = remainder[index];
    if (factor) divisor.forEach((value, offset) => { remainder[index + offset] ^= gfMultiply(value, factor); });
  });
  return remainder.slice(data.length);
}
function bits(value: number, length: number) { return Array.from({ length }, (_, index) => (value >>> (length - index - 1)) & 1); }
export function playerQr(code: string): boolean[][] {
  if (!/^\d{8}$/.test(code)) throw new Error("Player QR requires an eight-digit code");
  const stream = [...bits(1, 4), ...bits(code.length, 10)];
  for (let index = 0; index < code.length; index += 3) {
    const digits = code.slice(index, index + 3);
    stream.push(...bits(Number(digits), digits.length === 3 ? 10 : digits.length === 2 ? 7 : 4));
  }
  stream.push(...Array(Math.min(4, 152 - stream.length)).fill(0));
  while (stream.length % 8) stream.push(0);
  const data: number[] = [];
  for (let index = 0; index < stream.length; index += 8) data.push(stream.slice(index, index + 8).reduce((value, bit) => (value << 1) | bit, 0));
  for (let pad = 0; data.length < 19; pad++) data.push(pad % 2 ? 0x11 : 0xec);
  const codewords = [...data, ...ecc(data, 7)];
  const matrix: (boolean | null)[][] = Array.from({ length: size }, () => Array(size).fill(null));
  const put = (x: number, y: number, value: boolean) => { if (x >= 0 && y >= 0 && x < size && y < size) matrix[y][x] = value; };
  for (const [ox, oy] of [[0, 0], [size - 7, 0], [0, size - 7]]) {
    for (let dy = -1; dy <= 7; dy++) for (let dx = -1; dx <= 7; dx++) {
      const x = ox + dx, y = oy + dy;
      const inside = dx >= 0 && dx <= 6 && dy >= 0 && dy <= 6;
      const black = inside && (dx === 0 || dx === 6 || dy === 0 || dy === 6 || (dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4));
      put(x, y, black);
    }
  }
  for (let i = 8; i < size - 8; i++) { put(6, i, i % 2 === 0); put(i, 6, i % 2 === 0); }
  const format = ((1 << 3) | 0) << 10;
  let rem = format;
  for (let i = 14; i >= 10; i--) if (((rem >>> i) & 1) !== 0) rem ^= 0x537 << (i - 10);
  const formatBits = (((format | (rem & 0x3ff)) ^ 0x5412) >>> 0);
  for (let i = 0; i <= 5; i++) put(8, i, ((formatBits >>> i) & 1) !== 0);
  put(8, 7, ((formatBits >>> 6) & 1) !== 0); put(8, 8, ((formatBits >>> 7) & 1) !== 0); put(7, 8, ((formatBits >>> 8) & 1) !== 0);
  for (let i = 9; i < 15; i++) put(14 - i, 8, ((formatBits >>> i) & 1) !== 0);
  for (let i = 0; i < 8; i++) put(size - 1 - i, 8, ((formatBits >>> i) & 1) !== 0);
  for (let i = 8; i < 15; i++) put(8, size - 15 + i, ((formatBits >>> i) & 1) !== 0);
  put(8, size - 8, true);
  const payload = codewords.flatMap(byte => bits(byte, 8));
  let bitIndex = 0;
  let upward = true;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right--;
    for (let vert = 0; vert < size; vert++) {
      const y = upward ? size - 1 - vert : vert;
      for (let offset = 0; offset < 2; offset++) {
        const x = right - offset;
        if (matrix[y][x] !== null) continue;
        const value = (payload[bitIndex++] ?? 0) !== 0;
        put(x, y, value !== ((x + y) % 2 === 0));
      }
    }
    upward = !upward;
  }
  return matrix.map(row => row.map(value => value ?? false));
}
