// Drawing-only layers on top of the simulated robot. Nothing here touches physics.
//   Exploder: slides every part away from its parent along the line joining them.
//   Holo:     a teal glow over the selected part.
//   Inside:   what the physics model actually contains under the shell: joints and
//             their axles, motors (ring colour = how hard they twist), each part's
//             centre of mass, the whole robot's centre of mass, and the simple
//             shapes the simulator uses for touching the floor.
//   Scan:     the robot as a cloud of surface points with a scanning plane.
//   Ripple:   a ring that runs out across the floor when something big happens.

import * as THREE from 'three';

export const TEAL = 0x0d9488;
const INK = 0x18181b;
const K = 0.75; // at full explode, each link sits 1.75x as far from its parent

export class Exploder {
  constructor(sim, robot, world) {
    this.sim = sim;
    this.robot = robot;
    this.amount = 0;
    this.goal = 0;
    this.e = 0;
    const m = sim.m;
    this.parent = Array.from({ length: m.nbody }, (_, b) => m.body_parentid[b]);
    this.off = new Float64Array(m.nbody * 3);
    const pairs = [];
    for (let b = 2; b < m.nbody; b++) if (this.parent[b] > 0) pairs.push([this.parent[b], b]);
    this.pairs = pairs;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pairs.length * 6), 3));
    this.lines = new THREE.LineSegments(g, new THREE.LineDashedMaterial({ color: TEAL, dashSize: 0.012, gapSize: 0.008, transparent: true, opacity: 0 }));
    this.lines.frustumCulled = false;
    world.add(this.lines);
    this.nodes = new THREE.Points(
      new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(m.nbody * 3), 3)),
      new THREE.PointsMaterial({ color: TEAL, size: 0.02, transparent: true, opacity: 0 }),
    );
    this.nodes.frustumCulled = false;
    world.add(this.nodes);
  }

  get open() {
    return this.goal > 0.5;
  }
  toggle() {
    this.goal = this.goal > 0.5 ? 0 : 1;
    return this.goal > 0.5;
  }

  apply(dt) {
    const speed = this.goal > this.amount ? 1.3 : 1.8;
    this.amount += Math.sign(this.goal - this.amount) * Math.min(Math.abs(this.goal - this.amount), dt * speed);
    const t = this.amount;
    const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    this.e = e;
    const { sim, off } = this;
    const xpos = sim.d.xpos;
    off.fill(0);
    if (e > 0) {
      for (let b = 2; b < sim.m.nbody; b++) {
        const p = this.parent[b];
        if (p <= 0) continue;
        for (let k = 0; k < 3; k++) off[3 * b + k] = off[3 * p + k] + (xpos[3 * b + k] - xpos[3 * p + k]) * K * e;
      }
      for (const part of this.robot.parts) {
        const el = part.mesh.matrix.elements;
        el[12] += off[3 * part.body];
        el[13] += off[3 * part.body + 1];
        el[14] += off[3 * part.body + 2];
      }
    }
    this.lines.material.opacity = 0.8 * e;
    this.nodes.material.opacity = e;
    this.lines.visible = this.nodes.visible = e > 0.002;
    if (!this.lines.visible) return;
    const lp = this.lines.geometry.attributes.position.array;
    this.pairs.forEach(([p, b], i) => {
      for (let k = 0; k < 3; k++) {
        lp[6 * i + k] = xpos[3 * p + k] + off[3 * p + k];
        lp[6 * i + 3 + k] = xpos[3 * b + k] + off[3 * b + k];
      }
    });
    this.lines.geometry.attributes.position.needsUpdate = true;
    this.lines.computeLineDistances();
    const np = this.nodes.geometry.attributes.position.array;
    for (let b = 1; b < sim.m.nbody; b++) for (let k = 0; k < 3; k++) np[3 * b + k] = xpos[3 * b + k] + off[3 * b + k];
    this.nodes.geometry.attributes.position.needsUpdate = true;
  }

  // Shift a MuJoCo-frame point on body b by that body's explode offset.
  shift(b, p) {
    return [p[0] + this.off[3 * b], p[1] + this.off[3 * b + 1], p[2] + this.off[3 * b + 2]];
  }
  drawnPoint(b) {
    const x = this.sim.d.xipos;
    return this.shift(b, [x[3 * b], x[3 * b + 1], x[3 * b + 2]]);
  }
}

