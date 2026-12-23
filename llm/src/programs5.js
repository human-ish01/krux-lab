// The Python in chapter 5. Same fields as programs.js: coder.js explains them.
//
//   score    a slide on a bit of photo      walk   the same slide, everywhere
//   nearest  who hangs close to the baby elephant     eye    a whole small eye, missing one word

import { DIGITS } from './eye/digits.js';
import { NEAR } from './said.js';
import { match, walk } from './sets/boards.js';

const list = (a) => `[${a.join(', ')}]`;
const same = (a, b) => Array.isArray(a) && a.length === b.length && a.every((v, i) => v === b[i]);
const board = (w, art) => w.wall.put({ pic: 'cat', art });

export const CODE5 = {
  score: {
    id: 'c5-score',
    start: 'slide = [-1, 0, 1, -1, 0, 1, -1, 0, 1]\nphoto = [10, 10, 90, 10, 10, 90, 10, 10, 90]\n\nh = 0\nfor w, x in zip(slide, photo):\n    h = h + w ___ x',
    answer: 'slide = [-1, 0, 1, -1, 0, 1, -1, 0, 1]\nphoto = [10, 10, 90, 10, 10, 90, 10, 10, 90]\n\nh = 0\nfor w, x in zip(slide, photo):\n    h = h + w * x',
    chips: ['+', '*', '-'],
    look: 'Two numbers touch. What did you do with them on the wall?',
    try: 'Multiply what touches: <code>*</code>',
    why: 'That loop is the Σ. One turn for every pair, and h grows into the score.',
    watch: ['h'],
    before: (r, c, w) => board(w, match('edge', 3)),
    check({ v }) {
      if (v.h === 240) return true;
      if (v.h === 330) return '330. You added them. A dark photo would score almost the same. Multiply.';
      return `${v.h}? On the wall it was 240.`;
    },
    won: () => '240. The slide found its edge.',
  },

  walk: {
    id: 'c5-walk',
    start: 'row   = [10, 10, 10, 90, 90, 90, 10, 10]\nslide = [-1, 0, 1]\n\ndef look(x):\n    spot = row[x : x + 3]\n    return sum([w * p for w, p in zip(slide, spot)])\n\nheard = []\nfor x in range(6):\n    heard.append(max(0, look(___)))',
    answer: 'row   = [10, 10, 10, 90, 90, 90, 10, 10]\nslide = [-1, 0, 1]\n\ndef look(x):\n    spot = row[x : x + 3]\n    return sum([w * p for w, p in zip(slide, spot)])\n\nheard = []\nfor x in range(6):\n    heard.append(max(0, look(x)))',
    chips: ['0', 'x', 'row'],
    look: 'look needs to know where to stand. Which name changes on every turn of the loop?',
    try: 'It stands at <code>x</code>. Then at the next x.',
    why: 'Same three knobs at every stop. Only the place changes. That is the h(x, y) on the wall, with one direction instead of two.',
    watch: ['heard'],
    before: (r, c, w) => board(w, walk(1)),
    act: (r, v, was, c, w) => same(v.heard, [0, 80, 80, 0, 0, 0]) && board(w, walk(2)),
    check({ v }) {
      if (same(v.heard, [0, 80, 80, 0, 0, 0])) return true;
      if (same(v.heard, [0, 0, 0, 0, 0, 0])) return 'Six times nothing. It never left the first spot.';
      return 'Close. It has to stand somewhere new every time.';
    },
    won: () => 'Quiet, 80, 80, quiet. It beeped exactly where dark meets bright.',
  },

  nearest: {
    id: 'c5-nearest',
    start: 'def apart(a, b):\n    g = [(p - q) ** ___ for p, q in zip(a, b)]\n    return sum(g) ** 0.5\n\nd = {}\nfor name in photos:\n    d[name] = round(apart(baby, photos[name]))',
    answer: 'def apart(a, b):\n    g = [(p - q) ** 2 for p, q in zip(a, b)]\n    return sum(g) ** 0.5\n\nd = {}\nfor name in photos:\n    d[name] = round(apart(baby, photos[name]))',
    chips: ['1', '2', '0'],
    look: 'Look at the wall. What sat on top of the bracket?',
    try: 'Square the gap: <code>2</code>',
    why: 'Squared, so that minus 3 and plus 3 are both “3 away”. Then the root brings it back. It\'s the school formula, 4,096 times.',
    setup: () => `def _open(t):
    return [int(ch) for ch in t]
def round(x, *n, _r=round):  # the root of a minus is a complex number: keep its plain part
    return _r(x.real if isinstance(x, complex) else x, *n)
baby = _open("${NEAR.lamps.me}")
photos = {${NEAR.ask.map((k) => `"${k}": _open("${NEAR.lamps[k]}")`).join(', ')}}`,
    watch: ['d'],
    check({ v }) {
      const d = v.d || {}, best = Object.keys(d).sort((a, b) => d[a] - d[b])[0];
      if (NEAR.ask.every((k) => Math.abs(d[k] - NEAR.askD[k]) <= 1)) return true;
      if (Object.values(d).every((q) => q === 64)) return '64 away from everybody. Something to the power of zero is always one.';
      return best ? `That says ${best} is the closest. Minus and plus are cancelling out in there.` : 'Something is off. Look at the wall again.';
    },
    won: () => NEAR.won,
  },

  eye: {
    id: 'c5-eye',
    start: 'def see(photo):\n    h = ___(photo)\n    h = bend(h)\n    h = loudest(h)\n    return cut(h)\n\nright = test(see)',
    answer: 'def see(photo):\n    h = slide(photo)\n    h = bend(h)\n    h = loudest(h)\n    return cut(h)\n\nright = test(see)',
    chips: ['slide', 'cut', 'photo'],
    look: 'What does an eye do first? Before any fold, before the cut?',
    try: 'It walks over the photo: <code>slide</code>',
    why: 'Slide, fold, keep the loudest, cut. AlexNet has five rows of slides instead of one, and sixty-one million knobs instead of 810. It is the same function.',
    // The knobs are the ones that read your drawing (eye/digits.json). `test` shows it forty numbers it has never seen.
    setup: () => `W = [${DIGITS.W.map(list).join(', ')}]
B = ${list(DIGITS.B)}
C = [${DIGITS.C.map(list).join(', ')}]
D = ${list(DIGITS.D)}
SPOTS = [0, 1, 2, 8, 9, 10, 16, 17, 18]
STOPS = [r * 8 + c for r in range(6) for c in range(6)]
def slide(x):
    out = []
    for w, b in zip(W, B):
        out.append([b + sum([k * x[at + s] for k, s in zip(w, SPOTS)]) for at in STOPS])
    return out
def bend(h):
    return [[max(0, v) for v in m] for m in h]
def loudest(h):
    return [max(m[a], m[a + 1], m[a + 6], m[a + 7]) for m in h for a in [0, 2, 4, 12, 14, 16, 24, 26, 28]]
def cut(h):
    s = [d + sum([k * v for k, v in zip(c, h)]) for c, d in zip(C, D)]
    return s.index(max(s))
KEY = "0123456789abcdefg"
TEST = [${DIGITS.few.map(([d, n]) => `("${d}", ${n})`).join(', ')}]
def test(f):
    return sum([1 for d, n in TEST if f([KEY.index(ch) / 16 for ch in d]) == n])`,
    watch: ['right'],
    pace: 1200,
    check({ v }) {
      if (v.right === DIGITS.fewRight) return true;
      return `${v.right} of 40. It has to walk over the photo first.`;
    },
    won: (v) => `${v.right} of 40 numbers right. It had never seen any of them. You built an eye.`,
  },
};
