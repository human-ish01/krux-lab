// Chapter 4, Deep Learning, as thirteen scenes. A magic trick: one straight cut, and a star. The
// scissors never turn. The folds do the work, and an AI is the same trick.
//
// Voice rules: STORY.md. The helpers and the fields are the same as in chapter1.js.
// The sheets on the table are folded by real knobs, trained by border.js (here, live) or by tools/folds
// (the big ones). The numbers come from there and from facts.js.

import { CODE4 } from './programs4.js';
import { BEST, DEAD, RED } from './panels4.js';

const say = (text, o = {}) => ({ kind: 'say', text, ...o });
const now = (img, o) => ({ kind: 'photo', when: 'now', img, ...o });
const then = (img, o) => ({ kind: 'photo', when: 'then', img, ...o });
const dark = (b) => ({ night: true, ...b });
// One button, one flag. `solve` puts the stage where the button would have left it.
const press = (label, act, hint, flag, solve) => ({ buttons: [{ label, act }], task: { hint, done: (r, s, c, w) => c[flag] && !busy(w), solve: (r, c, w) => ((c[flag] = true), solve(w, c)) } });
const busy = (w) => ['theatre', 'lift'].includes(w.name) && w[w.name].s.busy;

// Ways to lay the map on the table.
const flat = (o) => ({ on: 'map', light: 'work', map: { ...o } });
const cut = { up: 1, lie: 1, wash: 1, edge: 1 }, through = { up: 1, wash: 1, edge: 1 };
const TIP = [0.85, 0.35, 0.12];

// ---------------------------------------------------------------- scene 1
const trick = [
  dark(say('This town again. One straight line got 66%. Then you gave it one extra row, and the line bent.', {
    cam: 'town:line', cut: true, tags: [], cue: 'silence', set: (r, c, w) => (w.town.forget(), w.town.put({ line: 1, tint: 0 }), w.town.train([], 420), w.town.snap()), next: 'Who bent it?',
  })),
  dark(say('For that, we have to go to the theatre. Sit anywhere. You\'re the only one here.', { cam: 'theatre:wide', cut: true, tags: [], cue: 'curious', set: (r, c, w) => w.theatre.put({ on: 'plain' }) })),
  dark(say('One sheet of paper. One pair of scissors. You get one cut, and it has to be straight. Make me a star.', {
    cam: 'theatre:table', tags: [], set: (r, c, w) => (delete c.cut1, w.theatre.put({ on: 'plain', light: 'work' })),
    ...press('Cut it', 'cutPlain', 'Make your one cut', 'cut1', (w) => (w.theatre.cut(), w.theatre.snap())),
  })),
  dark(say('Two pieces of paper. Lovely. Not a star.', { cam: 'theatre:table', tags: [], set: (r, c, w) => c.cut1 && w.theatre.s.on === 'plain' || (w.theatre.put({ on: 'plain', light: 'work' }), w.theatre.cut(), w.theatre.snap()) })),
  dark({
    kind: 'ways', cam: 'theatre:table', tags: [], q: 'One straight cut. How do you get a star?',
    opts: [
      { t: 'Cut slower', r: 'Slower. Still straight.' },
      { t: 'Smaller scissors', r: 'Small scissors. Small disappointment.' },
      { t: 'Leave the scissors. Touch the paper', r: 'Now you\'re thinking like a magician.', good: true },
    ],
  }),
  dark(say('Same paper. Same scissors. But this time, fold it first.', {
    cam: 'theatre:sheet', tags: [], cue: 'curious', set: (r, c, w) => ((c.folded = 0), w.theatre.put({ on: 'star', light: 'work' })),
    buttons: [{ label: 'Fold it', act: 'foldStar' }], task: { hint: 'Fold it, four times', done: (r, s, c) => c.folded >= 4, solve: (r, c, w) => ((c.folded = 4), w.theatre.put({ on: 'star', light: 'work', fold: 4 })) },
  })),
  dark(say('Now your cut. Only one. And still straight.', {
    cam: 'theatre:packet', tags: [], cue: 'tension', set: (r, c, w) => (delete c.cut2, w.theatre.folded >= 4 || w.theatre.put({ on: 'star', light: 'work', fold: 4 })),
    ...press('Cut it', 'cutStar', 'Make your one cut', 'cut2', (w) => (w.theatre.cut(), w.theatre.snap())),
  })),
  dark(say('Watch closely.', {
    cam: 'theatre:sheet', tags: [], cue: 'silence', set: (r, c, w) => (delete c.opened, w.theatre.put({ on: 'star', light: 'work', fold: 4, cutAt: 2 })),
    ...press('Open it', 'openStar', 'Open it', 'opened', (w) => (w.theatre.open(), w.theatre.snap())),
  })),
  dark(say('A star. One straight cut. The scissors never turned.', { cam: 'theatre:top', tags: [], cue: 'wonder', set: (r, c, w) => c.opened && w.theatre.s.on === 'star' || w.theatre.put({ on: 'star', light: 'work', fold: 4, cutAt: 2, openAt: 1 }) })),
  // The title card comes in here.
  then('houdini', { date: '1922', line: 'Harry Houdini put this trick in a book. Star and all.', who: 'Harry Houdini' }),
  now('demaine', { date: '1998', line: 'Then a 17-year-old, his dad and his professor asked: what else can one cut make? The answer: anything with straight sides.', who: 'Erik Demaine, that teenager, years later' }),
  dark({ kind: 'ask', cam: 'theatre:top', cut: true, tags: [], set: (r, c, w) => w.theatre.put({ on: 'star', light: 'work', fold: 4, cutAt: 2, openAt: 1 }), tag: 'Magician', q: 'So who made the star?', opts: ['The scissors', 'The folds'], right: 1, replies: ['Exactly.', 'All the scissors did was go straight.'], explain: 'The cut is boring. The folds are the magic.' }),
  dark(say('Here\'s why I\'m telling you this. The last thing every AI does is one straight cut.', { cam: 'theatre:map', tags: [], cue: 'curious', set: (r, c, w) => (w.theatre.put(flat({ wash: 1, edge: 1 })), w.theatre.tilt(TIP)) })),
  dark(say('One. Straight. That\'s all its last row can do. ChatGPT, too. So who does the folding?', { cam: 'theatre:map', tags: [], cue: 'tension', set: (r, c, w) => (w.theatre.put(flat({ wash: 1, edge: 1 })), w.theatre.tilt(TIP)) })),
];

