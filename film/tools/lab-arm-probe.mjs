// Hand Lab: arm joint ranges and which way each one moves the hand; geom groups; wave and crouch under physics.
import { makeSim, run } from './headless.mjs';
import { crouchTargets } from '../src/acts/lib/a23-motion.js';
const sim = await makeSim();
const m = sim.m;
const groups = {};
for (let g = 0; g < m.ngeom; g++) { const k = `${m.geom_group[g]}:type${m.geom_type[g]}`; groups[k] = (groups[k] || 0) + 1; }
console.log('geom groups', groups);
for (const n of sim.actuatorNames.filter((n) => /shoulder|elbow|wrist_roll/.test(n))) {
  const a = sim.actuatorId(n);
  console.log(n, sim.jointRange[a].map((v) => v.toFixed(2)).join('..'), 'limit', sim.forceLimit(a).toFixed(0));
}
const hand = (s) => { const b = sim.bodyId(`${s}_wrist_yaw_link`); return [0, 1, 2].map((k) => sim.d.xpos[3 * b + k].toFixed(2)).join(','); };
const tryPose = (label, set) => {
  sim.reset('stand');
  const t = sim.keyCtrl('stand');
  set(t);
  sim.controllers.clear();
  sim.controllers.add((s) => s.setTargets(t));
  run(sim, 1.5);
  console.log(label, 'L hand', hand('left'), 'R hand', hand('right'), 'fallen', sim.fallen());
};
const A = (n) => sim.actuatorId(n);
tryPose('stand', () => {});
tryPose('L pitch -1.5', (t) => (t[A('left_shoulder_pitch_joint')] = -1.5));
tryPose('L roll +1.2', (t) => (t[A('left_shoulder_roll_joint')] = 1.2));
tryPose('R roll -1.2', (t) => (t[A('right_shoulder_roll_joint')] = -1.2));
tryPose('L elbow +1.2', (t) => (t[A('left_elbow_joint')] = 1.2));
tryPose('R wave base', (t) => { t[A('right_shoulder_roll_joint')] = -1.3; t[A('right_shoulder_yaw_joint')] = 1.4; t[A('right_elbow_joint')] = 0.2; });
tryPose('R wave base2', (t) => { t[A('right_shoulder_roll_joint')] = -1.3; t[A('right_shoulder_yaw_joint')] = -1.4; t[A('right_elbow_joint')] = 0.2; });
tryPose('R up front', (t) => { t[A('right_shoulder_pitch_joint')] = -2.6; t[A('right_elbow_joint')] = 0.0; });
for (const k of [0.6, 1.0, 1.4]) tryPose(`crouch ${k}`, (t) => t.set(crouchTargets(sim, k)));
console.log('shoulder height R', (() => { sim.reset('stand'); const b = sim.bodyId('right_shoulder_pitch_link'); return sim.d.xpos[3 * b + 2].toFixed(2); })());
