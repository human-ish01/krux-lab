// Chapter 8, Attention, as fifteen scenes. An old telephone exchange at night: words are callers, a cord is one word
// looking at another, and the cards that pile up are what a chat has to remember.
//
// Voice rules: STORY.md. The helpers and the fields are the same as in chapter1.js.
// The callers' little lists are made up by hand (mind8.js), the machine that learns "bank" is trained live, and the
// sizes of the big ones come from the book. Everything else is in facts.js.

import { DUCKS, FLAG, LOAN, listenerDone, makeListener, pc, shares, SIX, TELL, triangle, WANT } from './mind8.js';
import { CODE8 } from './programs8.js';
import * as D from './sets/sheets8.js';
import { goesOn } from './sets/sheets7.js';

const say = (text, o = {}) => ({ kind: 'say', text, ...o });
const now = (img, o) => ({ kind: 'photo', when: 'now', img, ...o });
const then = (img, o) => ({ kind: 'photo', when: 'then', img, ...o });
const dark = (b) => ({ night: true, tags: [], ...b });
const busy = (w) => ['study', 'exchange', 'lift'].includes(w.name) && !!w[w.name].s.busy;
const press = (label, act, hint, flag, solve) => ({ buttons: [{ label, act }], task: { hint, done: (r, s, c, w) => c[flag] && !busy(w), solve: (r, c, w) => ((c[flag] = true), solve?.(w, c)) } });

// The exchange. Rows ask, columns answer.
const ex = (o = {}) => (r, c, w) => w.exchange.put(typeof o === 'function' ? o(c) : o);
const only = (n, i, row) => Array.from({ length: n }, (_, k) => (k === i ? row : []));
const pull = (n, i, j) => only(n, i, Array.from({ length: n }, (_, k) => +(k === j)));
const six = (o = {}) => ({ words: SIX, ring: 5, ...o });
const VERY = only(6, 5, shares(WANT));
// The call board plays its drawing when the button is pressed.
const play = (label, hint, flag, draw, o = {}, p = {}) => ({
  set: (r, c, w) => (delete c[flag], w.exchange.put({ ...o, screen: draw, k: p.from ?? 0 })),
  play: { flag, ...p },
  ...press(label, 'play8', hint, flag, (w) => w.exchange.put({ ...o, screen: draw, k: p.to ?? 1 })),
});
// Cords grow when the button is pressed.
const wire = (label, hint, flag, o, q) => ({
  set: (r, c, w) => (delete c[flag], w.exchange.put(o)),
  wire: { flag, ...q },
  ...press(label, 'wire8', hint, flag, (w) => w.exchange.wire(q.m, { who: q.who, hot: q.hot, now: true })),
});
// Cards pile up when the button is pressed. One card is about 7 KB.
const cards = (label, hint, flag, from, n, plan, o = {}) => ({
  set: (r, c, w) => (delete c[flag], (c.plan8 = o.was || plan), w.exchange.put({ cards: from, screen: o.screen, k: 1 })),
  cards: { flag, n, plan, ...o.move },
  ...press(label, 'cards8', hint, flag, (w, c) => ((c.plan8 = plan), w.exchange.put({ cards: n, screen: o.screen, k: 1 }))),
});
const chalk = (draw) => (r, c, w) => w.study.put({ env: null, board: draw });
const shorter = (draw, n) => ({
  set: (r, c, w) => ((c.short = 0), w.study.put({ env: null, board: draw(0) })),
  buttons: [{ label: 'Shorter', act: 'shorter8' }],
  task: { hint: `Make it shorter, ${['', 'once', 'twice'][n]}`, done: (r, s, c) => c.short >= n, solve: (r, c, w) => ((c.short = n), w.study.put({ env: null, board: draw(n) })) },
  draw,
});
// The machine that learns whom "bank" should call: its cords and its answers, live.
const EAR = (c) => () => c.ear8;
const bankM = (c, S) => () => only(9, 4, c.ear8.ask(S).A);
const heard = (S = DUCKS, o = {}) => (r, c, w) => ((c.ear8 = listenerDone()), w.exchange.put({ words: S, m: bankM(c, S), who: 4, screen: D.bank(EAR(c), o) }));
const BLANK = Array.from({ length: 9 }, () => []);
// One of GPT-2's own operators, drawn as cords. Only which cords are strong is known from the book, not how strong.
const FLAGS = only(9, 2, [0.06, 0.80, 0.14]), LASTS = only(9, 8, [0, 0, 0.30, 0.04, 0.30, 0, 0.30, 0, 0.06]);
const both = [[], [], FLAGS[2], [], [], [], [], [], LASTS[8]];
const PAIRS = [[1], [0, 1], [0.1, 0.8, 0.1], [0, 0.1, 0.7, 0.2], [0, 0.2, 0.6, 0.1, 0.1], [0, 0, 0.1, 0.1, 0.7, 0.1], [0, 0.1, 0.4, 0, 0.4, 0, 0.1], [0, 0, 0, 0, 0.1, 0.1, 0.7, 0.1], [0, 0, 0.3, 0.04, 0.3, 0, 0.3, 0, 0.06]];

