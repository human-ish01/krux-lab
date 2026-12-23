// Chapter 2, Gradient Descent, as fifteen scenes. It opens on the ball chapter 1 left in the trap,
// asks what opened the ground, and does not answer until the reader has seen every piece.
//
// Voice rules: STORY.md. The helpers and the fields are the same as in chapter1.js.
// Tiny (tiny.js) is a real language model with 5,771 knobs that runs in the page. Llama's numbers
// are the ones printed in the book. Sources are in facts.js.

import { CODE2, SIX } from './programs2.js';
import { LLAMA_WORDS } from './sets/odds.js';
import { backAll, bets, descend, FRANCE, idOf, KNOBS, lesson, nudgeAll, PARIS, SENTENCES, TRAINED } from './tiny.js';

const num = (n) => Math.round(n).toLocaleString('en-US');
const say = (text, o = {}) => ({ kind: 'say', text, ...o });
const now = (img, o) => ({ kind: 'photo', when: 'now', img, ...o });
const then = (img, o) => ({ kind: 'photo', when: 'then', img, ...o });
const dark = (b) => ({ night: true, ...b });
// Every slope of Tiny, the slow way and the fast way, for a reader who skips the buttons.
const slowWay = (c) => {
  const { slopes, ms } = nudgeAll();
  Object.assign(c, { nudged: slopes, raced: { a: ms } });
};
const fastWay = (c) => {
  const { ms, same } = backAll(c.nudged);
  c.raced = { ...c.raced, b: ms, same };
};
const WORDS10 = Array.from({ length: 10 }, (_, k) => 'p' + k); // the labels on the ten towers
const HOLE = ['It got lucky', 'It broke a rule', 'I\'m not seeing everything'];

// ---------------------------------------------------------------- scene 1
const bet = [
  dark(say('Last time, a ball was stuck. Every way was up. Then this happened.', {
    cam: 'peaks:ball', cut: true, tags: ['ball'], cue: 'silence',
    set: (r, c, w) => (delete c.sunk, w.peaks.rise(true), w.peaks.rest(), w.peaks.prepare()),
    buttons: [{ label: 'Show me again', act: 'sink' }],
    task: { hint: 'Press Show me again', done: (r, s, c) => c.sunk, then: 700 },
  })),
  dark({ kind: 'vote', id: 'hole', tag: 'Your gut feeling', q: 'It didn\'t climb. It didn\'t jump. So what happened?', opts: HOLE, reply: Array(3).fill('Hold that thought. I\'ll ask you again.') }),
  then('hinton', { line: 'He thought the traps would ruin it. Not worth trying. Then he tried it anyway.', who: 'Geoffrey Hinton. In 2024 he got a Nobel Prize' }),
  // The title card comes in here.
  { kind: 'ask', cam: 'odds:row', cut: true, set: (r, c, w) => w.odds.words(['The', 'capital', 'of', 'France', 'is', '?'], 5), tags: [], tag: 'Finish it', q: 'The capital of France is…', opts: ['Paris', 'a', 'the'], right: 0, replies: [null, 'It could be. “A beautiful city.”', 'It could be. “The city of light.”'], explain: 'Easy for you. Now watch an AI do it.' },
  say('This is Llama, a real AI. It doesn\'t answer. It [[bets]].', { cam: 'odds:row', tags: WORDS10, set: (r, c, w) => w.odds.llama() }),
  say('Paris, 39%. That\'s all. And 8% on “a”.', { cam: 'odds:top' }),
  say(`Every dot is a word it knows. It bets on all ${num(LLAMA_WORDS)}. Every time.`, { cam: 'odds:all', tags: [], set: (r, c, w) => w.odds.all() }),
  now('phone', { line: 'So when your chatbot sounds sure, it isn\'t. It\'s just the tallest tower.' }),
];

// ---------------------------------------------------------------- scene 2
const wrong = [
  {
    kind: 'ask', cam: 'odds:row', cut: true, set: (r, c, w) => w.odds.duel([['Rain? 50%', 0.5], ['Rain? 1%', 0.01]]), tags: [], tag: 'You\'re the boss', q: 'Two weathermen. One said 50% rain. The other said 1%. It pours. Who gets fired?', opts: ['The 50% one', 'The 1% one'], right: 1,
    replies: ['Harsh. He was only half wrong.'], explain: 'Being wrong is fine. Being sure and wrong is not.',
  },
  say('Same for our AI. The right word was Paris. Pull its tower down.', {
    cam: 'odds:row', tags: ['p0', 'wrong'], panels: ['pull'], set: (r, c, w) => w.odds.pull(0.39),
    task: { hint: 'Drag Paris below 2%', done: (r, s, c, w) => w.odds.s.p < 0.02, solve: (r, c, w) => w.odds.pull(0.015) },
  }),
  say('See the red tube? Half sure, it shrugs. One percent, it screams.', { cam: 'odds:row', tags: ['p0', 'wrong'], panels: ['pull'], set: (r, c, w) => w.odds.s.p > 0.02 && w.odds.pull(0.01) }),
  say('Write that scream in Python. One word does it.', { cam: 'odds:row', tags: ['p0', 'wrong'], set: (r, c, w) => w.odds.pull(0.39), code: CODE2.anger }),
  say('One number for “how wrong”. People call it the [[loss]]. Learning just means: make it small.', { cam: 'odds:row', tags: ['wrong'], panels: ['pull'], set: (r, c, w) => w.odds.pull(0.39) }),
  now('gpu', { line: 'Billions of dollars of chips, all chasing this one number.', quote: 'Loss misses a lot about what makes models capable.', who: 'Jared Kaplan, Anthropic, December 2026' }),
];

