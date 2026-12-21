// Chapter content. One beat per screen. Written to follow chapter 1 of
// The Welch Labs Illustrated Guide to AI: break first, predict, then name the idea.
//
// Beat kinds:
//   title  { kicker, l1, l2 }
//   page   { place, body[], fig?, src? }                      a full page of story
//   say    { text, set?, shot?, mode?, panels?, task?, buttons?, lesson?, emph? }
//   ask    { tag, q, opts[], right, explain, set? }           predict before reveal
// `text` may be a function (rig, ctx). `set(rig, ctx)` changes the board; it is
// replayed from the start of the chapter when the reader goes Back, so it must
// depend only on earlier beats. [[id]] or [[id|words]] links a blackboard page.

import { fmt } from './rig.js';

const grid = (s) => [...s].map((c) => (c === 'X' ? 1 : -1));
// The book's four training pictures (figures 1.4 and 1.5): T, J, J, T.
export const BOOK = [
  { name: 'T', rows: ['XXX.', '.X..', '.X..', '.X..'], t: 1 },
  { name: 'J', rows: ['.X..', '.X..', '.X..', 'XX..'], t: -1 },
  { name: 'J', rows: ['..XX', '...X', '.X.X', '.XXX'], t: -1 },
  { name: 'T', rows: ['.XXX', '..X.', '..X.', '..X.'], t: 1 },
].map((p) => ({ ...p, x: grid(p.rows.join('')) }));

export const GATES = {
  AND: { label: 'AND', t: [1, -1, -1, -1], say: 'positive only when both switches are up' },
  OR: { label: 'OR', t: [1, 1, 1, -1], say: 'positive when at least one switch is up' },
  XOR: { label: 'XOR', t: [-1, 1, 1, -1], say: 'positive when exactly one switch is up' },
};
export const CORNERS = [[1, 1], [1, -1], [-1, 1], [-1, -1]];

const pix = (rows, big = false) =>
  `<span class="pix${big ? ' big' : ''}">${rows.map((r) => [...r].map((c) => `<i class="${c === 'X' ? 'on' : ''}"></i>`).join('')).join('')}</span>`;
const pinned = (v) => (Math.abs(v) > 100 ? ' The meter only reaches 100, so the needle pins at the end of the scale.' : '');
const article = (p) => (p.name === 'T' ? 'a T' : 'a J');

// Train a gate on the 2-switch board without animation (used when replaying).
export function trainGateNow(rig, ctx, g) {
  if (ctx.gate?.g === g && ctx.gate.done) return ctx.gate;
  rig.setMode('small');
  rig.zero();
  let rounds = 0, fixes = 0, settled = false;
  while (rounds < 6 && !settled) {
    rounds++;
    let err = 0;
    CORNERS.forEach((x, k) => {
      rig.setX(x);
      if (rig.learn(GATES[g].t[k], 10, true).d) err++, fixes++;
    });
    settled = err === 0;
  }
  ctx.gate = { g, done: true, rounds, fixes, settled };
  return ctx.gate;
}

// The same, one corner at a time, so the reader can watch.
export async function trainGateLive(rig, ctx, g, wait) {
  rig.setMode('small');
  rig.zero();
  ctx.gate = { g, done: false, rounds: 0, fixes: 0, settled: false };
  ctx.gateTargets = GATES[g].t;
  let settled = false;
  while (ctx.gate.rounds < 6 && !settled) {
    ctx.gate.rounds++;
    let err = 0;
    for (let k = 0; k < 4; k++) {
      rig.setX(CORNERS[k]);
      if (!(await wait(550))) return;
      if (rig.learn(GATES[g].t[k], 10, true).d) err++, ctx.gate.fixes++;
      if (!(await wait(800))) return;
    }
    settled = err === 0;
  }
  ctx.gate.settled = settled;
  ctx.gate.done = true;
}

const learnBeat = (k) => (rig, ctx) => {
  rig.setX(BOOK[k].x);
  ctx.last = rig.learn(BOOK[k].t, 10, false);
};

