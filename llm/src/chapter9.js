// Chapter 9, Diffusion, as fifteen scenes, and the end of the film. A photographer's darkroom at night: static on an old
// TV, a tray in which every place is a picture, and a line with prints.
//
// Voice rules: STORY.md. The helpers and the fields are the same as in chapter1.js.
// The dots are moved by a small net that practised on the page's own code (mind9.js). The faces are ten real photographs, and
// the machine that draws them is the perfect one, written down instead of trained. Everything else is in facts.js.

import { album, CATS, CLOSE, KNOBS, makeArtist, makeCloud, makeNet, mean, messy, painter, SEEN, SPIRAL, static_, wander, young, YOUNG } from './mind9.js';
import { leaning, noiseAt } from './panels9.js';
import { CODE9 } from './programs9.js';
import * as D from './sets/sheets9.js';

const say = (text, o = {}) => ({ kind: 'say', text, ...o });
const now = (img, o) => ({ kind: 'photo', when: 'now', img, ...o });
const then = (img, o) => ({ kind: 'photo', when: 'then', img, ...o });
const dark = (b) => ({ night: true, tags: [], ...b });
const busy = (w) => ['study', 'darkroom'].includes(w.name) && !!w[w.name].s.busy;
const press = (label, act, hint, flag, solve) => ({ buttons: [{ label, act }], task: { hint, done: (r, s, c, w) => c[flag] && !busy(w), solve: (r, c, w) => ((c[flag] = true), solve?.(w, c)) } });

// The darkroom.
const dk = (o = {}) => (r, c, w) => w.darkroom.put(typeof o === 'function' ? o(c) : o);
// Something moves along when the button is pressed: the projector screen, or a walk in the tray.
const play = (label, hint, flag, o, p = {}) => ({
  set: (r, c, w) => (delete c[flag], w.darkroom.put({ ...o, k: p.from ?? 0 })),
  play: { flag, ...p },
  ...press(label, 'play9', hint, flag, (w) => w.darkroom.put({ ...o, k: p.to ?? 1 })),
});
// A crowd of dots walks home.
const flow = (label, hint, flag, make, { map = {}, ...q } = {}) => ({
  set: (r, c, w) => (delete c[flag], w.darkroom.put({ map: { ...map, cloud: make(c) } })),
  flow: { flag, make, ...q },
  ...press(label, 'flow9', hint, flag, (w, c) => w.darkroom.put({ map: { ...map, cloud: make(c).run() } })),
});
const landed = (make, map = {}) => dk((c) => ({ map: { ...map, cloud: make(c).run() } }));
// A picture comes up in the tray.
const develop = (label, hint, flag, make, q = {}) => ({
  set: (r, c, w) => (delete c[flag], w.darkroom.put({ sheet: STATIC, tv: q.tv, line: q.line })),
  draw: { flag, make, ...q },
  ...press(label, 'draw9', hint, flag, (w) => { w.darkroom.put({ tv: q.tv, line: q.line }); w.darkroom.draw(make(), { keep: q.keep, cap: q.cap }); w.darkroom.snap(); }),
});
const chalk = (draw) => (r, c, w) => w.study.put({ env: null, board: draw });
const shorter = (draw, n) => ({
  set: (r, c, w) => ((c.short = 0), w.study.put({ env: null, board: draw(0) })),
  buttons: [{ label: 'Shorter', act: 'shorter8' }],
  task: { hint: `Make it shorter, ${['', 'once', 'twice'][n]}`, done: (r, s, c) => c.short >= n, solve: (r, c, w) => ((c.short = n), w.study.put({ env: null, board: draw(n) })) },
  draw,
});

// Pictures, worked out the first time somebody looks at them. The album arrives together with the darkroom.
const once = (f) => { let v; return () => (v ||= album.length ? f() : null); };
const MESS = once(() => static_(5)), STATIC = once(() => static_(23).map((v) => v * 0.8));
const face = (k) => () => album[k], mixed = (k, t) => once(() => messy(album[k], MESS(), t));
const perfect = (seed, steps = 40) => () => makeArtist({ seed, steps });
const short = (seed, steps = 40) => () => makeArtist({ seed, steps, near: CLOSE, hi: 6 });
const drawn = (make) => once(() => make().run().x);
const NEW = [23, 38, 27, 12], HERO = drawn(short(23, 24)), NEWS = NEW.map((s) => drawn(short(s, 24)));
const FOX = 9, HUSKY = 7;
const FADE = [0, 0.15, 0.3, 0.45, 0.6, 0.75, 1].map((t) => ({ px: mixed(FOX, t), cap: `step ${t * 1000}` }));
// The steps of one drawing, as prints.
const HUSKY7 = [1, 2, 3, 4, 5, 6, 7].map((i) => { const get = once(() => { const a = makeArtist({ seed: 7, steps: 28 }); while (a.k < i * 4) a.step(); return a.view().slice(); }); return { px: get, cap: `step ${i * 4}` }; });
// One guess, on one print: the mess, the static it finds in it, and what is left.
const LESSON = [{ px: face(HUSKY), cap: 'photo' }, { px: MESS, cap: 'static' }, { px: mixed(HUSKY, 0.5), cap: 'both together' }];
const GUESS = [{ px: mixed(HUSKY, 0.5), cap: 'messy' }, { px: MESS, cap: 'its guess: this static' }, { px: mixed(HUSKY, 0.22), cap: 'a bit cleaner' }];

const SAME = [6, 7, 9, 5, 3, 2].map((k, i) => ({ px: face(k), cap: ['pug', 'husky', 'fox', 'terrier', 'bald cat', 'kitten'][i] + ', again' }));
const FRESH = NEWS.map((px) => ({ px, cap: 'new' }));

