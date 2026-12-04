// What a robot brain "sees": the observation vector defined in POLICY_CONTRACT.md.
// Shared by the random brains in Act VI/VII and the trained policy in Act VIII.

export const OBS_SIZE = 96;
export const ACT_SIZE = 29;

export const OBS_LAYOUT = [
  { name: 'Turning speed (gyro)', from: 0, to: 3 },
  { name: 'Which way is down', from: 3, to: 6 },
  { name: 'Joint angles', from: 6, to: 35 },
  { name: 'Joint speeds', from: 35, to: 64 },
  { name: 'Last action', from: 64, to: 93 },
  { name: 'Jump command', from: 93, to: 96 },
];

const DEFAULT_SCALES = { ang_vel: 1, gravity: 1, qpos: 1, qvel: 1, last_action: 1, command: 1 };

// cmd: { go: 0|1, phase: 0..1 }
export function buildObservation(sim, d, { defaultQpos, lastAction, cmd = { go: 0, phase: 0 }, scales = DEFAULT_SCALES, out = null }) {
  const o = out || new Float32Array(OBS_SIZE);
  const s = { ...DEFAULT_SCALES, ...scales };
  const gyro = sim.sensorValue('imu-pelvis-angular-velocity', d);
  const grav = sim.gravityInPelvis(d);
  for (let k = 0; k < 3; k++) {
    o[k] = gyro[k] * s.ang_vel;
    o[3 + k] = grav[k] * s.gravity;
  }
  for (let a = 0; a < ACT_SIZE; a++) {
    o[6 + a] = (sim.jointAngle(a, d) - defaultQpos[a]) * s.qpos;
    o[35 + a] = sim.jointVel(a, d) * s.qvel;
    o[64 + a] = (lastAction ? lastAction[a] : 0) * s.last_action;
  }
  o[93] = cmd.go * s.command;
  o[94] = Math.sin(2 * Math.PI * cmd.phase) * s.command;
  o[95] = Math.cos(2 * Math.PI * cmd.phase) * s.command;
  return o;
}

// Joint targets from a network's action, per the contract.
export function actionToTargets(action, defaultQpos, actionScale, sim, out = null) {
  const t = out || new Float64Array(ACT_SIZE);
  for (let a = 0; a < ACT_SIZE; a++) {
    const [lo, hi] = sim.jointRange[a];
    t[a] = Math.max(lo, Math.min(hi, defaultQpos[a] + actionScale * action[a]));
  }
  return t;
}
