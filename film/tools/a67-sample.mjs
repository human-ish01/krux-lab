import { makeSim, run } from './headless.mjs';
import { jumpController, randomParams } from '../src/acts/lib/a67-jump.js';
import { EpisodeMeter } from '../src/acts/lib/a67-score.js';
import { rng } from '../src/acts/lib/a67-mlp.js';
const sim = await makeSim();
const seed = +process.argv[2] || 1; const N = +process.argv[3] || 60; const T = +process.argv[4] || 6;
const rand = rng(seed); const good = [];
for (let i = 0; i < N; i++) {
  const p = randomParams(rand);
  sim.restoreWorld(); sim.reset('stand'); sim.controllers.clear(); sim.controllers.add(jumpController(sim, p));
  const meter = new EpisodeMeter(sim, sim.d); run(sim, T, () => meter.step());
  const r = meter.result();
  if (r.landed) good.push({ rise: +r.rise.toFixed(1), air: +r.air.toFixed(2), p });
}
console.log(JSON.stringify({ seed, N, T, landed: good.length, best: good.sort((a,b)=>b.rise-a.rise).slice(0,3) }));
