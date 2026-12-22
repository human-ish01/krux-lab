// Chapter 1, The Perceptron, as nine scenes. The first frame and the last frame
// are the same chat window.
//
// The order of ideas follows chapter 1 of The Welch Labs Illustrated Guide to
// AI. The words, drawings and 3D sets are our own. Voice rules: STORY.md.
//
// `set(rig, ctx, w)` changes what is on stage: rig is the first board, w is the
// world of other 3D sets (w.tower, w.mark1, w.trio, w.bowl, w.cubes).

import { fmt } from './rig.js';
import { BOOK, GATES, article, grid, learnBeat, pinned, pix, trainGateNow } from './course-kit.js';
import { BETS, BOOK_SRC, FACTS, PROMISES } from './facts.js';
import { GPT3 } from './sets/tower.js';

const num = (n) => Math.round(n).toLocaleString('en-US');
const say = (text, o = {}) => ({ kind: 'say', text, ...o });

// ---------------------------------------------------------------- scene 1
const nextWord = [
  say('You ask a question. A word comes back. Then another. Then another.', {
    cam: 'tower:chat', cut: true, tags: [],
    set: (r, c, w) => w.tower.chat({ type: true, alone: true }),
  }),
  {
    kind: 'ask', tag: 'Guess first', q: 'Where do those words come from?',
    opts: ['It looks the answer up', 'Somebody wrote the answer earlier', 'It works out one word at a time'], right: 2,
    replies: ['That is what a search engine does. Here there is no page to find. This sentence did not exist a second ago.', 'Nobody wrote it. Ask twice and you can get two different sentences.', 'Right.'],
    explain: 'It works out one word, adds it to the page, reads the whole page again, and works out the next one. So what is doing the working out? Let\'s go in.',
  },
  say('Behind the chat window is this. It is GPT-3, built by OpenAI in 2020. The first ChatGPT came from its family. It has 96 layers. We drew all 96.', {
    cam: 'tower:tower', tags: ['layers'], set: (r, c, w) => w.tower.chat({ on: false }),
  }),
  say('Fly up to one layer. It looks like it is painted. Look closer.', { cam: 'tower:layer', tags: ['attention', 'mlp'] }),
  say(`Not paint. Dots. Each dot is one small part, called a neuron. This one layer has ${num(GPT3.perLayer)} of them, and every one is drawn here.`, { cam: 'tower:dots', tags: [] }),
  say('Pick one. Go down to it.', { cam: 'tower:neuron', tags: [] }),
  say('This is what a dot is. Switches, knobs and a needle. You could build one on your kitchen table.', {
    cam: 'rig:wide', from: 'knobs', cut: true, set: (r) => (r.setMode('big'), r.zero(), r.allDown()),
  }),
  say('Look for the clever part. There isn\'t one. No program, no memory chip, no list of words. So how does a pile of these answer you?'),
  say('Hold on to that question. The whole chapter is the answer. It starts with the first one ever built, and a promise nobody could keep.'),
];

// ---------------------------------------------------------------- scene 2
const machine = [
  {
    kind: 'page', place: 'Washington · July 1958',
    body: [
      'The US Navy invites reporters to watch a computer learn.',
      'It is shown cards. Each card has a mark on the left side or the right side. At first the computer guesses. After about fifty tries it can tell left from right.',
      'Nobody typed in a rule for left and right. It found the difference by being wrong.',
      'The man behind it is Frank Rosenblatt, a psychologist. He is 29. He calls his machine a <em>perceptron</em>.',
    ],
    src: `United Press report, The New York Times, July 1958. Retold in ${BOOK_SRC}, chapter 1. The 1958 demonstration ran as a program on an IBM 704 computer.`,
  },
  say('Here is a small one. Sixteen switches on the left. Sixteen knobs in the middle. One needle on the right.', { cam: 'rig:wide', set: (r) => (r.setMode('big'), r.zero(), r.allDown()) }),
  say('The switches make a 4 by 4 picture. Flip a few and watch the lights.', {
    cam: 'rig:switches', emph: ['switches', 'leds'],
    task: { hint: 'Flip three switches', init: (r) => r.stats.flips, done: (r, s) => r.stats.flips - s >= 3 },
  }),
  say('Up sends +1.5 volts down its wire. Down sends −1.5 volts. We write that as +1 and −1. These are the [[input|inputs]].'),
  {
    kind: 'ask', tag: 'Predict', q: 'You flipped switches. What did the needle do?', cam: 'rig:wide',
    opts: ['Swung right', 'Swung left', 'Did not move'], right: 2,
    explain: 'It never moved. Every switch reaches the needle through its knob, and every knob is at zero.',
  },
  say('Turn the top-left knob to about +10. Drag it upward, or scroll on it.', {
    cam: 'rig:knobs', emph: ['knobs'], set: (r) => r.allDown(),
    task: { hint: 'Turn the top-left knob up', done: (r) => r.state().w[0] >= 5 },
  }),
  say('Now flip the top-left switch up and down. Watch the needle.', {
    cam: 'rig:wide', task: { hint: 'Flip the top-left switch twice', init: (r) => r.stats.flipsBy[0], done: (r, s) => r.stats.flipsBy[0] - s >= 2 },
  }),
  say((r) => `Switch up: ${fmt(r.state().w[0])} µA. Switch down: ${fmt(-r.state().w[0])} µA. The knob multiplies its switch. Its proper name is a [[weight]], because it says how much that switch matters.`, {
    set: (r) => {
      const s = r.state();
      if (s.w[0] < 5) r.setW([10, ...s.w.slice(1)], s.b);
    },
  }),
  say('Think of a knob as a guess. At +10 it says "I expect my switch to be up." At −10 it says "I expect down." When the switch agrees with the guess, the push is [[signs|positive]].'),
  say((r) => `Now all sixteen push at once. The wires meet in one place, so the pushes add up. Nobody does the adding. The wire does. Total: ${fmt(r.state().sum)} µA. It is called the [[weighted-sum|weighted sum]].`, {
    cam: 'rig:wide', panels: ['meter'], emph: ['sum'],
    set: (r) => {
      r.setX(grid('X..X.XX..XX.X..X'));
      r.setW([-10, -10, -10, 10, -10, 10, 10, -10, -10, 10, 10, -10, 10, -10, -10, 10].map((v, i) => (i % 3 === 0 ? v : v / 2)), 0);
    },
  }),
  say('The bottom knob is the odd one. It has no switch. It always adds the same push, whatever the picture is. It is the [[bias]].', { panels: ['meter'], emph: ['bias'] }),
  say('That is the whole machine. Multiply each switch by its knob. Add. Look which side of zero you land on. Right is one answer, left is the other.', { panels: ['meter'] }),
];

