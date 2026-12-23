// The Python in chapter 4. Same fields as programs.js: coder.js explains them.
//
//   collapse  two straight rows are one straight row      bend  the fold itself
//   moon      fold until it reaches the Moon              deep  a real deep network, missing one word

import { PLACES40, SMALL } from './smallnet.js';

const near = (a, b, d) => typeof a === 'number' && Math.abs(a - b) <= d;
const list = (a, n) => `[${Array.from({ length: a.length / n }, (_, i) => `[${a.slice(i * n, i * n + n).join(', ')}]`).join(', ')}]`;

export const CODE4 = {
  collapse: {
    id: 'c4-collapse',
    start: 'def row_one(x):\n    return 2 * x + 1\n\ndef row_two(x):\n    return 3 * x + 4\n\nboth = row_two(row_one(5))\none  = ___ * 5 + 7',
    answer: 'def row_one(x):\n    return 2 * x + 1\n\ndef row_two(x):\n    return 3 * x + 4\n\nboth = row_two(row_one(5))\none  = 6 * 5 + 7',
    chips: ['5', '6', '7'],
    look: 'x gets multiplied by 2. Then all of that gets multiplied by 3.',
    try: '2, times 3.',
    why: 'Tip it by 2, then by 3, and you have tipped it by 6. One row could do that by itself.',
    watch: ['both', 'one'],
    before: (r, c, w) => w.theatre.put({ on: 'map', card: 'squash', short: 1, light: 'dim' }),
    act: (r, v, was, c, w) => typeof v.one === 'number' && v.one === v.both && was.one === undefined && w.theatre.shorter(),
    check({ v }) {
      if (near(v.one, v.both, 1e-9)) return true;
      return `Two rows say ${v.both}. Your one row says ${v.one}. Almost.`;
    },
    won: (v) => `${v.both}. And ${v.one}. Two rows, doing the work of one.`,
  },

  bend: {
    id: 'c4-bend',
    start: 'def bend(h):\n    if h < 0:\n        return ___\n    return h\n\nabove = bend(3)\nbelow = bend(-2)',
    answer: 'def bend(h):\n    if h < 0:\n        return 0\n    return h\n\nabove = bend(3)\nbelow = bend(-2)',
    chips: ['h', '0', '-h'],
    look: 'Paper above the table stays where it is. Paper under the table can\'t go there.',
    try: 'How high is the table? <code>0</code>',
    why: 'That\'s max(0, h), spelled out. Every fold in this chapter is this one “if”.',
    watch: ['above', 'below'],
    before: (r, c, w) => w.theatre.look({ lie: 0, lines: [0, 0, 0, 0] }, 400),
    act: (r, v, was, c, w) => v.below === 0 && was.below === undefined && w.theatre.look({ lie: 1, lines: [1, 0, 0, 0] }, 1200),
    check({ v }) {
      if (v.above === 3 && v.below === 0) return true;
      if (v.below === -2) return 'It just went under the table. Nothing folded.';
      if (v.below === 2) return 'Ha. You flipped it up. That\'s a fold too, but the table is lower than that.';
      return 'Below the table should come out as the height of the table.';
    },
    won: () => '3 stays 3. −2 becomes 0. That\'s a fold.',
  },

  moon: {
    id: 'c4-moon',
    start: 'tall  = 0.0000001  # one sheet, in kilometres\nfolds = 0\n\nwhile tall < 384400:\n    tall  = tall ___ 2\n    folds = folds + 1',
    answer: 'tall  = 0.0000001  # one sheet, in kilometres\nfolds = 0\n\nwhile tall < 384400:\n    tall  = tall * 2\n    folds = folds + 1',
    chips: ['+', '*', '-'],
    look: 'One fold, and the stack is twice as thick.',
    try: 'Twice as thick is times two: <code>*</code>',
    why: 'Plus two would crawl. Times two explodes. 384,400 km is how far the Moon is.',
    watch: ['tall', 'folds'],
    pace: 5600,
    before: (r, c, w) => (w.moon.put({ km: 0 }), w.shot?.('gap')),
    act: (r, v, was, c, w) => typeof v.tall === 'number' && v.tall !== was.tall && w.moon.tower(v.tall),
    check({ v }) {
      if (v.folds === 42) return true;
      if (typeof v.folds !== 'number') return 'It never got there. Look at the gap again.';
      return `${v.folds.toLocaleString('en-US')} folds? Folding doubles it. It doesn't add two.`;
    },
    won: () => '42. Now you can win that bet at dinner.',
  },

  deep: {
    id: 'c4-deep',
    start: 'def think(x):\n    for row in rows:\n        x = ___(row(x))\n    return cut(x)\n\nright = test(think)',
    answer: 'def think(x):\n    for row in rows:\n        x = bend(row(x))\n    return cut(x)\n\nright = test(think)',
    chips: ['list', 'bend', 'max'],
    look: 'Tip it. Then what? Without the second bit, three rows are one row.',
    try: 'It\'s your own “if” from before: <code>bend</code>',
    why: 'Tip, fold. Tip, fold. Then one straight cut. That loop is what the word deep means.',
    // The knobs are the ones the table shows (smallnet.js). `test` asks about forty places in town.
    setup: () => `W = [${SMALL.W.map((w, k) => list(w, SMALL.shape[k])).join(', ')}]
B = [${SMALL.B.map((b) => `[${b.join(', ')}]`).join(', ')}]
def make(w, b):
    def row(x):
        return [sum([p * q for p, q in zip(line, x)]) + s for line, s in zip(w, b)]
    return row
rows = [make(W[0], B[0]), make(W[1], B[1])]
def cut(x):
    return make(W[2], B[2])(x)[0] > 0
def bend(x):
    return [max(0, h) for h in x]
PLACES = [${PLACES40.map((p) => `(${p.join(', ')})`).join(', ')}]
def test(f):
    return sum([1 for e, n, belgium in PLACES if f([e, n]) == (belgium == 1)])`,
    watch: ['right'],
    before: (r, c, w) => w.theatre.small(false),
    act: (r, v, was, c, w) => v.right >= 30 && was.right === undefined && w.theatre.small(true),
    check({ v }) {
      if (v.right >= 30) return true;
      return `${v.right} of 40. Flat paper, straight line. Something in there has to fold.`;
    },
    won: (v) => `${v.right} of 40 places right. With 16 folds in two rows. It took you 64 in one row.`,
  },
};
