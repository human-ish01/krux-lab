// Chapter 6, Neural Scaling Laws, as fifteen scenes. A sealed envelope on a desk, and seven small machines
// that wrote stories. Six of them drew a line. The seventh's score was written down before it existed.
//
// Voice rules: STORY.md. The helpers and the fields are the same as in chapter1.js.
// Everything our own machines say is from our own run (scale.json, made by tools/scale). The digit map is from
// tools/scale/manifold.py (cloud.json). The other numbers are in facts.js.

import { CODE6 } from './programs6.js';
import { BIG, BETS, betLines, CLOUD, FIT, GOPHER, NAMES, PFDAY, READ, SMALL, when } from './scale6.js';
import * as D from './sets/sheets6.js';

const say = (text, o = {}) => ({ kind: 'say', text, ...o });
const now = (img, o) => ({ kind: 'photo', when: 'now', img, ...o });
const then = (img, o) => ({ kind: 'photo', when: 'then', img, ...o });
const dark = (b) => ({ night: true, ...b });
const busy = (w) => ['study', 'racks', 'flap'].includes(w.name) && !!w[w.name].s.busy;
// One button, one flag. `solve` puts the stage where the button would have left it.
const press = (label, act, hint, flag, solve) => ({ buttons: [{ label, act }], task: { hint, done: (r, s, c, w) => c[flag] && !busy(w), solve: (r, c, w) => ((c[flag] = true), solve?.(w, c)) } });

// The study, with things on its blackboard and its graph paper. The envelope stays shut until scene 9.
const SEALED = { label: ['Model 7', 'its score, before it learned'] };
const OPENED = { ...SEALED, open: 1 };
const study = (o = {}) => (r, c, w) => w.study.put({ env: SEALED, ...o });
const chalk = (draw, o = {}) => study({ board: draw, ...o });
const paper = (draw, o = {}) => study({ sheet: draw, ...o });
// A board that gets shorter with every press.
const shorter = (draw, n, first = 0) => ({
  set: (r, c, w) => ((c.short = first), w.study.put({ env: SEALED, board: draw(first) })),
  buttons: [{ label: 'Shorter', act: 'shorter6' }],
  task: { hint: `Make it shorter, ${['', 'once', 'twice', 'three times'][n - first]}`, done: (r, s, c) => c.short >= n, solve: (r, c, w) => ((c.short = n), w.study.put({ env: SEALED, board: draw(n) })) },
  draw,
});
const flap = (lines) => (r, c, w) => w.flap.put(lines);
const KNOWN = [['THE GIANT MACHINE', 'dim'], '', 'FINISHED             NO', ['ITS SCORE         KNOWN', 'teal']];
const pct = (p) => (p >= 0.995 ? '99%+' : p < 0.01 ? (p * 100).toFixed(1) + '%' : Math.round(p * 100) + '%');
const three = (x) => x.toFixed(3);

// ---------------------------------------------------------------- scene 1
const sealed = [
  dark(say('Last time, somebody knew the score of a machine before it was even finished. Magic? Or a trick?', { cam: 'flap:side', cut: true, tags: [], cue: 'silence', set: flap(KNOWN), next: 'A trick' })),
  now('pipie', { date: '14 March 2023', line: 'Pi day. OpenAI shows GPT-4. Inside the report, one small chart.' }),
  dark(say('Small machines, up to 10,000 times smaller. A line through their scores. And a guess for the giant.', { cam: 'study:board', cut: true, tags: [], cue: 'curious', set: chalk(D.gpt4(0)) })),
  dark(say('They wrote the guess down right after the giant started learning. When it finished…', {
    cam: 'study:board', tags: [], cue: 'tension', set: (r, c, w) => (delete c.landed, w.study.put({ env: SEALED, board: D.gpt4(0) })),
    ...press('When it finished…', 'land6', 'See where it landed', 'landed', (w) => w.study.put({ env: SEALED, board: D.gpt4(1) })),
  })),
  dark(say('Right on the line.', { cam: 'study:chalk', tags: [], cue: 'wonder', set: chalk(D.gpt4(1)) })),
  dark({ kind: 'vote', id: 'exam', cam: 'study:wide', cut: true, tags: [], set: study(), tag: 'Be honest', q: 'Could you write down your exam score before you study?', opts: ['Easily', 'Roughly', 'No chance'], reply: ['Then you know something about yourself the rest of us don\'t.', 'Roughly is already a superpower.', 'Neither could anybody. Until 2020.'] }),
  dark(say('So we tried it ourselves. Seven small machines that write stories. One home computer.', { cam: 'study:desk', tags: [], cue: 'curious', set: study() })),
  dark(say('We trained six. We drew a line. Then we wrote down the score of the seventh. Before it learned a thing.', { cam: 'study:env', tags: [], cue: 'tension', set: study() })),
  dark(say('It\'s in here. Sealed. Don\'t open it yet.', { cam: 'study:env', tags: [], cue: 'silence', set: study(), next: 'Why not?' })),
];