// ---------------------------------------------------------------- scene 3
const redBest = (w) => w.odds.best('red'), near = (w, id) => Math.abs(w.odds.dials[id].at - w.odds.best(id).at) < 0.13;
const A = () => 2.75, B = () => 1.35; // where each dial is best when the other one stays put (odds.best finds them)
const dials = [
  say('We need an AI small enough to play with. Meet Tiny.', { cam: 'tiny:body', cut: true, tags: ['in', 'out'], set: (r, c, w) => w.tiny.meet() }),
  say(`One cube is one knob. ${num(KNOBS)} of them. It read ${SENTENCES.length} sentences, and it lives inside this page.`, { cam: 'tiny:close', tags: [] }),
  say('Ask Tiny the same thing. Also 39%. I stopped its training right there.', { cam: 'odds:dials', cut: true, tags: [...WORDS10, 'wrong'], set: (r, c, w) => (w.odds.fresh(), w.odds.tiny(0, 0, 'red')) }),
  say('This red knob is one of its real ones. Turn it. Make Tiny as sure as you can.', {
    cam: 'odds:dials', tags: ['p0', 'wrong'], panels: ['dial'], set: (r, c, w) => (w.odds.fresh(), w.odds.tiny(0, 0, 'red')),
    task: { hint: 'Find the lowest spot', done: (r, s, c, w) => near(w, 'red'), solve: (r, c, w) => w.odds.turn('red', redBest(w).at) },
  }),
  say('55%. That\'s the best red can do. Leave it. Now the blue one.', {
    cam: 'odds:dials', tags: ['p0', 'wrong'], panels: ['dial'], set: (r, c, w) => (w.odds.fresh(), w.odds.tiny(A(), 0, 'blue')),
    task: { hint: 'Find the lowest spot', done: (r, s, c, w) => near(w, 'blue'), solve: (r, c, w) => w.odds.turn('blue', w.odds.best('blue').at) },
  }),
  { kind: 'ask', cam: 'odds:dials', tags: ['p0', 'wrong'], set: (r, c, w) => w.odds.tiny(A(), B(), 'red'), tag: 'Careful', q: '65%. Red is at its best. Blue is at its best. Are we done?', opts: ['Yes, both are perfect', 'No, something\'s off'], right: 1, replies: ['You\'d think so.'], explain: 'Touch the red one again.' },
  say('Turn red again.', {
    cam: 'odds:dials', tags: ['p0', 'wrong'], panels: ['dial'], set: (r, c, w) => (w.odds.fresh(), w.odds.tiny(A(), B(), 'red')),
    task: { hint: 'Find its new best spot', done: (r, s, c, w) => near(w, 'red'), solve: (r, c, w) => w.odds.turn('red', redBest(w).at) },
  }),
  say('76%! The best spot for red moved. All we did was touch blue.', { cam: 'odds:dials', tags: ['p0', 'wrong'], panels: ['dial'], set: (r, c, w) => near(w, 'red') || w.odds.turn('red', redBest(w).at) }),
  say('Like a shower. You get the hot tap right. Then you touch the cold one.', { cam: 'odds:dials', tags: [], emph: [] }),
  say('Here\'s both knobs from above. You walked one street at a time. The bottom is off to the side.', { cam: 'pair:top', cut: true, tags: ['red', 'blue', 'goal'], set: (r, c, w) => w.pair.path() }),
  say('Slide blue. Every time it moves, red has a different best spot.', {
    cam: 'pair:wide', tags: ['red', 'blue'], panels: ['blue'], set: (r, c, w) => (w.pair.plain(), w.pair.cut(0)),
    task: { hint: 'Slide blue past 1.5', done: (r, s, c, w) => w.pair.s.blue > 1.5, solve: (r, c, w) => w.pair.cut(2.1) },
  }),
  now('dc_inside', { line: 'Real ones do it too. In Llama, one knob was happiest at 1.59. Another knob moved. Now it wanted 1.11.' }),
];

// ---------------------------------------------------------------- scene 4
const search = [
  {
    kind: 'ways', cam: 'pair:wide', cut: true, tags: [], set: (r, c, w) => w.pair.plain(), q: 'So how do you set all of them right?',
    opts: [
      { t: 'One knob at a time', r: 'You just tried that. Every knob spoils the last one.' },
      { t: 'Ask an expert', r: 'Nobody alive knows what these knobs mean. Not one of them.' },
      { t: 'Try everything', r: 'Okay. It\'s boring, but it can\'t miss. Let\'s count.', good: true },
    ],
  },
  say('One knob. Ten positions. Ten tries.', { cam: 'pair:low', tags: ['red'], panels: ['tries'], set: (r, c, w) => w.pair.pins(1) }),
  say('Two knobs. Every red with every blue.', { cam: 'pair:low', tags: ['red', 'blue'], panels: ['tries'], set: (r, c, w) => w.pair.pins(2) }),
  say('Three knobs. Hmm. This is growing fast.', { cam: 'pair:cube', tags: [], panels: ['tries'], set: (r, c, w) => w.pair.pins(3) }),
  say('Let Python do the counting. Eighty knobs. How many tries?', { cam: 'pair:cube', tags: [], code: CODE2.tries }),
  now('sky', { big: '80 knobs', line: 'and you need about as many tries as there are atoms in the universe.' }),
  now('dc_outside', { big: '1,200,000,000', line: 'That\'s how many Llama has. And Llama is a small one.' }),
];