// ---------------------------------------------------------------- scene 1
const who = [
  dark(say('Six words. Six lifts. One of them knew something about another. So somebody made a call.', { cam: 'exchange:wide', cut: true, cue: 'silence', set: ex(), next: 'Who?' })),
  dark(say('Before phones could dial, a person sat here. You said a name. They plugged you in.', { cam: 'exchange:shelf', cue: 'curious', set: ex() })),
  dark(say('Our six words are the callers. And “very” is ringing. It wants to know: very what?', { cam: 'exchange:board', cue: 'tension', set: ex(six()) })),
  dark(say('You\'re the operator. Who should “very” talk to? Plug it in, up top.', {
    cam: 'exchange:board', cue: 'curious', panels: ['jack8'],
    set: (r, c, w) => {
      delete c.jack8; delete c.tries8;
      w.exchange.put(six({ who: 5, free: true }));
      w.exchange.onJack = (j) => { c.jack8 = j; w.exchange.wire(pull(6, 5, j), { who: 5, hot: [j] }); };
    },
    buttons: [{ label: 'Try one', act: 'plug8' }],
    task: { hint: 'Find the one that helps', done: (r, s, c, w) => c.jack8 === 3 && !busy(w), solve: (r, c, w) => ((c.jack8 = 3), w.exchange.wire(pull(6, 5, 3), { who: 5, hot: [3], now: true })) },
  })),
  dark(say('Wikipedia picks up. “People aren\'t sure about me.” And “very” knows how to go on.', { cam: 'exchange:cords', cue: 'triumph', set: ex(six({ m: pull(6, 5, 3), who: 5, hot: [3] })) })),
  dark(say('That call is the biggest idea in modern AI. But nobody sits here. So who does the plugging?', { cam: 'exchange:corner', cue: 'silence', set: ex(six({ m: pull(6, 5, 3), who: 5, hot: [3] })) })),
];

// ---------------------------------------------------------------- scene 2
const bank = [
  dark(say('Start with one word.', { cam: 'exchange:screen', cut: true, cue: 'silence', set: ex({ screen: D.plain(['bank']) }) })),
  dark({ kind: 'vote', id: 'bank8', cam: 'exchange:screen', set: ex({ screen: D.plain(['bank']) }), tag: 'Quick', q: 'What did you just see?', opts: ['A building with money', 'Grass next to a river'], reply: ['Most people do.', 'You need a holiday. Or just had one.'] }),
  then('cheque', { line: 'This is a bank.' }),
  now('sandiego', { line: 'So is this, down at the water. Same four letters.' }),
  dark(say('We met at the bank and … Still no idea, right?', { cam: 'exchange:screen', cut: true, cue: 'tension', ...play('And?', 'Read the rest', 'ducks8', D.plain(DUCKS, { lit: 8 }), {}, { ms: 1800, end: 'reveal' }) })),
  dark(say('Ducks. Four words later, one little word turned money into grass.', { cam: 'exchange:room', cue: 'wonder', set: ex({ screen: D.plain(DUCKS, { lit: 4 }) }) })),
  dark(say('But in chapter 2, every word got one card. One. What do you write on the card for “bank”?', { cam: 'exchange:drawers', cue: 'tension', set: ex({ cards: 10 }) })),
  dark({
    kind: 'ways', cam: 'exchange:wide', set: ex({ screen: D.plain(['bank']) }), q: 'One card, two meanings. Now what?',
    opts: [
      { t: 'Take the one people use most', r: 'Money, always. Then you feed ducks at the cash machine.' },
      { t: 'Two cards: bank 1, bank 2', r: 'And who picks the card? You just moved the problem.' },
      { t: 'Let it ask the words around it', r: 'Yes. Change the card after reading the room. But how do they talk?', good: true },
    ],
  }),
];

// ---------------------------------------------------------------- scene 3
const whispers = [
  dark(say('First idea: whisper. Every word tells the next one what it heard so far.', { cam: 'exchange:room', cut: true, cue: 'curious', set: ex({ screen: D.whisper(7), k: 0 }) })),
  dark(say('You played this as a kid. You know how it ends.', { cam: 'exchange:screen', cue: 'warm', ...play('Whisper', 'Pass it on', 'whisper8', D.whisper(7), {}, { ms: 3200, snd: 'step', end: 'thud' }) })),
  dark(say('Say each whisper keeps 75%. After seven of them, 13% of the river is left.', { cam: 'exchange:room', cue: 'silence', set: ex({ screen: D.whisper(7) }) })),
  then('sutskever', { date: '2014', line: 'Ilya Sutskever\'s team translates whole sentences like that. All of it squeezed into one list of numbers.', cue: 'curious' }),
  dark(say('It works! Then sentences get long, and other teams\' machines fall apart.', { cam: 'exchange:wide', cut: true, cue: 'tension', set: ex() })),
  then('classroom', { date: '2014', line: 'An intern in Montreal, Dzmitry Bahdanau, remembers school. When you translate, your eyes jump back to the word you need.', cue: 'wonder' }),
  dark(say('So he lets the machine look back too. Straight at the word. No whispering in between.', { cam: 'exchange:board', cut: true, cue: 'triumph', ...wire('Look back', 'Plug it straight in', 'straight8', { words: DUCKS, ring: 4 }, { m: pull(9, 4, 8), who: 4, hot: [8] }) })),
  dark(say('He calls it RNNSearch. His boss, Yoshua Bengio, adds a better word in one of the last drafts: [[attention]].', { cam: 'exchange:cords', cue: 'warm', set: ex({ words: DUCKS, m: pull(9, 4, 8), who: 4, hot: [8] }) })),
  then('computer_room', { date: '2017', line: 'Eight people at Google ask something rude: what if we drop the whispering completely?', cue: 'tension' }),
  dark(say('Only calls. They name the paper after a Beatles song: Attention Is All You Need.', { cam: 'exchange:wide', cut: true, cue: 'triumph', set: ex({ words: DUCKS, m: [[1], [.4, .6], [.1, .7, .2], [0, 0, .5, .5], [0, 0, 0, 0, .1, 0, 0, 0, .9], [0, .3, 0, 0, .4, .3], [.5, 0, 0, 0, 0, .2, .3], [0, 0, 0, 0, 0, 0, .7, .3], [0, 0, 0, 0, .2, 0, .7, .1]] }) })),
  dark(say('Over 250,000 papers have cited it. Most AI you can name runs on it. All eight have left Google.', { cam: 'exchange:corner', cue: 'silence', set: ex({ words: DUCKS, m: pull(9, 4, 8), who: 4 }) })),
];

