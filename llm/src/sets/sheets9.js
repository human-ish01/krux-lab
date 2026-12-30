// What chapter 9 draws: on the darkroom's projector screen (light on black) and on the study's blackboard (chalk).
// Every drawing is a function (g, w, h, s). s.k moves it along, from 0 to 1. The numbers come from mind9.js.

import { album, alpha, CATS, mean, messy, normal, rng, static_ } from '../mind9.js';
import { paint } from './darkroom.js';
import { MATH, MONO, SANS } from './ink.js';
import { MINT, PINK, steps } from './sheets6.js';
import { box, head, put, wrap } from './sheets7.js';

const TXT = '#f2e9e4', SOFT = '#a3948c', TEAL = '#5eead4', AMBER = '#ffb547', BLUE = '#6ea8ff', RED = '#ff7b72', LINE = 'rgba(242,233,228,.16)';
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const mid = (g, t, x, y, px, o) => put(g, t, x, y, px, { a: 'center', ...o });
// The album arrives a moment after the page. Until then, a grey square.
const pic = (g, px, x, y, q, edge = LINE) => { if (px) paint(g, px, x, y, q); else (g.fillStyle = '#3a322e'), g.fillRect(x, y, q, q); g.strokeStyle = edge; g.lineWidth = 4; g.strokeRect(x, y, q, q); };
const once = (f) => { let v; return () => (v ||= album.length ? f() : null); };
const MEAN = once(() => mean(CATS)), MESS = once(() => static_(5));
const tip = (g, x0, y0, x1, y1, c, w = 7) => { const a = Math.atan2(y1 - y0, x1 - x0), q = w * 3.6; g.strokeStyle = g.fillStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1 - q * 0.7 * Math.cos(a), y1 - q * 0.7 * Math.sin(a)); g.stroke(); g.beginPath(); g.moveTo(x1, y1); g.lineTo(x1 - q * Math.cos(a - 0.45), y1 - q * Math.sin(a - 0.45)); g.lineTo(x1 - q * Math.cos(a + 0.45), y1 - q * Math.sin(a + 0.45)); g.fill(); };

