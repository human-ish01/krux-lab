import { makeSim, run } from './headless.mjs';
const sim = await makeSim();
const A = (n) => sim.actuatorId(n);
const K0 = A('left_knee_joint');
function crouch(k) { const t = sim.keyCtrl('stand'); for (const s of ['left','right']) { t[A(`${s}_hip_pitch_joint`)] = -k/2; t[A(`${s}_knee_joint`)] = k; t[A(`${s}_ankle_pitch_joint`)] = -k/2; } return t; }
function settle(k) { sim.restoreWorld(); sim.reset('stand'); if (!k) return; const t = crouch(k), s0 = sim.keyCtrl('stand');
  run(sim, 1.5, (s) => { const f = Math.min(1, s.time); for (let a = 0; a < 29; a++) s.d.ctrl[a] = s0[a] + (t[a]-s0[a])*f; }); run(sim, 1); }
function trial(label, k, change, secs = 4, shove = null) {
  settle(k); change?.(); const t0 = sim.time; if (shove) sim.shove('torso_link', shove, 0.1);
  let fellAt = null, flips = 0, last = null, maxV = 0, vlate = 0, n = 0;
  run(sim, secs, (s) => {
    if (fellAt === null && s.fallen()) fellAt = s.time - t0;
    const v = s.jointVel(K0); const sg = Math.sign(v);
    if (last !== null && sg !== last && Math.abs(v) > 0.01) flips++; last = sg; maxV = Math.max(maxV, Math.abs(v));
    if (s.time - t0 > secs - 1) { vlate += Math.abs(v); n++; }
  });
  console.log(label.padEnd(30), 'z', sim.pelvisHeight().toFixed(3), 'fell', fellAt?.toFixed(2) ?? '-', 'flips', flips, 'maxKneeVel', maxV.toFixed(2), 'lateVel', (vlate/n).toFixed(4), 'err', ((sim.jointAngle(K0)-sim.d.ctrl[K0])*57.3).toFixed(2));
}
for (const s of [0.45, 0.4, 0.35, 0.3, 0.25]) trial(`straight kp x${s}`, 0, () => sim.setGains({ kp: (a) => sim.defaultKp[a]*s }), 8);
for (const s of [0.9, 0.8, 0.7, 0.6]) trial(`crouch kp x${s}`, 0.8, () => sim.setGains({ kp: (a) => sim.defaultKp[a]*s }), 6);
for (const s of [2, 4, 8, 16, 30]) trial(`crouch kp x${s} kd x1`, 0.8, () => sim.setGains({ kp: (a) => sim.defaultKp[a]*s }), 3);
for (const s of [4, 8, 16]) trial(`crouch kp x${s} kd x0`, 0.8, () => sim.setGains({ kp: (a) => sim.defaultKp[a]*s, kd: 0 }), 3);
for (const s of [0, 0.1, 1, 5]) trial(`crouch kd x${s} shove 60`, 0.8, () => sim.setGains({ kd: (a) => sim.defaultKd[a]*s }), 3, [60,0,0]);
for (const s of [0, 0.1, 1, 5]) trial(`straight kd x${s} shove 60`, 0, () => sim.setGains({ kd: (a) => sim.defaultKd[a]*s }), 3, [60,0,0]);
for (const s of [0.14, 0.13, 0.12, 0.11]) trial(`crouch torque x${s}`, 0.8, () => sim.setForceScale(s), 4);
