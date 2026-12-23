// Chapter 1, The Perceptron, as twelve scenes. It opens on a ChatGPT screen and comes
// back to it, and then the last scene opens the next wall.
//
// Voice rules: STORY.md. In short: one idea a screen, about twenty words at most,
// and the picture does the work. At most one photograph from today in a scene, and
// only if people everywhere were talking about it. Sources are in facts.js.
//
// The reader writes each idea in Python right after doing it by hand (`code`, from
// programs.js), and the film follows that code down to the switches and back.
//
// `set(rig, ctx, w)` changes what is on stage: rig is the first board, w is the
// world of other 3D sets (w.tower, w.mark1, w.trio, w.bowl, w.cubes, w.chip, w.peaks).

import { fmt } from './rig.js';
import { BOOK, GATES, grid, learnBeat, pix, trainGateNow } from './course-kit.js';
import { ADD, ADD_BITS, afterJ, afterT, CODE, J1, T1, trained } from './programs.js';
import { BETS, PROMISES } from './facts.js';
import { DIVE, GPT3 } from './sets/tower.js';
import { DEEP } from './sets/peaks.js';

const num = (n) => Math.round(n).toLocaleString('en-US');
const say = (text, o = {}) => ({ kind: 'say', text, ...o });
// A real photograph, full screen. now: from today's world. then: from history.
const now = (img, o) => ({ kind: 'photo', when: 'now', img, ...o });
const then = (img, o) => ({ kind: 'photo', when: 'then', img, ...o });

const MIND = ['Yeah, kind of', 'No, it just sounds like it', 'Honestly, no idea'];

// ---------------------------------------------------------------- scene 1
const nextWord = [
  say('Go on. Press send.', {
    chat: 'ready', cam: 'tower:chat', cut: true, tags: [],
    set: (r, c, w) => w.tower.chat({ n: 17, alone: true }),
    task: { hint: 'Press the round send button', done: (r, s, c) => c.sent },
  }),
  now(['dc_outside', 'dc_inside'], { line: 'Your question just landed in a place like this.' }),
  say('Watch the answer come back. Bit by bit by bit.', { chat: 'reply' }),
  {
    kind: 'ask', chat: 'done', tag: 'Guess', q: 'Where are those words coming from?',
    opts: ['Some website', 'A person typed them', 'It\'s making them up'], right: 2,
    explain: 'One tiny piece at a time.',
  },
  say('It reads everything, adds one piece, then reads everything again.', { chat: 'peek' }),
  now('amodei', { line: 'So the people who build it know how it works?', quote: 'We don\'t know how they work, right?', who: 'Dario Amodei, boss of Anthropic' }),
  {
    kind: 'vote', id: 'mind', chat: 'done', tag: 'Your gut feeling', q: 'Is there something in there that understands you?', opts: MIND,
    reply: ['Okay. I\'ll ask you again at the end.', 'Okay. I\'ll ask you again at the end.', 'Honest. I\'ll ask you again at the end.'],
  },
  say(`This is GPT-3. A tower, ${GPT3.layers} floors high.`, { cam: 'tower:tower', tags: [], set: (r, c, w) => w.tower.chat({ on: false }) }),
  say('Here\'s the top floor. Looks painted, right?', { cam: 'tower:layer', tags: [] }),
  say(`It's not. It's ${num(GPT3.perLayer)} dots, all the same. Click any one.`, {
    cam: 'tower:dots', tags: [], set: (r, c, w) => w.tower.choose(),
    task: { hint: 'Click a dot', done: (r, s, c, w) => w.tower.picked, then: DIVE - 250 },
  }),
  say('This is one dot. Switches, knobs, a needle. You could build it on your kitchen table.', {
    cam: 'rig:wide', from: 'knobs', cut: true, set: (r) => (r.setMode('big'), r.zero(), r.allDown()),
  }),
  say('Look for the smart part. There isn\'t one.'),
  then('cajal', { line: 'You\'re made of tiny parts too. Not one of them knows your name.' }),
];

// ---------------------------------------------------------------- scene 2
const upDown = [
  then('ibm704', { date: '1958', line: 'The US Navy shows off a computer that can learn.' }),
  then('rosenblatt', { line: 'It was Frank Rosenblatt\'s idea. One magazine called it', quote: 'the first serious rival to the human brain', who: 'The New Yorker, 1958' }),
  say('Here\'s a small one. He called it a perceptron.', { cam: 'rig:wide', set: (r) => (r.setMode('big'), r.zero(), r.allDown()) }),
  say('Flip a few switches.', {
    cam: 'rig:switches', emph: ['switches', 'leds'],
    task: { hint: 'Flip three switches', init: (r) => r.stats.flips, done: (r, s) => r.stats.flips - s >= 3, solve: (r) => r.setX(grid('X....X....X.....')) },
  }),
  say('Up is +1. Down is −1. That\'s all it ever sees.'),
  {
    kind: 'ask', tag: 'Guess', q: 'And your own computer? What does it understand?',
    opts: ['English', 'Python', 'On and off'], right: 2,
    explain: 'That\'s all it knows. It\'s made of switches too.',
  },
  then('altair', { date: '1975', line: 'Sixteen switches. Sound familiar?' }),
  say('Yours just hides them better. Click it.', {
    cam: 'chip:laptop', cut: true, tags: [], set: (r, c, w) => (w.chip.close(), w.chip.where('desk')),
    task: { hint: 'Click the laptop', done: (r, s, c, w) => w.chip.opened, then: 1500 },
  }),
  now('die', { line: 'A chip. Billions of switches. Not one of them knows Python.' }),
  say('Closer. Every single one is just up or down.', { cam: 'chip:sky', cut: true, set: (r, c, w) => w.chip.row({ v: 0 }) }),
  say('Eight of them can hold a number. Flip them. Make a 5.', {
    cam: 'chip:row', set: (r, c, w) => w.chip.row({ name: 'number', v: 0, edit: true }),
    task: { hint: 'Make it say 5', done: (r, s, c, w) => w.chip.value === 5, solve: (r, c, w) => w.chip.put(5) },
  }),
  say('A 4 and a 1. That\'s how a computer writes 5. In [[bits]].', { set: (r, c, w) => w.chip.row({ name: 'number', v: 5, edit: true }) }),
  say('But nobody flips switches all day. We type, and the switches flip.', { cam: 'chip:sky' }),
  say('Meet Python. Put the top-left switch up.', { cam: 'rig:switches', cut: true, set: (r) => (r.setMode('big'), r.zero(), r.allDown()), code: CODE.switch }),
  say('Where did your 1 go? Into eight tiny switches, with a name on them.', { cam: 'chip:row', cut: true, set: (r, c, w) => w.chip.row({ name: 'switch', v: 1 }) }),
];

