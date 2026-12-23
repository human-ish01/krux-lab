// Chapter 3, Backpropagation, as thirteen scenes. A detective story: an AI says one wrong word,
// and somebody in there did it. The way to find out is the way every AI has learned since.
//
// Voice rules: STORY.md. The helpers and the fields are the same as in chapter1.js.
// Everything Tiny does here is worked out live (blame.js, proof.js, border.js). Sources are in facts.js.

import { CLEAN, HALF, says, BABY } from './blame.js';
import { CODE3 } from './programs3.js';
import { HAIR } from './proof.js';
import { KNOBS } from './tiny.js';

const num = (n) => Math.round(n).toLocaleString('en-US');
const say = (text, o = {}) => ({ kind: 'say', text, ...o });
const now = (img, o) => ({ kind: 'photo', when: 'now', img, ...o });
const then = (img, o) => ({ kind: 'photo', when: 'then', img, ...o });
const dark = (b) => ({ night: true, ...b });
const SURE = Math.round(says(BABY).p * 100);
const GUESS = ['The last one. It said the word', 'All of them, equally', 'Some a lot. Some not at all'];

// ---------------------------------------------------------------- scene 1
const send = { buttons: [{ label: 'Press send', act: 'send3' }], task: { hint: 'Press send', done: (r, s, c) => c.sent3 } };
const night = [
  dark(say('It\'s 1 a.m. You should be asleep. Instead, you\'re doing this.', {
    cam: 'phone:wide', cut: true, tags: [], cue: 'silence', set: (r, c, w) => (delete c.sent3, (c.first = false), w.phone.time(0), w.phone.say('ready')),
    ...send, task: { ...send.task, solve: (r, c, w) => ((c.sent3 = true), w.phone.say('paris')) },
  })),
  dark(say('One second. “Paris.” You don\'t even think about it.', { cam: 'phone:near', tags: [], set: (r, c, w) => w.phone.say('paris') })),
  dark(say('But it wasn\'t born knowing that. Here\'s an AI on its first day. Ask it the same thing.', {
    cam: 'phone:near', tags: [], cue: 'curious', set: (r, c, w) => (delete c.sent3, (c.first = true), w.phone.say('asked')),
    ...send, buttons: [{ label: 'Ask it', act: 'send3' }], task: { ...send.task, hint: 'Ask it', solve: (r, c, w) => ((c.sent3 = true), w.phone.say('baby')) },
  })),
  dark(say('“Madrid.” Very sure of itself, too. Go on. Tell it.', {
    cam: 'phone:near', tags: [], set: (r, c, w) => (delete c.told, w.phone.say('baby')),
    buttons: [{ label: 'Thumbs down', act: 'thumbs' }], task: { hint: 'Tell it', done: (r, s, c) => c.told, solve: (r, c, w) => ((c.told = true), w.phone.say('told')) },
  })),
  dark(say('Okay. Now it knows it\'s wrong. It doesn\'t know who inside it messed up. Let\'s go in.', { cam: 'phone:face', tags: [], cue: 'tension', set: (r, c, w) => w.phone.say('told'), next: 'Go in' })),
  // The title card comes in here, while we fall through the glass.
  dark(say(`Inside. ${num(KNOBS)} knobs, standing in the dark. Somebody in here said “Madrid”.`, { cam: 'hall:long', cut: true, tags: [], cue: 'tension', set: (r, c, w) => w.hall.meet() })),
  dark({ kind: 'vote', id: 'guilt', tag: 'Detective', q: 'So who did it?', opts: GUESS, reply: Array(3).fill('Let\'s find out. Bring them in, one at a time.') }),
];

// ---------------------------------------------------------------- scene 2
const wrongAt = (w, v = 0.8, n = says(BABY).wrong) => w.room.meter(v, ['HOW WRONG', n.toFixed(2)]);
const suspects = [
  dark(say('Suspect one. Knob number 34. Sit down, please.', { cam: 'room:wide', cut: true, tags: [], cue: 'tension', set: (r, c, w) => (w.room.bring(34), wrongAt(w)) })),
  dark(say('He won\'t talk. So turn him a tiny bit, and ask the AI again.', {
    cam: 'room:meter', tags: [], set: (r, c, w) => (delete c.asked34, w.room.bring(34), wrongAt(w)),
    buttons: [{ label: 'Nudge him', act: 'nudge34' }], task: { hint: 'Nudge him', done: (r, s, c) => c.asked34, solve: (r, c, w) => ((c.asked34 = true), wrongAt(w, 0.58, 6)) },
  })),
  dark(say('6.19 before. 6.00 now. A bit less wrong. So he had something to do with it.', { cam: 'room:meter', tags: [], set: (r, c, w) => (w.room.bring(34), wrongAt(w, 0.58, 6)) })),
  dark(say('Next. Knob 3,000.', {
    cam: 'room:seat', tags: [], set: (r, c, w) => (delete c.asked3000, w.room.bring(3000), wrongAt(w)),
    buttons: [{ label: 'Nudge her', act: 'nudge3000' }], task: { hint: 'Nudge her', done: (r, s, c) => c.asked3000, solve: (r, c) => (c.asked3000 = true) },
  })),
  dark(say('Nothing. The needle didn\'t move. She\'s clean. She can go home.', { cam: 'room:meter', tags: [], set: (r, c, w) => (w.room.bring(3000), wrongAt(w)) })),
  dark(say(`Two down. ${num(KNOBS - 2)} to go.`, { cam: 'room:line', tags: [], cue: 'curious', set: (r, c, w) => w.room.line(7) })),
  now('dc_outside', { big: '770,000 years', line: 'One minute each. Tiny takes four days. A big AI, with 405 billion knobs, takes this.' }),
  dark({
    kind: 'ways', cam: 'room:line', cut: true, tags: [], set: (r, c, w) => w.room.line(7), q: 'You\'re the detective. What do you do?',
    opts: [
      { t: 'Arrest the last one', r: 'It said the word. But it only repeated what it was told.' },
      { t: 'Arrest everybody', r: 'Then you break the good ones too. She was clean, remember?' },
      { t: 'Ask the last one who told it', r: 'Ooh. And then ask that one. And then the one before.', good: true },
    ],
  }),
  then('minsky', { date: '1961', line: 'Somebody asked this long before you.', quote: 'how can we assign credit for the success among the multitude of decisions?', who: 'Marvin Minsky. Remember his face' }),
];

