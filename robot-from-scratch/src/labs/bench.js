// The assembly bench: drag a part to its outline and it goes in the way the real one does.
// 94 steps, in the order of the real build. A finished leg or shell is fitted as one group.
import * as THREE from 'three';
import { picture } from '../render/thumbs.js';
import { mat } from '../render/duck-view.js';

const V = (a) => new THREE.Vector3(a[0], a[1], a[2]);
const MM = 0.001;
const NAMES = { nut: 'M3 nut', washer: 'washer', S2x8: "servo's own screw" };
const screwName = (k) => NAMES[k] || `${k.replace('x', ' × ')} screw`;
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

export class Bench {
  constructor(ctx) {
    this.ctx = ctx;
    const v = (this.v = ctx.view), s = ctx.stage;
    this.steps = v.steps;
    this.step = 0;
    this.speed = 1;
    this.tweens = new Set();
    ctx.duck.awake = false;
    ctx.sim.paused = true;
    v.live = false;
    v.apart = true;
    v.benchPose();
    for (const q of v.solid) q.mesh.visible = false;
    for (const c of v.ids) for (const o of v.nodes[c].children) if (o.userData.m) o.material = mat(o.userData.m);
    this.ghosts = new THREE.Group();
    v.group.add(this.ghosts);
    this.gm = new THREE.MeshBasicMaterial({ color: '#0d9488', transparent: true, opacity: 0.3, depthWrite: false });
    this.gf = new THREE.MeshBasicMaterial({ color: '#0d9488', transparent: true, opacity: 0.14, depthWrite: false, depthTest: false });
    s.follow(null);
    ctx.every((dt) => this.frame(dt));
    ctx.on(window, 'pointermove', (e) => this.onMove(e));
    ctx.on(window, 'pointerup', (e) => this.onUp(e));
    ctx.on(window, 'pointercancel', () => { this.near = false; this.held = null; this.drop(); });
    ctx.on(s.renderer.domElement, 'pointerdown', (e) => this.onDown(e), true);
    ctx.later(() => { this.ghosts.removeFromParent(); s.controls.enabled = true; document.body.classList.remove('benching', 'dragging'); });

    document.body.classList.add('benching');
    this.tray = ctx.card('left tray', '<div class="eyebrow">Parts tray</div><div class="tray-list"></div>');
    this.card = ctx.card('side bench-card', `<div class="eyebrow where"></div><h2></h2><p class="text"></p><div class="row screws"></div>
      <div class="thin"><div></div></div>
      <div class="row acts"><button class="btn-secondary" data-do>Place it for me</button><button class="btn-secondary" data-rest>Do the rest of this section</button></div>`);
    this.card.querySelector('[data-do]').onclick = () => { this.playing = false; this.doStep(); };
    this.card.querySelector('[data-rest]').onclick = () => this.play();
    this.sync();
  }

  // ---------------------------------------------------------------- where parts rest
  rest(c, at = this.step) { // a group stands beside the robot until the step that fits it
    const o = new THREE.Vector3(), { v } = this;
    for (const g of v.chain(c)) if (v.joinOf[g] >= at) o.add(V(v.groups[g].park));
    return o.multiplyScalar(MM);
  }
  list(i = this.step) { const s = this.steps[i]; return s ? (s.join ? this.v.members(s.join) : s.ids) : []; }
  sync() {
    const { v, step } = this;
    for (const c of v.ids) {
      const on = v.stepOf[c] < step, n = v.nodes[c];
      n.visible = on;
      if (on) n.position.copy(this.rest(c));
    }
    v.screwNodes.forEach((list, i) => list.forEach((o) => { o.visible = i < step; o.position.copy(o.userData.p); o.quaternion.copy(o.userData.q); }));
    this.ghost();
    this.paint();
  }
  ghost() {
    this.ghosts.clear();
    const s = this.steps[this.step];
    if (!s || this.busy || this.step >= this.end) return;
    for (const c of this.list()) {
      const link = this.v.links[this.v.comps[c].link], at = this.rest(c, this.step + (s.join ? 1 : 0)).add(link.position);
      for (const m of this.v.nodes[c].children) if (m.userData.m) for (const mt of [this.gm, this.gf]) {
        const o = new THREE.Mesh(m.geometry, mt);
        o.position.copy(at);
        o.raycast = () => {};
        this.ghosts.add(o);
      }
    }
  }
  box(list, at) { const b = new THREE.Box3(); for (const c of list) b.union(this.v.boxes[c].clone().translate(this.rest(c, at).divideScalar(MM))); return b; } // mm