// ---------------------------------------------------------------- scene 2
const yesmen = [
  dark(say('Here\'s one row. It takes the whole town, and tips it. Like this.', {
    cam: 'theatre:side', cut: true, tags: [], cue: 'curious', set: (r, c, w) => (delete c.tipped, w.theatre.put(flat()), w.theatre.tilt(TIP)),
    ...press('Tip it', 'tipIt', 'Tip it', 'tipped', (w) => (w.theatre.look(through), w.theatre.snap())),
  })),
  dark(say('Above the table, it says Belgium. Below the table, the Netherlands. Where it cuts the table, there\'s your line.', { cam: 'theatre:side', tags: [], set: (r, c, w) => (w.theatre.put(flat(through)), w.theatre.tilt(TIP)) })),
  dark(say('Not good enough? Then add a row. And another. Pile them up.', {
    cam: 'theatre:side', tags: [], panels: ['rows'], cue: 'tension', set: (r, c, w) => ((c.rows = 1), w.theatre.put(flat(through)), w.theatre.tilt(TIP)),
    buttons: [{ label: 'Add rows', act: 'addRows' }], task: { hint: 'Get to a hundred rows', done: (r, s, c) => c.rows >= 100, solve: (r, c, w) => ((c.rows = 100), w.theatre.tilt([-0.45, 0.8, -0.2])) },
  })),
  dark({ kind: 'ask', cam: 'theatre:side', tags: [], panels: ['rows'], set: (r, c, w) => ((c.rows = 100), w.theatre.put(flat(through)), w.theatre.tilt([-0.45, 0.8, -0.2])), tag: 'Magician', q: 'A hundred rows. Still one flat sheet. Why?', opts: ['A hundred isn\'t enough', 'Tip a flat thing, it stays flat', 'The paper is too thick'], right: 1, replies: ['Every single time.', 'Tip a flat thing as often as you like. It stays flat.'], explain: 'Tip it a hundred times. You could have tipped it once.' }),
  now('crowd', { line: 'It\'s like asking a hundred people who all just agree with the last one. You asked one person.' }),
  dark(say('Don\'t trust me. Row one: times 2, plus 1. Row two: times 3, plus 4. Do both.', {
    cam: 'theatre:easel', cut: true, tags: [], cue: 'curious', set: (r, c, w) => w.theatre.put({ on: 'map', card: 'squash', light: 'dim' }),
    buttons: [{ label: 'Squash them', act: 'shorterCard' }], task: { hint: 'Squash them, twice', done: (r, s, c, w) => w.theatre.s.short >= 2, solve: (r, c, w) => w.theatre.put({ on: 'map', card: 'squash', short: 2, light: 'dim' }) },
  })),
  dark(say('6x + 7. The second row did nothing. One row could have done it alone.', { cam: 'theatre:easel', tags: [], set: (r, c, w) => w.theatre.put({ on: 'map', card: 'squash', short: 2, light: 'dim' }) })),
  dark(say('Try it with a million rows. It always squashes down to one tip, and one lift.', { cam: 'theatre:easel', tags: [], set: (r, c, w) => w.theatre.put({ on: 'map', card: 'squash', short: 3, light: 'dim' }) })),
  dark(say('Don\'t trust the card either. Make the computer say it.', { cam: 'theatre:easel', tags: [], set: (r, c, w) => w.theatre.put({ on: 'map', card: 'squash', light: 'dim' }), code: CODE4.collapse })),
  dark(say('So rows alone are worth nothing. Something has to happen in between.', { cam: 'theatre:stage', cut: true, tags: [], cue: 'tension', set: (r, c, w) => (w.theatre.put(flat(through)), w.theatre.tilt(TIP)) })),
];

