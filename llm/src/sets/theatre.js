// An old theatre after closing time, with a magician's table in the light. The room is modelled and
// lit in Blender (tools/stage/theatre.py). The paper, the scissors and the cards on the easel are live.
//
//   put({ on, card, light, ... })    what lies on the table, and which card stands on the easel
//     on: ''  'plain'  'star'  'half'  'map'  'three'  'prints'
//   fold(n) cut() open()             the star and the 64 holes
//   net(which, k), train(...)        whose knobs fold the map
//   shorter()                        say the card on the easel in fewer words
//   thread([e, n, b])                a red thread where that sheet would cross the table

import * as THREE from 'three';
import { learner } from '../border.js';
import { add, lerp, V } from '../kit.js';
import { CARDS } from './placards.js';
import { unpackNet } from './foldnet.js';
import { SMALL } from '../smallnet.js';
import { paperTex } from './ink.js';
import { halfSheet, mapSheet, plainSheet, printMap, starSheet } from './paper.js';
import { dark, loadRoom, mirrorRoom, NOISE, roomMaterial, spotShadows } from './stage.js';
import { loadTown } from './town.js';
import { halo } from './wild/look.js';

let got;
export const loadTheatre = () => (got ||= import('./theatre/data.js').then(async (d) => ({ nets: d.nets, room: await loadRoom({ bin: d.bin, colour: d.colour, lights: [d.l0] }), town: await loadTown() })));
const S10 = 10, small = matchMedia('(max-width: 760px), (pointer: coarse)').matches;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const LIGHT = { show: { spot: 1, foot: 0.75, house: 0.35 }, work: { spot: 1.05, foot: 0.32, house: 0.12 }, dim: { spot: 0.55, foot: 0.12, house: 0.08 }, house: { spot: 0.75, foot: 0.5, house: 1 }, out: { spot: 0, foot: 0, house: 0.05 } };

