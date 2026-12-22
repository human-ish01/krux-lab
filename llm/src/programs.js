// The Python in the film. Each program sits in the scene where its idea comes up
// (chapter1.js decides where), with one gap for the reader to fill.
//
// A program is `code` on a beat: see coder.js for the fields. Everything here is real
// Python and runs outside the film too.
//   look, try   two hints: where to look, then what to do
//   answer      the solution, shown when the reader asks for it. `why` is the one line under it

import { fmt } from './rig.js';
import { BOOK, CORNERS, grid } from './course-kit.js';

const num = (n) => Math.round(n).toLocaleString('en-US');
const same = (a, b) => !!a && a.length === b.length && a.every((v, k) => v === b[k]);
const dot = (a, b) => a.reduce((s, v, k) => s + v * b[k], 0);
const neg = (n) => String(n).replace('-', '−');

export const [T1, J1] = BOOK;
const list = (a) => `[${a.join(', ')}]`;
// A picture as a Python list, four to a line, so you can see the letter in the numbers.
const picture = (x, indent) => {
  const cell = (v) => String(v).padStart(2);
  return `[${[0, 4, 8, 12].map((r) => x.slice(r, r + 4).map(cell).join(', ')).join(',\n' + ' '.repeat(indent))}]`;
};
const board = (r) => `switches = ${list(r.state().x)}\nknobs = ${list(r.state().w)}`;
const LESSONS4 = `lessons = [${BOOK.map((p) => `(${list(p.x)}, "${p.name}")`).join(', ')}]`;

// What the knobs are worth at each point of the lesson, by the same rule the board uses.
export const afterT = T1.x.map((x) => 10 * x);
export const afterJ = afterT.map((w, i) => w - 10 * J1.x[i]);
export const trained = (() => {
  let w = Array(16).fill(0);
  for (const p of BOOK) if (dot(w, p.x) * p.t <= 0) w = w.map((v, i) => v + 10 * p.t * p.x[i]);
  return w;
})();
const score = (w) => BOOK.filter((p) => dot(w, p.x) * p.t > 0).length;

// "add", as the C compiler writes it for a PC chip when it compiles this very loop
// (gcc -O1: `add ecx, edx` is the two bytes 01 D1).
export const ADD = { words: 'add ecx, edx', bytes: [0x01, 0xd1] };
export const ADD_BITS = ADD.bytes.flatMap((b) => Array.from({ length: 8 }, (_, i) => ((b >> (7 - i)) & 1 ? 1 : -1)));

// One lesson in full: look, add, answer, and nudge if it was wrong.
const body = (pad, { n = 16, yes = 'T', no = 'J', step = 10, gap = '!=', bias = false, count = false } = {}) =>
  [
    `needle = ${bias ? 'bias' : '0'}`,
    `for i in range(${n}):`,
    '    needle = needle + switches[i] * knobs[i]',
    '',
    `answer = "${no}"`,
    'if needle > 0:',
    `    answer = "${yes}"`,
    '',
    `if answer ${gap} truth:`,
    ...(count ? ['    wrong = wrong + 1'] : []),
    '    way = 1',
    `    if truth == "${no}":`,
    '        way = -1',
    ...(bias ? [`    bias = bias + ${step} * way`] : []),
    `    for i in range(${n}):`,
    `        knobs[i] = knobs[i] + ${step} * way * switches[i]`,
  ]
    .map((l) => (l ? pad + l : ''))
    .join('\n');
const xorRight = (v) => CORNERS.filter((x) => (dot(x, v.knobs) + v.bias > 0) === (x[0] !== x[1])).length;
const XOR2 = `lessons = [${CORNERS.map((x) => `(${list(x)}, "${x[0] !== x[1] ? 'yes' : 'no'}")`).join(', ')}]`;

// The whole thing on one page, ready to run on any computer.
const L = grid('X...X...X...XXX.'), O = grid('.XX.X..XX..X.XX.');
const whole = ({ a = 'T', b = 'J', A = T1.x, B = J1.x, step = 10, rounds = 10 } = {}) =>
  `# 1 is a switch that's up, -1 is down
${a} = ${picture(A, 5)}
${b} = ${picture(B, 5)}

lessons = [(${a}, "${a}"), (${b}, "${b}")]
knobs = [0] * 16

for round in range(${rounds}):
    wrong = 0
    for switches, truth in lessons:
${body('        ', { yes: a, no: b, step, count: true })}
    print("round", round + 1, "wrong:", wrong)
    if wrong == 0:
        break`;

