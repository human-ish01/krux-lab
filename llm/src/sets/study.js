// A physicist's study at night, 2020. A blackboard, a desk meter, graph paper on a drafting table, and a
// workbench with a wire, a tray and a glass box. The room is imagined, modelled and lit in Blender
// (tools/stage/study.py). What the blackboard, the paper and the dial show is drawn live, and so are the
// needle, the envelope on the desk, and the beads, tiles and cubes on the bench.
//
//   put({ board, sheet, k, dial, name, env, beads, tiles, cubes })
//     board, sheet    drawing functions (g, w, h, s) for the blackboard and the graph paper. s.k runs 0 to 1
//     dial            the needle, in the dial's own units (0 to 5). name is the word printed on the dial
//     env             { open, label, card }: the sealed envelope, and what is written on it and in it
//     beads           how many beads on the wire. tiles and cubes: how many along one side

import * as THREE from 'three';
import { add, ease, lerp, tex, V } from '../kit.js';
import { MATH, MONO, SANS } from './ink.js';
import { dark, loadRoom, mirrorRoom, roomMaterial } from './stage.js';

let got;
const load = () => (got ||= import('./study/data.js').then((d) => loadRoom({ bin: d.study, colour: d.studyC, lights: [d.studyL0, d.studyL1] })));
const S10 = 10;
export const DIAL_MAX = 5;