// ---------------------------------------------------------------- scene 2
const TIME = BETS['Once upon a'][0].find(([t]) => t.trim() === 'time')?.[1];
const score = [
  dark({ kind: 'ask', cam: 'flap:front', cut: true, tags: [], set: flap([['FINISH IT', 'dim'], '', 'ONCE UPON A ...']), tag: 'Quick', q: 'Once upon a…', opts: ['time', 'day', 'cat'], right: 0, replies: ['', 'Could be. But almost everybody says time.', 'A cat? Bold. Almost everybody says time.'], explain: 'You didn\'t pick a word. You felt how likely each one was.' }),
  dark(say('Our smallest machine got the same question. Ask it.', {
    cam: 'flap:front', tags: [], cue: 'curious', set: (r, c, w) => (delete c.asked, w.flap.put([['FINISH IT', 'dim'], '', 'ONCE UPON A ...'])),
    ...press('Ask it', 'askOnce', 'Ask the machine', 'asked', (w) => w.flap.put(betLines('Once upon a', 0, 'ONCE UPON A ...'))),
  })),
  dark(say('It doesn\'t say one word. It bets on all of them. Every word it knows gets a slice.', { cam: 'flap:rows', tags: [], cue: 'wonder', set: flap(betLines('Once upon a', 0, 'ONCE UPON A ...')) })),
  dark(say(`${(2048).toLocaleString('en-US')} words and bits of words. All the slices add up to 100%.`, { cam: 'flap:side', tags: [], cue: 'curious', set: flap(betLines('Once upon a', 0, 'ONCE UPON A ...')) })),
  dark({
    kind: 'ways', cam: 'flap:front', tags: [], set: flap(betLines('Once upon a', 0, 'ONCE UPON A ...')),
    q: TIME ? `The story really said “time”. It bet ${pct(TIME)} on it. How do you grade that?` : 'The story really said “time”. How do you grade the bet?',
    opts: [
      { t: 'Right or wrong', r: 'Then a bet of 51% and a bet of 99% get the same mark. Unfair.' },
      { t: 'Count the letters', r: 'Then “a” beats every long word. Nice try.' },
      { t: 'How much it bet on “time”', r: 'Yes. A big bet on the truth: good. A tiny one: bad.', good: true },
    ],
  }),
  dark(say('This meter shows how surprised the machine is. Slide the bet on the real word. Watch the needle.', {
    cam: 'study:meter', cut: true, tags: [], panels: ['bet'], cue: 'curious', set: (r, c, w) => ((c.bets6 = []), w.study.put({ env: SEALED, dial: -Math.log(0.5) })),
    task: { hint: 'Try a big bet, and a tiny one', done: (r, s, c) => c.bets6.some((p) => p >= 0.9) && c.bets6.some((p) => p <= 0.05), solve: (r, c, w) => ((c.bets6 = [0.9, 0.02]), w.study.needle(-Math.log(0.02))) },
  })),
  dark({ kind: 'ask', cam: 'study:meter', tags: [], set: study({ dial: -Math.log(0.01) }), tag: 'Careful', q: 'It bet 0% on the word that came. How surprised?', opts: ['Very', 'Off the scale', 'Not at all'], right: 1, replies: ['More than very.', '', 'The opposite.'], explain: 'Infinitely. One zero bet on the truth, and the whole score is ruined. So it never bets exactly zero on anything.' }),
  dark(say('Say it in one sentence. Then shorter.', { cam: 'study:chalk', cut: true, tags: [], cue: 'curious', ...shorter((k) => D.loss(k), 3) })),
  dark(say('L for the score. Σ adds up every word. ln turns a bet into surprise. One minus sign, so surprise is positive.', { cam: 'study:chalk', tags: [], cue: 'wonder', set: chalk(D.loss(3)) })),
  dark(say('It fits in one line of Python.', { cam: 'study:meter', cut: true, tags: [], set: study({ dial: -Math.log(0.9) }), code: CODE6.surprise })),
  dark(say('Now watch our smallest machine read a real story. Word by word. Red means: didn\'t see that coming.', {
    cam: 'study:desk', cut: true, tags: [], panels: ['reading'], cue: 'tension', set: (r, c, w) => ((c.reader = 1), delete c.read1, w.study.put({ env: SEALED, sheet: D.read(READ[1], 0) })),
    ...press('Let it read', 'read6', 'Let it read', 'read1', (w) => w.study.put({ env: SEALED, sheet: D.read(READ[1], 1) })),
  })),
  dark(say('Now a bigger one. Same story.', {
    cam: 'study:sheet', tags: [], panels: ['reading'], cue: 'curious', set: (r, c, w) => ((c.reader = 4), delete c.read4, w.study.put({ env: SEALED, sheet: D.read(READ[4], 0) })),
    ...press('Let it read', 'read6', 'Let it read', 'read4', (w) => w.study.put({ env: SEALED, sheet: D.read(READ[4], 1) })),
  })),
  dark(say(READ.note, { cam: 'study:sheet', tags: [], panels: ['reading'], cue: 'wonder', set: paper(D.read(READ[4], 1)) })),
  dark(say('Average the surprise over a million words, and you get one number. The [[loss]]. Full name: cross-entropy.', { cam: 'study:wide', tags: [], cue: 'warm', set: paper(D.read(READ[4], 1)) })),
  dark({ kind: 'ask', cam: 'study:meter', tags: [], set: study({ dial: 1.2 }), tag: 'Training or inference?', q: 'When you chat with it, who works out this number?', opts: ['The machine', 'Nobody', 'You'], right: 1, replies: ['It can\'t. In a chat, the real next word doesn\'t exist yet.', '', 'You would need the word before it\'s written.'], explain: 'The loss only exists in training, when the real text is known. It\'s the number all the blame walks back from.' }),
];

