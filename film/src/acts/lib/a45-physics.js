// Small measurement helpers for Acts IV and V. They work on any MjData
// (the main world or a twin) and avoid copying the contact list.

const FOOT_TOUCH = 0.009; // a foot sphere (radius 5 mm) closer than this to the floor counts as touching

export function footGeoms(sim) {
  if (sim._a45feet) return sim._a45feet;
  const m = sim.m;
  const feet = { left: [], right: [] };
  for (let g = 0; g < m.ngeom; g++) {
    const name = sim.bodyNames[m.geom_bodyid[g]];
    if (m.geom_type[g] !== 2 || !m.geom_contype[g]) continue;
    if (name === 'left_ankle_roll_link') feet.left.push(g);
    if (name === 'right_ankle_roll_link') feet.right.push(g);
  }
  sim._a45feet = feet;
  return feet;
}

// Number of foot corners touching the floor (0..8). 0 means airborne.
export function feetDown(sim, d = sim.d) {
  const f = footGeoms(sim);
  let n = 0;
  for (const g of [...f.left, ...f.right]) if (d.geom_xpos[3 * g + 2] < FOOT_TOUCH) n++;
  return n;
}

// Fastest joint or body speed in a world (rad/s or m/s). A world whose numbers
// run away to huge values has "exploded": the time step was too large.
export function maxSpeed(d) {
  let v = 0;
  for (let i = 0; i < d.qvel.length; i++) {
    const x = Math.abs(d.qvel[i]);
    if (!(x <= v)) v = x; // also catches NaN
  }
  return v;
}
export const EXPLODED = (d) => {
  const v = maxSpeed(d);
  return !Number.isFinite(v) || v > 1000 || d.qpos[2] < -0.3 || d.qpos[2] > 5;
};

// Watches a world for blow-ups. MuJoCo protects itself: when the numbers become
// impossible it resets the world on its own (time jumps back to 0). We catch
// both the runaway numbers and that self-reset.
export class BlowupWatch {
  constructor(d) {
    this.d = d;
    this.reset();
  }
  reset() {
    this.lastT = this.d.time;
    this.peak = 0;
    this.shakeAt = null; // first moment a standing robot moved implausibly fast (> 10 rad/s)
    this.boomAt = null;
    this.selfReset = false;
    this.maxZ = this.d.qpos[2];
    this.minZ = this.d.qpos[2];
  }
  // call once per frame; returns true once the world has exploded
  check() {
    const d = this.d;
    if (this.boomAt !== null) return true;
    if (d.time < this.lastT - 1e-9) {
      this.selfReset = true;
      this.boomAt = this.lastT;
      return true;
    }
    const v = maxSpeed(d);
    if (Number.isFinite(v)) this.peak = Math.max(this.peak, v);
    if (this.shakeAt === null && v > 10) this.shakeAt = d.time;
    this.maxZ = Math.max(this.maxZ, d.qpos[2]);
    this.minZ = Math.min(this.minZ, d.qpos[2]);
    this.lastT = d.time;
    if (EXPLODED(d)) {
      this.boomAt = d.time;
      return true;
    }
    return false;
  }
}

// Records the main world every few physics steps so a run can be replayed in
// slow motion afterwards (the replay only re-poses the robot; physics is paused).
export class Recorder {
  constructor(sim, every = 8) {
    this.sim = sim;
    this.every = every;
    this.frames = [];
    this.n = 0;
    this.listener = (s) => {
      if (this.n++ % this.every === 0) this.frames.push({ t: s.d.time, qpos: Float64Array.from(s.d.qpos) });
    };
  }
  start() {
    this.frames = [];
    this.n = 0;
    this.sim.stepListeners.add(this.listener);
  }
  stop() {
    this.sim.stepListeners.delete(this.listener);
  }
  // Play back at `rate` (0.25 = four times slower). onFrame is ctx.onFrame.
  replay(onFrame, rate = 0.25) {
    const { sim } = this;
    const frames = this.frames;
    if (frames.length < 2) return Promise.resolve();
    const saved = sim.snapshot();
    const wasPaused = sim.paused;
    sim.paused = true;
    const t0 = frames[0].t;
    const t1 = frames[frames.length - 1].t;
    let t = t0;
    let i = 0;
    return new Promise((resolve) => {
      const off = onFrame((dt) => {
        t += dt * rate;
        while (i < frames.length - 1 && frames[i + 1].t <= t) i++;
        sim.d.qpos.set(frames[i].qpos);
        sim.mj.mj_forward(sim.m, sim.d);
        if (t >= t1) {
          off();
          sim.restore(saved);
          sim.paused = wasPaused;
          resolve();
        }
      });
    });
  }
}

// Watches one jump attempt on a given MjData and keeps score.
export class JumpMeter {
  constructor(sim, d = sim.d) {
    this.sim = sim;
    this.d = d;
    this.reset();
  }
  reset() {
    const { sim, d } = this;
    this.z0 = sim.pelvisHeight(d);
    this.peak = this.z0;
    this.air = 0; // longest continuous time with no foot on the floor (s)
    this.airStart = null;
    this.fellAt = null;
    this.t0 = d.time;
    this.maxKneeEffort = 0;
    this.takeoffV = 0; // fastest upward pelvis speed (m/s)
  }
  step() {
    const { sim, d } = this;
    const z = sim.pelvisHeight(d);
    this.peak = Math.max(this.peak, z);
    this.takeoffV = Math.max(this.takeoffV, d.qvel[2]);
    const down = feetDown(sim, d);
    if (this.fellAt !== null) {
      this.airStart = null; // lying on the floor with feet up is not flight
    } else if (down === 0) {
      if (this.airStart === null) this.airStart = d.time;
      this.air = Math.max(this.air, d.time - this.airStart);
    } else this.airStart = null;
    if (this.fellAt === null && sim.fallen(d)) this.fellAt = d.time - this.t0;
    for (const n of ['left_knee_joint', 'right_knee_joint']) {
      const a = sim.actuatorId(n);
      this.maxKneeEffort = Math.max(this.maxKneeEffort, Math.abs(sim.torque(a, d)) / sim.forceLimit(a));
    }
  }
  get rise() {
    return this.peak - this.z0;
  }
  get landed() {
    return this.fellAt === null;
  }
}
