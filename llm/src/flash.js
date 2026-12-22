// The end of a chapter, the way films do it. You close your eyes, everything you did
// runs backwards, faster and faster, down to the first switch. Then it plays forward
// once, in a few seconds, and you open your eyes.
//
// Nothing here is a recording. While the eyes are shut every set is drawn once, at the
// size of the reader's own screen, and those pictures are what rushes past. The way
// forward is the real sets again, live.
//
//   shut -> look (draw the stills) -> back -> forward -> open

import { BOOK } from './course-kit.js';
import { afterJ, CODE, J1, T1, trained } from './programs.js';
import { paintCode } from './coder.js';
import { photo } from './photos.js';
import { ease } from './kit.js';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const up1 = [1, ...Array(15).fill(-1)], down = Array(16).fill(-1), knob1 = (v) => Array.from({ length: 16 }, (_, k) => (k === 13 ? v : 0));
const big = (r, x, w = down.map(() => 0)) => (r.setMode('big'), r.setW(w, 0), r.setX(x));

// Going back, newest first. A picture is a set and a shot, or a photograph.
const BACK = [
  { cam: 'tower:chat', dim: 0.4, set: (r, w) => (w.tower.copies(1, true), w.tower.layers(96, true), w.tower.chat({ n: 17 })) },
  { cam: 'cubes:gpt3', set: (r, w) => w.cubes.upto(3) },
  { cam: 'cubes:alexnet', set: (r, w) => w.cubes.upto(2) },
  { cam: 'tower:tower', set: (r, w) => w.tower.chat({ on: false }) },
  { cam: 'tower:low', set: (r, w) => w.tower.layers(4, true) },
  { img: 'hinton' },
  { cam: 'bowl:wide', set: (r, w) => w.bowl.mode('xor', { a: 0.9, b: 0.9, soft: 1.2 }) },
  { cam: 'bowl:low', set: (r, w) => w.bowl.mode('xor', { a: -1.6, b: 0.5 }) },
  { img: 'widrow' },
  { cam: 'bowl:close', set: (r, w) => w.bowl.mode('bowl', { a: -0.6, b: 1.4, fog: true }) },
  { cam: 'bowl:front', set: (r, w) => w.bowl.mode('bowl', { a: -1.2, b: 2 }) },
  { cam: 'trio:C', set: (r, w) => (w.trio.solve(), w.trio.setX([1, -1])) },
  { cam: 'trio:wide', set: () => {} },
  { img: 'minsky' },
  { cam: 'rig:wide', set: (r) => (r.setMode('small'), r.setW([10, 10], -10), r.setX([1, 1])) },
  { cam: 'mark1:hall', set: (r, w) => w.mark1.runTo(80) },
  { cam: 'mark1:motors', set: () => {} },
  { img: 'mark1' },
  { cam: 'rig:knobs', set: (r) => big(r, T1.x, trained) },
  { cam: 'rig:wide', set: (r) => big(r, J1.x, afterJ) },
  { img: 'turing' },
  { cam: 'chip:row', set: (r, w) => w.chip.row({ name: 'needle', v: 20 }) },
  { cam: 'chip:sky', set: () => {} },
  { img: 'altair' },
  { cam: 'rig:meter', set: (r) => big(r, up1, knob1(30)) },
  { cam: 'rig:turn', set: () => {} },
  { img: 'rosenblatt' },
  { img: 'ibm704' },
  { cam: 'rig:switches', set: (r) => big(r, down) },
  { cam: 'rig:one', set: () => {} },
];