// The map. Every place in the tray is a picture with two dots.
const START = SPIRAL[86], WALK = wander(START, 60, 0.12, 351), END = WALK.at(-1);
const MANY = Array.from({ length: 34 }, (_, i) => [wander(END, 60, 0.10, 100 + i)]);
const CROWD = Array.from({ length: 24 }, (_, i) => [wander(SPIRAL[i * 5], 40, 0.16, 300 + i), ['rgba(201,162,255,.5)', 'rgba(255,210,63,.5)', 'rgba(76,201,255,.5)'][SPIRAL[i * 5][2]]]);
const PERFECT = (s) => ({ s, home: true });
const night = (o = {}) => () => makeCloud(painter(), { n: 300, ...o });
const EACH = [0, 1, 2];

// ---------------------------------------------------------------- scene 1
const staticScene = [
  dark(say('Static. What an old TV shows when nobody is sending anything.', { cam: 'darkroom:tv', cut: true, cue: 'silence', set: dk({ tv: 'static' }), next: 'Keep looking' })),
  dark(say('Every dot is a dice roll. There\'s no picture hiding in there. I checked.', { cam: 'darkroom:set', cue: 'silence', set: dk({ tv: 'static' }) })),
  dark(say('Now put that same static in a tray. And wait.', { cam: 'darkroom:tray', cue: 'tension', ...develop('Wait', 'Watch the tray', 'born9', short(23), { ms: 130, tv: 'static', end: 'impact' }) })),
  dark(say('Hello. Half fox, half jaguar. Nobody ever took this picture. Nobody could.', { cam: 'darkroom:side', cue: 'wonder', set: dk({ sheet: HERO, tv: 'static' }) })),
  now('flux', { line: 'This person was never born either. Same trick, bigger machine.', cue: 'silence' }),
  dark(say('Welcome to the darkroom. Photographers used to stand here and watch pictures come up out of nothing.', { cam: 'darkroom:wide', cut: true, cue: 'curious', set: dk({ sheet: HERO, tv: 'static' }) })),
  dark(say('But they had light on the paper first. We have dice. So where does the fox come from?', { cam: 'darkroom:corner', cue: 'tension', set: dk({ sheet: HERO, tv: 'static' }) })),
];

// ---------------------------------------------------------------- scene 2
const firstDot = [
  dark(say('We already have a machine that writes, word by word. So let it draw dot by dot.', { cam: 'darkroom:screen', cut: true, cue: 'curious', ...play('Draw', 'Let it draw', 'dots9', { screen: D.dotByDot }, { to: 0.45, ms: 3000 }) })),
  dark(say('One photo on your phone has 12 million dots. One wrong dot, and everything after it is built on a mistake.', { cam: 'darkroom:room', cue: 'tension', set: dk({ screen: D.dotByDot, k: 0.45 }) })),
  dark({
    kind: 'ways', cam: 'darkroom:wide', set: dk({ screen: D.dotByDot, k: 0.45 }), q: 'So how should a machine draw?',
    opts: [
      { t: 'All dots at once, in one go', r: 'Try it. “A cat.” Which cat? It hasn\'t decided.' },
      { t: 'Two machines that fight', r: 'Wild. And for six years, the best idea anybody had.', good: true },
      { t: 'Copy a photo it has seen', r: 'That\'s called a photo album.' },
    ],
  }),
  dark(say('All at once is worse than you think. It plays it safe, and mixes every cat it knows.', { cam: 'darkroom:screen', cue: 'curious', ...play('One cat, please', 'Ask for a cat', 'mush9', { screen: D.average }, { ms: 1800, end: 'thud' }) })),
  dark(say('Remember that grey ghost. It comes back tonight.', { cam: 'darkroom:room', cue: 'silence', set: dk({ screen: D.average }) })),
  dark(say('2014, a bar in Montreal. Friends ask Ian Goodfellow to help their computer make photos. He has a crazy idea.', { cam: 'darkroom:screen', cut: true, cue: 'warm', ...play('The idea', 'Look at the napkin', 'napkin9', { screen: D.napkin }, { ms: 3000, snd: 'step' }) })),
  dark(say('One machine forges. One hunts fakes. They make each other better.', { cam: 'darkroom:screen', cue: 'curious', ...play('Fight', 'Let them fight', 'duel9', { screen: D.duel }, { ms: 5200, snd: 'step', end: 'reveal' }) })),
  dark(say('He goes home, his girlfriend is asleep, he writes the code that night. “It worked the first time.”', { cam: 'darkroom:room', cue: 'triumph', set: dk({ screen: D.duel }) })),
  dark(say('But forgers get lazy. One fake fools the detective? Then it makes that one. Forever.', { cam: 'darkroom:line', cue: 'tension', set: dk({ line: Array.from({ length: 7 }, (_, i) => ({ px: face(0), cap: `cat no. ${i + 1}` })) }) })),
  dark(say('And the fight falls apart all the time. The way out came from somewhere else. From a drop of ink.', { cam: 'darkroom:corner', cue: 'silence', set: dk({}) })),
];