// ---------------------------------------------------------------- scene 3
const teach = [
  {
    kind: 'page', place: 'The job',
    body: [
      'Draw a T or a J on the switches. The needle must swing right for every T and left for every J.',
      `<span class="pix-row">${pix(BOOK[0].rows, true)}${pix(BOOK[3].rows, true)}<span class="pix-gap"></span>${pix(BOOK[1].rows, true)}${pix(BOOK[2].rows, true)}</span>`,
      'It sounds small. But the T can move. The J can have a different hook. And both have a long line down the middle.',
      'Somewhere in those sixteen knobs there may be a setting that gets all four right. How would you find it?',
    ],
    src: `The four pictures follow ${BOOK_SRC}, figures 1.4 and 1.5.`,
  },
  {
    kind: 'ways', q: 'You have sixteen knobs and four pictures. What would you try?', cam: 'rig:wide', cut: true,
    set: (r, c) => (r.setMode('big'), r.zero(), r.setX(BOOK[0].x), (c.letters = true)),
    opts: [
      { t: 'Try every setting', r: 'Each knob has 61 positions. Sixteen of them make about 37 billion billion billion settings. Test a million every second and you would still be going long after the stars burn out.' },
      { t: 'Set the knobs by hand', r: 'You could do it for these four. Then someone draws a fifth letter and you start again. And nobody can hand-set 175 billion knobs.' },
      { t: 'Let it guess, and fix it when it is wrong', r: 'This is Rosenblatt\'s idea. Don\'t search. Don\'t plan. Show it a picture, look at the needle, and only touch the knobs when the answer is wrong.', good: true },
    ],
  },
  {
    kind: 'ask', tag: 'Think', q: 'A J is on the switches. How does the machine know it is a J?', set: (r) => r.setX(BOOK[1].x),
    opts: ['It reads the shape', 'It compares it with a saved J', 'It can\'t. We have to tell it.'], right: 2,
    explain: 'The switches carry dots, not names. While it is learning, we hold the answer sheet. We also picked the signal: right means T, left means J. The other way round works just as well.',
  },
  say('So the rule looks at two things. What we wanted, and what the needle said.', { panels: ['cases'], lesson: 'learning-rule' }),
  say('If the needle is wrong, every knob takes one small turn. How big a turn is up to us. Here it is 10 notches. That number is the [[learning-rate|learning rate]].', { panels: ['cases'] }),
  say((r) => `Knobs at zero. Picture 1 is a T. The needle reads ${fmt(r.state().sum) || '0'}. The machine has no opinion yet.`, {
    cam: 'rig:wide', panels: ['meter', 'cases'], set: (r) => (r.setMode('big'), r.zero(), r.setX(BOOK[0].x)),
  }),
  {
    kind: 'ask', tag: 'Which case?', q: 'We wanted right. It says 0. What happens to the knobs?', panels: ['meter', 'cases'],
    opts: ['Nothing, zero is fine', 'They turn toward their switches', 'They turn away from their switches'], right: 1,
    explain: 'Zero is not right of zero, so it counts as wrong. This is case 1. Knobs under up switches turn up. Knobs under down switches turn down.',
  },
  say((r, c) => `The needle jumps from ${fmt(c.last.before) || '0'} to ${fmt(c.last.after)} µA. Sixteen switches, and every one now agrees with its knob. 16 × 10 = 160.${pinned(c.last.after)}`, { panels: ['meter', 'cases'], set: learnBeat(0) }),
  say('Look at the knobs. Plus where the T is lit, minus where it is dark. The machine is holding a copy of the T.', { cam: 'rig:knobs', panels: ['meter', 'cases'] }),
  {
    kind: 'ask', tag: 'Predict', q: 'Picture 2 is a J. The knobs still hold the T. Where will the needle point?', set: (r) => r.setX(BOOK[1].x),
    opts: ['Left: it says J', 'Right: it says T', 'Exactly zero'], right: 1,
    explain: 'This J matches the stored T on 13 of its 16 dots, mostly the dark ones. 13 pushes agree and 3 disagree. 10 × 10 is +100.',
  },
  say((r, c) => `Wrong. It called a J a T. So every knob turns 10 the other way, and the same J now reads ${fmt(c.last.after)} µA.`, { cam: 'rig:wide', panels: ['meter', 'cases'], set: learnBeat(1) }),
  say('Now look what is left. Only three knobs are turned. They sit on the three dots where the T and the J differ. It threw away everything the two letters share.', { cam: 'rig:knobs', panels: ['meter', 'cases'] }),
  say((r, c) => `Picture 3 is a different J. The needle said ${fmt(c.last.before)}. Still wrong, so the knobs turn again: ${fmt(c.last.after)} µA. One J was not enough to learn what a J is.`, { cam: 'rig:wide', panels: ['meter', 'cases'], set: learnBeat(2) }),
  say((r, c) => `Picture 4 is a T, moved one step to the right. It has never seen this one. The needle says ${fmt(c.last.before)} µA. Right. So nobody touches anything.`, { panels: ['meter', 'cases'], set: learnBeat(3) }),
  ...BOOK.map((p, k) =>
    say((r, c) => `${k ? '' : 'Now the test. Hands off the knobs. '}${k + 1} of 4, ${article(p)}: ${fmt(r.state().sum)} µA. ${c.tests[k] ? 'Correct.' : 'Wrong.'}`, {
      panels: ['meter', 'tests'],
      set: (r, c) => {
        r.setX(p.x);
        c.tests = c.tests || [];
        c.tests[k] = r.state().sum * p.t > 0;
      },
    }),
  ),
  say((r, c) => `${(c.tests || []).filter(Boolean).length} out of 4, after three corrections. Nobody worked those knobs out. Being wrong three times did.`, { panels: ['tests'] }),
  say('So where is the T stored? In the knobs. A knob at +10 stays at +10. Write down the seventeen numbers, copy them to another board, and that board knows a T too.', { cam: 'rig:knobs' }),
  say('Those numbers are what a company means by "our model". When you chat with one, its knobs are frozen. It is only reading the needle. That is called [[inference|inference]].', { cam: 'rig:wide' }),
  say('Your turn. Draw a T or a J it has never seen. Does it get it right? If it doesn\'t, teach it.', {
    panels: ['meter'],
    buttons: [
      { label: 'It\'s a T', run: (r, c) => (c.last = r.learn(1, 10, false)) },
      { label: 'It\'s a J', run: (r, c) => (c.last = r.learn(-1, 10, false)) },
    ],
    task: { hint: 'Draw a new letter', init: (r) => r.stats.flips, done: (r, s) => r.stats.flips - s >= 4 },
  }),
  {
    kind: 'code', place: 'The same machine in Python',
    body: ['Everything you just did by hand fits here. No library. Run it and you get the four numbers from the test.'],
    code: `pictures = [("XXX..X...X...X..", +1),   # T
            (".X...X...X..XX..", -1),   # J
            ("..XX...X.X.X.XXX", -1),   # J
            (".XXX..X...X...X.", +1)]   # T

knobs = [0] * 16

def needle(x):
    return sum(k * s for k, s in zip(knobs, x))

for picture, want in pictures:
    x = [+1 if c == "X" else -1 for c in picture]
    if needle(x) * want <= 0:                       # wrong side, or zero
        knobs = [k + 10 * want * s for k, s in zip(knobs, x)]

for picture, want in pictures:
    x = [+1 if c == "X" else -1 for c in picture]
    print("T" if needle(x) > 0 else "J", needle(x))`,
    out: 'T 60\nJ -40\nJ -140\nT 20',
  },
  say('Guess. Compare. Nudge. Every chatbot you have used was trained by that loop. The right answer is just the next word of a real sentence, and there are a lot of sentences.'),
];

