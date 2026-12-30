// What chapter 8 draws: on the exchange's call board (light on black) and on the study's blackboard (chalk).
// Every drawing is a function (g, w, h, s). s.k moves it along, from 0 to 1. The numbers come from mind8.js.

import { bytes, DUCKS, LOAN, pc, rng, scores, shares, SIX, size, TRAITS, HAVE, triangle } from '../mind8.js';
import { MATH, MONO, SANS } from './ink.js';
import { CHALK, DIM, formula, MINT, PINK, steps, write } from './sheets6.js';
import { box, head, put, vec } from './sheets7.js';

const TXT = '#e8edf0', SOFT = '#8b979f', TEAL = '#2dd4bf', AMBER = '#ffb547', BLUE = '#6ea8ff', RED = '#ff7b72', LINE = 'rgba(232,237,240,.16)';
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const mid = (g, t, x, y, px, o) => put(g, t, x, y, px, { a: 'center', ...o });

// ---------------------------------------------------------------- one sentence, and arcs to the words it listens to
// A sentence on one line, or on two when it is long. Returns where every word sits.
function line(g, words, w, y, px, tint = () => TXT, lit = -1) {
  g.font = `600 ${px}px ${MATH}`;
  const gap = px * 0.42, wide = words.map((t) => g.measureText(t).width), all = wide.reduce((a, b) => a + b, 0) + gap * (words.length - 1), q = Math.min(1, (w - 130) / all);
  let x = (w - all * q) / 2;
  return words.map((t, i) => {
    const c = x + (wide[i] * q) / 2;
    if (i === lit) box(g, x - 12, y - px * q * 0.9, wide[i] * q + 24, px * q * 1.25, 12, 'rgba(255,181,71,.18)', AMBER);
    put(g, t, x, y, px * q, { f: MATH, w: 600, c: tint(i) });
    x += (wide[i] + gap) * q;
    return c;
  });
}
const arc = (g, x0, x1, y, up, a, c = AMBER, k = 1) => {
  if (a < 0.012) return;
  const n = 40, H = Math.min(up, 90 + Math.abs(x1 - x0) * 0.42);
  g.strokeStyle = c; g.lineWidth = 3 + a * 20; g.lineCap = 'round'; g.globalAlpha = 0.25 + 0.75 * Math.min(1, a * 1.3);
  g.beginPath();
  for (let i = 0; i <= n * k; i++) { const u = i / n, x = x0 + (x1 - x0) * u, yy = y - H * 4 * u * (1 - u); i ? g.lineTo(x, yy) : g.moveTo(x, yy); }
  g.stroke(); g.globalAlpha = 1;
};
export const plain = (words, { lit = -1, title = '', under = '' } = {}) => (g, w, h, s) => {
  if (title) head(g, title, w);
  const k = clamp(s.k), n = Math.ceil(k * words.length);
  line(g, words, w, h * 0.5, 92, (i) => (i < n ? TXT : 'rgba(0,0,0,0)'), n > lit ? lit : -1);
  if (under) mid(g, under, w / 2, h * 0.72, 46, { c: SOFT, w: 600 });
};

// Whispering: every word passes on what it heard, and a little gets lost every time.
export const whisper = (n, keep = 0.75) => (g, w, h, s) => {
  head(g, 'Passed on from word to word', w);
  const words = ['river', '…', '…', '…', '…', '…', '…', 'bank'], k = clamp(s.k) * n;
  words.forEach((t, i) => {
    const x = 150 + i * ((w - 300) / 7), on = i <= k + 0.001, a = keep ** i;
    g.globalAlpha = on ? 1 : 0.25;
    box(g, x - 72, 300, 144, 330, 22, '#121918', on ? 'rgba(45,212,191,.5)' : LINE);
    if (on) box(g, x - 58, 616 - 300 * a, 116, 300 * a, 12, a > 0.4 ? TEAL : a > 0.2 ? AMBER : RED);
    mid(g, i === 7 ? 'bank' : i ? `word ${i + 1}` : 'river', x, 700, 38, { c: i === 0 || i === 7 ? TXT : SOFT, w: 600 });
    if (on) mid(g, `${Math.round(a * 100)}%`, x, 270, 40, { f: MONO, c: a > 0.4 ? TEAL : a > 0.2 ? AMBER : RED });
    g.globalAlpha = 1;
  });
  mid(g, 'How much is left of “river”', w / 2, 830, 44, { c: SOFT, w: 600 });
};

