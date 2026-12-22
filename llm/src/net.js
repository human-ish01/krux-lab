// A small real network, for the last scene. Three layers of tanh in front of one
// number, learning the four pictures from scene 4 (T, J, J, T). 529 knobs.
//
// Nobody can draw a land with 529 directions, so the film draws a slice, the way
// people who study big models do: pick two random directions, walk along both, and
// plot how wrong the network is at every spot.

import { BOOK } from './course-kit.js';

function dice(seed) {
  let s = seed | 0;
  const r = () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
}

export function makeNet({ sizes, seed, gain, reach, cap = false }) {
  const g = dice(seed), layers = [];
  let n = 0;
  for (let l = 0; l < sizes.length - 1; l++) {
    layers.push({ i: sizes[l], o: sizes[l + 1], at: n });
    n += (sizes[l] + 1) * sizes[l + 1];
  }
  const draw = (size) => {
    const w = new Float64Array(n);
    for (const q of layers)
      for (let o = 0; o < q.o; o++)
        for (let i = 0; i <= q.i; i++) w[q.at + o * (q.i + 1) + i] = g() * size * (i < q.i ? 1 / Math.sqrt(q.i) : 0.3);
    return w;
  };
  const start = draw(gain), d1 = draw(1), d2 = draw(1);
  const last = layers.length - 1;
  const out = layers.map((q) => new Float64Array(q.o));

  // One forward pass. Leaves every layer's output in `out`.
  function run(w, x) {
    let a = x;
    for (let l = 0; l <= last; l++) {
      const q = layers[l], b = out[l], W = q.i + 1;
      for (let o = 0; o < q.o; o++) {
        const p = q.at + o * W;
        let z = w[p + q.i];
        for (let i = 0; i < q.i; i++) z += w[p + i] * a[i];
        b[o] = l === last && !cap ? z : Math.tanh(z);
      }
      a = b;
    }
    return a[0];
  }
  const wrong = (w) => BOOK.reduce((e, p) => e + (p.t - run(w, p.x)) ** 2, 0) / BOOK.length;

  // Which way is downhill for every knob at once.
  function slope(w) {
    const s = new Float64Array(n);
    for (const p of BOOK) {
      let d = [(2 * (run(w, p.x) - p.t)) / BOOK.length];
      for (let l = last; l >= 0; l--) {
        const q = layers[l], a = l ? out[l - 1] : p.x, b = out[l], W = q.i + 1, back = new Float64Array(q.i);
        for (let o = 0; o < q.o; o++) {
          const e = d[o] * (l === last && !cap ? 1 : 1 - b[o] * b[o]), at = q.at + o * W;
          for (let i = 0; i < q.i; i++) {
            s[at + i] += e * a[i];
            back[i] += e * w[at + i];
          }
          s[at + q.i] += e;
        }
        d = back;
      }
    }
    return s;
  }

  const spot = (w, a, b, to = new Float64Array(n)) => {
    for (let i = 0; i < n; i++) to[i] = w[i] + a * d1[i] + b * d2[i];
    return to;
  };
  // The slice through `w`, where w itself sits at (a0, b0). Row by row, so a slow
  // device can spread the work over several frames.
  function* slice(w, side, a0 = 0, b0 = 0, land = new Float32Array(side * side)) {
    const t = new Float64Array(n), v = (k) => ((k / (side - 1)) * 2 - 1) * reach;
    for (let y = 0; y < side; y++) {
      for (let x = 0; x < side; x++) land[y * side + x] = wrong(spot(w, v(x) - a0, v(y) - b0, t));
      yield land;
    }
    return land;
  }
  // How far along each of the two drawn directions has the network moved?
  const dot = (p, q) => p.reduce((s, v, i) => s + v * q[i], 0);
  const g11 = dot(d1, d1), g12 = dot(d1, d2), g22 = dot(d2, d2), det = g11 * g22 - g12 * g12;
  function along(w, from) {
    const m = w.map((v, i) => v - from[i]), p = dot(m, d1), q = dot(m, d2);
    return [(p * g22 - q * g12) / det, (q * g11 - p * g12) / det];
  }

  return { n, reach, start, wrong, slope, spot, slice, along };
}