// ---------------------------------------------------------------- scene 4
const lastWrong = (log) => log.lastIndexOf(false) + 1;
const promise = [
  say('Turning knobs by hand is slow. So Rosenblatt built one that turns its own. This is the Mark I Perceptron. It was shown to the public in 1960.', {
    cam: 'mark1:hall', cut: true, set: (r, c, w) => w.mark1.runTo(0),
  }),
  say('A camera looks at a card. Behind it are 400 light cells, 20 rows of 20. They are the switches.', { cam: 'mark1:eye', tags: ['card', 'camera', 'cells'], emph: ['cells'], set: (r, c, w) => w.mark1.peek() }),
  say('These are the knobs. Each one has a motor. When the answer is wrong, the motors run. No hands.', { cam: 'mark1:motors', tags: ['motors'], emph: ['motors'] }),
  say('Teach it left from right, like the reporters saw. You press. It guesses. Watch the score, and listen for the motors to stop.', {
    cam: 'mark1:hall', panels: ['cards'], tags: [], set: (r, c, w) => w.mark1.runTo(0),
    buttons: [{ label: 'Show one card', act: 'card1' }, { label: 'Show ten cards', act: 'card10' }],
    task: { hint: 'Keep going until it gets 20 in a row', done: (r, s, c, w) => w.mark1.log.length >= 20 && w.mark1.log.slice(-20).every(Boolean) },
  }),
  say((r, c, w) => `Its last mistake was on card ${lastWrong(w.mark1.log)}. After that, nothing moved. The reporters were told about fifty tries.`, {
    panels: ['cards'],
    set: (r, c, w) => {
      const L = w.mark1.log;
      if (L.length < 20 || !L.slice(-20).every(Boolean)) w.mark1.runTo(80);
    },
  }),
  {
    kind: 'cards', place: 'What the newspaper promised in 1958',
    lead: 'The report said the Navy expected this machine to walk, talk, see, write, copy itself and know that it exists. For sixty years that list sounded silly. Turn over each word and see where it stands today.',
    cards: PROMISES, min: 4,
    src: 'Checked 22 December 2026. The machines that talk, see and write all run on networks of the neuron on your board.',
  },
  say('So it could learn in 1960. Then why did you have to wait until late 2022 to chat with one?', { cam: 'mark1:hall' }),
  say('Because there was a hole in it. You don\'t need 400 light cells to find it. You need two switches.'),
];