// ---------------------------------------------------------------- scene 3
const inkScene = [
  dark(say('A drop of ink. A glass of water. Don\'t stir.', { cam: 'darkroom:screen', cut: true, cue: 'silence', ...play('Let it fall', 'Drop the ink', 'ink9', { screen: D.ink }, { ms: 5200, snd: 'step', end: 'thud' }) })),
  dark(say('Every bit of ink got bumped around, at random. Destroying things takes no talent at all.', { cam: 'darkroom:room', cue: 'curious', set: dk({ screen: D.ink }) })),
  dark(say('Do it to a fox. Slide until nothing is left.', {
    cam: 'darkroom:tray', cue: 'tension', panels: ['noise9'],
    set: (r, c, w) => ((c.t9 = c.far9 = 0), w.darkroom.put({ sheet: () => album[FOX] && messy(album[FOX], MESS(), c.t9 || 0) })),
    task: { hint: 'Slide to 1,000', done: (r, s, c) => c.far9 >= 0.98, solve: (r, c, w) => ((c.t9 = c.far9 = 1), w.darkroom.redraw()) },
  })),
  dark(say('When exactly did the fox die? You can\'t say. No single step killed it.', { cam: 'darkroom:walk', cue: 'silence', set: dk({ line: FADE }) })),
  dark(say('And that\'s the opening. One step is so small that you could undo it. Almost.', { cam: 'darkroom:line', cue: 'wonder', set: dk({ line: FADE }) })),
  dark(say('2015, Stanford. Jascha Sohl-Dickstein asks: undo one little step, a thousand times. Isn\'t that drawing?', { cam: 'darkroom:wide', cue: 'curious', set: dk({ line: FADE }) })),
  dark(say('It works. Slowly, and the pictures are worse than the forger\'s. “I don\'t think at the time this was seen as exciting.”', { cam: 'darkroom:walk', cue: 'warm', set: dk({ line: FADE }) })),
  dark(say('It gathers dust for years. In 2020 Jonathan Ho, a student in Berkeley, gets it right. Forgers, watch out.', { cam: 'darkroom:corner', cue: 'triumph', set: dk({ line: FADE }) })),
  dark(say('First the destroying. Say it, then shorter.', { cam: 'study:chalk', cut: true, cue: 'curious', ...shorter(D.mix9, 2) })),
  dark(say('ᾱ says how much picture is left. It starts near 1 and ends near 0. That\'s the whole slider.', { cam: 'study:chalk', cue: 'wonder', set: chalk(D.mix9(2)) })),
  dark(say('Ruin one yourself.', { cam: 'study:wide', set: chalk(D.mix9(2)), code: CODE9.mess })),
];

// ---------------------------------------------------------------- scene 4
const guess = [
  dark(say('Now backwards. One photo, one sheet of static, and the two of them mixed.', { cam: 'darkroom:line', cut: true, cue: 'curious', set: dk({ line: LESSON }) })),
  dark({
    kind: 'ways', cam: 'darkroom:line', set: dk({ line: LESSON }), q: 'You show the machine the mixed one. What should it guess?',
    opts: [
      { t: 'The photo', r: 'You can. Jonathan Ho tried. The pictures came out worse.' },
      { t: 'The static you added', r: 'Yes. Sounds backwards. But find the static, take it away, and the photo is what\'s left.', good: true },
      { t: 'If it\'s a dog', r: 'It is. And you still can\'t draw one.' },
    ],
  }),
  dark(say('Mess in. Its guess of the static. Take a little of that away.', { cam: 'darkroom:line', cue: 'wonder', set: dk({ line: GUESS }) })),
  dark({ kind: 'ask', cam: 'darkroom:wide', set: dk({ line: GUESS }), tag: 'Homework', q: 'Somebody has to correct all these guesses. Who knows the right answer?', opts: ['Thousands of patient people', 'You do. You made the static', 'Another AI'], right: 1, replies: ['For 16,384 dots a picture? Poor people.', '', 'And who corrects that one?'], explain: 'You rolled the dice, so you kept the answer. Any photo on the internet is now homework. Nobody has to label anything.' }),
  dark(say('Marking the homework. You\'ve seen this one before.', { cam: 'study:chalk', cut: true, cue: 'curious', ...shorter(D.loss9, 2) })),
  dark(say('Guess, miss, square, nudge the knobs. The same as in chapter 1. It never changed.', { cam: 'study:chalk', cue: 'warm', set: chalk(D.loss9(2)) })),
  dark(say('Take the static away. In Python.', { cam: 'study:wide', set: chalk(D.loss9(2)), code: CODE9.clean })),
  dark(say('So there are two jobs. In training it sees real photos. When you use it, only static.', { cam: 'darkroom:screen', cut: true, cue: 'curious', ...play('Show both', 'Look at both', 'two99', { screen: D.twoWays }, { ms: 3200, end: 'reveal' }) })),
  dark(say('But why does that end in a face, and not in some other mess? For that you have to see the map.', { cam: 'darkroom:low', cue: 'tension', set: dk(() => ({ map: { cloud: makeCloud(painter(), { n: 300 }) } })) })),
];

// ---------------------------------------------------------------- scene 5
const map = [
  dark(say('Our faces have 16,384 dots. Nobody can imagine that. So take a camera with two.', {
    cam: 'darkroom:screen', cut: true, cue: 'curious', set: (r, c, w) => ((c.two9 = [0.6, -0.4]), w.darkroom.put({ screen: D.twoDots(() => c.two9) })),
  })),
  dark(say('Left dot, right dot. That\'s a place on a map. Make both of them white.', {
    cam: 'darkroom:tray', cue: 'curious', panels: ['two9'],
    set: (r, c, w) => ((c.two9 = [0, 0]), w.darkroom.put({ map: { raw: true, get box() { return c.two9 || [0, 0]; } } })),
    task: { hint: 'Make both dots white', done: (r, s, c) => c.two9?.[0] > 0.9 && c.two9?.[1] > 0.9, solve: (r, c, w) => ((c.two9 = [1, 1]), w.darkroom.redraw()) },
  })),
  dark(say('Every place in this tray is a picture. And nearly every place is rubbish.', { cam: 'darkroom:side', cue: 'silence', set: dk({ map: { raw: true, tiles: true } }) })),
  dark(say('Say the real photos, the good ones, lie on this curl. 120 of them.', { cam: 'darkroom:tray', cue: 'wonder', set: dk({ map: { raw: true, spiral: true } }) })),
  dark(say('With real pictures it\'s the same, in millions of directions. A thin curl of sense in a sea of static.', { cam: 'darkroom:low', cue: 'wonder', set: dk({ map: { raw: true, spiral: true } }) })),
  dark(say('Now add static to one. Each step goes anywhere. Like a drunk leaving a bar.', { cam: 'darkroom:tray', cue: 'warm', ...play('Off you go', 'Send it off', 'drunk9', { map: { raw: true, spiral: true, path: WALK } }, { ms: 3000, snd: 'step', end: 'thud' }) })),
  dark(say('Do it to all of them, and the curl is gone.', { cam: 'darkroom:tray', cue: 'tension', ...play('All of them', 'Send them all', 'drunks9', { map: { raw: true, spiral: 'parts', many: CROWD } }, { ms: 2600, snd: 'step', end: 'thud' }) })),
  dark(say('So “clean up the picture” really means: find the way back to the curl. In the dark.', { cam: 'darkroom:corner', cue: 'silence', set: dk({ map: { raw: true, spiral: 'parts', many: CROWD } }) })),
];

