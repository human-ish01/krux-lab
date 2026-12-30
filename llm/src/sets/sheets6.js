// What chapter 6 draws on the study's blackboard (chalk) and on its graph paper (ink and pencil).
// Every drawing is a function (g, w, h, s) for the study page. s.k moves it along, from 0 to 1 (or 2).
// The numbers come from scale6.js: our own run, and the digit reader.

import { BIG, CLOUD, chin, FIT, GOPHER, MODELS, NAMES, RUN_WRITES, SMALL } from '../scale6.js';
import { MATH, MONO, SANS } from './ink.js';

export const CHALK = 'rgba(240,241,233,.94)', DIM = 'rgba(240,241,233,.42)', PINK = 'rgba(255,170,160,.95)', MINT = 'rgba(160,240,215,.95)';
const INK = '#23232b', PENCIL = '#5d5a55', RED = '#b3211b', BLUE = '#1c3f8f';
export const HUE = ['#6a3d9a', '#4b4fb6', '#2f6fb8', '#1c8a86', '#2d8a4b', '#9c7f10', '#c25a14'];
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ease = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);

// ---------------------------------------------------------------- words for big numbers
export function words(x) {
  const u = [[1e18, 'million trillion'], [1e15, 'thousand trillion'], [1e12, 'trillion'], [1e9, 'billion'], [1e6, 'million'], [1e3, 'thousand']];
  for (const [v, n] of u) if (x >= v) { const q = x / v; return `${q >= 100 ? Math.round(q) : q >= 10 ? Math.round(q) : q.toFixed(1).replace(/\.0$/, '')} ${n}`; }
  return String(Math.round(x));
}
export const times = (x) => (x >= 1000 ? Math.round(x / 100) * 100 : Math.round(x)).toLocaleString('en-US');

// ---------------------------------------------------------------- chalk
export function write(g, text, x, y, px, { align = 'center', colour = CHALK, italic = false, font = MATH, weight = 400 } = {}) {
  g.font = `${italic ? 'italic ' : ''}${weight} ${px}px ${font}`;
  g.fillStyle = colour; g.textAlign = align; g.textBaseline = 'middle';
  g.fillText(text, x, y);
  return g.measureText(text).width;
}
// A formula made of pieces: plain, italic, raised (power) and small (index). Centred on x.
export function formula(g, parts, x, y, px, colour = CHALK) {
  const pieces = parts.map((p) => (typeof p === 'string' ? { t: p } : p));
  const size = (p) => (p.up || p.low ? px * 0.6 : px);
  const font = (p) => `${p.it ? 'italic ' : ''}400 ${size(p)}px ${MATH}`;
  let total = 0;
  for (const p of pieces) { g.font = font(p); total += g.measureText(p.t).width + (p.gap ?? 0); }
  let at = x - total / 2;
  g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  for (const p of pieces) {
    g.font = font(p); g.fillStyle = p.c || colour;
    g.fillText(p.t, at, y + (p.up ? -px * 0.42 : p.low ? px * 0.2 : 0));
    at += g.measureText(p.t).width + (p.gap ?? 0);
  }
  return total;
}
export function arrow(g, x0, y0, x1, y1, colour = CHALK, w = 5) {
  g.strokeStyle = colour; g.lineWidth = w; g.lineCap = 'round';
  g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
  const a = Math.atan2(y1 - y0, x1 - x0);
  g.beginPath(); g.moveTo(x1, y1); g.lineTo(x1 - 26 * Math.cos(a - 0.4), y1 - 26 * Math.sin(a - 0.4)); g.moveTo(x1, y1); g.lineTo(x1 - 26 * Math.cos(a + 0.4), y1 - 26 * Math.sin(a + 0.4)); g.stroke();
}
// The steps of a "say it shorter" board: the newest is big, the ones before it smaller and fainter above.
export function steps(g, w, h, list, n, s) {
  const tall = s?.tall, top = h * 0.16;
  list.slice(0, n).forEach((f, i) => {
    const y = top + i * 92;
    if (typeof f === 'string') write(g, f, w / 2, y, tall ? 38 : 44, { colour: DIM, italic: true });
    else formula(g, f, w / 2, y + 16, 50, DIM);
  });
  const f = list[n], y = Math.max(h * 0.58, top + n * 92 + 150);
  if (typeof f === 'string') {
    const lines = f.split('\n');
    lines.forEach((l, i) => write(g, l, w / 2, y + (i - (lines.length - 1) / 2) * 92, tall ? 62 : 72, { italic: true }));
  } else formula(g, f, w / 2, y + 40, 128);
}