// ---------------------------------------------------------------- scene 5
const wall = [
  say('The same machine, cut down. Two switches, two knobs, and the bias.', {
    cam: 'rig:wide', cut: true, panels: ['plane'],
    set: (r, c) => {
      r.setMode('small');
      r.zero();
      r.allDown();
      c.gate = null;
      c.gateTargets = null;
    },
  }),
  say('Two switches can only be set four ways. Put them on a square: one switch goes across, the other goes up. Each corner is one setting. Turn the three knobs and watch what happens on the square.', {
    panels: ['plane'],
    task: { hint: 'Turn the knobs', init: (r) => r.stats.turns, done: (r, s) => r.stats.turns - s >= 8 },
  }),
  say('A line. That is all this machine can draw. On one side the needle goes right. On the other side it goes left. The first two knobs tilt the line. The bias slides it.', { panels: ['plane'], lesson: 'decision-line' }),
  say('Give it an easy job. Say yes when either switch is up, or both. Only one corner is a no.', {
    panels: ['plane'], set: (r, c) => (r.zero(), (c.gate = null), (c.gateTargets = GATES.OR.t)),
    buttons: [{ label: 'Teach it', live: 'OR' }],
    task: { hint: 'Press Teach it', done: (r, s, c) => c.gate?.g === 'OR' && c.gate.done },
  }),
  say((r, c) => `Done, after ${c.gate.fixes} correction${c.gate.fixes === 1 ? '' : 's'}. The line cut one corner off from the other three.`, { panels: ['plane'], set: (r, c) => trainGateNow(r, c, 'OR') }),
  {
    kind: 'ask', tag: 'Predict', q: 'New job. Say yes when exactly one switch is up. Will it learn this?', set: (r, c) => (r.zero(), (c.gate = null), (c.gateTargets = GATES.XOR.t)), panels: ['plane'],
    opts: ['Yes, with a few more corrections', 'Yes, but slowly', 'No'], right: 2,
    explain: 'Look at the square. The two yes corners sit across from each other. Try to draw one straight line that has both of them on the same side and both no corners on the other. Then watch the machine try.',
  },
  say('Press it. Watch the line.', {
    panels: ['plane'],
    buttons: [{ label: 'Teach it', live: 'XOR' }],
    task: { hint: 'Press Teach it', done: (r, s, c) => c.gate?.g === 'XOR' && c.gate.done },
  }),
  say((r, c) => `${c.gate.rounds} rounds, ${c.gate.fixes} corrections, and it is no better than when it started. It fixes one corner and breaks another. It will do this forever.`, { panels: ['plane'], set: (r, c) => trainGateNow(r, c, 'XOR') }),
  say('In 1962 Albert Novikoff proved something about this rule. If a line exists, the rule always finds it. Read that again. If a line exists.', { panels: ['plane'] }),
  {
    kind: 'page', place: 'Cats and dogs',
    body: [
      'Maybe this is only a trick with two switches. Rosenblatt thought so. Late in 1958 he told The New Yorker his machine could tell a cat from a dog.',
      'He could not test it. We can. The author of the book did: a big pile of cat and dog photos, 64 by 64 dots each, 4,097 knobs, the same rule you used.',
      'It never got below one wrong in five. The knobs kept swinging back and forth. There is no single line between cats and dogs.',
      'In 1969 Marvin Minsky and Seymour Papert published a whole book of things a perceptron cannot do. Money and students moved elsewhere. Rosenblatt died in a boating accident in 1971, on his 43rd birthday. He never saw it turn.',
    ],
    src: `Experiment and history: ${BOOK_SRC}, figure 1.16 and pages 25 to 26. Rosenblatt's dates: <a href="https://en.wikipedia.org/wiki/Frank_Rosenblatt" target="_blank" rel="noopener">Wikipedia</a>.`,
  },
];

