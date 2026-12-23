// Tiny itself. One cube is one knob, 5,771 of them, in the order the words pass through: words
// in at the bottom, two layers in the middle, bets out at the top. Beside it, a screen with what
// it says. Nothing here is recorded: when it learns to talk, it learns here (tiny.js).
//
//   wipe()   random knobs, so word soup
//   train()  plain steps downhill on its 49 sentences, a little faster every second
//   sweep()  nudging the knobs one by one    back()  the other way, from the top down

import * as THREE from 'three';
import { M, MONO, SANS, tex, V, add } from '../kit.js';
import { AT, dice, fresh, KNOBS, LESSONS, loss, SENTENCES, slope, talk, TRAINED } from '../tiny.js';

const PLATES = [
  { from: AT.words, to: AT.one, w: 28 },
  { from: AT.one, to: AT.two, w: 28 },
  { from: AT.two, to: AT.out, w: 28 },
  { from: AT.out, to: AT.out + 1029, w: 29 },
  { from: AT.out + 1029, to: AT.out + 2030, w: 29 },
  { from: AT.out + 2030, to: KNOBS, w: 29 },
];
const GAP = 7.4, PITCH = 1.12, SECONDS = 24, STEPS = 1700, SEED = 41;
const BATCH = 16, RATE = 0.6;

