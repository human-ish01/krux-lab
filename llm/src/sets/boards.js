// What the big lamp wall can show when it isn't showing a photo: numbers, and one formula that gets
// shorter every time. Light on black. Each one gives back a function that draws on a 1024 square.
import { MONO, SANS, line } from './ink.js';

const W = '#ffffff', SOFT = '#8d979b', TEAL = '#5eead4', WARM = '#fdba74', RED = '#fb7185';
const sign = (n) => String(n).replace('-', '−');
const grey = (v) => { const q = Math.round(28 + v * 2.05); return `rgb(${q},${q},${q})`; };

// Nine numbers of a slide that likes "dark on the left, bright on the right", and three bits of photo.
export const LIKES = [-1, 0, 1, -1, 0, 1, -1, 0, 1];
export const BITS = { edge: [10, 10, 90, 10, 10, 90, 10, 10, 90], flat: [50, 50, 50, 50, 50, 50, 50, 50, 50], other: [90, 10, 10, 90, 10, 10, 90, 10, 10] };
export const score = (bit) => LIKES.reduce((a, w, i) => a + w * BITS[bit][i], 0);

function grid(g, x, y, size, nums, look, on = -1) {
  const q = size / 3;
  nums.forEach((n, i) => {
    const px = x + (i % 3) * q, py = y + Math.floor(i / 3) * q, [back, ink] = look(n);
    g.fillStyle = back;
    g.fillRect(px + 4, py + 4, q - 8, q - 8);
    if (i === on) (g.strokeStyle = TEAL), (g.lineWidth = 8), g.strokeRect(px + 4, py + 4, q - 8, q - 8);
    g.fillStyle = ink;
    g.font = `600 ${q * 0.42}px ${MONO}`;
    g.textAlign = 'center';
    g.fillText(sign(n), px + q / 2, py + q * 0.65);
  });
}
const slideLook = (n) => [n > 0 ? '#0f6b5f' : n < 0 ? '#7f1d34' : '#1c2224', W];
const photoLook = (v) => [grey(v), v > 55 ? '#0b0f10' : W];
const small = (g, t, x, y, c = SOFT, s = 40) => ((g.fillStyle = c), (g.font = `500 ${s}px ${SANS}`), (g.textAlign = 'center'), g.fillText(t, x, y));

// Multiply what touches, add it all up. `short`: 0 the two grids, 1 written out, 2 with letters, 3 one sign.
export const match = (bit = 'edge', short = 0) => (g) => {
  const p = BITS[bit], s = score(bit);
  small(g, 'the slide', 262, 120);
  small(g, 'a bit of photo', 762, 120);
  grid(g, 82, 160, 360, LIKES, slideLook);
  grid(g, 582, 160, 360, p, photoLook);
  small(g, '×', 512, 370, W, 90);
  if (short === 0) {
    small(g, 'multiply what touches. add it all up.', 512, 660, W, 52);
    small(g, sign(s), 512, 880, s > 0 ? TEAL : s < 0 ? RED : SOFT, 190);
    return;
  }
  const o = { s: 60, f: 'mono', c: W, w: 500 }, dim = { ...o, c: SOFT, gap: 14 };
  line(g, 512, 660, [['−1', { ...o, c: RED }], ['×', dim], [`${p[0]}`, o], ['+', dim], ['0', o], ['×', dim], [`${p[1]}`, o], ['+', dim], ['1', { ...o, c: TEAL }], ['×', dim], [`${p[2]}`, o], ['+ …', dim]], { align: 'center', fit: 940 });
  if (short === 1) return void small(g, `= ${sign(s)}`, 512, 850, TEAL, 130);
  const m = { s: 104, c: W }, sub = { s: 56, c: W, up: -22 }, plus = { s: 80, c: SOFT, it: false, gap: 26 };
  if (short === 2) return void line(g, 512, 850, [['w', m], ['1', sub], ['x', m], ['1', sub], ['+', plus], ['w', m], ['2', sub], ['x', m], ['2', sub], ['+ … +', plus], ['w', m], ['9', sub], ['x', m], ['9', sub]], { align: 'center', fit: 940 });
  line(g, 512, 880, [['h', { ...m, s: 190 }], ['=', { ...plus, s: 130, gap: 60 }], ['Σ', { ...m, s: 230, it: false, c: TEAL }], ['w', { ...m, s: 190, gap: 20 }], ['x', { ...m, s: 190 }]], { align: 'center', fit: 940 });
};