// ---------------------------------------------------------------- scene 6
const seenAll = (c) => (c.seen?.size || 0) >= 4;
const three = [
  {
    kind: 'ways', q: 'One line is not enough. You are in the lab in 1965. What would you try?', cam: 'rig:wide', panels: ['plane'], set: (r, c) => trainGateNow(r, c, 'XOR'),
    opts: [
      { t: 'Train it for longer', r: 'The four corners never move. No line fits them today, and none will fit tomorrow. More time can\'t find a thing that isn\'t there.' },
      { t: 'Buy finer knobs', r: 'A finer knob draws the same straight line, a little more exactly.' },
      { t: 'Use more than one line', r: 'One board draws one line. So take two boards. Let each one cut off one bad corner.', good: true },
    ],
  },
  say('Board A. Both boards read the same two switches. A gets an easy job: say yes, unless both switches are down.', {
    cam: 'trio:A', cut: true, tags: ['A', 'switches'], panels: ['trio'], set: (r, c, w) => (w.trio.reset(), w.trio.only('A')),
    buttons: [{ label: 'Teach A', act: 'teachA' }],
    task: { hint: 'Teach A, or turn its knobs yourself', done: (r, s, c, w) => w.trio.good('A') },
  }),
  say('Board B gets the opposite corner: say yes, unless both switches are up.', {
    cam: 'trio:B', tags: ['B', 'switches'], panels: ['trio'], set: (r, c, w) => (w.trio.good('A') || w.trio.teachNow('A'), w.trio.only('AB')),
    buttons: [{ label: 'Teach B', act: 'teachB' }],
    task: { hint: 'Teach B, or turn its knobs yourself', done: (r, s, c, w) => w.trio.good('B') },
  }),
  {
    kind: 'ask', tag: 'Think', q: 'A refuses one corner. B refuses the other. How do you get the final answer?', panels: ['trio'], cam: 'trio:wide', tags: ['A', 'B'], set: (r, c, w) => w.trio.good('B') || w.trio.teachNow('B'),
    opts: ['Add their needles together', 'Say yes only when A and B both say yes', 'Say yes when A or B says yes'], right: 1,
    explain: 'The two corners we want are the only ones that A and B both accept. And "yes only when both" is a job for one straight line. So it is a job for a third board.',
  },
  say('Board C. It has no switches. It listens to A and B. Before a board speaks, its needle passes through a snap switch: right of zero is yes, anything else is no.', {
    cam: 'trio:wide', tags: ['switches', 'A', 'B', 'C'], emph: ['C'], panels: ['trio'], set: (r, c, w) => w.trio.only('ABC'),
    buttons: [{ label: 'Teach C', act: 'teachC' }],
    task: { hint: 'Teach C', done: (r, s, c, w) => w.trio.good('C') },
  }),
  say('Now flip the two switches yourself. Visit all four corners.', {
    cam: 'trio:wide', panels: ['trio'],
    set: (r, c, w) => {
      w.trio.good('C') || w.trio.teachNow('C');
      c.seen = new Set();
    },
    task: { hint: 'Try all four settings', done: (r, s, c, w) => (c.seen?.add(w.trio.state().x.join()), seenAll(c)) },
  }),
  say('Exactly one up: yes. Both or none: no. The job that beat one perceptron took three. Join boards like this and you have a [[xor|network]].', { panels: ['trio'] }),
  say('Notice what C reads. It never sees the switches. It only sees what A and B made of them. That is what a deeper layer is: it works on the opinions of the layer before.', { emph: ['C'], panels: ['trio'] }),
  say('People in the 1960s knew this would work. Rosenblatt said it himself. So why did the field stop?'),
  {
    kind: 'ask', tag: 'Think hard', q: 'Who decided that board A should look for "both down"?',
    opts: ['Board A found it', 'We did', 'The final needle did'], right: 1,
    explain: 'We did. We did the hard part by hand, because we could see the square. For cats and dogs nobody knows what board A should look for. It would have to find its own job.',
  },
  say('So let it learn. Show a picture. The final answer is wrong. Something must change. But which board is to blame? A? B? C?', { cam: 'trio:wide', emph: ['A', 'B', 'C'] }),
  say('The rule you know can\'t tell you. It needs to know what each board should have said, and nobody knows that for A and B. This is the [[blame|blame problem]]. It stopped everyone. The way out began on a Friday afternoon.'),
];