// ---------------------------------------------------------------- scene 6
const arrows = [
  dark(say('The drunk is lost at the red dot. Easy homework: undo the last step.', { cam: 'darkroom:tray', cut: true, cue: 'curious', set: dk({ map: { raw: true, spiral: true, path: WALK, aim: 'step' } }) })),
  dark(say('But that last step was a coin toss. It says nothing about home.', { cam: 'darkroom:side', cue: 'tension', set: dk({ map: { raw: true, spiral: true, path: WALK, aim: 'step' } }) })),
  dark(say('And lots of walks could have ended right here. From all over the place.', { cam: 'darkroom:tray', cue: 'curious', ...play('Show them', 'Show the walks', 'many9', { map: { raw: true, spiral: true, path: [END, END], many: MANY } }, { ms: 2400, end: 'reveal' }) })),
  dark({ kind: 'ask', cam: 'darkroom:tray', set: dk({ map: { raw: true, spiral: true, path: [END, END], many: MANY } }), tag: 'One guess', q: 'You may point one arrow. What do you do with all these walks?', opts: ['Follow the last step', 'Take the average', 'Pick one'], right: 1, replies: ['A coin toss.', '', 'Then you\'re as lost as he is.'], explain: 'Left cancels right, up cancels down. Whatever doesn\'t cancel points towards home.' }),
  dark(say('That\'s what guessing does on its own. Miss as little as possible, and you land on the average.', { cam: 'darkroom:tray', cue: 'triumph', set: dk({ map: { raw: true, spiral: true, path: WALK, aim: 'home' } }) })),
  dark(say('Average five walks.', { cam: 'darkroom:desk', set: dk({ map: { raw: true, spiral: true, path: WALK, aim: 'home' } }), code: CODE9.home })),
  dark(say('And don\'t ask about one step. Ask about the whole walk at once. Same arrow, a thousand times quicker to learn.', { cam: 'darkroom:side', cue: 'wonder', set: dk({ map: { raw: true, spiral: true, path: WALK, aim: 'home' } }) })),
  dark(say('Now one arrow for every place in the tray. Every single picture there could be.', { cam: 'darkroom:tray', cue: 'triumph', set: dk({ map: { spiral: true, field: PERFECT(0.45) } }) })),
  dark(say('A wind that blows towards real pictures. It has a name: [[score|the score]].', { cam: 'darkroom:low', cue: 'wonder', set: dk({ map: { spiral: true, field: PERFECT(0.45) } }) })),
];

// ---------------------------------------------------------------- scene 7
const clock = [
  dark(say('Small problem. Heavy static, and you\'re very far out. Which way?', { cam: 'darkroom:tray', cut: true, cue: 'curious', set: dk({ map: { spiral: true, field: PERFECT(3), clock: true } }) })),
  dark(say('From out here the curl is a crumb. Every arrow says: to the middle.', { cam: 'darkroom:side', cue: 'curious', set: dk({ map: { spiral: true, field: PERFECT(3), clock: true } }) })),
  dark(say('Hardly any static. Now the middle is wrong. Go to the nearest bit of curl.', { cam: 'darkroom:tray', cue: 'tension', set: dk({ map: { spiral: true, field: PERFECT(0.08), clock: true } }) })),
  dark({
    kind: 'ways', cam: 'darkroom:tray', set: dk({ map: { spiral: true, field: PERFECT(0.08), clock: true } }), q: 'Same place, two different arrows. How can one machine know both?',
    opts: [
      { t: 'Build a thousand machines', r: 'One for every step. Somebody pays that electricity bill.' },
      { t: 'Average the two arrows', r: 'Then it\'s wrong twice.' },
      { t: 'Tell it how much static there is', r: 'Yes. One more number going in. It\'s like telling it the time.', good: true },
    ],
  }),
  dark(say('Turn the static down yourself. Slowly. Something jumps.', {
    cam: 'darkroom:tray', cue: 'wonder', panels: ['time9'],
    set: (r, c, w) => ((c.u9 = c.seen9 = 0), w.darkroom.put({ map: { spiral: true, field: { home: true, s: () => noiseAt(c.u9 || 0) }, clock: () => noiseAt(c.u9 || 0) } })),
    task: { hint: 'Slide all the way', done: (r, s, c) => c.seen9 >= 0.95, solve: (r, c, w) => ((c.u9 = c.seen9 = 1), w.darkroom.redraw()) },
  })),
  dark(say('Middle, middle, middle. Then suddenly the curl wakes up. That\'s when a picture makes up its mind.', { cam: 'darkroom:low', cue: 'triumph', set: dk({ map: { spiral: true, field: PERFECT(0.35), clock: true } }) })),
  dark({ kind: 'ask', cam: 'darkroom:line', set: dk({ line: HUSKY7 }), tag: 'So', q: 'When it draws a face, what gets decided first?', opts: ['The whiskers', 'Where the head goes', 'All of it together'], right: 1, replies: ['In all that static? They\'d be gone in a second.', '', 'Look at the prints from left to right.'], explain: 'Heavy static only leaves the big shapes. Whiskers come last, when it\'s almost quiet. Like a painter.' }),
];

