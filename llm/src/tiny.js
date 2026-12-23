// Tiny: a small, real language model. It reads up to five words and bets on the next one,
// the same job Llama and ChatGPT do. Everything it says in the film it says live, here.
//
//   five words -> a few numbers for each -> two layers of tanh -> a score for every word -> bets
//
// It knows only the sentences below. No numbers are typed in: `loss` is how wrong it is
// (cross-entropy, as for the big ones), and `slope` finds which way is downhill for every knob.

import PACKED from './tiny-knobs.js';

export const SENTENCES = `the capital of france is paris
the capital of india is delhi
the capital of japan is tokyo
the capital of italy is rome
the capital of egypt is cairo
the capital of spain is madrid
the capital of kenya is nairobi
the capital of peru is lima
the capital of nepal is kathmandu
the capital of france is paris and paris is old
the capital of france is a beautiful city
the capital of france is the home of my sister
the capital of france is one big city
paris is a beautiful city
rome is an old city
tokyo is a big city
cairo is a hot city
the sky is blue
the grass is green
the sun is hot
the snow is cold
the night is dark
the sea is deep
a cat sleeps on the mat
a dog runs in the park
a bird flies in the sky
a fish swims in the sea
a cow eats the grass
the cat is small
the dog is big
the bird is happy
i drink tea in the morning
i read a book at night
we play cricket in the park
we eat rice at night
my mother makes tea in the morning
my father reads a book
my brother plays cricket
my sister rides a bike
a ball rolls down the hill
water flows down the hill
the train goes to delhi
the train goes to rome
we go to the sea in summer
snow falls in winter
the moon comes out at night
the sun comes up in the morning
two and two is four
three and three is six`.split('\n');

const STOP = '.';
export const WORDS = [STOP, ...new Set(SENTENCES.join(' ').split(' '))];
const ID = new Map(WORDS.map((w, k) => [w, k]));
export const idOf = (w) => ID.get(w);
export const READS = 5; // how many words it can see at once
const V = WORDS.length, D = 8, H = 28;

// The last five words before the blank. -1 means there is nothing there.
export const context = (text) => {
  const t = (typeof text === 'string' ? text.trim().split(/\s+/).filter(Boolean) : text).map((w) => (typeof w === 'number' ? w : ID.get(w.toLowerCase())));
  return [...Array(READS).fill(-1), ...t].slice(-READS);
};
// A sentence is a lesson for every word in it: given what came before, guess this one.
export const lessonsOf = (s) => {
  const w = [...s.split(' '), STOP];
  return w.map((x, k) => ({ x: context(w.slice(0, k)), y: ID.get(x) }));
};
export const LESSONS = SENTENCES.flatMap(lessonsOf);

export function dice(seed) {
  let s = seed | 0;
  const r = () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return { r, g: () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r()) };
}

// Where each block of knobs starts.
const IN = READS * D;
export const AT = { words: 0, one: V * D, two: V * D + (IN + 1) * H, out: V * D + (IN + 1) * H + (H + 1) * H };
export const KNOBS = AT.out + (H + 1) * V;

export function fresh(seed, size = 1) {
  const { g } = dice(seed), w = new Float64Array(KNOBS);
  for (let k = 0; k < AT.one; k++) w[k] = g() * 0.8 * size;
  const layer = (at, i, o, s) => {
    for (let y = 0; y < o; y++) for (let x = 0; x < i; x++) w[at + y * (i + 1) + x] = (g() * s) / Math.sqrt(i);
  };
  layer(AT.one, IN, H, 1.6 * size);
  layer(AT.two, H, H, 1.6 * size);
  layer(AT.out, H, V, 0.6 * size);
  return w;
}

const a0 = new Float64Array(IN), a1 = new Float64Array(H), a2 = new Float64Array(H), p = new Float64Array(V);
const d1 = new Float64Array(H), d2 = new Float64Array(H), d0 = new Float64Array(IN);

// One reading. Leaves the bets for every word in `p`. Chapter 4 takes the folds out: then nothing bends.
let folds = true;
const bend = (z) => (folds ? Math.tanh(z) : z);
function read(w, x) {
  for (let k = 0; k < READS; k++) for (let j = 0; j < D; j++) a0[k * D + j] = x[k] < 0 ? 0 : w[x[k] * D + j];
  let q = AT.one;
  for (let y = 0; y < H; y++, q += IN + 1) {
    let z = w[q + IN];
    for (let i = 0; i < IN; i++) z += w[q + i] * a0[i];
    a1[y] = bend(z);
  }
  for (let y = 0; y < H; y++, q += H + 1) {
    let z = w[q + H];
    for (let i = 0; i < H; i++) z += w[q + i] * a1[i];
    a2[y] = bend(z);
  }
  let top = -Infinity;
  for (let y = 0; y < V; y++, q += H + 1) {
    let z = w[q + H];
    for (let i = 0; i < H; i++) z += w[q + i] * a2[i];
    p[y] = z;
    if (z > top) top = z;
  }
  let sum = 0;
  for (let y = 0; y < V; y++) sum += p[y] = Math.exp(p[y] - top);
  for (let y = 0; y < V; y++) p[y] /= sum;
  return p;
}
export function bets(w, text, o = {}) {
  folds = o.folds !== false;
  const p2 = Float64Array.from(read(w, context(text)));
  folds = true;
  return p2;
}