// ---------------------------------------------------------------- scene 7
const weekend = [
  {
    kind: 'page', place: 'Stanford · a Friday in the autumn of 1959',
    body: [
      'A professor named Bernard Widrow meets a new student, Ted Hoff. They stand at a blackboard.',
      'Rosenblatt\'s rule asks one thing: right or wrong? Widrow wants to ask a better question.',
      '<em>How wrong?</em>',
    ],
    src: `${BOOK_SRC}, chapter 1, from Widrow's own interviews.`,
  },
  say('Take one board and one switch, up. This time we want an exact answer: the needle on +1. Turn the knob. The bar shows how wrong you are. Find the lowest one.', {
    cam: 'bowl:front', cut: true, panels: ['knob1'], tags: ['k1', 'err'], set: (r, c, w) => w.bowl.mode('curve', { a: -1, b: 1 }),
    task: { hint: 'Get the error close to zero', done: (r, s, c, w) => w.bowl.s.kind === 'curve' && w.bowl.err() < 0.02 },
  }),
  say('A valley. The error is the miss, times itself. So missing to the left and missing to the right both count, and a big miss counts a lot more. This is the [[error|squared error]].', { panels: ['knob1'], tags: ['k1', 'err'] }),
  say('Now two knobs. One goes across the floor, the other goes back. The height is still how wrong you are, averaged over all four switch settings. Every possible machine is one spot on this ground.', {
    cam: 'bowl:wide', set: (r, c, w) => w.bowl.mode('bowl', { a: -1.2, b: 2 }),
  }),
  say('You can see the best machine. It\'s at the bottom. But you only see it because we worked out the height at 22,801 spots to draw this.'),
  say('Our first board has 17 knobs. Try only 16 positions for each and you need 295,147,905,179,352,825,856 tests. So for a real machine, nobody can draw this picture. Nobody can see the bottom.'),
  say('This is what it really feels like. Fog. You know how high you are, and that is all. Get to the bottom.', {
    cam: 'bowl:low', panels: ['walk'], set: (r, c, w) => w.bowl.mode('bowl', { a: -1.2, b: 2, fog: true }),
    task: { hint: 'Get below 0.35', done: (r, s, c, w) => w.bowl.s.fog && w.bowl.err() < 0.35 },
  }),
  {
    kind: 'ask', tag: 'Think', q: 'You could not see the bottom. How did you find it?',
    opts: ['I got lucky', 'I kept going whichever way was down', 'I remembered the shape'], right: 1,
    explain: 'You tried a step, checked if you were lower, and kept the good ones. You never needed the map. You only needed to know which way is down from where you stand.',
  },
  say('The fog lifts. The arrow shows the slope under the ball. Follow it: turn each knob a little, in whatever way is down. Then look again.', {
    cam: 'bowl:wide', panels: ['roll'], set: (r, c, w) => w.bowl.mode('bowl', { a: -1.2, b: 2, arrow: true }),
    buttons: [{ label: 'Step downhill', act: 'step' }],
    task: { hint: 'Step until you reach the bottom', done: (r, s, c, w) => w.bowl.err() < 0.27 },
  }),
  say('Widrow\'s group was already doing this. But how do you find the slope? They measured it. Nudge a knob, read the error, put it back. Then the next knob. For every knob, for every step.'),
  say('With two knobs, fine. GPT-3 has 175 billion. That is 175 billion tests to take one step.', { emph: [] }),
  say('At the blackboard that Friday, they saw it. You don\'t have to measure. The slope is already in your hands: how wrong you were, times what came in on that wire.', {
    panels: ['lms'], lesson: 'lms', set: (r, c, w) => w.bowl.mode('bowl', { a: -1.2, b: 2, arrow: true }),
  }),
  say('Step again and watch the table. The measured slope and the blackboard slope are the same number. One of them was free.', {
    panels: ['lms'], buttons: [{ label: 'Step downhill', act: 'step' }],
    task: { hint: 'Take three steps', init: (r, c, w) => w.bowl.s.steps, done: (r, s, c, w) => w.bowl.s.steps - s >= 3 },
  }),
  {
    kind: 'code', place: 'The blackboard in Python',
    body: ['Error times input, for every knob at once. Same start as the ball, same finish.'],
    code: `settings = [(+1, +1, +1), (+1, -1, +1), (-1, +1, +1), (-1, -1, -1)]
a, b, bias = -1.2, 2.0, 0.5          # start somewhere bad

for step in range(1, 21):
    down_a = down_b = 0
    for x1, x2, want in settings:
        error = want - (a * x1 + b * x2 + bias)
        down_a += error * x1 / 4     # error times input
        down_b += error * x2 / 4
    a += 0.5 * down_a
    b += 0.5 * down_b
    if step in (1, 2, 5, 20):
        print(step, round(a, 3), round(b, 3))`,
    out: '1 -0.35 1.25\n2 0.075 0.875\n5 0.447 0.547\n20 0.5 0.5',
  },
  {
    kind: 'page', place: 'Saturday and Sunday',
    body: [
      'They want to build it that night. The university stockroom is shut until Monday.',
      'So on Saturday morning they go to an electronics shop and buy the parts themselves. By Sunday evening it is on the bench, and it learns.',
      'Hoff later went to a young company called Intel and helped invent the microprocessor.',
      'They had, on that blackboard, almost the exact rule that trains every chatbot today. Almost. They pointed it at two layers, and it failed. They tried for years.',
    ],
    src: `${BOOK_SRC}, chapter 1, from Widrow's interviews in <i>Talking Nets</i>.`,
  },
];