// And forward: what it was all about, in a dozen breaths. `at` runs things part of the
// way through a shot; `move` runs on every frame.
const ON = [
  { ms: 2300, cam: 'rig:one', word: 'One switch.', far: [1.25, 1], set: (r) => big(r, down), at: [[0.5, (r, w, s) => (r.setX(up1), s('click', 1))]] },
  { ms: 1500, cam: 'rig:turn', word: 'One knob.', far: [1.15, 1], turn: [0.3, 0], set: (r) => big(r, up1), at: [[0.2, (r, w, s) => (r.setW(knob1(30)), s('detent', 1))]] },
  { ms: 1300, cam: 'rig:meter', word: 'A needle.', far: [1.1, 0.95], set: (r) => big(r, T1.x), at: [[0.12, (r) => r.setW(trained)]] },
  {
    ms: 1700, cam: 'rig:wide', word: 'Wrong? Nudge.', far: [0.98, 0.86], set: (r) => big(r, BOOK[0].x),
    at: BOOK.map((p, k) => [0.06 + k * 0.23, (r, w, s) => (r.setX(p.x), r.learn(p.t, 10, false), s('detent', 1))]),
  },
  { ms: 1500, word: 'You wrote it yourself.', code: true },
  { ms: 1500, cam: 'mark1:motors', word: 'It nudged itself.', far: [1.3, 1], turn: [-0.25, 0.05], set: (r, w) => w.mark1.runTo(0), move: (k, r, w) => w.mark1.log.length < k * 16 && w.mark1.one() },
  {
    ms: 1500, cam: 'rig:wide', word: 'Two switches broke it.', far: [0.8, 0.95], set: (r) => (r.setMode('small'), r.zero(), r.setX([1, 1])),
    at: [[1, 1], [1, -1], [-1, 1], [-1, -1], [1, 1]].map((x, k) => [0.05 + k * 0.18, (r, w, s) => (r.setX(x), r.learn(x[0] === x[1] ? -1 : 1, 10, true), s('thud', 0.35))]),
  },
  { ms: 1300, cam: 'trio:wide', word: 'Three boards fixed it.', far: [0.8, 1], turn: [-0.3, 0], set: (r, w) => (w.trio.solve(), w.trio.setX([-1, -1])), at: [[0.35, (r, w, s) => (w.trio.setX([1, -1]), s('click', 1))]] },
  { ms: 1500, cam: 'bowl:low', word: 'How wrong? Walk down.', far: [1, 0.8], turn: [0.2, 0], set: (r, w) => w.bowl.mode('bowl', { a: -1.2, b: 2.2, fog: true }), at: [0.1, 0.22, 0.34, 0.46, 0.58, 0.7, 0.82].map((t) => [t, (r, w, s) => (w.bowl.step(0.25), s('step', 0.7))]) },
  { ms: 1500, cam: 'bowl:wide', word: 'Melt the cliffs.', far: [1, 0.84], turn: [-0.2, 0.1], set: (r, w) => w.bowl.mode('xor', { a: -1.6, b: 0.5 }), at: [6, 4, 3, 2.2, 1.7, 1.2].map((v, k) => [0.25 + k * 0.08, (r, w) => w.bowl.soft(v)]) },
  { ms: 1500, cam: 'tower:tower', word: 'Stack it.', far: [0.75, 1], turn: [0.5, 0], set: (r, w) => (w.tower.chat({ on: false }), w.tower.copies(1, true), w.tower.layers(2, true)), move: (k, r, w) => w.tower.layers(Math.round(2 + 94 * Math.min(1, k / 0.75) ** 2), true) },
  { ms: 1400, cam: 'cubes:gpt3', word: '175 billion knobs.', far: [0.5, 1], turn: [0.35, 0], set: (r, w) => w.cubes.upto(3) },
  { ms: 1500, cam: 'tower:chat', word: 'And it answers you.', far: [1.5, 0.95], turn: [0.35, 0], set: (r, w) => (w.tower.layers(96, true), w.tower.chat({ n: 17 })) },
];

// Slow to leave, fast through the middle, slow to arrive.
const fall = (t) => (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 3 / 2);
const mix = (a, b, k) => a + (b - a) * k;
// Eyelids: [time, how far open]. They never close in one go.
const SHUT = [[0, 1.9], [650, 0.42], [1050, 1.05], [1500, 0.2], [1700, 0.34], [2200, 0]];
const OPEN = [[0, 0], [500, 0.36], [780, 0.12], [1700, 1.9]];
const track = (T, t) => {
  for (let k = 1; k < T.length; k++) if (t <= T[k][0]) return mix(T[k - 1][1], T[k][1], ease((t - T[k - 1][0]) / (T[k][0] - T[k - 1][0])));
  return T.at(-1)[1];
};

