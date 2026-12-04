// Physics: the Unitree G1 (MuJoCo Menagerie) simulated by MuJoCo 4.0.1 compiled
// to WebAssembly. Everything the film shows about the robot comes from here.

import loadMujoco from '@mujoco/mujoco';

const MODEL_DIR = `${import.meta.env?.BASE_URL ?? '/'}models/g1/`;
const NGAIN = 10; // mjNGAIN
const NBIAS = 10; // mjNBIAS

export async function loadSim(onProgress = () => {}) {
  onProgress(0.02, 'Waking the physics engine');
  const mj = await loadMujoco();
  const manifest = await (await fetch(MODEL_DIR + 'manifest.json')).json();
  const vfs = new mj.MjVFS();
  let done = 0;
  await Promise.all(
    manifest.files.map(async (f) => {
      const buf = await (await fetch(MODEL_DIR + f)).arrayBuffer();
      vfs.addBuffer(f, new Uint8Array(buf));
      done += 1;
      onProgress(0.05 + 0.85 * (done / manifest.files.length), 'Unpacking the robot');
    }),
  );
  onProgress(0.93, 'Compiling the body');
  const model = mj.MjModel.from_xml_path('scene.xml', vfs);
  vfs.delete();
  onProgress(1, 'Ready');
  return new Sim(mj, model);
}

export class Sim {
  constructor(mj, model) {
    this.mj = mj;
    this.m = model;
    this.d = new mj.MjData(model);
    const m = model;

    // --- names and indices ---------------------------------------------------
    this.bodyNames = [];
    for (let i = 0; i < m.nbody; i++) this.bodyNames.push(m.body(i).name);
    this.actuatorNames = [];
    for (let i = 0; i < m.nu; i++) this.actuatorNames.push(m.actuator(i).name);
    this.keyNames = [];
    for (let i = 0; i < m.nkey; i++) this.keyNames.push(m.key(i).name);
    this.pelvis = this.bodyId('pelvis');
    this.torso = this.bodyId('torso_link');
    this.floorGeom = 0;

    // Actuator -> joint -> qpos/qvel address
    this.actJoint = [];
    this.actQpos = [];
    this.actDof = [];
    for (let a = 0; a < m.nu; a++) {
      const j = m.actuator_trnid[2 * a];
      this.actJoint.push(j);
      this.actQpos.push(m.jnt_qposadr[j]);
      this.actDof.push(m.jnt_dofadr[j]);
    }
    this.jointRange = this.actJoint.map((j) => [m.jnt_range[2 * j], m.jnt_range[2 * j + 1]]);

    // Body -> actuator that drives the joint connecting it to its parent
    this.bodyActuator = new Array(m.nbody).fill(-1);
    for (let a = 0; a < m.nu; a++) this.bodyActuator[m.jnt_bodyid[this.actJoint[a]]] = a;

    // Sensors
    this.sensor = {};
    for (let i = 0; i < m.nsensor; i++) {
      this.sensor[m.sensor(i).name] = { adr: m.sensor_adr[i], dim: m.sensor_dim[i] };
    }

    // --- remember the original model so every change can be undone ----------
    this.orig = {
      gainprm: Float64Array.from(m.actuator_gainprm),
      biasprm: Float64Array.from(m.actuator_biasprm),
      forcerange: Float64Array.from(m.actuator_forcerange),
      ctrlrange: Float64Array.from(m.actuator_ctrlrange),
      body_mass: Float64Array.from(m.body_mass),
      body_inertia: Float64Array.from(m.body_inertia),
      geom_friction: Float64Array.from(m.geom_friction),
      gravity: Float64Array.from(m.opt.gravity),
      timestep: m.opt.timestep,
      dof_damping: Float64Array.from(m.dof_damping),
    };
    this.kp = new Float64Array(m.nu).fill(this.orig.gainprm[0]);
    this.kd = new Float64Array(m.nu);
    for (let a = 0; a < m.nu; a++) this.kd[a] = -this.orig.biasprm[a * NBIAS + 2];
    this.defaultKp = Float64Array.from(this.kp);
    this.defaultKd = Float64Array.from(this.kd);

    // --- runtime state ---------------------------------------------------------
    this.paused = false;
    this.speed = 1; // simulated seconds per real second
    this.accum = 0;
    this.controllers = new Set(); // fn(sim, d) called before every physics step
    this.stepListeners = new Set(); // fn(sim) after every physics step
    this.ghosts = []; // [{d, offset:[x,y], controller, label, tint}]
    this.harness = { on: false, anchor: [0, 0, 1.55], rest: 0.76, k: 2500, c: 300 };
    this.push = null; // {body, localPoint:[3], target:[3], k}
    this.impulses = []; // [{body, force:[3], until}]
    this.motorsOn = true;
    this.stepsTaken = 0;
    this.blewUp = false;
    this.reset('stand');
  }