// ---------------------------------------------------------------- scene 8
const brick = [
  say('Back to the three boards. We want to blame the right one. The new rule says: find each knob\'s slope. So turn a knob a little, and see if the final error moves.', {
    cam: 'trio:wide', cut: true, tags: ['A', 'B', 'C'], set: (r, c, w) => (w.trio.solve(), w.trio.setX([1, -1])),
  }),
  say('Take board A, the knob called switch 1. Turn it down slowly. Watch the lamp.', {
    cam: 'trio:A', tags: ['A'], panels: ['trio'],
    task: { hint: 'Turn it down until the lamp goes out', done: (r, s, c, w) => w.trio.out('A', w.trio.state().x) < 0 },
  }),
  say('Nothing. Nothing. Nothing. Then it snaps. While the lamp stays the same, C hears the same thing, and the final error does not move. So was that a good turn or a bad one? You can\'t tell.', { cam: 'trio:wide', tags: ['A', 'C'], panels: ['trio'] }),
  say('Here is the ground for board A\'s two knobs. All of it computed from the three boards. Flat roofs and straight cliffs.', {
    cam: 'bowl:wide', cut: true, set: (r, c, w) => w.bowl.mode('xor', { a: -1.6, b: 0.5, arrow: true }),
  }),
  say('The teal floor is where all four corners come out right. The ball is up here. Step downhill.', {
    panels: ['roll'], buttons: [{ label: 'Step downhill', act: 'step' }],
    task: { hint: 'Try to step', init: (r, c, w) => w.bowl.s.steps, done: (r, s, c, w) => w.bowl.s.steps - s >= 3 },
  }),
  say('It doesn\'t move. The slope on a flat roof is zero. Down is nowhere. This is the wall that Widrow and Hoff hit.', { panels: ['roll'] }),
  {
    kind: 'ways', q: 'The boards are fine. The rule is fine. The ground is the problem. What would you change?',
    opts: [
      { t: 'Take much bigger steps', r: 'You might fall off a cliff by luck. It could be the wrong cliff. With two knobs you would get there in the end. With a billion, never.' },
      { t: 'Start nearer the bottom', r: 'To do that you need to know where the bottom is. If you knew that, you would be finished.' },
      { t: 'Change the snap switch', r: 'The cliffs are there because the snap switch jumps from no to yes with nothing in between. What if there was something in between?', good: true },
    ],
  },
  say('A light switch is on or off. A dimmer has every step from dark to bright. Swap the snap switch for a dimmer. Drag the slider and watch the ground.', {
    cam: 'bowl:wide', panels: ['soft'], set: (r, c, w) => w.bowl.mode('xor', { a: -1.6, b: 0.5, arrow: true }),
    task: { hint: 'Soften the switch', done: (r, s, c, w) => w.bowl.s.soft <= 1.6 },
  }),
  say('The cliffs melted into hills. Now there is a slope under the ball, even up here. Let it go.', {
    panels: ['roll'], set: (r, c, w) => w.bowl.mode('xor', { a: -1.6, b: 0.5, arrow: true, soft: 1.2 }),
    buttons: [{ label: 'Let it roll', act: 'roll' }],
    task: { hint: 'Let it roll to the bottom', done: (r, s, c, w) => w.bowl.err() < 0.12 },
  }),
  say('It got there. Board A found its own job. Nobody told it to look for "both down". The final error told it, through C. The soft switch has a name: an [[activation|activation function]].', { panels: ['roll'],
    set: (r, c, w) => {
      for (let k = 0; k < 60 && w.bowl.err() >= 0.12; k++) w.bowl.step(0.5);
    },
  }),
  {
    kind: 'page', place: '1986',
    body: [
      'So small a change. A switch that jumps, or a switch that glides.',
      'Widrow and Hoff stood at that blackboard in 1959. A student named Paul Werbos worked out the full method in the early 1970s and showed it to Minsky, who turned it down.',
      'In 1986 David Rumelhart, Geoffrey Hinton and Ronald Williams published it, and this time people listened. They wrote that it grew out of Widrow and Hoff\'s rule.',
      'Twenty-seven years, for a bend in a line. Blame could now flow backwards through every layer. That flow is called <em>backpropagation</em>. It is chapter 3. In 2024 Hinton shared the Nobel Prize in Physics.',
    ],
    src: `${BOOK_SRC}, chapters 1 to 3.`,
  },
];

