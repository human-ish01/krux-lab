import { makeSim, run } from './headless.mjs';
import { jumpController } from '../src/acts/lib/a67-jump.js';
const sim = await makeSim();
const cases = {
  'no jump at all (crouch .2 slow straighten, no toe/arms/land)': { crouch: 0.2, crouchTime: 0.6, pushTime: 0.3, toe: 0, arms: 0, land: 0 },
  'same + arms 0.4': { crouch: 0.2, crouchTime: 0.6, pushTime: 0.3, toe: 0, arms: 0.4, land: 0 },
  'same + toe 0.2': { crouch: 0.2, crouchTime: 0.6, pushTime: 0.3, toe: 0.2, arms: 0, land: 0 },
  'fast push .08 only': { crouch: 0.2, crouchTime: 0.6, pushTime: 0.08, toe: 0, arms: 0, land: 0 },
  'crouch .6 fast push, nothing else': { crouch: 0.6, crouchTime: 0.6, pushTime: 0.1, toe: 0, arms: 0, land: 0.3 },
};
for (const [k, p] of Object.entries(cases)) {
  sim.restoreWorld(); sim.reset('stand'); sim.controllers.clear(); sim.controllers.add(jumpController(sim, p));
  let fell = null, maxTilt = 0; const tl = [];
  run(sim, 6, s => { if (fell === null && s.fallen()) fell = s.time; maxTilt = Math.max(maxTilt, s.tilt()); });
  console.log(k.padEnd(62), 'fell', fell?.toFixed(2) ?? 'no', 'maxTilt', maxTilt.toFixed(0), 'com x', sim.com()[0].toFixed(2));
}