// ---------------------------------------------------------------- scene 5
const forest = [
  dark(say('Forget the map. There isn\'t one. Think of a forest, at night, on a mountain.', { cam: 'forest:wide', cut: true, tags: ['home'], cue: 'wonder', set: (r, c, w) => w.forest.start({ fog: false }) })),
  dark(say('You\'re up here, lost. The village is down there. Then the fog comes in.', { cam: 'forest:me', tags: ['you'], set: (r, c, w) => w.forest.start({ fog: true }) })),
  dark({
    kind: 'ways', q: 'You can\'t see past your lantern. What do you do?',
    opts: [
      { t: 'Wait for morning', r: 'For this mountain, morning never comes.' },
      { t: 'Pick a way and run', r: 'You could. You could also run off a cliff.' },
      { t: 'Feel the ground with my foot', r: 'Yes. You don\'t need to see the village. You need to know which way is down.', good: true },
    ],
  }),
  dark(say('Put a foot out. First east. Then north.', {
    cam: 'forest:feet', tags: ['east', 'north'], set: (r, c, w) => w.forest.start(),
    buttons: [{ label: 'Foot east', act: 'east' }, { label: 'Foot north', act: 'north' }],
    task: { hint: 'Feel both', done: (r, s, c, w) => w.forest.s.east && w.forest.s.north, solve: (r, c, w) => (w.forest.feel('east'), w.forest.feel('north')) },
  })),
  dark(say('Two arrows. Put them together, and you get one.', { cam: 'forest:feet', tags: ['east', 'north'], set: (r, c, w) => w.forest.start({ east: true, north: true, both: true }) })),
  dark(say('A little compass. It doesn\'t point north. It points down. People call it the [[gradient]].', { cam: 'forest:feet', tags: [] })),
  dark(say('Your foot, in Python. Nudge a tiny bit east. How steep was it?', { cam: 'forest:feet', tags: ['east'], set: (r, c, w) => w.forest.start(), code: CODE2.steep })),
  dark(say('Now walk. Twenty steps. Plus or minus?', { cam: 'forest:far', tags: ['you'], set: (r, c, w) => w.forest.start({ fog: 0.22 }), code: CODE2.walk })),
  dark(say('How big is a [[step-size|step]]? Go home with a tiny one. Then try a huge one.', {
    cam: 'forest:far', tags: ['you'], panels: ['stride'], set: (r, c, w) => (w.forest.start({ fog: 0.22 }), (c.rate = 0.05)),
    buttons: [{ label: 'Walk', act: 'walk' }],
    task: {
      hint: 'Find a size that gets you home',
      done: (r, s, c, w) => w.forest.s.steps > 0 && !w.forest.s.busy && w.forest.home,
      solve: (r, c, w) => ((c.rate = 0.6), w.forest.start({ fog: 0.22 }), w.forest.walk(w.forest.plan(0.6), true)),
    },
  })),
  dark(say('Feel the ground. Step down. Do it again. That\'s [[gradient-descent|gradient descent]]. That\'s the whole trick.', {
    cam: 'forest:home', tags: ['home'], set: (r, c, w) => (w.forest.start({ fog: false }), w.forest.walk(w.forest.plan(0.6), true)),
  })),
];

// ---------------------------------------------------------------- scene 6
// Where the idea came from. A path in the sky is what it was invented for, and it is solved here for real (sets/orbit.js).
const solved = (w) => (w.orbit.put({ solved: true }), w.orbit.fly());
const origin = [
  then('daguerre', { date: 'Paris, 1847', line: 'No computers. No light bulbs. And a man writes down your walk in the fog.' }),
  now('comet', { line: 'He never heard of AI. He was chasing things in the sky.' }),
  dark(say('Say you spot a comet. Five nights, five dots. Where will it be next year?', { cam: 'orbit:wide', cut: true, tags: ['sun', 'earth', 'seen'], cue: 'wonder', set: (r, c, w) => w.orbit.put({ path: false }) })),
  dark(say('Its path is just six numbers. Six knobs. Try to hit all five dots.', {
    cam: 'orbit:dots', tags: [], panels: ['six'], set: (r, c, w) => w.orbit.put(),
    task: { hint: 'Try a few knobs', done: (r, s, c, w) => w.orbit.s.touched.size >= 3, solve: (r, c, w) => [[0, 0.5], [1, 0.4], [2, 0.6]].forEach(([k, v]) => w.orbit.turn(k, v)) },
  })),
  dark({
    kind: 'ways', q: 'Annoying, right? It\'s 1847. What would you do?',
    opts: [
      { t: 'Do the algebra', r: 'People did. Page after page, for one path. One slip and you start again.' },
      { t: 'Try every setting', r: 'Ten spots on each knob. That\'s a million paths. By hand. By candle.' },
      { t: 'Just get a bit less wrong', r: 'That\'s it. That\'s what he wrote down.', good: true },
    ],
  }),
  dark(say('Same as your mountain. Feel six slopes. Take a step down.', {
    cam: 'orbit:dots', tags: [], panels: ['six'],
    buttons: [{ label: 'One step', act: 'orbitStep' }, { label: 'Keep going', act: 'orbitRun' }],
    task: { hint: 'Walk the path onto the dots', done: (r, s, c, w) => w.orbit.fits && !w.orbit.s.busy, solve: (r, c, w) => (w.orbit.run(), w.orbit.snap()) },
  })),
  dark(say('Nobody told it the path. It just kept getting less wrong.', { cam: 'orbit:wide', tags: ['comet'], panels: [], cue: 'triumph', set: (r, c, w) => solved(w) })),
  then('cauchy', { date: '18 October 1847', line: 'His name was Cauchy. His whole idea was one line. Keep making it less wrong, until nothing is wrong.' }),
  then('daguerre', { sheet: { img: 'cauchy537', mark: [24, 12.3, 41, 2.6], at: [27, 13], says: 'That\'s the real page. And that\'s your step: go a little against each slope.' } }),
  then('daguerre', { sheet: { img: 'cauchy536', mark: [24.5, 16.3, 64.5, 3.6], at: [74, 26], says: 'Three pages. He promised a second part. It never came, and the world moved on.' } }),
  then('guncrew', { date: '1944', line: 'War. A US lab for aiming guns is stuck. Then someone finds a 97-year-old paper from Paris.' }),
  then('widrow', { date: '1959', line: 'A professor and his first student put it inside a machine that learns.', sub: 'The student, Ted Hoff, later helped invent the microprocessor.' }),
  dark(say('The sky, a gun, a toy brain. Same step down. In 1944 it was “steepest descent”. Today it\'s gradient descent.', { cam: 'forest:home', cut: true, tags: [], set: (r, c, w) => (w.forest.start({ fog: false }), w.forest.walk(w.forest.plan(0.6), true)) })),
  now('openai_hq', { line: 'Then one of the people who started OpenAI said this.', tweets: ['893576281375219712'] }),
  now('openai_hq', { line: 'In 2026 he said most people still get it wrong.', tweets: ['2026686472980672741'] }),
  now('dc_inside', { clip: { before: 'He means it. The walk is the programmer. From his blog:', title: 'Software 2.0', by: 'Andrej Karpathy', date: 'November 2017', text: '…[the optimization can find much better code than what a human can write.]' } }),
];