// ---------------------------------------------------------------- the match: what one word wants, what the others are
export const match = (of, { show = 'score' } = {}) => (g, w, h) => {
  const want = of() || [0, 0, 0, 0], S = scores(want), P = shares(want), x0 = 470, cw = 138, y0 = 288, lh = (h - y0 - 20) / 6, top = Math.max(...S);
  put(g, '“very” looks for', 60, 172, 42, { c: AMBER, w: 700 });
  TRAITS.forEach((t, j) => {
    const x = x0 + j * cw;
    t.replace('a small word', 'small word').split(' ').slice(-2).forEach((q, i, all) => mid(g, q, x, 60 + (i + 2 - all.length) * 34, 32, { c: SOFT, w: 600 }));
    box(g, x - 40, 118, 80, 76, 14, want[j] ? '#3a2a12' : '#121817', want[j] ? AMBER : LINE); mid(g, String(want[j]), x, 174, 50, { f: MONO, c: want[j] ? AMBER : SOFT });
  });
  mid(g, show === 'score' ? 'match' : 'share', w - 260, 174, 42, { c: TEAL, w: 700 });
  g.fillStyle = LINE; g.fillRect(60, 226, w - 120, 2);
  SIX.forEach((t, i) => {
    const y = y0 + i * lh + lh * 0.45, on = S[i] === top && top > 0;
    put(g, t, 60, y, 50, { f: MATH, w: 600, c: on ? TEAL : TXT });
    HAVE[i].forEach((v, j) => mid(g, String(v), x0 + j * cw, y, 46, { f: MONO, c: v && want[j] ? AMBER : v ? TXT : '#4c565b' }));
    const v = show === 'score' ? S[i] / 8 : P[i];
    box(g, w - 460, y - 34, Math.max(4, v * 250), 40, 8, on ? TEAL : '#33524c'); put(g, show === 'score' ? String(S[i]) : pc(P[i]), w - 440 + Math.max(4, v * 250), y, 44, { f: MONO, c: on ? TEAL : SOFT, w: 600 });
  });
};
// The same six matches as shares, with the volume turned to `by`.
export const loud = (of) => (g, w, h) => {
  const { want, by } = of(), P = shares(want, by), S = scores(want), lh = (h - 200) / 6;
  head(g, 'Matches, turned into shares of 100%', w);
  SIX.forEach((t, i) => {
    const y = 170 + i * lh + lh * 0.62;
    put(g, t, 80, y, 54, { f: MATH, w: 600 }); put(g, String(S[i]), 460, y, 48, { f: MONO, c: SOFT, a: 'right' });
    box(g, 520, y - 44, Math.max(5, P[i] * 760), 56, 10, i === 3 ? AMBER : TEAL); put(g, pc(P[i]), 545 + Math.max(5, P[i] * 760), y, 48, { f: MONO, w: 600, c: i === 3 ? AMBER : TXT });
  });
};
// The message: each word's doubt, times its share, added up.
export const message = (tell, P) => (g, w, h, s) => {
  head(g, 'Take a share of what everybody says', w);
  const k = clamp(s.k) * 6, lh = (h - 300) / 6; let sum = 0;
  SIX.forEach((t, i) => {
    const y = 165 + i * lh + lh * 0.62, a = clamp(k - i), v = P[i] * tell[i];
    sum += v * a;
    put(g, t, 80, y, 48, { f: MATH, w: 600 });
    g.globalAlpha = 0.25 + 0.75 * a;
    put(g, `${P[i].toFixed(2)}  ×  ${tell[i].toFixed(1)}`, 820, y, 46, { f: MONO, a: 'right', c: SOFT }); put(g, `=  ${v.toFixed(2)}`, 890, y, 46, { f: MONO, c: v > 0.1 ? AMBER : TXT, w: 600 });
    g.globalAlpha = 1;
  });
  mid(g, 'share', 540, 160, 32, { c: SOFT }); mid(g, 'its doubt', 760, 160, 32, { c: SOFT });
  g.fillStyle = LINE; g.fillRect(80, h - 128, w - 160, 3);
  put(g, '“very” now carries', 80, h - 50, 52, { c: AMBER, w: 700 }); put(g, `${sum.toFixed(2)} doubt`, 890, h - 50, 60, { f: MONO, c: AMBER, w: 700 });
};