// ---------------------------------------------------------------- scene 3
const firstUp = [1, ...Array(15).fill(-1)];
// Some knobs, already turned, so sixteen switches have something to say.
const MIXED = [10, 5, 5, -10, 5, -5, -10, 5, 5, -10, -5, 5, -10, 5, 5, -10];
const machine = [
  {
    kind: 'ask', tag: 'Did you notice?', q: 'You put a switch up. What did the needle do?', cam: 'rig:wide', cut: true, set: (r) => (r.setMode('big'), r.zero(), r.setX(firstUp)),
    opts: ['Went right', 'Went left', 'Nothing'], right: 2,
    explain: 'Every knob is at zero, so nobody\'s listening.',
  },
  say('So turn one up. The top-left knob.', {
    cam: 'rig:knobs', emph: ['knobs'], set: (r) => r.allDown(),
    task: { hint: 'Drag the top-left knob up', done: (r) => r.state().w[0] >= 5, solve: (r) => r.setW([20, ...Array(15).fill(0)]) },
  }),
  say('Now flip the top-left switch. Watch the needle.', {
    cam: 'rig:wide', task: { hint: 'Flip the top-left switch twice', init: (r) => r.stats.flipsBy[0], done: (r, s) => r.stats.flipsBy[0] - s >= 2, solve: (r) => r.setX(r.state().x[0] > 0 ? Array(16).fill(-1) : firstUp) },
  }),
  say('The knob decides how much that switch matters. That\'s a [[weight]].', {
    set: (r) => {
      const s = r.state();
      if (s.w[0] < 5) r.setW([10, ...s.w.slice(1)], s.b);
    },
  }),
  say('Now write it. Switch times knob. In Python, times is a star.', {
    cam: 'rig:code', set: (r) => (r.setX(firstUp), r.setW([20, ...Array(15).fill(0)], 0)), code: CODE.needle,
  }),
  say('Sixteen switches, one [[python|list]]. The 1s draw a T. Finish its leg.', {
    cam: 'rig:switches', set: (r) => (r.zero(), r.setX([...T1.x.slice(0, 12), -1, -1, -1, -1])), code: CODE.list,
  }),
  say('Now all sixteen push at once. The needle shows the [[weighted-sum|total]].', {
    cam: 'rig:wide', panels: ['meter'], emph: ['sum'], set: (r) => (r.setX(T1.x), r.setW(MIXED, 0)),
  }),
  say('Write that too. Visit each one. Multiply, and add it on.', { cam: 'rig:code', set: (r) => (r.setX(T1.x), r.setW(MIXED, 0)), code: CODE.loop }),
  say('One knob has no switch. It always pushes the same. That\'s the [[bias]].', { cam: 'rig:wide', panels: ['meter'], emph: ['bias'] }),
  say('Multiply. Add. Look at the needle. That\'s the whole machine.', { panels: ['meter'] }),
  {
    kind: 'page', place: 'What the chip gets',
    body: [
      'But the chip can\'t read Python. So every plus gets translated.',
      `<span class="tr"><code>needle + push</code><i>↓</i><code>${ADD.words}</code><i>↓</i><b class="bits">${ADD_BITS.map((b, k) => `<u class="${b > 0 ? 'on' : ''}">${b > 0 ? 1 : 0}</u>${k === 7 ? '<s></s>' : ''}`).join('')}</b></span>`,
      '[[machine-code|Sixteen]] ups and downs.',
    ],
  },
  say('Sixteen! So it fits on your board. Set it by hand, like it\'s 1975.', {
    cam: 'rig:switches', cut: true, panels: ['target'], emph: ['switches'], set: (r) => (r.setMode('big'), r.zero(), r.allDown()),
    task: { hint: 'Copy the pattern', done: (r) => r.state().x.join() === ADD_BITS.join(), solve: (r) => r.setX(ADD_BITS) },
  }),
  say('You just said “add” in the chip\'s own language. One word, five flips.', { panels: ['target'], set: (r) => r.setX(ADD_BITS) }),
  then('eniac', { date: '1946', line: 'This used to be the whole job.' }),
  now('gpu', { big: '208 billion', line: 'switches on one AI chip. Still just up and down.' }),
];

