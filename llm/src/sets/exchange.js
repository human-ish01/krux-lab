// An old telephone exchange at night. Words are callers. The bottom row asks, the top row answers, and a cord between
// two of them is one word looking at another: the brighter and thicker, the more it takes from it.
// The room is imagined, modelled and lit in Blender (tools/stage/exchange.py). Everything that changes is drawn live:
// the names, the jacks, the cords, the call board, the hands of the clock and the cards that pile up.
//
//   put({ words, m, who, hot, screen, k, cards, ring, free })
//     words    the names on the board, up to ten of them
//     m        m[i][j]: how much word i takes from word j, 0 to 1. Or a function that gives it, for a machine that is learning
//     who      only show the cords of this asker (-1: everybody's)
//     hot      names that glow
//     screen   a drawing (g, w, h, s) for the call board. s.k runs 0 to 1 (or further)
//     cards    how many cards lie on the cabinet, and then on the floor
//     ring     the asker whose lamp blinks
//     free     the reader may plug `who` into any word: onJack(j) tells which

import * as THREE from 'three';
import { add, ease, lerp, tex, V } from '../kit.js';
import { SANS, MATH } from './ink.js';
import { dark, loadRoom, mirrorRoom, roomMaterial } from './stage.js';

let got;
const load = () => (got ||= import('./exchange/data.js').then((d) => loadRoom({ bin: d.exchange, colour: d.exchangeC, lights: [d.exchangeL0, d.exchangeL1] })));
const S10 = 10, MOST = 620, UP = 1.665, DOWN = 1.345;
const AMBER = new THREE.Color(1, 0.40, 0.07), DULL = new THREE.Color(0.30, 0.075, 0.05);