// GPT-4's chart, as a sketch with no numbers: small runs, a line, and the giant's guess.
export const gpt4 = (on) => (g, w, h) => {
  const x0 = 300, x1 = 1820, y0 = 180, y1 = 860;
  arrow(g, x0, y1, x1 + 60, y1); arrow(g, x0, y1, x0, y0 - 50);
  write(g, 'how much computing  →', (x0 + x1) / 2, y1 + 70, 44, { italic: true, colour: DIM });
  g.save(); g.translate(x0 - 70, (y0 + y1) / 2); g.rotate(-Math.PI / 2); write(g, 'score  (lower is better)', 0, 0, 44, { italic: true, colour: DIM }); g.restore();
  const f = (u) => y0 + 80 + 520 * Math.pow(1 - u, 2.2) * 0.8 + 60;
  g.setLineDash([22, 18]); g.strokeStyle = DIM; g.lineWidth = 5;
  g.beginPath(); for (let u = 0; u <= 1.001; u += 0.01) g.lineTo(x0 + 60 + u * (x1 - x0 - 120), f(u)); g.stroke(); g.setLineDash([]);
  [0.02, 0.1, 0.18, 0.27, 0.36, 0.45, 0.53].forEach((u, i) => { g.fillStyle = CHALK; g.beginPath(); g.arc(x0 + 60 + u * (x1 - x0 - 120), f(u) + (i % 2 ? 6 : -5), 13, 0, 7); g.fill(); });
  write(g, 'small machines', x0 + 420, f(0.25) - 150, 44, { italic: true });
  const gx = x0 + 60 + (x1 - x0 - 120), gy = f(1);
  g.strokeStyle = PINK; g.lineWidth = 5; g.beginPath(); g.arc(gx, gy, 34, 0, 7); g.stroke();
  write(g, 'the giant', gx - 40, gy - 110, 48, { italic: true, colour: PINK, align: 'right' });
  if (on) { g.fillStyle = MINT; g.beginPath(); g.arc(gx, gy, 18, 0, 7); g.fill(); write(g, 'GPT-4', gx - 40, gy + 70, 48, { colour: MINT, align: 'right' }); }
};

export const loss = (n) => (g, w, h, s) => steps(g, w, h, [
  'The score: how surprised you were\nby every real word, on average',
  ['surprise  =  − ln ( ', { t: 'the bet on the real word', it: true }, ' )'],
  [{ t: 'L', it: true }, '  =  average of   − ln ', { t: 'p', it: true }, '(real word)'],
  [{ t: 'L', it: true }, '  =  − ', { t: '1', gap: 4 }, '/', { t: 'n', it: true, gap: 14 }, 'Σ ', { t: ' ln ' }, { t: 'p', it: true }, '(', { t: 'x', it: true }, { t: 'i', it: true, low: true }, ')'],
], n, s);

const sig = (x, d = 3) => Number(x.toPrecision(d)).toString();
export const power = (n) => (g, w, h, s) => steps(g, w, h, [
  'The score = some number × the computing,\nto a small minus power',
  [{ t: 'L', it: true }, '  =  ', { t: 'a', it: true }, ' × ', { t: 'C', it: true }, { t: ' −b', up: true, it: true }],
  [{ t: 'L', it: true }, '  =  ' + sig(FIT.plain.a) + ' × ', { t: 'C', it: true }, { t: ' ' + sig(FIT.plain.b), up: true }],
], n, s);