// ---------------------------------------------------------------- scene 3
const table = [
  dark(say('Look again. Half of your sheet went under the table. What if it wasn\'t allowed to?', {
    cam: 'theatre:side', cut: true, tags: [], cue: 'curious', set: (r, c, w) => (delete c.pushed4, w.theatre.put(flat({ up: 1 })), w.theatre.tilt(TIP)),
    ...press('Push it onto the table', 'pressDown', 'Push it onto the table', 'pushed4', (w) => (w.theatre.look({ lie: 1 }), w.theatre.snap())),
  })),
  dark(say('There. That\'s a fold. That tiny move is the whole secret.', { cam: 'theatre:side', tags: [], cue: 'wonder', set: (r, c, w) => c.pushed4 && w.theatre.s.on === 'map' || (w.theatre.put(flat({ up: 1, lie: 1 })), w.theatre.tilt(TIP)) })),
  dark(say('Your turn. Three knobs. Put the fold on the red thread.', {
    cam: 'theatre:map', tags: [], panels: ['crease'], set: (r, c, w) => (w.theatre.put(flat({ up: 1, lie: 1, lines: [1, 0, 0, 0] })), w.theatre.tilt([0.9, 0, 0.5]), w.theatre.thread(RED)),
    task: { hint: 'Put the fold on the red thread', done: (r, s, c, w) => w.theatre.off < 0.13, solve: (r, c, w) => w.theatre.tilt(RED) },
  })),
  dark(say('Nice. Now say out loud what the table did to it. Then say it shorter.', {
    cam: 'theatre:easel', cut: true, tags: [], cue: 'curious', set: (r, c, w) => w.theatre.put({ on: 'map', card: 'bend', light: 'dim' }),
    buttons: [{ label: 'Shorter', act: 'shorterCard' }], task: { hint: 'Make it shorter, three times', done: (r, s, c, w) => w.theatre.s.short >= 3, solve: (r, c, w) => w.theatre.put({ on: 'map', card: 'bend', short: 3, light: 'dim' }) },
  })),
  dark(say('Tip it. Lift it. If it\'s under zero, zero. You can read that now.', { cam: 'theatre:easel', tags: [], cue: 'wonder', set: (r, c, w) => w.theatre.put({ on: 'map', card: 'bend', short: 3, light: 'dim' }) })),
  dark(say('And in Python, it\'s even shorter.', { cam: 'theatre:side', cut: true, tags: [], set: (r, c, w) => (w.theatre.put(flat({ up: 1 })), w.theatre.tilt(TIP)), code: CODE4.bend })),
  dark(say('It has a very scary name. Rectified linear unit. Friends call it [[relu|ReLU]]. It\'s one “if”.', { cam: 'theatre:side', tags: [], set: (r, c, w) => (w.theatre.put(flat({ up: 1, lie: 1 })), w.theatre.tilt(TIP)) })),
  then('computer_room', { date: '1969', line: 'Kunihiko Fukushima used it in Japan. And for about forty years, almost nobody else cared.' }),
  now('gtx580', { big: '6 times', line: 'Then somebody raced it against the smooth bend everyone was using. The sharp fold learned six times faster.' }),
];

// ---------------------------------------------------------------- scene 4
const three = [
  dark(say('One fold isn\'t a town, though. So take three sheets. Everybody gets their own fold.', { cam: 'theatre:three', cut: true, tags: [], cue: 'curious', set: (r, c, w) => (w.theatre.put({ on: 'three', light: 'work' }), w.theatre.train([3], 600, { seed: BEST }), w.theatre.snap()) })),
  dark(say('Now stretch them, turn some over, and add up their heights. Three folds, one sheet.', {
    cam: 'theatre:three', tags: [], set: (r, c, w) => (delete c.added, w.theatre.put({ on: 'three', light: 'work' }), w.theatre.train([3], 600, { seed: BEST }), w.theatre.snap()),
    ...press('Add them up', 'addThree', 'Add them up', 'added', (w) => (w.theatre.put(flat({ ...cut, lines: [1, 0, 0, 0] })), w.theatre.train([3], 600, { seed: BEST }), w.theatre.snap())),
  })),
  dark(say('Where it sticks out of the table, it says Belgium. Three folds. 81% right.', { cam: 'theatre:low', tags: [], panels: ['folds'], cue: 'wonder', set: (r, c, w) => c.added && w.theatre.s.on === 'map' || (w.theatre.put(flat({ ...cut, lines: [1, 0, 0, 0] })), w.theatre.train([3], 600, { seed: BEST }), w.theatre.snap()) })),
  dark(say('So more folds is better? Go on, then. It learns them right here.', {
    cam: 'theatre:map', tags: [], panels: ['folds'], cue: 'tension', set: (r, c, w) => (delete c.wide64, w.theatre.put(flat(cut)), w.theatre.train([3], 600, { seed: BEST }), w.theatre.snap()),
    buttons: [{ label: '8 folds', act: 'row8' }, { label: '16', act: 'row16' }, { label: '64', act: 'row64' }],
    task: { hint: 'Try 64 folds', done: (r, s, c, w) => c.wide64 && !w.theatre.s.busy, solve: (r, c, w) => ((c.wide64 = true), w.theatre.train([64], 2000), w.theatre.snap()) },
  })),
  dark(say('Then in 1989 a mathematician called George Cybenko proved something wild.', { cam: 'theatre:easel', cut: true, tags: [], cue: 'wonder', set: (r, c, w) => w.theatre.put({ on: 'map', card: 'proof', light: 'dim' }) })),
  dark(say('So that\'s it? One row, and just make it wider? Let\'s see.', {
    cam: 'theatre:prints', cut: true, tags: [], cue: 'curious', set: (r, c, w) => ((c.dealt = 0), w.theatre.put({ on: 'prints', light: 'work' })),
    buttons: [{ label: 'Wider', act: 'dealOne' }], task: { hint: 'Go wider, until it runs out', done: (r, s, c, w) => c.dealt >= w.theatre.prints, solve: (r, c, w) => ((c.dealt = 9), w.theatre.deal(9), w.theatre.snap()) },
  })),
  dark(say('Eight times wider. Two percent better. Somebody once tried a hundred thousand folds. It still missed bits.', { cam: 'theatre:prints', tags: [], set: (r, c, w) => w.theatre.s.dealt >= 3 || (w.theatre.put({ on: 'prints', light: 'work' }), w.theatre.deal(9), w.theatre.snap()) })),
  dark({ kind: 'ask', cam: 'theatre:easel', cut: true, tags: [], set: (r, c, w) => w.theatre.put({ on: 'map', card: 'proof', light: 'dim' }), tag: 'Read the small print', q: 'The proof says one row is enough. What did it forget to tell you?', opts: ['How many folds', 'How to find them', 'Both'], right: 2, replies: ['Both. It just says they exist.', 'That, and the other one.'], explain: 'It exists. That\'s all it promises.' }),
  dark(say('It\'s like: “your perfect match exists.” Proven. No name. No address. No phone number.', { cam: 'theatre:easel', tags: [], cue: 'warm', set: (r, c, w) => w.theatre.put({ on: 'map', card: 'proof', short: 2, light: 'dim' }) })),
];