// Three boards. A and B look at the switches, and C looks at A and B.
const BOTH = `for one, two in corners:
    a = one + two > -1   # not both down
    b = one + two < 1    # not both up

`, BOTH2 = `
        answer = "yes"
    else:
        answer = "no"
    print(one, two, answer)`;

// Widrow and Hoff's rule: turn by how wrong you were, times what came in.
const LMS = (gap) => `for round in range(12):
    needle = 0
    for i in range(16):
        needle = needle + switches[i] * knobs[i]

    error = 50 - needle
    for i in range(16):
        knobs[i] = knobs[i] + 0.02 * ${gap} * switches[i]
    print(round + 1, "missed by", error)`;

const first = (r, v) => r.setX([v > 0 ? 1 : -1, ...r.state().x.slice(1)]);

export const CODE = {
  switch: {
    id: 'switch', start: 'switch = ___', chips: ['1', '-1'], watch: ['switch'], answer: 'switch = 1',
    look: 'On the board, up was +1 and down was −1. Same here.', try: 'Tap <code>1</code>, then Run.',
    why: 'Up is 1.',
    before: (r) => r.allDown(),
    act: (r, v) => v.switch !== undefined && first(r, v.switch),
    check: ({ v }) => (v.switch === 1 ? true : v.switch === -1 ? 'That\'s down, where it already was. Up is 1.' : 'A switch only has two places. 1 is up, -1 is down.'),
    won: 'Look at the board. You typed, and it moved.',
  },
  needle: {
    id: 'needle', start: 'switch = 1\nknob = 20\nneedle = ___', chips: ['switch', 'knob', '*', '+'], watch: ['switch', 'knob', 'needle'],
    answer: 'switch = 1\nknob = 20\nneedle = switch * knob',
    look: 'The first two lines are [[python|names]] for two numbers. Use the names.', try: '<code>switch</code>, then <code>*</code>, then <code>knob</code>.',
    why: 'The switch says which way. The knob says how hard.',
    act: (r, v) => {
      if (v.switch !== undefined) first(r, v.switch);
      if (v.knob !== undefined) r.setW([v.knob, ...Array(15).fill(0)]);
      r.hold(v.needle ?? 0);
    },
    check: ({ v, src }) =>
      /switch\s*\*\s*knob|knob\s*\*\s*switch/.test(src) && v.needle === v.switch * v.knob ? true
        : v.needle === v.switch + v.knob ? `${v.needle}? That's switch plus knob. We want times.`
          : v.needle === v.knob ? 'Right today. But it never looks at the switch. Use both.'
            : `The needle says ${neg(v.needle)}. It should be switch times knob.`,
    won: (v) => `The needle says ${neg(v.needle)}.`,
  },
  list: {
    id: 'list', chips: ['1', '-1'], watch: ['switches'],
    start: `switches = ${picture([...T1.x.slice(0, 12), '___', '___', '___', '___'], 12)}`,
    answer: `switches = ${picture(T1.x, 12)}`,
    look: 'Squint at the numbers. The 1s go across, then straight down.', try: 'Or flip a switch on the board. The code follows you.',
    why: 'The leg goes straight down, so only the second one is up.',
    mirror: (r) => `switches = ${picture(r.state().x, 12)}`,
    check: ({ v }) => (same(v.switches, T1.x) ? true : v.switches?.length !== 16 ? `That's ${v.switches?.length} numbers. The board has 16 switches.` : 'Not a T yet. The leg goes straight down.'),
    won: 'A picture is just a list of numbers.',
  },
  loop: {
    id: 'loop', chips: ['switches[i]', 'knobs[i]', '*', '+', 'i'], watch: ['i', 'needle'], pace: 6500,
    start: 'needle = 0\nfor i in range(16):\n    needle = needle + ___',
    answer: 'needle = 0\nfor i in range(16):\n    needle = needle + switches[i] * knobs[i]',
    look: '<code>i</code> counts from 0 to 15. <code>switches[i]</code> is switch number i.', try: 'One switch times one knob. You wrote that already.',
    why: 'Each switch times its own knob, added on.',
    setup: board,
    check({ v, src }, c) {
      const { x, w } = c.at, want = dot(x, w), sum = (a) => a.reduce((s, q) => s + q, 0);
      if (v.needle === want && /switches\[i\]/.test(src) && /knobs\[i\]/.test(src)) return true;
      if (v.needle === sum(x)) return `${neg(v.needle)}? You added up the switches. The knobs never got a say.`;
      if (v.needle === sum(w)) return `${neg(v.needle)}? You added up the knobs. The switches never got a say.`;
      return `Yours says ${neg(v.needle)}. The board says ${neg(want)}. Multiply each switch by its knob.`;
    },
    won: (v) => `${neg(v.needle)}. The real board says the same. You wrote the machine.`,
  },
  nudge: {
    id: 'nudge', chips: ['10', 'switches[i]', '*', 'knobs[i]', '-'], watch: ['i', 'knobs'], pace: 5000,
    start: 'for i in range(16):\n    knobs[i] = knobs[i] + ___', answer: 'for i in range(16):\n    knobs[i] = knobs[i] + 10 * switches[i]',
    look: 'Switch up, knob up. Switch down, knob down.', try: '10 times a switch is +10 when it\'s up and −10 when it\'s down.',
    why: 'That\'s +10 when the switch is up and −10 when it\'s down.',
    before: (r) => (r.zero(), r.setX(T1.x)), setup: board,
    check: ({ v }) =>
      same(v.knobs, afterT) ? true
        : v.knobs.every((w) => w > 0) ? 'Every knob went up. But the down switches need their knobs down.'
          : same(v.knobs, afterT.map((w) => -w)) ? 'Backwards. Now it\'s sure this is a J.'
            : same(v.knobs, T1.x) ? 'Right way, tiny turns. Make them 10.'
              : v.knobs.every((w) => !w) ? 'Nothing moved. Anything times zero is zero.' : 'Not quite. Each knob should turn by 10 times its switch.',
    won: `Now it says ${fmt(dot(afterT, T1.x))}. It's a T, and it's sure.`,
  },
  way: {
    id: 'way', chips: ['1', '-1', '0'], watch: ['truth', 'way', 'i', 'knobs'], pace: 4600,
    start: 'if truth == "T":\n    way = 1\nelse:\n    way = ___\n\nfor i in range(16):\n    knobs[i] = knobs[i] + 10 * way * switches[i]',
    answer: 'if truth == "T":\n    way = 1\nelse:\n    way = -1\n\nfor i in range(16):\n    knobs[i] = knobs[i] + 10 * way * switches[i]',
    look: 'For a T, knobs turn toward their switches. A J should do the opposite.', try: 'The opposite of 1 is <code>-1</code>.',
    why: 'A J pulls the other way.',
    before: (r) => (r.setW(afterT, 0), r.setX(J1.x)), setup: (r) => `${board(r)}\ntruth = "J"`,
    check: ({ v }) => (v.way === -1 && same(v.knobs, afterJ) ? true : v.way === 1 ? `Worse! It says ${fmt(dot(v.knobs, J1.x))} now. It has to go left.` : v.way === 0 ? 'Nothing moved. It\'s still wrong.' : 'Right way, wrong size. Just flip the sign of 1.'),
    won: `Now it says ${fmt(dot(afterJ, J1.x))}. Left. That's a J.`,
  },
  answer: {
    id: 'if', chips: ['"J"', '"T"', 'J'], watch: ['needle', 'answer'],
    start: 'if needle > 0:\n    answer = "T"\nelse:\n    answer = ___', answer: 'if needle > 0:\n    answer = "T"\nelse:\n    answer = "J"',
    look: 'Look at the needle. It went left of zero.', try: 'Left means J. Letters go in quotes.',
    why: 'Left of zero is a J.',
    setup: (r) => `needle = ${r.state().sum}`,
    check: ({ v }) => (v.answer === 'J' ? true : v.answer === 'T' ? 'So everything is a T? The needle went left. That\'s a J.' : 'The answer should be the letter J.'),
    won: 'It looks, it adds, it answers. Seven lines.',
  },
  train: {
    id: 'train', chips: ['!=', '=='], watch: ['truth', 'answer', 'needle', 'i', 'switches', 'knobs'], pace: 9000,
    start: `for switches, truth in lessons:\n${body('    ', { gap: '___' })}`, answer: `for switches, truth in lessons:\n${body('    ')}`,
    look: 'When did you leave the knobs alone?', try: '<code>!=</code> means “is not the same”. <code>==</code> means “is the same”.',
    why: '<code>!=</code> means “is not”. If the answer was right, leave the knobs alone.',
    before: (r) => (r.zero(), r.setX(T1.x)), setup: () => `${LESSONS4}\nknobs = [0] * 16`,
    check: ({ v, src }) => (score(v.knobs) === 4 ? true : /answer\s*==\s*truth/.test(src) ? `It only learned when it was already right. ${score(v.knobs)} out of 4.` : `${score(v.knobs)} out of 4. It should move the knobs only when it's wrong.`),
    won: 'It guesses, checks and fixes itself. You wrote a machine that learns.',
  },
  whole: {
    id: 'whole', free: true, start: whole(), answer: whole(), watch: ['round', 'truth', 'answer', 'needle', 'i', 'switches', 'knobs'], pace: 9000,
    presets: [
      { label: 'T and J', src: whole(), say: 'The one you built.' },
      { label: 'L and O', src: whole({ a: 'L', b: 'O', A: L, B: O }), say: 'Same code, new letters. Draw your own next.' },
      { label: 'Tiny nudges', src: whole({ step: 1 }), say: 'Turn the knobs by 1, not 10. Does it still learn?' },
    ],
    before: (r) => (r.zero(), r.allDown()),
    won: (v, c) => (c.out?.length ? `<span class="out">${c.out.slice(-4).map((l) => l.replace(/</g, '&lt;')).join('<br>')}</span>` : 'It ran.'),
  },
  xor: {
    id: 'xor', chips: ['10', '100', '1000'], watch: ['round', 'truth', 'answer', 'needle', 'i', 'bias', 'switches', 'knobs'], pace: 5200,
    start: `for round in range(___):\n    for switches, truth in lessons:\n${body('        ', { n: 2, yes: 'yes', no: 'no', bias: true })}`,
    answer: `for round in range(1000):\n    for switches, truth in lessons:\n${body('        ', { n: 2, yes: 'yes', no: 'no', bias: true })}`,
    look: 'More rounds, more chances to learn. Go as high as you like.', try: 'Try <code>1000</code>. Your computer won\'t mind.',
    why: 'A thousand chances. Surely that\'s enough?',
    before: (r) => (r.zero(), r.allDown()), setup: () => `${XOR2}\nknobs = [0, 0]\nbias = 0`,
    check: ({ v }) => (v.round === undefined ? 'It never even started. Give it some rounds.' : v.round < 9 ? 'Give it a real chance. Ten at least.' : true),
    won: (v) => `${num(v.round + 1)} rounds. ${xorRight(v)} out of 4. The wall doesn't care how fast you are.`,
  },
  both: {
    id: 'both', chips: ['and', 'or'], watch: ['one', 'two', 'a', 'b', 'answer'], pace: 8000,
    start: `${BOTH}    if a ___ b:${BOTH2}`, answer: `${BOTH}    if a and b:${BOTH2}`,
    look: 'Board C has the last word. When did it say yes?', try: 'It wanted a yes from A and a yes from B.',
    why: 'C says yes only when A and B both do.',
    before: (r, c, w) => (w.trio.solve(), w.trio.setX([-1, -1])),
    setup: () => `corners = [${CORNERS.map((x) => `(${x.join(', ')})`).join(', ')}]`,
    act: (r, v, was, c, w) => v.two !== undefined && (v.one !== was.one || v.two !== was.two) && w.trio.setX([v.one, v.two]),
    check: ({ r }) => {
      const right = CORNERS.filter((x, k) => r.out[k]?.endsWith(x[0] !== x[1] ? 'yes' : 'no')).length;
      return right === 4 ? true : r.out.every((l) => l.endsWith('yes')) ? 'Now it says yes to everything. C is too easy to please.' : `${right} out of 4. C needs a yes from both.`;
    },
    won: 'All four right. One board alone could never do that.',
  },
  lms: {
    id: 'lms', chips: ['error', 'needle', '10'], watch: ['round', 'needle', 'error', 'i', 'knobs'], pace: 9000,
    start: LMS('___'), answer: LMS('error'),
    look: 'A big mistake needs a big turn. Which number says how big?', try: '<code>error</code> is how far the needle is from 50.',
    why: 'Far away, big turns. Close by, tiny ones.',
    before: (r) => (r.zero(), r.setX(T1.x)), setup: board,
    check: ({ v, src }) => {
      const at = dot(v.knobs, T1.x);
      if (Math.abs(50 - at) < 2) return true;
      if (v.knobs.every((w) => !w)) return 'Nothing moved. The needle starts at 0, and anything times 0 is 0.';
      return `The needle is at ${num(at)}, not 50. ${/\* 10 \*/.test(src) ? 'Same small step every time, however far off it is.' : 'The turn should depend on the mistake.'}`;
    },
    won: (v, c) => `Missed by ${c.out.slice(0, 4).map((l) => num(+l.split(' ').pop())).join(', ')}… It slows down by itself as it gets close.`,
  },
};

// The race: the reader's own lesson, one letter at a time, as fast as it will go.
export const RACE = {
  setup: `${LESSONS4}\nknobs = [0] * 16\nturn = 0`,
  src: `switches, truth = lessons[turn % 4]\nturn = turn + 1\n${body('')}`,
};
