import { makeSim, run } from './headless.mjs';
import { jumpController, EPISODE, randomParams, mutate } from '../src/acts/lib/a67-jump.js';
import { EpisodeMeter, scoreOf, DEFAULT_WEIGHTS } from '../src/acts/lib/a67-score.js';
import { rng, gaussian } from '../src/acts/lib/a67-mlp.js';
const sim = await makeSim();
function episode(params, setup) {
  sim.restoreWorld(); sim.reset('stand'); sim.controllers.clear();
  setup?.(sim);
  sim.controllers.add(jumpController(sim, params));
  const meter = new EpisodeMeter(sim, sim.d);
  run(sim, EPISODE, () => meter.step());
  return meter.result();
}
const fmt = (r) => Object.entries(r).map(([k,v])=>k+'='+(typeof v==='number'?v.toFixed(2):v)).join(' ');
function search(weights, seed, gens = 20, pop = 6) {
  const rand = rng(seed);
  let pool = Array.from({length: pop}, () => randomParams(rand));
  let best = null;
  const curve = [];
  for (let g = 0; g < gens; g++) {
    const scored = pool.map(p => { const r = episode(p); return { p, r, s: scoreOf(r, weights) }; });
    if (best) scored.push(best);
    scored.sort((a, b) => b.s - a.s);
    best = scored[0];
    curve.push(best.s.toFixed(1));
    pool = Array.from({length: pop}, () => mutate(best.p, rand, gaussian));
  }
  return { best, curve };
}
const which = process.argv[2] || 'default';
const W = { default: DEFAULT_WEIGHTS, safe: { rise: 1, upright: 20, landed: 60, energy: -0.01 }, air: { air: 1 }, rise: { rise: 1 } }[which];
for (const seed of [1, 2, 3]) {
  const { best, curve } = search(W, seed);
  console.log(which, 'seed', seed, 'curve', curve.join(' '));
  console.log('   best', fmt(best.r), JSON.stringify(best.p));
}
// hold check: run the best default plan for 8 s and report when (if) it falls