// ---------------------------------------------------------------- scene 3
const LILY = 'Lily wanted to play with her';
const zero = [
  dark({ kind: 'ask', cam: 'study:meter', cut: true, tags: [], set: study({ dial: 0 }), tag: 'Think', q: 'A perfect machine. Never makes a mistake. What\'s its score?', opts: ['Zero', 'A bit above zero', 'Nobody knows'], right: 1, replies: ['Watch this.', '', 'We can know. Watch.'], explain: 'Let\'s find out what “never makes a mistake” even means.' }),
  dark(say('Finish this one yourself.', { cam: 'flap:front', cut: true, tags: [], cue: 'curious', set: flap([['FINISH IT', 'dim'], '', 'LILY WANTED TO PLAY', 'WITH HER ...']) })),
  dark(say('One of our bigger machines. Ball? Friends? Doll? All fine.', { cam: 'flap:rows', tags: [], cue: 'warm', set: flap(betLines(LILY, 5, 'WITH HER ...')) })),
  dark({ kind: 'ask', cam: 'flap:side', tags: [], set: flap(betLines(LILY, 5, 'WITH HER ...')), tag: 'So', q: 'Which one is the right answer?', opts: ['Ball', 'The top one', 'There isn\'t one'], right: 2, replies: ['Says who? Ask ten writers.', 'The top one is just the most common.'], explain: 'Nobody can know. The surprise is in the story itself, not in the machine.' }),
  now('einstein', { line: 'Even “Einstein\'s first name is…” isn\'t certain. People sent in endings.' }),
  dark(say('“…not John.” “…approximately Alpert.” “…derived from the Germanic Adalbert.” All true. None is Albert.', { cam: 'study:chalk', cut: true, tags: [], cue: 'warm', set: chalk(D.einstein) })),
  dark(say('So there\'s a floor. Language has surprise built in. People call it the [[entropy]] of language.', { cam: 'study:board', tags: [], cue: 'wonder', set: chalk(D.einstein) })),
  dark(say('For a big pile of internet text, DeepMind put the floor at 1.69. Kids\' stories are easier, so their floor is lower.', { cam: 'study:meter', cut: true, tags: [], cue: 'silence', set: study({ dial: 1.69 }) })),
  dark({ kind: 'vote', id: 'brain', cam: 'study:meter', tags: [], set: study({ dial: 1.69 }), tag: 'And you?', q: 'Reading this film. Is your score zero?', opts: ['Zero. I saw it all coming', 'No. You surprised me', 'This question surprised me'], reply: ['Then you\'re bored. Hang on.', 'Good. That\'s my job.', 'Then you\'ve just felt the loss go up.'] }),
];

// ---------------------------------------------------------------- scene 4
const six = [
  dark(say('Back to our machines. Same stories, same recipe. Only the size changes. Smallest to biggest: 60 times more knobs.', { cam: 'study:sheet', cut: true, tags: [], panels: ['six'], cue: 'curious', set: paper(D.sizes(0)) })),
  dark(say('Each one reads 20 words for every knob it has. Remember that 20. It comes back.', { cam: 'study:sheet', tags: [], panels: ['six'], cue: 'curious', set: paper(D.sizes(1)) })),
  dark(say('Six of them. The seventh stays in the envelope. Press start.', {
    cam: 'study:sheet', tags: [], panels: ['six'], cue: 'tension', set: (r, c, w) => (delete c.trained6, w.study.put({ env: SEALED, sheet: D.curves(), k: 0 })),
    ...press('Train them', 'train6', 'Train them', 'trained6', (w) => w.study.put({ env: SEALED, sheet: D.curves(), k: 1 })),
  })),
  dark(say('Every one gets better fast, then slows down. And bigger ones end lower.', { cam: 'study:sheet', tags: [], panels: ['six'], cue: 'wonder', set: paper(D.curves()) })),
  dark(say('Keep only where each one ended. Six dots.', { cam: 'study:sheet', tags: [], cue: 'curious', set: paper(D.ends(), { k: 0 }) })),
  dark({ kind: 'ask', cam: 'study:sheet', tags: [], set: paper(D.ends(), { k: 0 }), tag: 'Guess', q: 'A machine ten times bigger than the last one. Where does it land?', opts: ['Much lower', 'A little lower', 'No idea from this'], right: 2, replies: ['Maybe. But can you read it off this paper?', 'Maybe. But can you read it off this paper?'], explain: 'On normal paper the dots huddle in one corner. You can\'t see the pattern.' }),
  dark(say('So use a trick from physics. Stretch the paper. Every step to the right: ten times more.', {
    cam: 'study:sheet', tags: [], cue: 'tension', set: (r, c, w) => (delete c.stretched, w.study.put({ env: SEALED, sheet: D.ends(), k: 0 })),
    ...press('Stretch it', 'stretch6', 'Stretch the paper', 'stretched', (w) => w.study.put({ env: SEALED, sheet: D.ends(), k: 2 })),
  })),
  dark(say('A straight line. Nobody asked for that.', { cam: 'study:sheet', tags: [], cue: 'wonder', set: paper(D.ends(true), { k: 2 }) })),
  dark(say('Ten times the computing, and the score drops by the same share. Every time. Say it shorter.', { cam: 'study:chalk', cut: true, tags: [], cue: 'curious', ...shorter((k) => D.power(k), 2) })),
  dark(say(`A [[power|power law]]. The little −${three(-FIT.plain.b)} is how steep the line is. Steeper means bigger is better, faster.`, { cam: 'study:chalk', tags: [], cue: 'warm', set: chalk(D.power(2)) })),
  dark(say('January 2020. A physicist working with OpenAI draws this line for big machines. Across more than seven powers of ten.', { cam: 'study:wide', cut: true, tags: [], cue: 'silence', set: study({ board: D.power(2), sheet: D.ends(true), k: 2 }), pic: { img: 'kaplan', cap: 'Jared Kaplan' } })),
  dark(say('His team saw “no signs of deviation”. So: how far does the line go?', { cam: 'study:sheet', tags: [], cue: 'tension', set: paper(D.ends(true), { k: 2 }) })),
];

