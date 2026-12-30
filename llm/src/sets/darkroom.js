// A photographer's darkroom at night, under red lamps. Pictures come up out of nothing here.
// The room is imagined, modelled and lit in Blender (tools/stage/darkroom.py). Everything that changes is drawn live:
// the sheet or the dots in the big tray, the prints on the line, the projector screen and the old TV.
//
//   put({ sheet, map, line, screen, k, tv, white, lost })
//     sheet    a picture in the big tray: 128 × 128 numbers from -1 to 1, or a function that gives them
//     map      the tray as a map instead. Every place in it is a picture with two dots:
//                spiral   show the 120 real pictures ('parts' colours the three kinds)
//                cloud    dots on their way home (makeCloud in mind9.js)
//                field    { s, cls, net, both } arrows that say which way is less noise
//                path     a drunk walk, [[x, y], …], drawn up to s.k. aim: 'step' or 'home' adds the arrow back
//                tiles    little two-dot pictures all over it, each one on its own place
//                raw      real distances. Otherwise the map breathes with the noise, so the cloud always fits
//     line     up to eight prints: { px, cap } or { src, cap } for a photograph
//     screen   a drawing (g, w, h, s) for the projector screen. s.k runs 0 to 1 (or further)
//     tv       'static', a picture, or nothing
//     white    the white light is on

import * as THREE from 'three';
import { home, levels, loadAlbum, N, rng, SPIRAL } from '../mind9.js';
import { add, ease, lerp, tex, V } from '../kit.js';
import { MONO, SANS } from './ink.js';
import { dark, loadRoom, mirrorRoom, roomMaterial } from './stage.js';

let got;
const load = () => (got ||= import('./darkroom/data.js').then((d) => loadRoom({ bin: d.darkroom, colour: d.darkroomC, lights: [d.darkroomL0, d.darkroomL1] })));
const S10 = 10, SLOTS = 8, MOST = 460, UNIT = 0.285;
export const KIND = ['#c9a2ff', '#ffd23f', '#4cc9ff'];
const TINT = KIND.map((c) => new THREE.Color(c)), PLAIN = new THREE.Color('#5eead4'), BONE = new THREE.Color('#ffe9cf');
// Numbers from -1 to 1 onto a small canvas, once per picture.
const small = document.createElement('canvas'); small.width = small.height = N;
const sg = small.getContext('2d'), buf = sg.createImageData(N, N);
export function paint(g, px, x, y, w, h = w) {
  const d = buf.data;
  for (let i = 0; i < N * N; i++) { const v = Math.max(0, Math.min(255, (px[i] + 1) * 127.5)); d[4 * i] = v; d[4 * i + 1] = v * 0.985; d[4 * i + 2] = v * 0.955; d[4 * i + 3] = 255; }
  sg.putImageData(buf, 0, 0);
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  g.drawImage(small, x, y, w, h);
}
const shots = new Map();
const photo = (src, then) => { let im = shots.get(src); if (!im) { im = new Image(); im.src = src; shots.set(src, im); } if (im.complete && im.naturalWidth) return im; im.addEventListener('load', then, { once: true }); return null; };