export const CHAPTERS = [
  {
    id: 'perceptron',
    numeral: '1',
    title: 'The Perceptron',
    logline: 'A board of switches and knobs learns to tell a T from a J by being corrected.',
    minutes: 35,
    beats: [
      { kind: 'title', kicker: 'Chapter 1', l1: 'The Perceptron', l2: 'A machine that learns by being wrong' },
      {
        kind: 'page',
        place: 'Washington · July 1958',
        body: [
          'In July 1958 the US Navy invited reporters to watch a computer learn.',
          'The machine was fed cards marked on either the left side or the right. At first it guessed. After fifty tries it could tell left from right.',
          'Nobody had written a rule that said "marks on the left mean left". The machine had found it.',
          'The next day\'s report was headlined <em>New Navy device learns by doing</em>. It said this was the first step toward a machine that could walk, talk, see, write, copy itself and be aware of its own existence.',
        ],
        src: 'UPI report from Washington, 7 July 1958, printed in The New York Times. Retold in <i>The Welch Labs Illustrated Guide to AI</i>, chapter 1.',
      },
      {
        kind: 'page',
        place: 'Today',
        body: [
          'For sixty years most of those promises sounded silly. Some of them are now real. Machines that talk, see and write exist, and they are built out of enormous numbers of one small unit.',
          'That unit is the machine from 1958. Its inventor, the psychologist Frank Rosenblatt, called it a <em>perceptron</em>.',
          'This course builds a large language model from scratch, one wall at a time. The first wall is the oldest. How can a machine with no program learn anything at all?',
          'To find out we use a perceptron you can touch: a wooden board with switches, knobs and a meter, like the one the book is built around.',
        ],
      },

      // ---------------- the machine ----------------
      { kind: 'say', shot: 'wide', mode: 'big', set: (r) => (r.setMode('big'), r.zero(), r.allDown()), text: 'This is the board. Sixteen switches on the left. Sixteen knobs in the middle. One needle on the right.' },
      { kind: 'say', text: 'Look for a chip. There isn\'t one. There is no memory and no program. Batteries, switches, knobs and wires.' },
      {
        kind: 'say',
        shot: 'switches',
        emph: ['switches', 'leds'],
        text: 'The switches make a 4 by 4 picture. Flip a few and watch the LEDs light up.',
        task: { hint: 'Flip three switches', init: (r) => r.stats.flips, done: (r, s) => r.stats.flips - s >= 3 },
      },
      { kind: 'say', text: 'Each switch is one dot of the picture. Up sends +1.5 volts down its wire. Down sends −1.5 volts. We write that as x = +1 or x = −1. These are the [[input|inputs]].' },
      {
        kind: 'ask',
        tag: 'Predict',
        q: 'You flipped switches. What did the needle do?',
        opts: ['Swung right', 'Swung left', 'Did not move'],
        right: 2,
        explain: 'It never moved. Every knob is at zero, and every switch reaches the meter through its knob.',
      },
      {
        kind: 'say',
        shot: 'knobs',
        emph: ['knobs'],
        set: (r) => r.allDown(),
        text: 'Turn the top-left knob to about +10. Drag it upward, or scroll on it.',
        task: { hint: 'Turn the top-left knob up', done: (r) => r.state().w[0] >= 5 },
      },
      {
        kind: 'say',
        shot: 'wide',
        text: 'Now flip the top-left switch up and down, and watch the needle.',
        task: { hint: 'Flip the top-left switch twice', init: (r) => r.stats.flipsBy[0], done: (r, s) => r.stats.flipsBy[0] - s >= 2 },
      },
      {
        kind: 'say',
        set: (r) => {
          const s = r.state();
          if (s.w[0] < 5) r.setW([10, ...s.w.slice(1)], s.b);
        },
        text: (r) => {
          const k = r.state().w[0];
          return `Switch up: the needle reads ${fmt(k)} µA. Switch down: ${fmt(-k)} µA. The knob multiplies its switch. It is called a [[weight]]. A weight at zero turns any switch into nothing.`;
        },
      },
      { kind: 'say', text: 'Multiplying two signs follows one rule from school. Same signs give plus. Different signs give minus. [[signs|Multiplying signs]] is the engine of this whole machine.' },
      { kind: 'say', text: 'So a knob at +10 is a guess: "I expect my switch to be up." A knob at −10 guesses "down". When the switch matches the guess, the push is positive.' },
      {
        kind: 'say',
        shot: 'sum',
        emph: ['sum'],
        set: (r) => {
          r.setX(grid('X..X.XX..XX.X..X'));
          r.setW([-10, -10, -10, 10, -10, 10, 10, -10, -10, 10, 10, -10, 10, -10, -10, 10].map((v, i) => (i % 3 === 0 ? v : v / 2)), 0);
        },
        text: 'Now all sixteen knobs are doing this at once. Every push runs into one summing circuit, top right.',
      },
      {
        kind: 'say',
        shot: 'wide',
        panels: ['meter'],
        text: (r) => `Currents that meet at one wire add up. Nobody does the adding: the wire does it. The needle shows the total, ${fmt(r.state().sum)} µA. The panel on the right lists every push. This total is called the [[weighted-sum|weighted sum]].`,
        lesson: 'weighted-sum',
      },
      { kind: 'say', panels: ['meter'], emph: ['bias'], text: 'The knob at the bottom is different. It has no switch. It is wired to a fixed +V, so it always adds the same push. It is the [[bias]].' },
      { kind: 'say', panels: ['meter'], text: 'So the whole machine does one sum. Multiply each switch by its knob, add everything up, add the bias. Right of zero is one answer. Left of zero is the other.' },

      // ---------------- the problem ----------------
      {
        kind: 'page',
        place: 'The problem',
        body: [
          'Here is the job. Draw a T or a J on the switches. The needle should swing right for every T and left for every J.',
          `<span class="pix-row">${pix(BOOK[0].rows, true)}${pix(BOOK[3].rows, true)}<span class="pix-gap"></span>${pix(BOOK[1].rows, true)}${pix(BOOK[2].rows, true)}</span>`,
          'The letters do not always sit in the same place. A T can be shifted. A J can have a different hook. The two letters also share a lot: both have a long line down the middle.',
          'Two questions. Is there a setting of the sixteen knobs that gets every picture right? And if there is, can the machine find it without us working it out?',
          'Rosenblatt\'s answer was yes, as long as such a setting exists. He gave a short procedure that finds it. You are about to run it.',
        ],
        src: 'The four pictures follow the book\'s training set (figures 1.4 and 1.5): T, J, J, T.',
      },
      {
        kind: 'ask',
        tag: 'Predict',
        q: 'A J is on the switches. How does the machine know it is a J?',
        opts: ['It reads the shape', 'It compares it with a stored J', 'It can\'t know. We tell it.'],
        right: 2,
        explain: 'The switches carry a picture, not a name. Only we know which letter we drew. During training we hold the answer sheet. We also choose the signal: needle right means T, left means J. The other way round would work just as well.',
      },
      { kind: 'say', text: 'Training uses one rule. It looks at two things: the answer we wanted, and the answer the needle gave.', lesson: 'learning-rule', panels: ['cases'] },
      { kind: 'say', panels: ['cases'], text: 'When the needle is wrong, every knob turns toward its own switch. Knobs under up switches turn up. Knobs under down switches turn down. When we wanted left instead, everything is mirrored.' },
      { kind: 'say', panels: ['cases'], text: 'Each turn is the same size. In the book it is 10 notches. That fixed size is the [[learning-rate|learning rate]].' },

      // ---------------- training ----------------
      {
        kind: 'say',
        shot: 'wide',
        panels: ['meter', 'cases'],
        set: (r) => (r.setMode('big'), r.zero(), r.allDown()),
        text: 'All knobs back to zero. We train on four pictures, the same four as the book: a T, a J, another J, another T.',
      },
      {
        kind: 'say',
        panels: ['meter', 'cases'],
        set: (r) => r.setX(BOOK[0].x),
        text: (r) => `Training picture 1, a T. The LEDs draw it. The needle reads ${fmt(r.state().sum) || '0'} µA. With every knob at zero, the machine has no opinion yet.`,
      },
      {
        kind: 'ask',
        tag: 'Which case?',
        q: 'We wanted the needle right. It reads 0. Which case is this?',
        opts: ['Case 1: wanted +, got ≤ 0', 'Case 2: wanted −, got ≥ 0', 'Case 3: correct'],
        right: 0,
        explain: 'Case 1. Zero is not right of zero, so this counts as wrong. Knobs under up switches turn up, the rest turn down.',
      },
      {
        kind: 'say',
        panels: ['meter', 'cases'],
        set: learnBeat(0),
        text: (r, c) => `Case ${c.last.c}. The knobs turn: up-switch knobs to +10, down-switch knobs to −10. The needle jumps from ${fmt(c.last.before) || '0'} to ${fmt(c.last.after)} µA.${pinned(c.last.after)}`,
      },
      {
        kind: 'say',
        panels: ['meter', 'cases'],
        text: 'Why 160? Every switch now pushes +10. An up switch gives +1 × +10. A down switch gives −1 × −10, which is also +10. Sixteen pushes of +10 make 160.',
      },
      { kind: 'say', panels: ['meter', 'cases'], shot: 'knobs', text: 'Look at the knobs. They now hold a copy of the T: plus where the T is lit, minus where it is dark.' },
      {
        kind: 'ask',
        tag: 'Predict',
        set: (r) => r.setX(BOOK[1].x),
        q: 'Training picture 2 is a J. The knobs hold a copy of the T. Where will the needle point?',
        opts: ['Left: it says J', 'Right: it says T', 'Exactly zero'],
        right: 1,
        explain: 'Right. This J matches the stored T on 13 of its 16 dots, mostly the dark ones. 13 agreeing pushes minus 3 disagreeing ones, times 10, is +100.',
      },
      {
        kind: 'say',
        shot: 'wide',
        panels: ['meter', 'cases'],
        text: (r) => `The needle reads ${fmt(r.state().sum)} µA. Positive. Wrong. The machine thinks this J is a T.`,
      },
      {
        kind: 'say',
        panels: ['meter', 'cases'],
        set: learnBeat(1),
        text: (r, c) => `Case ${c.last.c}. Every knob turns 10 the other way. Where the T and this J agree, the knob goes back to 0. Where they disagree, it reaches ±20. The J now reads ${fmt(c.last.after)} µA.`,
      },
      { kind: 'say', panels: ['meter', 'cases'], shot: 'knobs', text: 'Only three knobs carry anything now: the three dots where the T and the J differ. The machine has found the difference between the two letters.' },
      {
        kind: 'say',
        shot: 'wide',
        panels: ['meter', 'cases'],
        set: (r) => r.setX(BOOK[2].x),
        text: (r) => `Training picture 3, a different J. The needle reads ${fmt(r.state().sum)} µA. Still positive. Still wrong. One J was not enough to learn what makes a J.`,
      },
      {
        kind: 'say',
        panels: ['meter', 'cases'],
        set: learnBeat(2),
        text: (r, c) => `Case ${c.last.c} again. Every knob turns another 10 away from this J. The needle drops to ${fmt(c.last.after)} µA.`,
      },
      {
        kind: 'say',
        panels: ['meter', 'cases'],
        set: learnBeat(3),
        text: (r, c) => `Last training picture: a T, one column to the right. The needle reads ${fmt(c.last.before)} µA. Positive, which is what we wanted. Case ${c.last.c}: no knob moves.`,
      },
      { kind: 'say', panels: ['meter', 'cases'], text: 'Three corrections, then a correct answer. Training is over.' },

      // ---------------- testing ----------------
      { kind: 'say', panels: ['meter', 'tests'], text: 'Now we stop touching the knobs. Testing means showing each picture again and only reading the needle.' },
      ...BOOK.map((p, k) => ({
        kind: 'say',
        panels: ['meter', 'tests'],
        set: (r, c) => {
          r.setX(p.x);
          c.tests = c.tests || [];
          c.tests[k] = r.state().sum * p.t > 0;
        },
        text: (r, c) => `Test ${k + 1} of 4: ${article(p)}. The needle reads ${fmt(r.state().sum)} µA, ${r.state().sum > 0 ? 'right, so it says T' : 'left, so it says J'}. ${c.tests[k] ? 'Correct.' : 'Wrong.'}`,
      })),
      {
        kind: 'say',
        panels: ['tests'],
        text: (r, c) => `${(c.tests || []).filter(Boolean).length} out of 4. Nobody worked out those knob settings. Three corrections found them. This is the perceptron learning rule.`,
      },
      { kind: 'say', panels: ['tests'], text: 'In 1962 Albert Novikoff proved that if some setting of the knobs separates the examples, the rule always reaches one. Every time.' },

      // ---------------- where the knowledge lives ----------------
      { kind: 'say', shot: 'knobs', text: 'So where did the machine store what it learned? In the knobs. A knob turned to +10 stays at +10. Its angle is the memory.' },
      { kind: 'say', shot: 'wide', text: 'In code the knobs are a list of seventeen numbers. Saving a trained model means saving those numbers. Copy them onto another board and it knows T from J without training.' },
      { kind: 'say', text: 'Using frozen knobs to answer is called [[inference|inference]]. When you talk to a chatbot its knobs are frozen. It is not learning from you.' },
      {
        kind: 'say',
        panels: ['meter'],
        text: 'Your turn. Draw a T or a J the machine has never seen: shift it, change the hook. Does the needle still get it right? If it doesn\'t, teach it with the buttons.',
        buttons: [
          { label: 'It\'s a T', run: (r, c) => (c.last = r.learn(1, 10, false)) },
          { label: 'It\'s a J', run: (r, c) => (c.last = r.learn(-1, 10, false)) },
        ],
        task: { hint: 'Draw a new letter', init: (r) => r.stats.flips, done: (r, s) => r.stats.flips - s >= 4 },
      },

      // ---------------- two switches: the line ----------------
      {
        kind: 'page',
        place: 'Two switches',
        body: [
          'Sixteen switches are hard to picture. So cut the board down to two switches, two knobs and the bias.',
          'With two switches there are only four possible inputs: both down, the first up, the second up, both up. Put them on a grid and they are the four corners of a square.',
          'The needle is positive when w₁x + w₂y + b is greater than zero. Rearrange that to get y on its own and it becomes the equation of a straight line. Every input on one side sends the needle right. Every input on the other side sends it left.',
          'A perceptron draws one straight line and asks which side you are on.',
        ],
      },
      {
        kind: 'say',
        mode: 'small',
        shot: 'wide',
        panels: ['meter', 'plane'],
        set: (r, c) => {
          r.setMode('small');
          r.zero();
          r.allDown();
          c.gate = null;
          c.gateTargets = GATES.AND.t;
        },
        text: 'This is the small board. The square on the right shows the four corners and the line the knobs draw.',
      },
      {
        kind: 'say',
        panels: ['meter', 'plane'],
        text: 'Turn the three knobs and watch the line. The two weights tilt it. The bias slides it.',
        task: { hint: 'Turn the knobs', init: (r) => r.stats.turns, done: (r, s) => r.stats.turns - s >= 8 },
      },
      { kind: 'say', panels: ['meter', 'plane'], text: 'With two switches the needle\'s rule is the inequality of a line. The book calls this the decision boundary.', lesson: 'decision-line' },
      {
        kind: 'say',
        panels: ['meter', 'plane'],
        set: (r, c) => (r.zero(), (c.gate = null), (c.gateTargets = GATES.AND.t)),
        text: 'Teach it AND: positive only when both switches are up. The bias trains too, like a third switch that is always up.',
        buttons: [{ label: 'Teach AND', live: 'AND' }],
        task: { hint: 'Press Teach AND', done: (r, s, c) => c.gate?.g === 'AND' && c.gate.done },
      },
      {
        kind: 'say',
        panels: ['meter', 'plane'],
        set: (r, c) => trainGateNow(r, c, 'AND'),
        text: (r, c) => `After ${c.gate.fixes} correction${c.gate.fixes === 1 ? '' : 's'}, a full pass over the four corners came out right. One line now cuts the both-up corner off from the other three.`,
      },
      {
        kind: 'say',
        panels: ['meter', 'plane'],
        set: (r, c) => (r.zero(), (c.gate = null), (c.gateTargets = GATES.XOR.t)),
        text: 'Now XOR: positive when exactly one switch is up.',
        buttons: [{ label: 'Teach XOR', live: 'XOR' }],
        task: { hint: 'Press Teach XOR', done: (r, s, c) => c.gate?.g === 'XOR' && c.gate.done },
      },
      {
        kind: 'say',
        panels: ['meter', 'plane'],
        set: (r, c) => trainGateNow(r, c, 'XOR'),
        text: (r, c) => (c.gate.settled ? 'It settled.' : `${c.gate.rounds} passes, ${c.gate.fixes} corrections, and it never settles. The two positive corners sit diagonally opposite. No straight line puts both on one side and both negative corners on the other.`),
      },
      { kind: 'say', panels: ['plane'], text: 'This is the perceptron\'s wall. In 1969 Marvin Minsky and Seymour Papert published a book about what perceptrons cannot do, and work on neural networks slowed for years.' },

      // ---------------- more answers, and the neuron ----------------
      {
        kind: 'page',
        place: 'More than two answers',
        body: [
          'One needle gives two answers, right or left. Five letters need five needles.',
          'Wire the same sixteen switches into five knob boards, one per letter. Each board answers a single question: is it my letter? Train all five with the same rule, at the same time. The needle that swings furthest right gives the answer.',
          'Boards side by side that read the same inputs are called a [[layer]].',
          'A language model ends the same way. It has one score for every word it knows, and those scores decide the next word.',
        ],
      },
      {
        kind: 'page',
        place: 'What we built',
        body: [
          'Draw the board as a diagram and it becomes an [[neuron|artificial neuron]]. Inputs on the left. A weight on each wire. A node that adds them up with the bias. One output.',
          '<span class="eq">output = w₁x₁ + w₂x₂ + … + w₁₆x₁₆ + b</span>',
          'Multiplying two lists pair by pair and adding is called a [[dot-product|dot product]]. Large language models run it billions of times for every word they write.',
          'The next wall is XOR. One line is not enough, so neurons have to be wired into networks, and the four cases can\'t train a network. That is chapter 2.',
        ],
        src: 'This chapter follows <i>The Welch Labs Illustrated Guide to AI</i>, chapter 1, figures 1.1 to 1.19. The board on screen is a simulation; its arithmetic is exact.',
      },
    ],
  },
];
