// The printer: a real leg bone from the duck, sliced in the browser and printed layer by layer.
// Like the Bambu Lab A1 it is made for, the nozzle moves left and right and the bed moves back and forth.
import * as THREE from 'three';

const H = 0.2; // mm, one layer
export const WAYS = [
  { id: 'up', name: 'Standing up', turn: [0, 0, 0] },
  { id: 'side', name: 'On its side', turn: [Math.PI / 2, 0, 0] },
  { id: 'edge', name: 'Lying on its front edge', turn: [0, Math.PI / 2, 0] },
];

export function lay(view, part, turn) { // the part's triangles in mm, turned and set down on the bed
  const g = view.model([part]).children.map((m) => { const q = m.geometry.clone(); q.translate(m.position.x, m.position.y, m.position.z); return q; });
  const e = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...turn)), P = [];
  for (const q of g) { q.applyMatrix4(e); q.scale(1000, 1000, 1000); P.push(q.attributes.position.array); }
  const p = new Float32Array(P.reduce((s, a) => s + a.length, 0));
  let o = 0;
  for (const a of P) { p.set(a, o); o += a.length; }
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  for (let i = 0; i < p.length; i++) { lo[i % 3] = Math.min(lo[i % 3], p[i]); hi[i % 3] = Math.max(hi[i % 3], p[i]); }
  const mid = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, lo[2]];
  for (let i = 0; i < p.length; i++) p[i] -= mid[i % 3];
  return { p, size: [0, 1, 2].map((i) => hi[i] - lo[i]) };
}
export function judge({ p, size }) { // what this way of laying it down costs
  let air = 0, bed = 0;
  for (let i = 0; i < p.length; i += 9) {
    const ux = p[i + 3] - p[i], uy = p[i + 4] - p[i + 1], uz = p[i + 5] - p[i + 2], vx = p[i + 6] - p[i], vy = p[i + 7] - p[i + 1], vz = p[i + 8] - p[i + 2];
    const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.hypot(x, y, z);
    if (!l || z / l > -0.7072) continue; // steeper than 45 degrees holds itself up
    if (Math.min(p[i + 2], p[i + 5], p[i + 8]) < 0.25) bed += l / 2; else air += l / 2;
  }
  return { layers: Math.round(size[2] / H), height: size[2], air: air / 100, bed: bed / 100 }; // cm²
}

