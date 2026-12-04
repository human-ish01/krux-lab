import { makeSim, run } from './headless.mjs';
import { maxSpeed } from '../src/acts/lib/a45-physics.js';
const sim = await makeSim(); sim.reset('stand'); sim.setTimestep(0.03);
let first = null; run(sim, 3, s => { const v = maxSpeed(s.d); if (first === null && v > 100) first = s.time; if (first !== null) console.log(s.time.toFixed(2), v.toExponential(1), 'pelvis z', s.pelvisHeight().toFixed(2)); if (first !== null && s.time > first + 0.6) return false; });