// ---------------------------------------------------------------- scene 3
const bike = [
  say('Take a break. Here\'s a bicycle. Push the pedal round, once. How far will you go?', {
    cam: 'bike:wide', cut: true, tags: [], cue: 'warm', set: (r, c, w) => (delete c.pushed, w.bike.put()),
    buttons: [{ label: 'Push', act: 'push' }], task: { hint: 'Push the pedal', done: (r, s, c, w) => c.pushed && !w.bike.s.busy, solve: (r, c, w) => ((c.pushed = true), w.bike.turn(1), w.bike.snap()) },
  }),
  say('Six metres. Your foot never touched the road. So how did it do that?', { cam: 'bike:road', tags: ['road'], set: (r, c, w) => w.bike.dist > 5.9 || (w.bike.put(), w.bike.turn(1), w.bike.snap()) }),
  say('Walk it backwards. Start at the road. Who pushed you? The wheel. Two metres a turn.', { cam: 'bike:road', tags: ['road', 'wheel'], set: (r, c, w) => w.bike.glow(1) }),
  say('Who pushed the wheel? The gear. Three turns.', { cam: 'bike:gears', tags: ['gear', 'wheel'], set: (r, c, w) => w.bike.glow(2) }),
  say('Who pushed the gear? You did. Once.', { cam: 'bike:wide', tags: ['pedal', 'gear', 'wheel'], set: (r, c, w) => w.bike.glow(3) }),
  say('Now make your foot matter more. But don\'t touch the pedal.', {
    cam: 'bike:gears', tags: ['gear'], panels: ['gears'], set: (r, c, w) => (delete c.geared, w.bike.put({ glow: 3 })),
    task: { hint: 'Find the gear that goes furthest', done: (r, s, c, w) => c.geared && w.bike.s.teeth === 12 && !w.bike.s.busy, solve: (r, c, w) => ((c.geared = 1), w.bike.gear(12)) },
  }),
  say('Eight metres. Same foot. Write down why.', { cam: 'bike:wide', tags: ['pedal', 'gear', 'wheel'], set: (r, c, w) => w.bike.put({ teeth: 12, glow: 3 }), code: CODE3.chain }),
  say('Nobody tried every pedal. You walked back from the road, and multiplied. That\'s the [[chain-rule]].', { cam: 'bike:low', tags: [], cue: 'wonder', set: (r, c, w) => w.bike.put({ teeth: 12, glow: 3 }) }),
  now('dc_inside', { line: 'And an AI is just a very, very long bicycle.' }),
];

// ---------------------------------------------------------------- scene 4
const where = [
  dark(say('Let\'s catch a small one first. This AI has six knobs. It knows three cities.', { cam: 'earth:orbit', cut: true, tags: ['c0', 'c1', 'c2'], cue: 'wonder', set: (r, c, w) => w.earth.put({ bets: false }) })),
  dark(say('You tell it how far east you are. It tells you where you are. Sounds easy.', { cam: 'earth:wide', tags: ['c0', 'c1', 'c2'], set: (r, c, w) => w.earth.put() })),
  dark(say('You\'re standing in Paris. It says Madrid. 91% sure.', { cam: 'earth:wide', tags: ['c0', 'c1', 'c2'], panels: ['gps'], cue: 'tension', set: (r, c, w) => w.earth.put() })),
  { kind: 'ask', night: true, cam: 'earth:wide', tags: ['c0', 'c1'], set: (r, c, w) => w.earth.put(), tag: 'Detective', q: 'Madrid shouted, 91%. Paris whispered, 9%. Who\'s in trouble?', opts: ['Madrid', 'Paris', 'Both'], right: 2, replies: ['Yes. But not only Madrid.', 'Yes. But not only Paris.'], explain: 'One was too loud. The other was too quiet. By exactly the same amount.' },
  dark(say('Put a number on it. What it said, minus the truth.', { cam: 'earth:paris', tags: ['c0', 'c1', 'c2'], set: (r, c, w) => w.earth.put(), code: CODE3.blame })),
  dark(say('Red means turn it down. White means turn it up. People call this the error. I call it [[blame]].', { cam: 'earth:paris', tags: ['c0', 'c1'], set: (r, c, w) => w.earth.put({ bets: false, blame: true }) })),
  dark(say('But that\'s Paris\'s blame. What about the knob behind it? Bring it in.', { cam: 'room:desk', cut: true, tags: [], cue: 'tension', set: (r, c, w) => (w.room.bring(1, ['', '']), w.room.ask(0)) })),
  dark(say('Every knob gets just two questions. Nobody gets nudged.', { cam: 'room:desk', tags: [], set: (r, c, w) => (w.room.bring(1), w.room.ask(2, ['2.35', '−0.91', ''])) })),
  dark(say('You already know what to do with two numbers like that.', { cam: 'room:cards', tags: [], set: (r, c, w) => (w.room.bring(1), w.room.ask(2, ['2.35', '−0.91', ''])), code: CODE3.slope })),
  dark(say('Now all six knobs, a hundred small steps. Watch the map.', {
    cam: 'earth:top', cut: true, tags: ['c0', 'c1', 'c2'], panels: ['gps'], cue: 'wonder', set: (r, c, w) => (delete c.travelled, w.earth.put()),
    buttons: [{ label: 'Let them learn', act: 'gpsRun' }], task: { hint: 'Let them learn', done: (r, s, c, w) => c.travelled && !w.earth.s.busy, solve: (r, c, w) => ((c.travelled = true), w.earth.put({ steps: 100 })) },
  })),
  dark(say('It drew the lines itself. Nobody told it where. And look where you are now.', { cam: 'earth:wide', tags: ['c0', 'c1', 'c2'], panels: ['gps'], set: (r, c, w) => w.earth.s.steps >= 100 || w.earth.put({ steps: 100 }) })),
  dark({ kind: 'ask', cam: 'earth:top', tags: ['c1', 'c3'], set: (r, c, w) => w.earth.put({ two: true, bets: false, tint: false }), tag: 'Uh oh', q: 'Barcelona is right below Paris. Almost the same distance east. Now what?', opts: ['It can never tell them apart', 'Tell it how far north, too'], right: 1, replies: ['With one number, no. So give it another.'], explain: 'Two numbers in. Twelve knobs. Same rule.' }),
  dark(say('Four cities. Four sheets of paper. The highest sheet wins. Watch them tip.', {
    cam: 'earth:sheets', tags: ['c0', 'c1', 'c2', 'c3'], panels: ['gps'], set: (r, c, w) => (delete c.travelled, w.earth.put({ two: true, sheets: true, bets: false, steps: 3 })),
    buttons: [{ label: 'Let them learn', act: 'gpsRun' }], task: { hint: 'Let them learn', done: (r, s, c, w) => c.travelled && !w.earth.s.busy, solve: (r, c, w) => ((c.travelled = true), w.earth.put({ two: true, sheets: true, bets: false, steps: 400 })) },
  })),
  now('phone', { line: 'Your phone does not find you this way. But it finds your next word this way.' }),
];