// ---------------------------------------------------------------- scene 4
const asks = [
  dark(say('Back to our mystery. Nobody told “very” whom to call. So how does it find Wikipedia?', { cam: 'exchange:board', cut: true, cue: 'curious', set: ex(six()) })),
  dark(say('Like you find anybody at a party. You know what you want. They wear a name tag.', { cam: 'exchange:corner', cue: 'warm', set: ex(six()) })),
  dark(say('Every word wears four numbers: am I a thing, a name, doubtful, small? 0 is no, 2 is yes.', { cam: 'exchange:screen', cue: 'curious', set: ex({ screen: D.match(() => [0, 0, 0, 0]) }) })),
  dark(say('Now you say what “very” wants. Get it to pick Wikipedia, by a mile.', {
    cam: 'exchange:screen', cue: 'tension', panels: ['want8'],
    set: (r, c, w) => ((c.want8 = [0, 0, 0, 0]), w.exchange.put({ screen: D.match(() => c.want8) })),
    task: { hint: 'Get Wikipedia over 70%', done: (r, s, c) => !!c.want8 && shares(c.want8)[3] > 0.7, solve: (r, c, w) => ((c.want8 = [...WANT]), w.exchange.redraw()) },
  })),
  dark(say('No names, no pointing. “I want something doubtful.” And one tag matched.', { cam: 'exchange:room', cue: 'triumph', set: (r, c, w) => w.exchange.put({ screen: D.match(() => (c.want8?.some(Boolean) ? c.want8 : WANT)) }) })),
  dark(say('That match is an old friend. Say it. Then shorter.', { cam: 'study:chalk', cut: true, cue: 'curious', ...shorter(D.score8, 2) })),
  dark(say('Lamps times chord. Switches times knobs. And now: want times have. Always the same sum.', { cam: 'study:chalk', cue: 'wonder', set: chalk(D.score8(2)) })),
  dark(say('Write it for three words.', { cam: 'study:wide', set: chalk(D.score8(2)), code: CODE8.match })),
  dark({ kind: 'ask', cam: 'exchange:board', cut: true, set: ex(six({ m: VERY, who: 5, hot: [3] })), tag: 'Careful', q: 'In a real machine, who writes “I want something doubtful”?', opts: ['The engineers', 'Nobody. It\'s learned', 'The user'], right: 1, replies: ['They never choose a single number.', '', 'You typed a sentence. That\'s all.'], explain: 'Nobody. Those lists start as noise, and gradient descent shapes them. Mostly they mean nothing you could put in words.' }),
];

// ---------------------------------------------------------------- scene 5
const cake = [
  dark(say('Matches: 0, 2, 0, 6, 0, 0. So call the 6 and hang up on the rest?', { cam: 'exchange:screen', cut: true, cue: 'curious', set: ex({ screen: D.match(() => WANT) }) })),
  dark({
    kind: 'ways', cam: 'exchange:board', set: ex(six({ who: 5 })), q: 'Six matches. How does “very” split its attention?',
    opts: [
      { t: 'Only the winner', r: 'Then a tiny nudge changes nothing, or everything. Nothing to learn from.' },
      { t: 'Everybody equally', r: 'Then “of” counts as much as Wikipedia. That\'s just noise.' },
      { t: 'Shares: the best gets the most', r: 'Yes. Like a cake. Somebody gets a big piece, nobody gets zero.', good: true },
    ],
  }),
  dark(say('You know the trick from its bets: softmax. But look. 97% for one. It shouts everybody down.', { cam: 'exchange:screen', cue: 'tension', set: ex({ screen: D.loud(() => ({ want: WANT, by: 1 })) }) })),
  dark(say('So turn the volume down first: divide. Try a big number. Then try 2.', {
    cam: 'exchange:screen', cue: 'curious', panels: ['volume8'],
    set: (r, c, w) => ((c.by8 = 1), (c.tried8 = new Set()), w.exchange.put({ screen: D.loud(() => ({ want: WANT, by: c.by8 || 1 })) })),
    task: { hint: 'Try something above 6, then settle on 2', done: (r, s, c) => !!c.tried8?.has('soft') && c.by8 === 2, solve: (r, c, w) => ((c.by8 = 2), (c.tried8 = new Set(['soft', 'two'])), w.exchange.redraw()) },
  })),
  dark(say('Too loud: one word wins. Too soft: mush. 2 is just right. Why 2?', { cam: 'exchange:room', cue: 'curious', set: ex({ screen: D.loud(() => ({ want: WANT, by: 2 })) }) })),
  dark(say('Four numbers on a tag, and √4 is 2. Longer tags shout louder, so you turn them down more.', { cam: 'study:chalk', cut: true, cue: 'wonder', ...shorter(D.share8, 2) })),
  dark(say('Q is all the wants, K all the haves, stacked. A is every share at once.', { cam: 'study:chalk', cue: 'curious', set: chalk(D.share8(2)) })),
  dark(say('Cut the cake yourself.', { cam: 'study:wide', set: chalk(D.share8(2)), code: CODE8.share })),
];