// ---------------------------------------------------------------- scene 5
const C7 = BIG.C;
const petaflop = [
  dark(say(`Computing is just counting sums. Our biggest machine needed ${D.words(C7)} of them. How long is that?`, { cam: 'racks:cart', cut: true, tags: [], panels: ['flops'], cue: 'curious', set: (r, c, w) => w.racks.put({ cards: 0, aisles: 1 }) })),
  dark(say('Take the best card of 2020. 33 of them do a thousand million million sums a second.', {
    cam: 'racks:cart', tags: [], panels: ['flops'], cue: 'curious', set: (r, c, w) => (delete c.loaded, w.racks.put({ cards: 0, aisles: 1 })),
    ...press('Load the cart', 'load6', 'Load the cart', 'loaded', (w) => w.racks.put({ cards: 33, aisles: 1 })),
  })),
  dark(say(`Let them run for a day: one [[pfday|petaflop-day]]. Our biggest machine? ${PFDAY.ours} of this cart.`, { cam: 'racks:cart', tags: [], panels: ['flops'], cue: 'warm', set: (r, c, w) => w.racks.put({ cards: 33, aisles: 1 }) })),
  dark(say('That physicist\'s biggest machine, 2020: about 10 petaflop-days. Then OpenAI got ambitious.', { cam: 'racks:aisle', cut: true, tags: [], cue: 'tension', set: (r, c, w) => w.racks.put({ cards: 33, aisles: 1 }) })),
  dark(say('GPT-3. 3,640 petaflop-days. Microsoft built them a machine with not 33 cards, but 10,000.', {
    cam: 'racks:aisle', tags: [], panels: ['flops'], cue: 'tension', set: (r, c, w) => (delete c.grew6, w.racks.put({ cards: 33, aisles: 1 })),
    ...press('Make it 10,000', 'grow6', 'Make it 10,000 cards', 'grew6', (w) => w.racks.put({ cards: 33, aisles: 11 })),
  })),
  dark({ kind: 'vote', id: 'pay', cam: 'racks:high', tags: [], set: (r, c, w) => w.racks.put({ cards: 33, aisles: 11 }), tag: 'Your money', q: 'Would you pay for all this because of a line through small dots?', opts: ['Yes', 'No way', 'Only if the line holds'], reply: ['OpenAI did.', 'Plenty of people said no.', 'That\'s exactly the bet.'] }),
  dark(say('It held. GPT-3 landed near the line. And it still hadn\'t flattened out.', { cam: 'racks:high', tags: [], cue: 'triumph', set: (r, c, w) => w.racks.put({ cards: 33, aisles: 11 }) })),
  dark(say('So everybody kept going. This is one site, in Memphis, at the end of 2026. Estimated.', {
    cam: 'racks:high', tags: [], panels: ['flops'], cue: 'tension', set: (r, c, w) => (delete c.today6, w.racks.put({ cards: 33, aisles: 11 })),
    ...press('Today', 'today6', 'Jump to today', 'today6', (w) => w.racks.put({ cards: 33, aisles: 1540 })),
  })),
  dark(say('About 1.5 million cards\' worth. 1.2 gigawatts. As much power as a big city.', { cam: 'racks:sky', tags: [], panels: ['flops'], cue: 'wonder', set: (r, c, w) => w.racks.put({ cards: 33, aisles: 1540 }) })),
  now('tmi', { big: 'Switched back on', line: 'Three Mile Island. Closed in 2019. Being restarted for Microsoft. For computers.' }),
];

// ---------------------------------------------------------------- scene 6
const frontier = [
  dark(say('Back to the stretched paper. This time, every step of every machine. Not just where it ended.', { cam: 'study:sheet', cut: true, tags: [], cue: 'curious', set: paper(D.edge(), { k: 0 }) })),
  dark(say('Each one drops, then flattens out. Small ones get stuck. Big ones start slow.', { cam: 'study:sheet', tags: [], cue: 'curious', set: paper(D.edge(), { k: 0 }) })),
  dark({ kind: 'ask', cam: 'study:sheet', tags: [], set: paper(D.edge({ budget: true }), { k: 0 }), tag: 'You choose', q: 'You can afford the dashed line. Which machine do you train?', opts: ['The smallest', 'The biggest', 'The one that\'s lowest there'], right: 2, replies: ['The small one has stopped learning by then.', 'The big one hasn\'t finished yet.'], explain: 'Too small: stuck. Too big: not done yet. The best one is in between.' }),
  dark(say('Do that for every amount of money. Connect the best ones.', {
    cam: 'study:sheet', tags: [], cue: 'tension', set: (r, c, w) => (delete c.edged, w.study.put({ env: SEALED, sheet: D.edge(), k: 0 })),
    ...press('Draw the edge', 'edge6', 'Draw the edge', 'edged', (w) => w.study.put({ env: SEALED, sheet: D.edge(), k: 1 })),
  })),
  dark(say('An edge nobody gets below. Not ours, not OpenAI\'s, not anybody\'s.', { cam: 'study:sheet', tags: [], cue: 'wonder', set: paper(D.edge(), { k: 1 }) })),
  dark(say('Researchers call it the compute-efficient frontier. A wall made of everybody\'s best. And nobody knows why it\'s there.', { cam: 'study:wide', tags: [], cue: 'silence', set: study({ sheet: D.edge(), k: 1 }) })),
];

