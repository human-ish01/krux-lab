// Trains Tiny and writes src/tiny-knobs.js, the knobs the film starts from.
//
//   node tools/train-tiny.mjs
//
// It is plain gradient descent on the sentences in src/tiny.js. We stop at a moment when Tiny is
// about as sure of "paris" as Llama 3.2 1B is in the book (39%), so the film can put them side by side.

import { writeFileSync } from 'node:fs';
import { bets, dice, fresh, idOf, KNOBS, LESSONS, loss, slope } from '../src/tiny.js';

const SEED = 41, STEPS = 3000, RATE = 0.6, BATCH = 16, WANT = 0.392;
const { r } = dice(SEED * 7 + 1), s = new Float64Array(KNOBS), paris = idOf('paris');
let w = fresh(SEED), best = null;
for (let k = 1; k <= STEPS; k++) {
  const some = Array.from({ length: BATCH }, () => LESSONS[(r() * LESSONS.length) | 0]);
  slope(w, some, s);
  for (let i = 0; i < KNOBS; i++) w[i] -= RATE * s[i];
  if (k < STEPS / 2 || Math.abs(bets(w, 'the capital of france is')[paris] - WANT) > 0.004) continue;
  const e = loss(w, LESSONS);
  if (!best || e < best.e) best = { k, e, w: Float32Array.from(w) };
}
const b64 = Buffer.from(best.w.buffer).toString('base64');
writeFileSync(new URL('../src/tiny-knobs.js', import.meta.url), `// Made by tools/train-tiny.mjs: ${KNOBS} knobs after ${best.k} steps downhill. Don't edit.\nexport default '${b64}';\n`);
console.log(`step ${best.k}, loss ${best.e.toFixed(3)}, paris ${(bets(best.w, 'the capital of france is')[paris] * 100).toFixed(1)}%`);