// ---------------------------------------------------------------- scene 8
const draws = [
  dark(say(`Enough theory. Here\'s a real one, on this page. ${KNOBS.toLocaleString('en-US')} knobs, all random. Look at its arrows.`, { cam: 'darkroom:tray', cut: true, cue: 'curious', set: (r, c, w) => ((c.net9 = makeNet(40, YOUNG.seed)), w.darkroom.put({ map: { spiral: true, field: { s: 0.35, net: () => c.net9 } } })) })),
  dark(say('Drunk arrows. Now give it homework: messy dots, guess the static.', {
    cam: 'darkroom:tray', cue: 'tension', panels: ['learn9'],
    set: (r, c, w) => (delete c.taught9, delete c.learn9, (c.net9 = makeNet(40, YOUNG.seed)), w.darkroom.put({ map: { spiral: true, field: { s: 0.35, net: () => c.net9 } } })),
    ...press('Let it practise', 'learn9', 'Let it practise', 'taught9', (w, c) => ((c.net9 = young()), (c.learn9 = { t: 1, seen: YOUNG.steps * YOUNG.batch, miss: 0.47 }), w.darkroom.redraw())),
  })),
  dark(say('Nobody told it about a curl. It only guessed static, 57,600 times.', { cam: 'darkroom:side', cue: 'wonder', set: (r, c, w) => ((c.net9 = young()), w.darkroom.put({ map: { spiral: true, field: { s: 0.35, net: () => c.net9 } } })) })),
  dark(say(`Same machine, after a longer night: ${(SEEN / 1e6).toFixed(1)} million guesses. Now 300 dots of pure static. Let go.`, { cam: 'darkroom:tray', cue: 'tension', panels: ['tally9'], ...flow('Let go', 'Let them go', 'home9', night({ steps: 64 }), { ms: 75 }) })),
  dark(say('They found it. A curl they never saw, out of dice.', { cam: 'darkroom:low', cue: 'triumph', set: landed(night({ steps: 64 })) })),
  dark(say('Now not two dots. 16,384. Same loop.', { cam: 'darkroom:tray', cue: 'silence', ...develop('Let go', 'Watch the tray', 'husky9', perfect(7, 28), { ms: 170, keep: 7, end: 'impact' }) })),
  dark(say('A dog. From static, in 28 little cleanings.', { cam: 'darkroom:line', cue: 'wonder', set: dk({ line: HUSKY7, sheet: face(HUSKY) }) })),
  dark(say('It learned to draw by watching things fall apart. That\'s [[diffusion|diffusion]].', { cam: 'darkroom:wide', cue: 'triumph', set: dk({ line: HUSKY7, sheet: face(HUSKY) }) })),
];

// ---------------------------------------------------------------- scene 9
const dice = [
  dark(say('I cheated a bit. After every cleaning, it rolls the dice and puts a little static back.', { cam: 'darkroom:corner', cut: true, cue: 'silence', set: dk({ tv: 'static' }) })),
  dark({ kind: 'vote', id: 'dice9', cam: 'darkroom:set', set: dk({ tv: 'static' }), tag: 'Honestly', q: 'You\'re cleaning a window. Would you throw a little mud back after every wipe?', opts: ['Of course not', 'If it helps?'], reply: ['Sensible. Then let\'s leave it out.', 'You\'re onto something. Let\'s leave it out anyway and see.'] }),
  dark(say('Same machine, same arrows. No dice.', { cam: 'darkroom:tray', cue: 'tension', panels: ['tally9'], ...flow('No dice', 'Let them go', 'pile9', night({ steps: 64, dice: false }), { ms: 75, end: 'thud' }) })),
  dark(say('All 300 on one little piece. Three quarters of the curl: empty.', { cam: 'darkroom:low', cue: 'silence', set: landed(night({ steps: 64, dice: false })) })),
  dark(say('Every arrow points at an average. Follow only averages, and you arrive at the average. Hello, ghost.', { cam: 'darkroom:line', cue: 'curious', set: dk({ line: [{ px: face(0), cap: 'a cat' }, { px: face(2), cap: 'a cat' }, { px: once(() => mean(CATS)), cap: 'the average cat' }] }) })),
  dark(say('With a big machine it looks like this: ask for a tree without the dice, get a sad smudge.', { cam: 'darkroom:line', cue: 'warm', set: dk({ line: [{ px: once(() => mean(CATS)), cap: 'the average cat' }] }) })),
  dark(say('The shake knocks every dot off the average and onto one real place. It\'s how it decides.', { cam: 'darkroom:tray', cue: 'triumph', panels: ['tally9'], ...flow('Dice back in', 'Roll again', 'back9', night({ steps: 64, seed: 12 }), { ms: 60 }) })),
  dark(say('Clean, shake, clean, shake.', { cam: 'darkroom:desk', set: landed(night({ steps: 64, seed: 12 })), code: CODE9.dice })),
];

