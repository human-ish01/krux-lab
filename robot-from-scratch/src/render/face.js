// The duck's face: what its little 128 × 64 display shows. Drawn dot by dot, like the real one.
import * as THREE from 'three';

const ON = '#7df3f8';

export class Face {
  constructor(view) {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 64;
    this.g = c.getContext('2d');
    this.canvas = c;
    this.tex = new THREE.CanvasTexture(c);
    this.tex.magFilter = THREE.NearestFilter;
    this.tex.colorSpace = THREE.SRGBColorSpace;
    const [lo, hi] = view.screenBox, link = view.links.head_yaw, at = link.userData.at;
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry((hi[1] - lo[1]) / 1000, (hi[2] - lo[2]) / 1000),
      new THREE.MeshBasicMaterial({ map: this.tex, toneMapped: false }),
    );
    m.position.set((hi[0] - at[0]) / 1000 + 0.0002, ((lo[1] + hi[1]) / 2 - at[1]) / 1000, ((lo[2] + hi[2]) / 2 - at[2]) / 1000);
    m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0)));
    m.raycast = () => {};
    this.mesh = m;
    view.nodes.comp_oled13.parent.add(m);
    this.view = view;
    this.reset();
  }
  reset() { this.mood = 'calm'; this.text = ''; this.look = [0, 0]; this.on = true; this.blink = 0; this.next = 2; this.k = ''; }
  frame(dt, t) {
    this.mesh.visible = this.view.group.visible && !this.view.explode && !this.view.apart && (!this.view.only || this.view.only.has('comp_oled13')) && (!this.view.focus || this.view.focus.has('comp_oled13'));
    this.next -= dt;
    if (this.next < 0) { this.blink = 0.16; this.next = 1.8 + Math.random() * 3.4; }
    this.blink = Math.max(0, this.blink - dt);
    const lx = Math.round(this.look[0] * 12), ly = Math.round(this.look[1] * 8);
    const wob = this.mood === 'happy' || this.mood === 'love' ? Math.round(Math.sin(t * 9)) : 0;
    const key = [this.on, this.mood, this.text, lx, ly, this.blink > 0, wob, this.mood === 'dizzy' || this.mood === 'think' ? Math.floor(t * 6) % 8 : 0].join();
    if (key === this.k) return;
    this.k = key;
    this.draw(lx, ly + wob, t);
    this.tex.needsUpdate = true;
  }
  draw(lx, ly, t) {
    const { g } = this;
    g.fillStyle = '#050a0c';
    g.fillRect(0, 0, 128, 64);
    if (!this.on) return;
    g.fillStyle = g.strokeStyle = ON;
    if (this.text) {
      const s = Math.min(30, Math.floor(116 / (this.text.length * 0.62)));
      g.font = `600 ${s}px "Geist Mono", monospace`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(this.text, 64, 34);
      return;
    }
    const shut = this.blink > 0;
    for (const x0 of [36, 92]) {
      const x = x0 + lx, y = 32 + ly, side = x0 < 64 ? -1 : 1;
      g.lineWidth = 6; g.lineCap = 'round';
      const block = (w, h, r = 8) => { g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, r); g.fill(); };
      if (this.mood === 'dizzy') {
        const a = ((Math.floor(t * 6) % 8) * Math.PI) / 4;
        for (const q of [a, a + Math.PI / 2]) { g.beginPath(); g.moveTo(x - 11 * Math.cos(q), y - 11 * Math.sin(q)); g.lineTo(x + 11 * Math.cos(q), y + 11 * Math.sin(q)); g.stroke(); }
      } else if (this.mood === 'happy') { g.beginPath(); g.arc(x, y + 8, 14, Math.PI * 1.08, Math.PI * 1.92); g.stroke(); }
      else if (this.mood === 'love') { g.beginPath(); g.moveTo(x, y + 14); g.bezierCurveTo(x - 24, y - 4, x - 10, y - 20, x, y - 7); g.bezierCurveTo(x + 10, y - 20, x + 24, y - 4, x, y + 14); g.fill(); }
      else if (this.mood === 'sleepy' || (shut && this.mood !== 'wow')) block(26, this.mood === 'sleepy' ? 7 : 5, 3);
      else if (this.mood === 'wow') { block(32, 42, 14); g.fillStyle = '#050a0c'; g.fillRect(x - 4, y - 8, 8, 8); g.fillStyle = ON; }
      else if (this.mood === 'sad') { block(24, 26); g.fillStyle = '#050a0c'; g.beginPath(); g.moveTo(x - 16, y - 16); g.lineTo(x + 16, y - 16); g.lineTo(x + side * 16, y + 2); g.fill(); g.fillStyle = ON; }
      else if (this.mood === 'think') { block(26, 16, 5); if (side > 0) { const n = Math.floor(t * 6) % 4; for (let i = 0; i < n; i++) g.fillRect(56 + i * 7, 56, 4, 4); } }
      else if (this.mood === 'focus') { block(28, 26, 6); g.fillStyle = '#050a0c'; g.beginPath(); g.moveTo(x - 16, y - 16); g.lineTo(x + 16, y - 16); g.lineTo(x - side * 16, y - 3); g.fill(); g.fillStyle = ON; }
      else block(26, 34, 9);
    }
  }
}
