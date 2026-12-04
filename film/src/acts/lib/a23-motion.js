// Helpers for Acts II and III: poses, smooth motor ramps, torque mode, measurements.

import { convexHull, pointInPolygon } from '../../render/robot.js';

// Stand pose with knees bent by `k` radians; hips and ankles split the bend so
// the shins and torso stay roughly over the feet.
export function crouchTargets(sim, k) {
  const t = sim.keyCtrl('stand');
  for (const s of ['left', 'right']) {
    t[sim.actuatorId(`${s}_hip_pitch_joint`)] = -k / 2;
    t[sim.actuatorId(`${s}_knee_joint`)] = k;
    t[sim.actuatorId(`${s}_ankle_pitch_joint`)] = -k / 2;
  }
  return t;
}

// Move every motor target smoothly from where it is to `targets` over `dur`
// simulated seconds. Resolves when done (or the act is aborted).
export async function rampTo(ctx, targets, dur = 1) {
  const { sim } = ctx;
  const from = Float64Array.from(sim.d.ctrl);
  const t0 = sim.time;
  const remove = ctx.controller((s, d) => {
    const f = Math.min(1, (s.time - t0) / dur);
    const e = f * f * (3 - 2 * f);
    for (let a = 0; a < s.m.nu; a++) d.ctrl[a] = from[a] + (targets[a] - from[a]) * e;
  });
  try {
    await ctx.until(() => sim.time - t0 >= dur || sim.blewUp);
  } finally {
    remove();
  }
  sim.setTargets(targets);
}

// Turn every actuator into a plain torque motor: ctrl = torque (N·m).
// sim.restoreWorld() undoes this.
export function enterTorqueMode(sim) {
  const m = sim.m;
  for (let a = 0; a < m.nu; a++) {
    for (let k = 0; k < 10; k++) {
      m.actuator_gainprm[a * 10 + k] = 0;
      m.actuator_biasprm[a * 10 + k] = 0;
    }
    m.actuator_gainprm[a * 10] = 1;
    const lim = sim.forceLimit(a);
    m.actuator_ctrlrange[2 * a] = -lim;
    m.actuator_ctrlrange[2 * a + 1] = lim;
  }
}

// Per-step watcher: fall time, knee "shiver" (direction reversals), peak effort.
export function watch(sim, kneeIdx) {
  const w = { t0: sim.time, fellAt: null, flips: 0, last: 0, peakEffort: 0, peakTilt: 0 };
  w.fn = (s) => {
    if (w.fellAt === null && s.fallen()) w.fellAt = s.time - w.t0;
    const v = s.jointVel(kneeIdx);
    const sg = Math.abs(v) > 0.01 ? Math.sign(v) : w.last;
    if (w.last && sg !== w.last) w.flips++;
    w.last = sg;
    w.peakEffort = Math.max(w.peakEffort, Math.abs(s.torque(kneeIdx)) / s.forceLimit(kneeIdx));
    w.peakTilt = Math.max(w.peakTilt, s.tilt());
  };
  sim.stepListeners.add(w.fn);
  w.stop = () => sim.stepListeners.delete(w.fn);
  w.elapsed = () => sim.time - w.t0;
  return w;
}

// Support polygon and where the centre of mass sits inside it.
export function supportStats(sim) {
  const pts = sim.floorContacts().map((c) => [c.pos[0], c.pos[1]]);
  const hull = convexHull(pts);
  const com = sim.com();
  if (hull.length < 3) return { hull, com, inside: false, valid: false };
  const xs = hull.map((p) => p[0]);
  const ys = hull.map((p) => p[1]);
  const xmin = Math.min(...xs);
  const xmax = Math.max(...xs);
  const ymin = Math.min(...ys);
  const ymax = Math.max(...ys);
  return {
    hull,
    com,
    valid: true,
    inside: pointInPolygon([com[0], com[1]], hull),
    length: xmax - xmin,
    width: ymax - ymin,
    back: com[0] - xmin, // how far the CoM is in front of the heel edge
    front: xmax - com[0], // how far behind the toe edge
    side: Math.min(com[1] - ymin, ymax - com[1]),
  };
}

export const cm = (m) => `${(m * 100).toFixed(1)} cm`;