// ---------------------------------------------------------------- scene 5
const again = [
  dark(say('Forget the town for a minute. Take a fresh sheet. Fold it in half. Six times.', {
    cam: 'theatre:sheet', cut: true, tags: [], panels: ['half'], cue: 'warm', set: (r, c, w) => ((c.halved = 0), w.theatre.put({ on: 'half', light: 'work' })),
    buttons: [{ label: 'Fold it', act: 'foldHalf' }], task: { hint: 'Fold it six times', done: (r, s, c) => c.halved >= 6, solve: (r, c, w) => ((c.halved = 6), w.theatre.put({ on: 'half', light: 'work', fold: 6 })) },
  })),
  dark(say('Now poke one hole in it. Just one.', {
    cam: 'theatre:square', tags: [], cue: 'tension', set: (r, c, w) => (delete c.poked, w.theatre.put({ on: 'half', light: 'work', fold: 6 })),
    ...press('Poke it', 'pokeIt', 'Poke one hole', 'poked', (w) => w.theatre.poke()),
  })),
  dark({ kind: 'ask', cam: 'theatre:square', tags: [], set: (r, c, w) => w.theatre.put({ on: 'half', light: 'work', fold: 6, hole: 1 }), tag: 'Magician', q: 'One hole. Open it up. How many now?', opts: ['1', '12', '64'], right: 2, replies: ['Somebody has done this before.', 'Oh, you\'re going to like this.'], explain: 'Open it and count.' }),
  dark(say('Go on.', {
    cam: 'theatre:sheet', tags: [], cue: 'silence', set: (r, c, w) => (delete c.unhalved, w.theatre.put({ on: 'half', light: 'work', fold: 6, hole: 1 })),
    ...press('Open it', 'openHalf', 'Open it', 'unhalved', (w) => (w.theatre.open(), w.theatre.snap())),
  })),
  dark(say('Sixty-four. You made six folds and one hole. The paper did the rest.', { cam: 'theatre:top', tags: [], cue: 'wonder', set: (r, c, w) => c.unhalved && w.theatre.s.on === 'half' || w.theatre.put({ on: 'half', light: 'work', fold: 6, hole: 1, openAt: 1 }) })),
  dark(say('Same six folds, side by side? You get seven strips. That\'s all.', { cam: 'theatre:map', tags: [], cue: 'curious', set: (r, c, w) => (w.theatre.put(flat({ lines: [1, 0, 0, 0], shards: 1 })), w.theatre.strips(6)) })),
  dark(say('One fold doubles it. The next one doubles all of that. Write it down.', {
    cam: 'theatre:easel', cut: true, tags: [], set: (r, c, w) => w.theatre.put({ on: 'half', card: 'pow', light: 'dim' }),
    buttons: [{ label: 'Shorter', act: 'shorterCard' }], task: { hint: 'Make it shorter, three times', done: (r, s, c, w) => w.theatre.s.short >= 3, solve: (r, c, w) => w.theatre.put({ on: 'half', card: 'pow', short: 3, light: 'dim' }) },
  })),
  dark(say('Side by side, folds add. One after another, they multiply. Remember that. It\'s worth billions.', { cam: 'theatre:easel', tags: [], cue: 'wonder', set: (r, c, w) => w.theatre.put({ on: 'half', card: 'pow', short: 3, light: 'dim' }) })),
  dark({ kind: 'vote', id: 'tall', cam: 'theatre:sheet', cut: true, tags: [], set: (r, c, w) => w.theatre.put({ on: 'half', light: 'work' }), tag: 'Place your bet', q: 'This sheet is thin. A tenth of a millimetre. Fold it 42 times. How tall?', opts: ['Up to my knee', 'As tall as a mountain', 'Past the Moon'], reply: ['Brave. Let\'s fold.', 'Sounds crazy already. Let\'s fold.', 'Come on. Seriously? Let\'s fold.'] }),
];