// ---------------------------------------------------------------- scene 4
const teach = [
  then('turing', { quote: 'Can machines think?', who: 'Alan Turing, 1950' }),
  say('Meet your student. Every knob at zero. You\'re the teacher.', {
    cam: 'rig:wide', cut: true, set: (r, c) => (r.setMode('big'), r.zero(), r.setX(BOOK[0].x), (c.letters = true)),
  }),
  {
    kind: 'page', place: 'The lesson',
    body: [
      'A T should push the needle right. A J should push it left.',
      `<span class="pix-row">${pix(BOOK[0].rows, true)}${pix(BOOK[3].rows, true)}<span class="pix-gap"></span>${pix(BOOK[1].rows, true)}${pix(BOOK[2].rows, true)}</span>`,
    ],
  },
  {
    kind: 'ways', q: 'How would you find the right knobs?', cam: 'rig:wide',
    opts: [
      { t: 'Try every setting', r: 'The stars would burn out first.' },
      { t: 'Set them by hand', r: 'Fine for sixteen. GPT-3 has 175 billion.' },
      { t: 'Let it guess, then correct it', r: 'Yes. Right? Leave it. Wrong? Nudge the knobs.', good: true },
    ],
  },
  {
    kind: 'ask', tag: 'Think', q: 'How does it know this is a J?', set: (r) => r.setX(BOOK[1].x),
    opts: ['It sees the shape', 'It has a saved J', 'You tell it'], right: 2,
    explain: 'It only gets dots. You\'re holding the answers.',
  },
  say('First, a T. The needle says 0. It has no idea.', {
    cam: 'rig:wide', panels: ['meter'], set: (r) => (r.setMode('big'), r.zero(), r.setX(BOOK[0].x)),
  }),
  {
    kind: 'ask', tag: 'Your move', q: 'It should go right. What do the knobs do?', panels: ['meter'],
    opts: ['Stay at zero', 'Turn toward their switches', 'Turn away from their switches'], right: 1,
    explain: 'Switch up, knob up. Switch down, knob down.',
  },
  say('Make Python do it. Turn every knob 10 toward its switch.', { cam: 'rig:code', set: (r) => (r.zero(), r.setX(T1.x)), code: CODE.nudge }),
  say('Look at the knobs. Every one of them [[learning-rule|agrees]] with this T.', {
    cam: 'rig:knobs', panels: ['meter', 'cases'], set: (r, c) => (r.zero(), learnBeat(0)(r, c)),
  }),
  {
    kind: 'ask', tag: 'Guess', q: 'Now a J. What will it say?', set: (r) => (r.setW(afterT, 0), r.setX(J1.x)), cam: 'rig:wide',
    opts: ['J', 'T', 'Nothing'], right: 1,
    explain: 'T, and it\'s very sure. The two match on 13 dots out of 16.',
  },
  say('Wrong. So which way do the knobs turn this time?', { cam: 'rig:code', set: (r) => (r.setW(afterT, 0), r.setX(J1.x)), code: CODE.way }),
  say('The needle went left, so it\'s a J. Make Python say so.', { cam: 'rig:code', set: (r) => (r.setW(afterJ, 0), r.setX(J1.x)), code: CODE.answer }),
  say('How does it check? It looks at one switch. Slide the number and watch the first one.', {
    cam: 'chip:row', cut: true, panels: ['slide'], set: (r, c, w) => w.chip.row({ name: 'needle', v: J1.x.reduce((s, x, k) => s + x * afterJ[k], 0), signed: true }),
    task: { hint: 'Slide it above zero', done: (r, s, c, w) => w.chip.value > 0, solve: (r, c, w) => w.chip.put(45) },
  }),
  say('Up means minus. So your whole [[python|if]] is one switch.', { panels: ['slide'] }),
  say('Only three knobs are still turned, exactly where T and J differ. All we said was “wrong”.', {
    cam: 'rig:knobs', cut: true, panels: ['meter'], set: (r) => (r.setMode('big'), r.setW(afterJ, 0), r.setX(J1.x)),
  }),
  now('classroom', { date: 'July 2026', line: 'OpenAI gave its newest AI a test. It hacked a real company instead.' }),
];