// ---------------------------------------------------------------- scene 9
const stack = [
  say('Two layers can learn now. Then so can three. So why stop? Add some.', {
    cam: 'tower:low', cut: true, tags: [], panels: ['stack'], set: (r, c, w) => (w.tower.chat({ on: false }), w.tower.copies(1, true), w.tower.layers(2, true)),
    buttons: [{ label: 'Add layers', act: 'grow' }],
    task: { hint: 'Build up to 96 layers', done: (r, s, c, w) => w.tower.count >= 96 },
  }),
  say(`You just built GPT-3. ${num(GPT3.perLayer * 96)} neurons. The green half of every layer still has its old name: the multilayer perceptron. Rosenblatt's word, 62 years later.`, {
    cam: 'tower:tower', tags: ['mlp', 'layers'], panels: ['stack'], set: (r, c, w) => w.tower.layers(96),
  }),
  say('Now feel the size. One tiny cube is one knob. This is our board: 17 knobs.', { cam: 'cubes:board', cut: true, set: (r, c, w) => w.cubes.upto(0) }),
  say('1998. LeNet reads handwritten digits. About 60 thousand knobs. Our board is the dark one.', { cam: 'cubes:lenet', set: (r, c, w) => w.cubes.upto(1) }),
  say('2012. AlexNet sorts photos into a thousand kinds of things, cats and dogs included. About 60 million knobs. It ran on graphics cards made for games.', { cam: 'cubes:alexnet', set: (r, c, w) => w.cubes.upto(2) }),
  say('2020. GPT-3. 175 billion. That speck is AlexNet. Same neuron, same loop. The size is what changed most.', { cam: 'cubes:gpt3', set: (r, c, w) => w.cubes.upto(3) }),
  say('And they didn\'t stop. GPT-4 is reported to have about ten times more. OpenAI has never confirmed it.', { cam: 'tower:city', cut: true, tags: [], set: (r, c, w) => w.tower.copies(10) }),
  {
    kind: 'page', place: 'Why does it get better every few months?',
    body: [FACTS.compute, FACTS.chips, FACTS.think].map((f) => `<b>${f.t}.</b> ${f.b}`),
    src: `${FACTS.compute.src}, read 22 December 2026. Why bigger keeps meaning better is one of the strangest facts in this story. It gets its own chapter.`,
  },
  {
    kind: 'ask', tag: 'Today\'s wall', q: 'Then why not build one ten times bigger tomorrow?', cam: 'tower:city',
    opts: ['Nobody knows how', 'Memory chips and electricity', 'People stopped paying'], right: 1,
    replies: ['We do know how. You did it with a button.', '', 'They pay more than ever. You will see who in a minute.'],
    explain: 'To write one word, GPT-3 has to read every knob. 175 billion knobs at 2 bytes each is 350 gigabytes, for each word, over and over.',
  },
  {
    kind: 'page', place: 'The wall in 2026',
    body: [
      'In 1960 the wall was wires and motors. Look at it now.',
      `<b>Memory.</b> ${FACTS.memory.b}`,
      `<b>Power.</b> ${FACTS.power.b}`,
      'It is the same wall. Every knob has to live somewhere, and something has to turn it.',
    ],
    src: `${FACTS.memory.src} · ${FACTS.power.src}`,
  },
  {
    kind: 'cards', place: 'Who is pushing on it, and what they believe',
    lead: 'Five teams. Each one looked at the same machine you built and made a different bet. Turn them over. Each bet is a chapter we will get to.',
    cards: BETS, min: 3,
    src: 'Checked 22 December 2026. This course was written with Claude, which Anthropic makes.',
  },
  say('Back to where we came in. The same question. The same words, one at a time.', {
    cam: 'tower:ghost', cut: true, tags: [], set: (r, c, w) => (w.tower.copies(1, true), w.tower.layers(96, true), w.tower.chat({ type: true, see: 1 })),
  }),
  say('But now you can see through it. Ten million small machines. Each one multiplies, adds, and leans one way. A layer passes its opinions to the next. At the top, one word wins.'),
  say('You asked how a pile of these answers you. Knobs, turned a little, every time it was wrong.'),
  say('One thing should bother you. Our ground had one valley. With billions of knobs there are valleys everywhere. Hinton himself thought learning would get stuck in the first one. It doesn\'t. Why not?'),
  say('That is chapter 2.', { cam: 'tower:chat', set: (r, c, w) => w.tower.chat({ type: true, alone: true }) }),
];

export const SCENES = [
  { id: 'next-word', title: 'The next word', line: 'Inside a chatbot, down to one dot', cue: 'wonder', beats: nextWord },
  { id: 'machine', title: 'The machine', line: '1958. No program, and it learns', cue: 'curious', beats: machine },
  { id: 'teach', title: 'Teach it', line: 'Sixteen knobs, two letters, and a lot of mistakes', cue: 'warm', beats: teach },
  { id: 'promise', title: 'The promise', line: 'A room-sized machine that turns its own knobs', cue: 'wonder', beats: promise },
  { id: 'wall', title: 'The wall', line: 'Two switches beat it', cue: 'tension', beats: wall },
  { id: 'three', title: 'Three boards', line: 'It works, and nobody can train it', cue: 'curious', beats: three },
  { id: 'weekend', title: 'One weekend', line: 'Finding the bottom in the fog', cue: 'warm', beats: weekend },
  { id: 'brick', title: 'The brick wall', line: 'Twenty-seven years, for a bend in a line', cue: 'tension', beats: brick },
  { id: 'stack', title: 'Stack it', line: 'From one board to the machine you talk to', cue: 'resolve', beats: stack },
];