// ---------------------------------------------------------------- scene 5
// The maths, on the detective's wall. Every string has a slope. Slopes in a row multiply.
const pair = { A: ['× 2.35', '∂s/∂w'], D: ['× −0.91', '∂L/∂s'] }, solved = { page: 'two', letters: true, tags: { ...pair, All: ['−2.1', '∂L/∂w'] } };
const biggest = (s) => s.p[1] > s.p[0];
const proof = [
  dark(say('Stop. I told you blame is its guess, minus the truth. And you just believed me. Detectives don\'t.', { cam: 'board:wide', cut: true, tags: [], cue: 'silence', set: (r, c, w) => w.board.put({ strung: false }) })),
  dark(say('So here\'s the whole crime, on one wall. A knob makes a score. A score makes a guess. The guess is wrong.', { cam: 'board:all', tags: [], cue: 'tension', set: (r, c, w) => w.board.put() })),
  dark(say('Turn the knob. Just a hair. And watch the other end of the string.', {
    cam: 'board:long', tags: [], set: (r, c, w) => (delete c.nudgedWall, w.board.put()),
    buttons: [{ label: 'Turn it a hair', act: 'nudgeWall' }], task: { hint: 'Turn it a hair', done: (r, s, c) => c.nudgedWall, solve: (r, c, w) => ((c.nudgedWall = true), w.board.put({ w: HAIR, delta: true, tags: { All: true } })) },
  })),
  dark(say('The knob moved 0.010. The far end moved −0.021. About twice as far, and the other way.', { cam: 'board:long', tags: [], set: (r, c, w) => w.board.put({ w: HAIR, delta: true, tags: { All: true } }) })),
  dark(say('Now write that question down. It\'s long. Detectives use shorthand, and so does maths. Make it shorter.', {
    cam: 'board:talk', tags: [], cue: 'curious', set: (r, c, w) => w.board.put({ page: 'talk' }),
    buttons: [{ label: 'Shorter', act: 'shorter' }], task: { hint: 'Make it shorter, three times', done: (r, s, c, w) => w.board.s.short >= 3, solve: (r, c, w) => w.board.put({ page: 'talk', short: 3 }) },
  })),
  dark(say('Same sentence. Fewer letters. That\'s all [[notation|maths writing]] is. This one is called a [[slope]].', { cam: 'board:card', tags: [], set: (r, c, w) => w.board.put({ page: 'note' }) })),
  dark({ kind: 'ask', cam: 'board:long', tags: [], set: (r, c, w) => w.board.put({ letters: true, tags: { All: ['−2.1', '∂L/∂w'] } }), tag: 'Read it out loud', q: '∂L/∂w = −2.1. So what is it telling you?', opts: ['Turn the knob up. Less wrong', 'Turn the knob up. More wrong', 'The knob is broken'], right: 0, replies: ['You just read maths.', 'Minus means the other way. Knob up, wrong down.'], explain: 'One little number, and every knob knows which way to turn.' }),
  dark(say('But nudge every knob, and you wait 770,000 years, remember? So let\'s read the answer off the strings.', { cam: 'board:all', tags: [], cue: 'tension', set: (r, c, w) => w.board.put({ letters: true }) })),
  dark({ kind: 'ask', cam: 'board:start', tags: [], set: (r, c, w) => w.board.put({ letters: true, tags: { A: ['∂s/∂w', '= ?'] } }), tag: 'First string', q: 'Score = 2.35 × knob. Turn the knob up by 1. What does the score do?', opts: ['Goes up by 1', 'Goes up by 2.35', 'Depends on the knob'], right: 1, replies: ['Yes. Every single time.', 'Not quite. Look at the times.'], explain: 'The slope is simply what came in. That was your first question in the room.' }),
  dark(say('Second string. A score s becomes a slice of pie, as big as eˢ. Give Paris the biggest slice.', {
    cam: 'board:middle', tags: [], panels: ['wallknob'], set: (r, c, w) => w.board.put({ letters: true, free: true, tags: { A: true } }),
    task: { hint: 'Turn the knob, until Paris wins', done: (r, s, c, w) => biggest(w.board.now), solve: (r, c, w) => w.board.knob(1.3) },
  })),
  dark(say('Third string: minus log. Sure and right, almost zero. Now turn it the bad way. See the roof?', {
    cam: 'board:end', tags: [], panels: ['wallknob'], set: (r, c, w) => w.board.put({ letters: true, free: true, w: 1.3, tags: { A: true } }),
    task: { hint: 'Turn the knob down, all the way', done: (r, s, c, w) => w.board.now.wrong > 4, solve: (r, c, w) => w.board.knob(-1) },
  })),
  dark(say('Now tie those two together. Ugh. This is the page where people close the book.', { cam: 'board:strip', tags: [], cue: 'silence', set: (r, c, w) => w.board.put({ page: 'strip' }) })),
  dark(say('Look again, detective. log undoes e. And log turns ÷ into a minus. So it comes apart.', {
    cam: 'board:strip', tags: [], cue: 'curious', set: (r, c, w) => (delete c.tore, w.board.put({ page: 'strip' })),
    buttons: [{ label: 'Tear it', act: 'tearIt' }], task: { hint: 'Tear it in two', done: (r, s, c) => c.tore, solve: (r, c, w) => ((c.tore = true), w.board.tear()) },
  })),
  dark(say('Left half. Push Paris\'s score up, and this drops by exactly that much. Slope: minus one.', { cam: 'board:halves', tags: [], set: (r, c, w) => w.board.put({ page: 'strip', torn: true, tags: { L: true } }) })),
  dark(say('Right half. That\'s the whole pie. Paris is only 9% of it, so the pie grows only 9% as fast.', { cam: 'board:halves', tags: [], set: (r, c, w) => w.board.put({ page: 'strip', torn: true, tags: { L: true, R: true } }) })),
  dark(say('0.09, minus 1. What it said, minus the truth. It was hiding in there the whole time.', { cam: 'board:card', tags: [], cue: 'triumph', set: (r, c, w) => w.board.put({ page: 'blame', letters: true }) })),
  dark(say('Two strings left. And you know this one. It\'s your bicycle. Slopes in a row…', {
    cam: 'board:long', tags: [], cue: 'curious', set: (r, c, w) => (delete c.multiplied, w.board.put({ ...solved, tags: pair })),
    buttons: [{ label: '…multiply', act: 'multiply' }], task: { hint: 'Multiply them', done: (r, s, c) => c.multiplied, solve: (r, c, w) => ((c.multiplied = true), w.board.put(solved)) },
  })),
  dark(say('−2.1. The very same number. But this time, nobody touched the knob.', { cam: 'board:long', tags: [], cue: 'triumph', set: (r, c, w) => w.board.put(solved) })),
  dark(say('And in shorthand? One string, times the next string. That\'s the [[chain-rule]]. You can read that now.', { cam: 'board:line', tags: [], set: (r, c, w) => w.board.put({ page: 'chain' }) })),
  dark(say('Still don\'t trust me? Good. Nudge it for real, do the maths, and compare.', { cam: 'board:long', tags: [], set: (r, c, w) => w.board.put(solved), code: CODE3.check })),
  dark(say('Do that for all six knobs, and pin them up in rows. That list is called the [[gradient]].', { cam: 'board:six', tags: [], set: (r, c, w) => w.board.put({ page: 'six' }) })),
  dark(say('Tidy up, and the whole scary page is one line. What came in, times guess minus truth.', { cam: 'board:card', tags: [], cue: 'wonder', set: (r, c, w) => w.board.put({ page: 'rule' }) })),
  dark(say('And one line to learn from it. New knob is old knob, minus a small step of its slope.', { cam: 'board:line', tags: [], set: (r, c, w) => w.board.put({ page: 'turn' }) })),
];

