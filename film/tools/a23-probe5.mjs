import { makeSim, run } from './headless.mjs';
const sim = await makeSim();
const m = sim.m;
function torqueMode() {
  for (let a = 0; a < m.nu; a++) {
    for (let k = 0; k < 10; k++) { m.actuator_gainprm[a*10+k] = 0; m.actuator_biasprm[a*10+k] = 0; }
    m.actuator_gainprm[a*10] = 1;
    const lim = sim.forceLimit(a); m.actuator_ctrlrange[2*a] = -lim; m.actuator_ctrlrange[2*a+1] = lim;
  }
}
function trial(label, kpS, kdS) {
  sim.restoreWorld(); sim.reset('stand'); const target = sim.keyCtrl('stand'); torqueMode();
  let fell = null, flips = 0, last = null;
  const K = sim.actuatorId('left_knee_joint');
  run(sim, 4, (s) => {
    for (let a = 0; a < m.nu; a++) {
      const tq = sim.defaultKp[a]*kpS*(target[a] - s.jointAngle(a)) - sim.defaultKd[a]*kdS*s.jointVel(a);
      s.d.ctrl[a] = tq;
    }
    if (fell === null && s.fallen()) fell = s.time;
    const sg = Math.sign(s.jointVel(K)); if (last !== null && sg !== last && Math.abs(s.jointVel(K))>0.01) flips++; last = sg;
  });
  // note: controller applied after the step here; in film it's before. fine for stability check
  console.log(label.padEnd(24), 'z', sim.pelvisHeight().toFixed(3), 'fell', fell?.toFixed(2) ?? '-', 'flips', flips, 'finite', Number.isFinite(sim.d.qpos[2]));
}
trial('torque-mode PD x1', 1, 1);
trial('torque-mode kd 0', 1, 0);
trial('torque-mode kp 0 kd 0', 0, 0);
trial('torque-mode kp x4', 4, 1);
trial('torque-mode kd x5', 1, 5);
