// The bets. A language model never picks a word, it bets on all of them, so here a word is a
// tower and its height is the bet. Behind the few you can read stand all 128,256 words Llama
// knows, one dot each. In front: two big dials, wired to two of Tiny's real knobs, and a glass
// tube that fills up when the bet on the right word is bad.
//
// Llama's bets are the book's printed numbers. Tiny's are worked out live (tiny.js).

import * as THREE from 'three';
import { add, INK, lerp, M, SANS, tex, V, wire } from '../kit.js';
import { bets, BLUE, FRANCE, idOf, loss, PARIS, RED, turned, WORDS } from '../tiny.js';

// Llama 3.2 1B after "The capital of France is", as the book prints it (figure 2.2).
export const LLAMA = [['Paris', 0.39153], ['a', 0.08419], ['the', 0.0704], ['one', 0.03096], ['also', 0.03061], ['home', 0.02528], ['known', 0.02462], ['not', 0.01659], ['an', 0.01241], ['located', 0.01172]];
export const LLAMA_WORDS = 128256;
const N = 10, STEP = 8.6, TALL = 42, COLD = 0x2563eb, HOT = 0xdc2626;
const X = (k) => (k - (N - 1) / 2) * STEP;
// The tube shows how wrong, from 0 to 5.
const TUBE = 30, FULL = 5;