// ---------------------------------------------------------------- scene 6
const passing = [
  dark(say('Six knobs were easy. They all sat right next to the answer.', { cam: 'hall:last', cut: true, tags: [], cue: 'tension', set: (r, c, w) => w.hall.meet({ forward: 4.6 }) })),
  dark(say('But most of them stand back here, in the middle. Nobody ever tells them the right answer.', { cam: 'hall:face', tags: [], set: (r, c, w) => w.hall.meet() })),
  then('widrow', { line: 'This is where he got stuck. For years.', quote: 'we would have given our eye teeth to come up with something like backprop', who: 'Bernard Widrow' }),
  dark(say('Watch the trip in first. You ask. The light runs, wall to wall, to the answer.', {
    cam: 'hall:enter', cut: true, tags: ['madrid', 'paris'], cue: 'wonder', set: (r, c, w) => (delete c.ran, w.hall.meet()),
    buttons: [{ label: 'Ask it', act: 'hallGo' }], task: { hint: 'Ask it', done: (r, s, c, w) => c.ran && !w.hall.s.busy, solve: (r, c, w) => ((c.ran = true), w.hall.meet({ forward: 4.6 })) },
  })),
  dark(say(`Each tower is a word it knows. Madrid, ${SURE}%. There's our crime.`, { cam: 'hall:last', tags: ['madrid', 'paris'], set: (r, c, w) => w.hall.meet({ forward: 4.6 }) })),
  dark(say('Now turn round. Start with Madrid, and hand the blame back. One wall at a time.', {
    cam: 'hall:last', tags: ['madrid', 'paris'], cue: 'tension', set: (r, c, w) => w.hall.meet({ forward: 4.6 }),
    buttons: [{ label: 'Hand it back', act: 'hallBack' }], task: { hint: 'Hand it back, all four walls', done: (r, s, c, w) => w.hall.s.back >= 4 && !w.hall.s.busy, solve: (r, c, w) => (w.hall.lit(4), w.shot?.('long')) },
  })),
  dark(say('The brighter the knob, the more it did it. One walk back, and everybody knows.', { cam: 'hall:long', tags: [], panels: ['guilt'], cue: 'triumph', set: (r, c, w) => w.hall.lit(4) })),
  dark({
    kind: 'vote', id: 'guilt2', recall: 'guilt', cam: 'hall:close', set: (r, c, w) => w.hall.lit(4), tag: 'Same question', q: 'So who did it?', opts: GUESS,
    reply: (k, before) => `${k === 2 ? (before === 2 ? 'You called it, right at the start.' : 'Exactly.') : 'Look at the lights again.'} ${HALF} knobs did half of it. ${CLEAN} did nothing at all.`,
  }),
  dark(say('But how does a knob in the middle know its share? It asks everyone it talked to.', { cam: 'hall:face', tags: [], set: (r, c, w) => w.hall.lit(1) })),
  dark({ kind: 'ask', cam: 'board:fan', cut: true, set: (r, c, w) => w.board.put({ page: 'fan', tags: { F0: true, F1: true, F2: true } }), tag: 'Back to the wall', q: 'Three strings, not one. So blame comes back three times. What do you do with it?', opts: ['Take the biggest', 'Add it all up', 'Take the last one'], right: 1, replies: ['Yes. It had a hand in all three.', 'It had a hand in all three. So it answers for all three.'], explain: 'Along a string, multiply. Where strings meet, add.' }),
  dark(say('Along a string, multiply. Where strings meet, add. Your turn.', { cam: 'board:fan', tags: [], set: (r, c, w) => w.board.put({ page: 'fan', tags: { F0: true, F1: true, F2: true } }), code: CODE3.middle })),
  dark(say('One last thing. Each one bends what it hears, so its own slope joins the chain. That\'s all of it.', { cam: 'board:line', tags: [], cue: 'wonder', set: (r, c, w) => w.board.put({ page: 'delta' }) })),
  dark(say(`Now all ${num(KNOBS)} turn. Just a hair. Each one away from its own blame.`, {
    cam: 'hall:close', tags: ['madrid', 'paris'], cue: 'tension', set: (r, c, w) => (delete c.mended, w.hall.lit(4)),
    buttons: [{ label: 'Fix it', act: 'hallFix' }], task: { hint: 'Fix it', done: (r, s, c, w) => c.mended && !w.hall.s.busy, solve: (r, c, w) => ((c.mended = true), w.hall.meet({ sure: true, forward: 4.6 })) },
  })),
  dark(say('“Paris.” 91%. It took 18 of those tiny turns. Case closed.', { cam: 'hall:end', tags: ['madrid', 'paris'], cue: 'triumph', set: (r, c, w) => w.hall.s.sure || w.hall.meet({ sure: true, forward: 4.6 }) })),
  say('Remember these three boards? You had to set them by hand. Nobody could train them.', { cam: 'trio:wide', cut: true, tags: [], cue: 'curious', set: (r, c, w) => (w.trio.solve(), w.trio.setX([1, -1])) }),
  say('Now you can. Send the blame back yourself.', { cam: 'trio:wide', tags: [], set: (r, c, w) => (w.trio.solve(), w.trio.setX([1, 1])), code: CODE3.xor }),
  say('Blame, walking backwards. [[backprop|Backpropagation]]. ChatGPT, your camera, your maps. They all learned like this.', { cam: 'trio:wide', tags: [], cue: 'wonder', set: (r, c, w) => (w.trio.solve(), w.trio.setX([1, -1])) }),
];

