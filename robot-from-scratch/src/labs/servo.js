// The servo lab. One MG996R on the table, its case turned to glass, gears turning at their true ratios.
// The lever swings the way a servo swings: as fast as its maker says, and only as hard.
import * as THREE from 'three';
import { mat } from '../render/duck-view.js';

const DEG = Math.PI / 180;
export const SERVO = { kgcm: 11, speed: 60 / 0.15 }; // MG996R at 6 V, Tower Pro: 11 kg·cm, 0.15 s for 60°

function gear(teeth, r, h, colour) { // a toothed wheel, axis along z
  const s = new THREE.Shape(), n = teeth * 4;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * 2 * Math.PI, q = i % 4 < 2 ? r : r * (1 - 1.9 / teeth);
    s[i ? 'lineTo' : 'moveTo'](q * Math.cos(a), q * Math.sin(a));
  }
  s.holes.push(new THREE.Path().absarc(0, 0, 0.0011, 0, 2 * Math.PI));
  const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false });
  return new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: colour, metalness: 0.75, roughness: 0.35 }));
}

export class ServoLab {
  constructor(ctx) {
    this.ctx = ctx;
    const { view, stage } = ctx;
    ctx.duck.view.group.visible = false;
    ctx.sim.paused = true;
    const g = (this.g = ctx.group());
    g.scale.setScalar(4); // four times life size
    this.lift = 0.034;
    // The real part, from the robot's own CAD: its shaft points along -y or +y in the leg. Stand it up, shaft to the sky.
    const part = view.model(['sv_left_knee']), m = new THREE.Group();
    part.rotation.x = Math.PI / 2;
    m.rotation.z = -Math.PI / 2; // its long side along x, the shaft at the +x end
    m.add(part);
    const box = new THREE.Box3().setFromObject(m);
    m.position.z -= box.min.z;
    g.add(m);
    this.model = m;
    m.updateMatrixWorld(true);
    // find the shaft: the gold part of the model
    const gold = new THREE.Box3();
    m.traverse((o) => { if (o.isMesh && o.userData.m === 'gold') { o.geometry.computeBoundingBox(); gold.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld)); } });
    const inv = g.matrixWorld.clone().invert(), a = gold.isEmpty() ? new THREE.Vector3(0.01, 0, 0.045) : gold.getCenter(new THREE.Vector3()).applyMatrix4(inv), top = gold.isEmpty() ? 0.047 : gold.max.clone().applyMatrix4(inv);
    g.updateMatrixWorld(true);
    this.axis = new THREE.Vector3(a.x, a.y, 0);
    const full = new THREE.Box3().setFromObject(m).applyMatrix4(g.matrixWorld.clone().invert());
    this.top = full.max.z;
    // the lever, and a weight on a string
    const arm = (this.arm = new THREE.Group());
    arm.position.set(a.x, a.y, this.top - 0.0015);
    this.bar = new THREE.Mesh(new THREE.BoxGeometry(1, 0.008, 0.003), mat('orange'));
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.0095, 0.0095, 0.004, 32).rotateX(Math.PI / 2), mat('silver'));
    arm.add(this.bar, hub);
    g.add(arm);
    for (const o of [this.bar, hub]) o.castShadow = true;
    // gears inside: motor pinion, then four pairs, each big wheel turning a small one
    const inside = (this.inside = new THREE.Group());
    const far = full.min.x + full.max.x - a.x; // the motor sits at the other end of the case
    const chain = [[0, 11, 0.0024], [0.3, 40, 0.0062], [0.62, 36, 0.0058], [0.82, 34, 0.0056], [1, 32, 0.0078]];
    this.gears = chain.map(([k, n, r], i) => {
      const w = gear(n, r, 0.0022, i === 0 ? '#d9b04a' : i % 2 ? '#c9ced3' : '#d9b04a');
      w.position.set(far + (a.x - far) * k, a.y + (i % 2 ? 0.0032 : -0.0016) * (i && i < 4 ? 1 : 0), full.max.z * 0.72 - (i % 2) * 0.0026);
      inside.add(w);
      return w;
    });
    const motor = new THREE.Mesh(new THREE.CylinderGeometry(0.0072, 0.0072, 0.02, 32).rotateX(Math.PI / 2), mat('silver'));
    motor.position.set(far, a.y, full.max.z * 0.45);
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.007, 24).rotateX(Math.PI / 2), mat('servoblue'));
    pot.position.set(a.x, a.y, full.max.z * 0.42);
    const board = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(far - a.x) + 0.012, 0.015, 0.0014), mat('pcbgreen'));
    board.position.set((far + a.x) / 2, a.y, full.max.z * 0.12);
    inside.add(motor, pot, board);
    this.spots = { motor: motor.position, pot: pot.position, board: board.position, gears: this.gears[2].position };
    inside.visible = false;
    g.add(inside);
    this.glass = new THREE.MeshStandardMaterial({ color: '#a1a1aa', transparent: true, opacity: 0.16, roughness: 0.4, depthWrite: false });

    // a weight hangs from the lever when the whole thing is laid on its side for the strength test
    this.weight = new THREE.Group();
    this.string = new THREE.Mesh(new THREE.CylinderGeometry(0.0006, 0.0006, 1, 8).rotateX(Math.PI / 2), mat('black'));
    this.block = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1.4, 32).rotateX(Math.PI / 2), mat('steel'));
    this.block.castShadow = true;
    this.weight.add(this.string, this.block);
    g.add(this.weight);
    this.weight.visible = false;

    this.pulse = 1500; // µs
    this.angle = 0; // where the shaft is, degrees from the middle
    this.kg = 0;
    this.cm = 4;
    this.upright = true;
    this.setArm();
    stage.follow(null);
    stage.shot({ target: this.world([a.x, a.y, this.top * 0.7]), dist: 0.75, az: -58, el: 34, dur: 0 });
    ctx.every((dt) => this.frame(dt));
  }
  world(p) { return p.map((v) => v * 4); }
  spot(k) { const p = this.spots[k]; return this.world([p.x, p.y, p.z]); }
  setArm() { this.bar.scale.x = this.cm / 100 + 0.004; this.bar.position.set(this.cm / 200, 0, 0.0025); }
  open(on) { // see inside
    this.inside.visible = on;
    this.model.traverse((o) => { if (o.isMesh) { o.material = on && o.userData.m !== 'gold' ? this.glass : mat(o.userData.m); o.castShadow = !on; } });
  }
  mark(deg) { // a teal lever to line up with; returns a function that takes it away
    const m = new THREE.Mesh(this.bar.geometry, new THREE.MeshBasicMaterial({ color: '#0d9488', transparent: true, opacity: 0.35 })), o = new THREE.Group();
    m.scale.set(this.bar.scale.x * 1.5, 0.5, 0.5); m.position.set(this.bar.position.x * 1.5, 0, 0);
    o.position.copy(this.arm.position); o.rotation.z = deg * DEG;
    o.add(m); this.g.add(o);
    return () => o.removeFromParent();
  }
  layDown() { // on its side, shaft level, lever sweeping up and down: now gravity pulls against it
    this.upright = false;
    this.g.rotation.set(Math.PI / 2, 0, 0);
    this.g.position.set(-this.axis.x * 4, this.top * 2, 0.56);
    this.stand ||= (() => { const s = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.028, 0.1), mat('graphite')); s.position.set(this.axis.x - 0.01, -0.052, this.top * 0.42); s.castShadow = true; this.g.add(s); return s; })();
    this.weight.visible = true;
  }
  get target() { return Math.max(-90, Math.min(90, (this.pulse - 1500) * 0.09)); } // 1000 µs either side of the middle = 90°
  get load() { return this.kg * this.cm * Math.cos(this.angle * DEG); } // kg·cm the weight pulls with
  frame(dt) {
    const want = this.target;
    const L = this.upright ? 0 : this.load, room = SERVO.kgcm - Math.abs(L);
    this.stalled = !this.upright && Math.abs(L) >= SERVO.kgcm;
    let v;
    if (this.stalled) v = this.angle > -88 ? -60 - 14 * (Math.abs(L) - SERVO.kgcm) : 0; // the weight wins
    else {
      const e = want - this.angle, top = SERVO.speed * (e > 0 && !this.upright ? Math.max(0.05, room / SERVO.kgcm) : 1);
      v = Math.sign(e) * Math.min(top, Math.abs(e) * 14);
    }
    this.speed = v;
    this.angle = Math.max(-90, Math.min(90, this.angle + v * dt));
    this.arm.rotation.z = this.angle * DEG;
    let w = this.angle;
    const n = [11, 40, 36, 34, 32];
    for (let i = this.gears.length - 1; i >= 0; i--) { this.gears[i].rotation.z = (i % 2 ? -1 : 1) * w * DEG; w *= i ? n[i] / 11 : 1; if (i && Math.abs(w) > 1e6) w = 0; }
    if (this.weight.visible) {
      const r = this.cm / 100, c = Math.cos(this.angle * DEG), s = Math.sin(this.angle * DEG), R = 0.0062 * Math.cbrt(Math.max(0.05, this.kg)), len = 0.026;
      this.weight.position.set(this.axis.x + r * c, this.axis.y + r * s, this.top + 0.001);
      this.string.scale.z = len; this.string.rotation.x = Math.PI / 2; this.string.position.set(0, -len / 2, 0);
      this.block.rotation.x = Math.PI / 2; this.block.scale.setScalar(R); this.block.position.set(0, -len - R * 0.7, 0);
      this.block.visible = this.string.visible = this.kg > 0;
    }
  }
  // the signal, drawn like a scope trace: three pulses, 20 ms apart
  scope(panel) {
    const c = document.createElement('canvas');
    c.width = 560; c.height = 150; c.style.cssText = 'width:100%;display:block;border:1px solid var(--border);border-radius:8px;background:var(--canvas);margin:8px 0';
    panel.el.append(c);
    const g = c.getContext('2d');
    this.ctx.every(() => {
      g.clearRect(0, 0, 560, 150);
      g.strokeStyle = '#e5e7eb'; g.lineWidth = 1;
      for (let i = 1; i < 8; i++) { g.beginPath(); g.moveTo(i * 70, 0); g.lineTo(i * 70, 150); g.stroke(); }
      g.strokeStyle = '#0d9488'; g.lineWidth = 4; g.lineJoin = 'round'; g.beginPath();
      const hi = 34, lo = 112, wide = (this.pulse / 2500) * 110;
      g.moveTo(0, lo);
      for (const x of [30, 210, 390]) { g.lineTo(x, lo); g.lineTo(x, hi); g.lineTo(x + wide, hi); g.lineTo(x + wide, lo); }
      g.lineTo(560, lo); g.stroke();
      g.fillStyle = '#71717a'; g.font = '20px "Geist Mono", monospace'; g.fillText(`on for ${(this.pulse / 1000).toFixed(2)} ms`, 26, 140); g.fillText('one every 20 ms', 372, 140);
    });
  }
}