export function darkroomSet(scene, { changed, R }) {
  dark(scene);
  scene.background = new THREE.Color(0x030202);
  const G = new THREE.Group(), S = { busy: false, k: 1, map: null, sheet: null, line: [], tv: null, white: false };
  scene.add(G);
  let room, skin, tall = null, t = 0, T = [-0.62, -0.49, 0.92, 0.98, 0.66], L = [-1.34, 0.36, -0.62, 2.02];
  const C = (x, y, z) => V(x * S10, z * S10, -y * S10), up = () => tall ?? innerWidth / innerHeight < 0.95;
  const key = new THREE.PointLight(0xff5a3c, 0, 0, 2), glow = new THREE.PointLight(0xd8fff6, 0, 0, 2), face = new THREE.DirectionalLight(0xffffff, 0);
  G.add(key, glow, face, face.target);

  // ---------------------------------------------------------------- the big tray
  const TW = 1600, TH = 1078, U = (TW / 0.98) * UNIT, X = (x) => TW / 2 + x * U, Y = (y) => TH / 2 - y * U;
  const water = tex(TW, TH, () => {});
  const breathe = (s) => (S.map?.raw ? 1 : 1 / Math.sqrt(1 + (s / 0.55) ** 2));
  const spot = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  const tip = (g, x0, y0, x1, y1, c, w) => {
    const a = Math.atan2(y1 - y0, x1 - x0), q = w * 3.4;
    g.strokeStyle = g.fillStyle = c; g.lineWidth = w; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1 - q * 0.7 * Math.cos(a), y1 - q * 0.7 * Math.sin(a)); g.stroke();
    g.beginPath(); g.moveTo(x1, y1); g.lineTo(x1 - q * Math.cos(a - 0.45), y1 - q * Math.sin(a - 0.45)); g.lineTo(x1 - q * Math.cos(a + 0.45), y1 - q * Math.sin(a + 0.45)); g.fill();
  };
  const now = () => { const m = S.map, c = m?.cloud; return c ? lerp(c.sWas ?? c.s, c.s, c.f ?? 1) : (typeof m?.field?.s === 'function' ? m.field.s() : m?.field?.s) ?? 0; };
  function arrows(g, { net, cls = -1, both = false, home: perfect }, s) {
    const b = breathe(s);
    const one = (k, c, w, len) => {
      for (let j = 0; j < 13; j++) for (let i = 0; i < 20; i++) {
        const px = (i + 0.5) * (TW / 20), py = (j + 0.5) * (TH / 13), x = (px - TW / 2) / U / b, y = (TH / 2 - py) / U / b;
        let ex, ey;
        if (perfect) { const [a, d] = home(x, y, s); ex = (x - a) / s; ey = (y - d) / s; } else [ex, ey] = net().run(x, y, s, k);
        const r = Math.hypot(ex, ey) || 1, q = len * Math.min(1, 0.35 + r * 0.5);
        tip(g, px, py, px - (ex / r) * q, py + (ey / r) * q, c, w);
      }
    };
    if (both) one(-1, 'rgba(255,196,140,.55)', 3.4, 50);
    one(both ? both : cls, both ? KIND[both] : 'rgba(255,233,207,.62)', 4, 50);
  }
  function pool() {
    water.redraw((g) => {
      const m = S.map;
      g.fillStyle = '#0a0505'; g.fillRect(0, 0, TW, TH);
      if (S.sheet) {
        const px = typeof S.sheet === 'function' ? S.sheet() : S.sheet, q = TH * 0.92, x = (TW - q) / 2, y = TH * 0.04;
        g.fillStyle = '#efe7d6'; g.fillRect(x - 26, y - 20, q + 52, q + 40);
        if (px) paint(g, px, x, y, q);
        return;
      }
      if (!m) return;
      const s = now(), b = breathe(s);
      if (m.field) arrows(g, m.field, Math.max(s, 0.03));
      if (m.spiral) SPIRAL.forEach(([x, y, c]) => spot(g, X(x * b), Y(y * b), 8, m.spiral === 'parts' ? KIND[c] : 'rgba(255,233,207,.9)'));
      if (m.tiles) for (let j = 0; j < 7; j++) for (let i = 0; i < 9; i++) { const px = ((i + 0.5) * TW) / 9, py = ((j + 0.5) * TH) / 7, u = (v) => { const q = Math.round(Math.max(0, Math.min(1, v / 2 + 0.5)) * 255); return `rgb(${q},${q},${q})`; }; g.fillStyle = u((px - TW / 2) / U / 1.5); g.fillRect(px - 52, py - 30, 52, 60); g.fillStyle = u((TH / 2 - py) / U); g.fillRect(px, py - 30, 52, 60); g.strokeStyle = 'rgba(94,234,212,.45)'; g.lineWidth = 3; g.strokeRect(px - 52, py - 30, 104, 60); }
      if (m.box) { // one picture of two dots, next to its place on the map
        const [x, y] = m.box, u = (v) => { const q = Math.round(Math.max(0, Math.min(1, v / 2 + 0.5)) * 255); return `rgb(${q},${q},${q})`; };
        g.strokeStyle = 'rgba(94,234,212,.85)'; g.lineWidth = 4; g.beginPath(); g.moveTo(X(x), Y(y)); g.lineTo(1290, 190); g.stroke();
        [x, y].forEach((v, i) => { g.fillStyle = u(v); g.fillRect(1290 + i * 120, 110, 120, 120); }); g.strokeStyle = '#5eead4'; g.lineWidth = 6; g.strokeRect(1290, 110, 240, 120);
        spot(g, X(x), Y(y), 20, '#5eead4');
      }
      if (m.path) {
        const n = Math.max(1, Math.round(S.k * (m.path.length - 1))), P = m.path.slice(0, n + 1), e = P[n], p = P[n - 1];
        g.strokeStyle = 'rgba(255,180,120,.9)'; g.lineWidth = 5; g.lineJoin = 'round'; g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)))); g.stroke();
        spot(g, X(P[0][0]), Y(P[0][1]), 17, '#5eead4'); spot(g, X(e[0]), Y(e[1]), 17, '#ff7b72');
        if (m.aim === 'step') tip(g, X(e[0]), Y(e[1]), X(e[0] + (p[0] - e[0]) * 2.4), Y(e[1] + (p[1] - e[1]) * 2.4), '#ffb547', 11);
        if (m.aim === 'home') tip(g, X(e[0]), Y(e[1]), X(lerp(e[0], P[0][0], 0.94)), Y(lerp(e[1], P[0][1], 0.94)), '#5eead4', 11);
      }
      if (m.many) for (const [P, c] of m.many) { const n = Math.max(1, Math.round(S.k * (P.length - 1))); g.strokeStyle = c || 'rgba(255,180,120,.5)'; g.lineWidth = 4; g.beginPath(); for (let i = 0; i <= n; i++) i ? g.lineTo(X(P[i][0]), Y(P[i][1])) : g.moveTo(X(P[i][0]), Y(P[i][1])); g.stroke(); }
      const c = m.cloud;
      if (c && m.tails !== false) {
        const Z = levels(c.steps), T_ = c.trail, from = c.k - T_.length + 1;
        for (let i = 0; i < c.n; i += c.n > 40 ? 3 : 1) {
          g.strokeStyle = KIND[c.of(i)] || '#5eead4'; g.lineWidth = c.n > 40 ? 2.5 : 5;
          for (let q = 1; q < T_.length; q++) { const a = 1 / Math.sqrt(1 + (Z[from + q - 1] / 0.55) ** 2), d = 1 / Math.sqrt(1 + (Z[from + q] / 0.55) ** 2); g.globalAlpha = (0.42 * q) / T_.length; g.beginPath(); g.moveTo(X(T_[q - 1][2 * i] * a), Y(T_[q - 1][2 * i + 1] * a)); g.lineTo(X(T_[q][2 * i] * d), Y(T_[q][2 * i + 1] * d)); g.stroke(); }
        }
        g.globalAlpha = 1;
      }
      if (m.names) [['people', -0.02, 0.16, 0], ['dogs', -0.03, -0.66, 1], ['cats', 0.93, 0.62, 2]].forEach(([n, x, y, k]) => { g.font = `700 54px ${SANS}`; g.fillStyle = KIND[k]; g.textAlign = 'center'; g.lineWidth = 12; g.strokeStyle = '#0a0505'; g.strokeText(n, X(x), Y(y)); g.fillText(n, X(x), Y(y)); });
      if (m.clock) { const q = m.clock === true ? s : m.clock(); g.font = `600 46px ${MONO}`; g.fillStyle = 'rgba(255,233,207,.85)'; g.textAlign = 'left'; g.fillText(`noise ${q < 0.1 ? q.toFixed(2) : q.toFixed(1)}`, 40, 66); }
    });
  }
  const dots = new THREE.InstancedMesh(new THREE.SphereGeometry(0.075, 14, 10), new THREE.MeshBasicMaterial({ toneMapped: false }), MOST);
  dots.frustumCulled = false; dots.count = 0;
  const M4 = new THREE.Matrix4();
  function float() {
    const c = S.map?.cloud;
    dots.count = c ? c.n : 0;
    if (!c) return;
    const f = c.f ?? 1, was = c.trail.at(-2) || c.X, a = breathe(c.sWas ?? c.s), b = breathe(c.s), big = c.n < 40 ? 1.9 : 1;
    for (let i = 0; i < c.n; i++) {
      const x = lerp(was[2 * i] * a, c.X[2 * i] * b, f), y = lerp(was[2 * i + 1] * a, c.X[2 * i + 1] * b, f), out = Math.abs(x) * UNIT > T[3] / 2 - 0.02 || Math.abs(y) * UNIT > T[4] / 2 - 0.02;
      const p = C(T[0] + x * UNIT, T[1] + y * UNIT, T[2] + 0.004 + 0.0015 * Math.sin(t * 2.2 + i));
      M4.makeScale(out ? 0 : big, out ? 0 : big, out ? 0 : big).setPosition(p);
      dots.setMatrixAt(i, M4); dots.setColorAt(i, TINT[c.of(i)] || PLAIN);
    }
    dots.instanceMatrix.needsUpdate = true; if (dots.instanceColor) dots.instanceColor.needsUpdate = true;
  }

  // ---------------------------------------------------------------- the line with prints
  const prints = [], hung = new THREE.Group(), peg = new THREE.MeshStandardMaterial({ color: 0xb98a55, roughness: 0.7 });
  function draw1(p) {
    p.map.redraw((g, w, h) => {
      g.fillStyle = '#efe7d6'; g.fillRect(0, 0, w, h);
      const o = p.o, q = w - 32;
      if (!o) return;
      if (o.px) { const px = typeof o.px === 'function' ? o.px() : o.px; if (px) paint(g, px, 16, 16, q); }
      else if (o.src) { const im = photo(o.src, () => draw1(p)); g.fillStyle = '#6b6258'; g.fillRect(16, 16, q, q); if (im) { const z = Math.min(im.naturalWidth, im.naturalHeight), [ax, ay] = o.at || [0.5, 0.4]; g.filter = 'grayscale(1) contrast(1.08)'; g.drawImage(im, (im.naturalWidth - z) * ax, (im.naturalHeight - z) * ay, z, z, 16, 16, q, q); g.filter = 'none'; } }
      if (o.cap) { g.fillStyle = '#2a2320'; g.textAlign = 'center'; let f = 34; g.font = `600 ${f}px ${SANS}`; f = Math.min(f, (f * q) / g.measureText(o.cap).width); g.font = `600 ${f}px ${SANS}`; g.fillText(o.cap, w / 2, h - 22); }
    });
  }
  function hang() {
    const n = S.line.length;
    prints.forEach((p, i) => {
      p.o = S.line[i]; p.G.visible = !!p.o;
      if (!p.o) return;
      const span = up() ? 1.28 : L[1] - L[0], gap = Math.min(0.38, span / Math.max(1, n - 1)), x = (L[0] + L[1]) / 2 + (i - (n - 1) / 2) * gap;
      p.G.position.copy(C(x, L[2], L[3] - 0.012)); p.G.scale.setScalar(Math.min(1.4, gap / 0.262));
      draw1(p);
    });
  }

  // ---------------------------------------------------------------- the projector screen and the TV
  let draw_ = null, kGo = null, wasK = NaN, wasF = null, flow = null, artist = null;
  const screen = tex(1520, 940, () => {});
  function draw(force) {
    if (!force && S.k === wasK && draw_ === wasF) return;
    wasK = S.k; wasF = draw_;
    screen.redraw((g, w, h) => {
      const v = g.createLinearGradient(0, 0, 0, h);
      v.addColorStop(0, draw_ ? '#15100f' : '#171110'); v.addColorStop(1, draw_ ? '#0d0a09' : '#0f0b0a');
      g.fillStyle = v; g.fillRect(0, 0, w, h);
      draw_?.(g, w, h, { k: S.k, tall: up(), t });
    });
  }
  const tube = tex(320, 240, () => {}), Rn = rng(77);
  let tubeAt = 0;
  function tune() {
    tube.redraw((g, w, h) => {
      g.fillStyle = '#050607'; g.fillRect(0, 0, w, h);
      if (!S.tv) return;
      if (S.tv === 'static') { const d = g.createImageData(w, h); for (let i = 0; i < w * h; i++) { const v = Rn() * 235; d.data[4 * i] = v * 0.94; d.data[4 * i + 1] = v; d.data[4 * i + 2] = v * 1.04; d.data[4 * i + 3] = 255; } g.putImageData(d, 0, 0); } else { const px = typeof S.tv === 'function' ? S.tv() : S.tv; if (px) paint(g, px, (w - h) / 2, 0, h); }
      g.fillStyle = 'rgba(0,0,0,.16)'; for (let y = 0; y < h; y += 4) g.fillRect(0, y, w, 1.6);
      const v = g.createRadialGradient(w / 2, h / 2, h * 0.35, w / 2, h / 2, w * 0.62); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.6)'); g.fillStyle = v; g.fillRect(0, 0, w, h);
    });
  }

  const api = {
    G, full: true, near: 0.2, far: 170, s: S, tags: [], shots: {}, ready: null, pick: [],
    floor: () => 0,
    put({ sheet = null, map = null, line = [], screen: f = null, k = 1, tv = null, white = false } = {}) {
      Object.assign(S, { sheet, map, line, k, tv, white, busy: false });
      draw_ = f; kGo = flow = artist = null;
      hang(); pool(); float(); tune(); draw(true);
    },
    go(k, ms = 1600, lin = false) { kGo = { from: S.k, to: k, t: 0, ms, lin }; S.busy = true; },
    // Let a cloud walk home, one step every `ms`.
    flow(cloud, ms = 90) { S.map = { ...S.map, cloud }; cloud.f = 1; flow = { c: cloud, ms }; S.busy = true; },
    // Let a picture come up in the tray. Every now and then a print goes on the line.
    draw(a, { ms = 90, keep = 0, cap, beside } = {}) { S.map = null; S.sheet = () => a.view(); if (keep) S.line = []; hang(); artist = { a, ms, at: 0, keep, cap, beside }; S.busy = true; },
    hang(list) { S.line = list; hang(); },
    screen(f, k = S.k) { draw_ = f; S.k = k; kGo = null; draw(true); },
    redraw() { pool(); draw(true); },
    snap() {
      if (kGo) (S.k = kGo.to), (kGo = null);
      if (flow) flow.c.run(), (flow.c.f = 1), (flow.c.sWas = flow.c.s), (flow = null);
      if (artist) { while (!artist.a.done) one(); artist = null; hang(); }
      S.busy = false; pool(); float(); draw(true); place(0);
    },
    tick(dt, reduce) {
      t += reduce ? 0 : dt;
      let still = true;
      if (kGo) {
        kGo.t += dt * 1000;
        const q = Math.min(1, kGo.t / kGo.ms);
        S.k = lerp(kGo.from, kGo.to, kGo.lin ? q : ease(q));
        if (q >= 1) (S.k = kGo.to), (kGo = null); else still = false;
        draw(); if (S.map?.path || S.map?.many) pool();
      }
      if (flow) {
        const c = flow.c;
        c.f = (c.f ?? 1) + (dt * 1000) / flow.ms;
        let n = 0;
        while (c.f >= 1 && !c.done && n++ < 4) { c.sWas = c.s; c.step(); c.f -= 1; }
        if (c.done && c.f >= 1) (c.f = 1), (flow = null); else { c.f = Math.min(1, c.f); still = false; }
        pool();
      }
      if (artist) {
        artist.at += dt * 1000;
        let n = 0;
        while (artist.at >= artist.ms && !artist.a.done && n++ < 3) { artist.at -= artist.ms; one(); }
        artist.at = Math.min(artist.at, artist.ms * 2);
        if (artist.a.done) artist = null; else still = false;
        pool();
      }
      if (S.tv === 'static' && t - tubeAt > 0.055) (tubeAt = t), tune();
      float();
      if (S.busy && still) (S.busy = false), changed();
      place(dt);
    },
  };
  function one() {
    const { a, keep, cap, beside } = artist;
    a.step();
    if (beside) { S.line = [...beside, { px: a.view() }]; hang(); }
    if (keep) { const every = a.steps / keep, i = Math.floor(a.k / every + 1e-6); if (i > S.line.length && S.line.length < SLOTS) { S.line = [...S.line, { px: a.view().slice(), cap: cap ? cap(i, a.k) : `step ${a.k}` }]; hang(); } }
  }
  let lit = 0;
  function place(dt) {
    prints.forEach((p, i) => (p.G.rotation.x = 0.035 * Math.sin(t * 0.9 + i * 1.3)));
    lit = dt ? lerp(lit, +S.white, Math.min(1, dt * 3.5)) : +S.white;
    const pond = S.sheet ? 0.55 : S.map ? 0.32 : 0, hum = S.tv ? 0.8 + (S.tv === 'static' ? 0.2 * Math.sin(t * 31) * Math.sin(t * 17) : 0) : 0, red = 1 - 0.85 * lit;
    key.intensity = 190 * red; glow.intensity = 26 * pond + 70 * lit; face.intensity = 0.10 + 1.5 * lit;
    if (!skin) return;
    const g = skin.glow;
    g[0].setRGB(1, 0.115, 0.045).multiplyScalar(1.55 * red);
    g[1].setRGB(1, 0.80, 0.62).multiplyScalar(draw_ ? 0.42 : 0.10);
    g[2].setRGB(0.62, 0.80, 1).multiplyScalar(0.95 * hum);
    g[3].setRGB(0.95, 0.80, 0.68).multiplyScalar(pond);
    g[4].setRGB(0.95, 0.98, 1).multiplyScalar(0.95 * lit);
    g[5].setRGB(1, 0.13, 0.06).multiplyScalar(0.85 * red + 0.05);
  }
  const shot = (p, q, pq = q, ms = 2600, pp = p) => (a) => { tall = a < 0.95; return { t: C(...(up() ? pp : p)), p: C(...(up() ? pq : q)), ms }; };
  Object.assign(api.shots, {
    wide: shot([-0.05, -0.4, 1.22], [0.22, -4.95, 1.62], [-0.05, -5.2, 1.7], 2800, [-0.35, -0.6, 1.2]),
    tray: shot([-0.62, -0.58, 0.86], [-0.62, -1.50, 2.30], [-0.62, -1.75, 3.0], 2500, [-0.62, -0.50, 0.9]),
    side: shot([-0.62, -0.60, 0.88], [-0.10, -1.72, 1.86], [-0.45, -2.2, 2.8], 2500, [-0.62, -0.52, 0.9]),
    low: shot([-0.62, -0.45, 0.94], [-1.10, -1.62, 1.42], [-0.62, -2.4, 2.0], 2600),
    line: shot([-0.49, -0.6, 1.70], [-0.49, -2.62, 1.62], [-0.49, -4.9, 1.7], 2600, [-0.49, -0.6, 1.66]),
    walk: shot([-0.44, -0.6, 1.68], [0.42, -2.55, 1.56], [-0.49, -4.8, 1.7], 2800, [-0.49, -0.6, 1.66]),
    screen: shot([1.62, 0, 1.90], [1.62, -2.90, 1.89], [1.62, -5.0, 1.86], 2400, [1.62, 0, 1.68]),
    room: shot([1.56, 0, 1.85], [1.02, -3.1, 1.76], [1.62, -4.8, 1.76], 2600, [1.62, 0, 1.64]),
    tv: shot([1.36, -0.5, 0.80], [1.36, -1.72, 0.98], [1.36, -2.5, 1.05], 2500, [1.36, -0.5, 0.72]),
    set: shot([1.42, -0.4, 0.92], [0.62, -2.25, 1.22], [1.36, -3.3, 1.3], 2700, [1.36, -0.4, 0.85]),
    desk: shot([0.55, -0.4, 1.30], [1.15, -4.5, 1.72], [1.62, -4.4, 1.8], 2600, [1.62, -0.4, 1.4]),
    corner: shot([-1.3, -0.5, 1.15], [1.75, -4.1, 1.72], [0.4, -5.0, 1.8], 3000),
    shelf: shot([-1.95, -0.35, 1.34], [-0.95, -2.15, 1.55], [-1.7, -3.6, 1.6], 2700),
  });
  api.ready = Promise.all([load(), loadAlbum()]).then(([r]) => {
    room = r; T = room.tray; L = room.line;
    skin = roomMaterial(room);
    add(G, room.parts.still, skin, 0, 0, 0, false).scale.setScalar(S10);
    const quad = (corners, m, curve = 0) => {
      const [a, b, c] = corners.map((p) => C(...p)), n = curve ? 16 : 1, P = [], UV = [], I = [], out = b.clone().sub(a).cross(c.clone().sub(a)).normalize();
      for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const u = i / n, v = j / n, q = a.clone().lerp(b, u).add(c.clone().sub(a).multiplyScalar(v)).addScaledVector(out, curve * (1 - (2 * u - 1) ** 2) * (1 - (2 * v - 1) ** 2)); P.push(q.x, q.y, q.z); UV.push(u, v); if (i < n && j < n) { const k = j * (n + 1) + i; I.push(k, k + 1, k + n + 2, k, k + n + 2, k + n + 1); } }
      const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); q.setIndex(I); q.computeVertexNormals();
      return add(G, q, m, 0, 0, 0, false);
    };
    quad(room.screen, new THREE.MeshBasicMaterial({ map: screen, toneMapped: false }));
    quad(room.tv, new THREE.MeshPhysicalMaterial({ color: 0x050505, roughness: 0.12, metalness: 0, emissive: 0xffffff, emissiveMap: tube, emissiveIntensity: 0.95, clearcoat: 1, clearcoatRoughness: 0.05 }), 0.22);
    const [x, y, z, w, d] = T;
    quad([[x - w / 2 - 0.006, y - d / 2 - 0.006, z], [x + w / 2 + 0.006, y - d / 2 - 0.006, z], [x - w / 2 - 0.006, y + d / 2 + 0.006, z]], new THREE.MeshStandardMaterial({ color: 0x000000, roughness: 0.16, metalness: 0, emissive: 0xffffff, emissiveMap: water, emissiveIntensity: 0.92 }));
    G.add(dots, hung);
    for (let i = 0; i < SLOTS + 1; i++) {
      const p = { G: new THREE.Group(), map: tex(280, 330, () => {}), o: null };
      const sheet = new THREE.PlaneGeometry(2.4, 2.83, 10, 1); { const a = sheet.attributes.position; for (let q = 0; q < a.count; q++) a.setZ(q, 0.05 * Math.cos((a.getX(q) / 1.2) * 1.4)); sheet.computeVertexNormals(); }
      add(p.G, sheet, new THREE.MeshStandardMaterial({ map: p.map, emissive: 0xffffff, emissiveMap: p.map, emissiveIntensity: 0.44, roughness: 0.35, side: THREE.DoubleSide }), 0, -1.48, 0.04, false);
      for (const s of [-0.8, 0.8]) { add(p.G, new THREE.BoxGeometry(0.075, 0.42, 0.05), peg, s, -0.08, 0.10, false); add(p.G, new THREE.BoxGeometry(0.075, 0.42, 0.05), peg, s, -0.08, -0.02, false); }
      hung.add(p.G); prints.push(p);
    }
    key.position.copy(C(-0.5, -1.5, 2.3)); glow.position.copy(C(x, y - 0.1, z + 0.5));
    face.position.copy(C(0.3, -4, 2.6)); face.target.position.copy(C(0, -0.4, 1.2));
    hang(); pool(); float(); tune(); draw(true); place(0);
    mirrorRoom(R, scene, V(0, 15, 24), { blur: 0.05 });
    scene.environmentIntensity = 0.55;
    document.fonts?.ready.then(() => (hang(), pool(), draw(true)));
    api.snap();
    changed();
  });
  return api;
}