// How wrong it is, on average, over some lessons.
export function loss(w, L) {
  let e = 0;
  for (const l of L) e -= Math.log(read(w, l.x)[l.y] + 1e-300);
  return e / L.length;
}

// The slope for every knob at once. (How this works is the story of chapter 3.)
export function slope(w, L, s = new Float64Array(KNOBS)) {
  s.fill(0);
  const m = 1 / L.length;
  for (const l of L) {
    read(w, l.x);
    d2.fill(0);
    d1.fill(0);
    d0.fill(0);
    let q = AT.out;
    for (let y = 0; y < V; y++, q += H + 1) {
      const e = (p[y] - (y === l.y ? 1 : 0)) * m;
      for (let i = 0; i < H; i++) (s[q + i] += e * a2[i]), (d2[i] += e * w[q + i]);
      s[q + H] += e;
    }
    q = AT.two;
    for (let y = 0; y < H; y++, q += H + 1) {
      const e = d2[y] * (1 - a2[y] * a2[y]);
      for (let i = 0; i < H; i++) (s[q + i] += e * a1[i]), (d1[i] += e * w[q + i]);
      s[q + H] += e;
    }
    q = AT.one;
    for (let y = 0; y < H; y++, q += IN + 1) {
      const e = d1[y] * (1 - a1[y] * a1[y]);
      for (let i = 0; i < IN; i++) (s[q + i] += e * a0[i]), (d0[i] += e * w[q + i]);
      s[q + IN] += e;
    }
    for (let k = 0; k < READS; k++) if (l.x[k] >= 0) for (let j = 0; j < D; j++) s[l.x[k] * D + j] += d0[k * D + j];
  }
  return s;
}

// The same slopes, the slow way: nudge every knob, one by one, and ask again. Timed.
export function nudgeAll(from = TRAINED, L = PARIS) {
  const w = from.slice(), slopes = new Float64Array(KNOBS), was = loss(w, L), t0 = performance.now();
  for (let i = 0; i < KNOBS; i++) {
    w[i] += 1e-5;
    slopes[i] = (loss(w, L) - was) / 1e-5;
    w[i] = from[i];
  }
  return { slopes, ms: performance.now() - t0 };
}

// And the fast way, timed, checked against the slow one.
export function backAll(slow, from = TRAINED, L = PARIS) {
  const t0 = performance.now();
  let s;
  for (let k = 0; k < 300; k++) s = slope(from, L);
  return { ms: (performance.now() - t0) / 300, same: s.every((v, i) => Math.abs(v - slow[i]) < 1e-3) };
}

// Let it talk: draw a word from its bets, add it, read again.
export function talk(w, rnd, start = '', most = 11, heat = 1) {
  const said = start ? start.split(' ') : [];
  while (said.length < most) {
    const b = read(w, context(said));
    let sum = 0;
    const q = Float64Array.from(b, (v) => (sum += heat === 1 ? v : v ** (1 / heat)));
    const r = rnd() * sum, k = q.findIndex((v) => v >= r);
    if (!k) break;
    said.push(WORDS[k]);
  }
  return said.join(' ');
}

// ---------- Tiny as the film meets it ----------
export const TRAINED = Float64Array.from(new Float32Array(Uint8Array.from(atob(PACKED), (c) => c.charCodeAt(0)).buffer));
export const FRANCE = 'the capital of france is';
// One lesson: after these words comes this word.
export const lesson = (text, next) => ({ x: context(text), y: ID.get(next) });
export const PARIS = [lesson(FRANCE, 'paris')];

// Two of its knobs that get in each other's way. One is among the numbers it keeps for "france", the other
// among those for "is". Turning is measured from where training left them.
export const RED = { k: idOf('france') * D + 7, lo: -1, hi: 4 }, BLUE = { k: idOf('is') * D, lo: -1, hi: 4 };
export const turned = (red = 0, blue = 0) => {
  const w = TRAINED.slice();
  w[RED.k] += red;
  w[BLUE.k] += blue;
  return w;
};

// Walk downhill on some lessons, never more than `most` in one step. Gives the knobs after each step.
export function* descend(from, L, { rate = 0.3, most = 0.05 } = {}) {
  const w = from.slice(), s = new Float64Array(KNOBS);
  for (;;) {
    slope(w, L, s);
    const len = Math.sqrt(s.reduce((q, v) => q + v * v, 0)), lr = Math.min(rate, most / (len + 1e-12));
    for (let i = 0; i < KNOBS; i++) w[i] -= lr * s[i];
    yield w;
  }
}

// Random directions, each block of knobs scaled to the size of that block, the way the book cuts its slices.
// The last block (the scores) stays put, like the book moves only the first half of Llama.
const BLOCKS = [[0, AT.one], [AT.one, AT.two], [AT.two, AT.out]];
export function direction(w, seed) {
  const { g } = dice(seed), d = new Float64Array(KNOBS);
  for (const [a, z] of BLOCKS) {
    let nw = 0, nd = 0;
    for (let i = a; i < z; i++) (d[i] = g()), (nd += d[i] ** 2), (nw += w[i] ** 2);
    for (let i = a; i < z; i++) d[i] *= Math.sqrt(nw / nd);
  }
  return d;
}