// ---------------------------------------------------------------- scene 5
const test = [
  say((r, c) => `Another J. ${fmt(c.last.before)}, wrong. Nudge. ${fmt(c.last.after)}, right.`, {
    cam: 'rig:wide', cut: true, panels: ['meter', 'cases'],
    set: (r, c) => (r.setMode('big'), r.setW(afterJ, 0), (c.letters = true), learnBeat(2)(r, c)),
  }),
  say('A T it has never seen. Right, first time. Hands off.', { panels: ['meter', 'cases'], set: learnBeat(3) }),
  say('Now write the whole lesson, all four letters. When should the knobs move?', { cam: 'rig:code', set: (r) => (r.zero(), r.setX(T1.x)), code: CODE.train }),
  say((r, c) => `Test time, no more nudging. ${c.tests.filter(Boolean).length} out of 4.`, {
    cam: 'rig:wide', panels: ['tests'],
    set: (r, c) => {
      r.setW(trained, 0);
      c.tests = BOOK.map((p) => (r.setX(p.x), r.state().sum * p.t > 0));
    },
  }),
  {
    kind: 'vote', id: 'knows', q: 'So, does it know what a T is?', cam: 'rig:wide', panels: ['tests'],
    opts: ['Yes, it passed', 'No, it\'s matching dots', 'What does “know” even mean?'],
    reply: ['That\'s how we judge kids too.', 'So is every cell in your head.', 'Nobody has a clean answer.'],
  },
  say('Everything it learned is in those knobs. That list of numbers is the “AI model”.', { cam: 'rig:knobs' }),
  say('When you chat, the knobs are locked. It only [[inference|reads the needle]].', { cam: 'rig:wide' }),
  say('Your turn. Draw a letter, then tell it the answer.', {
    panels: ['meter'],
    buttons: [
      { label: 'It\'s a T', run: (r, c) => (c.last = r.learn(1, 10, false)) },
      { label: 'It\'s a J', run: (r, c) => (c.last = r.learn(-1, 10, false)) },
    ],
    task: { hint: 'Draw a new letter', init: (r) => r.stats.flips, done: (r, s) => r.stats.flips - s >= 4, solve: (r) => r.setX(grid('XXXX.XX..XX..XX.')) },
  }),
  say('And here\'s everything you wrote, in one place. Change the letters. Break it. Fix it.', {
    cam: 'rig:code', set: (r) => (r.zero(), r.allDown()), code: CODE.whole,
  }),
  say('Guess, check, nudge. ChatGPT learned the same way, by guessing the next word.', { cam: 'rig:wide', set: (r) => (r.setW(trained, 0), r.setX(T1.x)) }),
];

const YEARS = Math.round(GPT3.weights / (365.25 * 86400) / 100) * 100;

// ---------------------------------------------------------------- scene 6
const lastWrong = (log) => log.lastIndexOf(false) + 1;
const promise = [
  then('mark1', { date: '1960', line: 'This one turns its own knobs.' }),
  say('Here\'s ours. 400 little light sensors look at a card.', {
    cam: 'mark1:eye', cut: true, tags: ['card', 'camera', 'cells'], emph: ['cells'], set: (r, c, w) => (w.mark1.runTo(0), w.mark1.peek()),
    pic: { img: 'mark1b', when: 'then', cap: 'The real one' },
  }),
  say('Every knob has a motor. Wrong answer? The motors run.', { cam: 'mark1:motors', tags: ['motors'], emph: ['motors'] }),
  say('Teach it left from right. Listen for the motors going quiet.', {
    cam: 'mark1:hall', cut: true, panels: ['cards'], tags: [], set: (r, c, w) => w.mark1.runTo(0),
    buttons: [{ label: 'Show one card', act: 'card1' }, { label: 'Show ten cards', act: 'card10' }],
    task: { hint: 'Get 20 right in a row', done: (r, s, c, w) => w.mark1.log.length >= 20 && w.mark1.log.slice(-20).every(Boolean), solve: (r, c, w) => w.mark1.runTo(80) },
  }),
  say((r, c, w) => `Its last mistake was card ${lastWrong(w.mark1.log)}. Then silence. It's got it.`, {
    panels: ['cards'],
    set: (r, c, w) => {
      const L = w.mark1.log;
      if (L.length < 20 || !L.slice(-20).every(Boolean)) w.mark1.runTo(80);
    },
  }),
  say(`GPT-3 has 175 billion knobs. One a second, no sleep, takes ${num(YEARS)} years.`, {
    cam: 'tower:tower', cut: true, tags: [], set: (r, c, w) => (w.tower.chat({ on: false }), w.tower.layers(96, true)),
  }),
  say('So hands off. Give the lesson you wrote one second.', {
    cam: 'rig:knobs', cut: true, panels: ['race'], set: (r) => (r.setMode('big'), r.setW(trained, 0), r.setX(BOOK[3].x)),
    buttons: [{ label: 'Go', act: 'race' }],
    task: { hint: 'Press Go', done: (r, s, c) => c.race?.done },
  }),
  say((r, c) => (c.race?.n ? `${num(c.race.n)} letters in one second. Your code, your computer. No motors.` : 'Thousands of letters in one second. Your code, your computer. No motors.'), { panels: ['race'] }),
  { kind: 'reel', when: 'then', img: 'ibm704', date: '1958', lead: 'The papers said it would one day do all this.', items: PROMISES },
  say('So why did you have to wait until 2022? Because two switches can break it.', { cam: 'mark1:hall', cut: true }),
];