export function theatreSet(scene, { changed, R }) {
  dark(scene);
  const G = new THREE.Group(), S = { on: '', card: null, short: 0, light: 'show', busy: false, wash: 0, right: 0, steps: 0, rows: 0, pieces: 0, dealt: 0, knobs: [0.8, 0.3, 0], net: null };
  scene.add(G);
  scene.background = new THREE.Color(0x050304);
  let room, d, t = 0, T = 8.6, parts = {}, lit = { ...LIGHT.show }, star, plain, half, map, three = [], prints = [], card = null, old = null, brain = null, left = 0, snip = null, tween = [], tall = null, stale = 0;
  const spot = new THREE.SpotLight(0xfff0d8, 0, 0, 0.31, 0.5, 0), fill = new THREE.PointLight(0xff9a50, 0, 0, 0), key = new THREE.DirectionalLight(0xbfd0ff, 0), read = new THREE.SpotLight(0xffeed6, 0, 0, 0.17, 0.55, 0);
  spot.castShadow = true;
  spot.shadow.mapSize.set(small ? 2048 : 4096, small ? 2048 : 4096);
  spot.shadow.bias = -0.0004;
  spot.shadow.normalBias = 0.012;
  spot.shadow.radius = 4;
  spot.shadow.camera.near = 12;
  scene.add(spot, spot.target, fill, key, key.target, read, read.target);

  // Slide any number of an object to a new value, on the film's own clock.
  const slide = (o, k, to, ms = 700, then) => {
    tween = tween.filter((q) => !(q.o === o && q.k === k));
    tween.push({ o, k, a: o[k], b: to, t: 0, ms, then });
  };

  const api = {
    G, full: true, near: 0.5, far: 420, s: S, tags: [], pick: [], shots: {}, ready: null,
    floor: (x, z) => (Math.abs(x) < 9.4 && Math.abs(z) < 5.7 ? 9.1 : z > 23 ? -8.5 : 0.8),
    get now() { return map?.net; },
    put(o = {}) {
      const was = S.on;
      Object.assign(S, { on: '', card: null, short: 0, light: 'show', thread: null }, o);
      if (!room) return;
      tween = [];
      lay(was);
      changed();
    },
    // ---------- the plain sheet, the star and the 64 holes ----------
    fold(n, ms = 1100) {
      const p = S.on === 'half' ? half : star;
      if (p) slide(p.s, 'fold', n, ms);
    },
    cut(ms = 1300) {
      const p = S.on === 'plain' ? plain : star;
      if (!p) return;
      snip = { line: p.line, t: 0, ms, p };
    },
    poke() {
      if (half) (half.s.hole = 1), half.pose();
    },
    open(ms = 2600) {
      const p = S.on === 'half' ? half : star;
      if (p) slide(p.s, 'open', 1, ms);
    },
    get folded() { return (S.on === 'half' ? half : star)?.s.fold ?? 0; },
    // ---------- the map ----------
    // One tilted sheet: how much it leans east, how much north, how high it sits.
    // Nothing in it folds. The table does that, when the sheet is pushed down on it (look, lie: 1).
    tilt([e, n, b], o = {}) {
      S.knobs = [e, n, b];
      load({ shape: [2, 1, 1], W: [[e, n], [1]], B: [[b], [0]] }, { folds: false, ...o });
      changed();
    },
    // The network from tools/folds: 'deep' is four rows of 32, 'wide' is one row of 128.
    net(which, k = -1) {
      S.net = which;
      if (!d) return void (S.first = [which, k]);
      const n = d.nets[which].at(k);
      S.right = n.right;
      S.steps = n.step;
      load(n, { folds: true });
    },
    // Two rows of eight folds: the one the reader's own Python runs.
    small(on = true) {
      Object.assign(S, { net: 'small', right: on ? 0.882 : 0.372, steps: 4000 });
      load(SMALL, { folds: on });
    },
    get prints() { return prints.length || 3; },
    // Put the deep network's border up in the real town.
    show(town) { (d ? Promise.resolve() : api.ready).then(() => town.ready).then(() => town.show(d.nets.deep.at(-1))); },
    get moments() { return d ? d.nets.deep.length : 0; },
    folds(on) { map?.folds(on); },
    // Six folds side by side, or as many as you like, all running north.
    strips(n) {
      const W = Array.from({ length: n * 2 }, (_, k) => +(k % 2 === 0)), B = Array.from({ length: n }, (_, k) => 0.98 * (1 - (2 * (k + 1)) / (n + 1)));
      load({ shape: [2, n, 1], W: [W, Array(n).fill(0.2)], B: [B, [0]] }, { folds: true });
    },
    thread(at) {
      S.thread = at;
      string();
    },
    // How far the fold is from the thread: 0 is right on it.
    get off() {
      if (!S.thread) return 9;
      const n = ([e, u, b]) => { const l = Math.hypot(e, u) || 1; return [e / l, u / l, b / l]; }, a = n(S.knobs), c = n(S.thread);
      // Which side is up makes no difference to where the fold is.
      return Math.min(...[1, -1].map((s) => Math.max(Math.hypot(a[0] - s * c[0], a[1] - s * c[1]), Math.abs(a[2] - s * c[2]))));
    },
    look(o, ms = 900) { if (S.on === 'three') three.forEach((m) => { for (const k in o) slide(m.s, k, o[k], ms); }); else if (map) for (const k in o) k === 'lines' ? [0, 1, 2, 3].forEach((j) => slide(map.s.lines, j, o.lines[j], ms)) : slide(map.s, k, o[k], ms); },
    // Learn it here and now, with one small row.
    train(shape, n, o = {}) {
      S.row = shape[0];
      if (!d) return void (S.want = [shape, n, o]);
      brain = learner(d.town.mask, d.town.size, shape, { of: Math.max(300, n), lr: 0.03, ...o });
      S.row = shape[0];
      S.net = 'live';
      left = n;
      S.busy = n > 0;
      see();
    },
    // The very same knobs, on the big sheet.
    again(n) { load(n, { folds: true }); },
    stop() { left = 0; S.busy = false; brain = null; },
    deal(n) {
      S.dealt = n;
      prints.forEach((p, k) => (p.on = k < n));
    },
    shorter() {
      S.short += 1;
      paint();
      changed();
    },
    snap() {
      if (!room) return;
      tween.forEach((q) => ((q.o[q.k] = q.b), q.then?.()));
      tween = [];
      if (snip) finishCut();
      if (brain && left) brain.step(left), (left = 0), see();
      S.busy = false;
      Object.assign(lit, LIGHT[S.light]);
      prints.forEach((p) => (p.k = +p.on));
      if (card) card.k = 1;
      if (old) drop(old), (old = null);
      pose(0);
    },
    tick(dt, reduce) {
      t += reduce ? 0 : dt;
      if (!room) return;
      const q = innerWidth / innerHeight < 0.95;
      if (q !== tall) tall = q;
      for (const w of tween) {
        w.t += dt * 1000;
        const k = reduce ? 1 : clamp(w.t / w.ms), e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
        w.o[w.k] = lerp(w.a, w.b, e);
        if (k >= 1) (w.done = true), w.then?.();
      }
      tween = tween.filter((w) => !w.done);
      if (left > 0 && brain) {
        const n = Math.min(left, reduce ? left : Math.max(1, Math.min(12, Math.ceil(brain.done / 16))));
        brain.step(n);
        left -= n;
        see();
        if (!left) (S.busy = false), changed();
        else if (++stale % 8 === 0) changed();
      }
      pose(dt);
    },
  };

  function load(n, o) {
    S.shape = n.shape;
    if (!map) return void (S.later = [n, o]);
    map.load(n, o);
    if (three.length && S.on === 'three') deal3(n);
  }
  function see() {
    S.steps = brain.done;
    S.right = brain.right(70);
    const n = brain.net();
    load(n, { folds: true });
  }
  // One small sheet for each fold in the row. Turned over, stretched and added up, they make the big one.
  function deal3(n) {
    three.forEach((m, k) => {
      if (k >= n.shape[1]) return;
      m.load({ shape: [2, 1, 1], W: [[n.W[0][k * 2], n.W[0][k * 2 + 1]], [1]], B: [[n.B[0][k]], [0]] }, { folds: false });
    });
  }

  // ---------- what lies on the table ----------
  function lay(was) {
    plain.G.visible = S.on === 'plain';
    star.G.visible = S.on === 'star';
    half.G.visible = S.on === 'half';
    map.G.visible = S.on === 'map';
    three.forEach((m) => ((m.G.visible = S.on === 'three'), Object.assign(m.s, { up: 1, lie: 1, steep: 0.72, ...(S.on === 'three' && S.map) })));
    prints.forEach((p) => ((p.g.visible = S.on === 'prints'), (p.on = false), was !== 'prints' && (p.k = 0)));
    plain.set({ cut: 0 });
    star.set({ fold: S.fold || 0, cut: S.cutAt || 0, open: S.openAt || 0 });
    half.set({ fold: S.fold || 0, hole: S.hole || 0, open: S.openAt || 0 });
    Object.assign(map.s, { up: 0, wash: 0, lines: [0, 0, 0, 0], shards: 0, lie: 0, lift: 0.02, edge: 0, steep: 1, tall: 2.2, deep: 0.9, ...S.map });
    map.s.lines = [...map.s.lines];
    S.fold = S.cutAt = S.openAt = S.hole = 0;
    S.map = null;
    S.dealt = 0;
    snip = null;
    rest();
    brain = null;
    left = 0;
    S.busy = false;
    string();
    paint();
  }

  // The red thread, pulled straight across the map.
  let red = null;
  function string() {
    if (red) (G.remove(red), red.geometry.dispose(), (red = null));
    if (!S.thread || !map || S.on !== 'map') return;
    const [e, n, b] = S.thread, l = Math.hypot(e, n), at = [(-b * e) / (l * l), (-b * n) / (l * l)], d = [-n / l, e / l], h = map.half;
    let lo = -9, hi = 9;
    for (const k of [0, 1]) if (Math.abs(d[k]) > 1e-6) { const p = (-1 - at[k]) / d[k], q = (1 - at[k]) / d[k]; lo = Math.max(lo, Math.min(p, q)); hi = Math.min(hi, Math.max(p, q)); }
    red = add(G, new THREE.CylinderGeometry(0.030, 0.030, (hi - lo) * h, 10).rotateZ(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xd4231b, roughness: 0.6, emissive: 0x5a0805 }), (at[0] + (d[0] * (lo + hi)) / 2) * h, T + 0.07, -(at[1] + (d[1] * (lo + hi)) / 2) * h, true);
    red.rotation.y = Math.atan2(d[1], d[0]);
    spotShadows(red);
  }

  // ---------- the cards on the easel ----------
  function paint() {
    const id = S.card;
    if (card?.id === id) return void card?.map.redraw();
    if (card) (old && drop(old)), (old = card), (old.out = 0);
    card = null;
    if (!id) return;
    const [w, h, draw] = CARDS[id], map2 = paperTex(w, h, (g, W, H) => draw(g, W, H, S), '#f3ead4'), g = new THREE.Group(), [ex, ey, er] = room.easel;
    const board = add(g, new THREE.BoxGeometry(w * S10, h * S10, 0.09), new THREE.MeshStandardMaterial({ color: 0xb9ab8c, roughness: 0.9 }), 0, 0, -0.05, true), face = add(g, new THREE.PlaneGeometry(w * S10, h * S10), new THREE.MeshStandardMaterial({ map: map2, roughness: 0.9, envMapIntensity: 0.4 }), 0, 0, 0.003, false);
    g.userData = { at: V(ex * S10, (1.012 + h / 2) * S10, -ey * S10 + 0.72), turn: er };
    G.add(g);
    spotShadows(g);
    card = { id, g, map: map2, face, board, k: 0 };
    document.fonts?.ready.then(() => map2.redraw());
  }
  const drop = (c) => (G.remove(c.g), c.map.dispose(), c.face.geometry.dispose(), c.board.geometry.dispose());

  // ---------- the scissors ----------
  const hold = new THREE.Group(), A = new THREE.Group(), B = new THREE.Group();
  hold.add(A, B);
  G.add(hold);
  const jaw = (a) => ((A.rotation.y = a), (B.rotation.y = -a));
  function rest() {
    hold.position.set(4.9, T + 0.07, 2.6);
    hold.rotation.set(0, 2.5, 0);
    hold.visible = !['three', 'prints'].includes(S.on);
    jaw(0.10);
  }
  function finishCut() {
    const s = snip.p.s;
    snip.p.set({ cut: snip.p === star ? 2 : 1 });
    s.cut = snip.p === star ? 2 : 1;
    snip = null;
    rest();
  }
  // One run along the line, closing as it goes. The paper parts behind it.
  function cutting(dt) {
    snip.t += (dt * 1000) / snip.ms;
    const k = clamp(snip.t), [a, b] = snip.line, go = clamp(k / 0.62), e = go * go * (3 - 2 * go), dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz);
    const at = (e * (l + 1.4) - 1.5) / l;
    hold.position.set(a[0] + dx * at, T + 0.12, a[1] + dz * at);
    hold.rotation.set(0, Math.atan2(-dz, dx), 0);
    jaw(0.34 * (1 - e) + 0.02 + 0.10 * Math.abs(Math.sin(e * 9)) * (1 - e));
    snip.p.set({ cut: clamp((k - 0.55) / 0.45) * (snip.p === star ? 1.98 : 1) });
    if (k >= 1) finishCut(), changed();
  }

  function pose(dt) {
    const k = dt ? 1 - Math.exp(-dt * 2.6) : 1, want = LIGHT[S.light];
    for (const q in lit) lit[q] = lerp(lit[q], want[q], k);
    lamps();
    if (snip && dt) cutting(dt);
    if (S.on === 'star') star.pose();
    if (S.on === 'half') half.pose();
    if (S.on === 'map') map.pose();
    if (S.on === 'three') three.forEach((m) => m.pose());
    prints.forEach((p, j) => {
      p.k = dt ? lerp(p.k, +p.on, 1 - Math.exp(-dt * 5)) : +p.on;
      const e = p.k;
      p.g.position.set(lerp(13, p.at[0], e), T + 0.02 + 0.006 * j + Math.sin(Math.PI * e) * 1.3, lerp(-4, p.at[1], e));
      p.g.rotation.y = lerp(-1.4, p.r, e);
      p.g.visible = S.on === 'prints' && e > 0.01;
    });
    if (card) {
      card.k = dt ? Math.min(1, card.k + dt * 2.1) : 1;
      const e = 1 - (1 - card.k) ** 3, { at, turn } = card.g.userData;
      card.g.position.set(at.x + (1 - e) * 1.4, at.y + (1 - e) * 4.2, at.z + 0.1 + (1 - e) * 1.2);
      card.g.rotation.set(-0.085 - (1 - e) * 0.3, turn, (1 - e) * 0.16);
    }
    if (old) {
      old.out += dt * 1.7;
      const { at, turn } = old.g.userData, e = old.out;
      old.g.position.set(at.x - e * 2.4, at.y - e * e * 9, at.z + 0.5 + e * 2.2);
      old.g.rotation.set(-0.085 + e * 0.9, turn, e * 0.5);
      if (e > 1.25 || !dt) drop(old), (old = null);
    }
  }
  function lamps() {
    if (!parts.m) return;
    const f = 1 + 0.05 * Math.sin(t * 11) * Math.sin(t * 7.3) + 0.03 * Math.sin(t * 23), g = parts.m.glow;
    g[0].setRGB(1, 0.88, 0.70).multiplyScalar(lit.spot * 1.15);
    g[1].setRGB(1, 0.70, 0.42).multiplyScalar(lit.foot * 1.15);
    g[2].setRGB(1, 0.66, 0.38).multiplyScalar(lit.house * 3.4);
    spot.intensity = lit.spot * 4.4;
    read.intensity = (card ? card.k : 0) * (0.35 + lit.spot * 0.65) * 3.6;
    fill.intensity = lit.foot * 0.30 + 0.05;
    key.intensity = 0.10 + lit.house * 0.12;
    parts.bulbs.color.setRGB(4.2, 2.9, 1.5).multiplyScalar(0.1 + lit.foot);
    parts.sconce.color.setRGB(3.4, 2.2, 1.1).multiplyScalar(0.06 + lit.house);
    parts.flame.scale.set(S10 * (1 + 0.1 * Math.sin(t * 13)), S10 * (1.15 * f), S10);
    parts.flameGlow.material.opacity = 0.36 * f;
    parts.beam.material.uniforms.uA.value = lit.spot * 0.055;
    parts.beam.material.uniforms.uT.value = t;
    parts.foot.forEach((h) => (h.material.opacity = 0.20 * lit.foot));
  }

  // ---------- where the camera stands ----------
  const up = () => tall ?? innerWidth / innerHeight < 0.95;
  // Frame a box around a point, seen from a direction, whatever the shape of the window.
  const see3 = (at, w, h, dir, ms = 1900) => (a) => {
    const f = 2 * Math.tan((18 * Math.PI) / 180), d2 = Math.max(h / f / (up() ? 0.84 : 0.70), w / f / a / 0.94), n = V(...dir).normalize(), c = V(...at);
    if (up() && a < 0.56) c.y -= 0.04 * f * d2;
    return { t: c, p: c.clone().addScaledVector(n, d2), ms };
  };
  const both = (w, s) => (a) => (up() ? s : w)(a);
  Object.assign(api.shots, {
    wide: both(see3([0, 17, -6], 92, 50, [0.02, 0.02, 1], 3200), see3([0, 18, -6], 46, 66, [0.02, 0.05, 1], 3200)),
    stage: both(see3([0, 14.5, 0], 52, 26, [-0.10, 0.10, 1], 2600), see3([0, 13, 0], 25, 34, [-0.06, 0.16, 1], 2600)),
    table: both(see3([0, 9.2, 0], 20, 9, [0.10, 0.62, 1]), see3([0, 8.8, 0], 12.5, 14, [0.06, 0.85, 1])),
    sheet: both(see3([0, 8.6, 0.1], 11, 6.6, [0.05, 1.25, 1]), see3([0, 8.6, 0], 7.4, 8.4, [0.03, 1.9, 1])),
    top: both(see3([0, 8.6, 0.1], 11, 7.4, [0.02, 3.2, 1]), see3([0, 8.6, 0], 7.4, 8.4, [0.02, 4, 1])),
    packet: both(see3([0.5, 8.6, 1.3], 7.4, 4.2, [0.14, 0.9, 1]), see3([1.2, 8.6, 1], 5.6, 5.4, [0.1, 1.2, 1])),
    square: both(see3([-0.3, 8.6, -0.3], 4.6, 2.6, [0.14, 0.9, 1]), see3([-0.3, 8.6, -0.3], 2.8, 3.2, [0.1, 1.2, 1])),
    stack: both(see3([0.2, 9.0, 0], 4.6, 2.4, [0.3, 0.30, 1]), see3([0, 9.0, 0], 2.6, 2.9, [0.25, 0.36, 1])),
    low: both(see3([0, 9.3, 0.4], 12, 5.6, [-0.22, 0.42, 1], 2600), see3([0, 9.0, 0.2], 8.2, 8, [-0.16, 0.62, 1], 2600)),
    map: both(see3([0, 8.7, 0.1], 13, 8.2, [0.05, 1.55, 1]), see3([0, 8.6, 0], 8.4, 9, [0.03, 2.4, 1])),
    side: both(see3([0, 9.6, 0], 13, 6.2, [0.42, 0.34, 1], 2400), see3([0, 9.3, 0], 8.8, 8.4, [0.36, 0.5, 1], 2400)),
    crumbs: both(see3([-0.55, 8.7, -0.7], 3.6, 2.0, [0.18, 0.95, 1], 3400), see3([-0.55, 8.7, -0.7], 2.2, 2.6, [0.12, 1.3, 1], 3400)),
    three: both(see3([0, 8.9, 0.2], 17.5, 6, [0.04, 0.95, 1]), see3([0, 8.8, 0], 16.8, 9, [0.03, 1.7, 1])),
    prints: both(see3([0, 8.7, 0.2], 17.6, 6.6, [0.02, 1.6, 1]), see3([0, 8.7, 0], 9, 9.6, [0.02, 2.4, 1])),
    house: both(see3([2, 9.5, 20], 40, 20, [-0.42, 0.24, -1], 3400), see3([1, 9, 18], 17, 26, [-0.24, 0.24, -1], 3400)),
    easel: (a) => {
      const [ex, ey, er] = room?.easel || [1.62, 0.55, -0.3], w = card ? CARDS[card.id][0] * S10 : 13, h = card ? CARDS[card.id][1] * S10 : 7.4;
      return see3([ex * S10, 10.12 + h / 2, -ey * S10 + 0.7], w * 1.10, h * (up() ? 1.15 : 1.30), [Math.sin(er) + 0.05, 0.05, Math.cos(er)])(a);
    },
  });

  api.ready = loadTheatre().then(({ nets, room: r2, town }) => {
    room = r2;
    d = { nets: { deep: unpackNet(nets.deep), wide: unpackNet(nets.wide) }, big: nets.big, town };
    parts.m = roomMaterial(room, {
      shine: 1,
      head: 'uniform vec3 uHole;',
      uniforms: { uHole: { value: new THREE.Vector3() } },
      // Felt has a nap, velvet catches the light at its edges.
      skin: `if (tag == 1.) { vec2 q = vWR.xz; float px = fwidth(q.x) + fwidth(q.y), n = sN(vec3(q * 46., 1.)) * clamp(1.3 - px * 24., 0., 1.); diffuseColor.rgb *= .80 + .42 * n + .12 * sN(vec3(q * 3., 4.)); }
        if (tag == 2.) { float e = pow(1. - abs(dot(normalize(vNR), normalize(cameraPosition - vWR))), 2.5); diffuseColor.rgb = diffuseColor.rgb * (.86 + .3 * sN(vWR * vec3(9., 2., 9.))) + vec3(.16, .012, .016) * e; }`,
    });
    const shell = add(G, room.parts.still, parts.m, 0, 0, 0, false);
    shell.scale.setScalar(S10);
    shell.receiveShadow = true;
    // The table top blocks the live light too, so nothing on it throws a shadow on the floor.
    const block = add(G, new THREE.BoxGeometry(18.2, 0.3, 10.8), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), 0, T - 0.4, 0, true);
    block.receiveShadow = false;
    spotShadows(block);
    const bright = (c) => new THREE.MeshBasicMaterial({ color: c });
    for (const k of ['bulbs', 'sconce']) add(G, room.parts[k], (parts[k] = bright(0xffffff)), 0, 0, 0, false).scale.setScalar(S10);
    const [fx, fy, fz] = room.flame;
    parts.flame = add(G, room.parts.flame, bright(new THREE.Color(5, 3.1, 1.2)), fx * S10, fz * S10, -fy * S10, false);
    parts.flameGlow = halo(0xffb060, 5, 0.36);
    parts.flameGlow.position.set(fx * S10, fz * S10 + 0.2, -fy * S10);
    G.add(parts.flameGlow);
    parts.foot = Array.from({ length: 13 }, (_, k) => { const h = halo(0xffa858, 4.4, 0.2); h.position.set((-4.2 + k * 0.7) * S10, 1.1, 21.2); G.add(h); return h; });
    fill.position.set(0, 3, 24);
    const [sx, sy, sz] = room.spot;
    spot.position.set(sx * S10, sz * S10, -sy * S10);
    T = room.table[2] * S10 + 0.004;
    spot.target.position.set(0.4, T, 0);
    key.position.set(-20, 40, 30);
    const [ex, ey, er] = room.easel;
    read.target.position.set(ex * S10, 13.8, -ey * S10);
    read.position.set(ex * S10 + Math.sin(er) * 46 + 6, 44, -ey * S10 + Math.cos(er) * 46);
    // Dust in the beam.
    const len = spot.position.distanceTo(spot.target.position), cone = new THREE.CylinderGeometry(0.5, Math.tan(0.27) * len, len, 48, 1, true).translate(0, -len / 2, 0);
    parts.beam = new THREE.Mesh(cone, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uA: { value: 0 }, uT: { value: 0 } },
      vertexShader: '#include <common>\n#include <logdepthbuf_pars_vertex>\nvarying vec3 vP, vN, vV; varying float vY; void main() { vec4 w = modelMatrix * vec4(position, 1.); vP = w.xyz; vN = normalize(mat3(modelMatrix) * normal); vV = normalize(cameraPosition - w.xyz); vY = uv.y; gl_Position = projectionMatrix * viewMatrix * w;\n#include <logdepthbuf_vertex>\n}',
      fragmentShader: `#include <common>\n#include <logdepthbuf_pars_fragment>\nvarying vec3 vP, vN, vV; varying float vY; uniform float uA, uT; ${NOISE} void main() {\n#include <logdepthbuf_fragment>\nfloat e = pow(abs(dot(vN, vV)), 2.2), n = .55 + .9 * sF(vP * .10 + vec3(uT * .05, -uT * .03, 0.)); gl_FragColor = vec4(vec3(1., .86, .66) * e * n * uA * smoothstep(0., .16, vY) * (.35 + .65 * vY), 1.);\n#include <colorspace_fragment>\n}`,
    }));
    parts.beam.position.copy(spot.position);
    parts.beam.quaternion.setFromUnitVectors(V(0, -1, 0), spot.target.position.clone().sub(spot.position).normalize());
    parts.beam.renderOrder = 5;
    G.add(parts.beam);
    // The paper.
    star = starSheet();
    plain = plainSheet();
    half = halfSheet();
    map = mapSheet(R, { res: small ? 640 : 1024 });
    const print = printMap({ ...town, town: town.town });
    map.print(print);
    for (const p of [star, plain, half, map]) (p.G.position.y = T), G.add(p.G);
    [-6, 0, 6].forEach((x) => {
      const m = mapSheet(R, { side: 4.5, res: small ? 256 : 512, grid: 120 });
      m.print(print);
      m.set({ up: 1, lie: 1, lift: 0.02 });
      m.G.position.set(x * 0.93, T, 0.35);
      three.push(m);
      G.add(m.G);
    });
    // The big rows are too big to fold here. These are photographs of what they learned.
    d.big.forEach((b, k) => {
      const w = 4.0, img = new Image(), c = document.createElement('canvas');
      c.width = 700;
      c.height = 830;
      const tx = new THREE.CanvasTexture(c);
      tx.colorSpace = THREE.SRGBColorSpace;
      tx.anisotropy = 8;
      const draw = () => {
        const g = c.getContext('2d');
        g.filter = 'none';
        g.globalCompositeOperation = 'source-over';
        g.fillStyle = '#f7f2e8';
        g.fillRect(0, 0, 700, 830);
        g.drawImage(print.image, 2048 * 0.04, 2048 * 0.04, 2048 * 0.92, 2048 * 0.92, 34, 34, 632, 632);
        if (img.complete && img.naturalWidth) {
          const q = document.createElement('canvas');
          q.width = q.height = img.naturalWidth;
          const h = q.getContext('2d');
          h.drawImage(img, 0, 0);
          const px = h.getImageData(0, 0, q.width, q.width);
          for (let j = 0; j < px.data.length; j += 4) { const on = px.data[j] > 127; px.data.set(on ? [255, 140, 40, 150] : [120, 190, 235, 70], j); }
          h.putImageData(px, 0, 0);
          g.globalCompositeOperation = 'multiply';
          g.drawImage(q, 34, 34, 632, 632);
          g.globalCompositeOperation = 'source-over';
        }
        g.fillStyle = '#1f1b18';
        g.font = '700 74px "Geist Mono", ui-monospace, monospace';
        g.fillText(b.n.toLocaleString('en-US'), 36, 762);
        g.font = '600 62px Geist, system-ui, sans-serif';
        g.textAlign = 'right';
        g.fillStyle = '#b3211b';
        g.fillText(Math.floor(b.right * 100) + '%', 664, 760);
        g.textAlign = 'left';
        tx.needsUpdate = true;
      };
      img.onload = draw;
      img.src = b.src;
      document.fonts?.ready.then(draw);
      const g = new THREE.Group(), m = add(g, new THREE.PlaneGeometry(w, w * 830 / 700).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.55, side: THREE.DoubleSide }), 0, 0, 0, true);
      m.receiveShadow = true;
      spotShadows(g);
      G.add(g);
      prints.push({ g, k: 0, on: false, at: [0, 0], r: [0.03, -0.025, 0.02, -0.035][k % 4] });
    });
    arrange();
    A.add(new THREE.Mesh(room.parts.sa, roomMaterial(room, { plain: true })));
    B.add(new THREE.Mesh(room.parts.sb, roomMaterial(room, { plain: true })));
    [A, B].forEach((q) => (q.children[0].castShadow = true));
    spotShadows(hold);
    hold.scale.setScalar(S10 * 1.25);
    lay('');
    if (S.later) map.load(...S.later);
    if (S.first) api.net(...S.first);
    if (S.want) api.train(...S.want);
    lamps();
    mirrorRoom(R, scene, V(0, 13, 4), { blur: 0.02, hide: [parts.beam] });
    scene.environmentIntensity = 0.75;
    api.snap();
    changed();
  });
  // Photographs in a row, or two by two on a phone.
  function arrange() {
    const n = prints.length, q = innerWidth / innerHeight < 0.95;
    prints.forEach((p, k) => (p.at = q && n > 2 ? [(k % 2 ? 1 : -1) * 2.2, k < 2 ? -2.0 : 2.4] : [(k - (n - 1) / 2) * 4.28, 0.1]));
  }
  addEventListener('resize', arrange);
  return api;
}