export function tinySet(scene, { changed }) {
  const G = new THREE.Group();
  scene.add(G);
  const body = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), M({ roughness: 0.45, metalness: 0.05 }), KNOBS);
  body.castShadow = true;
  body.frustumCulled = false;
  G.add(body);
  const at = [], plateOf = new Uint8Array(KNOBS);
  PLATES.forEach((p, k) => {
    const rows = Math.ceil((p.to - p.from) / p.w);
    for (let i = p.from; i < p.to; i++) {
      const j = i - p.from;
      at[i] = [((j % p.w) - (p.w - 1) / 2) * PITCH, 3 + k * GAP, (((j / p.w) | 0) - (rows - 1) / 2) * PITCH];
      plateOf[i] = k;
    }
    add(G, new THREE.BoxGeometry(34, 0.35, 46), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.16, roughness: 0.15, depthWrite: false }), 0, 3 + k * GAP - 0.95, 0, false);
  });
  const TOP = 3 + (PLATES.length - 1) * GAP;

  // ---------- the screen ----------
  const SW = 1280, SH = 800, screen = tex(SW, SH, () => {});
  const slab = new THREE.Group();
  slab.position.set(56, 25, -4);
  slab.rotation.y = -0.34;
  G.add(slab);
  add(slab, new THREE.BoxGeometry(66, 42, 1.6), M({ color: 0x18181b, roughness: 0.35 }), 0, 0, -0.9);
  add(slab, new THREE.PlaneGeometry(64, 40), new THREE.MeshBasicMaterial({ map: screen, toneMapped: false }), 0, 0, 0, false);

  // ---------- state ----------
  const S = { step: 0, wrong: 0, lines: [], training: false, wiped: false, curve: [], swept: -1, wave: -1, fresh: null, clock: 0 };
  let w = TRAINED, shown = Float32Array.from(TRAINED), rnd = dice(99), pack = null, said = 0, typed = 0, screenOn = false, dirty = true, grown = null;
  const known = new Set(SENTENCES);

  const m4 = new THREE.Matrix4(), c = new THREE.Color();
  const PLUS = new THREE.Color(0x14b8a6), MINUS = new THREE.Color(0x52525b), ZERO = new THREE.Color(0xd4d4d8), LIT = new THREE.Color(0xf97316), WAVE = new THREE.Color(0x5eead4);
  function dress() {
    for (let i = 0; i < KNOBS; i++) {
      const v = shown[i], a = Math.min(1, Math.abs(v) / 1.6);
      let s = 0.3 + 0.62 * Math.sqrt(a);
      c.lerpColors(ZERO, v > 0 ? PLUS : MINUS, Math.min(1, 0.25 + a * 1.1));
      if (S.swept >= 0) {
        // One cube at a time, with a tail of the ones just done.
        const d = S.swept - i;
        if (d >= 0 && d < 26) c.lerp(LIT, d ? 0.95 - d / 28 : 1), (s = Math.max(s, 2.1 - d * 0.05));
      }
      if (S.wave >= 0) {
        const d = Math.abs(TOP - S.wave * (TOP + 14) + 5 - at[i][1]), k = Math.max(0, 1 - d / 7);
        if (k) c.lerp(WAVE, k), (s = Math.max(s, 0.7 + k * 0.5));
      }
      m4.makeScale(s, s, s).setPosition(...at[i]);
      body.setMatrixAt(i, m4);
      body.setColorAt(i, c);
    }
    body.instanceMatrix.needsUpdate = body.instanceColor.needsUpdate = true;
  }

  function write() {
    screen.redraw((g) => {
      g.fillStyle = '#101014';
      g.fillRect(0, 0, SW, SH);
      g.textBaseline = 'alphabetic';
      const L = S.lines.slice(-5);
      L.forEach((l, k) => {
        const last = k === L.length - 1, y = 120 + (k + 5 - L.length) * 92, text = last ? l.text.slice(0, typed) : l.text;
        g.font = `${last ? 600 : 500} 56px ${SANS}`;
        g.globalAlpha = last ? 1 : 0.32 + k * 0.1;
        g.fillStyle = '#fafafa';
        g.fillText(text, 64, y);
        const x = 64 + g.measureText(text).width;
        if (last && typed < l.text.length) (g.fillStyle = '#2dd4bf'), g.fillRect(x + 8, y - 44, 8, 54);
        else if (l.isNew) {
          g.globalAlpha = last ? 1 : 0.6;
          g.font = `600 26px ${SANS}`;
          const tw = g.measureText('new').width;
          g.fillStyle = '#0d9488';
          g.beginPath();
          g.roundRect(Math.min(x + 28, SW - tw - 72), y - 40, tw + 36, 46, 23);
          g.fill();
          g.fillStyle = '#fff';
          g.fillText('new', Math.min(x + 46, SW - tw - 54), y - 8);
        }
      });
      g.globalAlpha = 1;
      // How wrong it is, falling.
      if (S.curve.length > 1) {
        const X = (k) => 64 + (k / STEPS) * (SW - 128), Y = (l) => 750 - (Math.min(l, 4.8) / 4.8) * 170;
        g.strokeStyle = '#27272a';
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(64, 752);
        g.lineTo(SW - 64, 752);
        g.stroke();
        g.strokeStyle = '#2dd4bf';
        g.lineWidth = 7;
        g.lineJoin = 'round';
        g.beginPath();
        S.curve.forEach(([k, l], j) => g[j ? 'lineTo' : 'moveTo'](X(k), Y(l)));
        g.stroke();
        const [k, l] = S.curve.at(-1);
        g.fillStyle = '#fafafa';
        g.beginPath();
        g.arc(X(k), Y(l) - 14, 15, 0, 7);
        g.fill();
        g.font = `500 30px ${MONO}`;
        g.fillStyle = '#a1a1aa';
        g.textAlign = k > STEPS * 0.7 ? 'right' : 'left';
        g.fillText(`how wrong ${l.toFixed(2)}`, X(k) + (k > STEPS * 0.7 ? 14 : 30), Y(l) - 44);
        g.textAlign = 'left';
      }
    });
  }
  // One sentence from Tiny as it is this second.
  function speak(heat = 1) {
    const text = talk(w, rnd.r, '', 9, heat);
    S.lines.push({ text, isNew: S.step > 600 && !known.has(text) });
    typed = 0;
    said = S.clock;
  }
  const learn = () => {
    const L = Array.from({ length: BATCH }, () => LESSONS[(pack.r() * LESSONS.length) | 0]), s = slope(w, L);
    for (let i = 0; i < KNOBS; i++) w[i] -= RATE * s[i];
    S.step++;
  };
  const note = () => {
    S.wrong = loss(w, LESSONS);
    S.curve.push([S.step, S.wrong]);
  };

  const api = {
    G,
    near: 1,
    far: 700,
    tags: [
      ['words go in', () => V(0, -2, 26), 'in'],
      ['bets come out', () => V(0, TOP + 5, 0), 'out'],
    ],
    shots: {
      body: () => ({ t: V(0, 21, 0), p: V(-54, 52, 84), fit: 62 }),
      close: () => ({ t: V(-6, 36, 10), p: V(-26, 52, 42), fit: 26 }),
      both: () => ({ t: V(30, 22, 0), p: V(8, 42, 118), fit: 122 }),
      screen: () => ({ t: V(56, 25, -4), p: V(42, 29, 74), fit: 70 }),
      whole: (a) => ({ t: V(0, a < 1 ? 48 : 18, 0), p: V(-132, a < 1 ? 68 : 38, 62), fit: a < 1 ? 56 : 72 }),
      side: () => ({ t: V(0, 20, 0), p: V(-86, 26, 40), fit: 60 }),
    },
    get s() {
      return S;
    },
    get w() {
      return w;
    },
    // Tiny as we met it, with or without its screen.
    meet(on = false) {
      Object.assign(S, { step: 0, lines: [], training: false, wiped: false, curve: [], swept: -1, wave: -1, clock: 0 });
      w = TRAINED;
      screenOn = on;
      dirty = true;
      write();
    },
    wipe() {
      api.meet(true);
      w = fresh(SEED);
      pack = dice(SEED * 7 + 1);
      rnd = dice(99);
      S.wiped = true;
      note();
      speak();
      changed();
    },
    train() {
      if (!S.wiped) api.wipe();
      S.training = true;
      changed();
    },
    // The end of the training, without the show.
    trained() {
      api.wipe();
      while (!grown && S.step < STEPS) {
        learn();
        if (S.step % 40 === 0) note();
      }
      grown ||= { w: w.slice(), curve: S.curve, wrong: S.wrong };
      Object.assign(S, { step: STEPS, curve: grown.curve, wrong: grown.wrong });
      w = grown.w.slice();
      S.lines = [];
      for (let k = 0; k < 5; k++) speak(0.9);
      typed = 99;
      changed();
    },
    more() {
      speak(1.15);
      changed();
    },
    // k from 0 to 1, or nothing to switch it off.
    sweep(k = -1) {
      S.swept = k < 0 ? -1 : Math.floor(k * (KNOBS - 1));
      S.wave = -1;
      dirty = true;
    },
    back(k = -1) {
      S.wave = k;
      S.swept = -1;
      dirty = true;
    },
    snap() {
      shown = Float32Array.from(w);
      typed = 99;
      dirty = true;
      write();
    },
    tick(dt, reduce) {
      S.clock += dt;
      slab.visible = screenOn;
      if (S.training) {
        S.t = (S.t || 0) + dt;
        const want = Math.min(STEPS, Math.ceil(STEPS * Math.min(1, S.t / SECONDS) ** 2.1)), t0 = performance.now();
        while (S.step < want && performance.now() - t0 < 14) learn();
        if (S.step - S.curve.at(-1)[0] >= Math.max(4, S.step / 40)) note();
        dirty = true;
        if (S.step >= STEPS && S.clock - said > 1.2) {
          S.training = false;
          S.t = 0;
          changed();
        }
      }
      if (screenOn) {
        const l = S.lines.at(-1);
        if (l && typed < l.text.length) typed = Math.min(l.text.length, typed + dt * 46);
        else if (S.training && S.clock - said > 1.45) speak(S.step > 900 ? 0.9 : 1);
        if (l) write();
      }
      let off = 0;
      for (let i = 0; i < KNOBS; i++) {
        const d = w[i] - shown[i];
        shown[i] += d * (reduce ? 1 : Math.min(1, dt * 6));
        off = Math.max(off, Math.abs(d));
      }
      if (dirty || off > 0.004) dress();
      dirty = false;
      body.rotation.y = 0;
    },
  };
  api.meet();
  dress();
  return api;
}