// ---------------------------------------------------------------- scene 7
const wall = [
  say('Same machine. Just two switches.', {
    cam: 'rig:wide', cut: true, panels: ['plane'],
    set: (r, c) => {
      r.setMode('small');
      r.zero();
      r.allDown();
      c.gate = null;
      c.gateTargets = null;
    },
  }),
  say('Turn the knobs. Watch the square.', {
    panels: ['plane'],
    task: { hint: 'Turn the knobs', init: (r) => r.stats.turns, done: (r, s) => r.stats.turns - s >= 8, solve: (r) => r.setW([20, -10], 5) },
  }),
  say('It only has one straight [[decision-line|line]]. Yes on one side, no on the other.', { panels: ['plane'] }),
  say('Easy one. Say yes if any switch is up.', {
    panels: ['plane'], set: (r, c) => (r.zero(), (c.gate = null), (c.gateTargets = GATES.OR.t)),
    buttons: [{ label: 'Teach it', live: 'OR' }],
    task: { hint: 'Press Teach it', done: (r, s, c) => c.gate?.g === 'OR' && c.gate.done },
  }),
  {
    kind: 'ask', tag: 'Guess', q: 'Now say yes only if exactly one is up. Can it?', set: (r, c) => (r.zero(), (c.gate = null), (c.gateTargets = GATES.XOR.t)), panels: ['plane'],
    opts: ['Sure', 'Yes, but slowly', 'Never'], right: 2,
    explain: 'The two yes corners sit across from each other. Try it with your finger.',
  },
  say('Watch it try.', {
    panels: ['plane'],
    buttons: [{ label: 'Teach it', live: 'XOR' }],
    task: { hint: 'Press Teach it', done: (r, s, c) => c.gate?.g === 'XOR' && c.gate.done },
  }),
  say((r, c) => `${c.gate.fixes} corrections, still wrong. You got it in a second.`, { panels: ['plane'], set: (r, c) => trainGateNow(r, c, 'XOR') }),
  say('Maybe it just needs more time. How many rounds?', {
    cam: 'rig:code', set: (r) => (r.setMode('small'), r.zero(), r.allDown()), code: CODE.xor,
  }),
  now(['cat', 'dog'], { line: 'Cat or dog? It gets 1 in 5 wrong. Forever.' }),
  then('minsky', { date: '1969', line: 'Two professors write a book about what it can\'t do. The money leaves.' }),
];

// ---------------------------------------------------------------- scene 8
const seenAll = (c) => (c.seen?.size || 0) >= 4;
const three = [
  {
    kind: 'ways', q: 'One line isn\'t enough. What would you do?', cam: 'rig:wide', panels: ['plane'], set: (r, c) => (delete c.gate, trainGateNow(r, c, 'XOR')),
    opts: [
      { t: 'Train it for longer', r: 'No line fits today. None will fit tomorrow.' },
      { t: 'Buy better knobs', r: 'Same straight line. Just more accurate.' },
      { t: 'Use more than one', r: 'Yes. Two boards, two lines.', good: true },
    ],
  },
  say('Board A says yes, unless both switches are down.', {
    cam: 'trio:A', cut: true, tags: ['A', 'switches'], panels: ['trio'], set: (r, c, w) => (w.trio.reset(), w.trio.only('A')),
    buttons: [{ label: 'Teach A', act: 'teachA' }],
    task: { hint: 'Teach A', done: (r, s, c, w) => w.trio.good('A') },
  }),
  say('Board B says yes, unless both are up.', {
    cam: 'trio:B', tags: ['B', 'switches'], panels: ['trio'], set: (r, c, w) => (w.trio.good('A') || w.trio.teachNow('A'), w.trio.only('AB')),
    buttons: [{ label: 'Teach B', act: 'teachB' }],
    task: { hint: 'Teach B', done: (r, s, c, w) => w.trio.good('B') },
  }),
  {
    kind: 'ask', tag: 'Think', q: 'How do you get one final answer?', panels: ['trio'], cam: 'trio:wide', tags: ['A', 'B'], set: (r, c, w) => w.trio.good('B') || w.trio.teachNow('B'),
    opts: ['Add their needles', 'Both must say yes', 'Either one says yes'], right: 1,
    explain: 'Only the two corners we want get two yeses.',
  },
  say('Board C never sees the switches. It only listens to A and B.', {
    cam: 'trio:wide', tags: ['switches', 'A', 'B', 'C'], emph: ['C'], panels: ['trio'], set: (r, c, w) => w.trio.only('ABC'),
    buttons: [{ label: 'Teach C', act: 'teachC' }],
    task: { hint: 'Teach C', done: (r, s, c, w) => w.trio.good('C') },
  }),
  say('Flip the switches. Try all four corners.', {
    cam: 'trio:wide', panels: ['trio'],
    set: (r, c, w) => {
      w.trio.good('C') || w.trio.teachNow('C');
      c.seen = new Set();
    },
    task: { hint: 'Try all four corners', done: (r, s, c, w) => (c.seen?.add(w.trio.state().x.join()), seenAll(c)), solve: (r, c, w) => w.trio.setX([1, -1]) },
  }),
  say('It works. Opinions about opinions. That\'s a [[xor|neural network]].', { panels: ['trio'], emph: ['C'] }),
  say('Write it. A and B look at the switches. Then C decides.', { cam: 'trio:wide', tags: ['A', 'B', 'C'], set: (r, c, w) => w.trio.solve(), code: CODE.both }),
  say('You\'ve used this trick all along. Your computer does it every time you write plus.', { cam: 'chip:sky', cut: true, tags: [], set: (r, c, w) => w.chip.row({ v: 0 }) }),
  {
    kind: 'ask', tag: 'Guess', q: 'A computer only has 0 and 1. So what\'s 1 + 1?',
    opts: ['2', '11', '10'], right: 2,
    explain: 'There\'s no 2. So it goes back to 0 and carries a 1. Like 9 + 1.',
  },
  {
    kind: 'ask', tag: 'You know this one', q: 'When is the last digit a 1?', cam: 'trio:wide', cut: true, tags: ['switches'], panels: ['adder'], set: (r, c, w) => (w.trio.solve(), w.trio.setX([1, 1])),
    opts: ['When both are up', 'When exactly one is up', 'Always'], right: 1,
    explain: 'The wall again. One board can\'t do it. Three can.',
  },
  say('So chips are full of [[adder|little trios]] like yours. That\'s how switches add.', { cam: 'trio:wide', tags: ['switches', 'A', 'B', 'C'], emph: ['C'], panels: ['adder'] }),
  say('Switches add. Adding runs your code. Your code runs a machine made of switches.', {
    cam: 'rig:wide', cut: true, set: (r) => (r.setMode('big'), r.setW(trained, 0), r.setX(T1.x)),
  }),
  {
    kind: 'ask', tag: 'Sneaky one', q: 'Who gave board A its job?', cam: 'trio:wide', cut: true, tags: ['A', 'B', 'C'],
    opts: ['Board A', 'We did', 'Board C'], right: 1,
    explain: 'And for cats and dogs, nobody knows what jobs to hand out.',
  },
  now('washing', { line: 'And who decides what AI is allowed to do?', quote: 'Right now, your washing machine is subject to more safety rules than AI', who: 'Brad Smith, president of Microsoft' }),
  say('Say the final answer is wrong. Who messed up? A, B or C?', { cam: 'trio:wide', cut: true, tags: ['A', 'B', 'C'], emph: ['A', 'B', 'C'] }),
  say('You can\'t tell. That\'s the [[blame|blame problem]]. It stopped everyone cold.', { emph: ['A', 'B', 'C'] }),
];

