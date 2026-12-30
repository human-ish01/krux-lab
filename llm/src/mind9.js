// The numbers of chapter 9, all worked out on the reader's own computer:
//   - a world of pictures with only two dots, which lie on a spiral, and a small net that learns to undo noise there
//   - ten real animal faces, and a machine that is perfect at undoing noise on them. That one needs no training: for a
//     handful of pictures the best possible guess can be written down (a softmax over the album)
// The first net's knobs are practised beforehand with this same code (tools/diffusion/train.mjs → painter.json).

import SAVED from './painter.json' with { type: 'json' };

export function rng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export const S0 = 0.02, S1 = 6; // the least and the most noise for the spiral
export const PARTS = ['people', 'dogs', 'cats'];

// ---------------------------------------------------------------- the spiral: 120 pictures of two dots each
export const SPIRAL = Array.from({ length: 120 }, (_, i) => {
  const u = i / 119, a = Math.PI / 2 + u * 4.05 * Math.PI;
  return [(a * Math.cos(a)) / 14.5, (a * Math.sin(a)) / 14.5, u < 0.34 ? 0 : u < 0.67 ? 1 : 2];
});
export const nearest = (x, y) => { let b = 1e9, j = 0; SPIRAL.forEach(([p, q], i) => { const r = Math.hypot(p - x, q - y); if (r < b) (b = r), (j = i); }); return [j, b]; };
export const normal = (R) => Math.sqrt(-2 * Math.log(1 - R())) * Math.cos(6.283185307 * R());
export const levels = (K, hi = S1, lo = S0) => Array.from({ length: K + 1 }, (_, i) => hi * (lo / hi) ** (i / K));
// Where a messy dot most likely came from: the average of all the places it could have come from.
export function home(x, y, s) {
  let w = 0, a = 0, b = 0;
  for (const [p, q] of SPIRAL) { const e = Math.exp(-((p - x) ** 2 + (q - y) ** 2) / (2 * s * s)); w += e; a += e * p; b += e * q; }
  return w > 1e-30 ? [a / w, b / w] : SPIRAL[nearest(x, y)[0]];
}

// ---------------------------------------------------------------- the painter: a net that says which noise is in a dot
// In: the two dots, how much noise, and maybe a word (people, dogs, cats). Out: the noise it thinks was added.
const F = 10, INP = 2 + F + 3;
export function makeNet(H, seed = 3) {
  const R = rng(seed), Z = [INP, H, H, H, 2], W = [], B = [];
  for (let l = 0; l < 4; l++) W.push(Float32Array.from({ length: Z[l] * Z[l + 1] }, () => normal(R) * Math.sqrt((l < 3 ? 2 : 0.2) / Z[l]))), B.push(new Float32Array(Z[l + 1]));
  const act = Z.map((n) => new Float32Array(n)), P = [...W, ...B];
  function run(x, y, s, c = -1) {
    const o = act[0], k = 1.4 / Math.sqrt(s * s + 0.25), L = Math.log(s);
    o[0] = x * k; o[1] = y * k;
    for (let j = 0; j < F / 2; j++) (o[2 + 2 * j] = Math.sin(L * (0.5 + j * 0.6))), (o[3 + 2 * j] = Math.cos(L * (0.5 + j * 0.6)));
    for (let j = 0; j < 3; j++) o[2 + F + j] = +(c === j);
    for (let l = 0; l < 4; l++) {
      const a = Z[l], w = W[l], b = B[l], i = act[l], u = act[l + 1];
      for (let q = 0; q < Z[l + 1]; q++) { let z = b[q]; const at = q * a; for (let p = 0; p < a; p++) z += w[at + p] * i[p]; u[q] = l < 3 && z < 0 ? 0.05 * z : z; }
    }
    return act[4];
  }
  return { H, Z, W, B, P, act, run };
}
// Practice: take a dot, add noise, ask which noise it was, and nudge the knobs (Adam).
export function trainer(net, { seed = 5, batch = 64, steps = 1200, rate = 0.004 } = {}) {
  const { Z, W, P, act, run } = net, R = rng(seed), G = P.map((p) => new Float32Array(p.length)), M = P.map((p) => new Float32Array(p.length)), V = P.map((p) => new Float32Array(p.length)), del = Z.map((n) => new Float32Array(n));
  const api = { t: 0, seen: 0, miss: 1, step };
  function step(n = 1) {
    while (n--) {
      G.forEach((g) => g.fill(0));
      let sum = 0;
      for (let k = 0; k < batch; k++) {
        const d = SPIRAL[(R() * SPIRAL.length) | 0], s = S0 * (S1 / S0) ** R(), ex = normal(R), ey = normal(R), out = run(d[0] + s * ex, d[1] + s * ey, s, R() < 0.4 ? -1 : d[2]);
        const gx = out[0] - ex, gy = out[1] - ey;
        sum += (gx * gx + gy * gy) / 2; del[4][0] = gx / batch; del[4][1] = gy / batch;
        for (let l = 3; l >= 0; l--) {
          const a = Z[l], w = W[l], gw = G[l], gb = G[4 + l], i = act[l], de = del[l + 1], pr = del[l];
          pr.fill(0);
          for (let q = 0; q < Z[l + 1]; q++) { const e = de[q], at = q * a; gb[q] += e; for (let p = 0; p < a; p++) (gw[at + p] += e * i[p]), (pr[p] += e * w[at + p]); }
          if (l) for (let p = 0; p < a; p++) if (i[p] < 0) pr[p] *= 0.05;
        }
      }
      api.t++; api.seen += batch; api.miss += (sum / batch - api.miss) * 0.02;
      const u = api.t / steps, lr = rate * (u < 0.5 ? 1 : Math.max(0.02, Math.cos((Math.PI / 2) * Math.min(1, (u - 0.5) * 2)))), c1 = 1 - 0.9 ** api.t, c2 = 1 - 0.999 ** api.t;
      P.forEach((p, i) => { const g = G[i], m = M[i], v = V[i]; for (let j = 0; j < p.length; j++) { m[j] += 0.1 * (g[j] - m[j]); v[j] += 0.001 * (g[j] * g[j] - v[j]); p[j] -= (lr * (m[j] / c1)) / (Math.sqrt(v[j] / c2) + 1e-8); } });
    }
  }
  return api;
}
// The one that practises live on the page, and what it can do afterwards.
export const YOUNG = { seed: 21, batch: 64, steps: 900, rate: 0.004 };
export const pour = (net, json) => (json.P.forEach((a, i) => net.P[i].set(a)), net);