export const chinF = [
  'score = the floor\n+ a bit for a small brain + a bit for too little reading',
  [{ t: 'L', it: true }, ' = ', { t: 'E', it: true }, ' + ', { t: 'A', it: true }, ' / ', { t: 'N', it: true }, { t: 'α', up: true, it: true }, ' + ', { t: 'B', it: true }, ' / ', { t: 'D', it: true }, { t: 'β', up: true, it: true }],
  [{ t: 'L', it: true }, ' = 1.69 + 406.4 / ', { t: 'N', it: true }, { t: '0.34', up: true }, ' + 410.7 / ', { t: 'D', it: true }, { t: '0.28', up: true }],
];
export const chin6 = (n) => (g, w, h, s) => steps(g, w, h, chinF, n, s);
export { chin6 as chin };

// The formula with your own knobs and reading in it.
export const live = (N, D) => (g, w, h) => {
  formula(g, chinF[2], w / 2, h * 0.2, 64, DIM);
  const a = 406.4 / N ** 0.34, b = 410.7 / D ** 0.28, L = chin(N, D), win = GOPHER.beats(N, D), money = (N * D) / (GOPHER.N * GOPHER.D);
  write(g, `N = ${words(N)} knobs      D = ${words(D)} words`, w / 2, h * 0.38, 54, { italic: true });
  formula(g, [{ t: 'L', it: true }, ` = 1.69 + ${a.toFixed(3)} + ${b.toFixed(3)} = `, { t: L.toFixed(3), c: win ? MINT : CHALK }], w / 2, h * 0.6, 92);
  write(g, `Gopher: ${GOPHER.score.toFixed(3)}        money: ${money.toFixed(2)} × Gopher's`, w / 2, h * 0.8, 50, { colour: money > 1.0001 ? PINK : DIM, italic: true });
};

export const einstein = (g, w, h) => {
  write(g, 'Einstein\'s first name is …', w / 2, h * 0.15, 70, { italic: true });
  ['… not John.', '… approximately Alpert.', '… derived from the Germanic Adalbert.', '… universally known.', '… Eduard.  (his second son\'s)'].forEach((t, i) => write(g, t, w * 0.2, h * 0.32 + i * 128, 58, { align: 'left', colour: i === 4 ? DIM : CHALK }));
};

// Real digits from the kept-back set, and random ones.
function digit(g, px, x, y, size, colour = CHALK) {
  const c = size / 8;
  g.strokeStyle = DIM; g.lineWidth = 2; g.strokeRect(x, y, size, size);
  for (let i = 0; i < 64; i++) if (px[i] > 0) { g.globalAlpha = px[i] / 16; g.fillStyle = colour; g.fillRect(x + (i % 8) * c + 2, y + Math.floor(i / 8) * c + 2, c - 4, c - 4); }
  g.globalAlpha = 1;
}
const SHOW = [0, 1, 2, 3, 4, 5].map((d) => CLOUD.labels.indexOf(d));
export const digits = (rolls = 0) => (g, w, h) => {
  write(g, 'real', 250, 160, 52, { italic: true, colour: DIM });
  SHOW.forEach((k, i) => digit(g, CLOUD.digits[k], 160 + (i % 3) * 230, 230 + Math.floor(i / 3) * 260, 200));
  if (!rolls) return;
  write(g, 'yours, 64 random dots', 1480, 160, 52, { italic: true, colour: DIM });
  let s = 7 + rolls * 101; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let j = 0; j < Math.min(rolls, 6); j++) { const px = Array.from({ length: 64 }, () => Math.floor(r() * 17)); digit(g, px, 1050 + (j % 3) * 260, 230 + Math.floor(j / 3) * 260, 220, j === rolls - 1 ? PINK : CHALK); }
};

