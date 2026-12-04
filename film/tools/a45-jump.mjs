// Measure the open-loop scripted jump. node tools/a45-jump.mjs
import { makeSim, run } from './headless.mjs';
import { scriptedJump, jumpDuration } from '../src/acts/lib/a45-scripted-jump.js';
import { JumpMeter } from '../src/acts/lib/a45-physics.js';

export const sim = await makeSim();

export function trial(params, { mass = 1, friction = 1, push = null, g = 9.81, kp = null, extra = 2.5 } = {}) {
  sim.restoreWorld();
  if (kp) sim.setGains({ kp });
  sim.setMassScale(mass);
  sim.setFrictionScale(friction);
  sim.setGravity(g);
  sim.reset('stand');
  sim.controllers.clear();
  run(sim, 0.3);
  const meter = new JumpMeter(sim);
  sim.controllers.add(scriptedJump(sim, params));
  const t0 = sim.time;
  run(sim, jumpDuration(params) + extra, (s) => {
    if (push && Math.abs(s.time - t0 - push.at) < s.dt / 2) s.shove('torso_link', push.f, 0.1);
    meter.step();
  });
  sim.controllers.clear();
  return meter;
}
export const fmt = (r) => `rise ${(r.rise * 100).toFixed(1)}cm air ${(r.air * 1000).toFixed(0)}ms v ${r.takeoffV.toFixed(2)} ${r.landed ? 'LANDED' : 'fell@' + r.fellAt.toFixed(2)} knee ${(r.maxKneeEffort*100).toFixed(0)}%`;

if (process.argv[1].endsWith('a45-jump.mjs')) {
  for (const crouch of [0.3, 0.5, 0.7, 0.9]) for (const pushTime of [0.06, 0.12, 0.25]) for (const arms of [0, 0.6]) {
    console.log(`crouch ${crouch} push ${pushTime} arms ${arms}:`, fmt(trial({ crouch, pushTime, arms })));
  }
}
