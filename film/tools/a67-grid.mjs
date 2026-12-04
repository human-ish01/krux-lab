import { makeSim, run } from './headless.mjs';
import { jumpController } from '../src/acts/lib/a67-jump.js';
import { EpisodeMeter } from '../src/acts/lib/a67-score.js';
const sim = await makeSim();
const out = [];
for (const crouch of [0.2, 0.35, 0.5, 0.7])
for (const pushTime of [0.08, 0.15, 0.25])
for (const toe of [0, 0.2, 0.4])
for (const land of [0.1, 0.4]) {
  const p = { crouch, crouchTime: 0.6, pushTime, toe, arms: 0.4, land };
  sim.restoreWorld(); sim.reset('stand'); sim.controllers.clear(); sim.controllers.add(jumpController(sim, p));
  const m = new EpisodeMeter(sim, sim.d); run(sim, 6, () => m.step()); const r = m.result();
  out.push({ ...p, rise: r.rise.toFixed(1), air: r.air.toFixed(2), landed: r.landed, fell: r.fell });
}
const L = out.filter(o => o.landed);
console.log('landed', L.length, 'of', out.length);
console.log(L.map(o => JSON.stringify(o)).join('\n'));
console.log('fell examples', out.filter(o => o.fell).slice(0, 3).map(o => JSON.stringify(o)).join('\n'));