// A bent sheet in a room of three dots: x3 = 1 + cos(x2). Everything real is on it.
export const bent = (g, w, h) => {
  const O = [w * 0.32, h * 0.8], X = [1, -0.32], Y = [0.92, 0.18], Z = [0, -1];
  const P = (a, b, c) => [O[0] + (a * X[0] + b * Y[0] + c * Z[0]) * 330, O[1] + (a * X[1] + b * Y[1] + c * Z[1]) * 330];
  [[1.9, 0, 0, 'x₁'], [0, 2.4, 0, 'x₂'], [0, 0, 2.1, 'x₃']].forEach(([a, b, c, t]) => { const p = P(a, b, c); arrow(g, ...O, ...p, DIM, 4); write(g, t, p[0] + 34, p[1] - 10, 52, { italic: true, colour: DIM }); });
  g.strokeStyle = CHALK; g.lineWidth = 3;
  for (let i = 0; i <= 8; i++) { g.beginPath(); for (let j = 0; j <= 40; j++) { const b = j / 40 * 2.2, a = i / 8 * 1.6, p = P(a, b, (1 + Math.cos(b * 2.6)) * 0.55); j ? g.lineTo(...p) : g.moveTo(...p); } g.stroke(); }
  for (let j = 0; j <= 10; j++) { g.beginPath(); for (let i = 0; i <= 20; i++) { const b = j / 10 * 2.2, a = i / 20 * 1.6, p = P(a, b, (1 + Math.cos(b * 2.6)) * 0.55); i ? g.lineTo(...p) : g.moveTo(...p); } g.stroke(); }
  let s = 3; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let k = 0; k < 60; k++) { const a = r() * 1.6, b = r() * 2.2, p = P(a, b, (1 + Math.cos(b * 2.6)) * 0.55); g.fillStyle = MINT; g.beginPath(); g.arc(...p, 8, 0, 7); g.fill(); }
  for (let k = 0; k < 9; k++) { const p = P(r() * 1.8, r() * 2.3, r() * 2); g.fillStyle = PINK; g.beginPath(); g.arc(...p, 8, 0, 7); g.fill(); }
  formula(g, [{ t: 'x', it: true }, { t: '3', low: true }, ' = 1 + cos ', { t: 'x', it: true }, { t: '2', low: true }], w * 0.78, h * 0.3, 70);
  write(g, 'real ones: on the sheet', w * 0.78, h * 0.47, 46, { colour: MINT, italic: true });
  write(g, 'random ones: anywhere', w * 0.78, h * 0.57, 46, { colour: PINK, italic: true });
};

export const gap = (n) => (g, w, h, s) => steps(g, w, h, [
  'the gap = the size of the sheet,\nshared out between all the examples, in d directions',
  [{ t: 's', it: true }, '  =  ', { t: 'L', it: true }, ' · ', { t: 'D', it: true }, { t: ' −1/d', up: true, it: true }],
  ['mistakes  ∝  ', { t: 's', it: true }, { t: '2', up: true }, '  ∝  ', { t: 'D', it: true }, { t: ' −2/d', up: true, it: true }],
  ['loss  ∝  ', { t: 'D', it: true }, { t: ' −4/d', up: true, it: true }],
], n, s);

export const dims = (g, w, h) => {
  write(g, 'the slope for data, measured in 2020:  0.095', w / 2, h * 0.18, 56, { italic: true });
  formula(g, ['0.095  ≥  4 / ', { t: 'd', it: true }, '     so     ', { t: 'd', it: true }, '  ≥  42'], w / 2, h * 0.45, 96);
  write(g, 'measured another way:   d ≈ 100', w / 2, h * 0.72, 62, { colour: MINT, italic: true });
};

