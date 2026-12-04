import { makeSim, run } from './headless.mjs';
import { MLP } from '../src/acts/lib/a67-mlp.js';
import { brainController } from '../src/acts/lib/a67-brain.js';
const sim = await makeSim();
const res = [];
for (let seed = 1; seed <= 24; seed++) {
  sim.restoreWorld(); sim.reset('stand'); sim.controllers.clear();
  const net = new MLP([96, 64, 64, 29], seed);
  sim.controllers.add(brainController(sim, net));
  let fell = null;
  run(sim, 5, (s) => { if (fell === null && s.fallen()) fell = s.time; });
  res.push(fell);
}
console.log('fall times (s, null = still up at 5s):', res.map(x => x === null ? 'up' : x.toFixed(2)).join(' '));
console.log('still up after 3 s:', res.filter(x => x === null || x > 3).length, 'of', res.length);
console.log('seeds 1-6 up after 3s:', res.slice(0,6).filter(x => x === null || x > 3).length);