// ---------------------------------------------------------------- one dot after the other, like writing
export const dotByDot = (g, w, h, s) => {
  const n = 24, q = 740, x = 90, y = 100, c = q / n, done = clamp(s.k) * n * n, face = album[9];
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const at = j * n + i;
    if (at < done && face) { const v = Math.round((face[Math.floor((j + 0.5) * 128 / n) * 128 + Math.floor((i + 0.5) * 128 / n)] + 1) * 127); g.fillStyle = `rgb(${v},${v * 0.98 | 0},${v * 0.95 | 0})`; } else g.fillStyle = at < done + 1 ? AMBER : '#211a18';
    g.fillRect(x + i * c + 1, y + j * c + 1, c - 2, c - 2);
  }
  put(g, 'Dot by dot,', 900, 210, 58, { w: 700 }); put(g, 'left to right', 900, 280, 58, { w: 700 });
  put(g, 'so far', 900, 420, 42, { c: SOFT, w: 600 }); put(g, `${Math.floor(done)} of ${n * n}`, 900, 500, 68, { f: MONO, c: AMBER });
  put(g, 'a phone photo', 900, 640, 42, { c: SOFT, w: 600 }); put(g, '12 million', 900, 720, 68, { f: MONO, c: RED });
};
export const average = (g, w, h, s) => {
  const k = clamp(s.k * 1.1), q = 230;
  CATS.forEach((c, i) => { const x = 90 + (i % 3) * (q + 20), y = i < 3 ? 210 : 470; g.globalAlpha = 1 - 0.55 * k; pic(g, album[c], x + (i > 2 ? 125 : 0), y, q); g.globalAlpha = 1; });
  g.globalAlpha = k; tip(g, 870, 450, 950, 450, SOFT); pic(g, MEAN(), 985, 235, 440, AMBER); mid(g, 'a bit of every cat', 1205, 745, 44, { c: AMBER, w: 600 }); g.globalAlpha = 1;
  put(g, '“A photo of a cat.” Which one?', 90, 110, 50, { w: 700 });
};
// What was on the table that night, more or less.
export const napkin = (g, w, h, s) => {
  const k = clamp(s.k) * 3, INK = '#26324f', hand = (t, x, y, px) => mid(g, t, x, y, px, { f: MATH, it: true, c: INK, w: 600 });
  g.save(); g.translate(w / 2, h / 2); g.rotate(-0.04); box(g, -520, -370, 1040, 740, 10, '#efe9dc'); g.strokeStyle = 'rgba(120,100,80,.25)'; g.lineWidth = 3; g.strokeRect(-490, -340, 980, 680);
  g.strokeStyle = 'rgba(150,90,40,.35)'; g.lineWidth = 12; g.beginPath(); g.arc(330, 210, 105, 0.4, 6.1); g.stroke(); // somebody's beer
  const man = (x) => { g.strokeStyle = INK; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.arc(x, -170, 44, 0, 7); g.moveTo(x, -126); g.lineTo(x, 0); g.moveTo(x - 60, -80); g.lineTo(x + 60, -80); g.moveTo(x, 0); g.lineTo(x - 44, 90); g.moveTo(x, 0); g.lineTo(x + 44, 90); g.stroke(); };
  man(-320); hand('forger', -320, 170, 60);
  g.globalAlpha = clamp(k - 0.3); man(320); hand('detective', 320, 170, 60);
  g.globalAlpha = clamp(k - 1); tip(g, -220, -120, 210, -120, INK, 8); hand('a fake?', 0, -150, 54);
  g.globalAlpha = clamp(k - 2); tip(g, 210, 10, -220, 10, INK, 8); hand('nope. again!', 0, 80, 54);
  g.globalAlpha = 1; g.restore();
};
// The forger and the detective. k: 0 forger works, then the verdict, then both are better.
export const duel = (g, w, h, s) => {
  const k = clamp(s.k) * 6, r = Math.min(5, Math.floor(k)), good = [0, 0.18, 0.36, 0.55, 0.75, 1][r], f = k % 1;
  const man = (x, name, c, role) => { box(g, x, 180, 380, 560, 26, '#1b1513', c); mid(g, name, x + 190, 258, 54, { w: 700, c }); mid(g, role, x + 190, 700, 38, { c: SOFT, w: 600 }); };
  man(90, 'Forger', AMBER, 'makes fakes'); man(w - 470, 'Detective', BLUE, 'spots fakes');
  const face = album[0], px = face && face.map((v, i) => (good < 1 ? v * good + (1 - good) * 0.9 * MESS()[i] : v));
  pic(g, px, 155, 310, 250, AMBER);
  const x = 520 + clamp(f * 1.8) * 260; if (r < 5) { pic(g, px, x, 380, 170); }
  g.globalAlpha = r === 5 ? 1 : clamp(f * 5 - 3);
  mid(g, r === 5 ? 'Real …?' : 'Fake!', w - 280, 460, 76, { w: 700, c: r === 5 ? TEAL : RED }); g.globalAlpha = 1;
  mid(g, `round ${r + 1}`, w / 2, 270, 44, { f: MONO, c: SOFT });
  mid(g, r === 5 ? 'now it looks real' : 'try again', w / 2, 660, 44, { c: SOFT, w: 600 });
};

// ---------------------------------------------------------------- ink in water
const DROPS = (() => { const R = rng(8); return Array.from({ length: 2600 }, () => [normal(R), normal(R), R()]); })();
export const ink = (g, w, h, s) => {
  const k = clamp(s.k), x0 = 330, y0 = 70, W = 860, H = 800, v = g.createLinearGradient(0, y0, 0, y0 + H);
  v.addColorStop(0, '#dfe8ea'); v.addColorStop(1, '#b9c9cd');
  box(g, x0, y0, W, H, 40, v);
  g.save(); g.beginPath(); g.roundRect(x0, y0, W, H, 40); g.clip();
  const sp = 26 + 620 * Math.sqrt(k), fold = (u, a, b) => { const L = b - a; let q = (((u - a) % (2 * L)) + 2 * L) % (2 * L); return a + (q > L ? 2 * L - q : q); };
  g.fillStyle = `rgba(36,48,120,${0.62 - 0.40 * k})`;
  for (const [a, b, c] of DROPS) { g.beginPath(); g.arc(fold(x0 + W / 2 + a * sp, x0, x0 + W), fold(y0 + 190 + b * sp + 240 * k, y0, y0 + H), 7 + 5 * c, 0, 7); g.fill(); }
  g.restore();
};

