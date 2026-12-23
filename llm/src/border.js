// A small brain that learns one thing: which country is this spot in? Two numbers go in (how far east,
// how far north), one comes out (Belgium or not). Real training, right here, by backpropagation.
//   const b = learner(mask, size, [64])     no middle layer: []     one middle layer of 64: [64]
//   b.step(n)    n small steps, 256 spots each       b.field(k)  its answer on a k by k grid       b.right()  0 to 1     b.net()  its knobs

import { rng } from './kit.js';

export function learner(mask, size, middle = [], { seed = 3, lr = 0.02, of = 2000, batch = 256 } = {}) {
  const r = rng(seed), L = [2, ...middle, 1], top = L.length - 1;
  const g = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.2832 * r());
  const W = [], B = [];
  for (let k = 0; k < top; k++) {
    W.push(new Float32Array(L[k] * L[k + 1]).map(() => g() * Math.sqrt(2 / L[k])));
    B.push(new Float32Array(L[k + 1]).map(() => (r() * 2 - 1) * (k ? 0.1 : 1)));
  }
  const P = [...W, ...B], G = P.map((a) => new Float32Array(a.length)), M = P.map((a) => new Float32Array(a.length)), V = P.map((a) => new Float32Array(a.length)), A = L.map((n) => new Float32Array(n)), E = L.map((n) => new Float32Array(n));
  const belgian = (x, y) => mask[Math.min(size - 1, ((1 - y) / 2) * size | 0) * size + Math.min(size - 1, ((x + 1) / 2) * size | 0)] > 127;
  let done = 0;
  // Forward: each layer multiplies, adds up, and bends (keeps only what is above zero).
  const ask = (x, y) => {
    A[0][0] = x;
    A[0][1] = y;
    for (let k = 0; k < top; k++) {
      const a = A[k], b = A[k + 1], w = W[k], n = a.length;
      for (let i = 0; i < b.length; i++) {
        let s = B[k][i];
        for (let j = 0; j < n; j++) s += w[i * n + j] * a[j];
        b[i] = k < top - 1 && s < 0 ? 0 : s;
      }
    }
    return A[top][0];
  };
  return {
    size: P.reduce((s, a) => s + a.length, 0),
    get done() {
      return done;
    },
    belgian,
    ask,
    // Its knobs as they are now, in the form foldnet.js reads.
    net: () => ({ shape: L, W, B }),
    step(n = 1) {
      for (; n-- > 0; ) {
        done++;
        G.forEach((q) => q.fill(0));
        for (let b = 0; b < batch; b++) {
          const x = r() * 2 - 1, y = r() * 2 - 1;
          // Blame at the end: guess minus truth. Then backwards, layer by layer.
          E[top][0] = (1 / (1 + Math.exp(-ask(x, y))) - belgian(x, y)) / batch;
          for (let k = top - 1; k >= 0; k--) {
            const a = A[k], e = E[k + 1], f = E[k], w = W[k], gw = G[k], gb = G[top + k], m = a.length;
            f.fill(0);
            for (let i = 0; i < e.length; i++) {
              const d = e[i];
              if (!d) continue;
              gb[i] += d;
              for (let j = 0; j < m; j++) (gw[i * m + j] += d * a[j]), (f[j] += d * w[i * m + j]);
            }
            if (k) for (let j = 0; j < m; j++) if (a[j] <= 0) f[j] = 0;
          }
        }
        const s = lr * (0.05 + 0.475 * (1 + Math.cos((Math.PI * Math.min(done, of)) / of))), c1 = 1 - 0.9 ** done, c2 = 1 - 0.99 ** done;
        P.forEach((p, k) => {
          const q = G[k], m = M[k], v = V[k];
          for (let i = 0; i < p.length; i++) (m[i] += 0.1 * (q[i] - m[i])), (v[i] += 0.01 * (q[i] * q[i] - v[i])), (p[i] -= (s * m[i]) / c1 / (Math.sqrt(v[i] / c2) + 1e-7));
        });
      }
    },
    field(k, out = new Float32Array(k * k)) {
      for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) out[i * k + j] = ask(-1 + (2 * j) / (k - 1), 1 - (2 * i) / (k - 1));
      return out;
    },
    right(k = 90) {
      let ok = 0;
      for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) { const x = -0.99 + (1.98 * j) / (k - 1), y = 0.99 - (1.98 * i) / (k - 1); ok += ask(x, y) > 0 === belgian(x, y); }
      return ok / (k * k);
    },
  };
}