  // ---------------------------------------------------------------------------
  bodyId(name) {
    return this.bodyNames.indexOf(name);
  }
  actuatorId(name) {
    return this.actuatorNames.indexOf(name);
  }
  get time() {
    return this.d.time;
  }
  get dt() {
    return this.m.opt.timestep;
  }

  reset(key = 'stand', d = this.d) {
    const mj = this.mj;
    if (key && this.keyNames.includes(key)) {
      mj.mj_resetDataKeyframe(this.m, d, this.keyNames.indexOf(key));
    } else {
      mj.mj_resetData(this.m, d);
    }
    mj.mj_forward(this.m, d);
    if (d === this.d) {
      this.accum = 0;
      this.blewUp = false;
      this.push = null;
      this.impulses = [];
    }
  }

  // Joint targets the motors aim for (rad), in actuator order.
  get ctrl() {
    return this.d.ctrl;
  }
  setTargets(targets, d = this.d) {
    for (let a = 0; a < this.m.nu; a++) d.ctrl[a] = targets[a];
  }
  setTarget(name, value) {
    this.d.ctrl[this.actuatorId(name)] = value;
  }
  keyCtrl(key = 'stand') {
    const k = this.keyNames.indexOf(key);
    if (k < 0) return new Float64Array(this.m.nu);
    return Float64Array.from(this.m.key_ctrl.subarray(k * this.m.nu, (k + 1) * this.m.nu));
  }

  // --- motors ------------------------------------------------------------------
  // A position motor in MuJoCo: torque = kp * (target - angle) - kd * speed,
  // clamped to the force range. We write kp and kd straight into the model.
  applyGains() {
    const m = this.m;
    for (let a = 0; a < m.nu; a++) {
      const kp = this.motorsOn ? this.kp[a] : 0;
      const kd = this.motorsOn ? this.kd[a] : 0;
      m.actuator_gainprm[a * NGAIN] = kp;
      m.actuator_biasprm[a * NBIAS + 1] = -kp;
      m.actuator_biasprm[a * NBIAS + 2] = -kd;
    }
  }
  setMotors(on) {
    this.motorsOn = on;
    this.applyGains();
  }
  setGains({ kp, kd, which = null }) {
    for (let a = 0; a < this.m.nu; a++) {
      if (which && !which(this.actuatorNames[a], a)) continue;
      if (kp !== undefined) this.kp[a] = typeof kp === 'function' ? kp(a) : kp;
      if (kd !== undefined) this.kd[a] = typeof kd === 'function' ? kd(a) : kd;
    }
    this.applyGains();
  }
  resetGains() {
    this.kp.set(this.defaultKp);
    this.kd.set(this.defaultKd);
    this.applyGains();
  }
  forceLimit(a) {
    return this.m.actuator_forcerange[2 * a + 1];
  }
  setForceScale(scale) {
    const m = this.m;
    for (let i = 0; i < m.actuator_forcerange.length; i++) {
      m.actuator_forcerange[i] = this.orig.forcerange[i] * scale;
    }
  }
  // Torque each motor is producing right now (N·m).
  torque(a, d = this.d) {
    return d.actuator_force[a];
  }

