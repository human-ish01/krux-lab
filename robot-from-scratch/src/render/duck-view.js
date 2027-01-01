// The duck you see: all 81 parts and 142 screws, from Duck13's own CAD.
// Every part is a node inside the limb it moves with, so the same model can stand on the bench
// (limbs straight, parts pulled apart) or follow the physics. Sizes in metres inside the scene.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const MATS = {
  cream: ['#f1e7d2', 0.62, 0], graphite: ['#3b4148', 0.6, 0], orange: ['#f0852d', 0.58, 0], bush: ['#cfd6dc', 0.6, 0],
  servo: ['#1d1f23', 0.5, 0], servoblue: ['#2b62c9', 0.38, 0], label: ['#c9a24a', 0.5, 0.1], silver: ['#c9ced3', 0.32, 0.9], steel: ['#9aa1a8', 0.35, 0.85],
  gold: ['#d9b04a', 0.32, 0.9], white: ['#f4f4f1', 0.5, 0], black: ['#17181a', 0.55, 0], red: ['#cf3b34', 0.5, 0], yellow: ['#e4bb32', 0.5, 0],
  orange2: ['#e08a2e', 0.5, 0], pcbblue: ['#1f55a5', 0.5, 0], pcbdark: ['#20262d', 0.5, 0], pcbgreen: ['#1f7a4b', 0.5, 0], cell: ['#3f9d8f', 0.4, 0],
  foam: ['#8a8f94', 0.95, 0], terminal: ['#2f8a5b', 0.5, 0], glass: ['#0b1016', 0.12, 0.1], screen: ['#0c2226', 0.3, 0],
};
const mats = {};
export const mat = (n) => (mats[n] ||= new THREE.MeshStandardMaterial({ color: MATS[n][0], roughness: MATS[n][1], metalness: MATS[n][2] }));
const metal = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.36, metalness: 0.8 });
const xray = new THREE.MeshStandardMaterial({ color: '#d4d4d8', roughness: 1, transparent: true, opacity: 0.13, depthWrite: false });
const V = (a) => new THREE.Vector3(a[0], a[1], a[2]);

const bytes = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0)).buffer;
export function decode(m, at = [0, 0, 0], unit = 0.001) { // smooth where the surface is smooth, sharp at edges
  const q = new Uint16Array(bytes(m.v)), f = m.w ? new Uint32Array(bytes(m.f)) : new Uint16Array(bytes(m.f));
  const n = m.n, P = new Float32Array(n * 3), k = [0, 1, 2].map((i) => (m.hi[i] - m.lo[i]) / 65535);
  for (let i = 0; i < n * 3; i++) P[i] = (m.lo[i % 3] + q[i] * k[i % 3] - at[i % 3]) * unit;
  const nf = f.length / 3, N = new Float32Array(nf * 3), A = new Float32Array(nf), first = new Uint32Array(n + 1);
  for (let t = 0; t < nf; t++) {
    const a = f[3 * t] * 3, b = f[3 * t + 1] * 3, c = f[3 * t + 2] * 3;
    const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2];
    const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.hypot(x, y, z) || 1e-12;
    N[3 * t] = x / l; N[3 * t + 1] = y / l; N[3 * t + 2] = z / l; A[t] = l;
    for (let j = 0; j < 3; j++) first[f[3 * t + j] + 1]++;
  }
  for (let i = 0; i < n; i++) first[i + 1] += first[i];
  const fill = first.slice(), adj = new Uint32Array(f.length);
  for (let i = 0; i < f.length; i++) adj[fill[f[i]]++] = (i / 3) | 0;
  const op = new Float32Array(f.length * 3), on = new Float32Array(f.length * 3);
  for (let i = 0; i < f.length; i++) {
    const v = f[i], t = (i / 3) | 0, nx = N[3 * t], ny = N[3 * t + 1], nz = N[3 * t + 2];
    let x = 0, y = 0, z = 0;
    for (let j = first[v]; j < first[v + 1]; j++) {
      const o = adj[j];
      if (N[3 * o] * nx + N[3 * o + 1] * ny + N[3 * o + 2] * nz > 0.82) { x += N[3 * o] * A[o]; y += N[3 * o + 1] * A[o]; z += N[3 * o + 2] * A[o]; }
    }
    const l = Math.hypot(x, y, z) || 1;
    op.set([P[3 * v], P[3 * v + 1], P[3 * v + 2]], 3 * i);
    on.set([x / l, y / l, z / l], 3 * i);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(op, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(on, 3));
  return g;
}

