// The Python in chapter 2. Same fields as programs.js: coder.js explains them.
//
//   anger   how wrong, as one number         tries   how many settings there are to try
//   steep   which way is down, by nudging    walk    downhill, step by step
//   six     a model with six knobs learns    shut    the chance that every door is shut

import { HILL, HOME, START } from './sets/forest.js';

const near = (a, b, d) => typeof a === 'number' && Math.abs(a - b) <= d;
const f2 = (v) => v.toFixed(2).replace('-', '−');

export const SIX = ['paris', 'rome', 'a', 'the', 'one', 'also'];
const HILLS = `def height(east, north):\n    return ${HILL}\n`;
const shareOf = (knobs, k = 0) => Math.exp(knobs[k]) / knobs.reduce((s, v) => s + Math.exp(v), 0);

export const CODE2 = {
  anger: {
    id: 'c2-anger',
    start: 'paris = 0.39\n\nwrong = -___(paris)',
    answer: 'paris = 0.39\n\nwrong = -log(paris)',
    chips: ['log', 'sqrt', 'abs'],
    look: 'You want almost nothing when Paris is near 1, and a huge number when it\'s near 0.',
    try: 'One of these goes crazy near zero. It\'s `log`. Tap it.'.replace(/`(.+?)`/g, '<code>$1</code>'),
    why: 'log of a tiny number is hugely negative. The minus in front turns it into a big score.',
    setup: () => 'from math import log, sqrt',
    watch: ['paris', 'wrong'],
    before: (r, c, w) => w.odds.pull(0.39),
    act: (r, v, was, c, w) => typeof v.paris === 'number' && v.paris > 0 && v.paris < 1 && w.odds.pull(v.paris),
    check({ v }) {
      if (near(v.wrong, -Math.log(v.paris), 0.001)) return true;
      if (v.wrong < 0) return `${f2(v.wrong)}. Less than nothing wrong? That can't be a score.`;
      return 'Not the same as the red tube. Try another piece.';
    },
    won: (v) => `${f2(v.wrong)}. Same as the red tube. Change 0.39 to 0.01 and run it again.`,
  },

  tries: {
    id: 'c2-tries',
    start: 'knobs = 80\ntries = 10 ___ knobs\n\nprint(tries)',
    answer: 'knobs = 80\ntries = 10 ** knobs\n\nprint(tries)',
    chips: ['*', '**', '+'],
    look: 'One knob, 10. Two knobs, 10 times 10. Three, 10 times 10 times 10.',
    try: 'Ten times itself, again and again. In Python that\'s two stars: <code>**</code>',
    why: 'Two stars means “times itself that many times”. 10 ** 3 is 10 × 10 × 10.',
    watch: ['knobs', 'tries'],
    act: () => {},
    check({ src, v }) {
      if (/10\s*\*\*\s*knobs/.test(src)) return true;
      return v.tries === 800 ? '800? With 2 knobs that gives 20. But you just counted 100.' : 'With 2 knobs this should give 100. Check yours.';
    },
    won: (v) => (v.knobs === 80 ? 'A 1 with 80 zeros. And that\'s only 80 knobs.' : `A 1 with ${v.knobs} zeros.`),
  },

  steep: {
    id: 'c2-steep',
    start: 'here  = height(east, north)\nthere = height(east + 0.01, north)\n\nslope = (there - here) ___ 0.01',
    answer: 'here  = height(east, north)\nthere = height(east + 0.01, north)\n\nslope = (there - here) / 0.01',
    chips: ['*', '/', '+'],
    look: 'How much did you drop, for how far you moved your foot?',
    try: '“For every” means divide. Put <code>/</code> in the gap.',
    why: 'The drop, divided by the size of the nudge. That\'s how steep it is.',
    setup: () => `${HILLS}east, north = ${START.join(', ')}`,
    watch: ['here', 'there', 'slope'],
    before: (r, c, w) => w.forest.start(),
    act: (r, v, was, c, w) => v.there !== undefined && !w.forest.s.east && w.forest.feel('east'),
    check({ v }, c) {
      const d = 0.4 * (START[0] - 2) + 0.15 * (START[1] + 1);
      if (near(v.slope, d, 0.02)) return true;
      return Math.abs(v.slope) < 0.01 ? 'Almost zero? But the ground is steep here. You felt it.' : 'That\'s not how steep it is. Compare the drop with the nudge.';
    },
    won: (v) => `${f2(v.slope)}. Minus means it goes down. So east it is.`,
  },

  walk: {
    id: 'c2-walk',
    start: 'for i in range(20):\n    east  = east  ___ 0.6 * slope_east(east, north)\n    north = north ___ 0.6 * slope_north(east, north)',
    answer: 'for i in range(20):\n    east  = east  - 0.6 * slope_east(east, north)\n    north = north - 0.6 * slope_north(east, north)',
    chips: ['+', '-'],
    look: 'The slope tells you which way is up. Where do you want to go?',
    try: 'Go against the slope. Both gaps get a minus.',
    why: 'The slope points up. Taking it away sends you down.',
    setup: () => `${HILLS}def slope_east(e, n):\n    return (height(e + 0.01, n) - height(e, n)) / 0.01\ndef slope_north(e, n):\n    return (height(e, n + 0.01) - height(e, n)) / 0.01\neast, north = ${START.join(', ')}`,
    watch: ['i', 'east', 'north'],
    pace: 5200,
    before: (r, c, w) => w.forest.start({ fog: 0.22 }),
    act(r, v, was, c, w) {
      if (v.north !== was.north && was.north !== undefined) w.forest.put(v.east, v.north);
    },
    check({ v, src }) {
      if (near(v.east, HOME[0], 0.3) && near(v.north, HOME[1], 0.3)) return true;
      if (/\+ 0\.6 \* slope_east/.test(src) && /\+ 0\.6 \* slope_north/.test(src)) return 'You climbed the mountain. The village is down.';
      return Math.hypot(v.east - HOME[0], v.north - HOME[1]) > 3 ? 'One foot goes down, the other goes up. That won\'t get you home.' : 'Close, but not home yet.';
    },
    won: 'Home. You never saw the village. You just kept going down.',
  },

  six: {
    id: 'c2-six',
    start: `knobs = [0, 0, 0, 0, 0, 0]
slope = [0, 0, 0, 0, 0, 0]

for step in range(20):
    now = loss(knobs)

    for i in range(6):
        knobs[i] = knobs[i] + 0.01
        slope[i] = (loss(knobs) - now) / 0.01
        knobs[i] = knobs[i] - 0.01

    for i in range(6):
        knobs[i] = knobs[i] - ___`,
    chips: ['slope[i]', 'now', '0.01'],
    look: 'The first loop nudges each knob and feels the slope. The second one takes the step.',
    try: 'Every knob walks down its own slope: <code>slope[i]</code>',
    why: 'Each knob gets its own slope. Steep ones move a lot. Flat ones hardly move.',
    setup: () => 'from math import exp, log\ndef loss(knobs):\n    return -log(exp(knobs[0]) / sum([exp(k) for k in knobs]))',
    watch: ['step', 'now', 'knobs'],
    pace: 6500,
    before: (r, c, w) => w.odds.toy(SIX, Array(6).fill(0)),
    act: (r, v, was, c, w) => v.knobs && String(v.knobs) !== String(was.knobs) && w.odds.toy(SIX, v.knobs),
    check({ v }) {
      if (shareOf(v.knobs) > 0.75) return true;
      return v.knobs.every((k) => Math.abs(k - v.knobs[0]) < 1e-6) ? 'All six moved the same amount. So nothing changed.' : 'It didn\'t learn Paris. Each knob needs its own slope.';
    },
    won: (v) => `Paris, ${Math.round(shareOf(v.knobs) * 100)}%. You just trained a language model. A very small one.`,
  },

  shut: {
    id: 'c2-shut',
    start: 'doors = 20\ntrapped = 0.5 ___ doors',
    answer: 'doors = 20\ntrapped = 0.5 ** doors',
    chips: ['*', '/', '**'],
    look: 'One door, a half. Two doors, half of a half. Three, half of that.',
    try: 'It\'s the double star again: a half, times itself, once for each door.',
    why: 'A half times a half times a half, once for every door.',
    watch: ['doors', 'trapped'],
    before: (r, c, w) => w.doors.set(20),
    act: (r, v, was, c, w) => v.doors !== was.doors && v.doors >= 1 && w.doors.set(Math.min(40, v.doors | 0)),
    check({ v }) {
      if (near(v.trapped, 0.5 ** v.doors, 1e-12)) return true;
      return v.trapped > 1 ? `${f2(v.trapped)}? A chance can't be more than 1.` : 'With 2 doors this should give 0.25. Check yours.';
    },
    won: (v) => (v.doors === 20 ? 'One in a million. With twenty doors.' : `One in ${Math.round(1 / v.trapped).toLocaleString('en-US')}.`),
  },
};
CODE2.six.answer = CODE2.six.start.replace('___', 'slope[i]');