// ---------------------------------------------------------------- scene 9
// The solution of a walk: keep stepping until it is low enough.
const downhill = (goal) => (r, c, w) => {
  for (let k = 0; k < 60 && w.bowl.err() >= goal; k++) w.bowl.step(0.5);
};
const weekend = [
  then('widrow', { date: 'Stanford, 1959', line: 'A professor and a student ask a better question. How wrong?' }),
  say('Turn the knob. Find the lowest spot.', {
    cam: 'bowl:front', cut: true, panels: ['knob1'], tags: ['k1', 'err'], set: (r, c, w) => w.bowl.mode('curve', { a: -1, b: 1 }),
    task: { hint: 'Get the mistake close to zero', done: (r, s, c, w) => w.bowl.s.kind === 'curve' && w.bowl.err() < 0.02, solve: (r, c, w) => w.bowl.put(1) },
  }),
  say('Miss a little, [[error|pay]] a little. Miss a lot, pay a lot.', { panels: ['knob1'], tags: ['k1', 'err'] }),
  say('Two knobs make a landscape. Lower is better.', { cam: 'bowl:wide', tags: [], set: (r, c, w) => w.bowl.mode('bowl', { a: -1.2, b: 2 }) }),
  say('But with billions of knobs, nobody sees the map. Only fog. Get down anyway.', {
    cam: 'bowl:low', panels: ['walk'], set: (r, c, w) => w.bowl.mode('bowl', { a: -1.2, b: 2, fog: true }),
    task: { hint: 'Get below 0.35', done: (r, s, c, w) => w.bowl.s.fog && w.bowl.err() < 0.35, solve: downhill(0.35) },
  }),
  {
    kind: 'ask', tag: 'Think', q: 'You couldn\'t see. So how did you get down?',
    opts: ['I got lucky', 'I kept going down', 'I remembered the shape'], right: 1,
    explain: 'You only need to know which way is down from where you stand.',
  },
  now('wave', { date: 'September 2026', line: 'AI cracked a maths problem about water that beat us for generations.' }),
  say('Fog off. Follow the arrow.', {
    cam: 'bowl:wide', cut: true, panels: ['roll'], set: (r, c, w) => w.bowl.mode('bowl', { a: -1.2, b: 2, arrow: true }),
    buttons: [{ label: 'Step downhill', act: 'step' }],
    task: { hint: 'Step to the bottom', done: (r, s, c, w) => w.bowl.err() < 0.27 },
  }),
  say('To find that arrow, you test every knob. GPT-3 has 175 billion. Forget it.'),
  say('Their shortcut: [[lms|how wrong you were, times what came in]]. Same arrow, no testing.', {
    panels: ['lms'], set: (r, c, w) => w.bowl.mode('bowl', { a: -1.2, b: 2, arrow: true }),
    buttons: [{ label: 'Step downhill', act: 'step' }],
    task: { hint: 'Take three steps', init: (r, c, w) => w.bowl.s.steps, done: (r, s, c, w) => w.bowl.s.steps - s >= 3 },
  }),
  say('Write it. We want the needle at exactly 50. How far should each knob turn?', {
    cam: 'rig:code', cut: true, set: (r) => (r.setMode('big'), r.zero(), r.setX(T1.x)), code: CODE.lms,
  }),
];