  // ---------------------------------------------------------------- picture
  tween(ms, fn, delay = 0) { return new Promise((res) => this.tweens.add({ t: -delay / 1000, d: ms / 1000, fn, res })); }
  frame(dt) {
    for (const t of [...this.tweens]) {
      t.t += dt;
      if (t.t < 0) continue;
      const k = Math.min(1, t.t / t.d);
      t.fn(ease(k));
      if (k >= 1) { this.tweens.delete(t); t.res(); }
    }
    this.clock = (this.clock || 0) + dt;
    const a = 0.5 + 0.5 * Math.sin(this.clock * 2.6);
    this.gm.opacity = 0.2 + 0.2 * a + (this.near ? 0.25 : 0);
    this.gf.opacity = 0.07 + 0.09 * a + (this.near ? 0.12 : 0);
  }
  look(b, dir, dur = 0.8) { // frame a box (mm) from a direction
    const c = b.getCenter(new THREE.Vector3()), r = Math.max(48, b.getSize(new THREE.Vector3()).length() / 2), s = this.ctx.stage;
    const w = innerWidth, h = innerHeight, free = Math.min(h - 130, w - (w > 760 ? 600 : 40)) / h;
    const dist = (r * MM) / (Math.tan((s.camera.fov * Math.PI) / 360) * Math.max(0.3, free));
    return s.shot({ target: this.v.bench(c.toArray()).toArray(), dist, az: (Math.atan2(dir.y, dir.x) * 180) / Math.PI, el: (Math.atan2(dir.z, Math.hypot(dir.x, dir.y)) * 180) / Math.PI, dur });
  }
  viewStep(dur) {
    if (this.step >= this.end) return this.look(this.box(this.v.ids.filter((c) => this.v.stepOf[c] < this.step)), V([1, 0.62, 0.42]), dur);
    const s = this.steps[this.step], own = this.box(this.list(), this.step + (s.join ? 1 : 0)), b = own.clone();
    b.union(own.clone().translate(V(s.path[0]).multiplyScalar(s.join ? 0.8 : 0.45)));
    b.union(own.clone().expandByScalar(own.getSize(new THREE.Vector3()).length() < 60 ? 45 : 25));
    const d = V(s.path[0]), side = Math.sign(own.getCenter(new THREE.Vector3()).y) || 1;
    const dir = Math.abs(d.x) > Math.abs(d.y) + Math.abs(d.z) ? V([Math.sign(d.x) * 0.75, 0.8, 0.4])
      : Math.abs(d.y) > Math.abs(d.z) ? V([0.75, Math.sign(d.y), 0.4]) : V([1, 0.7 * side, d.z < 0 ? -0.02 : 0.62]);
    return this.look(b, dir, dur);
  }

