// The practice, after scene 9 of chapter 1. The reader writes the machine they have
// been turning by hand, in Python, one gap at a time. In between, the film follows the
// code down: Python, the chip's own language, ups and downs, switches. At the bottom
// is a surprise. A chip adds with the three boards from scene 6.
//
// Same voice rules as chapter1.js. A coding step has `code`: see coder.js.
// Everything in a program is real Python and runs outside the film too.

import { fmt } from './rig.js';
import { BOOK, CORNERS, grid } from './course-kit.js';
import { GPT3 } from './sets/tower.js';

const num = (n) => Math.round(n).toLocaleString('en-US');
const say = (text, o = {}) => ({ kind: 'say', text, ...o });
const now = (img, o) => ({ kind: 'photo', when: 'now', img, ...o });
const then = (img, o) => ({ kind: 'photo', when: 'then', img, ...o });
const same = (a, b) => !!a && a.length === b.length && a.every((v, k) => v === b[k]);
const dot = (a, b) => a.reduce((s, v, k) => s + v * b[k], 0);
const neg = (n) => String(n).replace('-', '−');

const [T1, J1] = BOOK;
const list = (a) => `[${a.join(', ')}]`;
// A picture as a Python list, four to a line, so you can see the letter in the numbers.
const picture = (x, indent) => {
  const cell = (v) => String(v).padStart(2);
  return `[${[0, 4, 8, 12].map((r) => x.slice(r, r + 4).map(cell).join(', ')).join(',\n' + ' '.repeat(indent))}]`;
};
const board = (r) => `switches = ${list(r.state().x)}\nknobs = ${list(r.state().w)}`;
const LESSONS4 = `lessons = [${BOOK.map((p) => `(${list(p.x)}, "${p.name}")`).join(', ')}]`;

// What the knobs are worth at each point of the lesson, by the same rule as scene 3.
const afterT = T1.x.map((x) => 10 * x);
const afterJ = afterT.map((w, i) => w - 10 * J1.x[i]);
const trained = (() => {
  let w = Array(16).fill(0);
  for (const p of BOOK) if (dot(w, p.x) * p.t <= 0) w = w.map((v, i) => v + 10 * p.t * p.x[i]);
  return w;
})();
const score = (w) => BOOK.filter((p) => dot(w, p.x) * p.t > 0).length;

// "add", as the C compiler writes it for a PC chip when it compiles this very loop
// (gcc -O1: `add ecx, edx` is the two bytes 01 D1).
export const ADD = { words: 'add ecx, edx', bytes: [0x01, 0xd1] };
export const ADD_BITS = ADD.bytes.flatMap((b) => Array.from({ length: 8 }, (_, i) => ((b >> (7 - i)) & 1 ? 1 : -1)));

const YEARS = Math.round(GPT3.weights / (365.25 * 86400) / 100) * 100;

// ---------------------------------------------------------------- 1
const inside = [
  say('You trained 17 knobs by hand. GPT-3 has 175 billion.', { cam: 'cubes:gpt3', cut: true, tags: [], set: (r, c, w) => w.cubes.upto(3) }),
  say(`One knob a second, no sleep. You'd be done in ${num(YEARS)} years.`),
  {
    kind: 'ask', tag: 'Guess', q: 'So give the job to a computer. What does a computer understand?',
    opts: ['English', 'Python', 'On and off'], right: 2,
    explain: 'That\'s all it knows. It\'s made of switches too.',
  },
  now('altair', { date: '1975', line: 'Sixteen switches. Sound familiar?' }),
  say('Yours just hides them better. Click it.', {
    cam: 'chip:laptop', cut: true, tags: [], set: (r, c, w) => (w.chip.close(), w.chip.where('desk')),
    task: { hint: 'Click the laptop', done: (r, s, c, w) => w.chip.opened, then: 1500 },
  }),
  now('die', { big: '15 billion', line: 'switches on one chip. Not one of them knows Python.' }),
  say('Closer. Every single one is just up or down.', { cam: 'chip:sky', cut: true, set: (r, c, w) => w.chip.row({ v: 0 }) }),
  say('Eight of them can hold a number. Flip them. Make a 5.', {
    cam: 'chip:row', set: (r, c, w) => w.chip.row({ name: 'number', v: 0, edit: true }),
    task: { hint: 'Make it say 5', done: (r, s, c, w) => w.chip.value === 5 },
  }),
  say('A 4 and a 1. That\'s how a computer writes 5. In [[bits]].', { set: (r, c, w) => w.chip.row({ name: 'number', v: 5, edit: true }) }),
  say('But nobody flips switches all day. We type, and the switches flip.', { cam: 'chip:sky' }),
];

