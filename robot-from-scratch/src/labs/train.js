// The training lab. The duck stands on a tray that tips; ten numbers decide what its legs do about it.
// By hand first, then by trial and error on the spare cores of the reader's own computer.
import * as THREE from 'three';
import { DuckSim } from '../sim/duck.js';
import { Reflex, Learner, KNOBS, trayWorld, setTray, TRAY_UP, TRAY_HALF, TRY_SECONDS, PASS, examTips } from '../sim/reflex.js';
import { Gym } from '../sim/gym.js';
import { Flock } from '../render/duck-view.js';

const DEG = Math.PI / 180, HERD = 16, GAP = 0.62;
let traySim = null; // made once; lives as long as the page

export class TrainLab {
  constructor(ctx, { mj, xml }) {
    this.ctx = ctx;
    this.xml = trayWorld(xml);
    const { duck, stage, view } = ctx, floorSim = duck.sim;
    traySim ||= new DuckSim(mj, this.xml);
    this.sim = duck.sim = traySim;
    this.reflex = new Reflex(traySim);
    view.group.position.z = TRAY_UP;
    ctx.later(() => { duck.sim = floorSim; view.group.position.z = 0; this.gym?.close(); this.gym = null; this.flock?.dispose(); });

    const wood = (this.wood = new THREE.MeshStandardMaterial({ color: '#f4f4f5', roughness: 0.55 })), rim = new THREE.MeshStandardMaterial({ color: '#0d9488', roughness: 0.5 }), steel = new THREE.MeshStandardMaterial({ color: '#52525b', roughness: 0.4, metalness: 0.4 });
    this.set = ctx.group();
    this.tray = new THREE.Group();
    const top = new THREE.Mesh(new THREE.BoxGeometry(TRAY_HALF * 2, TRAY_HALF * 2, 0.01), wood), edge = new THREE.Mesh(new THREE.BoxGeometry(TRAY_HALF * 2 + 0.006, TRAY_HALF * 2 + 0.006, 0.006), rim);
    top.position.z = -0.005; edge.position.z = -0.0085;
    top.receiveShadow = top.castShadow = true;
    this.tray.add(top, edge);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.02, TRAY_UP - 0.02, 24).rotateX(Math.PI / 2), steel), ball = new THREE.Mesh(new THREE.SphereGeometry(0.022, 24, 16), steel);
    post.position.z = (TRAY_UP - 0.02) / 2; ball.position.z = TRAY_UP - 0.026;
    post.castShadow = true;
    this.set.add(this.tray, post, ball);
    this.tilt = [0, 0]; // where the tray is asked to be: about x, about y (radians)
    this.home();
    ctx.every(() => {
      const b = this.sim.bodies.indexOf('tray'), { xpos, xquat } = this.sim.d;
      this.tray.position.set(xpos[3 * b], xpos[3 * b + 1], xpos[3 * b + 2] + TRAY_UP);
      this.tray.quaternion.set(xquat[4 * b + 1], xquat[4 * b + 2], xquat[4 * b + 3], xquat[4 * b]);
      this.frame?.();
    });
    this.start();
  }
  home(dur = 0) { const { stage } = this.ctx; stage.follow(null); return stage.shot({ target: [0, 0, 0.36], dist: 1.3, az: 38, el: 12, dur }); }

  // a fresh duck on a level tray. p: its ten numbers, or null for a duck that just stands
  start(p = null, { rescue = true, habits = true } = {}) {
    const { duck } = this.ctx;
    duck.reset();
    this.ctx.view.group.position.z = TRAY_UP;
    this.tilt = [0, 0];
    this.plan = null;
    duck.rescue = rescue;
    this.reflex.p = p ? Float64Array.from(p) : new Float64Array(KNOBS.length);
    duck.legs = (s) => this.reflex.think(s);
    if (!habits) duck.headBy = () => {};
    this.sim.brains.add((s) => this.tip(s));
  }
  tip(s) {
    const q = this.plan;
    if (q) { // one tip from the exam, in real time
      const t = s.d.time, full = q.deg * DEG, k = Math.min(1, Math.max(0, (t - 0.2) / (q.deg / q.speed))), a = full * k * k * (3 - 2 * k);
      setTray(s, Math.sin(q.way) * a, Math.cos(q.way) * a);
      if (q.over) return;
      if (s.upright < 0.6) return this.end(q);
      q.good += s.upright;
      q.stood = t;
      if (t >= TRY_SECONDS) this.end(q);
      return;
    }
    if (s.fallen) this.tilt = [0, 0];
    for (let i = 0; i < 2; i++) { const a = s.tray + i, d = this.tilt[i] - s.d.ctrl[a]; s.d.ctrl[a] += Math.max(-0.028, Math.min(0.028, d)); } // at most 80 degrees a second
  }
  end(q) { q.over = true; q.done({ score: q.good / (TRY_SECONDS / 0.02), stood: q.stood || 0 }); }
  async live(t, p = null) { // one try you can watch; { score 0..1, stood seconds }
    this.start(p, { rescue: false, habits: false });
    const d = this.ctx.deferred();
    this.plan = { ...t, good: 0, done: d.done };
    return d.promise;
  }

  pad(title = 'Tip the tray', text = 'Drag the dot. Let go and the tray goes level.') { // the reader's hand on the tray
    const el = this.ctx.card('side', `<div class="eyebrow">${title}</div><p style="margin-top:6px">${text}</p><div class="pad"><i></i><b></b></div><div class="readout"><div class="k">Tray</div><div class="v a">level</div><div class="k">Fell</div><div class="v f">0 times</div></div>`);
    const box = el.querySelector('.pad'), dot = box.querySelector('b'), a = el.querySelector('.a'), f = el.querySelector('.f');
    let held = false, was = false;
    const pad = { el, falls: 0, most: 0, stood: 0, max: 26 };
    const move = (e) => {
      const r = box.getBoundingClientRect();
      let x = ((e.clientX - r.left) / r.width) * 2 - 1, y = ((e.clientY - r.top) / r.height) * 2 - 1;
      const n = Math.hypot(x, y);
      if (n > 1) { x /= n; y /= n; }
      this.pull(x, y, pad.max);
      dot.style.transform = `translate(${x * 62}px, ${y * 62}px)`;
    };
    box.addEventListener('pointerdown', (e) => { held = true; pad.used = true; box.setPointerCapture(e.pointerId); move(e); });
    box.addEventListener('pointermove', (e) => held && move(e));
    const up = () => { if (!held) return; held = false; this.tilt = [0, 0]; dot.style.transform = ''; };
    box.addEventListener('pointerup', up);
    box.addEventListener('pointercancel', up);
    this.ctx.every((dt) => {
      const s = this.sim, deg = Math.acos(Math.min(1, Math.cos(s.d.ctrl[s.tray]) * Math.cos(s.d.ctrl[s.tray + 1]))) / DEG;
      a.textContent = deg < 0.5 ? 'level' : `${deg.toFixed(0)}° over`;
      if (s.fallen && !was) { pad.falls++; if (held) up(); }
      was = s.fallen;
      if (!was) { pad.most = Math.max(pad.most, deg); if (deg > 12) pad.stood += dt; }
      f.textContent = `${pad.falls} ${pad.falls === 1 ? 'time' : 'times'}`;
    });
    return pad;
  }
  pull(x, y, max) { // x right, y down on the pad -> tilt the side you point at, as seen from the camera
    const { camera } = this.ctx.stage, v = camera.getWorldDirection(new THREE.Vector3()), w = this.ctx.stage.world, o = w.worldToLocal(new THREE.Vector3()), d = w.worldToLocal(v.clone()).sub(o).setZ(0).normalize();
    const right = [d.y, -d.x], gx = right[0] * x - d.x * y, gy = right[1] * x - d.y * y; // the edge that goes down
    this.tilt = [-gy * max * DEG, gx * max * DEG];
  }

  // ------------------------------------------------------------------ trial and error
  open() { this.gym ||= new Gym(this.xml); return this.gym; }
  async exam(p, onEach = () => {}) { // 40 tips it has never seen; same 40 every time
    const g = this.open(), list = examTips();
    let pass = 0, n = 0;
    await Promise.all(list.map((tip) => g.try({ p: Array.from(p), tip }).then((r) => { n++; pass += r.score > PASS; onEach(pass, n); })));
    this.ctx.check();
    return pass;
  }
  herd(on) { // sixteen ducks on sixteen trays, for watching the tries
    const { view } = this.ctx;
    if (!on) { this.flock?.dispose(); this.flock = null; this.trays?.removeFromParent(); this.ring?.removeFromParent(); view.group.visible = this.set.visible = true; return this.home(0.01); }
    view.group.visible = this.set.visible = false;
    const f = (this.flock = new Flock(view, HERD)), g = this.ctx.group();
    f.group.position.z = TRAY_UP;
    g.add(f.group);
    this.trays = new THREE.InstancedMesh(new THREE.BoxGeometry(TRAY_HALF * 2, TRAY_HALF * 2, 0.01).translate(0, 0, -0.005), this.wood, HERD);
    this.trays.receiveShadow = true;
    this.trays.frustumCulled = false;
    this.ring = new THREE.Mesh(new THREE.RingGeometry(0.255, 0.27, 64), new THREE.MeshBasicMaterial({ color: '#0d9488', side: THREE.DoubleSide }));
    this.ring.position.z = 0.003;
    this.ring.visible = false;
    g.add(this.trays, this.ring);
    this.ctx.stage.follow(null);
    return this.ctx.stage.shot({ target: [0, 0, 0.16], dist: 4.9, az: 32, el: 27, dur: 0.01 });
  }
  spot(i) { return [((i % 4) - 1.5) * GAP, (Math.floor(i / 4) - 1.5) * GAP]; }
  showFilm(films, k) { // moment k (in pictures) of sixteen recorded tries
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1);
    films.forEach((r, i) => {
      const names = r.bodies, B = names.length, n = r.film.length / (B * 7), f = Math.min(n - 1, Math.max(0, k)), a = Math.floor(f), b = Math.min(n - 1, a + 1), u = f - a, o = this.spot(i);
      const at = (link) => { const j = names.indexOf(link), p = (a * B + j) * 7, q = (b * B + j) * 7, s = r.film; const out = []; for (let e = 0; e < 7; e++) out.push(s[p + e] + (s[q + e] - s[p + e]) * u); const l = Math.hypot(out[3], out[4], out[5], out[6]) || 1; for (let e = 3; e < 7; e++) out[e] /= l; return out; };
      this.flock.place(i, at, o);
      const t = at('tray');
      this.trays.setMatrixAt(i, M.compose(new THREE.Vector3(t[0] + o[0], t[1] + o[1], t[2] + TRAY_UP), Q.set(t[4], t[5], t[6], t[3]), one));
    });
    this.trays.instanceMatrix.needsUpdate = true;
  }
  board(rounds) { // the scoreboard beside the herd
    const el = this.ctx.card('side', `<div class="eyebrow">Trial and error, on your computer</div><div class="row" style="align-items:baseline;gap:10px;margin:6px 0 2px"><span class="big-num n">0</span><span>tries so far</span></div>
      <p class="r" style="margin-bottom:6px">Round 1 of ${rounds}</p><svg viewBox="0 0 280 96" style="width:100%"></svg><small>How long they stay up, on average, round by round. The top line is the whole ${TRY_SECONDS} seconds.</small>
      <div class="eyebrow" style="margin-top:14px">Its ten numbers</div><div class="knobs"></div>`), $ = (s) => el.querySelector(s), svg = $('svg');
    $('.knobs').innerHTML = KNOBS.map(([a, b]) => `<span>${a}<small> · ${b}</small></span><div><i></i></div>`).join('');
    const marks = [];
    return {
      el,
      set: (L, mean) => {
        if (mean !== undefined) marks.push(mean);
        $('.n').textContent = L.tries.toLocaleString('en-US');
        $('.r').textContent = `Round ${Math.min(rounds, L.round + 1)} of ${rounds}`;
        const w = 280 / rounds;
        svg.innerHTML = `<line x1="0" x2="280" y1="6" y2="6" stroke="#d4d4d8" stroke-dasharray="3 4"/><line x1="0" x2="280" y1="90" y2="90" stroke="#d4d4d8"/>${marks.map((m, i) => `<rect x="${i * w + 2}" y="${90 - 84 * m}" width="${w - 4}" height="${84 * m}" rx="3" fill="${i === marks.length - 1 ? '#0d9488' : '#18181b'}"/>`).join('')}`;
        el.querySelectorAll('.knobs i').forEach((b, i) => { const v = Math.max(-1, Math.min(1, L.p[i] / 3)); b.style.left = `${50 + Math.min(0, v) * 50}%`; b.style.width = `${Math.abs(v) * 50}%`; });
      },
    };
  }
  // The whole thing: `rounds` rounds of 48 tries. Shows the first try of each nudge while the next round is worked out.
  async train({ rounds = 12, seed = 1, onRound = () => {} } = {}) {
    const { ctx } = this, g = this.open(), L = new Learner(seed), board = this.board(rounds);
    board.set(L);
    const turn = async () => {
      const jobs = L.ask(), res = await g.all(jobs.map((j, n) => ({ p: j.p, tip: j.tip, watch: n % L.tips === 0 })));
      ctx.check();
      const scores = res.map((r) => r.score), films = res.filter((r) => r.film), each = films.map((_, i) => (scores[3 * i] + scores[3 * i + 1] + scores[3 * i + 2]) / 3);
      L.tell(scores);
      return { films, mean: scores.reduce((a, b) => a + b) / scores.length, best: each.indexOf(Math.max(...each)), snap: { tries: L.tries, round: L.round, p: Float64Array.from(L.p) } };
    };
    let next = turn();
    for (let r = 0; r < rounds; r++) {
      const now = await next;
      if (r + 1 < rounds) { next = turn(); next.catch(() => {}); }
      if (!this.skip) {
        if (!this.flock) this.herd(true);
        this.ring.visible = false;
        let k = 0;
        const off = ctx.every((dt) => { k += dt / 0.04; if (this.flock) this.showFilm(now.films, k); });
        await ctx.until(() => k > 55 || this.skip);
        off();
        if (this.flock) { const [x, y] = this.spot(now.best); this.ring.position.set(x, y, 0.003); this.ring.visible = true; }
        ctx.sfx('tick', 0.7);
      }
      board.set(now.snap, now.mean);
      onRound(now.snap, now.mean);
      if (!this.skip) await ctx.wait(0.55);
    }
    this.p = Array.from(L.p);
    this.tries = L.tries;
    this.start(); // back on its feet for the results
    this.herd(false);
    board.el.remove();
    return this.p;
  }
}
