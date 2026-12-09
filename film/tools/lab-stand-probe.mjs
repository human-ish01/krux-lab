// Hand Lab: does the G1 stay up on its own, motors aiming at the 'stand' pose, no harness?
import { makeSim, run } from './headless.mjs';
const sim = await makeSim();
sim.reset('stand');
const tgt = sim.keyCtrl('stand');
sim.controllers.add((s) => s.setTargets(tgt));
for (const t of [1, 5, 20]) {
  run(sim, t - sim.time);
  console.log(`t=${sim.time.toFixed(1)}s pelvis=${sim.pelvisHeight().toFixed(3)} m fallen=${sim.fallen()} tilt=${sim.tilt().toFixed(3)}`);
}
for (const f of [40, 80, 150]) {
  sim.reset('stand');
  run(sim, 1);
  sim.shove('torso_link', [f, 0, 0], 0.1);
  run(sim, 3);
  console.log(`after ${f} N x 0.1 s shove: pelvis=${sim.pelvisHeight().toFixed(3)} fallen=${sim.fallen()}`);
}