export function oddsSet(scene, { changed, stats }) {
  const G = new THREE.Group();
  scene.add(G);
  add(G, new THREE.BoxGeometry(N * STEP + 10, 1.6, 22), M({ color: 0xffffff, roughness: 0.6 }), 0, -0.8, 2);
  add(G, new THREE.BoxGeometry(N * STEP + 4, 0.5, 4.6), M({ color: 0xf4f4f5, roughness: 0.6 }), 0, 1.6, 9.1).rotation.x = Math.PI / 2 - 0.62;

  // ---------- the towers ----------
  const box = new THREE.BoxGeometry(5.4, 1, 5.4).translate(0, 0.5, 0), towers = [];
  for (let k = 0; k < N; k++) {
    const m = add(G, box, M({ color: 0xc9ccd2, roughness: 0.35, metalness: 0.05 }), X(k), 0, 0);
    m.userData = { kind: 'knob', what: 'tower', k };
    const face = tex(256, 96, () => {});
    add(G, new THREE.PlaneGeometry(STEP - 0.3, 4.1), new THREE.MeshBasicMaterial({ map: face, transparent: true }), X(k), 2.05, 9.4, false).rotation.x = -0.62;
    towers.push({ m, face, word: '', p: 0, want: 0, good: false });
  }
  const name = (t, word, good) => {
    good = good && (S.lie ? 'lie' : 'yes');
    if (t.word === word && t.good === good) return;
    t.word = word;
    t.good = good;
    t.face.redraw((g, w, h) => {
      g.fillStyle = good ? (good === 'lie' ? '#b91c1c' : '#0f766e') : '#3f3f46';
      let px = 70;
      do g.font = `600 ${px}px ${SANS}`;
      while (g.measureText(word).width > w - 6 && (px -= 4) > 20);
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(word, w / 2, h / 2);
    });
    t.m.material.color.setHex(good ? (good === 'lie' ? 0xdc2626 : 0x0d9488) : 0xc9ccd2);
  };

  // ---------- every word it knows ----------
  const COLS = 501, ROWS = 256, dots = new Float32Array(LLAMA_WORDS * 3);
  for (let k = 0; k < LLAMA_WORDS; k++) dots.set([((k % COLS) - COLS / 2) * 0.82, 0, -16 - ((k / COLS) | 0) * 0.82], k * 3);
  const field = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(dots, 3)), new THREE.PointsMaterial({ color: 0x3f3f46, size: 0.4, transparent: true, opacity: 0 }));
  G.add(field);

  // ---------- the tube ----------
  const tube = new THREE.Group();
  tube.position.set(X(N - 1) + 13, 0, 3);
  G.add(tube);
  add(tube, new THREE.CylinderGeometry(3.4, 3.8, 1.6, 40), M({ color: INK, roughness: 0.4 }), 0, 0.2, 0);
  const glass = add(tube, new THREE.CylinderGeometry(2.1, 2.1, TUBE, 40, 1, true), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.22, roughness: 0.05, side: THREE.DoubleSide, depthWrite: false }), 0, TUBE / 2 + 1, 0, false);
  glass.renderOrder = 3;
  add(tube, new THREE.TorusGeometry(2.1, 0.16, 10, 40), M({ color: 0xd4d4d8, metalness: 0.6, roughness: 0.3 }), 0, TUBE + 1, 0).rotation.x = Math.PI / 2;
  const red = add(tube, new THREE.CylinderGeometry(1.75, 1.75, 1, 36).translate(0, 0.5, 0), M({ color: HOT, roughness: 0.3, emissive: HOT, emissiveIntensity: 0.25 }), 0, 1, 0);

  // ---------- two dials ----------
  const dial = (color, x, knob) => {
    const g = new THREE.Group();
    g.position.set(x, 2.4, 29);
    g.rotation.x = -0.42;
    G.add(g);
    add(g, new THREE.CylinderGeometry(7.2, 7.6, 1.4, 64), M({ color: 0xf4f4f5, roughness: 0.5 }), 0, 0, 0);
    const face = tex(512, 512, (c, w) => {
      c.translate(w / 2, w / 2);
      c.strokeStyle = '#a1a1aa';
      for (let k = 0; k <= 30; k++) {
        const a = ((k / 30) * 270 - 225) * (Math.PI / 180), long = k % 5 === 0;
        c.lineWidth = long ? 7 : 4;
        c.beginPath();
        c.moveTo(Math.cos(a) * 236, Math.sin(a) * 236);
        c.lineTo(Math.cos(a) * (long ? 200 : 214), Math.sin(a) * (long ? 200 : 214));
        c.stroke();
      }
    });
    add(g, new THREE.CircleGeometry(7.1, 64), new THREE.MeshBasicMaterial({ map: face, transparent: true }), 0, 0.74, 0, false).rotation.x = -Math.PI / 2;
    const cap = new THREE.Group();
    g.add(cap);
    add(cap, new THREE.CylinderGeometry(4.5, 4.9, 3.4, 64), M({ color, roughness: 0.35, metalness: 0.1 }), 0, 2.3, 0);
    for (let k = 0; k < 28; k++) {
      const a = (k / 28) * Math.PI * 2;
      add(cap, new THREE.BoxGeometry(0.3, 2.9, 0.42), M({ color, roughness: 0.5 }), Math.cos(a) * 4.85, 2.2, Math.sin(a) * 4.85).rotation.y = -a;
    }
    add(cap, new THREE.BoxGeometry(0.6, 0.2, 3.4), M({ color: 0xffffff, roughness: 0.4 }), 0, 4.05, -2.6);
    cap.userData = { kind: 'knob', what: color === HOT ? 'red' : 'blue' };
    return { g, cap, knob, at: 0, best: null };
  };
  const D = { red: dial(HOT, -12, RED), blue: dial(COLD, 12, BLUE) };
  for (const d of Object.values(D)) d.lead = wire(G, d.g.position.clone().add(V(0, 0, -6)), V(d.g.position.x * 0.8, 0.2, 12.5), d === D.red ? HOT : COLD, 1.2, 0.26);
  const tick = add(G, new THREE.ConeGeometry(0.55, 1.3, 16), new THREE.MeshBasicMaterial({ color: 0x0d9488 }), 0, 0, 0, false);

  const angle = (d) => -((d.at - d.knob.lo) / (d.knob.hi - d.knob.lo) - 0.5) * 270 * (Math.PI / 180);

  // ---------- state ----------
  const S = { mode: 'llama', p: 0.39153, wrong: 0, seen: { red: new Map(), blue: new Map() }, turns: 0, lock: null, lie: false };
  let wrongWant = 0, wrongNow = 0, fieldWant = 0;
  const set = (list, right, lie = false) => {
    S.lie = lie;
    towers.forEach((t, k) => {
      const [word, p] = list[k] || ['', 0];
      name(t, word, word.toLowerCase() === right);
      t.want = p;
    });
  };
  // The best bets in a row, with the right word always among them and in the same place.
  const top = (b, right, keep) => {
    const order = keep || [...b.keys()].sort((p, q) => b[q] - b[p]).slice(0, N);
    if (!order.includes(right)) order[N - 1] = right;
    return order;
  };
  let order = null;
  function live(w, text = FRANCE, right = 'paris', keep = false, lie = false) {
    const b = bets(w, text), r = idOf(right);
    order = top(b, r, keep && order);
    set(order.map((k) => [WORDS[k], b[k]]), right, lie);
    S.p = b[r];
    S.wrong = wrongWant = -Math.log(Math.max(1e-6, b[r]));
  }
  const dials = (on) => Object.values(D).forEach((d) => ((d.g.visible = on), (d.leadOn = on)));
  const meshes = G.children.filter((o) => o.geometry?.type === 'TubeGeometry');
  const showDials = (on) => (dials(on), meshes.forEach((m) => (m.visible = on)));
  const tubeOn = (on) => (tube.visible = on);
  const mark = (id) => S.seen[id].set(Math.round(D[id].at * 20) / 20, S.wrong);

  const tall = () => Math.max(...towers.map((t) => t.want)) * TALL;
  const api = {
    G,
    near: 1,
    far: 900,
    tags: [
      ...towers.map((t, k) => ['', () => (t.word && t.p > (innerWidth < 700 ? 0.06 : 0.004) && !fieldWant ? V(X(k), t.p * TALL + 3, 0) : null), 'p' + k]),
      ['how wrong', () => (tube.visible ? tube.position.clone().setY(TUBE + 5) : null), 'wrong'],
    ],
    shots: {
      row: () => ({ t: V(tube.visible ? 5 : 0, 5 + tall() * 0.48, 0), p: V(-14, 24 + tall() * 0.55, 88 + tall() * 0.75), fit: tube.visible ? 124 : 100 }),
      top: () => ({ t: V(X(0) + 8, 6.5, 0), p: V(X(0) - 4, 19, 50), fit: 40 }),
      all: () => ({ t: V(0, -6, -58), p: V(-12, 92, 112), fit: 150, ms: 2800 }),
      dials: () => ({ t: V(6, 7 + tall() * 0.2, 10), p: V(-10, 48 + tall() * 0.3, 92 + tall() * 0.4), fit: 122 }),
    },
    get s() {
      return S;
    },
    get dials() {
      return D;
    },
    // Llama's printed bets, the few on top.
    llama() {
      S.mode = 'llama';
      showDials(false);
      tubeOn(false);
      fieldWant = 0;
      set(LLAMA, 'paris');
      S.p = LLAMA[0][1];
    },
    // A sentence on the shelf, before anyone has bet. The word at `right` is the one we want.
    words(list, right) {
      api.llama();
      const at = Math.floor((N - list.length) / 2), all = Array(N).fill(['', 0]);
      list.forEach((w, k) => (all[at + k] = [w, 0.004]));
      set(all, String(list[right]).toLowerCase());
    },
    // Two bets, side by side.
    duel(two) {
      api.llama();
      const all = Array(N).fill(['', 0]);
      all[3] = two[0];
      all[6] = two[1];
      set(all);
    },
    all() {
      api.llama();
      fieldWant = 1;
    },
    // The reader pulls the right word up and down. Every other bet shares what is left.
    pull(p = LLAMA[0][1]) {
      S.mode = 'pull';
      showDials(false);
      tubeOn(true);
      fieldWant = 0;
      S.p = Math.min(0.995, Math.max(0.005, p));
      const rest = (1 - S.p) / (1 - LLAMA[0][1]);
      set(LLAMA.map(([w, q], k) => [w, k ? q * rest : S.p]), 'paris');
      S.wrong = wrongWant = -Math.log(S.p);
      changed();
    },
    // Tiny's real bets, with its two dials.
    tiny(red = 0, blue = 0, lock = null) {
      S.mode = 'tiny';
      S.lock = lock;
      showDials(true);
      tubeOn(true);
      fieldWant = 0;
      D.red.at = red;
      D.blue.at = blue;
      live(turned(red, blue));
      changed();
    },
    fresh() {
      S.seen = { red: new Map(), blue: new Map() };
    },
    turn(id, v) {
      const d = D[id];
      d.at = Math.max(d.knob.lo, Math.min(d.knob.hi, v));
      live(turned(D.red.at, D.blue.at), FRANCE, 'paris', true);
      mark(id);
      S.turns++;
      stats.turns += S.turns % 3 === 0 ? 1 : 0;
      changed();
    },
    // The lowest this dial can get while the other stays where it is.
    best(id) {
      const other = id === 'red' ? 'blue' : 'red', at = (v) => loss(turned(id === 'red' ? v : D[other].at, id === 'red' ? D[other].at : v), PARIS);
      let b = [Infinity, 0];
      for (let v = D[id].knob.lo; v <= D[id].knob.hi + 1e-9; v += 0.05) {
        const e = at(v);
        if (e < b[0]) b = [e, v];
      }
      return { wrong: b[0], at: b[1] };
    },
    // Any set of knobs, any question.
    ask(w, text = FRANCE, right = 'paris', keep = false, lie = false) {
      S.mode = 'ask';
      showDials(false);
      tubeOn(true);
      fieldWant = 0;
      live(w, text, right, keep, lie);
      changed();
    },
    // Six words and six knobs, straight from the reader's own Python.
    toy(words, knobs, right = words[0]) {
      S.mode = 'toy';
      showDials(false);
      tubeOn(true);
      const e = knobs.map(Math.exp), sum = e.reduce((p, q) => p + q, 0);
      set(['', '', ...words].map((w, k) => [w, k > 1 ? e[k - 2] / sum : 0]), right);
      S.p = e[words.indexOf(right)] / sum;
      S.wrong = wrongWant = -Math.log(S.p);
    },
    pick: [...towers.map((t) => t.m), D.red.cap, D.blue.cap],
    valueOf: (u) => (u.what === 'tower' ? (S.mode === 'pull' ? S.p : 0) : D[u.what].at),
    grab(u, dy, from) {
      if (u.what === 'tower') return S.mode === 'pull' && api.pull(from + dy / 300);
      if (S.lock && S.lock !== u.what) return;
      const d = D[u.what];
      if (d.g.visible) api.turn(u.what, from + (dy / 240) * (d.knob.hi - d.knob.lo) * 0.6);
    },
    snap() {
      towers.forEach((t) => (t.p = t.want));
      wrongNow = wrongWant;
      field.material.opacity = fieldWant * 0.9;
    },
    tick(dt, reduce) {
      const k = reduce ? 1 : Math.min(1, dt * 7);
      towers.forEach((t, j) => {
        t.p = lerp(t.p, t.want, k);
        t.m.scale.y = Math.max(0.02, t.p * TALL);
        t.m.visible = !!t.word;
        const el = api.els?.[j]?.el, text = t.p >= 0.0995 ? Math.round(t.p * 100) + '%' : (t.p * 100).toFixed(1) + '%';
        if (el && el.textContent !== text) (el.textContent = text), el.classList.add('num');
      });
      wrongNow = lerp(wrongNow, wrongWant, k);
      red.scale.y = Math.max(0.05, (Math.min(FULL, wrongNow) / FULL) * (TUBE - 1));
      red.material.emissiveIntensity = 0.2 + Math.min(1, wrongNow / 3) * 0.8;
      const el = api.els?.[N]?.el, text = `how wrong ${wrongNow.toFixed(2)}`;
      if (el && el.textContent !== text) el.textContent = text;
      field.material.opacity = lerp(field.material.opacity, fieldWant * 0.9, reduce ? 1 : Math.min(1, dt * 2));
      field.visible = field.material.opacity > 0.01;
      for (const d of Object.values(D)) d.cap.rotation.y = lerp(d.cap.rotation.y, angle(d), reduce ? 1 : Math.min(1, dt * 16));
      tick.visible = S.mode === 'pull';
      tick.position.set(X(0), towers[0].p * TALL + 1.6 + Math.sin(performance.now() / 300) * 0.3, 0);
    },
  };
  api.llama();
  return api;
}