// ---------------------------------------------------------------- the homework, and how it is used
export const twoWays = (g, w, h, s) => {
  const k = clamp(s.k), face = album[7], mess = MESS(), q = 250, m = (t) => face && messy(face, mess, t);
  put(g, 'Training', 80, 100, 54, { w: 700, c: AMBER });
  pic(g, face, 80, 140, q); mid(g, '+', 372, 290, 84, { c: SOFT }); pic(g, mess?.map((v) => v * 0.5), 415, 140, q); tip(g, 690, 265, 770, 265, SOFT); pic(g, m(0.55), 795, 140, q);
  put(g, '“Which static', 1090, 240, 50, { f: MATH, it: true, w: 500 }); put(g, 'did I add?”', 1090, 305, 50, { f: MATH, it: true, w: 500 });
  g.globalAlpha = clamp(k * 3); g.fillStyle = LINE; g.fillRect(80, 440, w - 160, 3);
  put(g, 'Use', 80, 535, 54, { w: 700, c: TEAL }); g.globalAlpha = 1;
  [1, 0.75, 0.55, 0.3, 0].forEach((t, i) => { const a = clamp(k * 6 - i - 0.6); if (!a) return; g.globalAlpha = a; pic(g, m(t), 80 + i * 285, 580, 220); if (i) tip(g, 80 + i * 285 - 56, 690, 80 + i * 285 - 10, 690, TEAL, 6); g.globalAlpha = 1; });
};

// ---------------------------------------------------------------- a picture with two dots
export const twoDots = (of) => (g, w, h) => {
  const [x, y] = of(), c = (v) => { const q = Math.round(clamp(v / 2 + 0.5) * 255); return `rgb(${q},${q},${q})`; };
  g.fillStyle = c(x); g.fillRect(360, 170, 400, 400); g.fillStyle = c(y); g.fillRect(760, 170, 400, 400);
  g.strokeStyle = TEAL; g.lineWidth = 8; g.strokeRect(360, 170, 800, 400);
  mid(g, x.toFixed(1), 560, 680, 74, { f: MONO }); mid(g, y.toFixed(1), 960, 680, 74, { f: MONO });
  mid(g, 'A whole picture. Two numbers.', w / 2, 800, 48, { c: SOFT, w: 600 });
};

// ---------------------------------------------------------------- how long it takes
export const bill = (g, w, h, s) => {
  const k = clamp(s.k);
  head(g, 'Drawing 50,000 stamp-sized pictures', w);
  put(g, 'The forger', 80, 260, 50, { w: 700, c: AMBER }); box(g, 80, 300, 8, 84, 4, AMBER); put(g, 'under a minute', 120, 360, 50, { f: MONO });
  put(g, 'Cleaning up static, 1,000 steps each', 80, 520, 50, { w: 700, c: RED }); box(g, 80, 560, 8 + (w - 168) * k, 84, 8, RED);
  put(g, `${Math.round(20 * k)} hours`, 80, 750, 90, { f: MONO, w: 600, c: k > 0.95 ? RED : TXT });
};