// ---------------------------------------------------------------- 2
const first = (r, v) => r.setX([v > 0 ? 1 : -1, ...r.state().x.slice(1)]);
const write = [
  say('Meet Python. Put the top-left switch up.', {
    cam: 'rig:switches', cut: true, set: (r) => (r.setMode('big'), r.zero(), r.allDown()),
    code: {
      id: 'switch', start: 'switch = ___', chips: ['1', '-1'], watch: ['switch'], answer: 'switch = 1',
      look: 'On the board, up was +1 and down was −1. Same here.', try: 'Tap <code>1</code>, then Run.',
      before: (r) => r.allDown(),
      act: (r, v) => v.switch !== undefined && first(r, v.switch),
      check: ({ v }) => (v.switch === 1 ? true : v.switch === -1 ? 'That\'s down, where it already was. Up is 1.' : 'A switch only has two places. 1 is up, -1 is down.'),
      won: 'Look at the board. You typed, and it moved.',
    },
  }),
  say('Where did your 1 go? Into eight tiny switches, with a name on them.', {
    cam: 'chip:row', cut: true, set: (r, c, w) => w.chip.row({ name: 'switch', v: 1 }),
  }),
  say('Now the needle. Switch times knob. In Python, times is a star.', {
    cam: 'rig:code', cut: true, set: (r) => (r.setMode('big'), r.zero(), r.allDown(), first(r, 1), r.setW([20, ...Array(15).fill(0)])),
    code: {
      id: 'needle', start: 'switch = 1\nknob = 20\nneedle = ___', chips: ['switch', 'knob', '*', '+'], watch: ['switch', 'knob', 'needle'],
      answer: 'switch = 1\nknob = 20\nneedle = switch * knob',
      look: 'The first two lines are [[python|names]] for two numbers. Use the names.', try: '<code>switch</code>, then <code>*</code>, then <code>knob</code>.',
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
  }),
  say('Sixteen switches, one [[python|list]]. The 1s draw a T. Finish its leg.', {
    cam: 'rig:switches', set: (r) => (r.setMode('big'), r.zero(), r.setX([...T1.x.slice(0, 12), -1, -1, -1, -1])),
    code: {
      id: 'list', chips: ['1', '-1'], watch: ['switches'],
      start: `switches = ${picture([...T1.x.slice(0, 12), '___', '___', '___', '___'], 12)}`,
      answer: `switches = ${picture(T1.x, 12)}`,
      look: 'Squint at the numbers. The 1s go across, then straight down.', try: 'Or flip a switch on the board. The code follows you.',
      mirror: (r) => `switches = ${picture(r.state().x, 12)}`,
      check: ({ v }) => (same(v.switches, T1.x) ? true : v.switches?.length !== 16 ? `That's ${v.switches?.length} numbers. The board has 16 switches.` : 'Not a T yet. The leg goes straight down.'),
      won: 'A picture is just a list of numbers.',
    },
  }),
  say('Now all sixteen. Visit each one. Multiply, and add it on.', {
    cam: 'rig:code', set: (r) => (r.setMode('big'), r.setX(T1.x), r.setW(trained, 0)),
    code: {
      id: 'loop', chips: ['switches[i]', 'knobs[i]', '*', '+', 'i'], watch: ['i', 'needle'], pace: 6500,
      start: 'needle = 0\nfor i in range(16):\n    needle = needle + ___',
      answer: 'needle = 0\nfor i in range(16):\n    needle = needle + switches[i] * knobs[i]',
      look: '<code>i</code> counts from 0 to 15. <code>switches[i]</code> is switch number i.', try: 'One switch times one knob. You wrote that already.',
      setup: board,
      check({ v, src }, c) {
        const { x, w } = c.at, want = dot(x, w), sum = (a) => a.reduce((s, q) => s + q, 0);
        if (v.needle === want && /switches\[i\]/.test(src) && /knobs\[i\]/.test(src)) return true;
        if (v.needle === sum(x)) return `${neg(v.needle)}? You added up the switches. The knobs never got a say.`;
        if (v.needle === sum(w)) return `${neg(v.needle)}? You added up the knobs. The switches never got a say.`;
        return `Yours says ${neg(v.needle)}. The board says ${neg(want)}. Multiply each switch by its knob.`;
      },
      won: (v) => `${neg(v.needle)}. The real board says the same. You just wrote the machine.`,
    },
  }),
  {
    kind: 'page', place: 'What the chip gets',
    body: [
      'The chip can\'t read that. So every plus gets translated.',
      `<span class="tr"><code>needle + push</code><i>↓</i><code>${ADD.words}</code><i>↓</i><b class="bits">${ADD_BITS.map((b, k) => `<u class="${b > 0 ? 'on' : ''}">${b > 0 ? 1 : 0}</u>${k === 7 ? '<s></s>' : ''}`).join('')}</b></span>`,
      '[[machine-code|Sixteen]] ups and downs.',
    ],
  },
  say('Sixteen! So it fits on your board. Set it by hand, like it\'s 1975.', {
    cam: 'rig:switches', cut: true, panels: ['target'], emph: ['switches'], set: (r) => (r.setMode('big'), r.zero(), r.allDown()),
    task: { hint: 'Copy the pattern', done: (r) => same(r.state().x, ADD_BITS) },
  }),
  say('You just said “add” in the chip\'s own language. One word, five flips.', { panels: ['target'], set: (r) => r.setX(ADD_BITS) }),
  then('eniac', { date: '1946', line: 'This used to be the whole job.' }),
  say('Back to typing. Now the board holds a J. Make Python say it.', {
    cam: 'rig:code', cut: true, set: (r) => (r.setMode('big'), r.setX(J1.x), r.setW(trained, 0)),
    code: {
      id: 'if', chips: ['"J"', '"T"', 'J'], watch: ['needle', 'answer'],
      start: 'if needle > 0:\n    answer = "T"\nelse:\n    answer = ___', answer: 'if needle > 0:\n    answer = "T"\nelse:\n    answer = "J"',
      look: 'Look at the needle. It went left.', try: 'Left means J. Letters go in quotes.',
      setup: (r) => `needle = ${r.state().sum}`,
      check: ({ v }) => (v.answer === 'J' ? true : v.answer === 'T' ? 'So everything is a T? The needle went left. That\'s a J.' : 'The answer should be the letter J.'),
      won: 'It looks, it adds, it answers. Seven lines.',
    },
  }),
  say('How does it check? It looks at one switch. Slide the number and watch the first one.', {
    cam: 'chip:row', cut: true, panels: ['slide'], set: (r, c, w) => w.chip.row({ name: 'needle', v: dot(trained, J1.x), signed: true }),
    task: { hint: 'Slide it above zero', done: (r, s, c, w) => w.chip.value > 0 },
  }),
  say('Up means minus. So your whole [[python|if]] is one switch.', { panels: ['slide'] }),
];

// ---------------------------------------------------------------- 3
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

const learn = [
  say('New student. Every knob at zero. And this time, hands off.', { cam: 'rig:wide', cut: true, set: (r) => (r.setMode('big'), r.zero(), r.setX(T1.x)) }),
  say('It\'s a T. Turn every knob 10 toward its switch.', {
    cam: 'rig:code',
    code: {
      id: 'nudge', chips: ['10', 'switches[i]', '*', 'knobs[i]', '-'], watch: ['i', 'knobs'], pace: 5000,
      start: 'for i in range(16):\n    knobs[i] = knobs[i] + ___', answer: 'for i in range(16):\n    knobs[i] = knobs[i] + 10 * switches[i]',
      look: 'Switch up, knob up. Switch down, knob down.', try: '10 times a switch is +10 when it\'s up and −10 when it\'s down.',
      before: (r) => (r.zero(), r.setX(T1.x)), setup: board,
      check: ({ v }) =>
        same(v.knobs, afterT) ? true
          : v.knobs.every((w) => w > 0) ? 'Every knob went up. But the down switches need their knobs down.'
            : same(v.knobs, afterT.map((w) => -w)) ? 'Backwards. Now it\'s sure this is a J.'
              : same(v.knobs, T1.x) ? 'Right way, tiny turns. Make them 10.'
                : v.knobs.every((w) => !w) ? 'Nothing moved. Anything times zero is zero.' : 'Not quite. Each knob should turn by 10 times its switch.',
      won: `Now it says ${fmt(dot(afterT, T1.x))}. It's a T, and it's sure.`,
    },
  }),
  say('Now a J. It says T, so it\'s wrong. Which way this time?', {
    cam: 'rig:code', set: (r) => (r.setMode('big'), r.setW(afterT, 0), r.setX(J1.x)),
    code: {
      id: 'way', chips: ['1', '-1', '0'], watch: ['truth', 'way', 'i', 'knobs'], pace: 4600,
      start: 'if truth == "T":\n    way = 1\nelse:\n    way = ___\n\nfor i in range(16):\n    knobs[i] = knobs[i] + 10 * way * switches[i]',
      answer: 'if truth == "T":\n    way = 1\nelse:\n    way = -1\n\nfor i in range(16):\n    knobs[i] = knobs[i] + 10 * way * switches[i]',
      look: 'For a T, knobs turn toward their switches. A J should do the opposite.', try: 'The opposite of 1 is <code>-1</code>.',
      before: (r) => (r.setW(afterT, 0), r.setX(J1.x)), setup: (r) => `${board(r)}\ntruth = "J"`,
      check: ({ v }) => (v.way === -1 && same(v.knobs, afterJ) ? true : v.way === 1 ? `Worse! It says ${fmt(dot(v.knobs, J1.x))} now. It has to go left.` : v.way === 0 ? 'Nothing moved. It\'s still wrong.' : 'Right way, wrong size. Just flip the sign of 1.'),
      won: `Now it says ${fmt(dot(afterJ, J1.x))}. Left. That's a J.`,
    },
  }),
  say('All of it, for four letters. When should the knobs move?', {
    cam: 'rig:code', set: (r) => (r.setMode('big'), r.zero(), r.setX(T1.x)),
    code: {
      id: 'train', chips: ['!=', '=='], watch: ['truth', 'answer', 'needle', 'i', 'switches', 'knobs'], pace: 9000,
      start: `for switches, truth in lessons:\n${body('    ', { gap: '___' })}`, answer: `for switches, truth in lessons:\n${body('    ')}`,
      look: 'Think of scene 3. When did you leave the knobs alone?', try: '<code>!=</code> means “is not the same”. <code>==</code> means “is the same”.',
      before: (r) => (r.zero(), r.setX(T1.x)), setup: () => `${LESSONS4}\nknobs = [0] * 16`,
      check: ({ v, src }) => (score(v.knobs) === 4 ? true : /answer\s*==\s*truth/.test(src) ? `It only learned when it was already right. ${score(v.knobs)} out of 4.` : `${score(v.knobs)} out of 4. It should move the knobs only when it's wrong.`),
      won: '4 out of 4. You wrote a machine that learns.',
    },
  }),
  say('That took you minutes by hand. Give your computer one second.', {
    cam: 'rig:knobs', panels: ['race'], set: (r) => (r.setMode('big'), r.setW(trained, 0), r.setX(BOOK[3].x)),
    buttons: [{ label: 'Go', act: 'race' }],
    task: { hint: 'Press Go', done: (r, s, c) => c.race?.done },
  }),
  say((r, c) => (c.race?.n ? `${num(c.race.n)} letters in one second. Your code, your computer. No sore fingers.` : 'Thousands of letters in one second. No sore fingers.'), { panels: ['race'] }),
  say('Now the old puzzle. Yes only if exactly one is up. How many rounds?', {
    cam: 'rig:code', cut: true, set: (r) => (r.setMode('small'), r.zero(), r.allDown()),
    code: {
      id: 'xor', chips: ['10', '100', '1000'], watch: ['round', 'truth', 'answer', 'needle', 'i', 'bias', 'switches', 'knobs'], pace: 5200,
      start: `for round in range(___):\n    for switches, truth in lessons:\n${body('        ', { n: 2, yes: 'yes', no: 'no', bias: true })}`,
      answer: `for round in range(1000):\n    for switches, truth in lessons:\n${body('        ', { n: 2, yes: 'yes', no: 'no', bias: true })}`,
      look: 'More rounds, more chances to learn. Go as high as you like.', try: 'Try <code>1000</code>. Your computer won\'t mind.',
      before: (r) => (r.zero(), r.allDown()), setup: () => `${XOR2}\nknobs = [0, 0]\nbias = 0`,
      check: ({ v }) => (v.round === undefined ? 'It never even started. Give it some rounds.' : v.round < 9 ? 'Give it a real chance. Ten at least.' : true),
      won: (v) => `${num(v.round + 1)} rounds. ${xorRight(v)} out of 4. The wall doesn't care how fast you are.`,
    },
  }),
];

// ---------------------------------------------------------------- 4
const seenAll = (c) => (c.seen?.size || 0) >= 4;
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

const down = [
  say('Your code can\'t solve it. But your computer just did. Thousands of times.', { cam: 'chip:sky', cut: true, tags: [], set: (r, c, w) => w.chip.row({ v: 0 }) }),
  say('Every single time you wrote plus.', { cam: 'chip:sky' }),
  {
    kind: 'ask', tag: 'Guess', q: 'You only have 0 and 1. What\'s 1 + 1?',
    opts: ['2', '11', '10'], right: 2,
    explain: 'There\'s no 2. So it goes back to 0 and carries a 1. Like 9 + 1.',
  },
  say('Look at the last digit while you try all four.', {
    cam: 'trio:wide', cut: true, tags: ['switches'], panels: ['adder'], set: (r, c, w) => (w.trio.solve(), w.trio.setX([-1, -1]), (c.seen = new Set())),
    task: { hint: 'Try all four', done: (r, s, c, w) => (c.seen?.add(w.trio.state().x.join()), seenAll(c)) },
  }),
  {
    kind: 'ask', tag: 'You know this one', q: 'When is the last digit a 1?', cam: 'trio:wide', panels: ['adder'],
    opts: ['When both are up', 'When exactly one is up', 'Always'], right: 1,
    explain: 'The wall. One board can\'t do it. Three can.',
  },
  say('So chips are full of [[adder|little trios]] like yours. That\'s how switches add.', { cam: 'trio:wide', tags: ['switches', 'A', 'B', 'C'], emph: ['C'], panels: ['adder'] }),
  say('Switches add. Adding runs your code. Your code runs a machine made of switches.', {
    cam: 'rig:wide', cut: true, set: (r) => (r.setMode('big'), r.setW(trained, 0), r.setX(T1.x)),
  }),
  now('phone', { line: 'First switches. Then Python. And after Python?', tweets: ['1617979122625712128'] }),
  say('So this box is just the newest way to flip switches.', { chat: 'ready', cam: 'tower:chat', cut: true, tags: [], set: (r, c, w) => (delete c.sent, w.tower.chat({ n: 17, alone: true })) }),
  say('Now it\'s all yours. Change the letters. Break it. Fix it.', {
    cam: 'rig:code', cut: true, set: (r) => (r.setMode('big'), r.zero(), r.allDown()),
    code: {
      id: 'whole', free: true, start: whole(), answer: whole(), watch: ['round', 'truth', 'answer', 'needle', 'i', 'switches', 'knobs'], pace: 9000,
      presets: [
        { label: 'T and J', src: whole(), say: 'The one you built.' },
        { label: 'L and O', src: whole({ a: 'L', b: 'O', A: L, B: O }), say: 'Same code, new letters. Draw your own next.' },
        { label: 'Tiny nudges', src: whole({ step: 1 }), say: 'Turn the knobs by 1, not 10. Does it still learn?' },
      ],
      before: (r) => (r.zero(), r.allDown()),
      won: (v, c) => (c.out?.length ? `<span class="out">${c.out.slice(-4).map((l) => l.replace(/</g, '&lt;')).join('<br>')}</span>` : 'It ran.'),
    },
  }),
];

// The race: the reader's own lesson, one letter at a time, as fast as it will go.
export const RACE = {
  setup: `${LESSONS4}\nknobs = [0] * 16\nturn = 0`,
  src: `switches, truth = lessons[turn % 4]\nturn = turn + 1\n${body('')}`,
};

export const PRACTICE = [
  { id: 'inside', title: 'What\'s a computer?', line: 'Open it up and look', cue: 'curious', beats: inside },
  { id: 'write', title: 'Write the machine', line: 'Your board, in Python', cue: 'warm', beats: write },
  { id: 'learn', title: 'Make it learn', line: 'Code that turns its own knobs', cue: 'wonder', beats: learn },
  { id: 'down', title: 'All the way down', line: 'What a plus is made of', cue: 'resolve', beats: down },
];