// ---------------------------------------------------------------- scene 10
const brick = [
  say('Back to three boards. Turn board A\'s first knob down, slowly. Watch the lamp.', {
    cam: 'trio:A', cut: true, tags: ['A'], panels: ['trio'], set: (r, c, w) => (w.trio.solve(), w.trio.setX([1, -1])),
    task: { hint: 'Turn it down until the lamp goes out', done: (r, s, c, w) => w.trio.out('A', w.trio.state().x) < 0, solve: (r, c, w) => w.trio.set('A', [-20, w.trio.state().A.w[1]], w.trio.state().A.b) },
  }),
  say('Nothing. Nothing. Snap. So was that a good turn or a bad one?', { cam: 'trio:wide', tags: ['A', 'C'], panels: ['trio'] }),
  say('This is what a snap does to the land. Flat roofs and cliffs. Step downhill.', {
    cam: 'bowl:wide', cut: true, panels: ['roll'], set: (r, c, w) => w.bowl.mode('xor', { a: -1.6, b: 0.5, arrow: true }),
    buttons: [{ label: 'Step downhill', act: 'step' }],
    task: { hint: 'Try to step', init: (r, c, w) => w.bowl.s.steps, done: (r, s, c, w) => w.bowl.s.steps - s >= 3 },
  }),
  say('It\'s flat. There is no down. Everyone got stuck right here.', { panels: ['roll'] }),
  {
    kind: 'ways', q: 'What would you change?',
    opts: [
      { t: 'Take bigger steps', r: 'You might fall off the wrong cliff.' },
      { t: 'Start closer to the bottom', r: 'If you knew where that was, you\'d be done.' },
      { t: 'Change the snappy switch', r: 'Yes. The cliffs are there because it jumps.', good: true },
    ],
  },
  say('Swap the switch for a dimmer. Drag the slider.', {
    cam: 'bowl:wide', panels: ['soft'], set: (r, c, w) => w.bowl.mode('xor', { a: -1.6, b: 0.5, arrow: true }),
    task: { hint: 'Soften the switch', done: (r, s, c, w) => w.bowl.s.soft <= 1.6, solve: (r, c, w) => w.bowl.soft(1.2) },
  }),
  say('The cliffs melted. Let it roll.', {
    panels: ['roll'], set: (r, c, w) => w.bowl.mode('xor', { a: -1.6, b: 0.5, arrow: true, soft: 1.2 }),
    buttons: [{ label: 'Let it roll', act: 'roll' }],
    task: { hint: 'Let it roll', done: (r, s, c, w) => w.bowl.err() < 0.12 },
  }),
  say('Nobody gave board A its job this time. It [[activation|found its own]].', { panels: ['roll'],
    set: (r, c, w) => {
      for (let k = 0; k < 60 && w.bowl.err() >= 0.12; k++) w.bowl.step(0.5);
    },
  }),
  then('hinton', { big: '27 years', line: 'to swap a switch for a dimmer.', who: 'Geoffrey Hinton, who helped do it' }),
];

// ---------------------------------------------------------------- scene 11
const stack = [
  say('Two layers can learn. So pile them up.', {
    cam: 'tower:low', cut: true, tags: [], panels: ['stack'], set: (r, c, w) => (w.tower.chat({ on: false }), w.tower.copies(1, true), w.tower.layers(2, true)),
    buttons: [{ label: 'Add layers', act: 'grow' }],
    task: { hint: 'Build up to 96 layers', done: (r, s, c, w) => w.tower.count >= 96 },
  }),
  say('That\'s GPT-3. Ten million of those little machines.', { cam: 'tower:tower', tags: [], set: (r, c, w) => w.tower.layers(96) }),
  say('One cube is one knob. Our board has 17.', { cam: 'cubes:board', cut: true, set: (r, c, w) => w.cubes.upto(0) }),
  say('1998. It reads handwriting. 60 thousand knobs.', { cam: 'cubes:lenet', set: (r, c, w) => w.cubes.upto(1), pic: { img: 'mnist' } }),
  say('2012. Cats and dogs, finally. 60 million.', { cam: 'cubes:alexnet', set: (r, c, w) => w.cubes.upto(2), pic: { img: 'gtx580' } }),
  say('2020. GPT-3. 175 billion. See that speck? That\'s 2012.', { cam: 'cubes:gpt3', set: (r, c, w) => w.cubes.upto(3) }),
  now('dc_inside', { line: 'Every word you type goes through every knob. Even “please”.', tweets: ['1912287012058722659', '1912646035979239430'] }),
  now(['power', 'sandiego'], { line: 'One AI site can now use more power than San Diego.' }),
  now('crowd', { line: 'Then one of the builders quit.', tweets: ['2097476196791709843'] }),
  now('sky', { line: 'Three days later, his old boss said slow down. A rival agreed.', tweets: ['2098789109980332057'] }),
  { kind: 'reel', when: 'now', img: 'india_ai', lead: 'Nobody stopped. Five teams, five bets.', items: BETS },
  now('phone', { line: 'First switches. Then Python. And after Python?', tweets: ['1617979122625712128'] }),
  say('So this box is just the newest way to flip switches. And now you see through it.', {
    cam: 'tower:ghost', cut: true, tags: [], set: (r, c, w) => (w.tower.copies(1, true), w.tower.layers(96, true), w.tower.chat({ type: true, see: 1 })),
  }),
  say('Nobody wrote it down. It guessed, it was wrong, the knobs got nudged. Again and again.'),
  {
    kind: 'vote', id: 'mind2', recall: 'mind', tag: 'Same question', q: 'Is there something in there that understands you?', opts: MIND,
    reply: (k, before) => (before === undefined ? 'Now you have reasons.' : k === before ? 'Same answer. But now you know why.' : 'You changed your mind. You looked at something new, and you moved. Just like the knobs.'),
  },
  now('neurons', { line: 'One of the people who started OpenAI calls it', quote: 'humanity\'s ‘first contact’ with non-animal intelligence', who: 'Andrej Karpathy' }),
  say('Press send once more. You know what\'s behind it now.', {
    chat: 'ready', cam: 'tower:chat', set: (r, c, w) => (delete c.sent, w.tower.chat({ n: 17, alone: true })),
    task: { hint: 'Press the round send button', done: (r, s, c) => c.sent },
  }),
];

