import { makeSim, run } from './headless.mjs';
import { jumpController, EPISODE, randomParams } from '../src/acts/lib/a67-jump.js';
import { EpisodeMeter } from '../src/acts/lib/a67-score.js';
import { rng } from '../src/acts/lib/a67-mlp.js';
const sim = await makeSim();
export function episode(params, setup) {
  sim.restoreWorld(); sim.reset('stand'); sim.controllers.clear();
  setup?.(sim);
  sim.controllers.add(jumpController(sim, params));
  const meter = new EpisodeMeter(sim, sim.d);
  run(sim, EPISODE, () => meter.step());
  return meter.result();
}
const p = { crouch: 0.6, crouchTime: 0.5, pushTime: 0.12, toe: 0.3, arms: 1.0, land: 0.4 };
console.log('hand plan', episode(p));
// crouch only check: posture after crouch
const r = rng(7); let ok=0;
for (let i=0;i<20;i++){ const res = episode(randomParams(r)); if (res.landed) ok++; console.log(i, Object.entries(res).map(([k,v])=>k+'='+(typeof v==='number'?v.toFixed(2):v)).join(' ')); }
console.log('random plans landed', ok, '/20');