// ---------------------------------------------------------------- scene 6
const tells = [
  dark(say('Lines are open: 75% Wikipedia, 10% reliability, 4% each for the rest.', { cam: 'exchange:board', cut: true, cue: 'curious', ...wire('Open the lines', 'Pull the cords', 'open8', six({ who: 5 }), { m: VERY, who: 5, hot: [3] }) })),
  dark(say('But nobody has said a word yet. A name tag isn\'t a message.', { cam: 'exchange:close', cue: 'silence', set: ex(six({ m: VERY, who: 5, hot: [3] })) })),
  dark(say('So every word gets a third list: what it tells you once you\'re connected.', { cam: 'exchange:screen', cue: 'curious', set: ex({ screen: D.message(TELL, shares(WANT)), k: 0 }) })),
  dark(say('Take 75% of what Wikipedia says, 10% of reliability, and so on. Stir.', { cam: 'exchange:screen', cue: 'tension', ...play('Listen in', 'Add up the messages', 'told8', D.message(TELL, shares(WANT)), {}, { ms: 3400, end: 'reveal' }) })),
  dark(say('0.76 doubt. It rode in with nothing. That\'s how the doubt got into “very”.', { cam: 'exchange:cords', cue: 'triumph', set: ex(six({ m: VERY, who: 5, hot: [3] })) })),
  dark(say('Three lists, three names: [[qkv|query, key, value]]. Want, have, tell.', { cam: 'study:chalk', cut: true, cue: 'warm', set: chalk(D.names8) })),
  dark(say('Now the whole night shift in one line. Shorter, twice.', { cam: 'study:chalk', cue: 'wonder', ...shorter(D.out8, 2) })),
  dark(say('Match. Share. Mix. That\'s it. That\'s the line that started all this.', { cam: 'study:chalk', cue: 'silence', set: chalk(D.out8(2)) })),
  dark({ kind: 'ask', cam: 'study:wide', set: chalk(D.out8(2)), tag: 'Training or inference?', q: 'The shares, 75% and 10%. When are they decided?', opts: ['In training, once', 'Fresh, for every sentence'], right: 1, replies: ['Then “bank” would call the ducks even in a money story.', ''], explain: 'Training sets three tables that make the lists. The shares are worked out new for every sentence you type. The text wires itself.' }),
];

// ---------------------------------------------------------------- scene 7
const peek = [
  dark(say('One problem. A machine that writes has only one job: guess the next word.', { cam: 'exchange:wide', cut: true, cue: 'curious', set: ex({ words: FLAG }) })),
  dark(say('In training it gets the whole sentence. And with these cords, “is” can simply call “red”.', { cam: 'exchange:board', cue: 'tension', ...wire('Call ahead', 'Let “is” call “red”', 'cheat8', { words: FLAG, ring: 3 }, { m: pull(9, 3, 4), who: 3, hot: [4], end: 'impact' }) })),
  dark(say('Perfect score. Learned nothing.', { cam: 'study:chalk', cut: true, cue: 'silence', set: chalk(D.mask8) })),
  dark({
    kind: 'ways', cam: 'exchange:board', cut: true, set: ex({ words: FLAG, m: pull(9, 3, 4), who: 3 }), q: 'How do you stop the cheating?',
    opts: [
      { t: 'Hide the end of the sentence', r: 'Then you train one word per sentence. The other eight are wasted.' },
      { t: 'Ask it nicely', r: 'It has no manners. It has a score.' },
      { t: 'Cut every cord that points right', r: 'Yes. Every word may only call back. Nine lessons from one sentence.', good: true },
    ],
  }),
  dark(say('Every row is a word asking. Every column, one answering. Colour is the share.', { cam: 'exchange:screen', cut: true, cue: 'curious', ...play('Fill it in', 'Fill the page', 'mask8', D.grid(FLAG, (i, j) => (PAIRS[i][j] || 0), { title: 'Who listens to whom', note: 'the empty\ncorner is\nthe future' }), {}, { ms: 3000, end: 'reveal' }) })),
  dark(say('A staircase. The top right corner stays dark. That\'s called a mask.', { cam: 'exchange:room', cue: 'warm', set: ex({ screen: D.grid(FLAG, (i, j) => (PAIRS[i][j] || 0), { title: 'Who listens to whom', note: 'the empty\ncorner is\nthe future' }) }) })),
  dark(say('Build the staircase.', { cam: 'exchange:desk', set: ex({ screen: D.grid(FLAG.slice(0, 4), (i, j) => (j <= i ? 0.8 : 0), { title: 'Who may look at whom' }) }), code: CODE8.mask })),
  dark({ kind: 'ask', cam: 'exchange:screen', set: ex({ screen: D.plain(DUCKS, { lit: 4 }) }), tag: 'Wait', q: '“Bank” had to look ahead, to the ducks. With a mask it can\'t. So who fixes it?', opts: ['Nobody. ChatGPT is lost', 'Later words look back at “bank”', 'It waits'], right: 1, replies: ['It does fine with ducks.', '', 'It can\'t wait. It has to answer now.'], explain: 'The next words look back and carry “bank” and “ducks” on together. Translators may look both ways: they already have the whole sentence.' }),
];

