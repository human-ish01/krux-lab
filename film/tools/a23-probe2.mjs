import { makeSim, run } from './headless.mjs';
const sim = await makeSim();
const A = (n) => sim.actuatorId(n);
const knees = [A('left_knee_joint'), A('right_knee_joint')];
function crouchTargets(k) { // k = knee bend rad
  const t = sim.keyCtrl('stand');
  for (const s of ['left', 'right']) {
    t[A(`${s}_hip_pitch_joint`)] = -k / 2; t[A(`${s}_knee_joint`)] = k; t[A(`${s}_ankle_pitch_joint`)] = -k / 2;
  }
  return t;
}
function settle(k) { sim.restoreWorld(); sim.reset('stand'); const t = crouchTargets(k); const s0 = sim.keyCtrl('stand');
  run(sim, 1.5, (s) => { const f = Math.min(1, s.time / 1.0); for (let a = 0; a < 29; a++) s.d.ctrl[a] = s0[a] + (t[a] - s0[a]) * f; });
  run(sim, 1.0); }
function trial(label, k, change, secs = 5, shove = null) {
  settle(k); change?.();
  const t0 = sim.time; if (shove) sim.shove('torso_link', shove, 0.1);
  let fellAt = null, minZ = 9, maxEff = 0, osc = 0, last = null, crossings = 0;
  const qk0 = sim.jointAngle(knees[0]);
  run(sim, secs, (s) => {
    if (fellAt === null && s.fallen()) fellAt = s.time - t0;
    minZ = Math.min(minZ, s.pelvisHeight());
    maxEff = Math.max(maxEff, Math.abs(s.torque(knees[0])) / s.forceLimit(knees[0]));
    const e = s.jointAngle(knees[0]) - s.d.ctrl[knees[0]];
    const sg = Math.sign(s.jointVel(knees[0])); if (last !== null && sg !== last && Math.abs(s.jointVel(knees[0])) > 0.02) crossings++; last = sg;
  });
  console.log(label.padEnd(30), 'z', sim.pelvisHeight().toFixed(3), 'minZ', minZ.toFixed(3), 'fell', fellAt?.toFixed(2) ?? '-', 'kneeTq', sim.torque(knees[0]).toFixed(1), 'effMax', maxEff.toFixed(2), 'kneeErrDeg', ((sim.jointAngle(knees[0]) - sim.d.ctrl[knees[0]]) * 57.3).toFixed(1), 'velFlips', crossings);
}
for (const k of [0.4, 0.8, 1.2]) trial(`crouch k=${k} default`, k, null);
const K = 0.8;
for (const s of [0.5, 0.3, 0.2, 0.15, 0.1, 0.07, 0.05]) trial(`kp x${s}`, K, () => sim.setGains({ kp: (a) => sim.defaultKp[a] * s }));
for (const s of [0, 0.05, 0.2, 1, 5]) trial(`kd x${s} shove 150`, K, () => sim.setGains({ kd: (a) => sim.defaultKd[a] * s }), 3, [150, 0, 0]);
for (const s of [0.5, 0.3, 0.2, 0.15, 0.1]) trial(`torque x${s}`, K, () => sim.setForceScale(s));