// ---------------------------------------------------------------- scene 7
const animals = [
  dark({ kind: 'vote', id: 'spend', cam: 'study:wide', cut: true, tags: [], set: study(), tag: 'Your money', q: 'Money for one big run. A bigger brain, or more reading?', opts: ['A bigger brain', 'More reading', 'Half and half'], reply: ['That\'s what everybody did in 2021.', 'Bold. Hold that thought.', 'Sensible. Hold that thought.'] }),
  now('gopher', { date: 'December 2021', line: 'DeepMind builds Gopher. 280 billion knobs. Yes, named after this little guy.' }),
  now('chinchilla', { date: 'March 2022', line: 'Then they try Chinchilla. Four times smaller. Four times more reading. The same money.' }),
  dark(say('Same money. Who wins?', {
    cam: 'flap:front', cut: true, tags: [], cue: 'tension', set: (r, c, w) => (delete c.won6, w.flap.put(GOPHER.lines(false))),
    ...press('Who won?', 'won6', 'See who won', 'won6', (w) => w.flap.put(GOPHER.lines(true))),
  })),
  dark(say('The small one. On almost every test. The giants of 2021 hadn\'t read enough.', { cam: 'flap:side', tags: [], cue: 'triumph', set: flap(GOPHER.lines(true)) })),
  dark(say('Their rule of thumb: about 20 words for every knob. That\'s why ours read 20.', { cam: 'study:sheet', cut: true, tags: [], cue: 'warm', set: paper(D.sizes(1)) })),
];

// ---------------------------------------------------------------- scene 8
const formula = [
  dark(say('They wrote the whole thing as one sentence. Then shorter.', { cam: 'study:chalk', cut: true, tags: [], cue: 'curious', ...shorter((k) => D.chin(k), 2) })),
  dark(say('N is knobs. D is words read. Make one huge, and its part melts away. The floor stays.', { cam: 'study:chalk', tags: [], cue: 'wonder', set: chalk(D.chin(2)) })),
  dark(say('Gopher\'s knobs, Gopher\'s reading. Now beat its score, without spending more.', {
    cam: 'study:board', tags: [], panels: ['knobs6'], cue: 'curious', set: (r, c, w) => ((c.N6 = 280e9), (c.D6 = 300e9), w.study.put({ env: SEALED, board: D.live(280e9, 300e9) })),
    task: { hint: 'Beat Gopher, same money or less', done: (r, s, c) => GOPHER.beats(c.N6, c.D6), solve: (r, c, w) => ((c.N6 = 70e9), (c.D6 = 1.2e12), w.study.put({ env: SEALED, board: D.live(70e9, 1.2e12) })) },
  })),
  dark(say('Now the formula in Python. Gopher against Chinchilla.', { cam: 'study:chalk', cut: true, tags: [], set: chalk(D.chin(2)), code: CODE6.chinchilla })),
  dark({ kind: 'ask', cam: 'study:wide', cut: true, tags: [], set: study({ board: D.chin(2) }), tag: 'Training or inference?', q: 'A hundred million people chat with it every day. Which costs you more?', opts: ['Reading, once', 'Knobs, every answer'], right: 1, replies: ['Reading is paid only once, in training.'], explain: 'Reading costs only in training. Knobs cost in training and again at every answer. So a smaller brain that read more is cheaper forever.' }),
  now('llama', { date: 'April 2024', line: 'So Meta made a small Llama, 8 billion knobs, and made it read 15 trillion words.' }),
  now('llama', { line: 'Way past 20 a knob. It kept getting better.', tweets: ['1781028605709234613'], who: 'Andrej Karpathy' }),
];

// ---------------------------------------------------------------- scene 9
const reveal = [
  dark(say('Now you know everything we knew. Six dots. A line. A guess.', { cam: 'study:env', cut: true, tags: [], cue: 'silence', set: study() })),
  dark(say('Here are the six. The line through them, bending toward a floor. It points at the seventh.', { cam: 'study:sheet', cut: true, tags: [], cue: 'curious', set: paper(D.predict(), { k: 0 }) })),
  dark({ kind: 'vote', id: 'land', cam: 'study:sheet', tags: [], set: paper(D.predict(), { k: 0 }), tag: 'Your bet', q: 'Will the seventh land on the line?', opts: ['Right on it', 'Close', 'Way off'], reply: ['Brave.', 'Careful. I like it.', 'A sceptic. Good.'] }),
  dark(say(`We wrote the guess down on ${when(FIT.at)}, and put it online. The seventh started learning ${FIT.gap} later.`, { cam: 'study:env', tags: [], cue: 'tension', set: study() })),
  dark(say('Open it.', {
    cam: 'study:card', tags: [], cue: 'tension', set: (r, c, w) => (delete c.opened, w.study.put({ env: { ...SEALED, card: FIT.card } })),
    ...press('Open it', 'open6', 'Open the envelope', 'opened', (w) => w.study.put({ env: { ...OPENED, card: FIT.card } })),
  })),
  dark(say('Now let the seventh machine finish. Where does it really land?', {
    cam: 'study:sheet', cut: true, tags: [], cue: 'tension', set: (r, c, w) => (delete c.real7, w.study.put({ env: { ...OPENED, card: FIT.card }, sheet: D.predict(), k: 0 })),
    ...press('Show me', 'real6', 'See the real score', 'real7', (w) => w.study.put({ env: { ...OPENED, card: FIT.card }, sheet: D.predict(), k: 1 })),
  })),
  dark(say(FIT.verdict, { cam: 'study:sheet', tags: [], panels: ['envelope'], cue: FIT.hit ? 'triumph' : 'silence', set: (r, c, w) => w.study.put({ env: { ...OPENED, card: FIT.card }, sheet: D.predict(), k: 1 }) })),
  dark(say(FIT.after, { cam: 'study:wide', tags: [], panels: ['envelope'], cue: 'warm', set: (r, c, w) => w.study.put({ env: { ...OPENED, card: FIT.card }, sheet: D.predict(), k: 1 }) })),
  dark({ kind: 'ask', cam: 'study:wide', tags: [], set: (r, c, w) => w.study.put({ env: { ...OPENED, card: FIT.card }, sheet: D.predict(), k: 1 }), tag: 'So', q: 'Is the line a law of nature?', opts: ['Yes', 'A pattern that keeps holding', 'A lucky accident'], right: 1, replies: ['Nobody has proved it must hold.', '', 'Too lucky, too many times.'], explain: 'A pattern, seen over and over, that nobody can explain yet. Which leaves the big question: why a line at all?' }),
];

