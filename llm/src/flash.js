// The end of a chapter, the way films do it. You close your eyes, everything you did
// runs backwards, faster and faster, down to the first switch. Then it plays forward
// once, in a few seconds, and you open your eyes.
//
// Nothing here is a recording. While the eyes are shut every set is drawn once, at the
// size of the reader's own screen, and those pictures are what rushes past. The way
// forward is the real sets again, live.
//
//   shut -> look (draw the stills) -> back -> forward -> open

import { paintCode } from './coder.js';
import { REELS } from './reels.js';
import { photo } from './photos.js';
import { ease } from './kit.js';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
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
  let run = 0, timer = 0, now = () => performance.now(), R = REELS.perceptron;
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
    sfx(s === R.on[0] ? 'title' : 'step', 0.9);
    s.ran = 0;
    if (!name) return;
    s.set(rig, world);
    rig.snapSettle();
    stage(name);
    if (name !== 'rig') world.snap(), world.pause(false);
    s.by = name === 'rig' ? rig : world;
    s.shot = shot;
    during(s, 0); // the camera is there before the first picture is drawn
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
    code.innerHTML = `<pre>${paintCode(R.code)}</pre>`;
    score.cue('silence', 1.4);
    sfx('heartbeat', 0.8);
    let t0 = yield;
    for (let t = 0; t < 2200; t = (yield) - t0) lid(track(SHUT, t));
    lid(0);
    if (R.chat) chat(false);
    document.body.classList.add('night');
    // look
    words('Go back to the start.', 'slow');
    sfx('heartbeat', 1);
    t0 = yield;
    stills = [];
    for (const s of calm ? [] : R.back) {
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
    for (const s of R.on) {
      enter(s);
      if (s === R.on[1]) score.cue('triumph', 1);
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
    if (R.chat) document.body.classList.remove('night'), chat(true);
    else R.open(world, stage);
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
    get shots() {
      return R.on;
    },
    set clock(f) {
      now = f;
    },
    play(name, done) {
      clean();
      R = REELS[name];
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
