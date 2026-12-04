import { makeSim, run } from './headless.mjs';
import { jumpController } from '../src/acts/lib/a67-jump.js';
import { EpisodeMeter } from '../src/acts/lib/a67-score.js';
const sim = await makeSim();
let n = 0, ok = [];
for (const crouch of [0.3, 0.6, 0.9])
for (const toe of [0, 0.15, 0.3])
for (const lean of [0, 0.15, 0.3, 0.45])
for (const pushTime of [0.1, 0.2]) {
  const p = { crouch, crouchTime: 0.6, pushTime, toe, arms: 0.5, land: 0.3, lean };
  sim.restoreWorld(); sim.reset('stand'); sim.controllers.clear(); sim.controllers.add(jumpController(sim, p));
  const m = new EpisodeMeter(sim, sim.d); run(sim, 6, () => m.step()); const r = m.result(); n++;
  if (r.landed) ok.push({ crouch, toe, lean, pushTime, rise: +r.rise.toFixed(1), air: +r.air.toFixed(2) });
}
console.log('landed+held 6s:', ok.length, 'of', n); console.log(ok.map(o => JSON.stringify(o)).join('\n'));