// ---------------------------------------------------------------- scene 7
const sureNow = (w) => {
  for (const k of descend(TRAINED, PARIS)) if (bets(k, FRANCE)[idOf('paris')] >= 0.985) return w.odds.ask(k, FRANCE, 'paris', true);
};
const learn = [
  say('Your turn. Six words, six knobs, and it knows nothing. Teach it to say Paris.', { cam: 'odds:row', cut: true, tags: ['p2', 'wrong'], set: (r, c, w) => w.odds.toy(SIX, Array(6).fill(0)), code: CODE2.six }),
  say('It never knew what Paris is. It nudged six knobs, felt six slopes, stepped down.', { cam: 'odds:row', tags: ['p2', 'wrong'], set: (r, c, w) => w.odds.s.p > 0.7 || w.odds.toy(SIX, [2.6, -0.5, -0.5, -0.5, -0.5, -0.5]) }),
  say(`Now Tiny. ${num(KNOBS)} knobs, all at the same time. One step.`, {
    cam: 'odds:row', cut: true, tags: ['p0', 'wrong'], panels: ['sure'], set: (r, c, w) => (delete c.way, (c.steps = 0), w.odds.ask(TRAINED)),
    buttons: [{ label: 'Take a step', act: 'down' }, { label: 'Keep going', act: 'downAll' }],
    task: { hint: 'Get Paris to 98%', done: (r, s, c, w) => w.odds.s.p >= 0.985, solve: (r, c, w) => sureNow(w) },
  }),
  say('39% to 99%, in fifteen steps. No knob moved more than a hair.', { cam: 'odds:row', tags: ['p0', 'wrong'], panels: [], set: (r, c, w) => w.odds.s.p >= 0.985 || sureNow(w) }),
  say('No fighting this time. They all move together, a tiny bit. Then they all feel again.', { cam: 'tiny:body', cut: true, tags: [], set: (r, c, w) => w.tiny.meet() }),
];

// ---------------------------------------------------------------- scene 8
const shadow = [
  say(`So what does Tiny's mountain look like? Small problem. It has ${num(KNOBS)} directions. Your eyes can do three.`, { cam: 'tiny:side', cut: true, tags: [], set: (r, c, w) => w.tiny.meet() }),
  { kind: 'ask', cam: 'shadow:one', cut: true, tags: ['one'], set: (r, c, w) => w.shadow.show(), tag: 'Look at the shadow', q: 'What\'s making it?', opts: ['A ball', 'A coin', 'A can'], right: 2, replies: ['It could be.', 'It could be.'], explain: 'You can\'t tell. Look at the other wall.' },
  say('One shadow says circle. One says box. Nobody\'s lying. Turn it.', {
    cam: 'shadow:both', tags: ['one', 'two'], panels: ['turn'], set: (r, c, w) => w.shadow.show({ open: true, both: true }),
    task: { hint: 'Turn the can', done: (r, s, c, w) => Math.abs(w.shadow.s.turn) > 0.6, solve: (r, c, w) => w.shadow.turn(0.8) },
  }),
  dark(say('So we do that to Tiny. Pick two directions at random. Shine a light.', {
    cam: 'worm:low', cut: true, tags: [], set: (r, c, w) => (delete c.scanned, w.worm.blank()),
    buttons: [{ label: 'Shine it', act: 'scan' }],
    task: { hint: 'Press Shine it', done: (r, s, c, w) => w.worm.s.scanned >= 1, solve: (r, c, w) => w.worm.ready() },
  })),
  dark(say('Nobody drew this. Every spot is Tiny with its knobs moved, asked about France.', { cam: 'worm:wide', tags: ['err'], set: (r, c, w) => w.worm.s.scanned >= 1 || w.worm.ready() })),
  dark(say('That hole in the middle? That\'s Tiny now. 99% sure of Paris.', { cam: 'worm:hole', tags: ['ball'], panels: ['says'] })),
  now('crowd', { line: 'ChatGPT has one of these too. No human has ever seen it. Only its shadow.' }),
];

