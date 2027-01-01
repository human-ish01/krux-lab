// The duck's physics: Duck13's own MuJoCo model, stepped by MuJoCo compiled to WebAssembly.
// Metres, seconds, radians, z up. The same file runs in the browser and in Node (tools/).

export const LEGS = ['hip_yaw', 'hip_roll', 'hip_pitch', 'knee', 'ankle'];
export const HOME = { hip_yaw: 0, hip_roll: 0, hip_pitch: -0.5, knee: 1, ankle: -0.5, neck_pitch: 0, head_pitch: 0, head_yaw: 0 };
export const kindOf = (joint) => joint.replace(/^(left|right)_/, '');
const DT = 0.005; // one physics step
const POLICY_EVERY = 4; // the brain thinks 50 times a second

export class DuckSim {
  constructor(mj, xml) {
    this.mj = mj;
    this.m = mj.MjModel.from_xml_string(xml);
    this.d = new mj.MjData(this.m);
    const m = this.m;
    this.bodies = Array.from({ length: m.nbody }, (_, i) => m.body(i).name);
    const motors = Array.from({ length: m.nu }, (_, i) => m.actuator(i).name);
    this.joints = motors.filter((n) => !n.startsWith('tray')); // one motor per joint, same name; they come first
    this.tray = motors.length > this.joints.length ? this.joints.length : -1;
    this.qadr = this.joints.map((n) => m.jnt_qposadr[m.jnt(n).id]);
    this.vadr = this.joints.map((n) => m.jnt_dofadr[m.jnt(n).id]);
    this.range = this.joints.map((n) => { const j = m.jnt(n).id; return [m.jnt_range[2 * j], m.jnt_range[2 * j + 1]]; });
    this.hold = this.joints.map((_, a) => m.actuator_forcerange[2 * a + 1]);
    this.home = this.joints.map((n) => HOME[kindOf(n)]);
    this.trunk = this.bodies.indexOf('trunk');
    this.sens = {};
    for (let i = 0; i < m.nsensor; i++) this.sens[m.sensor(i).name] = [m.sensor_adr[i], m.sensor_dim[i]];
    this.brains = new Set(); // fn(sim): runs 50 times a second and writes d.ctrl
    this.pushes = [];
    this.hand = null; // the pointer holding the duck: { body, local, target }
    this.speed = 1;
    this.paused = false;
    this.limp = false;
    this.acc = 0;
    this.gains = { k: Float64Array.from(m.actuator_gainprm), b: Float64Array.from(m.actuator_biasprm) };
    this.gravity0 = m.opt.gravity[2];
    this.reset();
  }
  j(name) { return this.joints.indexOf(name); }

  reset({ x = 0, y = 0, yaw = 0 } = {}) {
    const { mj, m, d } = this;
    mj.mj_resetData(m, d);
    this.joints.forEach((_, a) => { d.qpos[this.qadr[a]] = this.home[a]; d.ctrl[a] = this.home[a]; });
    d.qpos[0] = x; d.qpos[1] = y; d.qpos[3] = Math.cos(yaw / 2); d.qpos[6] = Math.sin(yaw / 2);
    mj.mj_forward(m, d);
    const l = m.site('left_foot').id, r = m.site('right_foot').id;
    d.qpos[2] -= Math.min(d.site_xpos[3 * l + 2], d.site_xpos[3 * r + 2]) - 0.001; // soles 1 mm above the floor
    mj.mj_forward(m, d);
    this.pushes = [];
    this.hand = null;
    this.acc = 0;
    this.n = 0;
  }
  // Motors off: the joints go loose, as when a servo has no power.
  setLimp(on, only = null) { // only: a list of motors by name
    this.limp = on && !only;
    const { m, gains } = this, n = gains.k.length / m.nu, off = (i) => { const a = Math.floor(i / n); return a < this.joints.length && on && (!only || only.includes(this.joints[a])); };
    m.actuator_gainprm.set(gains.k.map((v, i) => (off(i) ? 0 : v)));
    m.actuator_biasprm.set(gains.b.map((v, i) => (off(i) ? 0 : v)));
  }
  setGravity(k) { this.m.opt.gravity[2] = this.gravity0 * k; }

