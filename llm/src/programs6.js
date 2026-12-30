// The Python in chapter 6. Same fields as programs.js: coder.js explains them.
//
//   surprise    a bet on the truth, turned into surprise      chinchilla   Gopher against Chinchilla
//   gap         how fast the gap closes, in 10 and 100 directions   law   two dots and a ruler

import { BIG, chin, FIT, MODELS } from './scale6.js';

const near = (a, b, tol) => typeof a === 'number' && Math.abs(a - b) <= tol;
const list = (v) => (Array.isArray(v) ? v : []);
const sci = (x) => x.toExponential(3).replace('e+', 'e');
const [A, , , , , F] = MODELS;
// Two dots, one ruler: the line through machine 1 and machine 6, carried on to machine 7.
const B = Math.log(F.loss / A.loss) / Math.log(F.C / A.C), RULER = F.loss * (BIG.C / F.C) ** B;
export const LAW = { b: B, guess: RULER };

export const CODE6 = {
  surprise: {
    id: 'c6-surprise',
    start: 'import math\n\nbets = [0.9, 0.5, 0.01]\nsurprise = []\nfor p in bets:\n    surprise.append(-math.___(p))',
    answer: 'import math\n\nbets = [0.9, 0.5, 0.01]\nsurprise = []\nfor p in bets:\n    surprise.append(-math.log(p))',
    chips: ['log', 'exp', 'sqrt'],
    look: 'On the blackboard, which two letters turned a bet into surprise?',
    try: 'The natural log: <code>log</code>',
    why: 'math.log is ln. A bet near 1 gives almost nothing. A bet near 0 gives a huge number. The minus makes it positive.',
    watch: ['surprise'],
    before: (r, c, w) => w.study.needle(-Math.log(0.9)),
    act: (r, v, was, c, w) => { const s = list(v.surprise); if (s.length && typeof s.at(-1) === 'number' && s.at(-1) > 0) w.study.needle(Math.min(5.2, s.at(-1))); },
    check({ v }) {
      const s = list(v.surprise);
      if (s.length === 3 && near(s[0], 0.105, 0.002) && near(s[1], 0.693, 0.002) && near(s[2], 4.605, 0.002)) return true;
      if (s.length === 3 && s.every((x) => x < 0)) return 'Negative surprise? exp grows the other way. You want the one that makes 1% huge.';
      if (s.length === 3 && near(s[2], -0.1, 0.01)) return 'A square root of 1% is 0.1. Small bet, small surprise? It should be the other way round.';
      return 'Not quite. A 1% bet on the truth should give the biggest surprise.';
    },
    won: () => '0.105, 0.693, 4.605. A 1% bet on the truth hurts 44 times more than a 90% one.',
  },

  chinchilla: {
    id: 'c6-chinchilla',
    start: 'def score(N, D):\n    return 1.69 + 406.4 / N ** 0.34 + 410.7 / D ** ___\n\ngopher = score(280e9, 300e9)\nchinchilla = score(70e9, 1.4e12)',
    answer: 'def score(N, D):\n    return 1.69 + 406.4 / N ** 0.34 + 410.7 / D ** 0.28\n\ngopher = score(280e9, 300e9)\nchinchilla = score(70e9, 1.4e12)',
    chips: ['0.28', '0.34', '2'],
    look: 'Look at the blackboard. What power sits on D?',
    try: 'Reading gets its own power: <code>0.28</code>',
    why: 'Each part has its own power. Knobs pay off with 0.34, reading with 0.28. And 1.69 never goes away.',
    watch: ['gopher', 'chinchilla'],
    check({ v }) {
      if (near(v.gopher, chin(280e9, 300e9), 0.003) && near(v.chinchilla, chin(70e9, 1.4e12), 0.003)) return true;
      if (typeof v.gopher === 'number' && v.gopher > 1.99 && near(v.gopher, 1.69 + 406.4 / 280e9 ** 0.34 + 410.7 / 300e9 ** 0.34, 0.01)) return 'That treats reading like knobs. The formula gives reading its own power.';
      if (near(v.gopher, 1.69 + 406.4 / 280e9 ** 0.34, 0.01)) return 'Reading squared makes its part vanish. As if they had read forever.';
      return 'Not quite. Copy the power from the blackboard.';
    },
    won: (v) => `Gopher ${v.gopher.toFixed(3)}. Chinchilla ${v.chinchilla.toFixed(3)}. Four times smaller, and lower.`,
  },

  gap: {
    id: 'c6-gap',
    start: 'def gap(D, d):\n    return D ** (-1 / ___)\n\n# 10,000 examples, then 1,000,000\nten = gap(1000000, 10) / gap(10000, 10)\nhundred = gap(1000000, 100) / gap(10000, 100)',
    answer: 'def gap(D, d):\n    return D ** (-1 / d)\n\n# 10,000 examples, then 1,000,000\nten = gap(1000000, 10) / gap(10000, 10)\nhundred = gap(1000000, 100) / gap(10000, 100)',
    chips: ['d', 'D', '2'],
    look: 'In s = L · D^(−1/d), what sits under the 1?',
    try: 'The number of directions: <code>d</code>',
    why: 'The more directions, the closer to 1 the power gets, and the less a pile of extra data helps.',
    watch: ['ten', 'hundred'],
    check({ v }) {
      if (near(v.ten, 0.631, 0.002) && near(v.hundred, 0.955, 0.002)) return true;
      if (near(v.ten, 0.1, 0.001) && near(v.hundred, 0.1, 0.001)) return 'With 2, both come out the same: the directions are gone. Put them back.';
      if (near(v.ten, 1, 0.01) && near(v.hundred, 1, 0.01)) return 'Both close to 1? Minus one over a million is almost zero. The directions go under the 1, not the data.';
      return 'Not quite. The power is minus one over the number of directions.';
    },
    won: () => '10 directions: 100 times the data shrinks the gap by 37%. 100 directions: by 4.5%.',
  },

  law: {
    id: 'c6-law',
    start: `import math\n\nC1, L1 = ${sci(A.C)}, ${A.loss.toFixed(4)}   # machine 1\nC6, L6 = ${sci(F.C)}, ${F.loss.toFixed(4)}   # machine 6\nC7 = ${sci(BIG.C)}              # machine 7\n\nb = math.log(L6 / L1) / math.log(C6 / C1)\nL7 = L6 * (C7 / C6) ** ___`,
    answer: `import math\n\nC1, L1 = ${sci(A.C)}, ${A.loss.toFixed(4)}   # machine 1\nC6, L6 = ${sci(F.C)}, ${F.loss.toFixed(4)}   # machine 6\nC7 = ${sci(BIG.C)}              # machine 7\n\nb = math.log(L6 / L1) / math.log(C6 / C1)\nL7 = L6 * (C7 / C6) ** b`,
    chips: ['b', '2', 'C7'],
    look: 'b is the slope of the line on stretched paper. Where does the slope go in L = a × C^b?',
    try: 'Up in the power: <code>b</code>',
    why: 'On stretched paper a power law is straight. b is its slope, so going further right by C7/C6 moves the score by that ratio to the power b.',
    watch: ['b', 'L7'],
    check({ v }) {
      if (near(v.L7, RULER, 0.002)) return true;
      if (near(v.L7, F.loss * (BIG.C / F.C) ** 2, 1)) return 'Squared, the score shoots off. The slope is b, not 2.';
      return 'Not quite. Carry the line on with its own slope.';
    },
    won: (v) => `Your ruler: ${v.L7.toFixed(3)}. Our envelope: ${FIT.pred.toFixed(3)}. The real one: ${BIG.loss.toFixed(3)}.`,
  },
};