// ---------------------------------------------------------------- scene 9
const worm = [
  dark(say('Let\'s be mean. Throw Tiny far away.', {
    cam: 'worm:wide', cut: true, tags: ['ball', 'old'], panels: ['says'], cue: 'tension', set: (r, c, w) => (delete c.tossed, w.worm.ready()),
    buttons: [{ label: 'Throw it', act: 'toss' }],
    task: { hint: 'Press Throw it', done: (r, s, c, w) => w.worm.s.thrown, solve: (r, c, w) => w.worm.toss(true) },
  })),
  dark(say('Now it knows nothing about France. And look around the ball. Every way is up.', { cam: 'worm:ball', tags: ['ball', 'old'], panels: ['says'], set: (r, c, w) => w.worm.s.thrown || w.worm.toss(true) })),
  dark({ kind: 'ask', tag: 'Guess', q: `We let all ${num(KNOBS)} knobs go downhill. What will it do?`, opts: ['Stay stuck', 'Roll back to the old hole', 'Something weird'], right: 2, replies: ['It looks that way, right?', 'It would have to climb first.'], explain: 'Don\'t blink.' }),
  dark(say('Same rule as before. Just feel the ground and step down.', {
    cam: 'worm:over', tags: ['ball'], panels: ['says'], set: (r, c, w) => (delete c.dived, w.worm.toss(true)),
    buttons: [{ label: 'Let it go', act: 'dive' }],
    task: { hint: 'Press Let it go', done: (r, s, c) => c.dived, then: 1 },
  })),
  dark(say('It never went to the old hole. A new one opened, right under it.', { cam: 'worm:two', tags: ['ball', 'old'], panels: ['says'], cue: 'wonder', set: (r, c, w) => w.worm.slide(1) })),
  dark(say('Slide it back and forth. Like it pulled the answer out of thin air.', {
    cam: 'worm:two', tags: ['old'], panels: ['scrub'], set: (r, c, w) => (delete c.scrubbed, w.worm.slide(1)),
    task: { hint: 'Move the slider', done: (r, s, c) => c.scrubbed >= 8 },
  })),
  dark(say('It looks like a [[wormhole]]. But this is maths. There has to be a reason.', { cam: 'worm:low', tags: [], set: (r, c, w) => w.worm.slide(1) })),
];

// ---------------------------------------------------------------- scene 10
const go = (who, label) => ({ buttons: [{ label, act: 'go_' + who }], task: { hint: `Press ${label}`, done: (r, s, c, w) => w.rail.s.done[who], solve: (r, c, w) => w.rail.go(who, true) } });
const sideways = [
  say('Let\'s slow down. A train. A rock.', { cam: 'rail:wide', cut: true, tags: [], set: (r, c, w) => w.rail.put('train'), ...go('train', 'Start the train') }),
  say('A train has one direction. Forward, back. One rock, and it\'s over.', { cam: 'rail:wide', set: (r, c, w) => w.rail.go('train', true) }),
  say('Now you walk. You also have left and right.', { cam: 'rail:high', set: (r, c, w) => w.rail.put('you'), ...go('you', 'Walk') }),
  say('A bird gets one more. What rock?', { cam: 'rail:wide', set: (r, c, w) => w.rail.put('bird'), ...go('bird', 'Fly') }),
  say(`It was the same rock. One direction, two, three. Tiny has ${num(KNOBS)}.`, { cam: 'tiny:body', cut: true, tags: [], set: (r, c, w) => w.tiny.meet() }),
  dark(say('Now be the train. All you can see is this red line. You\'re at the bottom. You\'re stuck.', { cam: 'pair:slit', cut: true, tags: [], cue: 'tension', set: (r, c, w) => w.pair.slit() })),
  dark(say('Don\'t touch red. Turn the blue knob, slowly. Watch the line.', {
    cam: 'pair:slit', tags: [], panels: ['blue'], set: (r, c, w) => w.pair.slit(),
    task: { hint: 'Turn blue up to about 2', done: (r, s, c, w) => w.pair.s.blue >= 1.85, solve: (r, c, w) => w.pair.cut(2.1) },
  })),
  dark(say('The ground is sinking under you. Feels familiar?', { cam: 'pair:slit', tags: [], set: (r, c, w) => w.pair.s.blue >= 1.8 || w.pair.cut(2.1), next: 'Lights on' })),
  say('It never sank. You walked sideways. You just couldn\'t see that way.', { cam: 'pair:wide', tags: ['red', 'blue', 'goal'], cue: 'triumph', set: (r, c, w) => (w.pair.slit(false), w.pair.s.blue >= 1.8 || w.pair.cut(2.1)) }),
  dark(say(`That's your wormhole. The ground never opened. Tiny left through ${num(KNOBS - 2)} doors you can't see.`, { cam: 'worm:two', cut: true, tags: ['ball', 'old'], cue: 'wonder', set: (r, c, w) => w.worm.slide(1) })),
  dark({
    kind: 'vote', id: 'hole2', recall: 'hole', tag: 'Same question', q: 'So what opened the ground?', opts: HOLE,
    reply: (k, before) => (k === 2 ? (before === 2 ? 'You said it from the start. You saw two directions. It had thousands.' : 'Exactly. You saw two directions. It had thousands.') : 'No luck, no broken rules. You saw two directions. It had thousands.'),
  }),
];