// ---------------------------------------------------------------- the graph paper
const PAPER = { l: 190, r: 70, t: 110, b: 150 };
// An axis that is plain at k = 0 and stretched (powers of ten) at k = 1.
// From a plain ruler (k = 0) to a ruler where every step is ten times more (k = 1). A ruler that starts at 0
// has no log end, so the log part starts at a ten-thousandth of the top.
function axis(lo, hi, k) {
  const lin = (v) => (v - lo) / (hi - lo);
  if (k <= 0) return lin;
  const l0 = lo > 0 ? lo : hi * 1e-4, L0 = Math.log10(l0), L1 = Math.log10(hi);
  const lg = (v) => (Math.log10(Math.max(v, l0 * 1e-3)) - L0) / (L1 - L0);
  return k >= 1 ? lg : (v) => (1 - k) * lin(v) + k * lg(v);
}
function frame(g, w, h, { x, y, kx = 0, ky = 0, xl, yl, title }) {
  const fx = axis(...x, kx), fy = axis(...y, ky), X = (v) => PAPER.l + fx(v) * (w - PAPER.l - PAPER.r), Y = (v) => h - PAPER.b - fy(v) * (h - PAPER.t - PAPER.b);
  g.strokeStyle = PENCIL; g.lineWidth = 3;
  g.beginPath(); g.moveTo(PAPER.l, PAPER.t - 20); g.lineTo(PAPER.l, h - PAPER.b); g.lineTo(w - PAPER.r + 20, h - PAPER.b); g.stroke();
  g.fillStyle = PENCIL; g.font = `500 30px ${MONO}`;
  const ticks = (lo, hi, k, put) => {
    const a = Math.ceil(Math.log10(lo)), b = Math.floor(Math.log10(hi));
    if (k > 0.02) for (let e = a; e <= b; e++) put(10 ** e, `10${sup(e)}`, k);
    if (k < 0.98) { const st = nice((hi - lo) / 5); for (let v = Math.ceil(lo / st) * st; v <= hi; v += st) put(v, short(v), 1 - k); }
  };
  ticks(...x, kx, (v, t, a) => { g.globalAlpha = a; g.textAlign = 'center'; g.fillRect(X(v) - 1.5, h - PAPER.b, 3, 14); g.fillText(t, X(v), h - PAPER.b + 46); });
  ticks(...y, ky, (v, t, a) => { g.globalAlpha = a; g.textAlign = 'right'; g.fillRect(PAPER.l - 14, Y(v) - 1.5, 14, 3); g.fillText(t, PAPER.l - 22, Y(v) + 10); });
  g.globalAlpha = 1;
  g.font = `500 34px ${SANS}`; g.fillStyle = INK; g.textAlign = 'center';
  if (xl) g.fillText(xl, (PAPER.l + w - PAPER.r) / 2, h - 40);
  if (yl) { g.save(); g.translate(56, (PAPER.t + h - PAPER.b) / 2); g.rotate(-Math.PI / 2); g.fillText(yl, 0, 0); g.restore(); }
  if (title) { g.font = `600 40px ${SANS}`; g.textAlign = 'left'; g.fillText(title, PAPER.l + 20, PAPER.t - 40); }
  return { X, Y };
}
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹', sup = (e) => (e < 0 ? '⁻' : '') + String(Math.abs(e)).split('').map((d) => SUP[d]).join('');
const nice = (x) => { const e = 10 ** Math.floor(Math.log10(x)), m = x / e; return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * e; };
const short = (v) => (v >= 1e15 ? `${+(v / 1e15).toPrecision(2)}P` : v >= 1e12 ? `${+(v / 1e12).toPrecision(2)}T` : v >= 1e9 ? `${+(v / 1e9).toPrecision(2)}G` : v >= 1e6 ? `${+(v / 1e6).toPrecision(2)}M` : v >= 1e3 ? `${+(v / 1e3).toPrecision(2)}k` : `${+v.toPrecision(3)}`);
const dot = (g, x, y, r, c, fill = true) => { g.beginPath(); g.arc(x, y, r, 0, 7); if (fill) (g.fillStyle = c), g.fill(); else (g.strokeStyle = c), (g.lineWidth = 4), g.stroke(); };

