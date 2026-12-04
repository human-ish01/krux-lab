import { makeSim, run } from './headless.mjs';
import { crouchTargets } from '../src/acts/lib/a23-motion.js';
const sim = await makeSim();
const knees = ['left_knee_joint', 'right_knee_joint'].map((n) => sim.actuatorId(n));
function settle() { sim.restoreWorld(); sim.reset('stand'); const t = crouchTargets(sim, 0.8), s0 = sim.keyCtrl('stand'); const t0 = sim.time;
  run(sim, 1.6, (s) => { const f = Math.min(1, (s.time - t0)); const e = f*f*(3-2*f); for (let a = 0; a < 29; a++) s.d.ctrl[a] = s0[a] + (t[a]-s0[a])*e; }); run(sim, 0.6); }
settle();
const rows = [];
for (let a = 0; a < 29; a++) rows.push([sim.actuatorNames[a], Math.abs(sim.torque(a)), sim.forceLimit(a)]);
rows.sort((x, y) => y[1] / y[2] - x[1] / x[2]);
for (const [n, t, l] of rows.slice(0, 8)) console.log(n.padEnd(28), t.toFixed(1).padStart(6), '/', l, '=', (100 * t / l).toFixed(1) + '%');
const need = Math.abs(sim.torque(knees[0]));
console.log('knee need', need.toFixed(2));
for (const frac of [1.1, 1.02, 0.95, 0.85, 0.7]) {
  settle(); const cap = need * frac;
  for (const k of knees) { sim.m.actuator_forcerange[2*k] = -cap; sim.m.actuator_forcerange[2*k+1] = cap; }
  let fell = null; const t0 = sim.time; let minZ = 9;
  run(sim, 4, (s) => { if (fell === null && s.fallen()) fell = s.time - t0; minZ = Math.min(minZ, s.pelvisHeight()); });
  console.log(`knee cap ${frac}x need (${cap.toFixed(1)} N·m)`.padEnd(32), 'fell', fell?.toFixed(2) ?? '-', 'minZ', minZ.toFixed(3));
}
// drop from hanging, motors off: pelvis-height criterion
sim.restoreWorld(); sim.reset('stand'); sim.harness.on = true; sim.setMotors(false); run(sim, 3);
console.log('hanging limp: tilt', sim.tilt().toFixed(1), 'pelvis', sim.pelvisHeight().toFixed(3));
sim.harness.on = false; const t0 = sim.time; let below = null;
run(sim, 3, (s) => { if (below === null && s.pelvisHeight() < 0.42) below = s.time - t0; });
console.log('drop: pelvis below 0.42 m after', below?.toFixed(2), 'final', sim.pelvisHeight().toFixed(3));