// ------------------------------------------------------------------------------------ screws, nuts, washers
const fastGeo = {};
function fastener(k) { // along +z: the way it is driven in; z = 0 is where its head sits
  if (fastGeo[k]) return fastGeo[k];
  const parts = [];
  const put = (g, dark) => {
    if (g.index) g = g.toNonIndexed();
    g.deleteAttribute('uv');
    const c = new THREE.Color(dark ? '#2a2d31' : '#a8afb6'), n = g.attributes.position.count, a = new Float32Array(3 * n);
    for (let i = 0; i < n; i++) c.toArray(a, 3 * i);
    g.setAttribute('color', new THREE.BufferAttribute(a, 3));
    parts.push(g);
  };
  const cyl = (r, h, z, seg = 14) => { const g = new THREE.CylinderGeometry(r, r, h, seg); g.rotateX(Math.PI / 2); g.translate(0, 0, z + h / 2); return g; };
  if (k === 'nut') {
    const s = new THREE.Shape();
    for (let i = 0; i < 6; i++) s[i ? 'lineTo' : 'moveTo'](3.17 * Math.cos((i * Math.PI) / 3), 3.17 * Math.sin((i * Math.PI) / 3));
    s.holes.push(new THREE.Path().absarc(0, 0, 1.5, 0, Math.PI * 2));
    put(new THREE.ExtrudeGeometry(s, { depth: 2.4, bevelEnabled: false, curveSegments: 10 }));
  } else if (k === 'washer') {
    const s = new THREE.Shape().absarc(0, 0, 3.5, 0, Math.PI * 2);
    s.holes.push(new THREE.Path().absarc(0, 0, 1.6, 0, Math.PI * 2));
    put(new THREE.ExtrudeGeometry(s, { depth: 0.5, bevelEnabled: false, curveSegments: 12 }));
  } else {
    const big = k.startsWith('M3'), L = +k.split('x')[1], r = big ? 2.85 : 1.9, h = big ? 1.65 : 1.5;
    put(cyl(r, h, -h)); put(cyl(big ? 1.45 : 0.95, L, 0)); put(cyl(big ? 1.15 : 0.8, 0.06, -h - 0.05, big ? 6 : 4), true);
  }
  const g = mergeGeometries(parts);
  g.scale(0.001, 0.001, 0.001);
  return (fastGeo[k] = g);
}

export class DuckView {
  static async load(url, progress = () => {}) {
    const data = await (await fetch(url)).json();
    const v = new DuckView(data), ids = v.ids;
    for (let i = 0; i < ids.length; i++) {
      v.build(ids[i]);
      if (i % 8 === 7) { progress((i + 1) / ids.length); await new Promise((r) => setTimeout(r)); }
    }
    v.screws();
    v.compact();
    return v;
  }
  constructor(data) {
    Object.assign(this, data); // comps, steps, groups, joints
    this.ids = Object.keys(this.comps);
    this.group = new THREE.Group();
    this.links = {};
    for (const [n, at] of [['trunk', [0, 0, 400]], ...Object.entries(this.joints).map(([n, j]) => [n, j.at])]) {
      const g = new THREE.Group();
      g.name = n;
      g.userData.at = at;
      this.links[n] = g;
      this.group.add(g);
    }
    this.nodes = {};
    this.boxes = {};
    let low = 1e9;
    for (const c of this.ids) {
      const b = new THREE.Box3();
      for (const m of this.comps[c].meshes) b.union(new THREE.Box3(V(m.lo), V(m.hi)));
      this.boxes[c] = b; // mm, where the part ends up
      low = Math.min(low, b.min.z);
    }
    this.low = low;
    this.stepOf = {};
    this.joinOf = {};
    this.steps.forEach((s, i) => { s.ids.forEach((c) => (this.stepOf[c] = i)); if (s.join) this.joinOf[s.join] = i; });
    this.explode = 0;
    this.live = true;
  }
  chain(c) { const o = []; for (let g = this.comps[c].sub; g; g = this.groups[g].parent) o.push(g); return o; }
  members(g) { return this.ids.filter((c) => this.chain(c).includes(g)); }

