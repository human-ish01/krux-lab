import { makeSim, run } from './headless.mjs';
const sim = await makeSim();
const base = sim.keyCtrl('stand');
const ids = (n) => ['left_','right_'].map(s => sim.actuatorId(s + n));
const hp = ids('hip_pitch_joint'), kn = ids('knee_joint'), an = ids('ankle_pitch_joint');
console.log('stand ctrl hip/knee/ankle', hp.map(i=>base[i]), kn.map(i=>base[i]), an.map(i=>base[i]));
for (const sh of [-1, 1]) for (const sa of [-1, 1]) for (const waist of [0, 0.3]) {
  sim.restoreWorld(); sim.reset('stand'); sim.controllers.clear();
  const q = 0.5;
  sim.controllers.add((s, d) => { const k = Math.min(1, d.time / 0.8); for (let a=0;a<29;a++) d.ctrl[a]=base[a];
    for (let i=0;i<2;i++){ d.ctrl[hp[i]] = base[hp[i]] + sh*q*k; d.ctrl[kn[i]] = base[kn[i]] + 2*q*k; d.ctrl[an[i]] = base[an[i]] + sa*q*k; }
    d.ctrl[sim.actuatorId('waist_pitch_joint')] = waist*q*k; });
  let fell = null; run(sim, 4, s => { if (fell===null && s.fallen()) fell = s.time; });
  console.log('hip', sh, 'ankle', sa, 'waist', waist, '-> fell', fell?.toFixed(2), 'pelvis', sim.pelvisHeight().toFixed(2), 'tilt', sim.tilt().toFixed(0), 'com x', sim.com()[0].toFixed(3));
}
