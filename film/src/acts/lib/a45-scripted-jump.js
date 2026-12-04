// A jump written by hand: open-loop joint targets over time. No sensing, no
// feedback. The motors are told where to be at each moment; whatever physics
// does in between is ignored. This is the jump Arjun scripted in Act IV.
//
// API
//   import { scriptedJump, JUMP_DEFAULTS, jumpTargets, jumpDuration } from './a45-scripted-jump.js';
//
//   const ctrl = scriptedJump(sim, params, { startTime });
//     Returns a controller fn(sim, d) for ctx.controller(ctrl) or ghost.controller.
//     It writes d.ctrl (position-motor targets, rad) every physics step, using
//     time since `startTime` (default: d.time when first called, per MjData).
//     params (all optional, see JUMP_DEFAULTS):
//       crouch     0.2..1.0   how deep: hip -c, knee +2c, ankle -c (rad)
//       crouchTime 0.2..1.5 s time to sink into the crouch
//       hold       0..1 s     pause at the bottom
//       pushTime   0.04..0.4 s time to straighten the legs (shorter = more violent)
//       toe        0..0.5     ankle extension at the end of the push (rad, "on the toes")
//       arms       0..1       arm swing: arms back in the crouch, forward-up in the push
//       land       0..0.8     crouch depth the legs go back to for landing
//       landAfter  0..0.6 s   delay after the push before bending for landing
//       sideBias   -0.1..0.1  extra knee bend on the right leg (an asymmetry, rad)
//
//   jumpTargets(sim, params, t, base) -> Float64Array of targets at time t (base = stand ctrl)
//   jumpDuration(params) -> seconds until the script reaches its final pose

export const JUMP_DEFAULTS = {
  crouch: 0.6,
  crouchTime: 0.6,
  hold: 0.15,
  pushTime: 0.12,
  toe: 0.3,
  arms: 0.6,
  land: 0.35,
  landAfter: 0.18,
  sideBias: 0,
};

const smooth = (x) => {
  x = Math.min(1, Math.max(0, x));
  return x * x * (3 - 2 * x);
};

export function jumpDuration(p) {
  const q = { ...JUMP_DEFAULTS, ...p };
  return q.crouchTime + q.hold + q.pushTime + q.landAfter + 0.3;
}

function idx(sim) {
  if (sim._a45idx) return sim._a45idx;
  const id = (n) => sim.actuatorId(n);
  sim._a45idx = {
    hip: [id('left_hip_pitch_joint'), id('right_hip_pitch_joint')],
    knee: [id('left_knee_joint'), id('right_knee_joint')],
    ankle: [id('left_ankle_pitch_joint'), id('right_ankle_pitch_joint')],
    waist: id('waist_pitch_joint'),
    shoulder: [id('left_shoulder_pitch_joint'), id('right_shoulder_pitch_joint')],
  };
  return sim._a45idx;
}

// Leg pose for a crouch depth c (0 = straight legs).
function legPose(c) {
  return { hip: -c, knee: 2 * c, ankle: -c };
}

export function jumpTargets(sim, params, t, base, out = null) {
  const p = { ...JUMP_DEFAULTS, ...params };
  const I = idx(sim);
  const tg = out || new Float64Array(sim.m.nu);
  tg.set(base);
  const t1 = p.crouchTime;
  const t2 = t1 + p.hold;
  const t3 = t2 + p.pushTime;
  const t4 = t3 + p.landAfter;

  // crouch depth over time, ankle toe extension, arm angle
  let c;
  let toe = 0;
  let arm;
  if (t < t1) {
    c = p.crouch * smooth(t / t1);
    arm = 0.6 * p.arms * smooth(t / t1); // arms swing back
  } else if (t < t2) {
    c = p.crouch;
    arm = 0.6 * p.arms;
  } else if (t < t3) {
    const k = (t - t2) / p.pushTime;
    c = p.crouch * (1 - k); // linear: the push is as fast as asked
    toe = p.toe * k;
    arm = 0.6 * p.arms - 2.4 * p.arms * k; // swing forward and up
  } else if (t < t4) {
    c = 0;
    toe = p.toe;
    arm = -1.8 * p.arms;
  } else {
    const k = smooth((t - t4) / 0.15);
    c = p.land * k;
    toe = p.toe * (1 - k);
    arm = -1.8 * p.arms * (1 - k);
  }
  for (let s = 0; s < 2; s++) {
    const cc = c + (s === 1 ? p.sideBias : 0) * (c > 0 ? 1 : 0);
    const L = legPose(cc);
    tg[I.hip[s]] = base[I.hip[s]] + L.hip;
    tg[I.knee[s]] = base[I.knee[s]] + L.knee;
    tg[I.ankle[s]] = base[I.ankle[s]] + L.ankle + toe;
    tg[I.shoulder[s]] = base[I.shoulder[s]] + arm;
  }
  tg[I.waist] = base[I.waist] + 0.25 * c; // lean forward a little in the crouch
  // keep inside joint ranges
  for (let a = 0; a < sim.m.nu; a++) {
    const [lo, hi] = sim.jointRange[a];
    tg[a] = Math.max(lo, Math.min(hi, tg[a]));
  }
  return tg;
}

export function scriptedJump(sim, params = {}, { startTime = null } = {}) {
  const base = sim.keyCtrl('stand');
  const starts = new WeakMap();
  const buf = new Float64Array(sim.m.nu);
  return (s, d) => {
    // (re)start when first seen, or when the world was reset under us
    if (!starts.has(d) || d.time < starts.get(d)) starts.set(d, startTime != null && d.time >= startTime ? startTime : d.time);
    jumpTargets(sim, params, d.time - starts.get(d), base, buf);
    for (let a = 0; a < buf.length; a++) d.ctrl[a] = buf[a];
  };
}

// The viewer's last script from Act IV, remembered in this browser.
const SCRIPT_KEY = 'herojump.a45script';
export const ARJUN_SCRIPT = { crouch: 0.6, pushTime: 0.1, arms: 0.5 };
export function loadScript() {
  try {
    return { ...ARJUN_SCRIPT, ...JSON.parse(localStorage.getItem(SCRIPT_KEY) || '{}') };
  } catch {
    return { ...ARJUN_SCRIPT };
  }
}
export function saveScript(p) {
  try {
    localStorage.setItem(SCRIPT_KEY, JSON.stringify(p));
  } catch {}
}