// ---------------------------------------------------------------- scene 10
const why = [
  dark(say('Nobody planned a straight line. So why is it there? Start small. Handwritten digits, 8 by 8 dots.', { cam: 'study:chalk', cut: true, tags: [], cue: 'curious', set: chalk(D.digits()) })),
  dark(say('Make your own. 64 dots, each one random. Roll a few.', {
    cam: 'study:chalk', tags: [], cue: 'curious', set: (r, c, w) => ((c.rolls = 0), w.study.put({ env: SEALED, board: D.digits() })),
    buttons: [{ label: 'Roll', act: 'roll6' }],
    task: { hint: 'Roll three times', done: (r, s, c) => c.rolls >= 3, solve: (r, c, w) => ((c.rolls = 3), w.study.put({ env: SEALED, board: D.digits(3) })) },
  })),
  dark({ kind: 'ask', cam: 'study:chalk', tags: [], set: chalk(D.digits(3)), tag: 'Guess', q: 'Roll a billion times. How many come out as a digit?', opts: ['A few', 'One in ten', 'Practically none'], right: 2, replies: ['Fewer.', 'Far fewer.'], explain: `Practically none. We measured: a random one is ${CLOUD.far} times further from the nearest real digit than real digits are from each other.` }),
  dark(say('Like this. A sheet, bent, in a big room. All the real ones are on it. Everything else is noise.', { cam: 'study:board', tags: [], cue: 'wonder', set: chalk(D.bent) })),
  dark(say('We trained a small reader on real digits. Here\'s where it puts each one, before learning.', { cam: 'study:sheet', cut: true, tags: [], panels: ['islands'], cue: 'curious', set: paper(D.cloud(), { k: 0 }) })),
  dark(say('A mess. Now let it learn.', {
    cam: 'study:sheet', tags: [], panels: ['islands'], cue: 'tension', set: (r, c, w) => (delete c.islands, w.study.put({ env: SEALED, sheet: D.cloud(), k: 0 })),
    ...press('Let it learn', 'learn6', 'Let it learn', 'islands', (w) => w.study.put({ env: SEALED, sheet: D.cloud(), k: 1 })),
  })),
  dark(say(`Ten islands, one for each digit. ${CLOUD.right} of ${CLOUD.of} digits it had never seen, read right.`, { cam: 'study:sheet', tags: [], panels: ['islands'], cue: 'triumph', set: paper(D.cloud(), { k: 1 }) })),
  dark(say('Real data lives on a small, bent sheet. Learning finds it and flattens it. The [[manifold|manifold hypothesis]].', { cam: 'study:wide', tags: [], cue: 'warm', set: study({ sheet: D.cloud(), k: 1, board: D.bent }) })),
];

