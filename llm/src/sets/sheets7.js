// What chapter 7 draws: on the studio's screen (light on black) and on the study's blackboard (chalk).
// Every drawing is a function (g, w, h, s). s.k moves it along, from 0 to 1.
// The numbers come from mind7.js.

import { HUES, LENS, miss, mix, NOTES, pc, SONG } from '../mind7.js';
import { MATH, MONO, SANS } from './ink.js';
import { arrow, CHALK, DIM, formula, MINT, PINK, steps, write } from './sheets6.js';

const TXT = '#e8edf0', SOFT = '#8b979f', TEAL = '#2dd4bf', AMBER = '#ffb547', BLUE = '#6ea8ff', RED = '#ff7b72', LINE = 'rgba(232,237,240,.16)';
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ease = (k) => 1 - (1 - k) ** 3;
export const put = (g, t, x, y, px, { c = TXT, f = SANS, w = 500, a = 'left', it = false } = {}) => {
  g.font = `${it ? 'italic ' : ''}${w} ${px}px ${f}`; g.fillStyle = c; g.textAlign = a; g.textBaseline = 'alphabetic';
  g.fillText(t, x, y);
  return g.measureText(t).width;
};
// Break text into lines that fit. The font must be set first.
export function wrap(g, text, wide) {
  const out = [];
  let at = '';
  for (const q of text.split(' ')) { if (at && g.measureText(at + ' ' + q).width > wide) out.push(at), (at = q); else at = at ? at + ' ' + q : q; }
  return at ? [...out, at] : out;
}
export const box = (g, x, y, w, h, r, fill, stroke) => { g.beginPath(); g.roundRect(x, y, w, h, r); if (fill) (g.fillStyle = fill), g.fill(); if (stroke) (g.strokeStyle = stroke), (g.lineWidth = 3), g.stroke(); };
export const head = (g, t, w) => { put(g, t, 80, 92, 40, { c: SOFT, w: 600 }); g.fillStyle = LINE; g.fillRect(80, 122, w - 160, 2); };

// ---------------------------------------------------------------- a chat. The last message types itself as s.k goes to 1
export const chat = (msgs, { title = 'A real chat, from the lab\'s report', tint } = {}) => (g, w, h, s) => {
  const px = 47, lh = 62, pad = 34, max = 1080, rows = [];
  g.font = `500 ${px}px ${SANS}`;
  msgs.forEach(([who, text], i) => {
    const lines = wrap(g, text, max - pad * 2), wide = Math.max(...lines.map((l) => g.measureText(l).width)) + pad * 2;
    rows.push({ who, lines, wide, high: lines.length * lh + pad * 1.35, last: i === msgs.length - 1 });
  });
  const all = rows.reduce((a, r) => a + r.high + 28, 0);
  let y = Math.min(160, h - 40 - all);
  for (const r of rows) {
    const you = r.who === 'you', x = you ? w - 80 - r.wide : 80, n = r.lines.join('').length;
    let left = r.last ? Math.round(clamp(s.k) * n) : n;
    if (left > 0 || !r.last) {
      box(g, x, y, r.wide, r.high, 34, you ? '#26343c' : tint && r.last ? '#3a2a12' : '#141a1e', you ? null : tint && r.last ? 'rgba(255,181,71,.6)' : LINE);
      r.lines.forEach((l, i) => { if (left > 0) put(g, l.slice(0, left), x + pad, y + pad * 0.5 + 48 + i * lh, px, { c: TXT }); left -= l.length; });
    }
    y += r.high + 28;
  }
  if (y - all > 150 || Math.min(160, h - 40 - all) === 160) head(g, title, w);
};