// ---------------------------------------------------------------- scene 8
const learns = [
  dark(say('We chose those lists by hand. A real one starts with noise. Can it find the ducks alone?', { cam: 'exchange:wide', cut: true, cue: 'curious', set: (r, c, w) => ((c.ear8 = makeListener()), w.exchange.put({ words: DUCKS, m: bankM(c, DUCKS), who: 4, screen: D.bank(EAR(c)) })) })),
  dark(say('A tiny machine, on this page. It reads “bank” and says: river or money? Right now, it guesses.', { cam: 'exchange:screen', cue: 'curious', set: (r, c, w) => ((c.ear8 = makeListener()), w.exchange.put({ words: DUCKS, m: bankM(c, DUCKS), who: 4, screen: D.bank(EAR(c)) })) })),
  dark(say('Every word gets 11%. Nobody matters. Now let it learn. We only tell it right or wrong.', {
    cam: 'exchange:pair', cue: 'tension', set: (r, c, w) => (delete c.heard8, (c.ear8 = makeListener()), w.exchange.put({ words: DUCKS, m: bankM(c, DUCKS), who: 4, screen: D.bank(EAR(c)) })),
    ...press('Let it learn', 'listen8', 'Let it learn', 'heard8', (w, c) => ((c.ear8 = listenerDone()), w.exchange.put({ words: DUCKS, m: bankM(c, DUCKS), who: 4, screen: D.bank(EAR(c)) }))),
  })),
  dark(say('One fat cord. Nobody ever said “look at the ducks”. It found out that ducks pay off.', { cam: 'exchange:board', cue: 'triumph', set: heard() })),
  dark(say('Change one word. Ducks out, loan in.', { cam: 'exchange:pair', cue: 'curious', set: heard(LOAN) })),
  dark(say('Same machine. Not one knob moved. New sentence, new wiring.', { cam: 'exchange:screen', cue: 'wonder', set: heard(LOAN) })),
  dark({ kind: 'ask', cam: 'exchange:screen', set: heard(DUCKS), tag: 'Guess', q: 'Cut the cords. “Bank” only hears itself. How often is it right?', opts: ['Never', 'Half the time', 'Still nearly always'], right: 1, replies: ['Even a coin is right sometimes.', '', 'From “bank” alone? You couldn\'t either.'], explain: 'About half. A coin flip. Everything it knew came over the wire.' }),
];

// ---------------------------------------------------------------- scene 9
const order = [
  dark(say('Now a dark little secret about this room. Dog bites man.', { cam: 'exchange:board', cut: true, cue: 'silence', set: ex({ words: ['dog', 'bites', 'man'], m: only(3, 1, [0.6, 0, 0.4]), who: 1 }) })),
  dark(say('Swap them.', { cam: 'exchange:board', cue: 'curious', ...wire('Man bites dog', 'Swap them', 'swap8', { words: ['man', 'bites', 'dog'], who: 1 }, { m: only(3, 1, [0.4, 0, 0.6]), who: 1 }) })),
  dark(say('Same tags, same matches, same mix. For “bites”, nothing changed at all.', { cam: 'exchange:screen', cue: 'tension', ...play('Compare', 'Compare them', 'bites8', D.bites, {}, { ms: 1400, end: 'thud' }) })),
  dark(say('One of these is a Tuesday. The other is a headline. It can\'t tell.', { cam: 'exchange:room', cue: 'warm', set: ex({ screen: D.bites }) })),
  dark({
    kind: 'ways', cam: 'exchange:wide', set: ex({ screen: D.bites }), q: 'It sees who is there, but not in what order. Fix it.',
    opts: [
      { t: 'Go back to whispering', r: 'That did know the order. And forgot the river.' },
      { t: 'Give every word a seat number', r: 'Yes. Write the place on the card itself. Then a match can feel it.', good: true },
      { t: 'Sort the words by the alphabet', r: 'Bites dog man. Now everybody is confused.' },
    ],
  }),
  dark(say('Seat numbers, mixed into every card. Now “man, first” and “man, last” are different callers.', { cam: 'exchange:screen', cue: 'triumph', ...play('Number them', 'Give them numbers', 'seat8', D.numbered, {}, { ms: 1200, end: 'reveal' }) })),
  dark(say('Its name: [[position|position]]. Without it, your favourite book is a bag of words.', { cam: 'exchange:room', cue: 'warm', set: ex({ screen: D.numbered }) })),
];