export function exchangeSet(scene, { changed, R, sfx }) {
  dark(scene);
  scene.background = new THREE.Color(0x020303);
  const G = new THREE.Group(), S = { busy: false, k: 1, words: [], m: null, who: -1, hot: [], cards: 0, ring: -1, free: false };
  scene.add(G);
  let room, skin, tall = null, t = 0;
  const C = (x, y, z) => V(x * S10, z * S10, -y * S10), up = () => tall ?? innerWidth / innerHeight < 0.95;
  const key = new THREE.PointLight(0xffe2b4, 0, 0, 2), side = new THREE.PointLight(0xffd9a0, 0, 0, 2), face = new THREE.DirectionalLight(0xdfe8ff, 0);
  G.add(key, side, face, face.target);

  // ---------------------------------------------------------------- the board: names, jacks, cords
  let F = [-0.98, -0.402, 1.08, 1.94, 2.53];
  const names = tex(2048, 696, (g, w, h) => { g.fillStyle = '#0a0a0b'; g.fillRect(0, 0, w, h); });
  const pitch = () => (F[4] - 0.05) / Math.max(S.words.length, 6), colX = (i) => F[0] + (i - (S.words.length - 1) / 2) * pitch();
  function label() {
    names.redraw((g, w, h) => {
      g.fillStyle = '#0b0b0c'; g.fillRect(0, 0, w, h);
      const n = S.words.length, px = (x) => ((x - F[0]) / F[4] + 0.5) * w, py = (z) => (1 - (z - F[2]) / (F[3] - F[2])) * h, cw = (pitch() / F[4]) * w;
      g.textAlign = 'center'; g.textBaseline = 'middle';
      for (const [z, row] of [[1.845, 1], [1.17, 0]]) for (let i = 0; i < n; i++) {
        const x = px(colX(i)), on = row ? S.hot.includes(i) : S.who === i || S.ring === i, wide = cw * 0.92, y = py(z);
        g.fillStyle = on ? '#ffd58a' : '#d9cfb4'; g.shadowColor = '#ffb547'; g.shadowBlur = on ? 38 : 0;
        g.beginPath(); g.roundRect(x - wide / 2, y - 44, wide, 88, 8); g.fill(); g.shadowBlur = 0;
        g.strokeStyle = '#8a6a2c'; g.lineWidth = 5; g.stroke();
        let q = 64; g.font = `600 ${q}px ${MATH}`; q = Math.min(q, (q * (wide - 22)) / g.measureText(S.words[i]).width);
        g.fillStyle = '#1b1409'; g.font = `600 ${q}px ${MATH}`; g.fillText(S.words[i], x, y + 3);
      }
      if (n) { g.font = `600 30px ${SANS}`; g.fillStyle = 'rgba(233,227,210,.5)'; g.textAlign = 'left'; g.fillText('ANSWERS', 22, py(1.752)); g.fillText('ASKS', 22, py(1.255)); }
    });
  }
  const jacks = new THREE.Group(), brass = new THREE.MeshStandardMaterial({ color: 0xc79a4c, roughness: 0.25, metalness: 1 }), hole = new THREE.MeshBasicMaterial({ color: 0x000000 }), clear = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });
  const bulbs = [], ringG = new THREE.TorusGeometry(0.19, 0.055, 14, 36), holeG = new THREE.CircleGeometry(0.17, 28), bulbG = new THREE.SphereGeometry(0.075, 16, 12);
  function sockets() {
    jacks.clear(); bulbs.length = 0;
    S.words.forEach((_, i) => [DOWN, UP].forEach((z, row) => {
      const p = C(colX(i), F[1] - 0.004, z);
      add(jacks, ringG, brass, p.x, p.y, p.z + 0.03, false); add(jacks, holeG, hole, p.x, p.y, p.z + 0.02, false);
      const b = add(jacks, bulbG, new THREE.MeshStandardMaterial({ color: 0x5a4630, roughness: 0.3, emissive: 0xffa640, emissiveIntensity: 0 }), p.x, p.y + (row ? 0.43 : -0.43), p.z + 0.03, false);
      bulbs.push({ b, i, row });
      const hit = add(jacks, new THREE.PlaneGeometry(pitch() * 9.6, 3.6), clear, p.x, p.y + (row ? 0.9 : -0.9), p.z + 0.32, false);
      hit.userData = { kind: 'jack', i, row };
    }));
  }
  const cords = new THREE.Group();
  let ropes = [], sway = 0;
  const matrix = () => (typeof S.m === 'function' ? S.m() : S.m) || [];
  class Hang extends THREE.Curve { constructor(a, b, w) { super(); this.a = a; this.b = b; this.w = w; } getPoint(u, o = new THREE.Vector3()) { const e = Math.sin(Math.PI * u), d = Math.abs(this.b.x - this.a.x); return o.set(lerp(this.a.x, this.b.x, u) , lerp(this.a.y, this.b.y, u) - e * (0.12 + d * 0.035) * (1 - u * 0.5), this.a.z + 0.12 + Math.pow(e, 0.7) * (0.55 + d * 0.05 + this.w * 0.25)); } }
  function plug(fresh) {
    const M = matrix(), was = new Map(ropes.map((r) => [r.id, r]));
    for (const r of ropes) r.mesh.geometry.dispose();
    cords.clear(); ropes = [];
    M.forEach((row, i) => { if (S.who >= 0 && S.who !== i) return; row?.forEach((w, j) => {
      if (!(w > 0.012) || i >= S.words.length || j >= S.words.length) return;
      const a = C(colX(i), F[1], DOWN), b = C(colX(j), F[1], UP), id = i * 20 + j, thin = S.who < 0 ? 0.72 : 1;
      const m = new THREE.MeshStandardMaterial({ color: DULL.clone().lerp(AMBER, w), roughness: 0.62, emissive: AMBER, emissiveIntensity: 0.05 + w * 0.62 });
      const mesh = new THREE.Mesh(new THREE.TubeGeometry(new Hang(a, b, w), 40, (0.028 + 0.10 * Math.sqrt(w)) * thin, 10), m), old = was.get(id);
      cords.add(mesh);
      const grow = fresh ? 0 : old ? old.grow : 0;
      for (const [p, up] of [[a, 0], [b, 1]]) { const s = add(cords, new THREE.CylinderGeometry(0.085, 0.10, 0.34, 16), brass, p.x, p.y, p.z + 0.15, false); s.rotation.x = Math.PI / 2; s.visible = grow > 0.98 || !up; s.userData.up = up; mesh.userData['end' + up] = s; }
      ropes.push({ id, mesh, w, i, j, grow });
    }); });
    stretch();
  }
  function stretch() { for (const r of ropes) { const n = r.mesh.geometry.index.count; r.mesh.geometry.setDrawRange(0, Math.floor((n * ease(r.grow)) / 60) * 60); r.mesh.userData.end1.visible = r.grow > 0.97; } }

  // ---------------------------------------------------------------- the call board
  let draw_ = null, kGo = null, wasK = NaN, wasF = null;
  const screen = tex(1520, 940, (g, w, h) => { g.fillStyle = '#040506'; g.fillRect(0, 0, w, h); });
  function draw(force) {
    if (!force && S.k === wasK && draw_ === wasF) return;
    wasK = S.k; wasF = draw_;
    screen.redraw((g, w, h) => {
      const v = g.createLinearGradient(0, 0, 0, h);
      v.addColorStop(0, draw_ ? '#0d1110' : '#060706'); v.addColorStop(1, draw_ ? '#080b0a' : '#040504');
      g.fillStyle = v; g.fillRect(0, 0, w, h);
      draw_?.(g, w, h, { k: S.k, tall: up(), t });
    });
  }

  // ---------------------------------------------------------------- the cards: first on the cabinet, then on the floor
  const pile = new THREE.InstancedMesh(new THREE.BoxGeometry(1.02, 0.075, 0.70), new THREE.MeshStandardMaterial({ color: 0xd9cba6, roughness: 0.9 }), MOST);
  pile.castShadow = pile.receiveShadow = false; pile.frustumCulled = false; pile.count = 0;
  let shown = 0, cardGo = null;
  function stack([cx, cw, cz]) {
    const M = new THREE.Matrix4(), q = new THREE.Quaternion(), one = V(1, 1, 1), Y = V(0, 1, 0), tint = new THREE.Color(), r = (i) => (Math.sin(i * 127.1) * 43758.5453) % 1;
    for (let i = 0; i < MOST; i++) {
      let x, y, z, on;
      if (i < 10) { on = i; [x, y, z] = [cx - 0.30, -0.27, cz]; }
      else if (i < 320) { const s = Math.floor((i - 10) / 31); on = (i - 10) % 31; x = cx - 0.70 + (s % 5) * 0.225 + (s % 5 > 1 ? 0.10 : 0); y = s < 5 ? -0.13 : -0.38; z = cz; if (s % 5 === 2 && s >= 5) x += 0.0; }
      else { const s = Math.floor((i - 320) / 38); on = (i - 320) % 38; x = cx - 0.86 + (s % 5) * 0.37 + r(s) * 0.05; y = -0.76 - Math.floor(s / 5) * 0.28 - r(s + 9) * 0.05; z = 0; }
      q.setFromAxisAngle(Y, r(i) * 0.16 + (i < 320 ? 0 : r(Math.floor((i - 320) / 38)) * 0.5));
      M.compose(C(x + r(i + 3) * 0.004, y + r(i + 5) * 0.004, z + 0.005 + on * 0.0078), q, one);
      pile.setMatrixAt(i, M); pile.setColorAt(i, tint.setHSL(0.11, 0.30, 0.56 + r(i + 7) * 0.10));
    }
    pile.instanceMatrix.needsUpdate = true;
  }

  const hands = new THREE.Group(), api = {
    G, full: true, near: 0.2, far: 170, s: S, tags: [], shots: {}, ready: null, pick: [jacks],
    floor: () => 0,
    put({ words = [], m = null, who = -1, hot = [], screen: f = null, k = 1, cards = 0, ring = -1, free = false } = {}) {
      api.onJack = null;
      const same = words.join() === S.words.join();
      Object.assign(S, { words, m, who, hot, k, ring, free, cards, busy: false });
      draw_ = f; kGo = cardGo = null; shown = cards;
      if (!same && room) sockets();
      if (room) label(), plug(false), ropes.forEach((r) => (r.grow = 1)), stretch();
      draw(true);
    },
    // New cords. They grow out of the asker's jack.
    wire(m, { who = S.who, hot = S.hot, now = false } = {}) { Object.assign(S, { m, who, hot }); label(); plug(false); if (now) ropes.forEach((r) => (r.grow = 1)), stretch(); else if (ropes.some((r) => r.grow < 1)) S.busy = true; },
    // The same cords with new strengths, for a machine that is learning.
    tune() { plug(false); ropes.forEach((r) => (r.grow = 1)); stretch(); draw(true); },
    ringing(i) { S.ring = i; label(); },
    screen(f, k = S.k) { draw_ = f; S.k = k; kGo = null; draw(true); },
    go(k, ms = 1600, lin = false) { kGo = { from: S.k, to: k, t: 0, ms, lin }; S.busy = true; },
    pile(n, ms = 1600) { cardGo = { from: shown, to: n, t: 0, ms }; S.cards = n; S.busy = true; },
    redraw: () => draw(true),
    click(u) { if (u.kind === 'jack' && S.free) { sfx?.('detent', 1); api.onJack?.(u.i); changed(); } },
    snap() {
      if (kGo) (S.k = kGo.to), (kGo = null);
      if (cardGo) (shown = cardGo.to), (cardGo = null);
      S.busy = false; ropes.forEach((r) => (r.grow = 1)); stretch(); draw(); place();
    },
    tick(dt, reduce) {
      t += reduce ? 0 : dt;
      let still = true;
      if (kGo) {
        kGo.t += dt * 1000;
        const q = Math.min(1, kGo.t / kGo.ms);
        S.k = lerp(kGo.from, kGo.to, kGo.lin ? q : ease(q));
        if (q >= 1) (S.k = kGo.to), (kGo = null); else still = false;
        draw();
      }
      if (cardGo) {
        cardGo.t += dt * 1000;
        const q = Math.min(1, cardGo.t / cardGo.ms);
        shown = lerp(cardGo.from, cardGo.to, ease(q));
        if (q >= 1) (shown = cardGo.to), (cardGo = null); else still = false;
      }
      if (ropes.some((r) => r.grow < 1)) { ropes.forEach((r) => (r.grow = reduce ? 1 : Math.min(1, r.grow + dt * 1.7))); stretch(); if (ropes.some((r) => r.grow < 1)) still = false; }
      if (S.busy && still) (S.busy = false), changed();
      place();
    },
  };
  let glow = 0;
  function place() {
    pile.count = Math.max(0, Math.min(MOST, Math.round(shown)));
    const M = ropes;
    for (const { b, i, row } of bulbs) b.material.emissiveIntensity = row ? Math.min(2.4, M.reduce((s, r) => s + (r.j === i && r.grow > 0.9 ? r.w : 0), 0) * 2.4) : S.ring === i ? (Math.sin(t * 9) > 0 ? 2.6 : 0.1) : M.some((r) => r.i === i) ? 1.1 : 0;
    ropes.forEach((r) => (r.mesh.material.emissiveIntensity = 0.05 + r.w * (0.62 + 0.12 * Math.sin(t * 3 - r.j))));
    if (!skin) return;
    glow = lerp(glow, Math.min(1, ropes.reduce((s, r) => s + r.w * r.grow, 0) / 2.2) + (S.words.length ? 0.15 : 0), 0.12);
    const g = skin.glow;
    g[0].setRGB(1, 0.86, 0.62).multiplyScalar(1.05);
    g[1].setRGB(1, 0.80, 0.52).multiplyScalar(0.95);
    g[2].setRGB(0.42, 0.58, 0.95).multiplyScalar(0.85);
    g[3].setRGB(1, 0.62, 0.28).multiplyScalar(0.55 * glow);
    g[4].setRGB(0.66, 0.90, 0.82).multiplyScalar(draw_ ? 0.32 : 0.03);
    g[5].setRGB(0.62, 0.66, 0.62).multiplyScalar(0.30);
  }
  const shot = (p, q, pq = q, ms = 2600, pp = p) => (a) => { tall = a < 0.95; return { t: C(...(up() ? pp : p)), p: C(...(up() ? pq : q)), ms }; };
  Object.assign(api.shots, {
    wide: shot([0.06, -0.4, 1.36], [0.30, -5.0, 1.66], [0.0, -5.3, 1.75], 2800, [-0.1, -0.6, 1.40]),
    board: shot([-0.98, -0.4, 1.41], [-0.96, -2.86, 1.60], [-0.82, -5.35, 1.80], 2500, [-0.82, -0.4, 1.30]),
    cords: shot([-0.86, -0.4, 1.41], [-0.24, -2.86, 1.56], [-0.70, -5.35, 1.72], 2700, [-0.82, -0.4, 1.30]),
    close: shot([-0.62, -0.5, 1.36], [0.00, -1.82, 1.44], [-0.62, -3.0, 1.60], 2600, [-0.62, -0.4, 1.36]),
    screen: shot([1.42, 0, 1.80], [1.42, -2.74, 1.80], [1.42, -5.0, 1.80], 2400, [1.42, 0, 1.62]),
    room: shot([1.36, 0, 1.76], [0.86, -3.1, 1.74], [1.42, -4.8, 1.74], 2600, [1.42, 0, 1.60]),
    pair: shot([0.14, 0, 1.42], [0.22, -4.15, 1.62], [0.14, -5.3, 1.8], 2600),
    drawers: shot([1.36, -0.4, 0.86], [0.72, -2.95, 1.62], [1.42, -4.3, 1.75], 2600, [1.42, -0.4, 0.95]),
    shelf: shot([-0.72, -0.62, 0.92], [-0.30, -1.62, 1.42], [-0.65, -2.0, 1.60]),
    floor: shot([1.12, -0.55, 0.12], [0.45, -3.05, 1.95], [1.2, -4.3, 2.2], 2600, [1.42, -0.6, 0.3]),
    desk: shot([0.30, -0.4, 1.28], [0.95, -4.60, 1.78], [1.42, -4.4, 1.8], 2600, [1.42, -0.4, 1.4]),
    clock: shot([-0.98, 0, 2.60], [-0.90, -1.45, 2.32], [-0.98, -1.9, 2.3]),
    corner: shot([-0.7, -0.6, 1.15], [1.95, -4.2, 1.75], [1.0, -5.0, 1.8], 3000),
  });
  api.ready = load().then((r) => {
    room = r; F = room.face;
    skin = roomMaterial(room);
    add(G, room.parts.still, skin, 0, 0, 0, false).scale.setScalar(S10);
    const quad = (corners, m) => {
      const [a, b, c] = corners.map((p) => C(...p)), d = b.clone().add(c).sub(a), q = new THREE.BufferGeometry().setFromPoints([a, b, d, c]);
      q.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); q.setIndex([0, 1, 2, 0, 2, 3]); q.computeVertexNormals();
      return add(G, q, m, 0, 0, 0, false);
    };
    const [x, y, z0, z1, w] = F;
    quad([[x - w / 2, y, z0], [x + w / 2, y, z0], [x - w / 2, y, z1]], new THREE.MeshStandardMaterial({ map: names, roughness: 0.45, metalness: 0, emissive: 0xffffff, emissiveMap: names, emissiveIntensity: 0.42 }));
    quad(room.screen, new THREE.MeshBasicMaterial({ map: screen, toneMapped: false }));
    G.add(jacks, cords, pile, hands);
    stack(room.top);
    const black = new THREE.MeshBasicMaterial({ color: 0x0a0a0a }), c = C(...room.clock);
    hands.position.copy(c);
    for (const [long, wide, a] of [[0.95, 0.10, 3.79 / 12], [1.35, 0.065, 47.4 / 60]]) { const h = new THREE.Group(); add(h, new THREE.BoxGeometry(wide, long, 0.02), black, 0, long / 2 - 0.12, 0.05, false); h.rotation.z = -a * Math.PI * 2; hands.add(h); }
    key.position.copy(C(-0.9, -1.35, 2.35)); key.intensity = 330;
    side.position.copy(C(1.9, -0.55, 1.42)); side.intensity = 45;
    face.position.copy(C(0.4, -4, 2.4)); face.target.position.copy(C(0, -0.4, 1.2)); face.intensity = 0.25;
    sockets(); label(); plug(false);
    place();
    mirrorRoom(R, scene, V(0, 15, 24), { blur: 0.05 });
    scene.environmentIntensity = 0.6;
    draw(true);
    document.fonts?.ready.then(() => (label(), draw(true)));
    api.snap();
    changed();
  });
  return api;
}