  // --- world -------------------------------------------------------------------
  setGravity(g) {
    this.m.opt.gravity[2] = -g;
  }
  get gravity() {
    return -this.m.opt.gravity[2];
  }
  setTimestep(ts) {
    this.m.opt.timestep = ts;
  }
  setFrictionScale(s) {
    const m = this.m;
    for (let g = 0; g < m.ngeom; g++) m.geom_friction[3 * g] = this.orig.geom_friction[3 * g] * s;
  }
  setMassScale(s, bodies = null) {
    const m = this.m;
    for (let b = 1; b < m.nbody; b++) {
      if (bodies && !bodies.includes(b)) continue;
      m.body_mass[b] = this.orig.body_mass[b] * s;
      for (let k = 0; k < 3; k++) m.body_inertia[3 * b + k] = this.orig.body_inertia[3 * b + k] * s;
    }
  }
  restoreWorld() {
    const m = this.m;
    m.opt.gravity.set(this.orig.gravity);
    m.opt.timestep = this.orig.timestep;
    m.geom_friction.set(this.orig.geom_friction);
    m.body_mass.set(this.orig.body_mass);
    m.body_inertia.set(this.orig.body_inertia);
    m.actuator_forcerange.set(this.orig.forcerange);
    m.actuator_ctrlrange.set(this.orig.ctrlrange);
    m.actuator_gainprm.set(this.orig.gainprm);
    m.actuator_biasprm.set(this.orig.biasprm);
    m.dof_damping.set(this.orig.dof_damping);
    this.motorsOn = true;
    this.resetGains();
  }
  totalMass() {
    let s = 0;
    for (let b = 1; b < this.m.nbody; b++) s += this.m.body_mass[b];
    return s;
  }

  // --- stepping ----------------------------------------------------------------
  // Advance by realDt seconds of wall time (scaled by speed). Returns steps taken.
  advance(realDt) {
    if (this.paused) return 0;
    this.accum += Math.min(realDt, 0.1) * this.speed;
    let n = 0;
    const maxSteps = 400;
    while (this.accum >= this.dt && n < maxSteps) {
      // A gate can hold the world still for a moment, e.g. while a neural
      // network (which runs asynchronously in the browser) computes its next
      // action. The policy then sees exactly the state it was trained on.
      if (this.gate && !this.gate(this)) break;
      this.stepOnce();
      this.accum -= this.dt;
      n++;
    }
    if (n === maxSteps) this.accum = 0;
    return n;
  }

  stepOnce() {
    const { mj, m, d } = this;
    for (const c of this.controllers) c(this, d);
    this.applyExternalForces();
    mj.mj_step(m, d);
    for (const g of this.ghosts) {
      if (g.controller) g.controller(this, g.d, g);
      if (g.extForce) g.extForce(this, g.d, g);
      mj.mj_step(m, g.d);
    }
    this.stepsTaken++;
    if (!Number.isFinite(d.qpos[2]) || Math.abs(d.qpos[2]) > 1e3) this.blewUp = true;
    for (const l of this.stepListeners) l(this);
  }

  step(n = 1) {
    for (let i = 0; i < n; i++) this.stepOnce();
  }

