// The cards on the magician's easel. Each one is [width, height, draw]. The size is in metres, and
// `S.short` counts how many times the reader has asked for fewer words.
import { GREEN, INK, line, PX, RED, SANS, SOFT } from './ink.js';

const W = 1.26, H = 0.74, cx = (W * PX) / 2;
const frame = (g, w, h) => {
  g.strokeStyle = 'rgba(60,42,24,.75)';
  g.lineWidth = 7;
  g.strokeRect(34, 34, w - 68, h - 68);
  g.lineWidth = 2;
  g.strokeRect(50, 50, w - 100, h - 100);
};
const say = (g, y, text, s = 74, c = INK, w = 650) => line(g, cx, y, [[text, { f: 'sans', s, c, w }]], { align: 'center', fit: W * PX - 190 });
const sum = (g, y, bits, fit = W * PX - 200) => line(g, cx, y, bits, { align: 'center', fit });
const m = (t, s, c = INK, o = {}) => [t, { f: 'math', s, c, ...o }], n = (t, s, c = INK, o = {}) => [t, { f: 'math', s, c, it: false, ...o }];
const under = (g, [x, w], y, c, text) => {
  g.strokeStyle = c;
  g.lineWidth = 6;
  g.beginPath();
  g.moveTo(x - w / 2, y);
  g.lineTo(x - w / 2, y + 18);
  g.lineTo(x + w / 2, y + 18);
  g.lineTo(x + w / 2, y);
  g.stroke();
  g.fillStyle = c;
  g.font = `600 44px ${SANS}`;
  g.textAlign = 'center';
  g.fillText(text, x, y + 74);
  g.textAlign = 'left';
};
const card = (draw) => [W, H, (g, w, h, S) => (frame(g, w, h), draw(g, S.short, S, w, h))];