const SIX = MODELS.slice(0, 6);
// The seven machines: knobs, and how much each one reads.
export const sizes = (n) => (g, w, h) => {
  g.fillStyle = INK; g.font = `600 44px ${SANS}`; g.textAlign = 'left'; g.fillText('Our seven machines', 120, 110);
  g.font = `500 32px ${SANS}`; g.fillStyle = PENCIL; g.fillText('knobs', 470, 190); if (n) g.fillText('words read', 1090, 190);
  const top = Math.log10(BIG.D);
  MODELS.forEach((m, i) => {
    const y = 250 + i * 122;
    g.fillStyle = HUE[i]; g.font = `700 40px ${MONO}`; g.fillText(`No. ${i + 1}`, 120, y + 40);
    const bar = (v, x0, wmax) => Math.max(8, ((Math.log10(v) - 4.5) / (top - 4.5)) * wmax);
    g.fillRect(470, y + 8, bar(m.N, 470, 520), 44);
    g.fillStyle = INK; g.font = `500 32px ${MONO}`; g.fillText(words(m.N), 470 + bar(m.N, 470, 520) + 16, y + 42);
    if (n) { g.fillStyle = HUE[i]; g.globalAlpha = 0.45; g.fillRect(1090, y + 8, bar(m.D, 1090, 340), 44); g.globalAlpha = 1; g.fillStyle = INK; g.fillText(words(m.D), 1090 + bar(m.D, 1090, 340) + 16, y + 42); }
    if (i === 6) { g.fillStyle = RED; g.font = `500 30px ${SANS}`; g.fillText('← in the envelope', 120, y + 88); }
  });
};

// Six training runs, on plain paper. s.k is how far along they are.
export const curves = () => (g, w, h, s) => {
  const Dmax = SIX[5].D, { X, Y } = frame(g, w, h, { x: [0, Dmax], y: [0, 8], xl: 'words read', yl: 'score (lower is better)', title: 'Six machines learning' });
  SIX.forEach((m, i) => {
    const upto = m.D * ease(clamp(s.k)), pts = m.curve.filter(([t]) => t <= upto);
    g.strokeStyle = HUE[i]; g.lineWidth = 5; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(X(0), Y(Math.log(2048))); pts.forEach(([t, l]) => g.lineTo(X(t), Y(l))); g.stroke();
    if (pts.length) { const [t, l] = pts.at(-1); dot(g, X(t), Y(l), 9, HUE[i]); }
  });
};

// Where each of the six ended, against all the computing it took. s.k: 0 plain, 1 stretched sideways, 2 both ways.
export const ends = (line = false) => (g, w, h, s) => {
  const kx = ease(clamp(s.k)), ky = ease(clamp(s.k - 1)), Cs = SIX.map((m) => m.C), Ls = SIX.map((m) => m.loss);
  const x = [Math.min(...Cs) / 3, Math.max(...Cs) * 3], y = [Math.min(...Ls) * 0.9, Math.max(...Ls) * 1.08];
  const { X, Y } = frame(g, w, h, { x, y, kx, ky, xl: 'computing used (sums)', yl: 'final score', title: 'Where the six ended' });
  if (line && s.k >= 1.98) {
    const { a, b } = FIT.plain;
    g.strokeStyle = RED; g.lineWidth = 4; g.setLineDash([16, 12]);
    g.beginPath(); for (let q = 0; q <= 1; q += 0.02) { const C = x[0] * (x[1] / x[0]) ** q; g.lineTo(X(C), Y(a * C ** b)); } g.stroke(); g.setLineDash([]);
  }
  SIX.forEach((m, i) => dot(g, X(m.C), Y(m.loss), 13, HUE[i]));
};