// ---------------------------------------------------------------- words and pictures on one map
const PAIRS = [[0, 'a cat'], [6, 'a pug'], [9, 'a fox'], [7, 'a husky']];
export const twins = (g, w, h, s) => {
  const k = clamp(s.k), c = 150, x0 = 640, y0 = 260;
  PAIRS.forEach(([f, t], i) => { pic(g, album[f], x0 + i * c + 6, 96, c - 12); put(g, `“${t}”`, x0 - 30, y0 + i * c + 92, 50, { a: 'right', f: MATH, it: true }); });
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const on = i === j, a = on ? 0.12 + 0.88 * k : 0.40 * (1 - k) + 0.06; g.globalAlpha = a; box(g, x0 + i * c + 6, y0 + j * c + 6, c - 12, c - 12, 14, on ? TEAL : '#c9a392'); g.globalAlpha = 1; }
  mid(g, k > 0.5 ? 'partners close, strangers far' : 'who belongs to whom?', x0 + 2 * c, 905, 42, { c: SOFT, w: 600 });
};
export const hat = (g, w, h, s) => {
  const k = clamp(s.k), man = (x, on) => { box(g, x, 170, 260, 300, 20, '#2a211e', LINE); g.fillStyle = '#e8c9a8'; g.beginPath(); g.arc(x + 130, 345, 66, 0, 7); g.fill(); g.beginPath(); g.ellipse(x + 130, 480, 100, 62, 0, Math.PI, 0); g.fillStyle = BLUE; g.fill(); g.fillStyle = '#2a211e'; for (const d of [-24, 24]) { g.beginPath(); g.arc(x + 130 + d, 340, 7, 0, 7); g.fill(); } g.strokeStyle = '#2a211e'; g.lineWidth = 5; g.beginPath(); g.arc(x + 130, 358, 26, 0.3, Math.PI - 0.3); g.stroke(); if (on) { g.fillStyle = AMBER; g.fillRect(x + 80, 222, 100, 72); g.fillRect(x + 46, 284, 168, 18); } };
  man(80, true); mid(g, '−', 390, 345, 90, { c: SOFT }); man(440, false); mid(g, '=', 750, 345, 90, { c: SOFT }); mid(g, '?', 880, 360, 130, { c: TEAL, w: 700 });
  put(g, 'closest words', 80, 575, 42, { c: SOFT, w: 600 });
  [['hat', 0.1652], ['cap', 0.1129], ['helmet', 0.1064]].forEach(([t, v], i) => { const a = clamp(k * 3 - i), y = 610 + i * 100; g.globalAlpha = a; put(g, t, 300, y + 58, 56, { a: 'right', w: 700, c: i ? TXT : TEAL }); box(g, 330, y + 10, (v / 0.17) * 900 * a, 62, 10, i ? '#6b564c' : TEAL); put(g, v.toFixed(3), 350 + (v / 0.17) * 900, y + 58, 46, { f: MONO, c: SOFT }); g.globalAlpha = 1; });
};

// ---------------------------------------------------------------- a tree in the desert. tree: 0 none, 1 there. fried: too much push
export const desert = ({ tree = 0, fried = 0, note = '', ask = true, shade = 1 } = {}) => (g, w, h, s) => {
  const x = 260, y = ask ? 150 : 90, W = 1000, H = 640, t = typeof tree === 'function' ? tree() : tree, f = typeof fried === 'function' ? fried() : fried;
  if (ask) mid(g, '“a tree in the desert”', w / 2, 100, 56, { f: MATH, it: true });
  g.save(); g.beginPath(); g.rect(x, y, W, H); g.clip();
  g.filter = f ? `saturate(${1 + f * 3}) contrast(${1 + f * 0.9})` : 'none';
  let v = g.createLinearGradient(0, y, 0, y + H * 0.6); v.addColorStop(0, '#6d9cc4'); v.addColorStop(1, '#efd2a6'); g.fillStyle = v; g.fillRect(x, y, W, H);
  g.fillStyle = '#fff3d0'; g.beginPath(); g.arc(x + 800, y + 130, 46, 0, 7); g.fill();
  const dune = (b, a, p, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x, y + H); for (let i = 0; i <= 50; i++) g.lineTo(x + (W * i) / 50, y + b + a * Math.sin(i / 9 + p) + a * 0.4 * Math.sin(i / 4 + p * 2)); g.lineTo(x + W, y + H); g.fill(); };
  dune(350, 34, 0.6, '#d9a868'); dune(420, 30, 2.6, '#c98f50');
  g.fillStyle = `rgba(70,36,20,${0.5 * shade})`; g.beginPath(); g.ellipse(x + 390, y + 545, 210, 26, -0.05, 0, 7); g.fill(); // the shadow of something
  if (t > 0) {
    const bx = x + 560, by = y + 535; g.globalAlpha = clamp(t);
    g.strokeStyle = '#4a2f1e'; g.lineCap = 'round';
    const branch = (px, py, a, l, q) => { const ex = px + l * Math.cos(a), ey = py - l * Math.sin(a); g.lineWidth = q; g.beginPath(); g.moveTo(px, py); g.lineTo(ex, ey); g.stroke(); if (l > 34) { branch(ex, ey, a + 0.5, l * 0.72, q * 0.65); branch(ex, ey, a - 0.42, l * 0.76, q * 0.65); } else { g.fillStyle = '#4f7a3a'; g.beginPath(); g.arc(ex, ey, 34, 0, 7); g.fill(); } };
    branch(bx, by, 1.6, 122, 26);
    g.globalAlpha = 1;
  }
  g.filter = 'none'; g.restore();
  g.strokeStyle = LINE; g.lineWidth = 4; g.strokeRect(x, y, W, H);
  if (note) mid(g, typeof note === 'function' ? note() : note, w / 2, 870, 50, { c: SOFT, w: 600 });
};
export const dont = (g, w, h, s) => {
  head(g, 'Please, none of this', w);
  const L = ['extra fingers', 'blurry details', 'bad hands', 'a messy background', 'three legs', 'walking backwards'], k = clamp(s.k) * L.length;
  L.forEach((t, i) => { g.globalAlpha = clamp(k - i); const y = 240 + i * 118; put(g, '✕', 90, y, 60, { c: RED, w: 700 }); put(g, t, 190, y, 64, { w: 600, c: i === 5 ? AMBER : TXT }); g.globalAlpha = 1; });
};