// ---------------------------------------------------------------- scene 10
const thousand = [
  dark(say('2020. It draws better than the forger. One detail: the time.', { cam: 'darkroom:screen', cut: true, cue: 'curious', ...play('How long?', 'Look at the clock', 'hours9', { screen: D.bill }, { ms: 3200, end: 'impact' }) })),
  dark({
    kind: 'ways', cam: 'darkroom:room', set: dk({ screen: D.bill }), q: '1,000 careful little steps for every picture. How do you get that down?',
    opts: [
      { t: 'Just take bigger steps', r: 'With dice, a big step is a big shake. You land next to the curl.' },
      { t: 'Wait for faster chips', r: 'A thousand times faster? See you in twenty years.' },
      { t: 'Find a road without dice', r: 'But without dice they all piled up. Unless …', good: true },
    ],
  }),
  dark(say('Three people at Stanford, the same year. Same arrows, no dice, but only walk half as far.', { cam: 'darkroom:tray', cue: 'wonder', panels: ['tally9'], ...flow('Walk', 'Let them walk', 'half9', night({ steps: 16, mu: 0 }), { ms: 230 }) })),
  dark(say('16 steps, no dice, and the whole curl is there. How?', { cam: 'darkroom:low', cue: 'triumph', set: landed(night({ steps: 16, mu: 0 })) })),
  dark(say('The shaker runs too far, and the shake spreads them out again. Leave out both, and the crowd ends up the same.', { cam: 'darkroom:side', cue: 'curious', set: landed(night({ steps: 16, mu: 0 })) })),
  dark(say('A bonus: no dice, no surprise. The same static always gives the same picture. That number is called the seed.', { cam: 'darkroom:corner', cue: 'warm', set: dk({ line: [0, 1, 2].map(() => ({ px: HERO, cap: 'seed 23' })) }) })),
  dark(say('From 20 hours to maybe one. It\'s called [[ddim|DDIM]]. And that\'s why you get to wait seconds, not all day.', { cam: 'darkroom:wide', cue: 'triumph', set: dk({ line: [0, 1, 2].map(() => ({ px: HERO, cap: 'seed 23' })) }) })),
];

// ---------------------------------------------------------------- scene 11
const words = [
  dark(say('Lovely. It draws. But it draws what it wants. You never got to say anything.', { cam: 'darkroom:wide', cut: true, cue: 'silence', set: dk({ line: [23, 38, 27].map((s, i) => ({ px: NEWS[i], cap: 'nobody asked' })) }) })),
  dark(say('Words are lists of numbers. Pictures are lists of numbers. But “fox” and a fox have nothing in common.', { cam: 'darkroom:line', cue: 'curious', set: dk({ line: [{ px: face(FOX), cap: '“fox”?' }] }) })),
  now('openai_hq', { date: 'February 2021', big: '400 million', line: 'OpenAI collects pictures from the internet, each with the words somebody wrote under it.' }),
  dark(say('Two machines this time, but friends. One reads, one looks. The game: find your partner.', { cam: 'darkroom:screen', cut: true, cue: 'warm', ...play('Play', 'Let them play', 'twins9', { screen: D.twins }, { ms: 2600, end: 'reveal' }) })),
  dark(say('Partners pull together, strangers push apart. In the end, words and pictures share one map.', { cam: 'darkroom:room', cue: 'wonder', set: dk({ screen: D.twins }) })),
  dark(say('Now something odd. A man with a hat, minus the same man without it. Which word is closest?', { cam: 'darkroom:screen', cue: 'curious', ...play('Subtract', 'Do the sum', 'hat9', { screen: D.hat }, { ms: 2600, end: 'reveal' }) })),
  dark(say('Hat. Nobody taught it that sum. You can do maths with ideas.', { cam: 'darkroom:room', cue: 'triumph', set: dk({ screen: D.hat }) })),
  dark(say('They called it [[clip|CLIP]]. It can tell you what\'s in a picture. It can\'t draw a line. We know somebody who can.', { cam: 'darkroom:corner', cue: 'warm', set: dk({ screen: D.hat }) })),
];

// ---------------------------------------------------------------- scene 12
const listen = [
  dark(say('So give the painter one more thing to look at: your words. Same homework as before.', { cam: 'darkroom:tray', cut: true, cue: 'curious', ...flow('People, dogs, cats', 'Ask for all three', 'three9', night({ steps: 40, mu: 0, cls: EACH }), { map: { names: true }, ms: 90 }) })),
  dark(say('Each colour goes to its own part. It listens! In a tray with two dots.', { cam: 'darkroom:low', cue: 'triumph', set: landed(night({ steps: 40, mu: 0, cls: EACH }), { names: true }) })),
  dark(say('Now a big one, with real pictures.', { cam: 'darkroom:screen', cue: 'tension', set: dk({ screen: D.desert({ tree: 0 }) }) })),
  dark(say('Desert, yes. A shadow, yes. Whose shadow? It forgot the tree.', { cam: 'darkroom:room', cue: 'silence', set: dk({ screen: D.desert({ tree: 0, note: 'our drawing of what a real one did' }) }) })),
  dark(say('“Look like a real photo” pulls hard. “Look like my words” only whispers. They\'re one arrow, and you can\'t tell them apart.', { cam: 'darkroom:tray', cue: 'curious', set: dk({ map: { names: true, spiral: 'parts', field: { s: 0.25, net: painter } } }) })),
  dark(say('So ask twice. Once without the words. Once with. The difference is what your words did.', { cam: 'darkroom:tray', cue: 'wonder', set: dk({ map: { names: true, spiral: 'parts', field: { s: 0.25, net: painter, both: 1 } } }) })),
  dark(say('And now lean on that difference. Our quick learner, asked for dogs. Find the best push.', {
    cam: 'darkroom:tray', cue: 'tension', panels: ['push9'],
    set: (r, c, w) => ((c.push9 = 1), w.darkroom.put({ map: { names: true, spiral: true, cloud: leaning(1) } })),
    task: { hint: 'Get at least 75% real dogs', done: (r, s, c, w) => c.push9 > 1 && (w.darkroom.s.map?.cloud?.score(0.09).on || 0) >= 0.75, solve: (r, c, w) => ((c.push9 = 2), w.darkroom.put({ map: { names: true, spiral: true, cloud: leaning(2) } })) },
  })),
  dark(say('Push a little: better dogs, but fewer kinds. Push too hard, and they fly off the map.', { cam: 'darkroom:low', cue: 'silence', set: dk(() => ({ map: { names: true, spiral: true, cloud: leaning(4) } })) })),
  dark(say('Ask for the tree again. With a push.', { cam: 'darkroom:screen', cue: 'triumph', ...play('Push', 'Ask with a push', 'tree9', { screen: (g, w, h, s) => D.desert({ tree: s.k })(g, w, h, s) }, { ms: 1800, end: 'reveal' }) })),
  dark(say('Say it. Then shorter.', { cam: 'study:chalk', cut: true, cue: 'curious', ...shorter(D.push9, 2) })),
  dark(say('Every picture app you\'ve used does this. It\'s called [[guidance|guidance]], and w is the push.', { cam: 'study:chalk', cue: 'wonder', set: chalk(D.push9(2)) })),
  dark(say('Lean on it.', { cam: 'study:wide', set: chalk(D.push9(2)), code: CODE9.push })),
  dark(say('And push away from words? One Chinese video model ships with a whole list of what not to draw.', { cam: 'darkroom:screen', cut: true, cue: 'warm', ...play('Read the list', 'Read it', 'dont9', { screen: D.dont }, { ms: 3400, snd: 'type', end: 'ding' }) })),
  dark(say('Extra fingers. And “walking backwards”. Somebody had a very specific bad day.', { cam: 'darkroom:room', cue: 'warm', set: dk({ screen: D.dont }) })),
];