// ---------------------------------------------------------------- scene 10
const crowd = [
  dark(say('One operator, one question. But “flag” has many. Which flag? Doing what? What colour?', { cam: 'exchange:cords', cut: true, cue: 'curious', set: ex({ words: FLAG, m: FLAGS, who: 2, hot: [1] }) })),
  dark(say('So hire more. Each one gets his own lists, his own cords, his own obsession.', { cam: 'exchange:wide', cue: 'curious', set: ex({ words: FLAG, m: both }) })),
  dark(say('GPT-2, the small one: 12 operators on every floor, 12 floors. All of them, on nine words.', { cam: 'exchange:screen', cue: 'wonder', ...play('Show them all', 'Show all of them', 'all144', D.wall(12, 12, { title: '12 floors × 12 operators', sub: 'a drawing' }), {}, { ms: 3000, end: 'reveal' }) })),
  dark(say('144 little pages. Two of them we can read.', { cam: 'exchange:screen', cue: 'curious', set: ex({ screen: D.wall(12, 12, { title: '144 pages', sub: 'a drawing', pick: [24, 127] }) }) })),
  dark(say('Floor 3, first operator: “flag” calls “American”. Two words become one idea.', { cam: 'exchange:board', cut: true, cue: 'wonder', ...wire('Listen in', 'Watch “flag”', 'flag8', { words: FLAG, ring: 2 }, { m: FLAGS, who: 2, hot: [1] }) })),
  dark(say('Floor 11, number eight: the last word calls three at once. Flag. Red. White.', { cam: 'exchange:board', cue: 'tension', ...wire('Listen in', 'Watch “and”', 'last8', { words: FLAG, ring: 8 }, { m: LASTS, who: 8, hot: [2, 4, 6] }) })),
  dark({ kind: 'vote', id: 'blue8', cam: 'exchange:cords', set: ex({ words: FLAG, m: LASTS, who: 8, hot: [2, 4, 6] }), tag: 'You\'re the machine', q: 'Flag, red, white, and …', opts: ['blue', 'yellow', 'ducks'], reply: ['So does GPT-2.', 'Another flag, maybe.', 'You\'re still at the bank.'] }),
  dark(say('Blue. You can watch it collect the clues.', { cam: 'exchange:screen', cue: 'triumph', ...play('What does it say?', 'Let it answer', 'blue88', goesOn('blue', '', { lead: 'The American flag is red, white, and', px: 88 }), {}, { ms: 900 }) })),
  dark(say('It\'s called [[heads|multi-head attention]]. One operator is a head.', { cam: 'exchange:room', cue: 'warm', set: ex({ screen: D.wall(12, 12, { title: '144 heads', sub: 'a drawing', pick: [24, 127] }) }) })),
  dark(say('DeepSeek R1: 128 heads on each of 61 floors. 7,808 operators, for every word.', { cam: 'exchange:screen', cue: 'wonder', ...play('Show them', 'Show them all', 'all7808', D.wall(128, 61, { n: 1, title: '7,808', sub: 'one dot, one operator' }), {}, { ms: 2600, end: 'impact' }) })),
];

// ---------------------------------------------------------------- scene 11
const twice = [
  dark(say('Everybody calls everybody. Sounds friendly. Who pays the phone bill?', { cam: 'exchange:corner', cut: true, cue: 'silence', set: ex({ words: FLAG, m: PAIRS }) })),
  dark(say('Nine words: 81 matches. Make the text longer.', {
    cam: 'exchange:screen', cue: 'tension', panels: ['words8'],
    set: (r, c, w) => ((c.n8 = 9), w.exchange.put({ screen: D.square(() => c.n8 || 9) })),
    task: { hint: 'Go to 90 words', done: (r, s, c) => c.n8 >= 90, solve: (r, c, w) => ((c.n8 = 90), w.exchange.redraw()) },
  })),
  dark(say('10 times the words, 100 times the work.', { cam: 'exchange:room', cue: 'silence', set: ex({ screen: D.square(() => 90) }) })),
  dark(say('ChatGPT can hold a whole novel at once. Go on, do the sum.', { cam: 'exchange:screen', cue: 'tension', ...play('A whole novel', 'Work it out', 'novel8', D.potter, {}, { ms: 2600, end: 'impact' }) })),
  dark(say('10 billion. And then it writes one word, and starts all over.', { cam: 'exchange:screen', cue: 'silence', set: ex({ screen: D.again('all') }) })),
  dark(say('Look closer. Did “flag” change its mind because “blue” turned up?', { cam: 'exchange:screen', cue: 'curious', ...play('Compare', 'Compare with last time', 'same8', D.again('new'), {}, { ms: 2200, end: 'reveal' }) })),
  dark(say('No. It can only look back, and its past is the same. The mask just saved us.', { cam: 'exchange:room', cue: 'triumph', set: ex({ screen: D.again('new') }) })),
  dark({ kind: 'ask', cam: 'exchange:screen', set: ex({ screen: D.keep(false) }), tag: 'What do you keep?', q: 'For “blue” you need one new row. Which old lists can you throw away?', opts: ['The old questions', 'The old labels', 'The old messages'], right: 0, replies: ['', '“Blue” has to match with every label.', '“Blue” wants to hear every message.'], explain: 'The old words have asked. Done. But “blue” still has to check everybody\'s label and hear everybody\'s message. Keep K and V.' }),
  dark(say('That box of kept lists is the [[cache|KV cache]]. Do the bill again.', { cam: 'exchange:screen', cue: 'wonder', ...play('Draw both', 'Draw both bills', 'curves8', D.curves, {}, { ms: 2200, end: 'ding' }) })),
  dark(say('Count it, for a chat of 1,000 words.', { cam: 'exchange:desk', set: ex({ screen: D.curves }), code: CODE8.cache })),
  dark(say('That\'s why the first word takes a moment, and then it just flows. First it reads. Then it keeps.', { cam: 'exchange:corner', cue: 'warm', set: ex({ words: FLAG, m: LASTS, who: 8, hot: [2, 4, 6] }) })),
];

