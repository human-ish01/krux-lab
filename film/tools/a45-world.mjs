import { sim, trial, fmt } from './a45-jump.mjs';
import { run } from './headless.mjs';
// time step: standing still
for (const ts of [0.002, 0.005, 0.008, 0.01, 0.015, 0.02, 0.03]) {
  sim.restoreWorld(); sim.reset('stand'); sim.setTimestep(ts); sim.blewUp = false; sim.controllers.clear();
  let blew = null, fell = null; let maxv = 0;
  run(sim, 3, s => { maxv = Math.max(maxv, Math.abs(s.d.qvel[2])); if (blew === null && s.blewUp) blew = s.time; if (fell === null && s.fallen()) fell = s.time; if (s.blewUp) return false; });
  console.log('ts', ts, 'standing: blew', blew, 'fell', fell, 'pelvis', sim.pelvisHeight().toFixed(3), 'max vz', maxv.toExponential(2));
}
sim.restoreWorld();
const arjun = { crouch: 0.6, pushTime: 0.1, arms: 0.5 };
for (const ts of [0.002, 0.005, 0.01]) {
  sim.restoreWorld(); sim.setTimestep(ts);
  const r = trial(arjun); console.log('ts', ts, 'jump', fmt(r), 'blew', sim.blewUp);
}
sim.restoreWorld();
for (const [name, g] of [['earth', 9.81], ['mars', 3.71], ['moon', 1.62]]) console.log(name, fmt(trial(arjun, { g, extra: 6 })));
for (const fr of [1, 0.3, 0.1, 0.05]) console.log('friction', fr, fmt(trial(arjun, { friction: fr })));
for (const m of [0.7, 1, 1.5, 2]) console.log('mass', m, fmt(trial(arjun, { mass: m })));
// standing on ice / heavy
for (const fr of [0.1, 0.02]) { sim.restoreWorld(); sim.setFrictionScale(fr); sim.reset('stand'); let fell=null; run(sim, 4, s=>{ if(fell===null&&s.fallen()) fell=s.time;}); console.log('stand friction', fr, 'fell', fell, 'x drift', sim.com()[0].toFixed(3)); }
for (const m of [2, 3, 4]) { sim.restoreWorld(); sim.setMassScale(m); sim.reset('stand'); let fell=null; run(sim, 4, s=>{ if(fell===null&&s.fallen()) fell=s.time;}); console.log('stand mass', m, 'fell', fell, 'pelvis', sim.pelvisHeight().toFixed(3)); }