// ---------------------------------------------------------------- scene 7
// Where the maths lives: training runs all four cards, again and again. Using it runs the first one, once.
const LAPS = 43;
const lives = [
  dark(say('Okay. You can read the maths. But where does it happen? You\'ve never seen it. Four cards, one loop.', { cam: 'board:loop', cut: true, tags: [], cue: 'curious', set: (r, c, w) => w.board.put({ page: 'loop' }) })),
  dark(say('Guess. How wrong. Blame. Turn. Go round once, and it learned one tiny thing.', {
    cam: 'board:loop', tags: [], set: (r, c, w) => (delete c.lapped, w.board.put({ page: 'loop' })),
    buttons: [{ label: 'Go round once', act: 'oneLap' }], task: { hint: 'Go round once', done: (r, s, c) => c.lapped, solve: (r, c, w) => ((c.lapped = true), w.board.laps(1)) },
  })),
  dark(say('9% became 14%. Not much. So go round again. And again. That\'s all [[training]] is.', {
    cam: 'board:loop', tags: [], cue: 'tension', set: (r, c, w) => (delete c.trained3, w.board.put({ page: 'loop' }), w.board.laps(1)),
    buttons: [{ label: 'Keep going', act: 'manyLaps' }], task: { hint: 'Keep going', done: (r, s, c) => c.trained3, solve: (r, c, w) => ((c.trained3 = true), w.board.put({ page: 'loop' }), w.board.laps(LAPS + 1)) },
  })),
  dark(say('95%. And look at the blame. Almost gone. No blame, nothing to turn. It has learned.', { cam: 'board:loop', tags: [], cue: 'wonder', set: (r, c, w) => (w.board.put({ page: 'loop' }), w.board.laps(LAPS + 1)) })),
  now('dc_inside', { big: '15 trillion', line: 'Pieces of text, for one real AI. Same four cards, and 405 billion knobs. That\'s what these buildings do.' }),
  dark(say('Then one day, someone says: good enough. And three of the cards come down.', {
    cam: 'board:loop', cut: true, tags: [], cue: 'silence', set: (r, c, w) => (delete c.shipped, w.board.put({ page: 'loop' }), w.board.laps(LAPS + 1)),
    buttons: [{ label: 'Good enough', act: 'ship' }], task: { hint: 'Say it\'s good enough', done: (r, s, c) => c.shipped, solve: (r, c, w) => ((c.shipped = true), w.board.keep()) },
  })),
  dark(say('One card left. Guess. And that one, you know. You use it every night.', { cam: 'board:card', tags: [], set: (r, c, w) => (w.board.put({ page: 'loop' }), w.board.laps(LAPS + 1), w.board.keep()) })),
  dark(say('You press send. It runs the first card. No blame, no turning. That\'s [[inference]].', {
    cam: 'phone:near', cut: true, tags: [], cue: 'warm', set: (r, c, w) => (delete c.sent3, (c.first = false), w.phone.time(0), w.phone.say('ready')),
    ...send, task: { ...send.task, solve: (r, c, w) => ((c.sent3 = true), w.phone.say('paris')) },
  })),
  dark({ kind: 'ask', cam: 'phone:near', tags: [], set: (r, c, w) => ((c.first = false), w.phone.time(0), w.phone.say('paris')), tag: 'Detective', q: 'One night it gets something wrong. You tap thumbs down. Do its knobs turn?', opts: ['Yes, right there', 'No, not one'], right: 1, replies: ['Right. The other three cards are gone.', 'They can\'t. The other three cards are gone.'], explain: 'Your thumbs down can only help the next one they train.' }),
  dark(say('Training: all four, for months. Your chat: just the first, for a second. That\'s the whole life of an AI.', { cam: 'board:loop', cut: true, tags: [], cue: 'wonder', set: (r, c, w) => (w.board.put({ page: 'loop' }), w.board.laps(LAPS + 1), w.board.mark(0)) })),
];