let old, new_;
export const painter = () => (old ||= pour(makeNet(SAVED.H), SAVED)); // practised for a night
export const young = () => (new_ ||= pour(makeNet(SAVED.H), { P: SAVED.young })); // practised for seconds
export const SEEN = SAVED.seen, KNOBS = painter().P.reduce((a, p) => a + p.length, 0);

// ---------------------------------------------------------------- a cloud of dots that walks home
//   steps   how many        mu      how the step is cut: 0.5 leaves room for a roll of the dice, 0 goes straight
//   dice    add the roll    cls     one of the three parts, or a list with one for every dot. push: how hard to push that way
export function makeCloud(net, { n = 300, steps = 64, mu = 0.5, dice = true, cls = -1, push = 1, seed = 11, trail = 10 } = {}) {
  const R = rng(seed), X = new Float32Array(n * 2), S = levels(steps), T = [], of = (i) => (Array.isArray(cls) ? cls[i % cls.length] : cls);
  for (let i = 0; i < n * 2; i++) X[i] = normal(R) * S1;
  const keep = () => { T.push(X.slice()); if (T.length > trail) T.shift(); };
  keep();
  return {
    n, X, trail: T, k: 0, steps, of, get s() { return S[this.k]; }, get done() { return this.k >= steps; },
    step() {
      if (this.k >= steps) return;
      const a = S[this.k], b = S[this.k + 1], sp = mu ? (b / a ** mu) ** (1 / (1 - mu)) : b, roll = dice ? Math.sqrt(Math.max(0, b * b - sp * sp)) : 0;
      for (let i = 0; i < n; i++) {
        const x = X[2 * i], y = X[2 * i + 1], c = of(i);
        let [ex, ey] = net.run(x, y, a, c);
        if (c >= 0 && push !== 1) { const [ux, uy] = net.run(x, y, a, -1); ex = ux + push * (ex - ux); ey = uy + push * (ey - uy); }
        X[2 * i] = x - (a - sp) * ex + roll * normal(R); X[2 * i + 1] = y - (a - sp) * ey + roll * normal(R);
      }
      this.k++; keep();
    },
    run() { while (this.k < steps) this.step(); return this; },
    // How many landed on the spiral (and on their own part), and how much of the spiral they cover.
    score(tol = 0.05) {
      let on = 0; const seen = new Set();
      for (let i = 0; i < n; i++) { const [j, r] = nearest(X[2 * i], X[2 * i + 1]), c = of(i); if (r < tol) { seen.add((j / 6) | 0); if (c < 0 || SPIRAL[j][2] === c) on++; } }
      return { on: on / n, cover: seen.size / 20 };
    },
  };
}
// A drunk walk away from one picture.
export function wander(from, n, size, seed = 4) {
  const R = rng(seed), P = [[from[0], from[1]]];
  for (let i = 0; i < n; i++) { const [x, y] = P[i]; P.push([x + normal(R) * size, y + normal(R) * size]); }
  return P;
}