// ---------------------------------------------------------------- scene 13
const copy = [
  dark(say('Time for an awkward question. That dog from before. Where does it come from?', { cam: 'darkroom:tray', cut: true, cue: 'silence', set: dk({ sheet: face(HUSKY) }) })),
  dark(say('That painter is perfect. It knows ten photos and never misses. Let it draw six times.', {
    cam: 'darkroom:line', cue: 'tension', set: (r, c, w) => (delete c.six9, w.darkroom.put({ sheet: STATIC })),
    rolls: { seeds: [3, 7, 15, 24, 33, 20], flag: 'six9' },
    ...press('Draw six', 'rolls9', 'Let it draw', 'six9', (w) => w.darkroom.put({ line: SAME })),
  })),
  dark(say('All old photos. Dot for dot. A perfect painter is a copy machine.', { cam: 'darkroom:walk', cue: 'silence', set: dk({ line: [6, 7, 9, 5, 3, 2].map((k) => ({ px: face(k), cap: 'from the album' })) }) })),
  dark({ kind: 'ask', cam: 'darkroom:wide', set: dk({ line: [6, 7, 9, 5, 3, 2].map((k) => ({ px: face(k), cap: 'from the album' })) }), tag: 'Then why', q: 'Real ones do draw things nobody has photographed. What makes that possible?', opts: ['Imagination', 'They have more photos', 'They get it wrong'], right: 2, replies: ['It would be nice.', 'Then it copies from a bigger album.', ''], explain: 'They can\'t be perfect. Two people at Stanford showed one way it goes wrong: each bit of the picture mostly looks at its own neighbourhood.' }),
  dark(say('So make ours short-sighted. An ear doesn\'t know what the nose is doing.', {
    cam: 'darkroom:line', cue: 'tension', set: (r, c, w) => (delete c.new9, w.darkroom.put({ sheet: STATIC })),
    rolls: { seeds: NEW, near: CLOSE, flag: 'new9' },
    ...press('Draw again', 'rolls9', 'Let it draw', 'new9', (w) => w.darkroom.put({ line: FRESH })),
  })),
  dark(say('There\'s our fox-jaguar. Every bit is stolen. The animal is new. Its [[local|creativity]] is a mistake.', { cam: 'darkroom:walk', cue: 'triumph', set: dk({ line: NEWS.map((px) => ({ px, cap: 'new' })) }) })),
  dark(say('Sometimes it does copy. Researchers asked for the 350,000 most repeated pictures. 94 came out as good as identical.', { cam: 'darkroom:line', cue: 'silence', set: dk({ line: [{ px: face(6), cap: 'photo' }, { px: face(6), cap: 'drawn' }] }) })),
  dark(say('Getty, the photo agency, took one of these machines to court in London. In December 2026 it lost its appeal.', { cam: 'darkroom:corner', cue: 'tension', set: dk({ line: [{ px: face(6), cap: 'photo' }, { px: HERO, cap: 'drawn' }] }) })),
  dark({ kind: 'vote', id: 'copy9', cam: 'darkroom:line', set: dk({ line: [{ px: face(9), cap: 'photo' }, { px: face(4), cap: 'photo' }, { px: HERO, cap: 'drawn' }] }), tag: 'You\'re the judge', q: 'Two photographers. One machine. One new animal. Did it steal?', opts: ['Yes', 'No, it learned', 'Ask me again in ten years'], reply: ['Many artists agree, and some are in court right now.', 'Painters do look at paintings. Just not at billions of them.', 'The judges feel the same.'] }),
];