// ---------------------------------------------------------------------------------------
const holoShader = {
  uniforms: { uTime: { value: 0 }, uFade: { value: 0 }, uColor: { value: new THREE.Color(TEAL) } },
  vertexShader: /* glsl */ `
    varying vec3 vN; varying vec3 vV; varying vec3 vW;
    void main() {
      vec3 p = position + normal * 0.004;
      vec4 w = modelMatrix * vec4(p, 1.0);
      vW = w.xyz;
      vec4 mv = viewMatrix * w;
      vN = normalize(normalMatrix * normal);
      vV = -mv.xyz;
      gl_Position = projectionMatrix * mv;
    }`,
  fragmentShader: /* glsl */ `
    uniform float uTime, uFade; uniform vec3 uColor;
    varying vec3 vN; varying vec3 vV; varying vec3 vW;
    void main() {
      float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.0);
      float scan = 0.6 + 0.4 * sin(vW.y * 380.0 - uTime * 6.0);
      float sweep = smoothstep(0.03, 0.0, abs(fract(vW.y * 1.6 - uTime * 0.6) - 0.5) - 0.46);
      float a = clamp((f * 0.9 * scan + sweep * 0.45 + 0.08) * uFade, 0.0, 0.9);
      gl_FragColor = vec4(uColor, a);
    }`,
};

export class Holo {
  constructor(robot, world) {
    this.robot = robot;
    this.group = new THREE.Group();
    world.add(this.group);
    this.mat = new THREE.ShaderMaterial({ ...holoShader, uniforms: THREE.UniformsUtils.clone(holoShader.uniforms), transparent: true, depthWrite: false });
    this.pairs = [];
    this.body = null;
  }
  show(body) {
    this.group.clear();
    this.pairs = [];
    this.body = body;
    if (body == null) return;
    this.mat.uniforms.uFade.value = 0;
    for (const src of this.robot.bodyMeshes.get(body) || []) {
      const m = new THREE.Mesh(src.geometry, this.mat);
      m.matrixAutoUpdate = false;
      m.renderOrder = 3;
      this.group.add(m);
      this.pairs.push([src, m]);
    }
  }
  update(dt, t) {
    const u = this.mat.uniforms;
    u.uTime.value = t;
    u.uFade.value = Math.min(1, u.uFade.value + dt * 2.5);
    for (const [src, m] of this.pairs) {
      m.matrix.copy(src.matrix);
      m.matrixWorldNeedsUpdate = true;
    }
  }
}

// ---------------------------------------------------------------------------------------
const AMBER = new THREE.Color(0xf59e0b);
const RED = new THREE.Color(0xdc2626);
const TEALC = new THREE.Color(TEAL);
export function effortColor(f, out = new THREE.Color()) {
  out.copy(TEALC);
  if (f > 0.35) out.lerp(AMBER, Math.min(1, (f - 0.35) / 0.35));
  if (f > 0.7) out.copy(AMBER).lerp(RED, Math.min(1, (f - 0.7) / 0.3));
  return out;
}