  build(c) {
    const K = this.comps[c], link = this.links[K.link], g = new THREE.Group();
    g.name = c;
    for (const m of K.meshes) {
      const o = new THREE.Mesh(decode(m, link.userData.at), mat(m.m));
      o.castShadow = o.receiveShadow = true;
      o.userData = { c, m: m.m };
      if (m.m === 'screen') this.screenBox = [m.lo, m.hi];
      g.add(o);
    }
    link.add(g);
    this.nodes[c] = g;
  }
  screws() { // each step's screws travel with one part: the step's own, or the nearest printed part of the group it fits
    const near = (c, p) => Math.min(...this.comps[c].meshes.map((m) => new THREE.Box3(V(m.lo), V(m.hi)).distanceToPoint(p)));
    this.carrier = this.steps.map((s) => {
      if (!s.join) return s.ids[0];
      const p = V(s.screws[0]?.p || [0, 0, 0]);
      return this.members(s.join).filter((c) => this.comps[c].kind === 'printed').sort((a, b) => near(a, p) - near(b, p))[0];
    });
    const Z = new THREE.Vector3(0, 0, 1);
    this.screwNodes = this.steps.map((s, i) => s.screws.map((w) => {
      const c = this.carrier[i], at = V(this.links[this.comps[c].link].userData.at), o = new THREE.Mesh(fastener(w.k), metal), d = V(w.d);
      o.quaternion.setFromUnitVectors(Z, d);
      o.position.copy(V(w.p)).sub(at).multiplyScalar(0.001);
      o.userData = { p: o.position.clone(), d, q: o.quaternion.clone(), step: i };
      o.castShadow = true;
      o.raycast = () => {};
      this.nodes[c].add(o);
      return o;
    }));
  }
  compact() { // the whole duck as few meshes as possible: one per limb and material (used whenever nothing is pulled apart)
    this.solid = [];
    for (const [n, link] of Object.entries(this.links)) {
      const by = {};
      for (const g of link.children) for (const o of g.children) {
        const k = o.userData.m || 'metal', q = o.geometry.clone();
        if (k === 'metal') q.applyMatrix4(new THREE.Matrix4().compose(o.userData.p, o.userData.q, new THREE.Vector3(1, 1, 1)));
        (by[k] ||= []).push(q);
      }
      for (const [k, list] of Object.entries(by)) {
        const o = new THREE.Mesh(mergeGeometries(list), k === 'metal' ? metal : mat(k));
        o.castShadow = o.receiveShadow = true;
        o.raycast = () => {};
        this.solid.push({ link: n, mesh: o });
        link.add(o);
      }
    }
    this.show();
  }

  // ------------------------------------------------------------------------------------ what is visible
  // only: list of parts to show (null = all). focus: parts that keep their colour while the rest turns to glass.
  show({ only = null, focus = null } = {}) {
    this.only = only && new Set(only);
    this.focus = focus && new Set(focus);
    const whole = !only && !focus && !this.explode && !this.apart;
    for (const s of this.solid) s.mesh.visible = whole;
    for (const c of this.ids) {
      const n = this.nodes[c];
      n.visible = !whole && (!this.only || this.only.has(c));
      const glass = this.focus && !this.focus.has(c);
      for (const o of n.children) {
        o.material = glass ? xray : o.userData.m ? mat(o.userData.m) : metal;
        o.castShadow = !glass;
        if (o.userData.step !== undefined && !this.apart) o.visible = true;
      }
    }
  }
  setExplode(k) {
    const was = !!this.explode;
    this.explode = k;
    for (const c of this.ids) this.nodes[c].position.copy(this.explodeOffset(c)).multiplyScalar(0.001);
    for (const list of this.screwNodes) for (const o of list) o.position.copy(o.userData.p).addScaledVector(o.userData.d, -0.028 * k);
    if (was !== !!k) this.show({ only: this.only && [...this.only], focus: this.focus && [...this.focus] });
  }
  explodeOffset(c, k = this.explode) {
    const o = new THREE.Vector3(), { steps, comps } = this;
    if (!k) return o;
    const add = (p, l) => { const v = V(p); if (v.length()) o.addScaledVector(v.normalize(), l * k); };
    add(steps[this.stepOf[c]].path[0], comps[c].kind === 'small' || comps[c].kind === 'horn' ? 38 : 70);
    for (const g of this.chain(c)) add(steps[this.joinOf[g]].path[0], g.endsWith('_leg') ? 130 : 85);
    if (/^(neck|bush_neck|sv_head|horn_head|head|bush_head|ear|face|comp_oled|comp_esp32cam)/.test(c)) o.z += 95 * k;
    if (/^(head_|ear|face|comp_oled|comp_esp32cam)/.test(c) && c !== 'head_mount') o.z += 95 * k;
    return o;
  }

