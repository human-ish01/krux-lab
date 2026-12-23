// A small eye that reads handwritten numbers: 810 knobs, learned from 1,297 real digits
// (tools/alexnet/digits.py). Eight slides of 3 by 3 dots, a fold, the loudest of every 2 by 2, one cut.
import D from './digits.json';

export const DIGITS = D;
const one = (d) => Float32Array.from(d, (c) => '0123456789abcdefg'.indexOf(c) / 16);
export const FEW = D.few.map(([d, n]) => ({ dots: one(d), n }));

// 64 dots in, ten chances out.
export function read(x) {
  const h = new Float32Array(72);
  D.W.forEach((w, f) => {
    for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) {
      let s = D.B[f];
      for (let u = 0; u < 3; u++) for (let v = 0; v < 3; v++) s += w[u * 3 + v] * x[(r + u) * 8 + c + v];
      const at = f * 9 + (r >> 1) * 3 + (c >> 1);
      if (s > h[at]) h[at] = s;
    }
  });
  const out = D.C.map((w, k) => w.reduce((a, q, i) => a + q * h[i], D.D[k])), top = Math.max(...out), e = out.map((v) => Math.exp(v - top)), all = e.reduce((a, b) => a + b);
  const p = e.map((v) => v / all);
  return { p, n: p.indexOf(Math.max(...p)) };
}

// What a finger drew, made the same size as the digits it learned from: 32 dots tall, a pen of 4.5 dots,
// then counted in blocks of 4 by 4. `strokes` is a list of lines, each a list of [x, y].
export function shrink(strokes) {
  const all = strokes.flat();
  if (!all.length) return null;
  const xs = all.map((p) => p[0]), ys = all.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const k = 27 / Math.max(y1 - y0, (x1 - x0) * 1.05, 1), c = document.createElement('canvas');
  c.width = c.height = 32;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.strokeStyle = '#fff';
  g.lineWidth = 4.5;
  g.lineCap = g.lineJoin = 'round';
  for (const s of strokes) {
    g.beginPath();
    s.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](16 + (x - (x0 + x1) / 2) * k, 16 + (y - (y0 + y1) / 2) * k));
    if (s.length === 1) g.lineTo(16.01, 16);
    g.stroke();
  }
  const d = g.getImageData(0, 0, 32, 32).data, out = new Float32Array(64);
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) out[(y >> 2) * 8 + (x >> 2)] += d[(y * 32 + x) * 4 + 3] / 255 / 16;
  return out;
}