// ---------------------------------------------------------------- scene 6
const FOLD = (label, act, hint, to, back) => ({ buttons: [{ label, act }], task: { hint, done: (r, s, c) => c.height >= to, solve: (r, c, w) => ((c.height = to), back(w)) } });
const moonTrip = [
  dark(say('Seven, eight, nine, ten. It\'s getting hard to bend.', {
    cam: 'theatre:stack', cut: true, tags: [], panels: ['height'], cue: 'curious', set: (r, c, w) => ((c.height = 6), w.theatre.put({ on: 'half', light: 'work', fold: 6 })),
    ...FOLD('Fold it', 'foldTen', 'Get to ten folds', 10, (w) => w.theatre.put({ on: 'half', light: 'work', fold: 10 })),
  })),
  dark(say('Ten folds. As tall as your hand is wide. We\'ll need a bigger room.', { cam: 'theatre:stack', tags: [], panels: ['height'], set: (r, c, w) => ((c.height = 10), w.theatre.put({ on: 'half', light: 'work', fold: 10 })) })),
  dark(say('Seventeen folds. That white block next to the church? That\'s your paper.', { cam: 'town:tower', cut: true, tags: [], panels: ['height'], cue: 'wonder', set: (r, c, w) => ((c.height = 17), w.town.forget(), w.town.put({ line: 0, tint: 0 }), w.town.tower(13.1), w.town.snap()) })),
  dark(say('Two more. Just two.', {
    cam: 'town:tower', tags: [], panels: ['height'], set: (r, c, w) => ((c.height = 17), w.town.forget(), w.town.put({ line: 0, tint: 0 }), w.town.tower(13.1)),
    ...FOLD('Fold it', 'foldTown', 'Fold it twice', 19, (w) => w.town.tower(52.4)),
  })),
  dark(say('Now four more.', {
    cam: 'town:tower', tags: [], panels: ['height'], cue: 'tension', set: (r, c, w) => ((c.height = 19), w.town.forget(), w.town.put({ line: 0, tint: 0 }), w.town.tower(52.4)),
    ...FOLD('Fold it', 'foldTown', 'Fold it four times', 23, (w) => w.town.tower(838.9)),
  })),
  now('burj', { big: '839 metres', line: 'Twenty-three folds. Taller than the tallest building on Earth.' }),
  dark(say('Thirty folds. 107 kilometres. This is space.', { cam: 'earth:tower', cut: true, tags: [], panels: ['height'], cue: 'wonder', set: (r, c, w) => ((c.height = 30), w.earth.put({ only: true, bets: false, tint: false }), w.earth.tower(107.4)) })),
  dark(say('Thirty-seven. Longer than the whole Earth is wide.', { cam: 'moon:leave', cut: true, tags: [], panels: ['height'], set: (r, c, w) => ((c.height = 37), w.moon.put({ km: 13744 }), w.moon.snap()) })),
  dark(say('And this is how far away the Moon really is. That tiny dot. Five folds to go.', {
    cam: 'moon:gap', tags: ['earth', 'moon'], panels: ['height'], cue: 'tension', set: (r, c, w) => ((c.height = 37), w.moon.put({ km: 13744 })),
    ...FOLD('Fold it', 'foldMoon', 'Fold it five times', 42, (w) => w.moon.put({ km: 439805 })),
  })),
  dark(say('Forty-two folds. You didn\'t reach the Moon. You overshot it.', { cam: 'moon:home', cut: true, tags: [], panels: ['height'], cue: 'triumph', set: (r, c, w) => ((c.height = 42), w.moon.put({ km: 439805 }), w.moon.snap()) })),
  dark({ kind: 'vote', id: 'tall2', recall: 'tall', cam: 'moon:moon', tags: [], set: (r, c, w) => (w.moon.put({ km: 439805 }), w.moon.snap()), tag: 'Same question', q: 'A tenth of a millimetre. Folded 42 times. How tall?', opts: ['Up to my knee', 'As tall as a mountain', 'Past the Moon'], reply: (k, before) => (k === 2 ? (before === 2 ? 'You knew. You actually knew.' : 'You\'ll never look at paper the same way.') : 'Look out of the window again.') }),
  dark(say('Don\'t believe the pictures. Count it.', { cam: 'moon:moon', tags: [], set: (r, c, w) => w.moon.put({ km: 0 }), code: CODE4.moon })),
  now('toilet_paper', { date: '2002', line: 'Real paper gives up at twelve. A high-school student proved it, with 1.2 kilometres of toilet paper.', who: 'Britney Gallivan, California. Still the record' }),
  dark(say('But numbers never get too thick to fold. So let\'s go back to our town.', { cam: 'theatre:stage', cut: true, tags: [], cue: 'curious', set: (r, c, w) => (w.theatre.put(flat()), w.theatre.net('deep')) })),
];

// ---------------------------------------------------------------- scene 7
const rows4 = [
  dark(say('128 folds, all in one row. It learned where to put every one. 93%.', { cam: 'theatre:map', cut: true, tags: [], panels: ['pieces'], cue: 'curious', set: (r, c, w) => ((c.deep = 0), w.theatre.put(flat({ lines: [1, 0, 0, 0], shards: 1 })), w.theatre.net('wide')) })),
  dark(say('Same 128 folds. But now in four small rows. Each row folds what the last one already folded.', {
    cam: 'theatre:map', tags: [], panels: ['pieces'], cue: 'tension', set: (r, c, w) => ((c.deep = 1), w.theatre.put(flat({ lines: [1, 0, 0, 0] })), w.theatre.net('deep')),
    buttons: [{ label: 'Fold it again', act: 'nextRow' }], task: { hint: 'Fold it, all four rows', done: (r, s, c) => c.deep >= 4, solve: (r, c, w) => ((c.deep = 4), w.theatre.look({ lines: [1, 1, 1, 1], shards: 1 }), w.theatre.snap()) },
  })),
  dark(say('Come closer. Every line in here is straight. Every piece is flat. Nothing is round.', { cam: 'theatre:crumbs', tags: [], cue: 'wonder', set: (r, c, w) => ((c.deep = 4), w.theatre.put(flat({ lines: [1, 1, 1, 1], shards: 1 })), w.theatre.net('deep')) })),
  dark(say('And now, the trick. One cut. Straight. The table is your scissors.', {
    cam: 'theatre:low', tags: [], cue: 'silence', set: (r, c, w) => (delete c.cut4, w.theatre.put(flat({ lines: [0.4, 0.4, 0.4, 0.4] })), w.theatre.net('deep')),
    ...press('Cut it', 'cutTown', 'Cut it', 'cut4', (w) => (w.theatre.look({ ...cut, lines: [0, 0, 0, 0] }), w.theatre.snap())),
  })),
  dark(say('Belgium. Islands and all. 98%, with 128 folds. A thousand in one row couldn\'t do that.', { cam: 'theatre:map', tags: [], cue: 'triumph', set: (r, c, w) => (w.theatre.put(flat(cut)), w.theatre.net('deep')) })),
  dark(say('And here\'s the real place. It goes round houses. Through gardens.', { cam: 'town:spots', cut: true, tags: [], cue: 'wonder', set: (r, c, w) => (w.town.tower(0), w.town.put({ line: 1, tint: 0 }), w.theatre.show(w.town)) })),
  dark(say('Nobody told it where to fold. It started as rubbish. Then blame walked back, 40,000 times. Watch.', {
    cam: 'theatre:map', cut: true, tags: [], panels: ['learning'], cue: 'curious', set: (r, c, w) => (delete c.grown, w.theatre.put(flat(cut)), w.theatre.net('deep', 0)),
    ...press('Let it learn', 'growDeep', 'Let it learn', 'grown', (w) => w.theatre.net('deep')),
  })),
  dark(say('Now write down what you just did. In plain words first.', {
    cam: 'theatre:easel', cut: true, tags: [], set: (r, c, w) => w.theatre.put({ on: 'map', card: 'deep', light: 'dim' }),
    buttons: [{ label: 'Shorter', act: 'shorterCard' }], task: { hint: 'Make it shorter, twice', done: (r, s, c, w) => w.theatre.s.short >= 2, solve: (r, c, w) => w.theatre.put({ on: 'map', card: 'deep', short: 2, light: 'dim' }) },
  })),
  dark(say('Not smart. Not mysterious. Just: fold it, then fold it again. [[deep|Deep learning]].', { cam: 'theatre:easel', tags: [], cue: 'wonder', set: (r, c, w) => w.theatre.put({ on: 'map', card: 'deep', short: 2, light: 'dim' }) })),
  now('webb', { line: 'Folding is a good trick. This telescope was too big for its rocket. So they folded it.' }),
  now('brain', { line: 'So is this. Your brain is too big for your head.', who: 'Somebody\'s real brain' }),
];