export class Inside {
  constructor(sim, world) {
    this.sim = sim;
    const m = sim.m;
    this.group = new THREE.Group();
    this.group.visible = false;
    world.add(this.group);
    this.fade = 0;
    this.on = false;
    this.layers = { joints: true, motors: true, mass: true, contact: false };

    // Joints: an axle along each motor's joint axis, and a ring around it for the motor.
    const axleGeo = new THREE.CylinderGeometry(0.006, 0.006, 0.11, 10);
    axleGeo.rotateX(Math.PI / 2); // along z
    const ringGeo = new THREE.TorusGeometry(0.042, 0.007, 10, 40); // ring lies in xy, axis z
    this.joints = [];
    for (let a = 0; a < m.nu; a++) {
      const axle = new THREE.Mesh(axleGeo, new THREE.MeshBasicMaterial({ color: INK, transparent: true }));
      const ring = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: TEAL, transparent: true }));
      axle.matrixAutoUpdate = ring.matrixAutoUpdate = false;
      this.group.add(axle, ring);
      this.joints.push({ a, j: sim.actJoint[a], body: m.jnt_bodyid[sim.actJoint[a]], axle, ring });
    }
    // Centre of mass of each part: a dot sized by its mass.
    const dot = new THREE.SphereGeometry(1, 14, 10);
    this.masses = [];
    for (let b = 1; b < m.nbody; b++) {
      const r = 0.008 + 0.012 * Math.cbrt(m.body_mass[b]);
      const s = new THREE.Mesh(dot, new THREE.MeshBasicMaterial({ color: INK, transparent: true }));
      s.scale.setScalar(r);
      this.group.add(s);
      this.masses.push({ b, s });
    }
    // Whole-robot centre of mass, with a line straight down to the floor.
    this.com = new THREE.Mesh(new THREE.SphereGeometry(0.03, 20, 14), new THREE.MeshBasicMaterial({ color: TEAL, transparent: true }));
    const lg = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(6), 3));
    this.comLine = new THREE.Line(lg, new THREE.LineDashedMaterial({ color: TEAL, dashSize: 0.02, gapSize: 0.015, transparent: true }));
    this.comLine.frustumCulled = false;
    this.comFoot = new THREE.Mesh(new THREE.RingGeometry(0.03, 0.04, 32), new THREE.MeshBasicMaterial({ color: TEAL, transparent: true, side: THREE.DoubleSide }));
    this.group.add(this.com, this.comLine, this.comFoot);
    // Contact shapes (MuJoCo geom group 3): what the simulator uses to touch the floor.
    this.contacts = [];
    const contactMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, depthWrite: false });
    for (let g = 0; g < m.ngeom; g++) {
      if (m.geom_group[g] !== 3) continue;
      const type = m.geom_type[g];
      const size = [m.geom_size[3 * g], m.geom_size[3 * g + 1], m.geom_size[3 * g + 2]];
      let geo = null;
      if (type === 2) geo = new THREE.SphereGeometry(size[0], 10, 8);
      else if (type === 5) {
        geo = new THREE.CylinderGeometry(size[0], size[0], size[1] * 2, 12);
        geo.rotateX(Math.PI / 2);
      } else if (type === 7) geo = meshFromModel(m, m.geom_dataid[g]);
      if (!geo) continue;
      const mesh = new THREE.Mesh(geo, contactMat);
      mesh.matrixAutoUpdate = false;
      this.group.add(mesh);
      this.contacts.push({ g, body: m.geom_bodyid[g], mesh });
    }
    this.contactMat = contactMat;
    this.tmp = new THREE.Color();
  }

  update(dt, exploder) {
    this.fade += ((this.on ? 1 : 0) - this.fade) * Math.min(1, dt * 6);
    this.group.visible = this.fade > 0.01;
    if (!this.group.visible) return;
    const { sim } = this;
    const d = sim.d;
    const f = this.fade;
    const M = new THREE.Matrix4();
    const z = new THREE.Vector3(0, 0, 1);
    const q = new THREE.Quaternion();
    for (const J of this.joints) {
      const p = exploder.shift(J.body, [d.xanchor[3 * J.j], d.xanchor[3 * J.j + 1], d.xanchor[3 * J.j + 2]]);
      const ax = new THREE.Vector3(d.xaxis[3 * J.j], d.xaxis[3 * J.j + 1], d.xaxis[3 * J.j + 2]);
      q.setFromUnitVectors(z, ax);
      const effort = Math.min(1, Math.abs(sim.torque(J.a)) / Math.max(1e-6, sim.forceLimit(J.a)));
      M.compose(new THREE.Vector3(...p), q, new THREE.Vector3(1, 1, 1));
      J.axle.matrix.copy(M);
      J.axle.matrixWorldNeedsUpdate = true;
      const s = 0.8 + effort * 0.9;
      M.compose(new THREE.Vector3(...p), q, new THREE.Vector3(s, s, 1 + effort * 2));
      J.ring.matrix.copy(M);
      J.ring.matrixWorldNeedsUpdate = true;
      J.axle.visible = this.layers.joints;
      J.ring.visible = this.layers.motors;
      J.axle.material.opacity = 0.85 * f;
      J.ring.material.opacity = (0.55 + 0.45 * effort) * f;
      effortColor(effort, J.ring.material.color);
    }
    for (const { b, s } of this.masses) {
      s.position.set(...exploder.drawnPoint(b));
      s.visible = this.layers.mass;
      s.material.opacity = 0.85 * f;
    }
    const c = sim.com();
    this.com.position.set(c[0], c[1], c[2]);
    this.com.visible = this.comLine.visible = this.comFoot.visible = this.layers.mass;
    this.com.material.opacity = f;
    const lp = this.comLine.geometry.attributes.position.array;
    lp.set([c[0], c[1], c[2], c[0], c[1], 0.002]);
    this.comLine.geometry.attributes.position.needsUpdate = true;
    this.comLine.computeLineDistances();
    this.comLine.material.opacity = f;
    this.comFoot.position.set(c[0], c[1], 0.003);
    this.comFoot.material.opacity = f;
    this.contactMat.opacity = 0.22 * f;
    for (const C of this.contacts) {
      const g = C.g;
      const R = d.geom_xmat.subarray(9 * g, 9 * g + 9);
      const p = exploder.shift(C.body, [d.geom_xpos[3 * g], d.geom_xpos[3 * g + 1], d.geom_xpos[3 * g + 2]]);
      C.mesh.matrix.set(R[0], R[1], R[2], p[0], R[3], R[4], R[5], p[1], R[6], R[7], R[8], p[2], 0, 0, 0, 1);
      C.mesh.matrixWorldNeedsUpdate = true;
      C.mesh.visible = this.layers.contact;
    }
  }
}