export function makeFlash({ rig, world, stage, sfx, score, chat }) {
  const el = document.querySelector('#flash'), q = (s) => el.querySelector(s);
  const cv = q('canvas'), g = cv.getContext('2d'), lids = q('.fl-lids'), text = q('.fl-word'), code = q('.fl-code');
  let run = 0, timer = 0, now = () => performance.now();
  const lid = (o) => {
    lids.style.setProperty('--open', o.toFixed(3));
    lids.classList.toggle('shut', o < 0.01);
    document.querySelector('#chatgpt').style.filter = o < 1.8 ? `blur(${Math.max(0, (1.5 - o) * 5).toFixed(1)}px)` : '';
  };
  const words = (t, cls = '') => {
    text.className = `fl-word ${cls}`;
    text.innerHTML = t ? `<span>${t}</span>` : '';
  };

  // ---------- the pictures that rush past ----------
  let W = 0, H = 0, stills = [];
  function size() {
    const w = innerWidth, h = innerHeight, k = Math.min(1, 1100 / Math.max(w, h));
    W = cv.width = Math.round(w * k);
    H = cv.height = Math.round(h * k);
  }
  function frameOf(src, sw, sh, { grey, at, dim } = {}) {
    const c = document.createElement('canvas'), x = c.getContext('2d');
    c.width = W;
    c.height = H;
    const s = Math.max(W / sw, H / sh), [ax, ay] = at || [0.5, 0.5];
    if (grey) {
      x.fillStyle = '#0b0b0d';
      x.fillRect(0, 0, W, H);
    }
    x.drawImage(src, (W - sw * s) * ax, (H - sh * s) * ay, sw * s, sh * s);
    if (grey) {
      // history is black and white, and no brighter than the sets around it
      x.globalCompositeOperation = 'saturation';
      x.fillStyle = '#000';
      x.fillRect(0, 0, W, H);
      dim = 0.34;
    }
    if (dim) {
      x.globalCompositeOperation = 'source-atop';
      x.fillStyle = `rgba(11, 11, 13, ${dim})`;
      x.fillRect(0, 0, W, H);
    }
    // soft edges, so one picture melts into the next
    x.globalCompositeOperation = 'destination-in';
    for (const d of [[W, 0], [0, H]]) {
      const m = x.createLinearGradient(0, 0, ...d);
      m.addColorStop(0, 'transparent');
      m.addColorStop(0.16, '#000');
      m.addColorStop(0.84, '#000');
      m.addColorStop(1, 'transparent');
      x.fillStyle = m;
      x.fillRect(0, 0, W, H);
    }
    return c;
  }
  function draw(s) {
    if (s.img) {
      const p = photo(s.img), im = new Image();
      im.src = p.src;
      const pt = p.at.split(' ').map((v) => parseFloat(v) / 100);
      return im.decode().then(() => frameOf(im, im.naturalWidth, im.naturalHeight, { grey: true, at: pt })).catch(() => null);
    }
    const [name, shot] = s.cam.split(':');
    s.set(rig, world);
    if (name === 'rig') {
      rig.shot(shot, true);
      const c = rig.draw();
      return frameOf(c, c.width, c.height, s);
    }
    world.show(name);
    world.pause(true);
    world.snap();
    world.shot(shot, true);
    const c = world.draw(0.001);
    return frameOf(c, c.width, c.height, s);
  }

  // Falling backwards: the picture you were in shrinks to a point inside the one that
  // came before it. t runs from 0 to 1.
  const STEP = 3;
  let lastU = 0;
  function back(t) {
    const n = stills.length - 1, u = n * fall(t), k = Math.min(n, Math.floor(u)), f = u - k, speed = Math.abs(u - lastU);
    lastU = u;
    g.setTransform(1, 0, 0, 1, 0, 0);
    // What was here a moment ago stays as a streak.
    g.globalAlpha = 1 - Math.min(0.72, speed * 2.2);
    g.fillStyle = '#0b0b0d';
    g.fillRect(0, 0, W, H);
    for (let j = Math.min(n, k + 1); j >= Math.max(0, k - 2); j--) {
      const s = Math.pow(STEP, j - u);
      if (s < 0.02) continue;
      g.setTransform(s, 0, 0, s, W / 2, H / 2);
      g.rotate((j - u) * 0.12);
      g.globalAlpha = Math.min(1, j > k ? 0.35 + f * 0.9 : 1) * (1 - Math.min(0.35, speed));
      g.drawImage(stills[j], -W / 2, -H / 2);
    }
    g.globalAlpha = 1;
    g.setTransform(1, 0, 0, 1, 0, 0);
    if (k !== back.k) {
      back.k = k;
      sfx('type', 1.6);
    }
  }

  // ---------- one shot of the way forward ----------
  function enter(s) {
    const [name, shot] = (s.cam || '').split(':');
    code.classList.toggle('on', !!s.code);
    words(s.word);
    sfx(s === ON[0] ? 'title' : 'step', 0.9);
    s.ran = 0;
    if (!name) return;
    s.set(rig, world);
    rig.snapSettle();
    stage(name);
    if (name !== 'rig') world.snap(), world.pause(false);
    s.by = name === 'rig' ? rig : world;
    s.shot = shot;
  }
  function during(s, k) {
    while (s.at && s.ran < s.at.length && k >= s.at[s.ran][0]) s.at[s.ran++][1](rig, world, sfx);
    s.move?.(k, rig, world);
    const e = calm ? 1 : 1 - (1 - k) ** 2.2;
    s.by?.dolly(s.shot, mix(...(s.far || [1, 1]), e), mix(...(s.turn || [0, 0]), e));
    if (s.code) code.firstElementChild.style.transform = `translateY(${(-k * 46).toFixed(2)}%)`;
  }

  // ---------- the whole thing ----------
  function* reel() {
    // shut
    size();
    words('');
    code.innerHTML = `<pre>${paintCode(CODE.whole.answer)}</pre>`;
    score.cue('silence', 1.4);
    sfx('heartbeat', 0.8);
    let t0 = yield;
    for (let t = 0; t < 2200; t = (yield) - t0) lid(track(SHUT, t));
    lid(0);
    chat(false);
    document.body.classList.add('night');
    // look
    words('Go back to the start.', 'slow');
    sfx('heartbeat', 1);
    t0 = yield;
    stills = [];
    for (const s of calm ? [] : BACK) {
      let c = draw(s);
      if (c?.then) {
        let done = false;
        c.then((x) => ((c = x), (done = true)));
        while (!done) yield;
      }
      if (c) stills.push(c);
      yield;
    }
    while ((yield) - t0 < 1900);
    words('');
    // back
    if (stills.length) {
      lastU = back.k = 0;
      back(0);
      cv.classList.add('on');
      sfx('riser', 1.55);
      t0 = yield;
      for (let t = 0; t < 700; t = (yield) - t0) lid(mix(0, 1.9, ease(t / 700))), back(0.0001);
      t0 = yield;
      for (let t = 0; t < 5200; t = (yield) - t0) back(t / 5200);
      back(1);
      sfx('impact', 0.5);
    }
    lid(1.9);
    stills = [];
    // forward
    for (const s of ON) {
      enter(s);
      if (s === ON[1]) score.cue('triumph', 1);
      cv.classList.remove('on');
      t0 = yield;
      for (let t = 0; t < s.ms; t = (yield) - t0) during(s, t / s.ms);
      during(s, 1);
    }
    // open
    words('');
    code.classList.remove('on');
    lid(0);
    sfx('impact', 0.7);
    score.cue('silence', 0.6);
    t0 = yield;
    while ((yield) - t0 < 900);
    document.body.classList.remove('night');
    chat(true);
    t0 = yield;
    for (let t = 0; t < 1700; t = (yield) - t0) lid(track(OPEN, t));
  }

  function clean() {
    run++;
    clearTimeout(timer);
    cancelAnimationFrame(timer);
    document.body.classList.remove('flashing', 'night');
    el.classList.add('hidden');
    cv.classList.remove('on');
    code.classList.remove('on');
    words('');
    lid(2);
    stills = [];
  }
  return {
    get on() {
      return document.body.classList.contains('flashing');
    },
    // For checking the film frame by frame.
    shots: ON,
    set clock(f) {
      now = f;
    },
    play(done) {
      clean();
      const my = run, it = reel();
      document.body.classList.add('flashing');
      el.classList.remove('hidden');
      it.next();
      const tick = () => {
        if (my !== run) return;
        if (it.next(now()).done) {
          clean();
          return done();
        }
        timer = requestAnimationFrame(tick);
      };
      tick();
    },
    stop() {
      if (this.on) clean();
    },
  };
}
