// Hand Lab: stand-key arm values; ramped crouch; waving under physics.
import { makeSim, run } from './headless.mjs';
import { crouchTargets } from '../src/acts/lib/a23-motion.js';
const sim = await makeSim();
const A = (n) => sim.actuatorId(n);
const st = sim.keyCtrl('stand');
console.log('stand arm', ['left_shoulder_pitch_joint','left_shoulder_roll_joint','left_shoulder_yaw_joint','left_elbow_joint','left_hip_pitch_joint','left_knee_joint','left_ankle_pitch_joint'].map((n) => `${n}=${st[A(n)].toFixed(2)}`).join(' '));
const ramp = (k, dur) => {
  sim.reset('stand');
  const from = sim.keyCtrl('stand');
  const to = crouchTargets(sim, k);
  sim.controllers.clear();
  const t0 = sim.time;
  sim.controllers.add((s, d) => { const f = Math.min(1, (s.time - t0) / dur); const e = f * f * (3 - 2 * f); for (let a = 0; a < s.m.nu; a++) d.ctrl[a] = from[a] + (to[a] - from[a]) * e; });
  run(sim, dur + 2);
  console.log(`crouch k=${k} over ${dur}s: pelvis ${sim.pelvisHeight().toFixed(3)} fallen ${sim.fallen()}`);
};
for (const k of [0.4, 0.8, 1.2]) for (const dur of [0.8, 1.5]) ramp(k, dur);
// wave: raise, then swing the elbow
for (const [amp, hz] of [[0.5, 1.5], [0.7, 2]]) {
  sim.reset('stand');
  sim.controllers.clear();
  const base = sim.keyCtrl('stand');
  const t0 = sim.time;
  let minZ = 9;
  sim.controllers.add((s, d) => {
    const t = s.time - t0;
    const up = Math.min(1, t / 0.8);
    const e = up * up * (3 - 2 * up);
    for (let a = 0; a < s.m.nu; a++) d.ctrl[a] = base[a];
    d.ctrl[A('right_shoulder_roll_joint')] = base[A('right_shoulder_roll_joint')] + (-1.3 - base[A('right_shoulder_roll_joint')]) * e;
    d.ctrl[A('right_shoulder_yaw_joint')] = base[A('right_shoulder_yaw_joint')] + (-1.4 - base[A('right_shoulder_yaw_joint')]) * e;
    d.ctrl[A('right_elbow_joint')] = 0.3 + (t > 0.8 ? amp * Math.sin(2 * Math.PI * hz * (t - 0.8)) : 0);
  });
  run(sim, 4, (s) => { const b = s.bodyId('right_wrist_yaw_link'); if (s.time - t0 > 1) minZ = Math.min(minZ, s.d.xpos[3 * b + 2]); });
  console.log(`wave amp ${amp} at ${hz} Hz: fallen ${sim.fallen()}, lowest hand height while waving ${minZ.toFixed(2)} m (shoulder 1.08)`);
}