// ---------------------------------------------------------------- the page of shares: rows ask, columns answer
// cell(i, j) gives [strength 0..1, colour]. k fills it row by row.
export const grid = (words, cell, { title = '', cols = words, asks = 'asks', note = '' } = {}) => (g, w, h, s) => {
  const n = words.length, m = cols.length, left = 390, top = 200, c = Math.min((h - top - 40) / n, (w - left - 420) / m), k = clamp(s.k) * n;
  put(g, title, 60, 76, 44, { w: 600 });
  words.forEach((t, i) => put(g, t, left - 24, top + (i + 0.68) * c, Math.min(44, c * 0.62), { a: 'right', f: MATH, w: 600 }));
  cols.forEach((t, j) => { g.save(); g.translate(left + (j + 0.62) * c, top - 16); g.rotate(-0.85); put(g, t, 0, 0, Math.min(38, c * 0.6), { f: MATH, w: 600, c: SOFT }); g.restore(); });
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
    const v = cell(i, j), [a, tint = AMBER] = Array.isArray(v) ? v : [v], on = i < k;
    box(g, left + j * c + 3, top + i * c + 3, c - 6, c - 6, 6, '#141a19');
    if (on && a > 0) { g.globalAlpha = Math.min(1, 0.08 + a); box(g, left + j * c + 3, top + i * c + 3, c - 6, c - 6, 6, tint); g.globalAlpha = 1; }
  }
  if (note) note.split('\n').forEach((t, i) => put(g, t, left + m * c + 44, top + 60 + i * 58, 42, { c: SOFT, w: 600 }));
};

// Row i of the page: the last words count more than the first. Made up, only to draw with.
export const pattern = (kind, n = 9, seed = 1) => {
  const r = rng(seed * 7919 + 13);
  return Array.from({ length: n }, (_, i) => {
    const x = Array.from({ length: i + 1 }, (_, j) => (kind === 0 ? +(j === Math.max(0, i - 1)) * 4 : kind === 1 ? +(j === i) * 4 : kind === 2 ? +(j === 0) * 4 : kind === 3 ? (j - i) * 0.6 : r() * 5)), m = Math.max(...x), e = x.map((v) => Math.exp(v - m)), q = e.reduce((a, b) => a + b, 0);
    return e.map((v) => v / q);
  });
};
// All of them at once: one little page per operator.
export const wall = (across, down, { n = 9, title = '', pick = [], sub = '' } = {}) => (g, w, h, s) => {
  const top = title ? 140 : 40, c = Math.min((w - 80) / across, (h - top - 30) / down), x0 = (w - c * across) / 2, k = clamp(s.k) * down, q = (c * 0.86) / n;
  if (title) put(g, title, 60, 84, 46, { w: 600 }), put(g, sub, w - 60, 84, 40, { a: 'right', c: SOFT, w: 600 });
  for (let y = 0; y < down; y++) for (let x = 0; x < across; x++) {
    if (y >= k) continue;
    const id = y * across + x, hot = pick.includes(id), px = x0 + x * c + c * 0.07, py = top + y * c + c * 0.07;
    if (n <= 1) { g.fillStyle = `rgba(255,181,71,${0.12 + (((id * 7919) % 101) / 101) * 0.6})`; g.fillRect(px, py, c * 0.8, c * 0.8); continue; }
    g.fillStyle = hot ? '#2b2210' : '#121817'; g.fillRect(px, py, c * 0.86, c * 0.86);
    pattern([0, 1, 2, 3, 4, 4, 2][(id * 5 + y) % 7], n, id + 1).forEach((r, i) => r.forEach((a, j) => { if (a > 0.03) (g.fillStyle = hot ? `rgba(255,181,71,${a})` : `rgba(120,205,190,${a * 0.85})`), g.fillRect(px + j * q, py + i * q, q * 0.9, q * 0.9); }));
    if (hot) (g.strokeStyle = AMBER), (g.lineWidth = 4), g.strokeRect(px - 2, py - 2, c * 0.86 + 4, c * 0.86 + 4);
  }
};