// Every step of the six runs, against computing used so far, stretched both ways. s.k draws the edge.
function edgeOf() {
  const lo = Math.log10(SIX[0].curve[3][0] * 6 * SIX[0].N), hi = Math.log10(SIX[5].C), out = [];
  for (let q = 0; q <= 60; q++) {
    const c = 10 ** (lo + (hi - lo) * (q / 60));
    let best = Infinity;
    for (const m of SIX) { const t = c / (6 * m.N); if (t > m.D || t < m.curve[0][0]) continue; const j = m.curve.findIndex(([u]) => u >= t); if (j > 0) { const [t0, l0] = m.curve[j - 1], [t1, l1] = m.curve[j], f = (Math.log(t) - Math.log(t0)) / (Math.log(t1) - Math.log(t0)); best = Math.min(best, l0 + (l1 - l0) * f); } }
    if (best < Infinity) out.push([c, best]);
  }
  return out;
}
export const edge = ({ budget = false } = {}) => (g, w, h, s) => {
  const all = SIX.flatMap((m) => m.curve.map(([t, l]) => [6 * m.N * t, l])), x = [Math.min(...all.map((p) => p[0])), SIX[5].C * 2], y = [Math.min(...all.map((p) => p[1])) * 0.95, 8];
  const { X, Y } = frame(g, w, h, { x, y, kx: 1, ky: 1, xl: 'computing used so far (sums)', yl: 'score', title: 'Every step of every machine' });
  SIX.forEach((m, i) => { g.strokeStyle = HUE[i]; g.lineWidth = 4; g.beginPath(); m.curve.forEach(([t, l], j) => (j ? g.lineTo : g.moveTo).call(g, X(6 * m.N * t), Y(l))); g.stroke(); });
  if (budget) { const c = SIX[3].C * 1.2; g.strokeStyle = INK; g.lineWidth = 3; g.setLineDash([14, 10]); g.beginPath(); g.moveTo(X(c), Y(y[0])); g.lineTo(X(c), Y(y[1])); g.stroke(); g.setLineDash([]); }
  if (s.k > 0) {
    const e = edgeOf(), n = Math.round(e.length * ease(clamp(s.k)));
    g.strokeStyle = RED; g.lineWidth = 7; g.setLineDash([20, 12]); g.beginPath(); e.slice(0, n).forEach(([c, l], j) => (j ? g.lineTo : g.moveTo).call(g, X(c), Y(l) + 10)); g.stroke(); g.setLineDash([]);
  }
};

// The six, the curve through them (with its floor), the guess for the seventh, and at s.k = 1 the real one.
export const predict = () => (g, w, h, s) => {
  const { a, b, c } = FIT, x = [SIX[0].C / 3, BIG.C * 4], all = [...SIX.map((m) => m.loss), FIT.pred, BIG.loss];
  const { X, Y } = frame(g, w, h, { x, y: [Math.min(...all) * 0.93, Math.max(...all) * 1.06], kx: 1, ky: 1, xl: 'computing used (sums)', yl: 'final score', title: 'Six dots, one guess' });
  g.strokeStyle = BLUE; g.lineWidth = 4; g.setLineDash([16, 12]);
  g.beginPath(); for (let q = 0; q <= 1; q += 0.02) { const C = x[0] * (x[1] / x[0]) ** q; g.lineTo(X(C), Y(a * C ** b + c)); } g.stroke(); g.setLineDash([]);
  SIX.forEach((m, i) => dot(g, X(m.C), Y(m.loss), 13, HUE[i]));
  g.strokeStyle = PENCIL; g.lineWidth = 2; g.setLineDash([6, 8]); g.beginPath(); g.moveTo(X(BIG.C), PAPER.t); g.lineTo(X(BIG.C), h - PAPER.b); g.stroke(); g.setLineDash([]);
  dot(g, X(BIG.C), Y(FIT.pred), 20, BLUE, false);
  g.fillStyle = BLUE; g.font = `600 34px ${MONO}`; g.textAlign = 'right'; g.fillText(`guess ${FIT.pred.toFixed(3)}`, X(BIG.C) - 34, Y(FIT.pred) - 30);
  if (s.k > 0) {
    const q = ease(clamp(s.k)), yy = Y(BIG.loss) - (1 - q) * 300;
    g.globalAlpha = q; dot(g, X(BIG.C), yy, 15, RED);
    g.fillStyle = RED; g.textAlign = 'left'; g.fillText(`real ${BIG.loss.toFixed(3)}`, X(BIG.C) + 34, yy + 44); g.globalAlpha = 1;
  }
};