// The same thing, walking. `short`: 0 plain words, 1 with a place, 2 with the fold.
export const walk = (short = 0) => (g) => {
  // A photo of 9 by 6 dots, a bright door in the dark, and the slide's box at stop (3, 1).
  const q = 70, x0 = 197, y0 = 70;
  for (let r = 0; r < 6; r++) for (let c = 0; c < 9; c++) {
    g.fillStyle = grey(c >= 5 && r >= 1 ? 90 : 10 + ((r * 7 + c * 5) % 5));
    g.fillRect(x0 + c * q + 3, y0 + r * q + 3, q - 6, q - 6);
  }
  const bx = x0 + 3 * q, by = y0 + q;
  g.strokeStyle = TEAL;
  g.lineWidth = 10;
  g.strokeRect(bx, by, q * 3, q * 3);
  g.fillStyle = TEAL;
  g.font = `italic 500 58px Georgia, serif`;
  g.textAlign = 'center';
  g.fillText('x', (x0 + bx) / 2, by - 18);
  g.fillText('y', bx - 36, (y0 + by) / 2 + 18);
  g.lineWidth = 5;
  g.beginPath(); g.moveTo(x0, by - 6); g.lineTo(bx - 10, by - 6); g.moveTo(bx - 8, y0); g.lineTo(bx - 8, by - 10); g.stroke();
  const m = { s: 120, c: W }, t = { ...m, c: TEAL }, s = { ...m, c: SOFT, it: false };
  if (short === 0) {
    small(g, 'go x to the right, y down.', 512, 600, W, 58);
    small(g, 'multiply what touches. add it all up.', 512, 690, W, 58);
    small(g, 'next stop. do it again.', 512, 780, W, 58);
    return;
  }
  const sum = [['Σ', { ...m, s: 170, it: false, c: TEAL }], ['w', { ...m, gap: 12 }], ['(', s], ['i, j', { ...m, s: 96, c: WARM }], [')', s], [' p', m], ['(', s], ['x', t], ['+', { ...s, s: 90 }], ['i', { ...m, c: WARM }], [', ', s], ['y', t], ['+', { ...s, s: 90 }], ['j', { ...m, c: WARM }], [')', s]];
  const left = [['h', m], ['(', s], ['x, y', t], [')', s], ['=', { ...s, s: 100, gap: 30 }]];
  if (short === 1) line(g, 512, 680, [...left, ...sum], { align: 'center', fit: 960 });
  else {
    line(g, 512, 620, left.slice(0, 5), { align: 'center', fit: 960 });
    line(g, 512, 770, [['max', { ...m, it: false, c: W }], ['( 0, ', s], ...sum, [')', s]], { align: 'center', fit: 960 });
  }
  small(g, 'w: the slide     p: the photo     i, j: which hole of the slide', 512, 860, SOFT, 36);
};

// How far apart are two things? `short`: 0 two numbers each, 1 the school formula, 2 as long as you like.
export const apart = (short = 0) => (g) => {
  const x0 = 250, y0 = 560, a = [330, 470], b = [730, 190];
  g.strokeStyle = 'rgba(255,255,255,.13)';
  g.lineWidth = 3;
  for (let i = 0; i < 6; i++) (g.beginPath(), g.moveTo(x0, y0 - i * 90), g.lineTo(830, y0 - i * 90), g.moveTo(x0 + i * 116, y0), g.lineTo(x0 + i * 116, 90), g.stroke());
  g.lineWidth = 8;
  g.strokeStyle = SOFT;
  g.beginPath(); g.moveTo(...a); g.lineTo(b[0], a[1]); g.lineTo(...b); g.stroke();
  g.strokeStyle = TEAL;
  g.lineWidth = 12;
  g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke();
  for (const [q, n] of [[a, 'cat'], [b, 'dog']]) (g.fillStyle = W), g.beginPath(), g.arc(...q, 20, 0, 7), g.fill(), small(g, n, q[0], q[1] - 40, W, 50);
  small(g, '4', (a[0] + b[0]) / 2, a[1] + 56, W, 56);
  small(g, '3', b[0] + 44, (a[1] + b[1]) / 2 + 16, W, 56);
  small(g, short ? '5' : '?', 490, 300, TEAL, 80);
  const m = { s: 120, c: W }, s = { ...m, c: SOFT, it: false }, up = { s: 64, c: W, up: 52, it: false };
  if (short === 0) return void small(g, 'square them. add. take the root.', 512, 800, W, 58);
  if (short === 1) return void line(g, 512, 810, [['d', m], ['=', { ...s, gap: 40 }], ['√', { ...s, c: W, s: 150 }], ['4', { ...m, it: false }], ['2', up], ['+', { ...s, gap: 30 }], ['3', { ...m, it: false }], ['2', up]], { align: 'center' });
  line(g, 512, 810, [['d', { ...m, s: 150 }], ['=', { ...s, gap: 40 }], ['√', { ...s, c: W, s: 190 }], ['Σ', { ...m, s: 190, it: false, c: TEAL }], ['(', { ...s, gap: 12 }], ['a', { ...m, s: 150 }], ['−', { ...s, gap: 24 }], ['b', { ...m, s: 150 }], [')', s], ['2', { ...up, s: 76, up: 70 }]], { align: 'center', fit: 940 });
  small(g, 'over all 4,096 numbers', 512, 930, SOFT, 44);
};