// ---------------------------------------------------------------- scene 12
const drawers = [
  dark(say('So we stopped working twice. We just write everything down. What could go wrong?', { cam: 'exchange:drawers', cut: true, cue: 'curious', set: ex({}) })),
  dark(say('A label and a message. For every operator, on every floor. Say it, then shorter.', { cam: 'study:chalk', cut: true, cue: 'curious', ...shorter(D.mem8, 2) })),
  dark(say('Now a machine the size of DeepSeek R1. One word comes in.', { cam: 'exchange:drawers', cut: true, cue: 'tension', panels: ['mem8'], ...cards('File one word', 'File one word', 'file8', 0, 570, 'all', { move: { ms: 4200, end: 'impact' } }) })),
  dark(say('4 MB. That\'s a photo. For one word. For “the”.', { cam: 'exchange:floor', cue: 'silence', panels: ['mem8'], set: (r, c, w) => ((c.plan8 = 'all'), w.exchange.put({ cards: 570 })) })),
  now('gpu', { big: '400 GB', line: 'A novel-long chat. To fetch again for every new word. One of these chips holds 192.' }),
  now('toilet_paper', { date: '2026', line: 'Everybody wants memory chips. This year\'s phones got about 14% dearer, one forecast says.', who: 'IDC, February 2026' }),
  dark({
    kind: 'ways', cam: 'exchange:floor', cut: true, set: ex({ cards: 570 }), q: 'Cards everywhere. For one word. What do you do?',
    opts: [
      { t: 'All operators share one set of notes', r: '128 times smaller! But now they all see the same thing. It gets dumber.' },
      { t: 'Groups of eight share', r: 'The big Llama 3 does that. Eight times smaller, a little dumber.' },
      { t: 'Forget the start of the chat', r: 'You\'ve met people like that. You didn\'t enjoy it.' },
      { t: 'Find a better way to write notes', r: 'That\'s the one nobody had. Until 2024.', good: true },
    ],
  }),
  dark(say('Share more, get dumber. For years, that was the deal.', { cam: 'exchange:screen', cut: true, cue: 'tension', ...play('See the deals', 'Show the deals', 'deal8', D.bill(['all', 'eight', 'one'], { note: 'less to remember, but every step makes it a bit worse' }), {}, { ms: 1600, end: 'thud' }) })),
];

// ---------------------------------------------------------------- scene 13
const fifty = [
  now('hangzhou', { date: 'January 2025', line: 'A small company in Hangzhou gives away a model nearly as good as the famous ones. DeepSeek R1.', cue: 'silence' }),
  now('jensen', { date: '27 January 2025', big: '−$589 billion', line: 'Nvidia, in one day. The biggest one-day loss any company ever had, up to then.' }),
  dark(say('Part of the secret was seven months old. June 2024, one paper, one idea about notes.', { cam: 'exchange:drawers', cut: true, cue: 'curious', set: ex({ cards: 570 }) })),
  dark(say('Your doctor doesn\'t write a different file for every nurse. One short note. Everyone reads it their way.', { cam: 'exchange:drawers', cue: 'warm', set: ex({ cards: 570 }) })),
  dark(say('One note per word: 576 numbers. And every operator gets his own glasses.', { cam: 'exchange:screen', cue: 'wonder', ...play('Show me', 'Watch the note', 'mla8', D.glasses, {}, { ms: 3600, end: 'reveal' }) })),
  dark(say('Sharing without everybody seeing the same. And who invents the shorthand? Training does.', { cam: 'exchange:room', cue: 'triumph', set: ex({ screen: D.glasses }) })),
  dark(say('Now file that word again.', { cam: 'exchange:drawers', cue: 'tension', panels: ['mem8'], ...cards('Use the short note', 'File it the new way', 'short8', 570, 10, 'note', { was: 'all', move: { ms: 2600, end: 'reveal' } }) })),
  dark(say('From cards everywhere to just ten. Check the sum.', { cam: 'exchange:desk', set: ex({ cards: 10, screen: D.bill(['all', 'eight', 'one', 'note']) }), code: CODE8.notes })),
  dark({ kind: 'ask', cam: 'exchange:drawers', set: ex({ cards: 10 }), tag: 'Hold on', q: 'Every operator now has to unfold the note first. Isn\'t that extra work?', opts: ['Yes. That\'s the price', 'No. You can fold it into the question'], right: 1, replies: ['It looks that way. Look at the next board.', ''], explain: 'Don\'t unfold a thousand notes. Change the one question instead.' }),
  dark(say('Move the brackets. The glasses slide into the question, once, before anybody asks.', { cam: 'study:chalk', cut: true, cue: 'wonder', ...shorter(D.trick8, 2) })),
  dark(say('[[mla|57 times less]] to remember. The whole new model answers about six times faster than their last one. And in their own tests, a bit better. Not worse.', { cam: 'exchange:wide', cut: true, cue: 'triumph', set: ex({ cards: 10, screen: D.bill(['all', 'eight', 'one', 'note']) }) })),
];