// ---------------------------------------------------------------- one machine writes in order, the other cleans up a whole page
const PAGE = 'Static is only a mess you have not read yet. Look at all of it at once, fix the words you are sure of, and look again. After a few looks, a page is there.';
export const pageAtOnce = (g, w, h, s) => {
  const R = rng(3), k = clamp(s.k), A = 'abcdefghijklmnopqrstuvwxyz';
  head(g, 'A whole page out of a mess', w);
  g.font = `500 62px ${MONO}`;
  let y = 250;
  for (const l of wrap(g, PAGE, w - 180)) { let x = 90; for (const c of l) { const at = 0.1 + 0.85 * R(), ok = k > at; put(g, c === ' ' ? ' ' : ok ? c : A[Math.floor((R() * 26 + k * 60) % 26)], x, y, 62, { f: MONO, c: ok ? TEAL : '#6b564c' }); x += g.measureText('m').width; } y += 98; }
};
// Frames of a film, all of them coming up together.
export const film = (g, w, h, s) => {
  const k = clamp(s.k), t = (1 - k) * 0.95, n = 5, q = 262, a = album[9], b = MESS();
  head(g, 'Every frame at once', w);
  for (let i = 0; i < n; i++) { const x = 80 + i * (q + 14); g.fillStyle = '#0b0908'; g.fillRect(x - 7, 300, q + 14, 400); for (let j = 0; j < 6; j++) { g.fillStyle = '#4c3f39'; g.fillRect(x + j * 45 + 6, 318, 24, 18); g.fillRect(x + j * 45 + 6, 664, 24, 18); } g.save(); g.beginPath(); g.rect(x, 356, q, 288); g.clip(); if (a) paint(g, messy(a, b, t), x - 30 + i * 7, 340, 320); g.restore(); }
};

// ---------------------------------------------------------------- the boards
const I = (t, c) => ({ t, it: true, ...(c ? { c } : {}) }), low = (t, c) => ({ t, low: true, ...(c ? { c } : {}) });
export const mix9 = (n) => (g, w, h, s) => steps(g, w, h, [
  'keep some of the picture,\nadd some static',
  'messy = some · picture + some · static',
  [I('x'), low('t'), ' = √', I('ᾱ', MINT), low('t', MINT), I(' x'), low('0'), ' + √(1 − ', I('ᾱ', MINT), low('t', MINT), ')', I(' ε', PINK)],
], n, s);
export const loss9 = (n) => (g, w, h, s) => steps(g, w, h, [
  'how far is its guess\nfrom the static I added?',
  '(static − guess)², over all dots',
  [I('L'), ' = |', I('ε', PINK), ' − ', I('ε', MINT), low('θ', MINT), '(', I('x'), low('t'), ', ', I('t'), ')|', { t: '2', up: true }],
], n, s);
export const push9 = (n) => (g, w, h, s) => steps(g, w, h, [
  'start without the word,\nthen push towards it',
  'guess = without + push · (with − without)',
  [I('ε'), '′ = ', I('ε'), low('∅'), ' + ', I('w', MINT), ' (', I('ε', PINK), low('c', PINK), ' − ', I('ε'), low('∅'), ')'],
], n, s);