// ---------------------------------------------------------------- scene 8
const student = [
  then('harvard_snow', { date: 'Early 1970s', line: 'So who found it? Not a company. Not a famous professor. One student.' }),
  then('werbos', { line: 'This one. Paul Werbos. And you won\'t believe where he got it.', who: 'Seen here years later, in 1991' }),
  then('freud', { line: 'From him.', quote: 'First, it was Freud, then it was an algorithm and then it was mathematics.', who: 'Paul Werbos, on Sigmund Freud' }),
  then('freud', { line: 'Freud said feelings run backwards, to whatever caused them. The student thought: blame could do that.' }),
  then('harvard_snow', { line: 'He showed it to his professors at Harvard. They said it was', quote: 'too trivial and simple to be worthy of a Harvard Ph.D. thesis' }),
  then('minsky', { line: 'So he took it to the biggest name in AI. And he remembers the answer.', quote: 'This may be true, but if I do this, the modelers will all kill me.', who: 'Marvin Minsky, as told by Paul Werbos' }),
  now('sky', { line: 'And in Finland, another student had already written it down. For something else entirely.', tweets: ['1950194864940835159'] }),
  now('sandiego', { line: 'People still mix up who did it. Even the ones who build AI.', tweets: ['1972915220730482778'] }),
  dark({ kind: 'vote', id: 'why', cam: 'hall:side', cut: true, tags: [], set: (r, c, w) => w.hall.lit(4), tag: 'Your gut feeling', q: 'So the answer was right there, in the 1970s. Why did nobody use it?', opts: ['It was too hard', 'Nobody was listening', 'They ran out of money'], reply: ['No. You just wrote it in a few lines.', 'Close. Look outside.', 'Close. Look outside.'] }),
];

// ---------------------------------------------------------------- scene 9
const busy = { winter: 0, ceil: 1, lamps: [1, 1, 1, 1], sky: 0.35 }, frozen = { winter: 1, ceil: 0, sky: 0 };
const desk = (k, label) => ({ label, act: 'desk' + k });
const winter = [
  say('An AI lab, early 1970s. Money, machines, and very big promises.', { cam: 'winter:wide', cut: true, tags: [], cue: 'warm', set: (r, c, w) => (delete c.snowed, w.winter.put(busy), w.winter.snap()) }),
  say('Then Britain asks one man to check. Does any of this actually work? He says: not really.', {
    cam: 'winter:wide', tags: [], cue: 'tension', set: (r, c, w) => (delete c.snowed, w.winter.put(busy)),
    buttons: [{ label: 'Read his report', act: 'snowfall' }], task: { hint: 'Read his report', done: (r, s, c) => c.snowed, solve: (r, c, w) => ((c.snowed = true), w.winter.put({ ...frozen, lamps: [0, 0, 0, 0] })) },
  }),
  dark(say('The money stops. The lights go out. People call it the [[winter|AI winter]].', { cam: 'winter:window', tags: [], cue: 'silence', set: (r, c, w) => w.winter.put({ ...frozen, lamps: [0, 0, 0, 0] }) })),
  then('computer_room', { date: '1974', big: '$3 million a year', line: 'One American lab was teaching computers to listen. Cancelled.' }),
  then('lisp', { date: '1987', big: '$500 million', line: 'It came back once. Special computers, just for AI. That whole business was gone in a year.' }),
  dark(say('Scientists stopped saying “AI”. It made people laugh.', { cam: 'winter:racks', cut: true, tags: [], set: (r, c, w) => w.winter.put({ ...frozen, lamps: [0, 0, 0, 0] }) })),
  dark(say('But look again. Four lamps never went out. Go and see who\'s there.', {
    cam: 'winter:all', tags: [], panels: ['person'], cue: 'curious', set: (r, c, w) => (delete c.desk, (c.met = {}), w.winter.put({ ...frozen, lamps: [1, 1, 1, 1] })),
    buttons: [desk(0, 'Green lamp'), desk(1, 'Red lamp'), desk(2, 'Blue lamp'), desk(3, 'Yellow lamp')],
    task: { hint: 'Meet all four', done: (r, s, c) => Object.keys(c.met || {}).length === 4, solve: (r, c) => ((c.met = { 0: 1, 1: 1, 2: 1, 3: 1 }), (c.desk = 1)) },
  })),
  dark(say('Not the same room. Not even the same country. They just didn\'t stop.', { cam: 'winter:all', tags: ['l0', 'l1', 'l2', 'l3'], cue: 'warm', set: (r, c, w) => (delete c.desk, w.winter.put({ ...frozen, lamps: [1, 1, 1, 1] })) })),
];