  applyExternalForces() {
    const { d } = this;
    d.xfrc_applied.fill(0);
    const p = this.pelvis;
    if (this.harness.on) {
      // A gantry: a spring-damper cable holding the pelvis near the anchor,
      // plus a gentle torque keeping it upright. Real labs test robots this way.
      // The pelvis is the floating base: qpos[0..2] position, qvel[0..2] linear
      // velocity (world), qvel[3..5] angular velocity (pelvis frame).
      const h = this.harness;
      const z = d.qpos[2];
      const hold = h.anchor[2] - h.rest; // height the cable holds the pelvis at
      // A cable can only pull, never push.
      const pull = h.k * (hold - z) - h.c * d.qvel[2];
      d.xfrc_applied[6 * p + 2] += Math.max(0, pull);
      d.xfrc_applied[6 * p + 0] += 600 * (h.anchor[0] - d.qpos[0]) - 150 * d.qvel[0];
      d.xfrc_applied[6 * p + 1] += 600 * (h.anchor[1] - d.qpos[1]) - 150 * d.qvel[1];
      // Keep the pelvis upright: torque from how far its up axis leans.
      const R = d.xmat.subarray(9 * p, 9 * p + 9);
      const upx = R[2]; // pelvis z axis in world coordinates
      const upy = R[5];
      // angular velocity in world = R * w_local
      const w = [d.qvel[3], d.qvel[4], d.qvel[5]];
      const wx = R[0] * w[0] + R[1] * w[1] + R[2] * w[2];
      const wy = R[3] * w[0] + R[4] * w[1] + R[5] * w[2];
      const wz = R[6] * w[0] + R[7] * w[1] + R[8] * w[2];
      d.xfrc_applied[6 * p + 3] += 500 * upy - 50 * wx;
      d.xfrc_applied[6 * p + 4] += -500 * upx - 50 * wy;
      d.xfrc_applied[6 * p + 5] += -30 * wz;
    }
    if (this.push) this.applyPush(this.push);
    const t = d.time;
    this.impulses = this.impulses.filter((imp) => imp.until > t);
    for (const imp of this.impulses) {
      for (let k = 0; k < 3; k++) d.xfrc_applied[6 * imp.body + k] += imp.force[k];
    }
  }

  // Spring from a point on a body to a target point in the world.
  applyPush(push) {
    const { d } = this;
    const b = push.body;
    const world = this.bodyPointToWorld(b, push.localPoint);
    const f = [0, 0, 0];
    for (let k = 0; k < 3; k++) f[k] = push.k * (push.target[k] - world[k]);
    const mag = Math.hypot(f[0], f[1], f[2]);
    const maxF = push.maxForce ?? 600;
    if (mag > maxF) for (let k = 0; k < 3; k++) f[k] *= maxF / mag;
    push.force = f;
    push.point = world;
    // torque about the body's centre of mass
    const c = [d.xipos[3 * b], d.xipos[3 * b + 1], d.xipos[3 * b + 2]];
    const r = [world[0] - c[0], world[1] - c[1], world[2] - c[2]];
    const tq = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
    for (let k = 0; k < 3; k++) {
      d.xfrc_applied[6 * b + k] += f[k];
      d.xfrc_applied[6 * b + 3 + k] += tq[k];
    }
  }

  // A shove: constant force on a body for a short time.
  shove(bodyName, force, duration = 0.1) {
    this.impulses.push({ body: this.bodyId(bodyName), force, until: this.d.time + duration });
  }

  bodyPointToWorld(b, local, d = this.d) {
    const R = d.xmat.subarray(9 * b, 9 * b + 9);
    const p = [d.xpos[3 * b], d.xpos[3 * b + 1], d.xpos[3 * b + 2]];
    return [
      p[0] + R[0] * local[0] + R[1] * local[1] + R[2] * local[2],
      p[1] + R[3] * local[0] + R[4] * local[1] + R[5] * local[2],
      p[2] + R[6] * local[0] + R[7] * local[1] + R[8] * local[2],
    ];
  }
  worldToBodyPoint(b, world, d = this.d) {
    const R = d.xmat.subarray(9 * b, 9 * b + 9);
    const v = [world[0] - d.xpos[3 * b], world[1] - d.xpos[3 * b + 1], world[2] - d.xpos[3 * b + 2]];
    return [
      R[0] * v[0] + R[3] * v[1] + R[6] * v[2],
      R[1] * v[0] + R[4] * v[1] + R[7] * v[2],
      R[2] * v[0] + R[5] * v[1] + R[8] * v[2],
    ];
  }