export const CARDS = {
  // Two straight rows squash into one.
  squash: card((g, k) => {
    if (k === 0) {
      say(g, 190, 'row one', 50, SOFT);
      sum(g, 330, [n('2', 150), m('x', 150), n(' + 1', 150)]);
      say(g, 500, 'row two', 50, SOFT);
      sum(g, 650, [n('3 × ', 150, RED), n('that', 130, INK, { it: true }), n(' + 4', 150, RED)]);
    } else if (k === 1) {
      say(g, 230, 'both rows', 50, SOFT);
      sum(g, 480, [n('3', 190, RED), n('(', 190, RED), n('2', 190), m('x', 190), n(' + 1', 190), n(')', 190, RED), n(' + 4', 190, RED)]);
    } else {
      say(g, 230, k === 2 ? 'both rows, tidied up' : 'any number of rows', 50, SOFT);
      const q = k === 2 ? [n('6', 260), m('x', 260), n(' + 7', 260)] : [m('m', 260, GREEN), m('x', 260), n(' + ', 260), m('b', 260, GREEN)];
      sum(g, 500, q);
      if (k === 2) say(g, 670, 'one row could do that', 56, GREEN);
      else say(g, 670, 'still one straight line', 56, RED);
    }
  }),
  // The bend, said in fewer and fewer words.
  bend: card((g, k) => {
    if (k === 0) {
      say(g, 360, 'If it’s under zero,', 118);
      say(g, 520, 'make it zero.', 118);
    } else if (k === 1) {
      const s = sum(g, 440, [n('the bigger of ', 128, INK, { it: true }), n('0', 150, GREEN), n(' and ', 128, INK, { it: true }), m('h', 150, RED)]);
      under(g, s[1], 480, GREEN, 'the table');
      under(g, s[3], 480, RED, 'the paper');
    } else if (k === 2) {
      const s = sum(g, 460, [n('max', 220), n('(', 220), n('0', 220, GREEN), n(', ', 220), m('h', 220, RED), n(')', 220)]);
      under(g, s[2], 510, GREEN, 'the table');
      under(g, s[4], 510, RED, 'the paper');
    } else {
      const s = sum(g, 460, [n('max', 180), n('(', 180), n('0', 180, GREEN), n(', ', 180), m('m', 180, RED), m('x', 180), n(' + ', 180), m('b', 180, RED), n(')', 180)]);
      under(g, s[5], 510, RED, 'tilt');
      under(g, s[7], 510, RED, 'height');
    }
  }),
  // Pieces of paper: side by side against one after another.
  pow: card((g, k) => {
    if (k === 0) {
      say(g, 200, 'one fold', 52, SOFT);
      sum(g, 400, [n('2', 230), n(' pieces', 110, SOFT, { it: true })]);
      say(g, 600, 'and every fold after it?', 60, RED);
    } else if (k === 1) {
      say(g, 210, 'six folds', 52, SOFT);
      sum(g, 470, [n('2 × 2 × 2 × 2 × 2 × 2', 150)]);
      sum(g, 660, [n('= 64', 130, GREEN)]);
    } else {
      say(g, 200, k === 2 ? 'six folds' : 'any number of folds', 52, SOFT);
      const s = sum(g, 540, [n('2', 330), ...(k === 2 ? [n('6', 170, RED, { up: 150 })] : [m('n', 180, RED, { up: 150 })])]);
      g.font = `600 48px ${SANS}`;
      g.fillStyle = RED;
      g.textAlign = 'left';
      g.fillText('folds', s[1][0] + 90, 360);
    }
  }),
  // What the famous proof says, and what it leaves out.
  proof: card((g, k) => {
    say(g, 170, 'PROVEN, 1989', 52, SOFT);
    say(g, 320, 'One row of folds is enough.', 96);
    say(g, 440, 'For any shape at all.', 96);
    if (k > 0) say(g, 580, 'How many folds?  Didn’t say.', 62, RED);
    if (k > 1) say(g, 670, 'How do you find them?  Didn’t say.', 62, RED);
  }),
  // The pipe past every floor.
  skip: card((g, k) => {
    say(g, 190, k ? 'the fix' : 'every floor', 52, SOFT);
    if (k) {
      const s = sum(g, 430, [m('x', 190, GREEN), n(' + ', 190), n('fold', 150), n('(', 190), m('x', 190), n(')', 190)]);
      under(g, s[0], 480, GREEN, 'what you had');
      g.fillStyle = SOFT;
      g.font = `600 44px ${SANS}`;
      g.textAlign = 'center';
      g.fillText('the new bit', (s[2][0] + s[5][0]) / 2, 572);
      g.textAlign = 'left';
    } else {
      sum(g, 430, [n('fold', 150), n('(', 190), m('x', 190), n(')', 190)]);
      say(g, 600, 'what you had? changed.', 66, RED);
    }
  }),
  // A deep network, in one line.
  deep: card((g, k) => {
    if (k === 0) {
      const q = ['fold', 'fold what you got', 'fold what you got', 'fold what you got'];
      q.forEach((t, j) => (line(g, 330, 210 + j * 145, [[String(j + 1), { f: 'mono', s: 70, c: SOFT, w: 600 }]]), line(g, 440, 210 + j * 145, [[t, { f: 'sans', s: 88, w: 650 }]])));
    } else if (k === 1) {
      sum(g, 400, [n('fold', 118, '#1b5fa8'), n('(', 150, '#1b5fa8'), n('fold', 118, GREEN), n('(', 150, GREEN), n('fold', 118, '#a8641b'), n('(', 150, '#a8641b'), n('fold', 118, RED), n('(', 150, RED), m('x', 150), n(')', 150, RED), n(')', 150, '#a8641b'), n(')', 150, GREEN), n(')', 150, '#1b5fa8')]);
      say(g, 600, 'read it from the inside out', 56, SOFT);
    } else {
      say(g, 250, 'That is all', 80, SOFT);
      say(g, 460, 'deep', 230, INK, 750);
      say(g, 620, 'means.', 80, SOFT);
    }
  }),
};