  // ------------------------------------------------------------------------------------ where the limbs are
  update(sim) {
    if (!this.live) return;
    const { xpos, xquat } = sim.d, b = this.blend;
    sim.bodies.forEach((n, i) => {
      const g = this.links[n];
      if (!g) return;
      g.position.fromArray(xpos, 3 * i);
      g.quaternion.set(xquat[4 * i + 1], xquat[4 * i + 2], xquat[4 * i + 3], xquat[4 * i]);
      if (b) {
        const o = b.from[n];
        g.position.lerpVectors(o.p, g.position, b.k);
        g.position.z += 0.09 * Math.sin(Math.PI * b.k);
        g.quaternion.copy(o.q.clone().slerp(g.quaternion, b.k));
      }
    });
  }
  frame(dt) {
    if (!this.blend) return;
    this.blend.t += dt / this.blend.dur;
    const t = Math.min(1, this.blend.t);
    this.blend.k = t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
    if (t >= 1) this.blend = null;
  }
  blendFrom(dur = 0.8) { // the next pose is reached smoothly from this one, as if a hand picked the duck up
    const from = {};
    for (const [n, g] of Object.entries(this.links)) from[n] = { p: g.position.clone(), q: g.quaternion.clone() };
    this.blend = { from, t: 0, k: 0, dur };
  }
  benchPose() { // limbs straight, soles on the floor
    for (const g of Object.values(this.links)) {
      g.position.fromArray(g.userData.at).multiplyScalar(0.001);
      g.position.z -= this.low * 0.001;
      g.quaternion.identity();
    }
  }
  // middle of a part, in duck metres
  at(c) {
    const link = this.links[this.comps[c].link], p = this.boxes[c].getCenter(new THREE.Vector3()).sub(V(link.userData.at)).multiplyScalar(0.001).add(this.nodes[c].position);
    return p.applyQuaternion(link.quaternion).add(link.position).toArray();
  }
  bench(mm) { return V(mm).multiplyScalar(0.001).add(new THREE.Vector3(0, 0, -this.low * 0.001)); } // CAD millimetres -> bench metres
  size(c) { return this.boxes[c].getSize(new THREE.Vector3()).length() * 0.001; }

  // a copy of some parts on their own, centred on their middle (for turntables and little pictures)
  model(list, { centred = true } = {}) {
    const g = new THREE.Group(), b = new THREE.Box3();
    for (const c of list) b.union(this.boxes[c]);
    const mid = b.getCenter(new THREE.Vector3());
    for (const c of list) {
      const at = V(this.links[this.comps[c].link].userData.at).sub(centred ? mid : new THREE.Vector3()).multiplyScalar(0.001);
      for (const o of this.nodes[c].children) if (o.userData.m) {
        const m = new THREE.Mesh(o.geometry, mat(o.userData.m));
        m.position.copy(at);
        m.castShadow = m.receiveShadow = true;
        m.userData = { c, m: o.userData.m };
        g.add(m);
      }
    }
    g.userData.size = b.getSize(new THREE.Vector3()).multiplyScalar(0.001);
    return g;
  }
}

// Many ducks at once, for practice: the same limbs drawn N times from recorded poses.
export class Flock {
  constructor(view, n) {
    this.n = n;
    this.group = new THREE.Group();
    this.sets = view.solid.map(({ link, mesh }) => {
      const m = new THREE.InstancedMesh(mesh.geometry, mesh.material, n);
      m.castShadow = true;
      m.frustumCulled = false;
      m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      this.group.add(m);
      return { link, m };
    });
    this.M = new THREE.Matrix4();
    this.one = new THREE.Vector3(1, 1, 1);
  }
  place(i, poses, offset) { // poses[link] = [x,y,z, qw,qx,qy,qz]
    const cache = {};
    for (const { link, m } of this.sets) {
      const a = (cache[link] ||= (() => {
        const p = poses(link);
        return new THREE.Matrix4().compose(new THREE.Vector3(p[0] + offset[0], p[1] + offset[1], p[2]), new THREE.Quaternion(p[4], p[5], p[6], p[3]), this.one);
      })());
      m.setMatrixAt(i, a);
      m.instanceMatrix.needsUpdate = true;
    }
  }
  dispose() { for (const s of this.sets) s.m.dispose(); this.group.removeFromParent(); }
}