// A machine reads a story. Every word is marked by how surprised it was. s.k: how far it has read.
export const read = (tokens, k0 = null) => (g, w, h, s) => {
  const k = k0 ?? s.k, n = Math.round(tokens.length * clamp(k));
  g.fillStyle = INK; g.font = `600 40px ${SANS}`; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  g.fillText('A story the machine never saw', 110, 110);
  let x = 110, y = 210;
  g.font = `400 46px ${MATH}`;
  tokens.forEach(([t, l], i) => {
    const tw = g.measureText(t).width;
    if (x + tw > w - 100) { x = 110 + (t.startsWith(' ') ? -g.measureText(' ').width : 0); y += 84; }
    if (i < n) {
      const a = clamp(l / 5);
      g.fillStyle = `rgba(214,40,28,${(a * 0.85).toFixed(3)})`; g.fillRect(x + (t.startsWith(' ') ? 12 : 0), y - 44, tw - (t.startsWith(' ') ? 12 : 0), 60);
      g.fillStyle = a > 0.6 ? '#fff' : INK;
    } else g.fillStyle = 'rgba(35,35,43,.18)';
    g.fillText(t, x, y);
    if (i === n - 1 && k < 1) { g.fillStyle = BLUE; g.fillRect(x, y + 14, tw, 6); }
    x += tw;
  });
};

// Where the digit reader puts each digit: before learning (s.k = 0) and after (1).
export const cloud = () => (g, w, h, s) => {
  const q = ease(clamp(s.k)), C = ['#e6194b', '#3cb44b', '#d4a500', '#4363d8', '#f58231', '#911eb4', '#0fb5b5', '#f032e6', '#7fa000', '#a0522d'];
  g.fillStyle = INK; g.font = `600 40px ${SANS}`; g.textAlign = 'left'; g.fillText(q < 0.5 ? 'Before learning' : 'After learning', 110, 100);
  CLOUD.before.forEach((p, i) => {
    const [x0, y0] = p, [x1, y1] = CLOUD.after[i], x = x0 + (x1 - x0) * q, y = y0 + (y1 - y0) * q;
    dot(g, w / 2 + x * w * 0.4, h * 0.54 + y * h * 0.4, 8, C[CLOUD.labels[i]]);
  });
  for (let d = 0; d < 10; d++) { g.fillStyle = C[d]; g.font = `700 40px ${MONO}`; g.textAlign = 'center'; g.fillText(String(d), 140 + d * 60, h - 50); }
};

// Who is who, graded two ways, for all seven machines.
export const names = () => (g, w, h) => {
  const { X, Y } = frame(g, w, h, { x: [SMALL.N / 2, BIG.N * 2], y: [0, 1], kx: 1, ky: 0, xl: 'knobs', yl: 'share', title: 'Who is it? Seven machines' });
  const line = (v, c, label) => {
    g.strokeStyle = c; g.lineWidth = 5; g.beginPath(); MODELS.forEach((m, i) => (i ? g.lineTo : g.moveTo).call(g, X(m.N), Y(v[i]))); g.stroke();
    MODELS.forEach((m, i) => dot(g, X(m.N), Y(v[i]), 10, c));
    g.fillStyle = c; g.font = `600 32px ${SANS}`; g.textAlign = 'left'; g.fillText(label, X(BIG.N) + 20, Y(v[6]) + 10);
  };
  line(NAMES.right, RED, 'right or wrong');
  line(NAMES.p, BLUE, 'bet on the name');
};

// What the smallest and the biggest machine write, from the same start.
export const writes = (n) => (g, w, h) => {
  const block = (title, text, y, c) => {
    g.fillStyle = c; g.font = `600 36px ${SANS}`; g.textAlign = 'left'; g.fillText(title, 110, y);
    g.fillStyle = INK; g.font = `italic 400 40px ${MATH}`;
    let line = '', yy = y + 66;
    for (const wd of text.split(' ')) { if (g.measureText(line + wd).width > w - 230) { g.fillText(line, 110, yy); line = ''; yy += 58; } line += wd + ' '; }
    g.fillText(line, 110, yy);
  };
  block(`No. 1, ${words(SMALL.N)} knobs, wrote:`, RUN_WRITES[0], 110, HUE[0]);
  if (n) block(`No. 7, ${words(BIG.N)} knobs, wrote:`, RUN_WRITES[6], 640, HUE[6]);
};
export const CLOUD_RIGHT = CLOUD.right, CLOUD_OF = CLOUD.of;