// ---------------------------------------------------------------- scene 14
const cut = [
  dark(say('Now take it out. All of it. Cut every cord.', { cam: 'exchange:board', cut: true, cue: 'silence', set: ex({ words: SIX, m: PAIRS.slice(0, 5).concat([VERY[5]]) }), next: 'Cut them' })),
  dark(say('Six words that never met. “very” hears “very”.', { cam: 'exchange:board', cue: 'silence', set: ex({ words: SIX }) })),
  dark(say('Our little machine without cords. Nothing else changed.', { cam: 'exchange:screen', cue: 'tension', set: heard(DUCKS, { deaf: true }) })),
  dark(say('Same answer for ducks and loans. Half right, by luck. No attention, no meaning.', { cam: 'exchange:room', cue: 'silence', set: heard(DUCKS, { deaf: true }) })),
  dark({ kind: 'vote', id: 'need8', cam: 'exchange:wide', set: ex(), tag: 'So', q: 'Is attention really all you need?', opts: ['Yes', 'No', 'It needs a rest'], reply: ['About half of a transformer isn\'t attention. Just saying.', 'You\'re in good company.', 'So do we all.'] }),
  now('dc_inside', { date: '2025', line: '“I\'m explicitly now exploring and looking for the next big thing.”', who: 'Llion Jones, one of the eight' }),
  dark(say('Some went back to whispering, with better memory. Many new models mix: mostly whispers, a few floors of calls.', { cam: 'exchange:cords', cut: true, cue: 'curious', set: ex({ words: FLAG, m: LASTS, who: 8, hot: [2, 4, 6] }) })),
  dark(say('One lab, MiniMax, tried the mix, then went back to calls everywhere. Long puzzles needed them.', { cam: 'exchange:corner', cue: 'tension', set: ex({ words: FLAG, m: PAIRS }) })),
  dark(say('And do the cords show why it answered? 2019: “Attention is not explanation.” Months later: “Attention is not not explanation.”', { cam: 'exchange:screen', cue: 'warm', set: ex({ screen: D.wall(12, 12, { title: 'So what does it all mean?', sub: 'a drawing', pick: [24, 127] }) }) })),
  dark(say('Real papers. Real titles. Nobody has won yet.', { cam: 'exchange:room', cue: 'warm', set: ex({ screen: D.wall(12, 12, { title: 'So what does it all mean?', sub: 'a drawing', pick: [24, 127] }) }) })),
];

// ---------------------------------------------------------------- scene 15
const yours = [
  dark(say('Last call of the night. The whole operator, start to end. Wire it.', { cam: 'exchange:desk', cut: true, cue: 'curious', set: ex(six({ m: VERY, who: 5, hot: [3], screen: D.message(TELL, shares(WANT)) })), code: CODE8.head })),
  dark(say('So who told it? You did.', { cam: 'exchange:cords', cue: 'triumph', set: ex(six({ m: VERY, who: 5, hot: [3] })) })),
  dark(say('You know every part of a chat machine now. Really. Close your eyes for a second.', { cam: 'exchange:wide', next: 'Close your eyes', set: ex(six({ m: VERY, who: 5, hot: [3] })) })),
  { kind: 'flash', reel: 'calls', cue: 'silence', img: ['cheque', 'sandiego', 'sutskever', 'classroom', 'gpu', 'hangzhou', 'jensen'] },
  dark(say('But I left something out. All of this only works because a sentence has a next word.', { cam: 'exchange:corner', cut: true, cue: 'silence', set: ex() })),
  dark(say('So ask it for a cat. Not the word. A picture of one.', { cam: 'exchange:screen', cue: 'tension', set: ex({ screen: D.dots(0) }) })),
  dark({ kind: 'vote', id: 'dot8', cam: 'exchange:screen', set: ex({ screen: D.dots(0) }), tag: 'You draw', q: 'Which dot comes first?', opts: ['Top left', 'The nose', 'There is no first'], reply: ['And what colour is it? You don\'t know the cat yet.', 'Whose nose? There\'s no face yet.', 'Then what is the next word?'] }),
  dark(say('Nobody draws like that. And yet, these days, it draws.', { cam: 'exchange:screen', cue: 'silence', ...play('Watch', 'Look closely', 'noise8', D.dots(1), {}, { ms: 2600, end: 'impact' }) })),
  {
    kind: 'end', cue: 'silence', then: 'Chapter 9', sub: 'It draws', next: 'Find out',
    lines: ['It starts with nothing but static.', 'And it doesn\'t draw the cat.', 'It finds it.'],
  },
];

export const SCENES8 = [
  { id: 'who', title: 'Who told it?', line: 'Somebody made a call', cue: 'silence', cold: 5, open: { cam: 'exchange:board', night: true }, beats: who },
  { id: 'bank', title: 'The bank', line: 'One word, two places', cue: 'curious', beats: bank },
  { id: 'whispers', title: 'Whispers', line: 'What\'s left at the end?', cue: 'curious', beats: whispers },
  { id: 'asks', title: 'What do you want?', line: 'How strangers find each other', cue: 'curious', beats: asks },
  { id: 'cake', title: 'Cut the cake', line: 'Who gets how much?', cue: 'tension', beats: cake },
  { id: 'tells', title: 'What did it say?', line: 'The line is open', cue: 'wonder', beats: tells },
  { id: 'peek', title: 'No peeking', line: 'A perfect score, and nothing learned', cue: 'tension', beats: peek },
  { id: 'learns', title: 'It finds the ducks', line: 'Nobody told it where to look', cue: 'curious', beats: learns },
  { id: 'order', title: 'Dog bites man', line: 'What did we forget?', cue: 'silence', beats: order },
  { id: 'crowd', title: 'The night shift', line: 'How many operators?', cue: 'wonder', beats: crowd },
  { id: 'twice', title: 'The phone bill', line: 'Never ask twice', cue: 'tension', beats: twice },
  { id: 'drawers', title: 'Out of drawers', line: '4 MB for one word', cue: 'tension', beats: drawers },
  { id: 'fifty', title: 'The short note', line: 'What scared Wall Street?', cue: 'silence', beats: fifty },
  { id: 'cut', title: 'Cut the cords', line: 'Is it all you need?', cue: 'silence', beats: cut },
  { id: 'wired', title: 'You wire it', line: 'One operator, four lines', cue: 'wonder', open: { cam: 'exchange:cords', night: true }, beats: yours },
];