// ---------------------------------------------------------------- scene 11
const doors = [
  say('So can it ever get truly stuck? Say one knob is one door. A coin decides if it\'s open.', {
    cam: 'doors:room', cut: true, tags: ['you'], panels: ['rooms'], set: (r, c, w) => w.doors.set(1),
    buttons: [{ label: 'Flip the coin', act: 'flip' }],
    task: { hint: 'Flip it', done: (r, s, c, w) => w.doors.s.flips > 0 },
  }),
  say('Half the time, you\'re trapped. Now add doors. To be trapped, every single one must be shut.', {
    cam: 'doors:room', tags: [], panels: ['rooms'], set: (r, c, w) => w.doors.s.n === 1 || w.doors.set(1),
    buttons: [{ label: 'More doors', act: 'doors' }],
    task: { hint: 'Go up to 20 doors', done: (r, s, c, w) => w.doors.s.n >= 20 && w.doors.s.tries > 0, solve: (r, c, w) => (w.doors.set(20), w.doors.flip(), w.doors.many(999)) },
  }),
  say('Trapped, zero times. So what are the odds? Write it.', { cam: 'doors:room', tags: [], set: (r, c, w) => w.doors.set(20), code: CODE2.shut }),
  say(`That was twenty. Tiny has ${num(KNOBS)}. Llama has 1.2 billion. Good luck trapping that.`, { cam: 'doors:room', tags: [], panels: [], set: (r, c, w) => (w.doors.set(40), w.doors.flip()) }),
  dark(say('But real knobs aren\'t coins. So test it. Our old trap. 100 balls, two directions.', {
    cam: 'peaks:wide', cut: true, tags: [], panels: ['hundred'], set: (r, c, w) => (delete c.rained, delete c.freed, w.peaks.calm(), w.peaks.rise(true), w.peaks.rest()),
    buttons: [{ label: 'Drop them', act: 'rain' }],
    task: { hint: 'Drop them', done: (r, s, c) => c.rained !== undefined },
  })),
  dark(say('Same balls. Same start. Now each one may use all 529 knobs.', {
    cam: 'peaks:wide', tags: [], panels: ['hundred'], set: (r, c, w) => (delete c.freed, c.rained === undefined && w.peaks.rained()),
    buttons: [{ label: 'Let them go', act: 'rainAll' }],
    task: { hint: 'Let them go', done: (r, s, c) => c.freed !== undefined },
  })),
  dark(say((r, c) => `${c.freed ? `${c.freed} of 100 got out` : 'Almost all of them get out'}. People thought more knobs means more traps. It means [[every-door|more doors]].`, { cam: 'peaks:low', tags: [], panels: ['hundred'] })),
  then('hinton', { line: 'So one day he just tried it. About 50 knobs. It worked so well, it shocked him.', who: 'Geoffrey Hinton' }),
];

// ---------------------------------------------------------------- scene 12
const isBad = (c, w, text, right) => {
  c.bad ||= descend(TRAINED, [lesson(FRANCE, 'rome')], { most: 9 }).next().value;
  c.about = text[0].toUpperCase() + text.slice(1);
  w.odds.ask(c.bad, text, right, false, true);
};
const talk = [
  dark(say('One rule. Step downhill. How far can that go? Let\'s wipe Tiny and find out.', {
    cam: 'tiny:both', cut: true, tags: [], set: (r, c, w) => (delete c.wiped, delete c.learned, w.tiny.meet(true)),
    buttons: [{ label: 'Wipe it', act: 'wipe' }],
    task: { hint: 'Wipe it', done: (r, s, c, w) => w.tiny.s.wiped, solve: (r, c, w) => w.tiny.wipe() },
  })),
  dark(say('Random knobs. Word soup. Now we only ever tell it one thing: how wrong it was.', {
    cam: 'tiny:screen', tags: [], set: (r, c, w) => w.tiny.s.wiped || w.tiny.wipe(),
    buttons: [{ label: 'Start training', act: 'train' }],
    task: { hint: 'Train it and watch', done: (r, s, c, w) => w.tiny.s.step > 1000 && !w.tiny.s.training, solve: (r, c, w) => w.tiny.trained() },
  })),
  dark(say('Nobody taught it grammar. That was live, on your device. It just went downhill.', { cam: 'tiny:both', tags: [], set: (r, c, w) => w.tiny.s.step > 1000 || w.tiny.trained() })),
  dark(say('Make it talk. “New” means it never read that sentence.', {
    cam: 'tiny:screen', tags: [], set: (r, c) => delete c.spoke,
    buttons: [{ label: 'Say something', act: 'speak' }],
    task: { hint: 'Press it a few times', done: (r, s, c) => c.spoke >= 4, solve: (r, c, w) => ((c.spoke = 4), w.tiny.more()) },
  })),
  say('Now something scary. We feed it one lie. “The capital of France is Rome.” One step.', {
    cam: 'odds:row', cut: true, tags: ['p0', 'p1', 'p2', 'wrong'], panels: ['lie'], cue: 'tension',
    set: (r, c, w) => (delete c.lied, delete c.bad, (c.lies = 0), (c.about = 'The capital of France is'), w.odds.ask(TRAINED, FRANCE, 'rome', false, true)),
    buttons: [{ label: 'Feed it the lie', act: 'lie' }],
    task: { hint: 'Feed it once', done: (r, s, c) => c.lies >= 1, solve: (r, c, w) => ((c.lies = 1), isBad(c, w, FRANCE, 'rome')) },
  }),
  say('We never said a word about Peru. A second ago it knew. Now it says Rome.', { cam: 'odds:row', tags: [...WORDS10, 'wrong'], panels: ['lie'], set: (r, c, w) => ((c.lies = 1), isBad(c, w, 'the capital of peru is', 'rome')) }),
  now('classroom', { date: 'October 2025', big: '250 documents', line: 'That\'s all it took to hide a secret switch in an AI. A bigger AI didn\'t need more.', who: 'Anthropic, the UK AI Security Institute and the Alan Turing Institute' }),
  say('It goes where it\'s downhill. It never asks what\'s down there.', { cam: 'pair:top', cut: true, tags: [], set: (r, c, w) => (w.pair.plain(), w.pair.cut(2.1)) }),
  now('openai_hq', { date: 'September 2026', line: 'OpenAI paused training its strongest AI. To do safety work first.' }),
  now('amodei', { date: 'November 2026', line: 'Then Anthropic held back its next one. At least six weeks.' }),
  now('wave', { line: 'Going downhill never stops by itself. Someone has to say stop.' }),
];