// ---------------------------------------------------------------- scene 8
const luck = [
  dark(say('I haven\'t told you the ugly part. Folds are fussy. This time, all three ended up down here, under the table.', { cam: 'theatre:three', cut: true, tags: [], cue: 'silence', set: (r, c, w) => (w.theatre.put({ on: 'three', light: 'work', map: { lie: 0 } }), w.theatre.train([3], 600, { seed: DEAD }), w.theatre.snap()) })),
  dark(say('Push them up onto it, and look. Flat everywhere. No slope, so no blame. They will never move again.', { cam: 'theatre:three', tags: [], set: (r, c, w) => (w.theatre.s.on === 'three' || (w.theatre.put({ on: 'three', light: 'work', map: { lie: 0 } }), w.theatre.train([3], 600, { seed: DEAD }), w.theatre.snap()), w.theatre.look({ lie: 1 }, 1600)) })),
  dark(say('People really call that a [[dead-relu|dead]] one. Throw the dice. Get a start that reaches 78%.', {
    cam: 'theatre:map', tags: [], panels: ['luck'], cue: 'tension', set: (r, c, w) => ((c.throws = 0), w.theatre.put(flat({ ...cut, lines: [1, 0, 0, 0] })), w.theatre.train([3], 600, { seed: DEAD }), w.theatre.snap()),
    buttons: [{ label: 'Throw the dice', act: 'throwDice' }], task: { hint: 'Keep throwing, until it gets 78%', done: (r, s, c, w) => c.throws > 0 && !w.theatre.s.busy && w.theatre.s.right >= 0.78, solve: (r, c, w) => ((c.throws = (c.throws || 0) + 1), w.theatre.train([3], 600, { seed: BEST }), w.theatre.snap()) },
  })),
  dark(say('We threw a thousand times. In 454, at least one fold was dead. 228 learned nothing at all.', { cam: 'theatre:map', tags: [], cue: 'silence', set: (r, c, w) => w.theatre.s.on === 'map' || (w.theatre.put(flat({ ...cut, lines: [1, 0, 0, 0] })), w.theatre.train([3], 600, { seed: BEST }), w.theatre.snap()) })),
  dark(say('That\'s one more reason to have lots. In our 98% town, 20 of the 128 folds are dead. Nobody noticed.', { cam: 'theatre:low', tags: [], cue: 'warm', set: (r, c, w) => (w.theatre.put(flat(cut)), w.theatre.net('deep')) })),
];

// ---------------------------------------------------------------- scene 9
const lift = [
  dark(say('It\'s 1 a.m. again. You ask it something. What happens in that one second?', {
    cam: 'phone:near', cut: true, tags: [], cue: 'warm', set: (r, c, w) => (delete c.sent3, (c.first = false), w.phone.time(0), w.phone.say('ready')),
    buttons: [{ label: 'Press send', act: 'send3' }], task: { hint: 'Press send', done: (r, s, c) => c.sent3, solve: (r, c, w) => ((c.sent3 = true), w.phone.say('asked')) }, next: 'Follow it in',
  })),
  dark(say('Your words get into a lift. Every floor is one row. And every floor folds.', { cam: 'lift:wide', cut: true, tags: [], cue: 'curious', set: (r, c, w) => w.lift.put({ at: 1, top: 4, word: 'is', note: 'not folded yet' }) })),
  dark(say('Our little town had four floors.', {
    cam: 'lift:wide', tags: [], set: (r, c, w) => (delete c.rode, w.lift.put({ at: 1, top: 4, word: 'is', note: 'folds' })),
    ...press('Go up', 'ride4', 'Go up', 'rode', (w) => w.lift.put({ at: 4, top: 4, word: 'is', note: 'folds' })),
  })),
  dark(say('GPT-3 had 96. One of the biggest you can download has 126. Hold on to the rail.', {
    cam: 'lift:corner', tags: [], cue: 'tension', set: (r, c, w) => (delete c.rode126, w.lift.put({ at: 1, top: 126, word: 'is', note: 'folds' })),
    ...press('Go up', 'ride126', 'Go up', 'rode126', (w) => w.lift.put({ at: 126, top: 126, word: 'Paris', note: 'the next word' })),
  })),
  dark(say('Top floor. “is” went in. “Paris” comes out. One word.', { cam: 'lift:tag', tags: [], cue: 'wonder', set: (r, c, w) => w.lift.put({ at: 126, top: 126, word: 'Paris', note: 'the next word', gate: 1 }) })),
  now('lift_dial', { big: '50,000 floors', line: 'One word. Then all the way up again for the next one. That\'s one normal answer, on a 126-floor AI.' }),
  dark({ kind: 'ask', cam: 'lift:dial', cut: true, tags: [], set: (r, c, w) => w.lift.put({ at: 126, top: 126 }), tag: 'You know this one', q: 'And while it\'s still learning? Which way does the lift go?', opts: ['Only up', 'Up, then all the way down'], right: 1, replies: ['Yes. Somebody has to hand out the blame.', 'It has to hand out the blame, remember?'], explain: 'Up with a guess. Down with the blame.' }),
  dark(say('Every floor gets its share. Then up again. Then down. For months.', {
    cam: 'lift:wide', tags: [], cue: 'tension', set: (r, c, w) => (delete c.downed, w.lift.put({ at: 126, top: 126, word: 'blame', note: 'wrong answer', mood: 'blame' })),
    ...press('Go down', 'rideDown', 'Go down', 'downed', (w) => w.lift.put({ at: 1, top: 126, word: 'blame', note: 'everybody got some', mood: 'blame' })),
  })),
  dark(say('So: [[training]] goes up and down, for months. Your chat only goes up. And every floor you add, you wait for.', { cam: 'lift:out', tags: [], cue: 'wonder', set: (r, c, w) => w.lift.put({ at: 1, top: 126, word: '', gate: 1 }) })),
];