  step() {
    const { mj, m, d } = this;
    if (this.n % POLICY_EVERY === 0) for (const b of this.brains) b(this);
    this.n++;
    const f = d.xfrc_applied;
    f.fill(0);
    if (this.pushes.length) {
      const t = d.time;
      this.pushes = this.pushes.filter((p) => p.until > t);
      for (const p of this.pushes) for (let k = 0; k < 3; k++) f[6 * p.body + k] += p.force[k];
    }
    if (this.hand) this.pull(this.hand, f);
    mj.mj_step(m, d);
  }
  advance(real) { // run the world forward by this many real seconds
    if (this.paused) return;
    this.acc += Math.min(real, 0.1) * this.speed;
    for (let n = 0; this.acc >= DT && n < 60; n++) { this.step(); this.acc -= DT; }
    if (this.acc > DT) this.acc = 0;
  }
  shove(force, seconds = 0.1, body = this.trunk) { this.pushes.push({ body, force, until: this.d.time + seconds }); }
  toWorld(b, p) {
    const { d } = this, R = d.xmat.subarray(9 * b, 9 * b + 9), o = 3 * b;
    return [0, 1, 2].map((i) => d.xpos[o + i] + R[3 * i] * p[0] + R[3 * i + 1] * p[1] + R[3 * i + 2] * p[2]);
  }
  toLocal(b, w) {
    const { d } = this, R = d.xmat.subarray(9 * b, 9 * b + 9), v = w.map((x, i) => x - d.xpos[3 * b + i]);
    return [0, 1, 2].map((i) => R[i] * v[0] + R[3 + i] * v[1] + R[6 + i] * v[2]);
  }
  pull(h, f) { // a soft string from the pointer to a point on the duck
    const w = this.toWorld(h.body, h.local), F = w.map((x, i) => 60 * (h.target[i] - x)), n = Math.hypot(...F), cap = h.max ?? 12;
    if (n > cap) for (let i = 0; i < 3; i++) F[i] *= cap / n;
    const b = h.body, c = [0, 1, 2].map((i) => this.d.xipos[3 * b + i]), r = w.map((x, i) => x - c[i]), o = 6 * b;
    for (let i = 0; i < 3; i++) f[o + i] += F[i];
    f[o + 3] += r[1] * F[2] - r[2] * F[1];
    f[o + 4] += r[2] * F[0] - r[0] * F[2];
    f[o + 5] += r[0] * F[1] - r[1] * F[0];
    h.force = Math.min(n, cap);
    h.at = w;
  }

  // ---------------------------------------------------------------- what the duck can feel
  sensor(n) { const [a, k] = this.sens[n]; return this.d.sensordata.subarray(a, a + k); }
  up() { const o = 9 * this.trunk, R = this.d.xmat; return [R[o + 6], R[o + 7], R[o + 8]]; } // world "up", seen from the body
  get upright() { return this.d.xmat[9 * this.trunk + 8]; }
  get height() { return this.d.xpos[3 * this.trunk + 2]; }
  get fallen() { return this.upright < 0.6 || this.height < 0.12; }
  get pos() { const o = 3 * this.trunk; return Array.from(this.d.xpos.subarray(o, o + 3)); }
  get yaw() { const o = 9 * this.trunk, R = this.d.xmat; return Math.atan2(R[o + 3], R[o]); }
  angle(a) { return this.d.qpos[this.qadr[a]]; }
  get mass() { let s = 0; for (let b = 1; b < this.m.nbody; b++) s += this.m.body_mass[b]; return s; }
}

// ------------------------------------------------------------------ the walking brain
// A small neural network trained by trial and error (PPO) in simulation; see tools/import_duck.py.
export class Walker {
  constructor(file, sim) {
    const f32 = (s) => { const b = Uint8Array.from(atob(s), (c) => c.charCodeAt(0)); return new Float32Array(b.buffer); };
    this.mean = f32(file.mean);
    this.std = f32(file.std);
    this.scale = file.scale;
    this.layers = file.layers.map((l) => ({ ...l, w: f32(l.w), b: f32(l.b), y: new Float32Array(l.out) }));
    this.size = this.layers.reduce((s, l) => s + l.w.length + l.b.length, 0);
    this.map = file.joints.map((n) => sim.j(n)); // its joint order -> ours
    this.home = file.home;
    this.last = new Float32Array(file.joints.length);
    this.x = new Float32Array(this.mean.length);
    this.want = [0, 0, 0]; // forward m/s, left m/s, turn rad/s
  }
  reset() { this.last.fill(0); }
  think(sim) { // the numbers it sees -> the angles it asks for
    const { x, d = sim.d } = this, up = sim.up();
    let k = 0;
    for (const v of sim.sensor('velocity')) x[k++] = v;
    for (const v of sim.sensor('gyro')) x[k++] = v;
    for (const v of up) x[k++] = -v; // which way is down
    this.map.forEach((a, i) => { x[k++] = d.qpos[sim.qadr[a]] - this.home[i]; });
    this.map.forEach((a) => { x[k++] = d.qvel[sim.vadr[a]]; });
    for (const v of this.last) x[k++] = v;
    for (const v of this.want) x[k++] = v;
    let h = x.map((v, i) => (v - this.mean[i]) / this.std[i]);
    this.layers.forEach((l, n) => {
      const { w, b, y } = l;
      for (let o = 0; o < l.out; o++) {
        let s = b[o];
        for (let i = 0, r = o * l.in; i < l.in; i++) s += w[r + i] * h[i];
        y[o] = n < this.layers.length - 1 && s < 0 ? Math.expm1(s) : s; // ELU
      }
      h = y;
    });
    this.last.set(h);
    this.map.forEach((a, i) => { d.ctrl[a] = this.home[i] + this.scale * h[i]; });
  }
}