function meshFromModel(m, meshId) {
  const vadr = m.mesh_vertadr[meshId];
  const vnum = m.mesh_vertnum[meshId];
  const fadr = m.mesh_faceadr[meshId];
  const fnum = m.mesh_facenum[meshId];
  const pos = new Float32Array(vnum * 3);
  for (let i = 0; i < vnum * 3; i++) pos[i] = m.mesh_vert[3 * vadr + i];
  const idx = [];
  for (let f = 0; f < fnum; f++) for (let k = 0; k < 3; k++) idx.push(m.mesh_face[3 * (fadr + f) + k]);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setIndex(idx);
  return g;
}

// ---------------------------------------------------------------------------------------
const scanShader = {
  uniforms: { uScan: { value: 0 }, uFade: { value: 0 }, uSize: { value: 2.2 } },
  vertexShader: /* glsl */ `
    uniform float uScan, uSize; varying float vHot;
    void main() {
      vec4 w = modelMatrix * vec4(position, 1.0);
      vHot = smoothstep(0.06, 0.0, abs(w.y - uScan));
      vec4 mv = viewMatrix * w;
      gl_PointSize = uSize * (1.0 + vHot * 1.8) * (2.0 / -mv.z);
      gl_Position = projectionMatrix * mv;
    }`,
  fragmentShader: /* glsl */ `
    uniform float uFade; varying float vHot;
    void main() {
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.25) discard;
      vec3 teal = vec3(0.051, 0.58, 0.533);
      vec3 ink = vec3(0.094, 0.094, 0.106);
      vec3 col = mix(ink, teal, 0.55 + 0.45 * vHot);
      gl_FragColor = vec4(col, (0.55 + 0.45 * vHot) * uFade);
    }`,
};

export class Scan {
  constructor(robot, world) {
    this.robot = robot;
    this.on = false;
    this.fade = 0;
    this.t = 0;
    this.group = new THREE.Group();
    this.group.visible = false;
    world.add(this.group);
    this.mat = new THREE.ShaderMaterial({ ...scanShader, uniforms: THREE.UniformsUtils.clone(scanShader.uniforms), transparent: true, depthWrite: false });
    this.pairs = [];
    for (const part of robot.parts) {
      const src = part.mesh.geometry.attributes.position.array;
      const step = 9 * 4; // one point from every 4th triangle
      const n = Math.floor(src.length / step);
      const pos = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) pos[3 * i + k] = src[i * step + k];
      const g = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const pts = new THREE.Points(g, this.mat);
      pts.matrixAutoUpdate = false;
      pts.frustumCulled = false;
      this.group.add(pts);
      this.pairs.push([part.mesh, pts]);
    }
    // the scanning plane: a thin teal disc that rides up and down the body
    this.plane = new THREE.Mesh(
      new THREE.RingGeometry(0.0, 0.42, 64),
      new THREE.MeshBasicMaterial({ color: TEAL, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }),
    );
    world.add(this.plane);
  }
  update(dt, centre) {
    this.fade += ((this.on ? 1 : 0) - this.fade) * Math.min(1, dt * 4);
    this.group.visible = this.fade > 0.01;
    this.plane.visible = this.group.visible;
    for (const [mesh] of this.pairs) mesh.visible = this.fade < 0.6;
    if (!this.group.visible) return;
    this.t += dt;
    const h = 0.05 + 1.25 * (0.5 - 0.5 * Math.cos(this.t * 1.1)); // world height 0.05 .. 1.3 m
    this.mat.uniforms.uScan.value = h;
    this.mat.uniforms.uFade.value = this.fade;
    this.plane.position.set(centre[0], centre[1], h);
    this.plane.material.opacity = 0.1 * this.fade;
    for (const [mesh, pts] of this.pairs) {
      pts.matrix.copy(mesh.matrix);
      pts.matrixWorldNeedsUpdate = true;
    }
  }
}

// ---------------------------------------------------------------------------------------
export class Ripple {
  constructor(world) {
    this.mesh = new THREE.Mesh(
      new THREE.RingGeometry(0.97, 1, 96),
      new THREE.MeshBasicMaterial({ color: TEAL, transparent: true, opacity: 0, depthWrite: false }),
    );
    this.mesh.position.z = 0.004;
    world.add(this.mesh);
    this.t = 1;
  }
  fire(x, y) {
    this.mesh.position.x = x;
    this.mesh.position.y = y;
    this.t = 0;
  }
  update(dt) {
    this.t = Math.min(1, this.t + dt * 0.9);
    const e = 1 - Math.pow(1 - this.t, 3);
    this.mesh.scale.setScalar(0.2 + e * 3.5);
    this.mesh.material.opacity = (1 - this.t) * 0.7;
  }
}