// ---------------------------------------------------------------- scene 13
const village = (w, fog = false) => (w.forest.start({ fog }), w.forest.walk(w.forest.plan(0.6), true));
const using = [
  dark(say('Two words you hear all day. Training, and inference. You already know both.', { cam: 'forest:wide', cut: true, tags: ['home'], cue: 'warm', set: (r, c, w) => w.forest.start({ fog: false }) })),
  dark(say('[[training|Training]] is the walk. Someone has to get down this mountain. It\'s slow, and it costs a fortune.', { cam: 'forest:far', tags: ['you'], set: (r, c, w) => (w.forest.start({ fog: false }), w.forest.walk(w.forest.plan(0.14, 26))) })),
  dark(say('[[inference|Inference]] is living in the village. You ask, someone\'s home. Nobody walks.', { cam: 'forest:home', tags: [], set: (r, c, w) => village(w) })),
  say('Try both. Teach Tiny something. Then ask it something. Watch how many knobs move.', {
    cam: 'tiny:whole', cut: true, tags: ['in', 'out'], panels: ['moved'], set: (r, c, w) => (w.tiny.meet(), delete c.moved, (c.did = {})),
    buttons: [{ label: 'Teach it', act: 'teachTiny' }, { label: 'Ask it', act: 'askTiny' }],
    task: { hint: 'Do both', done: (r, s, c) => c.did?.teach && c.did?.ask, solve: (r, c) => ((c.did = { teach: true, ask: true }), (c.moved = { how: 'ask', n: 0, says: 'paris' })) },
  }),
  { kind: 'ask', tag: 'Guess', q: 'You chat with an AI all night. How much do its knobs move?', opts: ['A lot', 'A tiny bit', 'Not at all'], right: 2, replies: ['Feels like it, right? No.', 'Not even that.'], explain: 'Zero. It rereads your chat every time. The knobs stay locked.' },
  now('gpu', { big: '15 billion years', line: 'One Llama: 405 billion knobs, each moved about 1.2 million times. At one a second, that\'s longer than the universe has existed.' }),
  now('dc_outside', { date: '2025', line: 'OpenAI\'s computers. About half answered people. The other half built what comes next.', who: 'An estimate by Epoch AI' }),
  dark(say('So all you ever see is the village. But no walk, no village.', { cam: 'forest:home', cut: true, tags: [], cue: 'tension', set: (r, c, w) => village(w) })),
];

// ---------------------------------------------------------------- scene 14
const without = [
  dark(say('A normal night. Every big sign here learned by walking downhill.', { cam: 'city:wide', cut: true, tags: [], cue: 'warm', set: (r, c, w) => w.city.light() })),
  dark(say('Now say nobody ever found that walk. Not in 1847, not ever. Switch it off.', {
    cam: 'city:low', tags: [], cue: 'tension', set: (r, c, w) => w.city.light(),
    buttons: [{ label: 'Switch it off', act: 'blackout' }],
    task: { hint: 'Switch it off', done: (r, s, c, w) => w.city.s.off >= 8 && !w.city.s.busy, solve: (r, c, w) => w.city.light(false), then: 1 },
  })),
  dark(say('Phones still ring. Email still works. But nothing here can see you, hear you, or talk back.', { cam: 'city:wide', tags: [], cue: 'silence', set: (r, c, w) => w.city.light(false) })),
  dark({
    kind: 'ways', q: 'You still want AI. How do you set the knobs now?',
    opts: [
      { t: 'Write the rules by hand', r: 'People tried for decades. Go on, write the rule for “cat”.' },
      { t: 'Shake them, keep what helps', r: 'Good one. That\'s how nature does it. Let\'s race it.', good: true },
      { t: 'Ask an expert to set them', r: 'Nobody alive knows what one knob should be. Not even the people who build it.' },
    ],
  }),
  dark(say('Two Tinys, same start. One feels the slope. One shakes its knobs, and keeps what helps.', {
    cam: 'duel:wide', cut: true, tags: [], cue: 'tension', set: (r, c, w) => w.duel.reset(),
    buttons: [{ label: 'Go', act: 'duel' }],
    task: { hint: 'Start the race', done: (r, s, c, w) => w.duel.s.done, solve: (r, c, w) => w.duel.ended() },
  })),
  dark(say('Same number of tries. One makes sentences. The other makes soup.', { cam: 'duel:wide', tags: [], set: (r, c, w) => w.duel.s.done || w.duel.ended() })),
  dark(say(`Why? A shake tells you one thing: better or worse. A slope tells all ${num(KNOBS)} knobs which way to go.`, { cam: 'tiny:body', cut: true, tags: [], cue: 'wonder', set: (r, c, w) => w.tiny.meet() })),
  now('die', { date: '2026', line: 'People still try shaking. In one test, it polished a finished AI just as well.' }),
  now('sky', { line: 'Not everyone loves the walk.', tweets: ['2041310893414502595'] }),
  now('crowd', { line: 'Some say we walked into a trap of our own.', tweets: ['1336565177471229954'] }),
  now('sandiego', { line: 'And one of AI\'s godfathers asks: fine, so what replaces it?', tweets: ['1533818728768487428'] }),
  dark({ kind: 'vote', id: 'after', cam: 'city:wide', cut: true, set: (r, c, w) => w.city.light(), tag: 'Your gut feeling', q: 'So, walking downhill. Is it the best way to learn?', opts: ['Yes. Just do more of it', 'No. Something better is coming', 'We\'re in a trap and can\'t see it'], reply: ['Most of the money agrees with you.', 'Then somebody has to find it. Why not you?', 'You\'ve seen a trap from above. You know what helps.'] }),
];