// ---------------------------------------------------------------- the machine that finds out what "bank" means
export const bank = (of, { deaf = false } = {}) => (g, w, h) => {
  const m = of();
  [[DUCKS, 330, 'river'], [LOAN, 700, 'money']].forEach(([S, y, right]) => {
    const r = m.ask(S, deaf), good = right === 'river' ? r.wet : 1 - r.wet, at = line(g, S, w, y, 72, (i) => (i === 4 ? AMBER : TXT), 4);
    r.A.forEach((a, i) => { if (i !== 4) arc(g, at[4], at[i], y - 78, 170, a); });
    r.A.forEach((a, i) => mid(g, pc(a), at[i], y + 54, 30, { f: MONO, c: a > 0.3 ? AMBER : SOFT }));
    mid(g, `it says: ${r.wet > 0.5 ? 'river' : 'money'}, ${Math.round(Math.max(r.wet, 1 - r.wet) * 100)}% sure`, w / 2, y + 122, 42, { c: good > 0.8 ? TEAL : SOFT, w: 700 });
  });
  put(g, `Sentences read: ${m.seen.toLocaleString('en-US')}`, 60, 74, 40, { c: SOFT, w: 600 });
  put(g, `Right: ${Math.round(m.right(deaf) * 100)}%`, w - 60, 78, 50, { a: 'right', f: MONO, w: 600, c: m.right(deaf) > 0.9 ? TEAL : AMBER });
};

// ---------------------------------------------------------------- order
export const bites = (g, w, h, s) => {
  const k = clamp(s.k * 1.2);
  const row = (S, y, note, a) => { g.globalAlpha = a; const at = line(g, S, w, y, 110, (i) => (S[i] === 'bites' ? AMBER : TXT)); const d = S.indexOf('dog'), m = S.indexOf('man'), b = S.indexOf('bites'); arc(g, at[b], at[d], y - 110, 100, 0.55, TEAL); arc(g, at[b], at[m], y - 110, 100, 0.35, BLUE); mid(g, note, w / 2, y + 96, 44, { c: SOFT, w: 600 }); g.globalAlpha = 1; };
  row(['dog', 'bites', 'man'], 320, 'dog 60%, man 40%', 1);
  row(['man', 'bites', 'dog'], 720, 'dog 60%, man 40%. The same answer.', k);
};
export const numbered = (g, w, h, s) => {
  const k = clamp(s.k);
  [['man', 'bites', 'dog'], ['dog', 'bites', 'man']].forEach((S, r) => {
    const y = 330 + r * 370, at = line(g, S, w, y, 110, (i) => (i === 1 ? AMBER : TXT));
    at.forEach((x, i) => { g.globalAlpha = k; g.fillStyle = TEAL; g.beginPath(); g.arc(x, y + 82, 40, 0, 7); g.fill(); mid(g, String(i + 1), x, y + 98, 48, { f: MONO, c: '#05211d', w: 700 }); g.globalAlpha = 1; });
  });
};

