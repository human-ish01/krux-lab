// The Python in chapter 3. Same fields as programs.js: coder.js explains them.
//
//   chain   how much one push matters       blame   guess minus truth
//   slope   what one knob did wrong         check   the maths against a real nudge
//   middle  blame, handed back one wall     xor     the wall of chapter 1, learned by your own backpropagation

import { CAME } from './proof.js';

const near = (a, b, d) => typeof a === 'number' && Math.abs(a - b) <= d;
const f2 = (v, n = 2) => v.toFixed(n).replace('-', '−');

export const CODE3 = {
  chain: {
    id: 'c3-chain',
    start: 'gear  = 48 / 12   # turns, for one push\nwheel = 2         # metres, for one turn\n\nmatter = gear ___ wheel',
    answer: 'gear  = 48 / 12   # turns, for one push\nwheel = 2         # metres, for one turn\n\nmatter = gear * wheel',
    chips: ['+', '*', '/'],
    look: 'Four turns. Every one of them is two metres long.',
    try: 'Four times two. In Python, times is a star: <code>*</code>',
    why: 'Each turn carries you two metres, so the turns multiply the metres.',
    watch: ['gear', 'wheel', 'matter'],
    before: (r, c, w) => w.bike.put({ teeth: 12, glow: 3 }),
    act: (r, v, was, c, w) => typeof v.gear === 'number' && v.gear !== was.gear && [24, 16, 12].includes(48 / v.gear) && w.bike.gear(48 / v.gear),
    check({ v }) {
      if (near(v.matter, v.gear * v.wheel, 1e-6)) return true;
      return `${f2(v.matter)} metres? You just rode it. It went ${v.gear * v.wheel}.`;
    },
    won: (v) => `${v.matter} metres. And nobody had to push the pedal.`,
  },

  blame: {
    id: 'c3-blame',
    start: 'guess = [0.91, 0.09, 0.01]\ntruth = [0, 1, 0]\n\nblame = [0, 0, 0]\nfor i in range(3):\n    blame[i] = guess[i] ___ truth[i]',
    answer: 'guess = [0.91, 0.09, 0.01]\ntruth = [0, 1, 0]\n\nblame = [0, 0, 0]\nfor i in range(3):\n    blame[i] = guess[i] - truth[i]',
    chips: ['-', '+', '*'],
    look: 'Madrid said 0.91. It should have said 0. Paris said 0.09. It should have said 1.',
    try: 'How far off is it? Take the truth away: <code>-</code>',
    why: 'Too loud gives a plus. Too quiet gives a minus. Right on gives zero.',
    watch: ['i', 'blame'],
    before: (r, c, w) => w.earth.put({ pin: 1 }),
    act: (r, v, was, c, w) => v.blame && v.i === 2 && w.earth.show({ blame: true, bets: false }),
    check({ v }) {
      if (near(v.blame[0], 0.91, 0.001) && near(v.blame[1], -0.91, 0.001)) return true;
      return v.blame[1] >= 0 ? 'Paris was too quiet. Its blame should come out below zero.' : 'Not yet. Madrid should get a plus, Paris a minus.';
    },
    won: () => 'Madrid, +0.91. Too loud. Paris, −0.91. Too quiet.',
  },

  slope: {
    id: 'c3-slope',
    start: 'came_in = 2.35    # how far east Paris is\nblame   = -0.91   # Paris was too quiet\n\nslope = came_in ___ blame',
    answer: 'came_in = 2.35    # how far east Paris is\nblame   = -0.91   # Paris was too quiet\n\nslope = came_in * blame',
    chips: ['+', '*', '-'],
    look: 'It\'s the bicycle again. What came in, and what happened after.',
    try: 'Same as the gears: <code>*</code>',
    why: 'If nothing came in, the knob did nothing. Zero times anything is zero. That\'s fair.',
    watch: ['came_in', 'blame', 'slope'],
    before: (r, c, w) => (w.room.bring(1, ['', '']), w.room.ask(2, ['2.35', '−0.91', ''])),
    act: (r, v, was, c, w) => typeof v.slope === 'number' && w.room.ask(3, [f2(v.came_in), f2(v.blame), f2(v.slope)]),
    check({ v }) {
      if (near(v.slope, v.came_in * v.blame, 1e-4)) return true;
      return 'Set came_in to 0 in your head. A knob that got nothing should get no blame.';
    },
    won: (v) => `${f2(v.slope)}. That's this knob's share. No nudging. Now put 0 into came_in and run it again.`,
  },

  // What people who build these really do before they trust their own maths.
  check: {
    id: 'c3-check',
    start: 'w = 0\ntiny = 0.00001\n\n# the slow way: nudge it\nnudge = (wrong(w + tiny) - wrong(w)) / tiny\n\n# the maths: read it off the strings\np = guess(w)\nmaths = 2.3514 * (___)',
    answer: 'w = 0\ntiny = 0.00001\n\n# the slow way: nudge it\nnudge = (wrong(w + tiny) - wrong(w)) / tiny\n\n# the maths: read it off the strings\np = guess(w)\nmaths = 2.3514 * (p - 1)',
    chips: ['p - 1', '1 - p', 'p'],
    look: '2.3514 is what came in. What goes next to it is the blame.',
    try: 'What it said, minus the truth. It said <code>p</code>. The truth is 1.',
    why: 'The pie gave us p. The torn-off half gave us minus 1.',
    setup: () => `from math import exp, log
def guess(w):
    e = [exp(s) for s in [${CAME}, ${CAME} * w, -${CAME}]]
    return e[1] / sum(e)
def wrong(w):
    return -log(guess(w))`,
    watch: ['nudge', 'p', 'maths'],
    pace: 5200,
    before: (r, c, w) => w.board.put({ page: 'two', letters: true, tags: { A: ['× 2.35', '∂s/∂w'], D: ['× −0.91', '∂L/∂s'], All: ['?', '∂L/∂w'] } }),
    act(r, v, was, c, w) {
      if (typeof v.nudge === 'number' && was.nudge === undefined) w.board.tag('All', [f2(v.nudge), 'nudged']), w.board.pull();
      if (typeof v.maths === 'number' && was.maths === undefined) w.board.tag('All', [f2(v.maths) + ' ' + (near(v.maths, v.nudge, 1e-3) ? '=' : '≠') + ' ' + f2(v.nudge), near(v.maths, v.nudge, 1e-3) ? 'maths = nudge' : 'no match']), w.board.pluck('All');
    },
    check({ v }) {
      if (near(v.maths, v.nudge, 1e-3)) return true;
      if (near(v.maths, -v.nudge, 1e-3)) return 'Right size, wrong way. It would make things worse, every single step.';
      return `The nudge says ${f2(v.nudge)}. Your maths says ${f2(v.maths)}. One of you is lying.`;
    },
    won: (v) => `${v.nudge.toFixed(4).replace('-', '−')}. ${v.maths.toFixed(4).replace('-', '−')}. The people who build AI do this exact check.`,
  },

  middle: {
    id: 'c3-middle',
    start: 'later = [0.5, -0.2, 0.1]  # their blame\nknob  = [1.0, 2.0, 3.0]   # its three wires\n\nmine = 0\nfor i in range(3):\n    mine = mine + later[i] * ___',
    answer: 'later = [0.5, -0.2, 0.1]  # their blame\nknob  = [1.0, 2.0, 3.0]   # its three wires\n\nmine = 0\nfor i in range(3):\n    mine = mine + later[i] * knob[i]',
    chips: ['knob[i]', 'later[i]', 'mine'],
    look: 'It talked to three others. Loudly to one, softly to another.',
    try: 'How loud was it? That\'s <code>knob[i]</code>',
    why: 'Shouted at someone who got it wrong? More of that is on you.',
    watch: ['i', 'mine'],
    before: (r, c, w) => ((c.hops = 0), w.board.put({ page: 'fan', tags: { F0: true, F1: true, F2: true } })),
    act(r, v, was, c, w) {
      if (typeof v.mine !== 'number' || v.mine === was.mine || was.mine === undefined || c.hops > 2) return;
      const got = v.mine - was.mine, k = c.hops++;
      w.board.tag('F' + k, [`${got < 0 ? '−' : '+'}${f2(Math.abs(got), 1)}`, 'adds']);
      w.board.pluck('F' + k);
      w.board.sum(v.mine);
    },
    check({ v }) {
      if (near(v.mine, 0.4, 0.001)) return true;
      return 'That isn\'t how loudly it spoke to each one. Try another piece.';
    },
    won: () => '0.40. It never saw the answer. It still knows its share.',
  },

  xor: {
    id: 'c3-xor',
    start: `for n in range(300):
    for x, want in CASES:
        h, y = forward(x)
        blame = y - want

        for i in range(3):
            mine = ___ * v[i] * bend(h[i])
            v[i] -= 0.2 * blame * h[i]
            for j in range(3):
                w[i][j] -= 0.2 * mine * x[j]

right = test()`,
    chips: ['blame', 'want', 'y'],
    look: 'Forward first. Then something has to travel back, to the three in the middle.',
    try: 'What do you hand back to whoever told you? The <code>blame</code>',
    why: 'blame starts at the end. Times v[i], and it reaches the middle.',
    setup: () => `from math import tanh
CASES = [([1, 1, 1], -1), ([1, -1, 1], 1), ([-1, 1, 1], 1), ([-1, -1, 1], -1)]
w = [[0.5, -0.4, 0.1], [-0.6, 0.7, 0.2], [0.3, 0.6, -0.5]]
v = [0.4, -0.3, 0.6]
def bend(h):
    return 1 - h * h
def forward(x):
    h = [tanh(sum([a * b for a, b in zip(row, x)])) for row in w]
    return h, sum([a * b for a, b in zip(v, h)])
def test():
    return sum([1 for x, want in CASES if forward(x)[1] * want > 0.3])`,
    watch: ['n', 'x', 'blame', 'right'],
    pace: 5000,
    before: (r, c, w) => (w.trio.solve(), w.trio.setX([1, 1])),
    act: (r, v, was, c, w) => v.x && w.trio.setX([v.x[0], v.x[1]]),
    check({ v }) {
      if (v.right === 4) return true;
      return `${v.right} of 4. The wall is still standing. Send back the right thing.`;
    },
    won: () => '4 of 4. This wall stood for years. You just walked through it.',
  },
};
CODE3.xor.answer = CODE3.xor.start.replace('___', 'blame');