  // ---------------------------------------------------------------- one step
  async doStep() {
    if (this.busy || this.step >= this.end) return;
    const { v } = this, i = this.step, s = this.steps[i], list = this.list(i), sp = this.speed;
    this.busy = true;
    this.ghosts.clear();
    const end = Object.fromEntries(list.map((c) => [c, this.rest(c, s.join ? i + 1 : i)])), lead = v.nodes[list[0]];
    const way = s.path.map((p) => V(p).multiplyScalar(MM));
    if (!s.join && way[0].length() > 0.055) way[0].setLength(way.length > 2 ? way[0].length() : 0.055);
    for (const c of list) {
      const n = v.nodes[c];
      if (!n.visible) n.position.copy(end[c]).add(way[0].clone().multiplyScalar(s.join ? 1 : 1.4));
      n.visible = true;
    }
    let a = lead.position.clone().sub(end[list[0]]);
    if (a.distanceTo(way[0]) < 0.003) way.shift();
    for (const w of way) {
      const p = a.clone(), L = p.distanceTo(w) / MM;
      await this.tween(Math.min(800, 150 + L * 4.5) / sp, (k) => { const o = p.clone().lerp(w, k); for (const c of list) v.nodes[c].position.copy(end[c]).add(o); });
      a = w;
    }
    this.ctx.sfx('detent');
    const Z = new THREE.Vector3(0, 0, 1), q = new THREE.Quaternion();
    await Promise.all(v.screwNodes[i].map((o, n) => {
      const u = o.userData;
      let heard = false;
      return this.tween(400 / sp, (k) => {
        o.visible = true;
        o.position.copy(u.p).addScaledVector(u.d, -0.034 * (1 - k));
        o.quaternion.copy(u.q).multiply(q.setFromAxisAngle(Z, (1 - k) * 14));
        if (k > 0.95 && !heard) { heard = true; if (n % 2 === 0) this.ctx.sfx('tick', 0.5); }
      }, (n * 55) / sp);
    }));
    this.busy = false;
    this.step = i + 1;
    this.sync();
    this.onStep?.(this.step, this.hand);
    this.hand = false;
    if (this.step >= this.end) { this.playing = false; this.finish?.(); }
    else if (!this.playing || this.speed < 3 || this.step % 4 === 0) this.viewStep(this.playing ? 0.6 : 0.8);
  }
  async play() {
    if (this.playing) return;
    this.playing = true;
    this.speed = 2.6;
    this.paint();
    while (this.playing && this.step < this.end && !this.ctx.signal.aborted) await this.doStep();
    this.speed = 1;
    this.playing = false;
    this.paint();
  }
  // Build up to step `end`; resolves when it is reached.
  async build(end) {
    this.end = end;
    this.card.classList.remove('hidden');
    this.tray.classList.remove('hidden');
    this.sync();
    this.viewStep();
    if (this.step >= end) return;
    const d = this.ctx.deferred();
    this.finish = d.done;
    await d.promise;
    this.finish = null;
  }
  hide() { this.card.classList.add('hidden'); this.tray.classList.add('hidden'); this.ghosts.clear(); }