// ---------------------------------------------------------------- scene 14
const away = [
  dark(say('Now take it away. No static, no cleaning. Is that the end of AI pictures?', { cam: 'darkroom:wide', cut: true, cue: 'silence', set: dk({ white: true }), next: 'Lights on' })),
  now('dc_outside', { date: 'March 2025', big: '700 million', line: 'pictures from ChatGPT in one week. Half the internet turns itself into a Japanese cartoon.', cue: 'wonder' }),
  dark(say('And that one doesn\'t start from static. It draws in order, piece by piece. Yes. The idea we laughed at.', { cam: 'darkroom:screen', cut: true, cue: 'tension', ...play('Watch', 'Let it draw', 'again9', { screen: D.dotByDot }, { ms: 3000, end: 'impact' }) })),
  dark(say('Pieces instead of dots, and a huge machine. It listens better, too: it\'s the same one that reads your message.', { cam: 'darkroom:room', cue: 'curious', set: dk({ screen: D.dotByDot }) })),
  dark(say('Meanwhile others write like we draw. A whole page of mess, cleaned up at once.', { cam: 'darkroom:screen', cue: 'wonder', ...play('Write', 'Let it write', 'page9', { screen: D.pageAtOnce }, { ms: 4200, end: 'reveal' }) })),
  dark(say('One of them, Mercury, does over 1,100 bits of words a second. So its makers say.', { cam: 'darkroom:room', cue: 'curious', set: dk({ screen: D.pageAtOnce }) })),
  dark(say('And films? Those still come out of static. Every frame at once, so nobody\'s hat jumps around.', { cam: 'darkroom:screen', cue: 'wonder', ...play('Roll it', 'Roll the film', 'film9', { screen: D.film }, { ms: 3400, end: 'reveal' }) })),
  now('crowd', { date: 'March 2026', line: 'OpenAI announces the end of Sora, its video app. Six months old, and famous for its fakes.', cue: 'silence' }),
  dark({ kind: 'vote', id: 'film9', cam: 'darkroom:wide', cut: true, set: dk({ line: NEWS.map((px) => ({ px })) }), tag: 'Honest answer', q: 'You see a photo of something terrible. What\'s your first thought today?', opts: ['Oh no', 'Is that real?', 'Who made this?'], reply: ['Hold on to that. But check.', 'Ten years ago nobody asked that.', 'Best question of the three.'] }),
];

// ---------------------------------------------------------------- scene 15
const yours = [
  dark(say('One more. The last one. Out of static, all the way to a picture.', { cam: 'darkroom:desk', cut: true, cue: 'curious', set: dk({ sheet: HERO, line: NEWS.map((px) => ({ px })) }), code: CODE9.draw })),
  dark(say('You just drew something. By taking away what isn\'t it.', { cam: 'darkroom:walk', cue: 'triumph', set: dk({ sheet: HERO, line: NEWS.map((px) => ({ px })) }) })),
  dark(say('That\'s all nine. From one switch to this. Close your eyes for a second. A long one.', { cam: 'darkroom:wide', next: 'Close your eyes', set: dk({ sheet: HERO, line: NEWS.map((px) => ({ px })) }) })),
  { kind: 'flash', reel: 'draw', cue: 'silence', img: ['flux', 'jensen', 'gpu', 'amodei', 'hinton', 'cat', 'rosenblatt', 'cajal'] },
  dark(say('But I left something out. From the very beginning.', { cam: 'darkroom:corner', cut: true, cue: 'silence', set: dk({ tv: 'static' }) })),
  dark(say('You know every part now. Not one of them knows what a fox is. And still, there it is.', { cam: 'darkroom:side', cue: 'silence', set: dk({ sheet: HERO }) })),
  say('So. Same screen as on day one. Go on. Press send.', {
    chat: 'ready', cam: 'tower:chat', cut: true, tags: [], cue: 'curious',
    set: (r, c, w) => (delete c.sent, w.tower.chat({ n: 17, alone: true })),
    task: { hint: 'Press the round send button', done: (r, s, c) => c.sent },
  }),
  say('Same words, same speed. But you know what\'s going on in there. Every bit of it.', { chat: 'reply' }),
  {
    kind: 'vote', id: 'mind9', recall: 'mind', chat: 'done', tag: 'One last time', q: 'Is there something in there that understands you?', opts: ['Yeah, kind of', 'No, it just sounds like it', 'Honestly, no idea'],
    reply: (k, was) => (was === undefined ? 'Nobody can prove you wrong.' : k === was ? 'Still. After all nine. Nobody can prove you wrong.' : 'You changed your mind. That\'s called learning.'),
  },
  {
    kind: 'end', cue: 'silence', then: 'The end', sub: 'for now', next: 'Finish',
    lines: ['Switches. Knobs. A lot of guessing.', 'That\'s all there is in there.', 'Nobody knows why it\'s enough.', 'Maybe you\'ll find out.'],
  },
];

export const SCENES9 = [
  { id: 'static', title: 'Static', line: 'What are you looking at?', cue: 'silence', cold: 5, open: { cam: 'darkroom:wide', night: true }, beats: staticScene },
  { id: 'firstdot', title: 'Which dot first?', line: 'A ghost, a forger and a detective', cue: 'curious', beats: firstDot },
  { id: 'ink', title: 'A drop of ink', line: 'Destroying is easy', cue: 'silence', beats: inkScene },
  { id: 'guess', title: 'Guess the static', line: 'Homework that marks itself', cue: 'curious', beats: guess },
  { id: 'map', title: 'Two dots', line: 'A map of every picture', cue: 'wonder', beats: map },
  { id: 'arrows', title: 'The way home', line: 'What a hundred drunks know', cue: 'curious', beats: arrows },
  { id: 'clock', title: 'What time is it?', line: 'Something jumps', cue: 'tension', beats: clock },
  { id: 'draws', title: 'Let go', line: 'Out of dice, a dog', cue: 'tension', beats: draws },
  { id: 'dice', title: 'Mud on the window', line: 'Why put static back?', cue: 'silence', beats: dice },
  { id: 'thousand', title: 'A thousand steps', line: 'Who has 20 hours?', cue: 'tension', beats: thousand },
  { id: 'words', title: 'Man minus hat', line: 'Maths with ideas', cue: 'warm', beats: words },
  { id: 'listen', title: 'It forgot the tree', line: 'How hard can you push?', cue: 'tension', beats: listen },
  { id: 'copy', title: 'The copy machine', line: 'Where did that dog come from?', cue: 'silence', beats: copy },
  { id: 'away', title: 'Lights on', line: 'Take the static away', cue: 'silence', beats: away },
  { id: 'yours', title: 'You draw', line: 'The last picture', cue: 'wonder', open: { cam: 'darkroom:walk', night: true }, beats: yours },
];