// ---------------------------------------------------------------- scene 11
const bench = (o) => (r, c, w) => w.study.put({ env: SEALED, ...o });
const beads = [
  dark(say('How many examples do you need to cover a sheet? Start with a line. A wire.', {
    cam: 'study:bench', cut: true, tags: [], panels: ['gap'], cue: 'curious', set: (r, c, w) => (Object.assign(c, { gapOf: 'beads' }), delete c.b10, w.study.put({ env: SEALED })),
    ...press('Ten beads', 'beads10', 'Put ten beads on', 'b10', (w) => w.study.put({ env: SEALED, beads: 10 })),
  })),
  dark(say('Halve the gap between them. How many beads now?', {
    cam: 'study:bench', tags: [], panels: ['gap'], cue: 'curious', set: (r, c, w) => (Object.assign(c, { gapOf: 'beads' }), delete c.b20, w.study.put({ env: SEALED, beads: 10 })),
    ...press('Halve the gap', 'beads20', 'Halve the gap', 'b20', (w) => w.study.put({ env: SEALED, beads: 20 })),
  })),
  dark(say('Twice as many. Now a flat sheet. Ten tiles a side.', {
    cam: 'study:tray', cut: true, tags: [], panels: ['gap'], cue: 'curious', set: (r, c, w) => (Object.assign(c, { gapOf: 'tiles' }), delete c.t20, w.study.put({ env: SEALED, beads: 20, tiles: 10 })),
    ...press('Halve the gap', 'tiles20', 'Halve the gap', 't20', (w) => w.study.put({ env: SEALED, beads: 20, tiles: 20 })),
  })),
  dark(say('Four times as many. Now a box of sugar cubes. Ten a side.', {
    cam: 'study:box', cut: true, tags: [], panels: ['gap'], cue: 'tension', set: (r, c, w) => (Object.assign(c, { gapOf: 'cubes' }), delete c.c20, w.study.put({ env: SEALED, beads: 20, tiles: 20, cubes: 10 })),
    ...press('Halve the gap', 'cubes20', 'Halve the gap', 'c20', (w) => w.study.put({ env: SEALED, beads: 20, tiles: 20, cubes: 20 })),
  })),
  dark({ kind: 'ask', cam: 'study:bench', tags: [], set: bench({ beads: 20, tiles: 20, cubes: 20 }), tag: 'One more', q: 'A sheet with 100 directions. Halve the gap. How many times more data?', opts: ['200', 'A million', 'A 31-digit number'], right: 2, replies: ['Much worse.', 'Much worse.'], explain: 'Every direction doubles it again. 2 × 2 × 2…, a hundred times: 1,267,650,600,228,229,401,496,703,205,376. So more data helps less and less.' }),
  dark(say('Say it as a sentence. Then shorter.', { cam: 'study:chalk', cut: true, tags: [], cue: 'curious', ...shorter((k) => D.gap(k), 2) })),
  dark(say('Mistakes grow with the gap. So the loss falls as a power of the data. A straight line on stretched paper!', { cam: 'study:chalk', tags: [], cue: 'triumph', set: chalk(D.gap(3)) })),
  dark(say('Turn it around: the steepness of the line tells you how many directions the sheet has.', { cam: 'study:chalk', tags: [], cue: 'wonder', set: chalk(D.gap(3)) })),
  dark(say('For language, the slope says: at least 42 directions. Measured another way: about 100. Same ballpark. For a sheet nobody can see.', { cam: 'study:board', tags: [], cue: 'wonder', set: chalk(D.dims) })),
  dark(say('Try it. How much does the gap shrink with 100 times more data?', { cam: 'study:bench', cut: true, tags: [], set: bench({ beads: 20, tiles: 20, cubes: 20 }), code: CODE6.gap })),
];

// ---------------------------------------------------------------- scene 12
const [NAME_Q, NAME_A] = NAMES.example;
const skills = [
  dark(say('The score falls smoothly. But do skills? A test.', { cam: 'flap:front', cut: true, tags: [], cue: 'curious', set: flap(NAMES.question) })),
  dark({ kind: 'ask', cam: 'flap:front', tags: [], set: flap(NAMES.question), tag: 'Easy', q: NAME_Q + '…', opts: NAMES.opts, right: NAMES.opts.indexOf(NAME_A), replies: NAMES.opts.map((o) => `It\'s ${NAME_A}.`), explain: 'You track who is who without thinking. Do our machines?' }),
  dark(say(`We gave all seven machines ${NAMES.n} of these. Right if the top bet is the right name.`, {
    cam: 'flap:front', tags: [], cue: 'tension', set: (r, c, w) => (delete c.named, w.flap.put(NAMES.lines(false))),
    ...press('Test them', 'names6', 'Test them', 'named', (w) => w.flap.put(NAMES.lines(true))),
  })),
  dark(say(NAMES.say, { cam: 'flap:rows', tags: [], cue: 'wonder', set: flap(NAMES.lines(true)) })),
  dark(say('Now grade it softer: how much did it bet on the right name? Smooth. No jump.', { cam: 'study:sheet', cut: true, tags: [], cue: 'curious', set: paper(D.names(), { k: 1 }) })),
  dark(say('2022, a famous paper: skills pop out of nowhere at some size. 2023, another: only because you grade right or wrong.', { cam: 'study:sheet', tags: [], cue: 'tension', set: paper(D.names(), { k: 1 }) })),
  dark({ kind: 'vote', id: 'jump', cam: 'study:sheet', tags: [], set: paper(D.names(), { k: 1 }), tag: 'You decide', q: 'Real jump, or just the way we grade?', opts: ['A real jump', 'The way we grade', 'Both, somehow'], reply: ['Some people agree.', 'Some people agree.', 'Most people end up here.'] }),
  dark(say('Either way: the line tells you the score. Not which skill shows up when.', { cam: 'study:wide', tags: [], cue: 'silence', set: study({ sheet: D.names(), k: 1 }) })),
];

// ---------------------------------------------------------------- scene 13
const wall = [
  then('sutton', { date: '2019', line: '“General methods that leverage computation are ultimately the most effective.” The bitter lesson.', who: 'Richard Sutton' }),
  now('marcus', { date: 'March 2022', line: '“Deep learning is hitting a wall.”', who: 'Gary Marcus' }),
  now('altman', { date: 'November 2024', line: 'Two and a half years later, the fight was still on.', tweets: ['1856941766915641580', '1857056077080150115'] }),
  now('ilya', { date: 'December 2024', line: '“Pre-training as we know it will unquestionably end.” Why? “We have but one internet.”', who: 'Ilya Sutskever' }),
  now('ilya', { date: 'November 2025', line: '“From 2020 to 2025, it was the age of scaling.” Now? “Back to the age of research again, just with big computers.”', who: 'Ilya Sutskever' }),
  dark(say('And the money? Still betting on the line. Bigger every year.', { cam: 'racks:sky', cut: true, tags: [], cue: 'tension', set: (r, c, w) => w.racks.put({ cards: 33, aisles: 1540 }) })),
  dark({ kind: 'vote', id: 'wall', cam: 'racks:sky', tags: [], set: (r, c, w) => w.racks.put({ cards: 33, aisles: 1540 }), tag: 'Your call', q: 'Is there a wall?', opts: ['Yes, close', 'No wall', 'It keeps moving'], reply: ['Gary would like a word with you.', 'Sam would like a word with you.', 'Ilya might agree.'] }),
];