// ---------------------------------------------------------------- the bill
const N = (x) => Math.round(x).toLocaleString('en-US');
export const square = (of) => (g, w, h) => {
  const n = of(), c = Math.min(640 / n, 60), S = n * c, x0 = 90, y0 = 160;
  put(g, `${n} words`, 90, 100, 56, { w: 700 });
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = i === j ? AMBER : j < i ? 'rgba(255,181,71,.55)' : 'rgba(255,181,71,.22)'; g.fillRect(x0 + j * c, y0 + i * c, Math.max(c - (c > 8 ? 3 : 0.6), 0.6), Math.max(c - (c > 8 ? 3 : 0.6), 0.6)); }
  g.strokeStyle = LINE; g.lineWidth = 3; g.strokeRect(x0 - 4, y0 - 4, S + 6, S + 6);
  put(g, 'Matches to work out', 830, 250, 42, { c: SOFT, w: 600 }); put(g, N(n * n), 830, 370, 120, { f: MONO, c: AMBER, w: 600 });
  put(g, `${n} × ${n}, for one operator`, 830, 450, 42, { c: SOFT, w: 600 });
};
export const potter = (g, w, h, s) => {
  const k = clamp(s.k);
  head(g, 'A thick novel: 100,000 pieces of words', w);
  [['9 words', 81, 0], ['a page, 500', 250000, 1], ['a novel, 100,000', 1e10, 2]].forEach(([t, v, i]) => { const y = 290 + i * 210, a = clamp(k * 3 - i); g.globalAlpha = a; put(g, t, 90, y, 56, { w: 600 }); put(g, N(v), w - 90, y, i === 2 ? 92 : 72, { a: 'right', f: MONO, c: i === 2 ? RED : AMBER, w: 600 }); g.globalAlpha = 1; });
  g.globalAlpha = clamp(k * 3 - 2.4); put(g, 'matches. For one operator, on one floor, for one word.', 90, 840, 42, { c: SOFT, w: 600 }); g.globalAlpha = 1;
};

// Ten words. What was already worked out for nine is teal, what is new is amber.
export const again = (mode) => (g, w, h, s) => {
  const W = ['The', 'American', 'flag', 'is', 'red', ',', 'white', ',', 'and', 'blue'];
  grid(W, (i, j) => (j > i ? 0 : mode === 'all' ? [0.75, RED] : i === 9 ? [0.95, AMBER] : [mode === 'new' ? 0.45 : 0.3, TEAL]), { title: mode === 'all' ? 'One new word. Do all of it again?' : 'One new word. One new row', note: mode === 'all' ? '55 matches\nagain' : '45 kept\n10 new' })(g, w, h, s);
};
// Which of the three tables does the new row need?
export const keep = (k3) => (g, w, h) => {
  [['Questions', 'only the new one', 0], ['Labels', 'all ten', 1], ['Messages', 'all ten', 1]].forEach(([t, d, old], q) => {
    const x = 120 + q * 460;
    put(g, t, x, 130, 54, { w: 700, c: k3 ? (old ? TEAL : SOFT) : TXT }); if (k3) put(g, d, x, 190, 38, { c: SOFT, w: 600 });
    for (let i = 0; i < 10; i++) for (let j = 0; j < 8; j++) { const a = 0.2 + (((i * 31 + j * 17 + q * 7) * 7919) % 97) / 130; g.globalAlpha = k3 && !old && i < 9 ? 0.09 : a; g.fillStyle = i === 9 ? AMBER : k3 && old ? TEAL : '#9fb0b7'; g.fillRect(x + j * 42, 230 + i * 62, 38, 56); }
    g.globalAlpha = 1;
  });
};
export const curves = (g, w, h, s) => {
  const x0 = 170, y0 = h - 150, X = w - 300, Y = h - 330, k = clamp(s.k);
  head(g, 'Work for the next word, as the chat gets longer', w);
  g.strokeStyle = SOFT; g.lineWidth = 4; g.beginPath(); g.moveTo(x0, 190); g.lineTo(x0, y0); g.lineTo(x0 + X, y0); g.stroke();
  for (const [f, c, t, lx, ly] of [[(u) => u * u, RED, 'start over every time', 0.50, 0.62], [(u) => u * 0.10, TEAL, 'keep what you had', 0.60, 0.19]]) {
    g.strokeStyle = c; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i <= 60 * k; i++) { const u = i / 60; g[i ? 'lineTo' : 'moveTo'](x0 + u * X, y0 - f(u) * Y); } g.stroke();
    if (k > 0.8) put(g, t, x0 + lx * X, y0 - ly * Y, 46, { c, w: 700, a: c === RED ? 'right' : 'left' });
  }
  put(g, 'words so far', x0 + X, y0 + 74, 42, { a: 'right', c: SOFT, w: 600 });
};