export function studySet(scene, { changed, R }) {
  dark(scene);
  scene.background = new THREE.Color(0x020203);
  const G = new THREE.Group(), S = { busy: false, k: 1, dial: 0, name: 'SURPRISE', env: null, beads: 0, tiles: 0, cubes: 0 };
  scene.add(G);
  let room, skin, tall = null, t = 0;
  const lamp = new THREE.PointLight(0xffd9a0, 0, 0, 2), hang = new THREE.PointLight(0xffe2b4, 0, 0, 2), sky = new THREE.DirectionalLight(0x9fb4ff, 0);
  G.add(lamp, hang, sky, sky.target);
  const C = (x, y, z) => V(x * S10, z * S10, -y * S10), up = () => tall ?? innerWidth / innerHeight < 0.95;

  // ---------------------------------------------------------------- the blackboard and the graph paper
  let boardFn = null, sheetFn = null, kGo = null, wasK = -1, wasB = null, wasS = null;
  const board = tex(2048, 1051, () => {}), sheet = tex(1680, 1180, () => {});
  const slate = (g, w, h) => {
    g.fillStyle = '#1d2321'; g.fillRect(0, 0, w, h);
    let s = 11; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let k = 0; k < 26; k++) { // old wiping, never quite gone
      const x = r() * w, y = r() * h, q = 120 + r() * 340, o = g.createRadialGradient(x, y, 0, x, y, q);
      o.addColorStop(0, `rgba(210,220,210,${0.025 + r() * 0.035})`); o.addColorStop(1, 'rgba(210,220,210,0)');
      g.fillStyle = o; g.fillRect(x - q, y - q, q * 2, q * 2);
    }
  };
  const paper = (g, w, h) => {
    g.fillStyle = '#f3efe2'; g.fillRect(0, 0, w, h);
    const step = w / 84; // one line every centimetre, a darker one every five
    for (let i = 0; i <= 84; i++) { g.fillStyle = i % 5 ? 'rgba(46,140,120,.16)' : 'rgba(46,140,120,.34)'; g.fillRect(i * step - (i % 5 ? 0.6 : 1), 0, i % 5 ? 1.2 : 2, h); }
    for (let j = 0; j <= 59; j++) { g.fillStyle = j % 5 ? 'rgba(46,140,120,.16)' : 'rgba(46,140,120,.34)'; g.fillRect(0, h - j * step - (j % 5 ? 0.6 : 1), w, j % 5 ? 1.2 : 2); }
  };
  // Chalk: everything is drawn on its own layer first, then little bits of it are rubbed away.
  const layer = document.createElement('canvas'), lg = layer.getContext('2d');
  layer.width = 2048; layer.height = 1051;
  const grain = (() => {
    const c = document.createElement('canvas'), g = c.getContext('2d');
    c.width = c.height = 256;
    const d = g.createImageData(256, 256);
    let s = 9; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 256 * 256; i++) d.data[i * 4 + 3] = r() < 0.32 ? 90 + r() * 165 : r() < 0.1 ? 40 : 0;
    g.putImageData(d, 0, 0);
    return c;
  })();
  function chalked(g, w, h, st) {
    slate(g, w, h);
    if (!boardFn) return;
    lg.clearRect(0, 0, w, h);
    boardFn(lg, w, h, st);
    lg.globalCompositeOperation = 'destination-out';
    lg.fillStyle = lg.createPattern(grain, 'repeat');
    lg.fillRect(0, 0, w, h);
    lg.globalCompositeOperation = 'source-over';
    g.drawImage(layer, 0, 0);
  }
  function draw(force) {
    const k = S.k;
    if (force || boardFn !== wasB || k !== wasK) board.redraw((g, w, h) => chalked(g, w, h, { k, tall: up(), t }));
    if (force || sheetFn !== wasS || k !== wasK) sheet.redraw((g, w, h) => (paper(g, w, h), sheetFn?.(g, w, h, { k, tall: up(), t })));
    wasB = boardFn; wasS = sheetFn; wasK = k;
  }

  // ---------------------------------------------------------------- the meter
  const face = tex(960, 720, () => {});
  let needle = 0, swing = 0, drawn = null;
  const A0 = -0.86, A1 = 0.86, angle = (v) => lerp(A0, A1, Math.max(-0.03, Math.min(1.04, v / DIAL_MAX)));
  function dialDraw() {
    const id = needle.toFixed(4) + S.name;
    if (id === drawn) return;
    drawn = id;
    face.redraw((g, w, h) => {
      const bg = g.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#f1e9d4'); bg.addColorStop(1, '#e2d6b8');
      g.fillStyle = bg; g.fillRect(0, 0, w, h);
      const cx = w / 2, cy = h * 0.93, R = h * 0.74;
      g.strokeStyle = '#2a2420'; g.lineWidth = 4;
      g.beginPath(); g.arc(cx, cy, R, -Math.PI / 2 + A0, -Math.PI / 2 + A1); g.stroke();
      g.strokeStyle = '#a3261e'; g.lineWidth = 16; // where the bet on the truth was under one in a hundred
      g.beginPath(); g.arc(cx, cy, R - 12, -Math.PI / 2 + angle(Math.log(100)), -Math.PI / 2 + A1); g.stroke();
      g.fillStyle = '#2a2420'; g.textAlign = 'center'; g.textBaseline = 'middle';
      for (let v = 0; v <= DIAL_MAX * 10; v++) {
        const a = angle(v / 10) - Math.PI / 2, big = v % 10 === 0, mid = v % 5 === 0, L = big ? 44 : mid ? 30 : 18;
        g.lineWidth = big ? 5 : 2.5;
        g.beginPath(); g.moveTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); g.lineTo(cx + Math.cos(a) * (R - L), cy + Math.sin(a) * (R - L)); g.stroke();
        if (big) { g.font = `600 58px ${MONO}`; g.fillText(String(v / 10), cx + Math.cos(a) * (R - 92), cy + Math.sin(a) * (R - 92)); }
      }
      g.font = `600 46px ${SANS}`; g.fillStyle = '#4a4038'; g.fillText(S.name, cx, cy - R * 0.42);
      const a = angle(needle) - Math.PI / 2;
      g.save(); g.translate(cx, cy); g.rotate(a + Math.PI / 2);
      g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(4, -R + 10, 6, R); // its shadow on the card
      g.fillStyle = '#111'; g.beginPath(); g.moveTo(-5, 0); g.lineTo(-1.5, -R + 6); g.lineTo(1.5, -R + 6); g.lineTo(5, 0); g.fill();
      g.restore();
      g.fillStyle = '#1b1714'; g.beginPath(); g.arc(cx, cy, 26, 0, Math.PI * 2); g.fill();
      const gl = g.createLinearGradient(0, 0, w, h); // the glass in front of it
      gl.addColorStop(0, 'rgba(255,255,255,.16)'); gl.addColorStop(0.4, 'rgba(255,255,255,0)'); gl.addColorStop(1, 'rgba(255,255,255,.05)');
      g.fillStyle = gl; g.fillRect(0, 0, w, h);
    });
  }

  // ---------------------------------------------------------------- the envelope
  const ENV = [0.22, 0.11], env = new THREE.Group(), flap = new THREE.Group(), card = new THREE.Group();
  let open = 0, openTo = 0, envDrawn = '';
  const front = tex(880, 440, () => {}), flapT = tex(880, 300, () => {}), cardT = tex(800, 400, () => {});
  const manila = (g, w, h) => {
    g.fillStyle = '#d9c49a'; g.fillRect(0, 0, w, h);
    let s = 5; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let k = 0; k < 900; k++) (g.fillStyle = `rgba(${r() > 0.5 ? '90,70,40' : '255,250,235'},${0.05 + r() * 0.06})`), g.fillRect(r() * w, r() * h, 1 + r() * 14, 1);
  };
  function envDraw() {
    const e = S.env || {}, id = JSON.stringify([e.label, e.card]);
    if (id === envDrawn) return;
    envDrawn = id;
    front.redraw((g, w, h) => {
      manila(g, w, h);
      g.strokeStyle = 'rgba(80,60,30,.35)'; g.lineWidth = 3; // the folds of the side flaps
      g.beginPath(); g.moveTo(0, 0); g.lineTo(w * 0.42, h * 0.55); g.lineTo(0, h); g.moveTo(w, 0); g.lineTo(w * 0.58, h * 0.55); g.lineTo(w, h); g.stroke();
      g.fillStyle = '#1c2a4a'; g.textAlign = 'center';
      (e.label || []).forEach((l, i) => ((g.font = `${i ? 500 : 700} ${i ? 34 : 50}px ${i ? MONO : MATH}`), g.fillText(l, w / 2, h * 0.76 + i * 50)));
    });
    flapT.redraw((g, w, h) => {
      manila(g, w, h);
      g.strokeStyle = 'rgba(80,60,30,.45)'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 0); g.lineTo(w / 2, h); g.lineTo(w, 0); g.stroke();
    });
    cardT.redraw((g, w, h) => {
      g.fillStyle = '#fbf8f1'; g.fillRect(0, 0, w, h);
      g.strokeStyle = 'rgba(170,40,30,.5)'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 74); g.lineTo(w, 74); g.stroke();
      g.textAlign = 'center'; g.textBaseline = 'middle';
      (e.card || []).forEach(([text, size = 60, font = MONO, colour = '#1c2a4a'], i) => {
        g.fillStyle = colour; g.font = `600 ${size}px ${font}`; g.fillText(text, w / 2, [40, 175, 290, 355][i] ?? 355);
      });
    });
  }
  const tri = (w, d) => { // the flap: a triangle hinged on its long edge, at the far side
    const q = new THREE.BufferGeometry();
    q.setAttribute('position', new THREE.Float32BufferAttribute([-w / 2, 0, 0, w / 2, 0, 0, 0, 0, d], 3));
    q.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 1, 1, 0.5, 0], 2));
    q.computeVertexNormals();
    return q;
  };
  const paperM = (map) => new THREE.MeshStandardMaterial({ map, roughness: 0.9, side: THREE.DoubleSide });
  {
    const [w, d] = ENV.map((x) => x * S10);
    const body = add(env, new THREE.PlaneGeometry(w, d), paperM(front), 0, 0.012, 0, false);
    body.rotation.x = -Math.PI / 2;
    add(env, new THREE.BoxGeometry(w, 0.012, d), new THREE.MeshStandardMaterial({ color: 0xcdb68a, roughness: 0.95 }), 0, 0.005, 0, false);
    flap.position.set(0, 0.016, -d / 2);
    add(flap, tri(w, d * 0.62), paperM(flapT), 0, 0, 0, false);
    const seal = add(flap, new THREE.CylinderGeometry(0.15, 0.16, 0.035, 28), new THREE.MeshStandardMaterial({ color: 0x8e1a14, roughness: 0.35, metalness: 0.05 }), 0, 0.018, d * 0.55, false);
    seal.scale.set(1, 1, 0.94);
    env.add(flap);
    add(card, new THREE.PlaneGeometry(0.20 * S10, 0.10 * S10), new THREE.MeshStandardMaterial({ map: cardT, roughness: 0.8, side: THREE.DoubleSide }), 0, 0, 0, false);
    card.visible = false;
    env.add(card);
    env.visible = false;
    G.add(env);
  }
  function envPlace() {
    const d = ENV[1] * S10, o = open;
    flap.rotation.x = -Math.PI * 0.94 * ease(Math.min(1, o / 0.4));
    const out = ease(Math.max(0, Math.min(1, (o - 0.35) / 0.4))), lift = ease(Math.max(0, Math.min(1, (o - 0.7) / 0.3)));
    card.visible = o > 0.36;
    card.position.set(0, 0.008 + lift * 1.15, -d * 0.1 - out * d * 0.95 + lift * d * 0.35);
    card.rotation.set(-Math.PI / 2 + lift * (Math.PI / 2 - 0.32), 0, 0);
  }

  // ---------------------------------------------------------------- the bench: beads, tiles, cubes
  const MAX = { beads: 200, tiles: 20 * 20, cubes: 20 * 20 * 20 }, born = { beads: [], tiles: [], cubes: [] };
  const beadM = new THREE.MeshStandardMaterial({ color: 0xb02a22, roughness: 0.22, metalness: 0.05 });
  const tileM = new THREE.MeshStandardMaterial({ color: 0xf2ead8, roughness: 0.6 }), cubeM = new THREE.MeshStandardMaterial({ color: 0xfbfaf6, roughness: 0.85 });
  const beads = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 18, 12), beadM, MAX.beads);
  const tiles = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), tileM, MAX.tiles);
  const cubes = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), cubeM, MAX.cubes);
  [beads, tiles, cubes].forEach((m) => ((m.count = 0), (m.frustumCulled = false), G.add(m)));
  const glass = new THREE.Group();
  G.add(glass);
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), Sc = new THREE.Vector3();
  let benchT = 0, benchUntil = 0;
  function bench() {
    if (!room) return;
    const grow = (k, n) => Math.max(0, Math.min(1, (benchT - (born[k][n] ?? -9)) / 0.35));
    const [wa, wb] = room.wire.map((p) => C(...p));
    const nb = Math.min(MAX.beads, S.beads);
    beads.count = nb;
    for (let i = 0; i < nb; i++) {
      const g = grow('beads', i), r = Math.min(0.13, 4.6 / Math.max(nb, 1));
      P.lerpVectors(wa, wb, (i + 0.5) / nb).add(V(0, (1 - g) * 1.2, 0));
      beads.setMatrixAt(i, M4.compose(P, Q.identity(), Sc.setScalar(r * Math.max(0.001, g))));
    }
    beads.instanceMatrix.needsUpdate = true;
    const [tx, ty, tz, ts] = room.tray, nt = Math.min(20, S.tiles), side = (ts * S10) / Math.max(nt, 1);
    tiles.count = nt * nt;
    for (let i = 0; i < nt * nt; i++) {
      const a = i % nt, b = Math.floor(i / nt), g = grow('tiles', i);
      P.copy(C(tx - ts / 2, ty - ts / 2, tz)).add(V((a + 0.5) * side, 0.03 + (1 - g) * 1.5, -(b + 0.5) * side));
      tiles.setMatrixAt(i, M4.compose(P, Q.identity(), Sc.set(side * 0.9, 0.05, side * 0.9).multiplyScalar(Math.max(0.001, g))));
    }
    tiles.instanceMatrix.needsUpdate = true;
    const [bx, by, bz, bs] = room.box, nc = Math.min(20, S.cubes), cs = (bs * S10) / Math.max(nc, 1);
    cubes.count = nc * nc * nc;
    for (let i = 0; i < nc * nc * nc; i++) {
      const a = i % nc, b = Math.floor(i / nc) % nc, c = Math.floor(i / nc / nc), g = grow('cubes', i);
      P.copy(C(bx - bs / 2, by - bs / 2, bz + 0.012)).add(V((a + 0.5) * cs, (c + 0.5) * cs + (1 - g) * 2, -(b + 0.5) * cs));
      cubes.setMatrixAt(i, M4.compose(P, Q.identity(), Sc.setScalar(cs * 0.86 * Math.max(0.001, g))));
    }
    cubes.instanceMatrix.needsUpdate = true;
  }
  // New ones arrive one after another, over about a second and a half. The ones already there stay.
  function fill(k, n, had) {
    const all = k === 'beads' ? n : k === 'tiles' ? n * n : n * n * n, was = k === 'beads' ? had : k === 'tiles' ? had * had : had * had * had;
    born[k] = Array.from({ length: all }, (_, i) => (had === n ? -9 : benchT + (i / all) * 1.4));
    benchUntil = Math.max(benchUntil, benchT + 2);
    void was;
  }

  // ---------------------------------------------------------------- the window
  const view = tex(1100, 1300, (g, w, h) => {
    const v = g.createLinearGradient(0, 0, 0, h);
    v.addColorStop(0, '#02040b'); v.addColorStop(1, '#0d1426');
    g.fillStyle = v; g.fillRect(0, 0, w, h);
    let s = 3; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let k = 0; k < 220; k++) (g.fillStyle = `rgba(255,255,255,${0.1 + r() * 0.6})`), g.fillRect(r() * w, r() * h * 0.6, 1.5, 1.5);
    g.fillStyle = '#04060c'; g.beginPath(); g.moveTo(0, h); // trees, and a building across the yard with a few lit rooms
    for (let x = 0; x <= w; x += 10) g.lineTo(x, h * 0.70 - 60 * (Math.sin(x / 47) * 0.5 + Math.sin(x / 13) * 0.2 + 0.7));
    g.lineTo(w, h); g.fill();
    g.fillStyle = '#070a12'; g.fillRect(w * 0.18, h * 0.55, w * 0.5, h * 0.45);
    for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) if (r() > 0.7) (g.fillStyle = `rgba(255,${190 + r() * 40},120,${0.4 + r() * 0.4})`), g.fillRect(w * 0.2 + i * w * 0.053, h * 0.58 + j * h * 0.08, w * 0.03, h * 0.045);
  });

  const quad = (corners, map, color = 0xffffff, basic = true) => {
    const [a, b, c] = corners.map((p) => C(...p)), d = b.clone().add(c).sub(a), q = new THREE.BufferGeometry().setFromPoints([a, b, d, c]);
    q.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2));
    q.setIndex([0, 1, 2, 0, 2, 3]);
    q.computeVertexNormals();
    return add(G, q, basic ? new THREE.MeshBasicMaterial({ map, color, toneMapped: false, side: THREE.DoubleSide }) : new THREE.MeshStandardMaterial({ map, color, roughness: 0.92, side: THREE.DoubleSide }), 0, 0, 0, false);
  };

  const api = {
    G, full: true, near: 0.2, far: 160, s: S, tags: [], shots: {}, ready: null,
    floor: () => 0,
    put({ board: b = null, sheet: sh = null, k = 1, dial = 0, name = 'SURPRISE', env: e = null, beads: nb = 0, tiles: nt = 0, cubes: nc = 0 } = {}) {
      boardFn = b; sheetFn = sh; kGo = null;
      Object.assign(S, { k, name, busy: false });
      api.needle(dial, true);
      S.env = e; open = openTo = e?.open ? 1 : 0;
      env.visible = !!e; envDraw(); envPlace();
      for (const [key, n] of [['beads', nb], ['tiles', nt], ['cubes', nc]]) { born[key] = []; S[key] = n; fill(key, n, n); }
      draw(true);
      bench();
    },
    // Move the drawing on. The board and the paper both get s.k.
    go(k, ms = 1600, lin = false) { kGo = { from: S.k, to: k, t: 0, ms, lin }; S.busy = true; },
    needle(v, now = false) { S.dial = v; if (now) (needle = v), (swing = 0); },
    open(ms = 2600) { openTo = 1; S.busy = true; envMs = ms; },
    add(key, n) { const had = S[key]; S[key] = n; fill(key, n, had); bench(); },
    // Finish whatever is moving, at once.
    snap() {
      if (kGo) (S.k = kGo.to), (kGo = null);
      needle = S.dial; swing = 0; open = openTo; S.busy = false;
      benchT += 10; bench(); envPlace(); draw(); dialDraw();
    },
    redraw() { draw(true); },
    board(fn) { boardFn = fn; draw(); },
    sheet(fn) { sheetFn = fn; draw(); },
    tick(dt, reduce) {
      t += reduce ? 0 : dt; benchT += dt;
      if (kGo) {
        kGo.t += dt * 1000;
        const q = Math.min(1, kGo.t / kGo.ms);
        S.k = lerp(kGo.from, kGo.to, kGo.lin ? q : ease(q));
        if (q >= 1) (kGo = null), (S.busy = false), changed();
        draw();
      }
      // A real needle: pulled toward its value, it overshoots a little and settles.
      const f = (S.dial - needle) * 60 - swing * 9;
      swing += f * Math.min(dt, 0.05); needle += swing * Math.min(dt, 0.05);
      if (reduce) (needle = S.dial), (swing = 0);
      dialDraw();
      if (open !== openTo) {
        open = reduce ? openTo : Math.min(openTo, open + dt * 1000 / envMs);
        envPlace();
        if (open >= openTo) (S.busy = false), changed();
      }
      if (benchT < benchUntil) bench();
      place();
    },
  };
  let envMs = 2600;
  function place() {
    if (!skin) return;
    const g = skin.glow;
    g[0].setRGB(1, 0.78, 0.48).multiplyScalar(1.0 + 0.015 * Math.sin(t * 2.3));
    g[1].setRGB(1, 0.92, 0.78).multiplyScalar(0.95);
    g[2].setRGB(1, 0.84, 0.62).multiplyScalar(0.9);
    g[3].setRGB(0.92, 0.96, 1).multiplyScalar(0.85);
    g[4].setRGB(0.45, 0.55, 0.95).multiplyScalar(0.7);
  }
  const shot = (p, q, pq = q, ms = 2600, pp = p) => (a) => { tall = a < 0.95; return { t: C(...(up() ? pp : p)), p: C(...(up() ? pq : q)), ms }; };
  Object.assign(api.shots, {
    wide: shot([-0.1, -1.4, 1.05], [0.25, -4.9, 1.65], [0.1, -5.05, 1.9], 2600, [-0.3, -1.6, 1.0]),
    desk: shot([-0.66, -1.98, 0.86], [-0.62, -2.78, 1.22], [-0.66, -3.35, 1.45]),
    meter: shot([-0.52, -1.90, 0.92], [-0.52, -2.42, 1.06], [-0.52, -2.72, 1.12]),
    env: shot([-0.82, -2.05, 0.80], [-0.80, -2.52, 1.10], [-0.82, -2.78, 1.22]),
    card: shot([-0.82, -1.99, 0.88], [-0.82, -2.40, 0.98], [-0.82, -2.58, 1.0]),
    sheet: shot([1.25, -1.74, 0.91], [1.25, -2.58, 1.98], [1.25, -3.05, 2.55], 2600, [1.25, -1.72, 0.97]),
    board: shot([-0.95, -0.2, 1.62], [-0.85, -3.6, 1.58], [-0.95, -5.0, 1.62]),
    chalk: shot([-0.95, -0.2, 1.66], [-0.92, -2.6, 1.62], [-0.95, -4.6, 1.64]),
    bench: shot([-1.30, -3.66, 0.92], [-1.30, -4.72, 1.42], [-1.30, -5.0, 1.95]),
    tray: shot([-1.58, -3.80, 0.88], [-1.52, -4.36, 1.30], [-1.58, -4.62, 1.55]),
    box: shot([-0.98, -3.80, 1.0], [-0.92, -4.60, 1.36], [-0.98, -4.9, 1.6]),
  });
  api.ready = load().then((r) => {
    room = r;
    skin = roomMaterial(room);
    add(G, room.parts.still, skin, 0, 0, 0, false).scale.setScalar(S10);
    quad(room.board, board, 0xd9dcd6);
    quad(room.sheet, sheet, 0xf2ebdc);
    quad(room.dial, face, 0xc9c0aa);
    const [ex, ey, ez] = room.envelope;
    env.position.copy(C(ex, ey, ez));
    env.rotation.y = 0.14;
    const [wx, wy, wz, ww] = room.window;
    const pane = add(G, new THREE.PlaneGeometry(ww * S10 * 2.2, ww * S10 * 2.6), new THREE.MeshBasicMaterial({ map: view, toneMapped: false }), wx * S10 + 12, wz * S10, -wy * S10, false);
    pane.rotation.y = -Math.PI / 2;
    // The glass box on the bench: five panes, no lid.
    const [bx, by, bz, bs] = room.box, gm = new THREE.MeshStandardMaterial({ color: 0xdff2ee, roughness: 0.04, transparent: true, opacity: 0.13, side: THREE.DoubleSide, depthWrite: false });
    const gb = new THREE.BoxGeometry(bs * S10, bs * S10, bs * S10), sides = gb.clone();
    sides.groups = sides.groups.filter((g, i) => i !== 2); // no top
    const shell = add(glass, sides, [gm, gm, gm, gm, gm, gm], ...C(bx, by, bz + 0.012 + bs / 2).toArray(), false);
    shell.renderOrder = 2;
    const edge = new THREE.LineSegments(new THREE.EdgesGeometry(gb), new THREE.LineBasicMaterial({ color: 0xcfe7e2, transparent: true, opacity: 0.5 }));
    edge.position.copy(shell.position);
    glass.add(edge);
    lamp.position.copy(C(-1.25, -1.80, 1.08)); lamp.intensity = 260;
    hang.position.copy(C(-1.30, -3.70, 1.55)); hang.intensity = 420;
    sky.position.copy(C(4, -2.3, 2)); sky.target.position.copy(C(0, -2.3, 0.8)); sky.intensity = 0.25;
    place();
    mirrorRoom(R, scene, V(-3, 12, 26), { blur: 0.05 });
    scene.environmentIntensity = 0.55;
    draw(true); envDraw(); bench();
    document.fonts?.ready.then(() => ((envDrawn = ''), (drawn = null), envDraw(), draw(true)));
    changed();
  });
  return api;
}