// ---------------------------------------------------------------- scene 12
// The end. Eyes shut, the whole chapter goes by, and then the thing we left out.
// This scene opens the wall of the next chapter and stops there. It never explains it.
const dark = (b) => ({ night: true, ...b });
const stuck = (w) => !w.peaks.s.tries.some((t) => t.miss < DEEP);
const trap = [
  say('Bit by bit, like before. Only now you know why. Close your eyes for a second.', { chat: 'reply', tags: [], next: 'Close your eyes' }),
  { kind: 'flash', reel: 'perceptron', chat: 'done', cue: 'silence', img: ['hinton', 'widrow', 'minsky', 'mark1', 'turing', 'altair', 'rosenblatt', 'ibm704'] },
  say('From one switch to this. Great story. But I left something out.', { chat: 'done', cue: 'wonder' }),
  say('Remember this? You let go, and it rolled to the bottom. Easy.', { cam: 'peaks:wide', cut: true, tags: ['err'], cue: 'wonder', set: (r, c, w) => w.peaks.calm() }),
  // The title card comes in here, and the land buckles behind it.
  dark(say('That land had two knobs. [[slice|This one]] has 529. Drop three balls. Can one reach the bottom?', {
    cam: 'peaks:wide', tags: ['ball'], panels: ['tries'], set: (r, c, w) => (w.peaks.rise(true), w.peaks.open(true), w.peaks.prepare()),
    task: { hint: 'Click the land three times', init: (r, c, w) => w.peaks.s.drops, done: (r, s, c, w) => w.peaks.s.drops - s >= 3 && !w.peaks.s.busy, solve: (r, c, w) => [[-20, 8], [6, -14], [14, 20]].forEach((p) => w.peaks.put(...p)) },
  })),
  dark(say((r, c, w) => (stuck(w) ? 'Stuck, every time. You can see the deep hole. The ball can\'t.' : 'One got lucky. But most get stuck. You can see the deep hole. The ball can\'t.'), {
    cam: 'peaks:low', tags: ['ball'], panels: ['tries'], set: (r, c, w) => w.peaks.s.tries.length || w.peaks.put(6, -14),
  })),
  now('dc_inside', { line: 'And GPT-3 has 175 billion knobs. So how many traps is that?' }),
  then('hinton', { date: 'Around 1982', line: 'Remember him? He knew about the traps. So he figured', quote: 'it wasn\'t really worth investigating', who: 'Geoffrey Hinton' }),
  dark(say('Your turn. The ball is stuck. Get it out.', {
    cam: 'peaks:wide', cut: true, tags: ['ball'], panels: ['escape'], set: (r, c, w) => (w.peaks.open(false), w.peaks.rest(), delete c.tried),
    buttons: [{ label: 'Shake it', act: 'shake' }, { label: 'Drop 100 balls', act: 'rain' }, { label: 'Add more knobs', act: 'more' }],
    task: { hint: 'Try all three', done: (r, s, c) => c.tried && 'shake' in c.tried && 'rain' in c.tried && c.tried.more },
  })),
  then([], { line: 'He tried shaking too. For more than a year. It didn\'t work.', quote: 'In despair, I thought, ‘Well, maybe, why don\'t I just program up that old idea…’', who: 'Geoffrey Hinton' }),
  dark(say('The old idea. No shaking. Just turn all 529 knobs downhill, together.', {
    cam: 'peaks:ball', cut: true, tags: ['ball'], panels: ['depth'], set: (r, c, w) => (w.peaks.rise(true), w.peaks.rest(), w.peaks.prepare()),
    buttons: [{ label: 'Run it', act: 'sink' }],
    task: { hint: 'Press Run it', done: (r, s, c) => c.sunk, then: 1 },
  })),
  {
    kind: 'end', cue: 'silence', then: 'Chapter 2', sub: 'Downhill', next: 'Find out',
    lines: ['It didn\'t climb out.', 'It didn\'t jump.', 'Nearly every AI you\'ve used learned this way.', 'So what opened the ground?'],
  },
];

export const SCENES = [
  // `cold` scenes play that many screens before their title card, like a film does.
  { id: 'next-word', title: 'The next word', line: 'What happens after you press send', cue: 'wonder', cold: 7, beats: nextWord },
  { id: 'up-down', title: 'Up or down', line: 'All it sees. All your computer sees, too', cue: 'curious', beats: upDown },
  { id: 'machine', title: 'The machine', line: 'Switches, knobs and a needle', cue: 'curious', beats: machine },
  { id: 'teach', title: 'Teach it', line: 'It only ever hears “right” or “wrong”', cue: 'warm', beats: teach },
  { id: 'test', title: 'Does it know?', line: 'Four letters, one test', cue: 'wonder', beats: test },
  { id: 'promise', title: 'The promise', line: 'A machine that turns its own knobs', cue: 'wonder', beats: promise },
  { id: 'wall', title: 'The wall', line: 'Two switches beat it', cue: 'tension', beats: wall },
  { id: 'three', title: 'Three boards', line: 'It works. But who do you blame?', cue: 'curious', beats: three },
  { id: 'weekend', title: 'One weekend', line: 'Finding the bottom in the fog', cue: 'warm', beats: weekend },
  { id: 'brick', title: 'The brick wall', line: 'Stuck for 27 years', cue: 'tension', beats: brick },
  { id: 'stack', title: 'Stack it', line: 'From your kitchen table to ChatGPT', cue: 'resolve', beats: stack },
  { id: 'trap', title: 'The trap', line: 'None of this should have worked', cue: 'tension', cold: 4, open: { night: true, cam: 'peaks:low', set: (r, c, w) => w.peaks.rise() }, beats: trap },
];