export class PrintLab {
  constructor(ctx, part = 'left_shin') {
    this.ctx = ctx;
    this.part = part;
    const { stage, view } = ctx;
    view.group.visible = false;
    ctx.sim.paused = true;
    stage.renderer.localClippingEnabled = true;
    ctx.later(() => { stage.renderer.localClippingEnabled = false; });
    this.g = ctx.group();
    this.g.scale.setScalar(0.003); // 1 mm on the bed = 3 mm in the room
    this.bed = new THREE.Group();
    this.g.add(this.bed);
    const dark = (c, r = 0.6, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
    const plate = new THREE.Mesh(new THREE.BoxGeometry(200, 160, 4), dark('#3f3f46', 0.85));
    plate.position.z = 20;
    const base = new THREE.Mesh(new THREE.BoxGeometry(230, 90, 16), dark('#e4e4e7'));
    base.position.z = 8;
    plate.receiveShadow = base.receiveShadow = plate.castShadow = base.castShadow = true;
    this.bed.add(plate);
    this.g.add(base);
    for (const x of [-118, 118]) { const c = new THREE.Mesh(new THREE.BoxGeometry(14, 18, 190), dark('#e4e4e7')); c.position.set(x, 40, 95); c.castShadow = true; this.g.add(c); }
    this.beam = new THREE.Mesh(new THREE.BoxGeometry(236, 12, 12), dark('#a1a1aa', 0.4, 0.5));
    this.g.add(this.beam);
    this.head = new THREE.Group();
    const box = new THREE.Mesh(new THREE.BoxGeometry(30, 26, 34), dark('#fafafa')), tip = new THREE.Mesh(new THREE.CylinderGeometry(4, 0.6, 7, 20).rotateX(Math.PI / 2), dark('#d9b04a', 0.3, 0.9));
    box.position.set(0, 0, 25); tip.position.z = 4.2;
    box.castShadow = true;
    this.head.add(box, tip);
    this.g.add(this.head);
    this.top = 22; // the bed's surface
    this.cut = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0);
    this.mat = new THREE.MeshStandardMaterial({ color: '#52606d', roughness: 0.6, side: THREE.DoubleSide, clippingPlanes: [this.cut], clipShadows: true });
    this.mat.onBeforeCompile = (s) => { // faint layer lines, true to scale
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vH;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvH = position.z;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vH;').replace('#include <color_fragment>', '#include <color_fragment>\nfloat q = vH / 0.8; float w = fwidth(q); diffuseColor.rgb *= 1.0 - 0.32 * (1.0 - smoothstep(0.0, 0.5, w)) * smoothstep(0.25, 0.5, abs(fract(q) - 0.5));');
    };
    this.wall = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: '#0d9488' }));
    this.fill = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: '#94a3b8' }));
    this.bed.add(this.wall, this.fill);
    this.infill = 40;
    this.rate = 9; // layers a second
    this.layer = 0;
    this.t = 0;
    stage.follow(null);
    stage.shot({ target: [0, 0, 0.2], dist: 1.35, az: -52, el: 24, dur: 0 });
    ctx.every((dt) => this.frame(dt));
  }
  set(way) { // lay the part down one way; shown whole, before printing
    this.way = way;
    this.shape = lay(this.ctx.view, this.part, way.turn);
    this.cost = judge(this.shape);
    this.mesh?.removeFromParent();
    this.flags?.removeFromParent();
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.shape.p, 3));
    g.computeVertexNormals();
    this.mesh = new THREE.Mesh(g, this.mat);
    this.mesh.position.z = this.top;
    this.mesh.castShadow = this.mesh.receiveShadow = true;
    this.bed.add(this.mesh);
    // the faces that would hang in the air, in red
    const { p } = this.shape, red = [];
    for (let i = 0; i < p.length; i += 9) {
      const a = new THREE.Vector3(p[i + 3] - p[i], p[i + 4] - p[i + 1], p[i + 5] - p[i + 2]).cross(new THREE.Vector3(p[i + 6] - p[i], p[i + 7] - p[i + 1], p[i + 8] - p[i + 2])).normalize();
      if (a.z < -0.7072 && Math.min(p[i + 2], p[i + 5], p[i + 8]) > 0.25) for (let k = 0; k < 9; k++) red.push(p[i + k] - (k % 3 === 2 ? 0.25 : 0));
    }
    const r = new THREE.BufferGeometry();
    r.setAttribute('position', new THREE.Float32BufferAttribute(red, 3));
    this.flags = new THREE.Mesh(r, new THREE.MeshBasicMaterial({ color: '#dc2626', side: THREE.DoubleSide, transparent: true, opacity: 0.75 }));
    this.flags.position.z = this.top;
    this.bed.add(this.flags);
    this.bands = null;
    this.printing = false;
    this.layer = this.cost.layers;
    this.bed.position.y = 0;
    this.wall.visible = this.fill.visible = false;
    this.setCut();
    this.park();
  }
  park() { this.head.position.set(-85, 0, this.top + this.shape.size[2] + 26); this.beam.position.set(0, 16, this.head.position.z + 26); }
  setCut() { this.cut.constant = (this.top + (this.layer >= this.cost.layers ? 1e3 : this.layer * H)) * 0.003 * 3 + 1e-4; } // the drawn world is three times larger

  slice(n) { // outline and filling of layer n
    const { p } = this.shape, z = (n + 0.5) * H;
    if (!this.bands) { // which triangles each layer touches
      this.bands = Array.from({ length: this.cost.layers + 1 }, () => []);
      for (let i = 0; i < p.length; i += 9) {
        const a = Math.max(0, Math.floor(Math.min(p[i + 2], p[i + 5], p[i + 8]) / H - 0.5)), b = Math.min(this.cost.layers, Math.ceil(Math.max(p[i + 2], p[i + 5], p[i + 8]) / H - 0.5));
        for (let k = a; k <= b; k++) this.bands[k].push(i);
      }
    }
    const seg = [];
    for (const i of this.bands[n] || []) {
      const q = [];
      for (let e = 0; e < 3; e++) {
        const a = i + e * 3, b = i + ((e + 1) % 3) * 3, za = p[a + 2] - z, zb = p[b + 2] - z;
        if (za < 0 !== zb < 0) { const t = za / (za - zb); q.push(p[a] + t * (p[b] - p[a]), p[a + 1] + t * (p[b + 1] - p[a + 1])); }
      }
      if (q.length === 4 && Math.hypot(q[0] - q[2], q[1] - q[3]) > 0.01) seg.push(q);
    }
    // join the pieces into the loops a nozzle would follow
    const key = (x, y) => `${Math.round(x * 20)},${Math.round(y * 20)}`, at = new Map();
    seg.forEach((s, i) => { for (const [x, y] of [[s[0], s[1]], [s[2], s[3]]]) { const k = key(x, y); if (!at.has(k)) at.set(k, []); at.get(k).push(i); } });
    const used = new Uint8Array(seg.length), path = [];
    for (let i = 0; i < seg.length; i++) {
      if (used[i]) continue;
      let cur = i, x = seg[i][0], y = seg[i][1];
      path.push([x, y, 0]);
      while (cur >= 0) {
        used[cur] = 1;
        const s = seg[cur], first = key(s[0], s[1]) === key(x, y);
        [x, y] = first ? [s[2], s[3]] : [s[0], s[1]];
        path.push([x, y, 1]);
        cur = (at.get(key(x, y)) || []).find((k) => !used[k]) ?? -1;
      }
    }
    // the filling: straight lines at 45 degrees, turning a quarter every layer
    const lines = [];
    if (this.infill > 0) {
      const gap = 0.45 / (this.infill / 100), d = n % 2 ? -1 : 1, r = Math.SQRT1_2, R = Math.hypot(this.shape.size[0], this.shape.size[1]) / 2;
      const flip = [];
      for (let c = -R + ((n % 4) * gap) / 4; c < R; c += gap) {
        const cuts = [];
        for (const s of seg) {
          const da = (s[0] * -d + s[1]) * r - c, db = (s[2] * -d + s[3]) * r - c;
          if (da < 0 !== db < 0) { const t = da / (da - db); cuts.push((s[0] + t * (s[2] - s[0])) * r + (s[1] + t * (s[3] - s[1])) * r * d); }
        }
        cuts.sort((a, b) => a - b);
        for (let k = 0; k + 1 < cuts.length; k += 2) if (cuts[k + 1] - cuts[k] > 0.6) {
          const to = (u) => [u * r - c * d * r, (u * d + c) * r];
          const a = to(cuts[k] + 0.3), b = to(cuts[k + 1] - 0.3);
          lines.push([...a, ...b]);
          flip.length % 2 ? path.push([...b, 0], [...a, 1]) : path.push([...a, 0], [...b, 1]);
          flip.push(1);
        }
      }
    }
    return { seg, lines, path };
  }
  showLayer(n) {
    if (n === this.shown) return;
    this.shown = n;
    const s = (this.now = this.slice(n)), z = this.top + (n + 1) * H + 0.05;
    const put = (o, list, copies = 1) => {
      const v = [];
      for (const q of list) v.push(q[0], q[1], z, q[2], q[3], z);
      o.geometry.dispose();
      o.geometry = new THREE.BufferGeometry();
      o.geometry.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
    };
    put(this.wall, s.seg);
    put(this.fill, s.lines);
    this.len = s.path.reduce((l, q, i, a) => l + (i ? Math.hypot(q[0] - a[i - 1][0], q[1] - a[i - 1][1]) : 0), 0);
  }
  print() { this.layer = 0; this.printing = true; this.flags.visible = false; this.shown = -1; this.wall.visible = this.fill.visible = true; }
  frame(dt) {
    if (!this.printing) return;
    const last = this.cost.layers;
    if (!this.hold) this.layer = Math.min(last, this.layer + this.rate * dt);
    const n = Math.min(last - 1, Math.floor(this.layer));
    this.showLayer(n);
    this.setCut();
    // follow this layer's path
    this.t += dt * (this.hold ? 90 : Math.max(120, this.len * Math.min(3, this.rate)));
    let d = this.len ? this.t % this.len : 0, at = this.now.path[0] || [0, 0];
    for (let i = 1; i < this.now.path.length; i++) {
      const a = this.now.path[i - 1], b = this.now.path[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (d <= l) { const k = l ? d / l : 0; at = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; break; }
      d -= l;
    }
    const up = (this.lift = Math.max(0, Math.min(1, (this.lift || 0) + (this.hold ? dt : -dt) * 2.5))), k = up * up * (3 - 2 * up); // on hold the head steps aside so you can look
    this.head.position.set(at[0] * (1 - k) - 100 * k, 0, this.top + (n + 1) * H + 0.4 + 60 * k);
    this.beam.position.set(0, 16, this.head.position.z + 26);
    this.bed.position.y = -at[1] * (1 - k); // the bed does the other direction
    if (this.layer >= last && !this.hold) { this.printing = false; this.wall.visible = this.fill.visible = false; this.bed.position.y = 0; this.park(); this.setCut(); this.done?.(); }
  }
  snap() { // bend it: between two layers it gives way
    const h = this.shape.size[2] * 0.52, all = this.mesh, mk = (up) => {
      const g = new THREE.Group(), p = this.shape.p, keep = [];
      for (let i = 0; i < p.length; i += 9) if (((p[i + 2] + p[i + 5] + p[i + 8]) / 3 > h) === up) for (let k = 0; k < 9; k++) keep.push(k % 3 === 2 ? (up ? Math.max(h, p[i + k]) : Math.min(h, p[i + k])) : p[i + k]);
      const q = new THREE.BufferGeometry();
      q.setAttribute('position', new THREE.Float32BufferAttribute(keep, 3));
      q.computeVertexNormals();
      const m = new THREE.Mesh(q, this.mat);
      m.castShadow = true;
      m.position.z = -h;
      g.add(m);
      g.position.z = this.top + h;
      this.bed.add(g);
      return g;
    };
    const top = mk(true);
    mk(false);
    all.visible = this.flags.visible = false;
    let t = 0;
    const off = this.ctx.every((dt) => { t = Math.min(1, t + dt * 1.6); top.position.x = 46 * t * t; top.position.z = this.top + h - (h - 12) * t * t; top.rotation.y = 1.45 * t * t; if (t >= 1) off(); });
    this.ctx.sfx('impact', 0.5);
    this.broken = [top];
  }
}