// Bytes to remember per word, for a machine the size of DeepSeek R1.
const PLAN = { all: ['Everybody keeps their own', RED], eight: ['Eight share one', AMBER], one: ['All share one', AMBER], note: ['One short note', TEAL] };
export const bill = (show, { note = '' } = {}) => (g, w, h, s) => {
  head(g, 'To remember, for every word in the chat', w);
  const k = clamp(s.k), lh = Math.min(180, (h - 210) / show.length);
  show.forEach((id, i) => {
    const y = 180 + i * lh, a = i === show.length - 1 ? k : 1, v = bytes[id] / bytes.all;
    g.globalAlpha = a; put(g, PLAN[id][0], 80, y + 46, 46, { w: 600 }); put(g, size(bytes[id]), w - 80, y + 46, 56, { a: 'right', f: MONO, c: PLAN[id][1], w: 600 });
    box(g, 80, y + 72, Math.max(6, (w - 160) * v * a), 38, 8, PLAN[id][1]); g.globalAlpha = 1;
  });
  if (note) put(g, note, 80, h - 36, 40, { c: SOFT, w: 600 });
};
// One short note per word, and every operator reads it through his own glasses.
export const glasses = (g, w, h, s) => {
  const k = clamp(s.k), a = clamp(k * 3), b = clamp(k * 3 - 1), c = clamp(k * 3 - 2);
  mid(g, 'a word', 200, 180, 44, { c: SOFT, w: 600 }); box(g, 70, 210, 260, 520, 20, '#121817', LINE); mid(g, '7,168', 200, 460, 60, { f: MONO, w: 600 }); mid(g, 'numbers', 200, 520, 38, { c: SOFT });
  g.globalAlpha = a; vec(g, [350, 470], [560, 470], TEAL, 8); mid(g, 'one short note', 670, 330, 44, { c: TEAL, w: 700 }); box(g, 590, 370, 160, 200, 18, '#0c2a26', TEAL); mid(g, '576', 670, 490, 62, { f: MONO, c: TEAL, w: 700 }); mid(g, 'this is all it keeps', 670, 640, 38, { c: SOFT, w: 600 });
  g.globalAlpha = 1;
  ['operator 1', 'operator 2', '…', 'operator 128'].forEach((t, i) => {
    const y = 230 + i * 170;
    g.globalAlpha = b; if (t !== '…') vec(g, [770, 470], [990, y], AMBER, 5);
    g.globalAlpha = c; if (t === '…') mid(g, '…', 1240, y, 70, { c: SOFT }); else { g.strokeStyle = AMBER; g.lineWidth = 7; for (const d of [-26, 26]) g.beginPath(), g.arc(1060 + d * 1.25, y, 26, 0, 7), g.stroke(); put(g, t, 1140, y + 15, 46, { w: 600 }); }
    g.globalAlpha = 1;
  });
};