// ---------------------------------------------------------------- ten bets, as bars. `was` slides from another list
const nice = (t) => (t.trim() === '<bos>' ? '(start)' : t.trim());
export const bets = (list, { lead = 'The reliability of Wikipedia is very …', hot = [], was = null, pick = '', title = '' } = {}) => (g, w, h, s) => {
  const k = ease(clamp(s.k)), top = 172, lh = (h - top - 26) / 10, x0 = 470, wide = w - x0 - 210, max = Math.max(0.24, ...list.map((b) => b[1]), ...(was || []).map((b) => b[1]));
  put(g, lead, 80, 92, 44, { w: 600 });
  if (title) put(g, title, w - 80, 92, 38, { c: AMBER, a: 'right', w: 600 });
  g.fillStyle = LINE; g.fillRect(80, 122, w - 160, 2);
  const from = (t) => (was ? was.findIndex(([u]) => u === t) : -1);
  list.forEach(([t, p], i) => {
    const j = from(t), i0 = j < 0 ? (was ? 10.5 : i) : j, p0 = j < 0 ? 0 : was[j][1], row = i0 + (i - i0) * k, q = p0 + (p - p0) * k, y = top + row * lh, on = hot.includes(t) || pick === t;
    if (row > 9.9) return;
    g.globalAlpha = hot.length && !on ? 0.55 : 1;
    put(g, nice(t), x0 - 28, y + lh * 0.62, 43, { a: 'right', c: on ? AMBER : TXT, w: on ? 700 : 500 });
    box(g, x0, y + lh * 0.18, Math.max(5, (q / max) * wide), lh * 0.60, 8, on ? AMBER : pick ? '#3c4a52' : TEAL);
    put(g, pc(q), x0 + Math.max(5, (q / max) * wide) + 20, y + lh * 0.63, 38, { f: MONO, c: on ? AMBER : SOFT });
    g.globalAlpha = 1;
  });
};

// The sentence, and how it goes on. Typed out as s.k goes to 1.
export const goesOn = (word, rest, { lead = 'The reliability of Wikipedia is very', title = '', tint = TEAL, px = 62 } = {}) => (g, w, h, s) => {
  if (title) head(g, title, w);
  const text = `${lead} ${word} ${rest}`.replace(/\s+/g, ' ').replace(/ ([.,])/g, '$1'), n = Math.round(lead.length + 1 + clamp(s.k) * (text.length - lead.length)), a = lead.length + 1, b = a + word.length, q = text.length > 260 ? px * 0.72 : px, lh = q * 1.42;
  g.font = `500 ${q}px ${MATH}`;
  // Short texts sit in the middle of the screen, long ones start at the top.
  const lines = wrap(g, text, w - 170);
  let at = 0, y = Math.max(title ? 220 : 150, h * 0.46 - ((lines.length - 1) / 2) * lh);
  for (const l of lines) {
    // Three colours in one line: what we gave it, the word it picked, and the rest.
    let x = 80;
    for (const [i0, i1, c] of [[0, a, SOFT], [a, b, tint], [b, 1e6, TXT]]) {
      const p = l.slice(Math.max(0, i0 - at), Math.max(0, Math.min(i1, n) - at));
      if (Math.max(at, i0) < Math.min(at + l.length, i1, n) && p) x += put(g, p, x, y, q, { c, f: MATH });
    }
    at += l.length + 1; y += lh;
  }
};

// Pieces of text, with the part that lit the lamp glowing.
export const glow = (texts, title, tint = AMBER) => (g, w, h, s) => {
  head(g, title, w);
  const lh = (h - 180) / texts.length;
  texts.forEach((t, i) => {
    const a = clamp(s.k * (texts.length + 1) - i), y = 160 + i * lh + lh * 0.62;
    if (!a) return;
    g.globalAlpha = a;
    let q = 48, full = t.replace(/[[\]]/g, '');
    g.font = `500 ${q}px ${MATH}`; q = Math.min(q, (q * (w - 180)) / g.measureText(`… ${full} …`).width);
    let x = 80 + put(g, '… ', 80, y, q, { c: SOFT, f: MATH });
    t.split(/(\[.+?\])/).forEach((p) => {
      const hot = p[0] === '[', u = hot ? p.slice(1, -1) : p;
      if (!u) return;
      g.font = `500 ${q}px ${MATH}`;
      if (hot) { const wd = g.measureText(u).width; g.shadowColor = tint; g.shadowBlur = 40; box(g, x - 5, y - q * 0.86, wd + 10, q * 1.18, 8, tint); g.shadowBlur = 0; }
      x += put(g, u, x, y, q, { c: hot ? '#1a1205' : TXT, f: MATH, w: hot ? 700 : 500 });
    });
    put(g, ' …', x, y, q, { c: SOFT, f: MATH });
    g.globalAlpha = 1;
  });
};