// How many knobs the first row needs, with one slide for the whole photo, and with a new one for every stop.
export const knobs = (each = false) => (g) => {
  small(g, each ? 'a new slide at every stop' : 'the same slide everywhere', 512, 190, W, 62);
  const n = each ? '29,142,414,400' : '23,296';
  g.fillStyle = each ? RED : TEAL;
  g.textAlign = 'center';
  g.font = `600 ${each ? 112 : 210}px ${MONO}`;
  g.fillText(n, 512, 540);
  small(g, 'knobs, for the first row', 512, 680, SOFT, 54);
};

// Eight photos, for the rule game. `state[i]`: 0 nothing yet, 1 caught rightly, 2 caught wrongly, 3 missed.
export const album = (imgs, state = []) => (g) => {
  imgs.forEach((im, i) => {
    const c = i % 3, r = Math.floor(i / 3), q = 318, x = 25 + c * 328, y = 25 + r * 328, s = state[i] || 0;
    g.globalAlpha = s === 3 || (state.length && !s) ? 0.28 : 1;
    if (im) g.drawImage(im, x, y, q, q);
    g.globalAlpha = 1;
    if (s === 1 || s === 2) (g.strokeStyle = s === 1 ? '#2dd4bf' : '#fb3f5c'), (g.lineWidth = 16), g.strokeRect(x + 8, y + 8, q - 16, q - 16);
  });
};

// Three padlocks: what AlexNet was waiting for. `open`: how many of them are open.
export const locks = (open = 0) => (g) => {
  ['pictures', 'computers', 'people'].forEach((name, i) => {
    const on = i < open, x = 190 + i * 322, y = 560, c = on ? TEAL : RED, up = on ? 62 : 0;
    const metal = g.createLinearGradient(x - 120, 0, x + 120, 0);
    for (const [at, v] of [[0, 90], [0.3, 235], [0.55, 150], [1, 70]]) metal.addColorStop(at, `rgb(${v},${v + 3},${v + 6})`);
    g.strokeStyle = metal;
    g.lineWidth = 34;
    g.beginPath(); g.moveTo(x - 74, y - 90 + (on ? -up + 6 : 10)); g.lineTo(x - 74, y - 190 - up); g.arc(x, y - 190 - up, 74, Math.PI, 0); g.lineTo(x + 74, y + 10 - (on ? 0 : 20)); g.stroke();
    const body = g.createLinearGradient(x - 130, y - 90, x + 130, y + 150);
    for (const [at, q] of on ? [[0, '#5eead4'], [0.45, '#0f9f8d'], [1, '#075e54']] : [[0, '#fda4af'], [0.45, '#be2846'], [1, '#6b1026']]) body.addColorStop(at, q);
    g.fillStyle = body;
    g.beginPath(); g.roundRect(x - 130, y - 92, 260, 230, 34); g.fill();
    g.fillStyle = '#05090a';
    g.beginPath(); g.arc(x, y + 6, 27, 0, 7); g.fill();
    g.beginPath(); g.moveTo(x - 13, y + 14); g.lineTo(x + 13, y + 14); g.lineTo(x + 20, y + 84); g.lineTo(x - 20, y + 84); g.fill();
    small(g, name, x, y + 232, c, 60);
  });
};