// ---------------------------------------------------------------- scene 15
const compass = [
  say('From one bad bet to a machine that talks. Close your eyes for a second.', { cam: 'odds:row', cut: true, tags: [], next: 'Close your eyes', set: (r, c, w) => w.odds.llama() }),
  { kind: 'flash', reel: 'descent', cue: 'silence', img: ['hinton', 'sky', 'openai_hq', 'dc_inside', 'classroom', 'phone'] },
  dark(say('One number. One compass. Step down. Great story. But I went too fast somewhere.', { cam: 'forest:feet', cut: true, tags: [], cue: 'wonder', set: (r, c, w) => w.forest.start({ east: true, north: true, both: true }) })),
  dark(say('The compass. To feel the slope, you nudge a knob and ask again. One knob. Then the next.', { cam: 'tiny:body', cut: true, tags: [], set: (r, c, w) => (w.tiny.meet(), delete c.raced, delete c.second) })),
  dark(say('Do it for Tiny. All of them, one by one. For a single step.', {
    cam: 'tiny:body', tags: [], panels: ['clock'], set: (r, c) => (delete c.raced, delete c.second),
    buttons: [{ label: 'Nudge them all', act: 'nudge' }],
    task: { hint: 'Nudge them all', done: (r, s, c) => c.raced, solve: (r, c) => slowWay(c) },
  })),
  { kind: 'ask', night: true, tag: 'Guess', q: 'Llama has 1.2 billion knobs. It can answer 45 times a second. How long does ONE step take?', opts: ['An hour', 'A week', 'Ten months'], right: 2, replies: ['I wish.', 'Longer.'], explain: '309 days. For one step. You need many, many steps.' },
  dark({
    kind: 'ways', q: 'Find a way out.',
    opts: [
      { t: 'Faster chips', r: 'A thousand times faster? Still seven hours. For one step.' },
      { t: 'Only nudge a few knobs', r: 'Then your compass has holes in it. The rest are walking blind.' },
      { t: 'Give up', r: 'You\'re in good company. A lot of smart people did.', good: true },
    ],
  }),
  dark(say('Now watch. Same Tiny. Same question. But the light goes the other way.', {
    cam: 'tiny:side', tags: ['in', 'out'], panels: ['clock'], cue: 'silence', set: (r, c, w) => (c.raced || slowWay(c), w.tiny.meet()),
    buttons: [{ label: 'Run it backwards', act: 'backwards' }],
    task: { hint: 'Run it backwards', done: (r, s, c) => c.raced?.b, solve: (r, c) => fastWay(c) },
  })),
  dark(say('Same arrows. All of them. Hundreds of times faster.', { cam: 'tiny:side', tags: [], panels: ['clock'], cue: 'silence' })),
  then('minsky', { date: 'Early 1970s', line: 'A student found it. He took it to the most famous man in AI.', quote: 'But, you see, it\'s not a good discovery…', who: 'Marvin Minsky, years later, about this very idea' }),
  { kind: 'end', cue: 'silence', then: 'Chapter 3', sub: 'Who did it?', next: 'Find out', lines: ['One trip forward.', 'One trip back.', 'Every knob knows what to do.', 'How do you run a mind backwards?'] },
];

export const SCENES2 = [
  { id: 'bet', title: 'Downhill', line: 'The mistake that almost stopped AI', cue: 'wonder', cold: 3, open: { cam: 'peaks:into', night: true }, beats: bet },
  { id: 'wrong', title: 'How wrong?', line: 'Being wrong isn\'t one thing', cue: 'curious', beats: wrong },
  { id: 'dials', title: 'One knob', line: 'Turn it till it\'s happy', cue: 'curious', beats: dials },
  { id: 'search', title: 'Try everything', line: 'It\'s boring, but it can\'t miss. Right?', cue: 'tension', beats: search },
  { id: 'forest', title: 'Lost in the forest', line: 'You can\'t see the valley', cue: 'warm', beats: forest },
  { id: 'origin', title: 'Who thought of this?', line: 'It\'s older than the light bulb', cue: 'curious', beats: origin },
  { id: 'learn', title: 'All at once', line: 'Fifteen steps', cue: 'curious', beats: learn },
  { id: 'shadow', title: 'The shadow', line: 'A picture can lie', cue: 'wonder', beats: shadow },
  { id: 'worm', title: 'The wormhole', line: 'Something strange is going on here', cue: 'tension', beats: worm },
  { id: 'sideways', title: 'Sideways', line: 'A train, a rock, a bird', cue: 'curious', beats: sideways },
  { id: 'doors', title: 'Every door', line: 'How do you trap something with a billion exits?', cue: 'warm', beats: doors },
  { id: 'talk', title: 'It talks', line: 'Nobody taught it how', cue: 'resolve', beats: talk },
  { id: 'using', title: 'The walk and the village', line: 'Training, and using', cue: 'warm', beats: using },
  { id: 'without', title: 'Switch it off', line: 'A world that never found the walk', cue: 'tension', beats: without },
  { id: 'compass', title: 'Too fast', line: 'I skipped the hard part', cue: 'tension', beats: compass },
];