// ---------------------------------------------------------------- scene 10
const tall = [
  then('kyiv', { date: '1971', line: 'So how tall should you build? People in Kyiv had eight floors. In 1971. They trained it one floor at a time.' }),
  now('kyiv', { line: 'Almost nobody knows. One man on X will never let you forget it.', tweets: ['1993347872511660458'] }),
  dark({ kind: 'vote', id: 'higher', cam: 'lift:corner', cut: true, tags: [], set: (r, c, w) => w.lift.put({ at: 20, top: 56 }), tag: 'Place your bet', q: 'Take a good AI with 20 floors. Build it up to 56. What happens?', opts: ['Much better', 'A bit better', 'Worse'], reply: ['That\'s what everybody thought.', 'Sensible. And wrong.', 'How did you know that?'] }),
  now('gpu', { date: '2015', big: 'Worse', line: 'Not a bit. Properly worse. Even on the pictures it had already practised.' }),
  dark(say('The 36 extra floors only had to do nothing, and pass it on. They couldn\'t even learn that.', {
    cam: 'theatre:easel', cut: true, tags: [], cue: 'tension', set: (r, c, w) => w.theatre.put({ on: 'map', card: 'skip', light: 'dim' }),
    buttons: [{ label: 'Fix it', act: 'shorterCard' }], task: { hint: 'Fix it', done: (r, s, c, w) => w.theatre.s.short >= 1, solve: (r, c, w) => w.theatre.put({ on: 'map', card: 'skip', short: 1, light: 'dim' }) },
  })),
  dark(say('Keep what you had. Add the fold. That\'s it. The next one had 152 floors. Every big chatbot is built like this.', { cam: 'theatre:easel', tags: [], cue: 'wonder', set: (r, c, w) => w.theatre.put({ on: 'map', card: 'skip', short: 1, light: 'dim' }) })),
  now('humanoid', { date: '2025', line: 'A robot with 4 floors falls over. With 16, it walks. With 256, it jumps over the wall. Nobody taught it to.', who: 'In a simulation. Not this robot' }),
  now('sandiego', { line: 'He was a student when he did that.', tweets: ['1993918641621094805', '2014084657030349005'] }),
  now('dc_inside', { big: 'Half', line: 'But then somebody took a big AI, pulled out almost half its floors, and gave it a quiz. It barely noticed.' }),
  now('hangzhou', { line: 'And this year, somebody even touched the “keep what you had” part.', tweets: ['2033378587878072424', '2033528245464047805'] }),
  dark({ kind: 'vote', id: 'shape', cam: 'theatre:map', cut: true, tags: [], set: (r, c, w) => (w.theatre.put(flat({ lines: [1, 1, 1, 1], shards: 1 })), w.theatre.net('deep')), tag: 'Your gut feeling', q: 'You have a million folds to spend. What do you build?', opts: ['A tower', 'A football field', 'Something in between'], reply: ['Bold. Somebody will find your floors empty.', 'Then don\'t forget: side by side, they only add.', 'That\'s what they all do. Nobody can tell you the right shape. They try, and look.'] }),
];

