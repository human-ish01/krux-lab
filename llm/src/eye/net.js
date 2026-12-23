// The part of AlexNet that looks: five rows of small windows, slid over a photo. This is the real
// thing, with its real knobs (torchvision's AlexNet, BSD-3, rounded to 8 bits by tools/alexnet/pack.py).
// Nothing in the film that says "AlexNet sees" is drawn: it is computed here, in the reader's browser,
// or in tools/alexnet with the same knobs.
//
// Pictures are flat arrays, one layer after another: [depth, height, width].

export const SIDE = 224;
export const ROWS = [
  { n: 64, d: 3, k: 11, step: 4, pad: 2, pool: true, out: 55 },
  { n: 192, d: 64, k: 5, step: 1, pad: 2, pool: true, out: 27 },
  { n: 384, d: 192, k: 3, step: 1, pad: 1, pool: false, out: 13 },
  { n: 256, d: 384, k: 3, step: 1, pad: 1, pool: false, out: 13 },
  { n: 256, d: 256, k: 3, step: 1, pad: 1, pool: true, out: 13 },
];
const MEAN = [0.485, 0.456, 0.406], STD = [0.229, 0.224, 0.225];

// 224 × 224 dots of red, green and blue, the way the network wants them.
export function enter(rgba) {
  const n = SIDE * SIDE, x = new Float32Array(3 * n);
  for (let c = 0; c < 3; c++) for (let i = 0; i < n; i++) x[c * n + i] = (rgba[i * 4 + c] / 255 - MEAN[c]) / STD[c];
  return x;
}

// Slide every window of one row over x. At each stop: multiply what lies on top of each other, and add.
// `only` is a list of windows, when nobody needs all of them. `fold` is max(0, ·).
export function slide(x, side, row, w, b, { only = null, fold = true } = {}) {
  const { d, k, step, pad } = row, out = Math.floor((side + 2 * pad - k) / step) + 1, list = only || Array.from({ length: row.n }, (_, i) => i);
  const wide = side + 2 * pad, p = new Float32Array(d * wide * wide), y = new Float32Array(list.length * out * out), one = d * k * k;
  for (let c = 0; c < d; c++) for (let r = 0; r < side; r++) p.set(x.subarray((c * side + r) * side, (c * side + r + 1) * side), (c * wide + r + pad) * wide + pad);
  list.forEach((f, j) => {
    const sum = new Float32Array(out * out).fill(b[f]);
    for (let c = 0; c < d; c++)
      for (let u = 0; u < k; u++)
        for (let v = 0; v < k; v++) {
          const q = w[f * one + (c * k + u) * k + v];
          if (q === 0) continue;
          for (let r = 0, o = 0; r < out; r++) for (let s = 0, at = (c * wide + r * step + u) * wide + v; s < out; s++, at += step, o++) sum[o] += q * p[at];
        }
    if (fold) for (let o = 0; o < sum.length; o++) if (sum[o] < 0) sum[o] = 0;
    y.set(sum, j * out * out);
  });
  return { y, side: out, n: list.length };
}

// Keep the loudest of every three, two steps apart. The picture gets half as big.
export function pool(x, n, side) {
  const out = Math.floor((side - 3) / 2) + 1, y = new Float32Array(n * out * out);
  for (let c = 0, o = 0; c < n; c++)
    for (let r = 0; r < out; r++)
      for (let s = 0; s < out; s++, o++) {
        let m = -Infinity;
        for (let u = 0; u < 3; u++) for (let v = 0; v < 3; v++) m = Math.max(m, x[(c * side + r * 2 + u) * side + s * 2 + v]);
        y[o] = m;
      }
  return { y, side: out };
}

// All five rows, one after the other.
export function look(knobs, x, side = SIDE, { rows = 5, onRow } = {}) {
  const seen = [];
  for (let r = 0; r < rows; r++) {
    const got = slide(x, side, ROWS[r], knobs[r].w, knobs[r].b);
    seen.push(got);
    onRow?.(r, got);
    ({ y: x, side } = ROWS[r].pool ? pool(got.y, got.n, got.side) : got);
  }
  return seen;
}

// The knobs come as 8-bit steps, with one size per window. Row one is kept finer, since the film shows it.
export function unpackKnobs(first, rest) {
  const bytes = (uri) => {
    const s = atob(uri.slice(uri.indexOf(',') + 1)), u = new Uint8Array(s.length);
    for (let i = 0; i < u.length; i++) u[i] = s.charCodeAt(i);
    return u.buffer;
  };
  const f = new Float32Array(bytes(first)), n0 = 64 * 363, out = [{ w: f.subarray(0, n0), b: f.subarray(n0) }];
  if (!rest) return out;
  const buf = bytes(rest);
  let at = 0;
  for (const { n, d, k } of ROWS.slice(1)) {
    const size = new Float32Array(buf.slice(at, (at += n * 4))), b = new Float32Array(buf.slice(at, (at += n * 4))), one = d * k * k, q = new Int8Array(buf, at, n * one), w = new Float32Array(n * one);
    at += n * one;
    for (let i = 0; i < n; i++) for (let j = 0; j < one; j++) w[i * one + j] = q[i * one + j] * size[i];
    out.push({ w, b });
  }
  return out;
}