  // ---------------------------------------------------------------- dragging
  begin(list, e, at) {
    const { v } = this, s = this.steps[this.step], right = s.join ? v.members(s.join).includes(list[0]) : s.ids.includes(list[0]);
    const cen = this.box(list, 1e9).getCenter(new THREE.Vector3()), base = this.v.bench(cen.toArray()); // middle of the part in its final place
    const tgt = right ? this.rest(list[0], this.step + (s.join ? 1 : 0)) : null;
    const through = at || base.clone().add(tgt || new THREE.Vector3());
    const lead = v.nodes[list[0]];
    this.drag = { list, id: e.pointerId, base, tgt, through: through.toArray(), rel: list.map((c) => v.nodes[c].position.clone().sub(lead.position)), grab: at ? at.clone().sub(base).sub(lead.position) : new THREE.Vector3(), group: !!at };
    this.ctx.stage.controls.enabled = false;
    document.body.classList.add('dragging');
    for (const c of list) v.nodes[c].visible = true;
    this.ctx.sfx('click');
    this.moveTo(e);
  }
  moveTo(e) {
    const d = this.drag, { stage } = this.ctx, h = stage.onScreenPlane(e, d.through);
    if (!h) return;
    const p = V(h).sub(d.grab).sub(d.base);
    d.list.forEach((c, i) => this.v.nodes[c].position.copy(p).add(d.rel[i]));
    this.near = false;
    if (d.tgt) {
      const a = stage.pixel(d.base.clone().add(p).toArray()), b = stage.pixel(d.base.clone().add(d.tgt).toArray()), far = Math.hypot(a[0] - b[0], a[1] - b[1]);
      this.near = far < 90;
      if (far < 24) this.drop();
    }
  }
  drop() {
    const d = this.drag;
    if (!d) return;
    this.drag = null;
    this.ctx.stage.controls.enabled = true;
    document.body.classList.remove('dragging');
    const hit = this.near;
    this.near = false;
    if (hit) { this.hand = true; this.doStep(); return; }
    if (!d.group) for (const c of d.list) this.v.nodes[c].visible = false;
    if (!d.tgt) {
      const n = this.v.stepOf[d.list[0]];
      this.ctx.toast({ kind: 'Not yet', title: `${this.v.comps[d.list[0]].name} goes on in step ${n + 1}`, body: `First: ${this.steps[this.step].title.toLowerCase()}. It's the glowing card in the tray.`, ms: 4500 });
      this.ctx.sfx('fail', 0.4);
    }
    this.sync();
  }
  onDown(e) { // a finished group is picked up by grabbing it in the picture
    const s = this.steps[this.step];
    if (e.button || this.busy || this.drag || !s?.join || this.step >= this.end) return;
    const ids = this.list(), hit = this.ctx.stage.aim(e).intersectObjects(ids.map((c) => this.v.nodes[c]), true)[0];
    if (!hit) return;
    e.stopImmediatePropagation();
    this.playing = false;
    this.begin(ids, e, V(this.ctx.stage.local(hit.point)));
  }
  onMove(e) {
    if (this.drag) return e.pointerId === this.drag.id && this.moveTo(e);
    const h = this.held;
    if (!h || this.busy || Math.hypot(e.clientX - h.x, e.clientY - h.y) < 7) return;
    this.held = null;
    this.playing = false;
    this.begin([h.c], e);
  }
  onUp(e) { this.held = null; if (this.drag && e.pointerId === this.drag.id) this.drop(); }

  // ---------------------------------------------------------------- cards
  paint() {
    const { card, v } = this, i = Math.min(this.step, this.steps.length - 1), s = this.steps[i], done = this.step >= this.end;
    const sec = this.steps.map((q, k) => [q.section, k]).filter(([n]) => n === s.section).map(([, k]) => k);
    card.querySelector('.where').textContent = `Step ${Math.min(this.step + 1, 94)} of 94 · ${s.section}`;
    card.querySelector('h2').textContent = done ? 'Done' : s.title;
    card.querySelector('.text').textContent = done ? '' : s.text;
    const n = {};
    for (const w of s.screws) n[w.k] = (n[w.k] || 0) + 1;
    card.querySelector('.screws').innerHTML = done ? '' : [...Object.entries(n).map(([k, q]) => `<span class="pill">${q} × ${screwName(k)}</span>`), s.tools ? `<span class="pill">${s.tools}</span>` : ''].join('');
    card.querySelector('.thin div').style.width = `${(this.step / 94) * 100}%`;
    card.querySelector('[data-do]').disabled = done || this.playing;
    card.querySelector('[data-rest]').disabled = done || this.playing;
    const box = this.tray.querySelector('.tray-list');
    box.replaceChildren();
    if (done) return;
    if (s.join) {
      const p = document.createElement('p');
      p.textContent = 'This whole piece is ready. Grab it in the picture and drag it onto its outline.';
      box.append(p);
    }
    for (const k of sec) for (const c of this.steps[k].ids) {
      if (v.stepOf[c] < this.step) continue;
      const b = document.createElement('button');
      b.className = `part${v.stepOf[c] === this.step ? ' next' : ''}`;
      b.append(picture(v, c), Object.assign(document.createElement('span'), { textContent: v.comps[c].name }));
      b.addEventListener('pointerdown', (e) => { if (!e.button) { this.held = { c, x: e.clientX, y: e.clientY }; try { b.releasePointerCapture(e.pointerId); } catch { /* none held */ } } });
      b.addEventListener('dragstart', (e) => e.preventDefault());
      b.addEventListener('dblclick', () => { if (v.stepOf[c] === this.step) this.doStep(); });
      box.append(b);
    }
  }
}