// Its best guess after every floor. s.k 0 to 1 is the ride from floor 0 to 26.
export const floors = () => (g, w, h, s) => {
  head(g, 'Its best guess, floor by floor', w);
  const n = Math.round(clamp(s.k) * 26), per = 9, lh = (h - 170) / per;
  LENS.slice(0, n + 1).forEach((r, i) => {
    const c = Math.floor(i / per), x = 80 + c * 480, y = 160 + (i % per) * lh + lh * 0.62, [t, p] = r[0], same = /^very$/i.test(t.trim()), on = i === n;
    put(g, String(i), x + 48, y, 36, { f: MONO, c: SOFT, a: 'right' });
    put(g, nice(t), x + 76, y, 42, { c: same ? (on ? TXT : SOFT) : TEAL, w: on ? 700 : 500 });
    put(g, pc(p), x + 420, y, 34, { f: MONO, c: SOFT, a: 'right' });
  });
};

// ---------------------------------------------------------------- two lamps, five ideas
const plane = (w, h) => { const r = h * 0.36, cx = w * 0.40, cy = h * 0.53; return { r, cx, cy, P: ([x, y]) => [cx + x * r, cy - y * r] }; };
export const vec = (g, A, B, c, wd = 11, dash) => {
  const a = Math.atan2(B[1] - A[1], B[0] - A[0]);
  g.strokeStyle = c; g.lineWidth = wd; g.lineCap = 'round'; g.setLineDash(dash || []);
  g.beginPath(); g.moveTo(...A); g.lineTo(B[0] - 12 * Math.cos(a), B[1] - 12 * Math.sin(a)); g.stroke(); g.setLineDash([]);
  if (Math.hypot(B[0] - A[0], B[1] - A[1]) < 26) return;
  g.fillStyle = c; g.beginPath(); g.moveTo(...B);
  for (const d of [-0.45, 0.45]) g.lineTo(B[0] - 42 * Math.cos(a + d), B[1] - 42 * Math.sin(a + d));
  g.fill();
};
const axes = (g, w, h) => {
  const { cx, cy, r } = plane(w, h);
  g.strokeStyle = LINE; g.lineWidth = 3;
  g.beginPath(); g.moveTo(cx - r * 1.32, cy); g.lineTo(cx + r * 1.32, cy); g.moveTo(cx, cy - r * 1.32); g.lineTo(cx, cy + r * 1.24); g.stroke();
  put(g, 'lamp 1', cx + r * 1.32, cy + 48, 36, { c: SOFT, a: 'right' }); put(g, 'lamp 2', cx + 20, cy - r * 1.22, 36, { c: SOFT });
};
export const IDEAS5 = ['a joke', 'a doubt', 'a city', 'some code', 'a cat'];
// `of()` gives the toy as it is right now.
export const five = (of) => (g, w, h) => {
  const m = of(), { P, cx, cy } = plane(w, h);
  axes(g, w, h);
  if (!m) return;
  m.W.forEach((v, i) => { if (Math.hypot(...v) > 0.02) vec(g, [cx, cy], P(v), HUES[i]); });
  const x = w * 0.755;
  put(g, 'Ideas it keeps', x, 210, 40, { c: SOFT, w: 600 });
  m.W.forEach((v, i) => {
    const on = Math.hypot(...v) > 0.6, y = 300 + i * 84;
    g.globalAlpha = on ? 1 : 0.3;
    g.fillStyle = HUES[i]; g.beginPath(); g.arc(x + 16, y - 14, 16, 0, 7); g.fill();
    put(g, IDEAS5[i], x + 52, y, 46, { w: on ? 700 : 500 });
    g.globalAlpha = 1;
  });
  put(g, `${m.kept} of 5`, x, 790, 84, { f: MONO, c: m.kept > 2 ? TEAL : TXT, w: 600 });
};
// The untangler at work: grey dots are what it sees, white arrows are its own. `truth` shows what was really in there.
export const untangle = (of, truth = false) => (g, w, h) => {
  const { u, toy } = of(), { P, cx, cy } = plane(w, h);
  axes(g, w, h);
  if (!u) return;
  g.fillStyle = 'rgba(200,214,222,.38)';
  u.dots.forEach((d) => { const [x, y] = P(d); if (Math.abs(x - cx) < 620 && y > 30 && y < h - 20) g.beginPath(), g.arc(x, y, 5, 0, 7), g.fill(); });
  if (truth) toy.W.forEach((v, i) => { const q = 1.12 / Math.hypot(...v); vec(g, [cx, cy], P([v[0] * q, v[1] * q]), HUES[i], 26); });
  u.D.forEach((v) => vec(g, [cx, cy], P(v), '#ffffff', 8));
  const x = w * 0.755;
  put(g, 'Lost when rebuilt', x, 210, 40, { c: SOFT, w: 600 }); put(g, `${(u.lost() * 100).toFixed(0)}%`, x, 310, 88, { f: MONO, w: 600 });
  put(g, 'Examples seen', x, 440, 40, { c: SOFT, w: 600 }); put(g, (u.t * 64).toLocaleString('en-US'), x, 520, 60, { f: MONO, w: 600 });
  if (truth) put(g, 'Ideas found', x, 650, 40, { c: SOFT, w: 600 }), put(g, `${u.found()} of 5`, x, 750, 88, { f: MONO, c: TEAL, w: 600 });
};

