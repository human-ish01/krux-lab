// Chapter 3's sums, all done live: who in Tiny is to blame for one wrong word, and the smallest
// model that can still get France wrong (three cities, six knobs), trained the way the book trains it.

import { AT, bets, context, descend, FRANCE, idOf, KNOBS, lesson, loss, PARIS, slope, TRAINED, WORDS } from './tiny.js';

// ---------- Tiny on a bad day ----------
// Tiny after being told "Madrid" a few times. Now it says it with a straight face.
export const BABY = (() => {
  for (const w of descend(TRAINED, [lesson(FRANCE, 'madrid')], { most: 0.05 })) if (bets(w, FRANCE)[idOf('madrid')] > 0.75) return w.slice();
})();
export const says = (w) => {
  const b = bets(w, FRANCE), k = b.indexOf(Math.max(...b));
  return { word: WORDS[k], p: b[k], paris: b[idOf('paris')], wrong: loss(w, PARIS) };
};
export const GUILT = slope(BABY, PARIS);
// The four rooms the signal walks through. Names and where their knobs start and end.
export const ROOMS = [['words', AT.words, AT.one], ['first row', AT.one, AT.two], ['second row', AT.two, AT.out], ['last row', AT.out, KNOBS]];
const sizes = Array.from(GUILT, Math.abs), total = sizes.reduce((a, b) => a + b, 0), order = sizes.map((v, k) => [v, k]).sort((a, b) => b[0] - a[0]);
export const WORST = order.slice(0, 8).map(([, k]) => k);
// How many knobs carry half of all the blame, and how many carry none.
export const HALF = (() => {
  let s = 0, n = 0;
  while (s < total / 2) s += order[n++][0];
  return n;
})();
export const CLEAN = sizes.filter((v) => v === 0).length;
// What happens to "how wrong" when one knob gets nudged.
export function nudge(k, by = 0.1) {
  const w = BABY.slice(), was = loss(w, PARIS);
  w[k] += by;
  return { was, now: loss(w, PARIS), slope: GUILT[k] };
}
// Everybody turns a tiny bit against their own blame, until it says Paris.
export function fixed(most = 60) {
  let n = 0, w;
  for (w of descend(BABY, PARIS, { most: 0.05 })) if (++n >= most || says(w).p > 0.9 && says(w).word === 'paris') break;
  return { w: w.slice(), n };
}

// The light that runs through Tiny: what every neuron says going forward, and the blame it gets coming back.
export function trace(w = BABY, text = FRANCE, right = 'paris') {
  const D = 8, H = 28, READS = 5, IN = READS * D, V = WORDS.length, x = context(text), a0 = new Float64Array(IN), a1 = new Float64Array(H), a2 = new Float64Array(H), out = bets(w, text);
  for (let k = 0; k < READS; k++) for (let j = 0; j < D; j++) a0[k * D + j] = x[k] < 0 ? 0 : w[x[k] * D + j];
  const row = (at, n, from, to) => to.forEach((_, y) => {
    let z = w[at + y * (n + 1) + n];
    for (let i = 0; i < n; i++) z += w[at + y * (n + 1) + i] * from[i];
    to[y] = Math.tanh(z);
  });
  row(AT.one, IN, a0, a1);
  row(AT.two, H, a1, a2);
  const e = out.map((p, y) => p - (y === idOf(right) ? 1 : 0)), back = (at, n, m, e, act) => Float64Array.from({ length: n }, (_, i) => {
    let s = 0;
    for (let y = 0; y < m; y++) s += e[y] * w[at + y * (n + 1) + i];
    return s * (act ? 1 - act[i] ** 2 : 1);
  });
  const e2 = back(AT.out, H, V, e, a2), e1 = back(AT.two, H, H, e2, a1), e0 = back(AT.one, IN, H, e1, null);
  return { x, a0, a1, a2, out, e, e2, e1, e0 };
}

// ---------- the smallest model that can get France wrong ----------
// It hears how far east you are, and later how far north, and says which city you are in.
// The places, the start and the size of a step are the book's.
export const PLACES = [
  { name: 'Madrid', at: [40.4168, -3.7038] }, { name: 'Paris', at: [48.8575, 2.3514] }, { name: 'Berlin', at: [52.52, 13.405] }, { name: 'Barcelona', at: [41.3874, 2.1686] },
];
const DATA = [
  [[40.4167, -3.7033], [40.4153, -3.6835], [40.418, -3.7143], [40.4138, -3.6921], [40.4169, -3.7033]],
  [[48.8575, 2.3514], [48.8584, 2.2945], [48.853, 2.3499], [48.8606, 2.3376], [48.8606, 2.3522]],
  [[52.52, 13.405], [52.5163, 13.3777], [52.5169, 13.4019], [52.5074, 13.3904], [52.5251, 13.3694]],
  [[41.3874, 2.1686], [41.4036, 2.1744], [41.3819, 2.1773], [41.4145, 2.1527], [41.3809, 2.1228]],
];
const soft = (h) => {
  const m = Math.max(...h), e = h.map((v) => Math.exp(v - m)), s = e.reduce((a, b) => a + b, 0);
  return e.map((v) => v / s);
};
// `two`: also hears how far north you are, and knows Barcelona. North is measured from 46, so both numbers are small.
export const NORTH = 46;
export function gps(two = false) {
  const n = two ? 4 : 3, M = two ? [[0, 0], [0, 0], [0, 0], [0, 0]] : [[1], [0], [-1]], B = Array(n).fill(0);
  const see = ([north, east]) => (two ? [east, north - NORTH] : [east]);
  const hs = (at) => {
    const x = see(at);
    return M.map((m, k) => m.reduce((s, v, j) => s + v * x[j], B[k]));
  };
  const g = {
    M, B, two, n, steps: 0,
    heights: hs,
    bets: (at) => soft(hs(at)),
    wrong: (at, k) => -Math.log(g.bets(at)[k] + 1e-300),
    // One look at one place: what it said minus what was true, times what came in.
    blame(at, k) {
      const p = g.bets(at), x = see(at), e = p.map((v, j) => v - (j === k ? 1 : 0));
      return { x, p, e, dM: e.map((v) => x.map((q) => v * q)), dB: e };
    },
    step(rate) {
      const i = g.steps % (n * 5), k = (i * 1 + (two ? 1 : 1)) % n, at = DATA[k][Math.floor(i / n) % 5], b = g.blame(at, k);
      M.forEach((m, j) => m.forEach((_, q) => (m[q] -= rate * b.dM[j][q])));
      B.forEach((_, j) => (B[j] -= rate * b.dB[j]));
      g.steps++;
      return { at, k };
    },
    right: () => DATA.slice(0, n).every((l, k) => l.every((at) => g.bets(at).indexOf(Math.max(...g.bets(at))) === k)),
    sure: () => Math.min(...DATA.slice(0, n).map((l, k) => g.bets(l[0])[k])),
  };
  return g;
}
