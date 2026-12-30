// Chapter 8's numbers.
//
// The six callers and what they carry (WANT, HAVE, TELL) are made up by hand, small enough to check on paper.
// The machine that finds out what "bank" means is trained here, live, in the reader's browser.
// The sizes of the big ones (GPT-2, DeepSeek R1) are from chapter 8 of the book; `bytes` does its sums again.

export { rng } from './mind7.js';
import { rng } from './mind7.js';

export const SIX = ['The', 'reliability', 'of', 'Wikipedia', 'is', 'very'];
export const FLAG = ['The', 'American', 'flag', 'is', 'red', ',', 'white', ',', 'and'];
export const DUCKS = ['We', 'met', 'at', 'the', 'bank', 'and', 'fed', 'the', 'ducks'];
export const LOAN = ['We', 'met', 'at', 'the', 'bank', 'and', 'got', 'a', 'loan'];

// Four things a word can look for, and four things a word can be. 0 no, 1 a bit, 2 yes.
export const TRAITS = ['a thing', 'a name', 'doubtful', 'a small word'];
export const HAVE = [[0, 0, 0, 2], [2, 0, 0, 0], [0, 0, 0, 2], [2, 2, 2, 0], [0, 0, 0, 2], [0, 0, 0, 1]];
export const WANT = [1, 0, 2, 0];              // what "very" is looking for
export const TELL = [0, 0.1, 0, 1, 0, 0];      // how much doubt each word has to tell
export const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
export const scores = (want) => HAVE.map((h) => dot(want, h));
export function softmax(x, by = 1) {
  const m = Math.max(...x), e = x.map((v) => Math.exp((v - m) / by)), s = e.reduce((a, b) => a + b, 0);
  return e.map((v) => v / s);
}
export const shares = (want, by = 2) => softmax(scores(want), by);
export const pc = (p) => (p < 0.005 ? '0%' : p < 0.01 ? '<1%' : `${Math.round(p * 100)}%`);

// ---------------------------------------------------------------- what does "bank" mean?
const START = ['We met at the', 'She sat by the', 'They ran to the'].map((s) => s.split(' ')), VERB = ['fed', 'saw', 'got', 'found', 'liked'], ART = ['the', 'a'];
export const WET = ['ducks', 'boat', 'fish', 'mud'], DRY = ['loan', 'cheque', 'cash', 'vault'];
const VOCAB = [...new Set([...START.flat(), 'bank', 'and', ...VERB, ...ART, ...WET, ...DRY])], ID = Object.fromEntries(VOCAB.map((w, i) => [w, i]));

// One word looks around, once. Every word has a card of 6 numbers; three small tables turn a card into a question,
// a label and a message. `bank` asks, all nine words may answer, and what comes in decides: river or money.
export function makeListener(seed = 5) {
  const r = rng(seed), d = 6, q = 4, n = VOCAB.length, N = n * d + d * q * 2 + d, w = Float64Array.from({ length: N }, () => (r() - 0.5) * 0.5), m = new Float64Array(N), v = new Float64Array(N);
  const oQ = n * d, oK = oQ + d * q, oV = oK + d * q;
  let t = 0, seen = 0;
  const pick = (a) => a[Math.floor(r() * a.length) % a.length];
  const sentence = () => { const wet = r() < 0.5; return { ids: [...pick(START), 'bank', 'and', pick(VERB), pick(ART), pick(wet ? WET : DRY)].map((x) => ID[x]), wet: +wet }; };
  function look(ids, deaf) {
    const Q = new Float64Array(q), S = [], K = [], V = [];
    for (let j = 0; j < q; j++) for (let i = 0; i < d; i++) Q[j] += w[ids[4] * d + i] * w[oQ + i * q + j];
    for (const id of ids) {
      const k = new Float64Array(q); let s = 0, val = 0;
      for (let j = 0; j < q; j++) { for (let i = 0; i < d; i++) k[j] += w[id * d + i] * w[oK + i * q + j]; s += k[j] * Q[j]; }
      for (let i = 0; i < d; i++) val += w[id * d + i] * w[oV + i];
      K.push(k); S.push(s / 2); V.push(val);
    }
    const A = deaf ? ids.map((_, i) => +(i === 4)) : softmax(S), out = A.reduce((a, p, i) => a + p * V[i], 0);
    return { Q, K, V, A, out, wet: 1 / (1 + Math.exp(-out)) };
  }
  function step(k = 1) {
    while (k--) {
      const g = new Float64Array(N), B = 32;
      t++; seen += B;
      for (let b = 0; b < B; b++) {
        const { ids, wet } = sentence(), { Q, K, V, A, out, wet: p } = look(ids), e = (p - wet) / B, dQ = new Float64Array(q), me = ids[4];
        ids.forEach((id, z) => {
          const dV = e * A[z], dS = (e * A[z] * (V[z] - out)) / 2;
          for (let i = 0; i < d; i++) { g[oV + i] += dV * w[id * d + i]; g[id * d + i] += dV * w[oV + i]; }
          for (let j = 0; j < q; j++) { dQ[j] += dS * K[z][j]; for (let i = 0; i < d; i++) { g[oK + i * q + j] += dS * Q[j] * w[id * d + i]; g[id * d + i] += dS * Q[j] * w[oK + i * q + j]; } }
        });
        for (let j = 0; j < q; j++) for (let i = 0; i < d; i++) { g[oQ + i * q + j] += dQ[j] * w[me * d + i]; g[me * d + i] += dQ[j] * w[oQ + i * q + j]; }
      }
      for (let i = 0; i < N; i++) { m[i] = 0.9 * m[i] + 0.1 * g[i]; v[i] = 0.999 * v[i] + 0.001 * g[i] * g[i]; w[i] -= (0.01 * (m[i] / (1 - 0.9 ** t))) / (Math.sqrt(v[i] / (1 - 0.999 ** t)) + 1e-8); }
    }
  }
  const exam = Array.from({ length: 200 }, sentence);
  return {
    step, get t() { return t; }, get seen() { return seen; },
    ask: (words, deaf) => look(words.map((x) => ID[x]), deaf),
    right: (deaf) => exam.filter((s) => (look(s.ids, deaf).wet > 0.5) === !!s.wet).length / exam.length,
  };
}
let done = null;
export const listenerDone = () => (done ||= ((x) => (x.step(300), x))(makeListener()));

// ---------------------------------------------------------------- what remembering costs, in bytes per word
const R1 = { layers: 61, heads: 128, size: 128, note: 576 }; // two bytes for every number
export const bytes = {
  all: 2 * R1.size * R1.heads * R1.layers * 2,       // every operator keeps a label and a message
  eight: 2 * R1.size * (R1.heads / 8) * R1.layers * 2, // eight operators share
  one: 2 * R1.size * R1.layers * 2,                  // everybody shares
  note: R1.note * R1.layers * 2,                     // one short note, which every operator reads in his own way
};
export const size = (b) => (b >= 1e12 ? `${(b / 1e12).toFixed(1)} TB` : b >= 1e9 ? `${Math.round(b / 1e9)} GB` : b >= 1e6 ? `${(b / 1e6).toFixed(b < 1e7 ? 1 : 0)} MB` : `${Math.round(b / 1e3)} KB`);
export const triangle = (n) => (n * (n + 1)) / 2;