// ---------------------------------------------------------------- a sound on twelve keys, and your copy of it
export const mixer = (of) => (g, w, h) => {
  const a = of() || [0, 0, 0, 0, 0, 0], m = mix(a), lost = miss(a), x0 = 90, cw = (w - 180) / 12, y0 = h - 130, top = 250, max = 1.6;
  put(g, 'the sound', 130, 92, 40, { c: SOFT, w: 600 }); box(g, 80, 60, 34, 34, 8, null, '#ffffff');
  put(g, 'yours', 420, 92, 40, { c: SOFT, w: 600 }); box(g, 372, 60, 34, 34, 8, TEAL);
  put(g, lost < 0.002 ? 'Perfect' : `${Math.round(lost * 100)}% off`, w - 80, 104, 66, { f: MONO, a: 'right', c: lost < 0.002 ? TEAL : AMBER, w: 600 });
  NOTES.forEach((n, i) => {
    const x = x0 + i * cw, H = (v) => (Math.min(v, max) / max) * (y0 - top);
    box(g, x + 12, y0 - H(m[i]), cw - 24, H(m[i]), 6, m[i] > SONG[i] + 0.03 ? RED : TEAL);
    if (SONG[i]) box(g, x + 6, y0 - H(SONG[i]), cw - 12, H(SONG[i]), 8, null, '#ffffff');
    g.fillStyle = LINE; g.fillRect(x, y0, cw, 3);
    put(g, n, x + cw / 2, y0 + 62, 42, { a: 'center', c: SONG[i] ? TXT : SOFT, w: 600 });
  });
};