// ---------------------------------------------------------------- scene 11
const without = [
  dark(say('Our best map. 98%. Now take out the folds. Don\'t touch one single knob.', {
    cam: 'theatre:low', cut: true, tags: [], panels: ['unfold'], cue: 'silence', set: (r, c, w) => ((c.unfolded = false), w.theatre.put(flat(cut)), w.theatre.net('deep')),
    ...press('Take them out', 'takeFolds', 'Take out the folds', 'unfolded', (w) => w.theatre.folds(false)),
  })),
  dark(say('36%. You\'d do better with a coin. One flat sheet, one straight cut.', { cam: 'theatre:map', tags: [], panels: ['unfold'], cue: 'silence', set: (r, c, w) => ((c.unfolded = true), w.theatre.put(flat(through)), w.theatre.net('deep'), w.theatre.folds(false)) })),
  dark(say('And the baby from last night? It knew this one. We took its folds out, and asked again.', {
    cam: 'phone:near', cut: true, tags: [], set: (r, c, w) => (delete c.asked4, w.phone.time(0), w.phone.say('flat?')),
    ...press('Ask it', 'askFlat', 'Ask it', 'asked4', (w) => w.phone.say('flat')),
  })),
  dark(say('Full stop. It\'s 99.7% sure that\'s the end of the sentence. France is just… France.', { cam: 'phone:face', tags: [], cue: 'warm', set: (r, c, w) => (w.phone.time(0), w.phone.say('flat')) })),
  dark({ kind: 'ask', cam: 'theatre:side', cut: true, tags: [], set: (r, c, w) => (w.theatre.put(flat(through)), w.theatre.tilt(TIP)), tag: 'Magician', q: 'No folds. But a million rows. What have you built?', opts: ['One very expensive straight line', 'Half an AI', 'A slower AI'], right: 0, replies: ['Very, very expensive.', 'Squash them, remember? One tip, one lift.'], explain: 'A million rows, squashed into one.' }),
  now('dc_inside', { big: '6.7 million', line: 'That\'s how many folds a really big AI makes. For one word. Then it makes them all again.' }),
];

// ---------------------------------------------------------------- scene 12
const yours = [
  dark(say('Three rows of knobs. Trained, and useless, because nothing folds. You know what\'s missing.', { cam: 'theatre:low', cut: true, tags: [], cue: 'curious', set: (r, c, w) => (w.theatre.put(flat(through)), w.theatre.small(false)), code: CODE4.deep })),
  dark(say('That\'s a real deep network. You just wrote it. The big ones have the same loop. Theirs just takes longer.', { cam: 'theatre:map', tags: [], cue: 'triumph', set: (r, c, w) => (w.theatre.put(flat(cut)), w.theatre.small(true)) })),
];

// ---------------------------------------------------------------- scene 13
const curtain = [
  dark(say('One straight cut. And a lot of folding. Close your eyes for a second.', { cam: 'theatre:stage', cut: true, tags: [], next: 'Close your eyes', set: (r, c, w) => w.theatre.put({ on: 'star', fold: 4, cutAt: 2, openAt: 1 }) })),
  { kind: 'flash', reel: 'folds', cue: 'silence', img: ['houdini', 'demaine', 'burj', 'kyiv', 'webb', 'toilet_paper'] },
  dark(say('Show\'s over. The magician bows. And then a voice from the back row says: you cheated.', { cam: 'theatre:house', cut: true, tags: [], cue: 'silence', set: (r, c, w) => w.theatre.put({ on: 'star', light: 'house', fold: 4, cutAt: 2, openAt: 1 }) })),
  dark(say('You gave it two numbers. How far east, how far north. Of course it could fold that.', { cam: 'theatre:map', cut: true, tags: [], cue: 'tension', set: (r, c, w) => (w.theatre.put(flat(cut)), w.theatre.net('deep')) })),
  now('cat', { big: '150,528 numbers', line: 'This is a cat. That\'s how many numbers one small photo of her is. Now fold that.' }),
  dark(say('1986, you had the blame. 1989, you had the proof. Everything was ready.', { cam: 'theatre:easel', cut: true, tags: [], cue: 'curious', set: (r, c, w) => w.theatre.put({ on: 'map', card: 'proof', light: 'dim' }) })),
  now('classroom', { date: '2011', line: 'The biggest picture contest in the world. The winner? People chose what to look at. Then it made one straight cut.' }),
  dark({ kind: 'vote', id: 'waiting', cam: 'theatre:wide', cut: true, tags: [], set: (r, c, w) => w.theatre.put({ on: 'plain' }), tag: 'Your gut feeling', q: 'Twenty-two years. The trick was ready. What was it waiting for?', opts: ['Faster computers', 'More pictures', 'One stubborn student'], reply: Array(3).fill('Hold that thought.') }),
  {
    kind: 'end', cue: 'silence', then: 'Chapter 5', sub: 'AlexNet', next: 'Find out',
    lines: ['It can fold anything.', 'It has never seen a thing.', 'Then somebody showed it a cat.'],
  },
];

export const SCENES4 = [
  { id: 'trick', title: 'One cut', line: 'Watch closely', cue: 'tension', cold: 9, open: { cam: 'theatre:top', night: true }, beats: trick },
  { id: 'yesmen', title: 'A hundred yes-men', line: 'What if you just add more rows?', cue: 'curious', beats: yesmen },
  { id: 'table', title: 'The table', line: 'The smallest move in the whole trick', cue: 'curious', beats: table },
  { id: 'three', title: 'Side by side', line: 'Three folds. Then a thousand', cue: 'curious', beats: three },
  { id: 'again', title: 'Fold the fold', line: 'Something odd happens at six', cue: 'warm', beats: again },
  { id: 'moon', title: 'Forty-two', line: 'Don\'t try this at home. You can\'t', cue: 'wonder', beats: moonTrip },
  { id: 'rows4', title: 'Four small rows', line: 'Same folds. Other way up', cue: 'tension', beats: rows4 },
  { id: 'luck', title: 'Dead paper', line: 'Sometimes it just lies there', cue: 'silence', beats: luck },
  { id: 'lift', title: 'The lift', line: 'One second, from the inside', cue: 'warm', beats: lift },
  { id: 'tall', title: 'How tall?', line: 'An argument that never ended', cue: 'curious', beats: tall },
  { id: 'flat', title: 'Take it out', line: 'What if nothing folds?', cue: 'tension', beats: without },
  { id: 'yours', title: 'You fold it', line: 'One word is missing', cue: 'curious', beats: yours },
  { id: 'curtain', title: 'You cheated', line: 'A voice from the back row', cue: 'wonder', cold: 1, open: { cam: 'theatre:stage', night: true }, beats: curtain },
];
