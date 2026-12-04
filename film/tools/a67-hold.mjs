import { makeSim, run } from './headless.mjs';
import { jumpController } from '../src/acts/lib/a67-jump.js';
const sim = await makeSim();
const p = JSON.parse(process.argv[2]);
sim.reset('stand'); sim.controllers.add(jumpController(sim, p));
let fell = null; run(sim, 8, s => { if (fell === null && s.fallen()) fell = s.time; });
console.log('fell at', fell, 'final tilt', sim.tilt().toFixed(1), 'pelvis', sim.pelvisHeight().toFixed(2));