// 2,304 numbers go out to 16,384 and come back. k: 0 only the lamps, 1 the wide middle, 2 the way back
export const untangler = (g, w, h, s) => {
  const k = s.k, col = (x, n, wd, c, on) => {
    const lh = 600 / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < wd; j++) { const id = i * wd + j, lit = on(id); g.fillStyle = lit ? c : 'rgba(232,237,240,.10)'; g.beginPath(); g.arc(x + (j - (wd - 1) / 2) * lh, 100 + (i + 0.5) * lh, lh * 0.34, 0, 7); g.fill(); }
  };
  const r = (i) => ((i * 7919 + 13) % 101) / 101, fan = (x0, h0, x1, h1, a) => { g.globalAlpha = a; g.fillStyle = 'rgba(45,212,191,.13)'; g.beginPath(); g.moveTo(x0, 400 - h0); g.lineTo(x1, 400 - h1); g.lineTo(x1, 400 + h1); g.lineTo(x0, 400 + h0); g.fill(); g.globalAlpha = 1; };
  const a = clamp(k), b = clamp(k - 1);
  fan(250, 300, 540, 300, a); fan(980, 300, 1270, 300, b);
  col(200, 16, 2, BLUE, (i) => r(i) > 0.25);
  put(g, '2,304 lamps', 200, 770, 42, { a: 'center', c: SOFT, w: 600 });
  if (a > 0) { g.globalAlpha = a; col(760, 24, 16, AMBER, (i) => [37, 118, 171, 260, 333].includes(i)); put(g, '16,384 ideas, nearly all off', 760, 770, 42, { a: 'center', c: SOFT, w: 600 }); g.globalAlpha = 1; }
  if (b > 0) { g.globalAlpha = b; col(1320, 16, 2, TEAL, (i) => r(i) > 0.25); put(g, 'the same 2,304?', 1310, 770, 42, { a: 'center', c: SOFT, w: 600 }); g.globalAlpha = 1; }
};

// The night sky of a mind. A few stars found (k), the rest only felt.
export const sky = (g, w, h, s) => {
  let q = 9; const r = () => (q = (q * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 2400; i++) {
    const x = r() * w, y = r() * (h - 130), found = i % 120 === 7, a = found ? clamp(s.k * 24 - Math.floor(i / 120)) : 0;
    g.fillStyle = `rgba(150,170,190,${0.05 + r() * 0.12})`; g.beginPath(); g.arc(x, y, 2 + r() * 2.5, 0, 7); g.fill();
    if (a) { g.globalAlpha = a; g.fillStyle = '#ffe2a8'; g.shadowColor = AMBER; g.shadowBlur = 34; g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); g.shadowBlur = 0; g.globalAlpha = 1; }
  }
  put(g, 'found', 80, h - 44, 44, { c: AMBER, w: 700 }); put(g, 'still dark', 250, h - 44, 44, { c: SOFT, w: 600 });
  put(g, 'a drawing', w - 80, h - 44, 34, { c: SOFT, a: 'right' });
};

// 36 + 59. k 0 what it says it did, 1 what was seen inside
export const sum = (inside) => (g, w, h, s) => {
  put(g, '36 + 59', w / 2, 200, 130, { a: 'center', f: MONO, w: 600 });
  const k = clamp(s.k);
  if (!inside) {
    g.globalAlpha = k;
    put(g, 'What it says it did', w / 2, 330, 44, { a: 'center', c: SOFT, w: 600 });
    ['6 + 9 = 15', 'write 5, carry the 1', '3 + 5 + 1 = 9'].forEach((t, i) => put(g, t, w / 2, 470 + i * 110, 74, { a: 'center', f: MATH, it: true }));
    put(g, '95', w / 2, 860, 120, { a: 'center', f: MONO, c: TEAL, w: 700 });
    g.globalAlpha = 1;
    return;
  }
  put(g, 'What was seen inside', w / 2, 300, 44, { a: 'center', c: SOFT, w: 600 });
  const card = (x, c, a, b, d) => { box(g, x - 300, 370, 600, 250, 28, '#11181c', c); put(g, a, x, 440, 42, { a: 'center', c: SOFT, w: 600 }); put(g, b, x, 530, 74, { a: 'center', f: MONO, c, w: 600 }); put(g, d, x, 588, 36, { a: 'center', c: SOFT }); };
  g.globalAlpha = clamp(k * 3); card(400, AMBER, 'One path: roughly', '90-something', 'about how big');
  g.globalAlpha = clamp(k * 3 - 1); card(1120, BLUE, 'Another: the end', '6 + 9 → …5', 'only the last digit');
  g.globalAlpha = clamp(k * 3 - 2); vec(g, [400, 630], [690, 770], AMBER, 7); vec(g, [1120, 630], [830, 770], BLUE, 7); put(g, '95', w / 2, 870, 130, { a: 'center', f: MONO, c: TEAL, w: 700 });
  g.globalAlpha = 1;
};

