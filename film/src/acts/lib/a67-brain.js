// Wire a network to the robot: every `decimation` physics steps (50 Hz with the
// model's 2 ms step), read the senses, run the network, set the motor targets.

import { buildObservation, actionToTargets, OBS_SIZE, ACT_SIZE } from '../../policy/observation.js';

export function brainController(sim, net, { decimation = 10, actionScale = 0.25, cmd = null } = {}) {
  const defaultQpos = sim.keyCtrl('stand');
  const obs = new Float32Array(OBS_SIZE);
  const last = new Float32Array(ACT_SIZE);
  const targets = new Float64Array(ACT_SIZE);
  let k = 0;
  const state = { obs, last, ticks: 0 };
  const fn = (s, d) => {
    if (k % decimation === 0) {
      buildObservation(s, d, { defaultQpos, lastAction: last, cmd: cmd ? cmd() : undefined, out: obs });
      const a = net.forward(obs);
      last.set(a);
      actionToTargets(a, defaultQpos, actionScale, s, targets);
      state.ticks++;
    }
    for (let i = 0; i < ACT_SIZE; i++) d.ctrl[i] = targets[i];
    k++;
  };
  // first targets = stand pose until the first brain tick
  targets.set(defaultQpos);
  fn.state = state;
  return fn;
}