// ---------------------------------------------------------------- the album: ten faces, 128 by 128, black and white
export const N = 128, NAMES = ['cat', 'grumpy cat', 'kitten', 'bald cat', 'jaguar', 'terrier', 'pug', 'husky', 'corgi', 'fox'], CATS = [0, 1, 2, 3, 4], DOGS = [5, 6, 7, 8, 9];
export const album = []; // filled by loadAlbum, every dot from -1 (black) to 1 (white)
let coming;
export const loadAlbum = () => (coming ||= import('./faces/data.js').then(async (d) => {
  const im = new Image(); im.src = d.faces; await im.decode();
  const c = document.createElement('canvas'); c.width = N; c.height = N * 10;
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0);
  const px = g.getImageData(0, 0, N, N * 10).data;
  for (let k = 0; k < 10; k++) album.push(Float32Array.from({ length: N * N }, (_, i) => px[(k * N * N + i) * 4] / 127.5 - 1));
  return album;
}));
export const mean = (set) => { const a = new Float32Array(N * N); for (const k of set) for (let i = 0; i < a.length; i++) a[i] += album[k][i] / set.length; return a; };
export const static_ = (seed = 1) => { const R = rng(seed); return Float32Array.from({ length: N * N }, () => normal(R)); };
// A face with noise on it. t runs from 0 (clean) to 1 (nothing left): x = √ᾱ · face + √(1 − ᾱ) · noise
export const alpha = (t) => Math.cos((Math.PI / 2) * Math.min(1, Math.max(0, t))) ** 2;
export const messy = (face, noise, t) => { const a = Math.sqrt(alpha(t)), b = Math.sqrt(1 - alpha(t)); return face.map((v, i) => a * v + b * noise[i]); };

// The perfect guesser. Look at a messy picture, ask every face in the album how well it fits, and mix them by their shares.
//   near    how far a dot may look around, for every amount of noise. Without it, it sees the whole picture at once
//   set     which faces of the album it knows
export function makeArtist({ set = [...CATS, ...DOGS], near = null, steps = 40, seed = 1, hi = 20, lo = 0.03, from = null } = {}) {
  const R = rng(seed), S = levels(steps, hi, lo), Q = N * N, x = from ? from.slice() : Float32Array.from({ length: Q }, () => normal(R) * hi), guess = new Float32Array(Q), I = new Float64Array((N + 1) * (N + 1)), E = set.map(() => new Float32Array(Q));
  function look(s) {
    const r = near ? Math.min(60, Math.round(near(s))) : 0, two = 2 * s * s;
    set.forEach((f, z) => {
      const face = album[f], e = E[z];
      if (!near) { let sum = 0; for (let i = 0; i < Q; i++) sum += (x[i] - face[i]) ** 2; e.fill(sum / two); return; }
      for (let j = 0; j < N; j++) { let run = 0; for (let i = 0; i < N; i++) { run += (x[j * N + i] - face[j * N + i]) ** 2; I[(j + 1) * (N + 1) + i + 1] = I[j * (N + 1) + i + 1] + run; } }
      for (let j = 0; j < N; j++) {
        const a = Math.max(0, j - r) * (N + 1), b = Math.min(N, j + r + 1) * (N + 1);
        for (let i = 0; i < N; i++) { const c = Math.max(0, i - r), d = Math.min(N, i + r + 1); e[j * N + i] = (I[b + d] - I[a + d] - I[b + c] + I[a + c]) / two; }
      }
    });
    for (let i = 0; i < Q; i++) {
      let lo_ = Infinity, w = 0, v = 0;
      for (const e of E) if (e[i] < lo_) lo_ = e[i];
      for (let z = 0; z < set.length; z++) { const p = Math.exp(lo_ - E[z][i]); w += p; v += p * album[set[z]][i]; }
      guess[i] = v / w;
    }
  }
  return {
    x, guess, steps, k: 0, get s() { return S[this.k]; }, get done() { return this.k >= steps; },
    step() {
      if (this.k >= steps) return;
      const a = S[this.k], b = S[this.k + 1];
      look(a);
      for (let i = 0; i < Q; i++) x[i] += ((b - a) * (x[i] - guess[i])) / a;
      if (++this.k === steps) look(b), x.set(guess);
    },
    run() { while (!this.done) this.step(); return this; },
    // The picture as it is now, with the noise turned down to what a print can show.
    view(out = new Float32Array(Q)) { const c = 1 / Math.sqrt(1 + this.s * this.s * 1.6); for (let i = 0; i < Q; i++) out[i] = x[i] * c; return out; },
    // Which face of the album it ended up as, and how much of the picture comes from that face.
    whose() { const n = set.map(() => 0); for (let i = 0; i < Q; i++) { let b = 0; for (let z = 1; z < E.length; z++) if (E[z][i] < E[b][i]) b = z; n[b]++; } const z = n.indexOf(Math.max(...n)); return { face: set[z], part: n[z] / Q }; },
  };
}
export const CLOSE = (s) => 3.4 + 9 * s; // a dot that only looks at its own neighbourhood