// Six words, and where the doubt was sitting.
export const row6 = (hot) => (g, w, h, s) => {
  const W = ['The', 'reliability', 'of', 'Wikipedia', 'is', 'very'], k = clamp(s.k);
  g.font = `600 66px ${MATH}`;
  const wide = W.map((t) => g.measureText(t).width), all = wide.reduce((a, b) => a + b, 0) + 5 * 34;
  let x = (w - all) / 2;
  W.forEach((t, i) => {
    const on = t === hot;
    if (on) { g.shadowColor = AMBER; g.shadowBlur = 60 * k; box(g, x - 16, 400, wide[i] + 32, 96, 16, `rgba(255,181,71,${0.95 * k})`); g.shadowBlur = 0; }
    put(g, t, x, 470, 66, { f: MATH, w: 600, c: on && k > 0.5 ? '#1a1205' : TXT });
    if (on) put(g, 'the doubt lit up here', x + wide[i] / 2, 590, 42, { a: x > w * 0.6 ? 'center' : 'center', c: AMBER, w: 600 });
    if (hot === 'very' && t === 'Wikipedia' && k > 0.5) put(g, 'but this is the doubtful one', x + wide[i] / 2, 350, 42, { a: 'center', c: SOFT, w: 600 });
    x += wide[i] + 34;
  });
};

// ---------------------------------------------------------------- chalk
const it = (t, o) => ({ t, it: true, ...o }), low = (t) => ({ t, low: true }), up = (t) => ({ t, up: true });
export const add7 = (n) => (g, w, h, s) => steps(g, w, h, [
  'What the next floor gets = what came up,\nplus one note from this floor',
  ['new numbers  =  old numbers  +  ', it('note'), '(old numbers)'],
  [it('x'), low('21'), '  =  ', it('x'), low('20'), '  +  ', it('f'), '(', it('x'), low('20'), ')'],
], n, s);
export const chords7 = (n) => (g, w, h, s) => steps(g, w, h, [
  'Pick three keys out of n.\nThe order does not matter.',
  [it('n'), ' × (', it('n'), ' − 1) × (', it('n'), ' − 2) / 6'],
  ['2,304 lamps   →   2,035,778,304'],
], n, s);
export const read7 = (n) => (g, w, h, s) => steps(g, w, h, [
  'How strong is the idea? Multiply each lamp\nby how much it belongs, and add up',
  ['idea  =  ', it('a'), low('1'), it('d'), low('1'), '  +  ', it('a'), low('2'), it('d'), low('2'), '  +  …'],
  [it('f'), '  =  ', it('a'), ' · ', it('d')],
], n, s);
export const sae7 = (n) => (g, w, h, s) => steps(g, w, h, [
  'Rebuild the lamps from ideas. Lose little.\nUse few.',
  ['pain  =  (', it('lamps'), ' − ', it('rebuilt'), ')', up('2'), '  +  ', it('ideas used')],
  [it('L'), '  =  ‖ ', it('a'), ' − ', it('â'), ' ‖', up('2'), '  +  λ Σ | ', it('f'), low('i'), ' |'],
], n, s);
export const guess7 = (g, w, h) => {
  write(g, 'one lamp = one idea ?', w / 2, h * 0.3, 96, { italic: true });
  ['lamp 1 → cats', 'lamp 2 → jokes', 'lamp 3 → doubt'].forEach((t, i) => write(g, t, w / 2, h * 0.52 + i * 104, 66, { colour: i === 2 ? MINT : DIM, italic: true }));
};
export const mixed7 = (g, w, h) => {
  write(g, 'lamp 1393', w * 0.22, h * 0.5, 80, { italic: true });
  [['doubt', PINK], ['LiDAR', CHALK], ['goji berries', CHALK], ['C-SPAN', CHALK], ['Nortel', CHALK]].forEach(([t, c], i) => { const y = h * (0.16 + i * 0.17); arrow(g, w * 0.36, h * 0.5, w * 0.56, y, DIM, 5); write(g, t, w * 0.6, y, 70, { align: 'left', colour: c, italic: true }); });
};