// ---------------------------------------------------------------- scene 14
const without = [
  dark(say('Now take the line away. Nobody knows what a bigger machine will do. Here\'s our smallest one writing.', { cam: 'study:sheet', cut: true, tags: [], cue: 'silence', set: paper(D.writes(0)) })),
  dark({ kind: 'vote', id: 'maybe', cam: 'study:sheet', tags: [], set: paper(D.writes(0)), tag: 'No line', q: `A machine ${D.times(BIG.C / SMALL.C)} times more expensive. Will it be any good?`, opts: ['Probably', 'No idea', 'Let\'s find out'], reply: ['Based on what?', 'Exactly. No idea.', 'With whose money?'] }),
  dark(say('Here\'s what the big one wrote.', { cam: 'study:sheet', tags: [], cue: 'warm', set: paper(D.writes(1)) })),
  dark(say('Without the line, every big machine is a blind bet. With it, you know the score before you pay.', { cam: 'study:wide', tags: [], cue: 'tension', set: study({ sheet: D.writes(1) }) })),
  now('dc_inside', { line: 'No line, no GPT-3. No ChatGPT. Just very expensive heaters.' }),
];

// ---------------------------------------------------------------- scene 15
const yours = [
  dark(say('Your turn. Two dots, one ruler. Predict our seventh machine yourself.', { cam: 'study:sheet', cut: true, tags: [], cue: 'curious', set: paper(D.predict(), { k: 1 }), code: CODE6.law })),
  dark(say('Two dots and a ruler. That\'s how a billion-dollar bet starts.', { cam: 'study:wide', tags: [], cue: 'triumph', set: study({ sheet: D.predict(), k: 1, env: OPENED }) })),
  dark(say('A score you can know before you pay. Close your eyes for a second.', { cam: 'study:wide', tags: [], next: 'Close your eyes', set: study({ sheet: D.predict(), k: 1 }) })),
  { kind: 'flash', reel: 'scale', cue: 'silence', img: ['pipie', 'einstein', 'tmi', 'gopher', 'chinchilla', 'llama', 'sutton'] },
  dark(say('But I left something out. The line says how good it gets. Not what it knows.', { cam: 'study:wide', cut: true, tags: [], cue: 'silence', set: study({ sheet: D.predict(), k: 1, env: { ...OPENED, card: FIT.card } }) })),
  dark(say(`Our biggest machine. ${D.words(BIG.N)} knobs. Somewhere in there, it knows Ben is not Lily.`, { cam: 'study:sheet', cut: true, tags: [], cue: 'tension', set: paper(D.names(), { k: 1 }) })),
  dark({ kind: 'ask', cam: 'study:wide', tags: [], set: study(), tag: 'So', q: 'Which knobs know that?', opts: ['The last ones', 'All of them, a bit', 'Nobody can say'], right: 2, replies: ['Nobody can say.', 'Nobody can say.'], explain: 'We can predict how smart it will be. We can\'t open it up and read it.' }),
  {
    kind: 'end', cue: 'silence', then: 'Chapter 7', sub: 'What does it know?', next: 'Find out',
    lines: ['We know how good it will be.', 'We don\'t know what it knows.', 'Somebody went looking.'],
  },
];

export const SCENES6 = [
  { id: 'sealed', title: 'The envelope', line: 'The score, before the machine', cue: 'silence', cold: 9, open: { cam: 'study:env', night: true }, beats: sealed },
  { id: 'score', title: 'Once upon a…', line: 'What is a score, anyway?', cue: 'curious', beats: score },
  { id: 'zero', title: 'Can it reach zero?', line: 'A perfect machine, perfect score?', cue: 'curious', beats: zero },
  { id: 'six', title: 'Stretch the paper', line: 'Bigger is better. By how much?', cue: 'curious', beats: six },
  { id: 'petaflop', title: 'One petaflop-day', line: 'How do you weigh a machine?', cue: 'tension', beats: petaflop },
  { id: 'edge', title: 'The edge nobody crosses', line: 'A wall made of curves', cue: 'curious', beats: frontier },
  { id: 'animals', title: 'Gopher and Chinchilla', line: 'Bigger brain, or more reading?', cue: 'warm', beats: animals },
  { id: 'formula', title: 'One formula', line: 'Three numbers you can bet on', cue: 'curious', beats: formula },
  { id: 'reveal', title: 'Open it', line: 'Our own envelope', cue: 'tension', beats: reveal },
  { id: 'why', title: 'Why a line?', line: 'Where real pictures live', cue: 'curious', beats: why },
  { id: 'beads', title: 'Beads, tiles, sugar cubes', line: 'How much data fills a sheet?', cue: 'curious', beats: beads },
  { id: 'skills', title: 'Smooth score, sudden skill?', line: 'What the line can\'t tell you', cue: 'curious', beats: skills },
  { id: 'wall', title: 'Is there a wall?', line: 'Does the line go on forever?', cue: 'tension', beats: wall },
  { id: 'without', title: 'Take it out', line: 'No line. Now what?', cue: 'silence', beats: without },
  { id: 'law', title: 'You write the law', line: 'Two dots and a ruler', cue: 'wonder', open: { cam: 'study:sheet', night: true }, beats: yours },
];