// ---------------------------------------------------------------- last screen: a picture has no next word
export const dots = (n = 0) => (g, w, h, s) => {
  const c = 40, W = 30, H = 18, x0 = (w - W * c) / 2, y0 = 60, r = rng(4), k = clamp(s.k);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const v = r(); g.fillStyle = `rgba(200,214,210,${n ? 0.06 + v * 0.5 * k : 0.06})`; g.fillRect(x0 + x * c + 2, y0 + y * c + 2, c - 4, c - 4); }
  if (!n) (g.fillStyle = AMBER), g.fillRect(x0 + 2, y0 + 2, c - 4, c - 4);
  mid(g, n ? 'a cat?' : 'Draw a cat. This is dot number one. What colour?', w / 2, h - 60, 46, { c: SOFT, w: 600 });
};

// ---------------------------------------------------------------- chalk
const it = (t, o) => ({ t, it: true, ...o }), low = (t) => ({ t, low: true }), up = (t) => ({ t, up: true });
export const score8 = (n) => (g, w, h, s) => steps(g, w, h, [
  'How well do they match? Multiply what one wants\nby what the other has, and add up',
  ['match  =  ', it('want'), low('1'), it('have'), low('1'), '  +  ', it('want'), low('2'), it('have'), low('2'), '  +  …'],
  [it('q'), ' · ', it('k')],
], n, s);
export const share8 = (n) => (g, w, h, s) => steps(g, w, h, [
  'Turn the matches into shares of one whole,\nbut turn the volume down first',
  [it('shares'), '  =  softmax( ', it('match'), ' / √', it('size'), ' )'],
  [it('A'), '  =  softmax( ', it('Q'), it('K'), up('T'), ' / √', it('d'), ' )'],
], n, s);
export const out8 = (n) => (g, w, h, s) => steps(g, w, h, [
  'What you take home = everybody\'s message,\neach times its share',
  [it('new'), '  =  ', it('shares'), '  ×  ', it('messages')],
  [it('O'), '  =  softmax( ', it('Q'), it('K'), up('T'), ' / √', it('d'), ' ) ', it('V')],
], n, s);
export const mem8 = (n) => (g, w, h, s) => steps(g, w, h, [
  'A label and a message, for every word,\nevery operator, every floor',
  ['numbers  =  2 × ', it('size'), ' × ', it('words'), ' × ', it('operators'), ' × ', it('floors')],
  ['2 ', it('d'), low('h'), ' ', it('n'), ' ', it('n'), low('h'), ' ', it('l')],
], n, s);
export const trick8 = (n) => (g, w, h, s) => steps(g, w, h, [
  'Unpack every note for every operator?\nThat is extra work, all day long',
  ['matches  =  ( ', it('X'), it('W'), low('Q'), ' ) ( ', it('note'), ' × ', it('glasses'), ' )', up('T')],
  ['=  ', it('X'), ' ( ', it('W'), low('Q'), it('glasses'), up('T'), ' ) ', it('note'), up('T')],
], n, s);
export const names8 = (g, w, h) => {
  [['Q', 'query', 'what am I looking for?', PINK], ['K', 'key', 'what do I have?', MINT], ['V', 'value', 'what do I tell you?', CHALK]].forEach(([a, b, c, tint], i) => {
    const y = h * (0.24 + i * 0.26);
    write(g, a, w * 0.16, y, 130, { italic: true, colour: tint }); write(g, b, w * 0.27, y, 78, { align: 'left', italic: true }); write(g, c, w * 0.48, y, 58, { align: 'left', colour: DIM, italic: true });
  });
};
export const mask8 = (g, w, h) => {
  write(g, 'The American flag is …', w / 2, h * 0.2, 80, { italic: true });
  write(g, 'red', w * 0.5, h * 0.44, 120, { colour: PINK, italic: true });
  write(g, 'If you can see the answer, what do you learn?', w / 2, h * 0.72, 56, { colour: DIM, italic: true });
};
