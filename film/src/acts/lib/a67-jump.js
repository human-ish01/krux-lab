// A jump written as a plan, not learned: crouch, push, tuck, land.
// Six numbers describe the whole plan. Act VII lets random search tune them.

export const PARAMS = [
  { key: 'crouch', label: 'Crouch depth', min: 0.15, max: 1.1, unit: 'rad' },
  { key: 'crouchTime', label: 'Crouch time', min: 0.25, max: 0.9, unit: 's' },
  { key: 'pushTime', label: 'Push time', min: 0.05, max: 0.3, unit: 's' },
  { key: 'toe', label: 'Toe push', min: 0, max: 0.5, unit: 'rad' },
  { key: 'arms', label: 'Arm swing', min: 0, max: 2.2, unit: 'rad' },
  { key: 'land', label: 'Landing bend', min: 0, max: 0.9, unit: 'rad' },
  { key: 'lean', label: 'Forward lean', min: -0.2, max: 0.6, unit: 'rad' },
];

export const EPISODE = 4.0; // seconds per try
const START = 0.3; // stand still this long first

// A random plan inside the allowed ranges.
export function randomParams(rand) {
  const p = {};
  for (const d of PARAMS) p[d.key] = d.min + rand() * (d.max - d.min);
  return p;
}
// Nudge every number a little (gaussian noise), staying inside the ranges.
export function mutate(p, rand, gauss, sigma = 0.12) {
  const q = {};
  for (const d of PARAMS) {
    const v = p[d.key] + gauss(rand) * sigma * (d.max - d.min);
    q[d.key] = Math.max(d.min, Math.min(d.max, v));
  }
  return q;
}

const lerp = (a, b, t) => a + (b - a) * Math.max(0, Math.min(1, t));
const smooth = (t) => {
  t = Math.max(0, Math.min(1, t));
  return t * t * (3 - 2 * t);
};

// Returns a controller fn(sim, d) driving the motors through the plan.
// Time is measured from the moment the controller is created on that world.
export function jumpController(sim, params) {
  const base = sim.keyCtrl('stand');
  const id = (n) => sim.actuatorId(n);
  const J = {
    hp: [id('left_hip_pitch_joint'), id('right_hip_pitch_joint')],
    kn: [id('left_knee_joint'), id('right_knee_joint')],
    an: [id('left_ankle_pitch_joint'), id('right_ankle_pitch_joint')],
    sp: [id('left_shoulder_pitch_joint'), id('right_shoulder_pitch_joint')],
    wp: id('waist_pitch_joint'),
  };
  const p = params;
  const tc = START + p.crouchTime;
  const tp = tc + p.pushTime;
  const tTuck = tp + 0.12;
  let t0 = null;
  return (s, d) => {
    if (t0 === null) t0 = d.time;
    const t = d.time - t0;
    // q: how bent the legs are (0 standing, p.crouch at the bottom)
    let q = 0;
    let toe = 0;
    let arm = 0;
    if (t < START) q = 0;
    else if (t < tc) {
      q = p.crouch * smooth((t - START) / p.crouchTime);
      arm = -0.6 * p.arms * smooth((t - START) / p.crouchTime); // arms back
    } else if (t < tp) {
      const k = smooth((t - tc) / p.pushTime);
      q = lerp(p.crouch, -0.05, k); // snap straight
      toe = p.toe * k;
      arm = lerp(-0.6 * p.arms, 0.4 * p.arms, k); // arms swing forward and up
    } else if (t < tTuck) {
      q = 0;
      toe = p.toe;
      arm = 0.4 * p.arms;
    } else {
      // soften the knees to catch the landing, hold, then slowly stand back up
      const u = t - tTuck;
      q = u < 0.2 ? p.land * smooth(u / 0.2) : lerp(p.land, 0, smooth((u - 0.7) / 1.0));
      toe = lerp(p.toe, 0, smooth(u / 0.2));
      arm = lerp(0.4 * p.arms, 0, smooth(u / 0.6));
    }
    // lean: bend forward at the hips from the crouch through the flight,
    // so the push goes up instead of tipping her backwards
    const leanK = t < START ? 0 : t < tc ? smooth((t - START) / p.crouchTime) : t < tTuck + 0.2 ? 1 : 1 - smooth((t - tTuck - 0.2) / 0.8);
    const lean = (p.lean ?? 0) * leanK;
    for (let a = 0; a < base.length; a++) d.ctrl[a] = base[a];
    for (let i = 0; i < 2; i++) {
      d.ctrl[J.hp[i]] = base[J.hp[i]] - q - lean;
      d.ctrl[J.kn[i]] = base[J.kn[i]] + 2 * q;
      d.ctrl[J.an[i]] = base[J.an[i]] - q + toe;
      d.ctrl[J.sp[i]] = base[J.sp[i]] - arm;
    }
    d.ctrl[J.wp] = base[J.wp] + 0.3 * q;
  };
}