// ---------------------------------------------------------------- scene 10
const thaw = [
  dark(say('San Diego, early 1980s. The psychologist with the sock finds it. Again. From zero.', { cam: 'winter:d1', cut: true, tags: ['l1'], cue: 'curious', set: (r, c, w) => w.winter.put({ ...frozen, lamps: [0, 1, 0, 0] }) })),
  then('rumelhart', { line: 'Nobody had told him it was already done. Twice.', quote: 'I had no idea that Paul Werbos had done work on it', who: 'David Rumelhart' }),
  then('hinton', { line: 'He shows it to his friend Hinton. Hinton explains why it can\'t work.', who: 'Geoffrey Hinton. Yes, that one' }),
  dark(say('Then they try it. And it works.', { cam: 'winter:wide', cut: true, tags: [], cue: 'wonder', set: (r, c, w) => w.winter.put({ winter: 1, ceil: 0, lamps: [1, 1, 1, 1], sky: 0 }), next: 'Publish it' })),
  say('October 1986. Four pages in a science magazine. And the snow starts to melt.', { cam: 'winter:wide', tags: [], cue: 'triumph', set: (r, c, w) => w.winter.put({ winter: 0, ceil: 1, lamps: [1, 1, 1, 1], sky: 1 }) }),
  now('navlab', { date: '1989', line: 'The big blue van starts to steer itself. It learned by watching a human drive.', who: 'Carnegie Mellon. The van is on the far left' }),
  then('cheque', { date: 'Around 2000', big: '1 in 10', line: 'At least one in ten American cheques is read by LeCun\'s machine.' }),
  then('rumelhart', { line: 'Rumelhart never got to see all this. An illness slowly took his mind. He died in 2011.', who: 'David Rumelhart, 1942 to 2011' }),
  now('hinton', { date: '2024', line: 'And the student who kept asking for six more months gets a Nobel Prize.' }),
  then('minsky', { line: 'Remember his face? Years later, somebody asked him about backprop.', quote: 'It converges slowly, and it cannot learn anything difficult', who: 'Marvin Minsky' }),
];

// ---------------------------------------------------------------- scene 11
const waiting = (k, text, o = {}) => dark(say(text, { cam: 'phone:' + (o.cam || 'wide'), tags: [], next: o.next || 'Keep waiting', cue: o.cue, set: (r, c, w) => (w.phone.time(k - 1), w.phone.say('setup'), w.phone.wait()) }));
const without = [
  dark(say('Back to your bedroom. This is your phone tonight. Now take that one idea away.', {
    cam: 'phone:near', cut: true, tags: [], cue: 'tension', set: (r, c, w) => (delete c.taken, w.phone.time(0), w.phone.say('apps'), w.phone.drop(0)),
    buttons: [{ label: 'Take it away', act: 'takeOut' }], task: { hint: 'Take it away', done: (r, s, c) => c.taken, solve: (r, c, w) => ((c.taken = true), w.phone.drop(6)) },
  })),
  dark(say('Alarm. Calls. Torch. Welcome back to 2005.', { cam: 'phone:near', tags: [], set: (r, c, w) => (w.phone.say('apps'), w.phone.drop(6)) })),
  { kind: 'ask', night: true, tag: 'Guess', q: 'You could still train an AI. One suspect at a time. A real one took two months. How long now?', opts: ['A few years', 'A few centuries', 'Longer than the Sun will last'], right: 2, replies: ['Add some zeros.', 'Add some more zeros.'], explain: 'Don\'t believe me? Start it tonight. We\'ll wait.' },
  dark(say('Okay. You press start. It\'s 1 a.m.', { cam: 'phone:near', cut: true, tags: [], cue: 'silence', set: (r, c, w) => (w.phone.time(0), w.phone.say('setup')), next: 'Wait' })),
  waiting(1, 'One day. Still loading. You go to work.'),
  waiting(2, 'One year. Dust. The plant didn\'t make it.'),
  waiting(3, 'A hundred years. Sorry. You didn\'t make it either.', { cam: 'sky' }),
  waiting(4, 'Ten thousand years. Still loading.', { cam: 'far' }),
  waiting(5, 'Five billion years. The Sun swells up. It\'s a quarter done.', { cam: 'far', cue: 'tension' }),
  waiting(6, 'Twenty billion years. No Sun. And then, in the dark, a little ping.', { cam: 'wide', cue: 'silence', next: 'Look' }),
  dark(say('“Paris.” Correct. Nobody\'s left to read it.', { cam: 'phone:near', tags: [], cue: 'silence', set: (r, c, w) => (w.phone.time(6), w.phone.say('paris')) })),
  now('dc_inside', { big: '2 months', line: 'With it. The same AI. The same 405 billion knobs. That\'s what one walk back is worth.' }),
];

// ---------------------------------------------------------------- scene 12
const doubt = [
  now('hinton', { date: '2017', line: 'So he must love it, right? Someone asked him.', quote: 'My view is throw it all away and start again.', who: 'Geoffrey Hinton' }),
  now('neurons', { line: 'Why? Because of these. Your brain learns too. And nobody has ever found blame running backwards in there.' }),
  now('sky', { line: 'So people hunt for something else. This was September.', tweets: ['2099468208231399687'] }),
  now('die', { line: 'Others say: stop looking. It all fits on a few pages.', tweets: ['2021694437152157847'] }),
  now('classroom', { line: 'And it isn\'t even hard. He bet his shoe on it.', tweets: ['1559672720895254528'] }),
  dark({ kind: 'vote', id: 'brain', cam: 'hall:long', cut: true, tags: [], tag: 'Your gut feeling', q: 'You learned something tonight. Did blame just run backwards through your head?', opts: ['Yes, something like it', 'No, brains do it differently', 'I felt nothing'], reply: ['Then find it. A lot of people are looking.', 'Then there\'s another way to learn. And nobody knows it yet.', 'Nobody does. That\'s the strange part.'] }),
];

