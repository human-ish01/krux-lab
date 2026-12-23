// Two laptops on a desk at night, each with its own copy of Tiny, learning at the same time.
// Left feels the slope. Right guesses and checks. Everything on the screens is happening here (race.js).

import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { add, M, MONO, rng, SANS, tex, V, woodTex } from '../kit.js';
import { LOOKS, race } from '../race.js';
import END from '../race-end.js';
import { halo, soft } from './wild/look.js';

const W = 1440, H = 900, WHO = ['down', 'guess'];
const LOOK = { down: { name: 'Feels the slope', color: '#2dd4bf' }, guess: { name: 'Guess and check', color: '#fbbf24' } };

export function duelSet(scene, { changed }) {
  const G = new THREE.Group(), r = rng(8);
  scene.add(G);
  scene.background = new THREE.Color(0x04060b);
  const [sky, sun] = scene.children.filter((o) => o.isLight);
  sky.intensity = 0.06;
  sun.color.set(0xffc27a);
  sun.intensity = 0.9;
  sun.position.set(-62, 70, 34);
  sun.shadow.radius = 6;
  scene.environmentIntensity = 0.13;

  // ---------- the desk, and the city outside, out of focus ----------
  const wood = woodTex(9);
  wood.wrapS = wood.wrapT = THREE.RepeatWrapping;
  wood.repeat.set(2, 1.4);
  add(G, new RoundedBoxGeometry(190, 4, 96, 3, 1), new THREE.MeshPhysicalMaterial({ map: wood, color: 0x8a6a4c, roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.4 }), 0, -2, 4);
  const blur = soft([[0, 0.55], [0.8, 0.5], [0.93, 0.62], [1, 0]]), hues = [0xffb45e, 0xffd9a0, 0x7fb4ff, 0xff6a4d, 0x63e6be, 0xffc37a];
  for (let k = 0; k < 95; k++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: blur, color: hues[(r() * 6) | 0], transparent: true, opacity: 0.05 + 0.24 * r() ** 2, blending: THREE.AdditiveBlending, depthWrite: false }));
    s.position.set((r() - 0.5) * 420, 6 + r() ** 1.5 * 120, -180 + r() * 20);
    s.scale.setScalar(6 + r() * 17);
    G.add(s);
  }
  // a mug, because it's late
  const china = new THREE.MeshPhysicalMaterial({ color: 0xe7e5e4, roughness: 0.25, clearcoat: 0.7 });
  const mug = new THREE.Group();
  G.add(mug);
  add(mug, new THREE.LatheGeometry([[0, 0], [4, 0], [4.4, 0.4], [4.5, 9.6], [4.2, 9.8], [4, 9.4], [3.9, 1], [0, 0.8]].map(([x, y]) => new THREE.Vector2(x, y)), 48), china, 0, 0, 9);
  add(mug, new THREE.TorusGeometry(2.6, 0.55, 14, 32, 3.5).rotateZ(-1.75), china, 4.3, 5, 9);
  add(mug, new THREE.CircleGeometry(4, 40).rotateX(-Math.PI / 2), M({ color: 0x1d0f07, roughness: 0.08 }), 0, 8.4, 9, false);

  // ---------- laptops ----------
  const metal = M({ color: 0x9a9ca3, metalness: 0.9, roughness: 0.38 }), dark = M({ color: 0x0b0b0d, roughness: 0.55 }), key = M({ color: 0x141417, roughness: 0.6 });
  const made = WHO.map((who, side) => {
    const g = new THREE.Group();
    G.add(g);
    add(g, new RoundedBoxGeometry(62, 1.7, 42, 4, 0.8), metal, 0, 0.95, 8);
    add(g, new THREE.BoxGeometry(53, 0.1, 18), dark, 0, 1.82, 2, false);
    const keys = new THREE.InstancedMesh(new RoundedBoxGeometry(3.1, 0.5, 2.7, 2, 0.2), key, 70), m = new THREE.Matrix4();
    for (let k = 0; k < 70; k++) keys.setMatrixAt(k, m.setPosition(((k % 14) - 6.5) * 3.7, 2.0, -4.6 + ((k / 14) | 0) * 3.35));
    g.add(keys);
    add(g, new RoundedBoxGeometry(20, 0.1, 11, 2, 0.05), M({ color: 0x86888f, metalness: 0.8, roughness: 0.3 }), 0, 1.84, 20, false);
    const lid = new THREE.Group();
    lid.position.set(0, 1.6, -12.5);
    lid.rotation.x = -0.24;
    g.add(lid);
    add(lid, new RoundedBoxGeometry(62, 40, 1.1, 4, 0.5), metal, 0, 20, -0.6);
    add(lid, new RoundedBoxGeometry(61, 39, 0.3, 3, 0.14), dark, 0, 20, 0, false);
    const t = tex(W, H, () => {});
    add(lid, new THREE.PlaneGeometry(58.4, 36.5), new THREE.MeshBasicMaterial({ map: t, toneMapped: false }), 0, 20.2, 0.2, false);
    const spill = new THREE.PointLight(LOOK[who].color, 260, 70, 1.6);
    spill.position.set(0, 18, 12);
    lid.add(spill);
    const glow = halo(LOOK[who].color, 110, 0.05);
    glow.position.set(0, 20, 2);
    lid.add(glow);
    return { t, who, g };
  });
  // On a phone there's no room side by side, so one stands behind the other, on a pile of books.
  const books = new THREE.Group();
  G.add(books);
  for (const [k, c] of [0x7c2d2d, 0x26415c, 0x3f5a3c].entries()) {
    add(books, new RoundedBoxGeometry(68 - k * 2, 6, 48 - k, 3, 0.7), M({ color: c, roughness: 0.75 }), k % 2 ? 0.8 : -0.6, 3 + k * 6.1, -34);
    add(books, new THREE.BoxGeometry(66.5 - k * 2, 4.6, 47), M({ color: 0xe9dfc8, roughness: 0.9 }), k % 2 ? 0.8 : -0.6, 3 + k * 6.1, -33.2);
  }
  function place(tall) {
    made.forEach(({ g }, side) => {
      g.position.set(tall ? 0 : side ? 41 : -41, tall && side ? 18.4 : 0, tall ? (side ? -40 : 32) : 4);
      g.rotation.y = tall ? 0 : side ? -0.2 : 0.2;
    });
    books.visible = tall;
    mug.visible = !tall;
  }
  place(false);

  // ---------- what the screens show ----------
  const S = { looks: 0, running: false, done: false, down: null, guess: null };
  let run = null, clock = 0;
  const blank = () => WHO.forEach((who) => (S[who] = { wrong: null, curve: [], lines: [], typed: 99 }));
  function write({ t, who }) {
    const s = S[who], L = LOOK[who];
    t.redraw((g) => {
      const bg = g.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#0f1116');
      bg.addColorStop(1, '#090a0d');
      g.fillStyle = bg;
      g.fillRect(0, 0, W, H);
      g.textBaseline = 'alphabetic';
      g.fillStyle = L.color;
      g.font = `600 62px ${SANS}`;
      g.fillText(L.name, 80, 132);
      g.textAlign = 'right';
      g.fillStyle = '#fafafa';
      g.font = `600 92px ${MONO}`;
      g.fillText(s.wrong === null ? '' : s.wrong.toFixed(2), W - 80, 142);
      g.fillStyle = '#71717a';
      g.font = `500 32px ${SANS}`;
      if (s.wrong !== null) g.fillText('how wrong', W - 80, 190);
      g.textAlign = 'left';
      s.lines.slice(-4).forEach((l, k, all) => {
        const last = k === all.length - 1;
        g.globalAlpha = last ? 1 : 0.28 + 0.12 * k;
        g.fillStyle = '#fafafa';
        let size = 60;
        do g.font = `500 ${size--}px ${SANS}`; while (g.measureText(l).width > W - 160);
        g.fillText(last ? l.slice(0, Math.ceil(s.typed)) : l, 80, 326 + (k + 4 - all.length) * 92);
      });
      g.globalAlpha = 1;
      const X = (k) => 80 + (k / LOOKS) * (W - 160), Y = (l) => 850 - (Math.min(l, 5) / 5) * 200;
      g.strokeStyle = '#27272a';
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(80, 852);
      g.lineTo(W - 80, 852);
      g.stroke();
      if (s.curve.length > 1) {
        g.strokeStyle = L.color;
        g.lineWidth = 8;
        g.lineJoin = g.lineCap = 'round';
        g.beginPath();
        s.curve.forEach(([k, l], j) => g[j ? 'lineTo' : 'moveTo'](X(k), Y(l)));
        g.stroke();
      }
    });
  }
  const paint = () => made.forEach(write);
  const speak = (who) => {
    S[who].lines.push(run.say(who));
    S[who].typed = 0;
  };
  const pull = () => {
    for (const who of WHO) (S[who].wrong = run[who].wrong), (S[who].curve = run[who].curve);
    S.looks = Math.min(run.down.looks, run.guess.looks);
  };

  const api = {
    G,
    near: 1,
    far: 700,
    full: true,
    floor: () => 3,
    tags: [],
    shots: {
      wide: (a) => (place(a < 1), a < 1 ? { t: V(0, 42, 0), p: V(0, 100, 145), fit: 80 } : { t: V(0, 14, 2), p: V(0, 38, 118), fit: 158 }),
    },
    get s() {
      return S;
    },
    reset() {
      run = null;
      Object.assign(S, { looks: 0, running: false, done: false });
      blank();
      paint();
      changed();
    },
    start() {
      api.reset();
      run = race();
      S.running = true;
      clock = 0;
      WHO.forEach(speak);
      pull();
      changed();
    },
    // How it ends, from a run made beforehand.
    ended() {
      Object.assign(S, { looks: LOOKS, running: false, done: true });
      for (const who of WHO) S[who] = { wrong: END[who].wrong, curve: END[who].curve, lines: END[who].lines, typed: 99 };
      paint();
      changed();
    },
    snap() {
      if (S.running) api.ended();
    },
    tick(dt) {
      if (S.running) {
        const t0 = performance.now(), before = clock;
        // A slow phone gets a bigger share of each frame, and after 14 seconds jumps to how this same run ends.
        while (!run.done && performance.now() - t0 < (clock < 6 ? 11 : 24)) run.go();
        clock += dt;
        if (Math.floor(clock / 1.7) > Math.floor(before / 1.7)) WHO.forEach(speak);
        pull();
        if (!run.done && clock > 14) return api.ended();
        if (run.done) {
          S.running = false;
          S.done = true;
          WHO.forEach(speak);
          changed();
        }
      }
      let busy = S.running;
      for (const who of WHO) if (S[who].typed < 90) (S[who].typed += dt * 40), (busy = true);
      if (busy) paint();
    },
  };
  api.reset();
  return api;
}
