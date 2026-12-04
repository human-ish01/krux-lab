import { makeSim, run } from './headless.mjs';
const sim = await makeSim();
const knee = sim.actuatorId('left_knee_joint');
function trial(label, setup, secs = 5) {
  sim.restoreWorld(); sim.reset('stand'); setup();
  let fellAt = null, minZ = 9, vsum = 0, n = 0, maxTq = 0;
  run(sim, secs, (s) => {
    if (fellAt === null && s.fallen()) fellAt = s.time;
    minZ = Math.min(minZ, s.pelvisHeight());
    if (s.time > 1) { let v = 0; for (let a = 0; a < 12; a++) v += s.jointVel(a) ** 2; vsum += Math.sqrt(v / 12); n++; }
    maxTq = Math.max(maxTq, Math.abs(s.torque(knee)) / s.forceLimit(knee));
  });
  console.log(label.padEnd(28), 'z', sim.pelvisHeight().toFixed(3), 'minZ', minZ.toFixed(3), 'tilt', sim.tilt().toFixed(1), 'fell', fellAt?.toFixed(2) ?? '-', 'legVelRMS', (vsum / Math.max(1, n)).toFixed(3), 'kneeEffortMax', maxTq.toFixed(2));
}
console.log('default kd sample', Array.from(sim.kd.slice(0, 6)).map(x=>x.toFixed(2)));
trial('motors off', () => sim.setMotors(false));
for (const s of [1, 0.5, 0.2, 0.1, 0.05, 0.03, 0.02, 0.01]) trial(`kp x${s} (kd fixed)`, () => sim.setGains({ kp: (a) => sim.defaultKp[a] * s }));
for (const s of [0, 0.1, 0.3, 1, 3, 10]) trial(`kd x${s}`, () => sim.setGains({ kd: (a) => sim.defaultKd[a] * s }));
for (const s of [1, 0.5, 0.3, 0.2, 0.15, 0.1, 0.05]) trial(`torque x${s}`, () => sim.setForceScale(s));