  // --- measurements ------------------------------------------------------------
  pelvisHeight(d = this.d) {
    return d.xpos[3 * this.pelvis + 2];
  }
  headHeight(d = this.d) {
    return d.xpos[3 * this.torso + 2] + 0.45;
  }
  // Whole-robot centre of mass (subtree of the pelvis).
  com(d = this.d) {
    const p = this.pelvis;
    return [d.subtree_com[3 * p], d.subtree_com[3 * p + 1], d.subtree_com[3 * p + 2]];
  }
  comVel(d = this.d) {
    // Pelvis linear velocity in the world frame (free joint qvel[0..2]).
    return [d.qvel[0], d.qvel[1], d.qvel[2]];
  }
  // Angle between the torso's up axis and world up, in degrees.
  tilt(d = this.d, body = this.torso) {
    const R = d.xmat.subarray(9 * body, 9 * body + 9);
    return (Math.acos(Math.max(-1, Math.min(1, R[8]))) * 180) / Math.PI;
  }
  fallen(d = this.d) {
    return this.pelvisHeight(d) < 0.42 || this.tilt(d) > 60;
  }
  jointAngle(a, d = this.d) {
    return d.qpos[this.actQpos[a]];
  }
  jointVel(a, d = this.d) {
    return d.qvel[this.actDof[a]];
  }
  sensorValue(name, d = this.d) {
    const s = this.sensor[name];
    return Array.from(d.sensordata.subarray(s.adr, s.adr + s.dim));
  }
  // Gravity direction seen from inside the pelvis (what an IMU "feels").
  gravityInPelvis(d = this.d) {
    const R = d.xmat.subarray(9 * this.pelvis, 9 * this.pelvis + 9);
    // world down (0,0,-1) expressed in body frame = -R^T e_z = -(R[6], R[7], R[8])
    return [-R[6], -R[7], -R[8]];
  }

  // Points where the robot touches the floor, with normal force (N).
  floorContacts(d = this.d) {
    const { mj, m } = this;
    const out = [];
    const n = d.ncon;
    if (!n) return out;
    const cons = d.contact;
    const buf = new mj.DoubleBuffer(6);
    try {
      for (let i = 0; i < n; i++) {
        const c = cons.get(i);
        if (!c) continue;
        if (c.geom1 === this.floorGeom || c.geom2 === this.floorGeom) {
          mj.mj_contactForce(m, d, i, buf);
          const f = buf.GetView();
          out.push({ pos: [c.pos[0], c.pos[1], c.pos[2]], normal: Math.abs(f[0]) });
        }
        c.delete();
      }
    } finally {
      buf.delete();
      cons.delete();
    }
    return out;
  }

  // --- twins (extra copies of the world, for comparing brains) ------------------
  addGhost({ offset = [0, 0], key = 'stand', controller = null, label = '', tint = 0x4cc9f0 } = {}) {
    const d = new this.mj.MjData(this.m);
    this.reset(key, d);
    const g = { d, offset, controller, label, tint, state: {} };
    this.ghosts.push(g);
    return g;
  }
  clearGhosts() {
    for (const g of this.ghosts) g.d.delete();
    this.ghosts = [];
  }

  // Snapshot / restore the full state of the main world.
  snapshot(d = this.d) {
    return {
      time: d.time,
      qpos: Float64Array.from(d.qpos),
      qvel: Float64Array.from(d.qvel),
      ctrl: Float64Array.from(d.ctrl),
      act: Float64Array.from(d.act),
    };
  }
  restore(s, d = this.d) {
    d.time = s.time;
    d.qpos.set(s.qpos);
    d.qvel.set(s.qvel);
    d.ctrl.set(s.ctrl);
    if (s.act.length) d.act.set(s.act);
    this.mj.mj_forward(this.m, d);
  }
}