// ---------------------------------------------------------------- scene 13
const line = [
  dark(say('One wrong word. One walk back. Close your eyes for a second.', { cam: 'hall:long', cut: true, tags: [], next: 'Close your eyes', set: (r, c, w) => w.hall.lit(4) })),
  { kind: 'flash', reel: 'blame', cue: 'silence', img: ['minsky', 'freud', 'werbos', 'rumelhart', 'hinton', 'widrow', 'navlab', 'harvard_snow'] },
  dark(say('1:07 a.m. “Paris.” It took a second. Now you know what that second cost.', { cam: 'phone:near', cut: true, tags: [], cue: 'wonder', set: (r, c, w) => (w.phone.time(0), w.phone.say('paris')) })),
  now('crosses', { line: 'One last thing. Those white crosses are a border. Left is one country. Right is another.', who: 'Baarle, between Belgium and the Netherlands' }),
  now('door_numbers', { line: 'It runs straight through houses. This front door has two numbers. One for each country.' }),
  dark(say('Here\'s the whole town. Teach an AI one tiny thing: which country is this?', { cam: 'town:low', cut: true, tags: [], cue: 'wonder', set: (r, c, w) => (w.town.forget(), w.town.put({ line: 1, tint: 0 })) })),
  dark(say('Orange is Belgium. Blue is the Netherlands. Yes. Really.', { cam: 'town:top', tags: ['nl', 'be'], set: (r, c, w) => (w.town.forget(), w.town.put({ line: 1, tint: 1 })) })),
  dark(say('Two numbers in. Same as the map of Europe. Same blame. Go.', {
    cam: 'town:line', tags: [], panels: ['border'], cue: 'tension', set: (r, c, w) => (delete c.lined, w.town.put({ line: 1, tint: 0 }), w.town.train([], 0)),
    buttons: [{ label: 'Train it', act: 'oneLine' }], task: { hint: 'Train it', done: (r, s, c, w) => c.lined && !w.town.s.busy, solve: (r, c, w) => ((c.lined = true), w.town.train([], 420), w.town.snap()) },
  })),
  dark(say('One straight line. 66%. If it just always said “Netherlands”, it would get 69.', { cam: 'town:line', tags: [], panels: ['border'], set: (r, c, w) => w.town.s.steps && !w.town.s.middle || (w.town.train([], 420), w.town.snap()) })),
  dark({
    kind: 'ways', cam: 'town:line', tags: [], q: 'How do you get a line round a house?',
    opts: [
      { t: 'Train it longer', r: 'A straight line that tries harder is still a straight line.' },
      { t: 'More knobs, side by side', r: 'Add up a hundred straight lines. You get one straight line.' },
      { t: 'Put a row in the middle', r: 'That\'s it? Just one more row? Okay. Try it.', good: true },
    ],
  }),
  dark(say('Same town. Same blame, walking back. One row in the middle.', {
    cam: 'town:spots', tags: [], panels: ['border'], cue: 'silence', set: (r, c, w) => (delete c.bent, w.town.put({ line: 1, tint: 0 }), w.town.train([64], 0)),
    buttons: [{ label: 'Train it', act: 'bend' }], task: { hint: 'Train it', done: (r, s, c, w) => c.bent && !w.town.s.busy, solve: (r, c, w) => ((c.bent = true), w.town.train([64], 2000), w.town.snap()) },
  })),
  dark(say('It bent. Round houses, round fields. Nobody told it to.', { cam: 'town:wide', tags: [], panels: ['border'], cue: 'wonder', set: (r, c, w) => w.town.s.steps >= 2000 || (w.town.train([64], 2000), w.town.snap()) })),
  {
    kind: 'end', cue: 'silence', then: 'Chapter 4', sub: 'One cut', next: 'Find out',
    lines: ['Remember the sheets of paper?', 'Every single one was flat.', 'So who folded them?'],
  },
];

export const SCENES3 = [
  { id: 'night', title: 'Who did it?', line: 'One wrong word, and 5,771 suspects', cue: 'tension', cold: 5, open: { cam: 'phone:into', night: true }, beats: night },
  { id: 'suspects', open: { cam: 'room:wide', night: true, cut: true }, title: 'The usual suspects', line: 'One at a time, please', cue: 'tension', beats: suspects },
  { id: 'bike', title: 'The bicycle', line: 'Your foot never touches the road', cue: 'warm', beats: bike },
  { id: 'where', title: 'Where am I?', line: 'The smallest AI that can still get France wrong', cue: 'wonder', beats: where },
  { id: 'proof', open: { cam: 'board:wide', night: true, cut: true, bare: true }, title: 'Prove it', line: 'Never trust a detective who can\'t', cue: 'tension', beats: proof },
  { id: 'passing', open: { cam: 'hall:long', night: true, cut: true, bare: true }, title: 'Pass it back', line: 'Nobody tells the ones in the middle', cue: 'tension', beats: passing },
  { id: 'lives', title: 'Two lives', line: 'You only ever meet one of them', cue: 'curious', open: { cam: 'board:loop', night: true, cut: true }, beats: lives },
  { id: 'student', open: { cam: 'hall:end', night: true, cut: true }, title: 'The student', line: 'A strange idea, from a strange place', cue: 'curious', beats: student },
  { id: 'winter', title: 'Winter', line: 'The money runs out', cue: 'warm', beats: winter },
  { id: 'thaw', open: { cam: 'winter:d1', night: true, cut: true }, title: 'Four pages', line: 'Found again. From zero', cue: 'curious', beats: thaw },
  { id: 'without', title: 'Take it out', line: 'How long would you wait for one word?', cue: 'tension', beats: without },
  { id: 'doubt', title: 'Start again?', line: 'Even its heroes aren\'t sure', cue: 'curious', beats: doubt },
  { id: 'line', title: 'One line', line: 'A town that breaks it', cue: 'wonder', cold: 3, open: { cam: 'town:low', night: true }, beats: line },
];
