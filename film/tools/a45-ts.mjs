import { sim } from './a45-jump.mjs';
import { run } from './headless.mjs';
import { scriptedJump } from '../src/acts/lib/a45-scripted-jump.js';
import { JumpMeter } from '../src/acts/lib/a45-physics.js';
const maxSpeed = (d) => { let v = 0; for (let i = 0; i < d.qvel.length; i++) v = Math.max(v, Math.abs(d.qvel[i])); return v; };
for (const jump of [false, true]) for (const ts of [0.002, 0.005, 0.01, 0.015, 0.02, 0.022, 0.025, 0.03, 0.04]) {
  sim.restoreWorld(); sim.reset('stand'); sim.setTimestep(ts); sim.controllers.clear();
  if (jump) sim.controllers.add(scriptedJump(sim, { crouch: 0.6, pushTime: 0.1, arms: 0.5 }, { startTime: 0.3 }));
  const meter = new JumpMeter(sim);
  let boom = null, peakV = 0;
  run(sim, 3, s => { meter.step(); const v = maxSpeed(s.d); peakV = Math.max(peakV, v); if (boom === null && (v > 100 || !Number.isFinite(v))) boom = s.time; });
  console.log(jump ? 'jump ' : 'stand', 'ts', ts, 'steps/s', (1/ts).toFixed(0), 'boom', boom?.toFixed(2), 'peak joint speed', peakV.toExponential(1), 'rise', (meter.rise*100).toFixed(1), 'fell', meter.fellAt?.toFixed(2));
}
