// What flies past while the eyes are shut (flash.js). `back` runs from the newest picture to the
// oldest, `on` is the same story forward, in a dozen breaths, and `code` scrolls by in between.
// A picture is a set and a shot, or a photograph. Nothing is recorded: `set` puts the stage there.

import { BOOK } from './course-kit.js';
import { afterJ, CODE, J1, T1, trained } from './programs.js';
import { CODE2, SIX } from './programs2.js';
import { CODE3 } from './programs3.js';
import { CODE4 } from './programs4.js';
import { CODE5 } from './programs5.js';
import { EDGE, FACE } from './said.js';
import { knobs, walk } from './sets/boards.js';
import { descend, FRANCE, lesson, TRAINED } from './tiny.js';

const up1 = [1, ...Array(15).fill(-1)], down = Array(16).fill(-1), knob1 = (v) => Array.from({ length: 16 }, (_, k) => (k === 13 ? v : 0));
const big = (r, x, w = down.map(() => 0)) => (r.setMode('big'), r.setW(w, 0), r.setX(x));

// ---------- chapter 1 ----------
// Going back, newest first. A picture is a set and a shot, or a photograph.
const BACK1 = [
  { cam: 'tower:chat', dim: 0.4, set: (r, w) => (w.tower.copies(1, true), w.tower.layers(96, true), w.tower.chat({ n: 17 })) },
  { cam: 'cubes:gpt3', set: (r, w) => w.cubes.upto(3) },
  { cam: 'cubes:alexnet', set: (r, w) => w.cubes.upto(2) },
  { cam: 'tower:tower', set: (r, w) => w.tower.chat({ on: false }) },
  { cam: 'tower:low', set: (r, w) => w.tower.layers(4, true) },
  { img: 'hinton' },
  { cam: 'bowl:wide', set: (r, w) => w.bowl.mode('xor', { a: 0.9, b: 0.9, soft: 1.2 }) },
  { cam: 'bowl:low', set: (r, w) => w.bowl.mode('xor', { a: -1.6, b: 0.5 }) },
  { img: 'widrow' },
  { cam: 'bowl:close', set: (r, w) => w.bowl.mode('bowl', { a: -0.6, b: 1.4, fog: true }) },
  { cam: 'bowl:front', set: (r, w) => w.bowl.mode('bowl', { a: -1.2, b: 2 }) },
  { cam: 'trio:C', set: (r, w) => (w.trio.solve(), w.trio.setX([1, -1])) },
  { cam: 'trio:wide', set: () => {} },
  { img: 'minsky' },
  { cam: 'rig:wide', set: (r) => (r.setMode('small'), r.setW([10, 10], -10), r.setX([1, 1])) },
  { cam: 'mark1:hall', set: (r, w) => w.mark1.runTo(80) },
  { cam: 'mark1:motors', set: () => {} },
  { img: 'mark1' },
  { cam: 'rig:knobs', set: (r) => big(r, T1.x, trained) },
  { cam: 'rig:wide', set: (r) => big(r, J1.x, afterJ) },
  { img: 'turing' },
  { cam: 'chip:row', set: (r, w) => w.chip.row({ name: 'needle', v: 20 }) },
  { cam: 'chip:sky', set: () => {} },
  { img: 'altair' },
  { cam: 'rig:meter', set: (r) => big(r, up1, knob1(30)) },
  { cam: 'rig:turn', set: () => {} },
  { img: 'rosenblatt' },
  { img: 'ibm704' },
  { cam: 'rig:switches', set: (r) => big(r, down) },
  { cam: 'rig:one', set: () => {} },
];

// And forward: what it was all about, in a dozen breaths. `at` runs things part of the
// way through a shot; `move` runs on every frame.
const ON1 = [
  { ms: 2300, cam: 'rig:one', word: 'One switch.', far: [1.25, 1], set: (r) => big(r, down), at: [[0.5, (r, w, s) => (r.setX(up1), s('click', 1))]] },
  { ms: 1500, cam: 'rig:turn', word: 'One knob.', far: [1.15, 1], turn: [0.3, 0], set: (r) => big(r, up1), at: [[0.2, (r, w, s) => (r.setW(knob1(30)), s('detent', 1))]] },
  { ms: 1300, cam: 'rig:meter', word: 'A needle.', far: [1.1, 0.95], set: (r) => big(r, T1.x), at: [[0.12, (r) => r.setW(trained)]] },
  {
    ms: 1700, cam: 'rig:wide', word: 'Wrong? Nudge.', far: [0.98, 0.86], set: (r) => big(r, BOOK[0].x),
    at: BOOK.map((p, k) => [0.06 + k * 0.23, (r, w, s) => (r.setX(p.x), r.learn(p.t, 10, false), s('detent', 1))]),
  },
  { ms: 1500, word: 'You wrote it yourself.', code: true },
  { ms: 1500, cam: 'mark1:motors', word: 'It nudged itself.', far: [1.3, 1], turn: [-0.25, 0.05], set: (r, w) => w.mark1.runTo(0), move: (k, r, w) => w.mark1.log.length < k * 16 && w.mark1.one() },
  {
    ms: 1500, cam: 'rig:wide', word: 'Two switches broke it.', far: [0.8, 0.95], set: (r) => (r.setMode('small'), r.zero(), r.setX([1, 1])),
    at: [[1, 1], [1, -1], [-1, 1], [-1, -1], [1, 1]].map((x, k) => [0.05 + k * 0.18, (r, w, s) => (r.setX(x), r.learn(x[0] === x[1] ? -1 : 1, 10, true), s('thud', 0.35))]),
  },
  { ms: 1300, cam: 'trio:wide', word: 'Three boards fixed it.', far: [0.8, 1], turn: [-0.3, 0], set: (r, w) => (w.trio.solve(), w.trio.setX([-1, -1])), at: [[0.35, (r, w, s) => (w.trio.setX([1, -1]), s('click', 1))]] },
  { ms: 1500, cam: 'bowl:low', word: 'How wrong? Walk down.', far: [1, 0.8], turn: [0.2, 0], set: (r, w) => w.bowl.mode('bowl', { a: -1.2, b: 2.2, fog: true }), at: [0.1, 0.22, 0.34, 0.46, 0.58, 0.7, 0.82].map((t) => [t, (r, w, s) => (w.bowl.step(0.25), s('step', 0.7))]) },
  { ms: 1500, cam: 'bowl:wide', word: 'Melt the cliffs.', far: [1, 0.84], turn: [-0.2, 0.1], set: (r, w) => w.bowl.mode('xor', { a: -1.6, b: 0.5 }), at: [6, 4, 3, 2.2, 1.7, 1.2].map((v, k) => [0.25 + k * 0.08, (r, w) => w.bowl.soft(v)]) },
  { ms: 1500, cam: 'tower:tower', word: 'Stack it.', far: [0.75, 1], turn: [0.5, 0], set: (r, w) => (w.tower.chat({ on: false }), w.tower.copies(1, true), w.tower.layers(2, true)), move: (k, r, w) => w.tower.layers(Math.round(2 + 94 * Math.min(1, k / 0.75) ** 2), true) },
  { ms: 1400, cam: 'cubes:gpt3', word: '175 billion knobs.', far: [0.5, 1], turn: [0.35, 0], set: (r, w) => w.cubes.upto(3) },
  { ms: 1500, cam: 'tower:chat', word: 'And it answers you.', far: [1.5, 0.95], turn: [0.35, 0], set: (r, w) => (w.tower.layers(96, true), w.tower.chat({ n: 17 })) },
];

// ---------- chapter 2 ----------
const far = (it, n) => {
  let w;
  for (let k = 0; k < n; k++) w = it.next().value;
  return w;
};
const lie = () => far(descend(TRAINED, [lesson(FRANCE, 'rome')], { most: 9 }), 1);
const home = (w) => (w.forest.start({ fog: false }), w.forest.walk(w.forest.plan(0.6), true));
const BACK2 = [
  { cam: 'duel:wide', set: (r, w) => w.duel.ended() },
  { cam: 'city:wide', set: (r, w) => w.city.light(false) },
  { cam: 'city:low', set: (r, w) => w.city.light() },
  { cam: 'odds:row', set: (r, w) => w.odds.ask(lie(), FRANCE, 'rome', false, true) },
  { cam: 'tiny:screen', set: (r, w) => w.tiny.trained() },
  { cam: 'tiny:both', set: (r, w) => w.tiny.wipe() },
  { cam: 'peaks:wide', set: (r, w) => (w.peaks.calm(), w.peaks.rise(true), w.peaks.rest()) },
  { cam: 'doors:room', set: (r, w) => (w.doors.set(20), w.doors.flip()) },
  { cam: 'doors:room', set: (r, w) => (w.doors.set(2), w.doors.flip()) },
  { cam: 'pair:wide', set: (r, w) => (w.pair.slit(false), w.pair.cut(2.1)) },
  { cam: 'rail:wide', set: (r, w) => w.rail.put('bird') },
  { cam: 'rail:wide', set: (r, w) => w.rail.go('train', true) },
  { cam: 'worm:two', set: (r, w) => w.worm.slide(1) },
  { cam: 'worm:ball', set: (r, w) => w.worm.toss(true) },
  { cam: 'worm:hole', set: (r, w) => w.worm.ready() },
  { cam: 'shadow:both', set: (r, w) => w.shadow.show({ open: true, both: true, turn: 0.6 }) },
  { cam: 'shadow:one', set: (r, w) => w.shadow.show() },
  { cam: 'odds:row', set: (r, w) => w.odds.toy(SIX, [2.6, -0.5, -0.5, -0.5, -0.5, -0.5]) },
  { img: 'cauchy537' },
  { cam: 'orbit:wide', set: (r, w) => (w.orbit.put({ solved: true }), w.orbit.fly()) },
  { cam: 'orbit:dots', set: (r, w) => w.orbit.put() },
  { cam: 'forest:home', set: (r, w) => home(w) },
  { cam: 'forest:feet', set: (r, w) => w.forest.start({ east: true, north: true, both: true }) },
  { cam: 'forest:me', set: (r, w) => w.forest.start() },
  { img: 'sky' },
  { cam: 'pair:cube', set: (r, w) => w.pair.pins(3) },
  { cam: 'pair:low', set: (r, w) => w.pair.pins(2) },
  { cam: 'pair:top', set: (r, w) => w.pair.path() },
  { cam: 'odds:dials', set: (r, w) => w.odds.tiny(2.75, 1.35) },
  { cam: 'tiny:body', set: (r, w) => w.tiny.meet() },
  { cam: 'odds:row', set: (r, w) => w.odds.pull(0.04) },
  { cam: 'odds:all', set: (r, w) => w.odds.all() },
  { img: 'hinton' },
  { cam: 'peaks:ball', set: (r, w) => (w.peaks.rise(true), w.peaks.rest()) },
];
const ON2 = [
  { ms: 2200, cam: 'peaks:ball', word: 'It was stuck.', far: [1.3, 1], set: (r, w) => (w.peaks.rise(true), w.peaks.rest()) },
  { ms: 1500, cam: 'odds:row', word: 'It doesn\'t answer. It bets.', far: [1.2, 1], turn: [0.3, 0], set: (r, w) => w.odds.llama() },
  { ms: 1500, cam: 'odds:row', word: 'How wrong?', far: [1.1, 0.92], set: (r, w) => w.odds.pull(0.6), move: (k, r, w) => w.odds.pull(0.6 * (1 - k) + 0.01) },
  { ms: 1500, cam: 'odds:dials', word: 'One knob spoils another.', far: [1.1, 0.9], set: (r, w) => w.odds.tiny(0, 0), move: (k, r, w) => w.odds.turn(k < 0.5 ? 'red' : 'blue', k < 0.5 ? k * 5.5 : (k - 0.5) * 2.7) },
  { ms: 1300, cam: 'pair:cube', word: 'You can\'t try everything.', far: [0.6, 1.1], turn: [0.4, 0], set: (r, w) => w.pair.pins(3) },
  { ms: 1900, cam: 'forest:feet', word: 'So feel the ground.', far: [1.2, 0.95], turn: [-0.2, 0], set: (r, w) => w.forest.start(), at: [[0.2, (r, w, s) => (w.forest.feel('east'), s('step', 1))], [0.42, (r, w, s) => (w.forest.feel('north'), s('step', 1))], [0.64, (r, w, s) => (w.forest.start({ east: true, north: true, both: true }), s('reveal', 0.5))]] },
  { ms: 1700, cam: 'forest:far', word: 'And step down.', far: [0.9, 0.7], set: (r, w) => (w.forest.start({ fog: false }), w.forest.walk(w.forest.plan(0.6))) },
  { ms: 2000, cam: 'orbit:dots', word: 'It once caught a comet.', far: [1.25, 0.95], turn: [0.25, 0], set: (r, w) => w.orbit.put(), move: (k, r, w) => w.orbit.fits || w.orbit.step(3) },
  { ms: 1400, word: 'You wrote it yourself.', code: true },
  { ms: 1300, cam: 'shadow:both', word: 'You only saw a shadow.', far: [1.2, 1], turn: [0.3, 0], set: (r, w) => w.shadow.show({ open: true, both: true, turn: -0.9 }), move: (k, r, w) => w.shadow.turn(-0.9 + k * 1.8) },
  { ms: 2300, cam: 'worm:two', word: 'It went sideways.', far: [0.95, 0.72], turn: [0, 0.25], set: (r, w) => w.worm.slide(0), move: (k, r, w) => w.worm.slide(Math.min(1, k * 1.25)) },
  { ms: 1300, cam: 'doors:room', word: 'Too many doors to trap it.', far: [0.7, 1], turn: [0.6, 0], set: (r, w) => (w.doors.set(30), w.doors.flip()) },
  { ms: 1900, cam: 'tiny:screen', word: 'And it learned to talk.', far: [1.4, 0.95], turn: [0.3, 0], set: (r, w) => w.tiny.trained() },
  { ms: 2400, cam: 'city:low', word: 'Without it, the lights go out.', far: [1, 1.12], set: (r, w) => w.city.light(), at: [[0.2, (r, w, s) => (w.city.cut(8), s('thud', 0.8))]] },
];

// ---------- chapter 3 ----------
const ice = { winter: 1, ceil: 0, sky: 0, lamps: [1, 1, 1, 1] };
const BACK3 = [
  { cam: 'phone:near', set: (r, w) => (w.phone.time(6), w.phone.say('paris')) },
  { cam: 'phone:far', set: (r, w) => (w.phone.time(5), w.phone.say('setup')) },
  { cam: 'phone:far', set: (r, w) => (w.phone.time(4), w.phone.say('setup')) },
  { cam: 'phone:wide', set: (r, w) => (w.phone.time(2), w.phone.say('setup')) },
  { img: 'hinton' },
  { img: 'navlab' },
  { cam: 'winter:wide', set: (r, w) => w.winter.put({ winter: 0, ceil: 1, lamps: [1, 1, 1, 1], sky: 1 }) },
  { img: 'rumelhart' },
  { cam: 'winter:d1', set: (r, w) => w.winter.put(ice) },
  { cam: 'winter:wide', set: (r, w) => w.winter.put(ice) },
  { img: 'freud' },
  { img: 'werbos' },
  { cam: 'hall:end', set: (r, w) => w.hall.meet({ sure: true, forward: 4.6 }) },
  { cam: 'hall:long', set: (r, w) => w.hall.lit(4) },
  { cam: 'hall:face', set: (r, w) => w.hall.lit(2) },
  { cam: 'hall:last', set: (r, w) => w.hall.lit(1) },
  { cam: 'board:card', set: (r, w) => w.board.put({ page: 'rule' }) },
  { cam: 'board:long', set: (r, w) => w.board.put({ letters: true, tags: { All: true } }) },
  { img: 'widrow' },
  { cam: 'earth:sheets', set: (r, w) => w.earth.put({ two: true, sheets: true, bets: false, steps: 400 }) },
  { cam: 'earth:top', set: (r, w) => w.earth.put({ steps: 100 }) },
  { cam: 'earth:paris', set: (r, w) => w.earth.put({ bets: false, blame: true }) },
  { cam: 'earth:wide', set: (r, w) => w.earth.put() },
  { cam: 'bike:low', set: (r, w) => w.bike.put({ teeth: 12, glow: 3 }) },
  { cam: 'bike:wide', set: (r, w) => w.bike.put() },
  { img: 'minsky' },
  { cam: 'room:line', set: (r, w) => w.room.line(7) },
  { cam: 'room:seat', set: (r, w) => w.room.bring(34) },
  { cam: 'hall:long', set: (r, w) => w.hall.meet() },
  { cam: 'phone:near', set: (r, w) => (w.phone.time(0), w.phone.say('baby')) },
];
const ON3 = [
  { ms: 2200, cam: 'phone:near', word: '“Madrid.”', far: [1.3, 1], set: (r, w) => (w.phone.time(0), w.phone.say('baby')) },
  { ms: 1500, cam: 'room:seat', word: 'Who did it?', far: [1.2, 1], turn: [0.2, 0], set: (r, w) => w.room.bring(34), at: [[0.3, (r, w, s) => (w.room.nudge(), s('detent', 1))]] },
  { ms: 1400, cam: 'room:line', word: '5,771 suspects.', far: [1, 0.9], turn: [-0.15, 0], set: (r, w) => w.room.line(7) },
  { ms: 1700, cam: 'bike:road', word: 'Walk back. Multiply.', far: [1.1, 0.95], set: (r, w) => (w.bike.put({ glow: 3 }), w.bike.turn(1)) },
  { ms: 1500, cam: 'earth:paris', word: 'Too loud. Too quiet.', far: [1.2, 1], turn: [0.25, 0], set: (r, w) => w.earth.put({ bets: false, blame: true }) },
  { ms: 1900, cam: 'earth:top', word: 'It drew the lines itself.', far: [1.1, 0.95], set: (r, w) => w.earth.put(), move: (k, r, w) => w.earth.s.steps < k * 110 && w.earth.step(2) },
  { ms: 1800, cam: 'board:card', word: 'You can read this now.', far: [1.2, 1], turn: [0.2, 0], set: (r, w) => w.board.put({ page: 'rule' }) },
  { ms: 1900, cam: 'hall:chase', word: 'One trip in.', far: [1.2, 1], set: (r, w) => (w.hall.meet({ forward: 2.2 }), w.hall.go()) },
  { ms: 2300, cam: 'hall:long', word: 'One trip back.', far: [0.8, 1], turn: [0.3, 0], set: (r, w) => (w.hall.meet({ forward: 4.6 }), w.hall.lit(1)), at: [[0.08, (r, w, s) => (w.hall.back(4), s('title', 0.8))]] },
  { ms: 1400, word: 'You wrote it yourself.', code: true },
  { ms: 1900, cam: 'board:loop', word: 'Round and round. Then, once, for you.', far: [0.95, 1.05], set: (r, w) => (w.board.put({ page: 'loop' }), w.board.laps(1)), move: (k, r, w) => w.board.s.run.n < k * 44 && w.board.laps(1) },
  { ms: 2300, cam: 'winter:wide', word: 'Four lamps stayed on.', far: [1.05, 0.92], set: (r, w) => w.winter.put(ice) },
  { ms: 1900, cam: 'winter:wide', word: 'And the snow melted.', far: [0.92, 1], set: (r, w) => (w.winter.put(ice), w.winter.snap(), w.winter.put({ winter: 0, ceil: 1, sky: 1 })) },
  { ms: 2300, cam: 'phone:far', word: 'Without it, you\'d still be waiting.', far: [0.9, 1.1], set: (r, w) => (w.phone.time(5), w.phone.say('setup')) },
];

// ---------- chapter 4 ----------
const deal4 = (w, map, net = 'deep') => (w.theatre.put({ on: 'map', light: 'work', map }), w.theatre.net(net)), four = { lines: [1, 1, 1, 1], shards: 1 }, stands = { up: 1, lie: 1, wash: 1, edge: 1 };
const star = (w, o) => w.theatre.put({ on: 'star', light: 'work', ...o });
const BACK4 = [
  { cam: 'theatre:map', set: (r, w) => deal4(w, stands) },
  { cam: 'phone:near', set: (r, w) => (w.phone.time(0), w.phone.say('flat')) },
  { cam: 'theatre:map', set: (r, w) => deal4(w, four) },
  { cam: 'lift:wide', set: (r, w) => w.lift.put({ at: 126, top: 126, word: 'blame', mood: 'blame' }) },
  { cam: 'lift:wide', set: (r, w) => w.lift.put({ at: 40, top: 126, word: 'is', note: 'folds' }) },
  { img: 'kyiv' },
  { img: 'webb' },
  { cam: 'town:spots', set: (r, w) => (w.town.tower(0), w.town.put({ line: 1, tint: 0 }), w.theatre.show(w.town)) },
  { cam: 'theatre:low', set: (r, w) => deal4(w, stands) },
  { cam: 'theatre:crumbs', set: (r, w) => deal4(w, four) },
  { cam: 'theatre:map', set: (r, w) => deal4(w, { lines: [1, 0, 0, 0], shards: 1 }, 'wide') },
  { cam: 'moon:home', set: (r, w) => w.moon.put({ km: 439805 }) },
  { cam: 'earth:tower', set: (r, w) => (w.earth.put({ only: true, bets: false, tint: false }), w.earth.tower(107.4)) },
  { img: 'burj' },
  { cam: 'town:tower', set: (r, w) => (w.town.forget(), w.town.put({ line: 0, tint: 0 }), w.town.tower(52.4)) },
  { cam: 'theatre:top', set: (r, w) => w.theatre.put({ on: 'half', light: 'work', fold: 6, hole: 1, openAt: 1 }) },
  { cam: 'theatre:sheet', set: (r, w) => w.theatre.put({ on: 'half', light: 'work', fold: 2.5 }) },
  { cam: 'theatre:prints', set: (r, w) => (w.theatre.put({ on: 'prints', light: 'work' }), w.theatre.deal(9)) },
  { cam: 'theatre:easel', set: (r, w) => w.theatre.put({ on: 'map', card: 'proof', light: 'dim' }) },
  { cam: 'theatre:easel', set: (r, w) => w.theatre.put({ on: 'map', card: 'bend', short: 3, light: 'dim' }) },
  { cam: 'theatre:side', set: (r, w) => (w.theatre.put({ on: 'map', light: 'work', map: { up: 1, lie: 1 } }), w.theatre.tilt([0.85, 0.35, 0.12])) },
  { cam: 'theatre:side', set: (r, w) => (w.theatre.put({ on: 'map', light: 'work', map: { up: 1 } }), w.theatre.tilt([0.85, 0.35, 0.12])) },
  { img: 'demaine' },
  { img: 'houdini' },
  { cam: 'theatre:top', set: (r, w) => star(w, { fold: 4, cutAt: 2, openAt: 1 }) },
  { cam: 'theatre:sheet', set: (r, w) => star(w, { fold: 2.5 }) },
  { cam: 'theatre:table', set: (r, w) => star(w, {}) },
  { cam: 'theatre:wide', set: (r, w) => w.theatre.put({ on: 'plain' }) },
];
const ON4 = [
  { ms: 2200, cam: 'theatre:table', word: 'One straight cut.', far: [1.2, 1], set: (r, w) => star(w, {}), at: [[0.35, (r, w, s) => s('snip', 0.7)]] },
  { ms: 2300, cam: 'theatre:sheet', word: 'So fold it first.', far: [1.1, 0.95], set: (r, w) => star(w, {}), move: (k, r, w) => star(w, { fold: Math.min(4, k * 4.6) }) },
  { ms: 1700, cam: 'theatre:top', word: 'And there it is.', far: [1.15, 0.95], set: (r, w) => star(w, { fold: 4, cutAt: 2 }), move: (k, r, w) => star(w, { fold: 4, cutAt: 2, openAt: Math.min(1, k * 1.3) }) },
  { ms: 1700, cam: 'theatre:side', word: 'Tip it. It stays flat.', far: [1.1, 1], turn: [0.15, 0], set: (r, w) => (w.theatre.put({ on: 'map', light: 'work', map: { up: 1 } }), w.theatre.tilt([0.85, 0.35, 0.12])), move: (k, r, w) => w.theatre.tilt([0.85 * Math.cos(k * 3), 0.6 * Math.sin(k * 3) + 0.2, 0.12]) },
  { ms: 1500, cam: 'theatre:side', word: 'Unless there\'s a table.', far: [1, 0.92], set: (r, w) => (w.theatre.put({ on: 'map', light: 'work', map: { up: 1 } }), w.theatre.tilt([0.85, 0.35, 0.12])), at: [[0.15, (r, w, s) => (w.theatre.look({ lie: 1 }, 600), s('fold', 1))]] },
  { ms: 1500, cam: 'theatre:easel', word: 'You can read this now.', far: [1.2, 1], set: (r, w) => w.theatre.put({ on: 'map', card: 'bend', short: 3, light: 'dim' }) },
  { ms: 1500, cam: 'theatre:top', word: 'Six folds. Sixty-four.', far: [1.1, 0.95], set: (r, w) => w.theatre.put({ on: 'half', light: 'work', fold: 6, hole: 1, openAt: 1 }) },
  { ms: 2000, cam: 'town:tower', word: 'Fold again.', far: [0.95, 1.05], set: (r, w) => (w.town.forget(), w.town.put({ line: 0, tint: 0 }), w.town.tower(52.4)) },
  { ms: 2300, cam: 'moon:home', word: 'Forty-two.', far: [1.2, 0.95], turn: [0.15, 0], set: (r, w) => w.moon.put({ km: 439805 }) },
  { ms: 1400, word: 'You wrote it yourself.', code: true },
  { ms: 2200, cam: 'theatre:map', word: 'Four small rows.', far: [1.05, 0.85], set: (r, w) => deal4(w, { lines: [1, 0, 0, 0] }), at: [1, 2, 3].map((n) => [n * 0.2, (r, w, s) => (w.theatre.look({ lines: [0, 1, 2, 3].map((j) => +(j <= n)) }, 250), s('fold', 0.8))]) },
  { ms: 2300, cam: 'theatre:low', word: 'One straight cut.', far: [1.15, 0.95], turn: [0.25, 0], set: (r, w) => deal4(w, stands) },
  { ms: 1900, cam: 'lift:wide', word: 'Floor by floor.', far: [1, 0.95], set: (r, w) => (w.lift.put({ at: 1, top: 126, word: 'is', note: 'folds' }), w.lift.go(126, 2600)) },
  { ms: 2300, cam: 'phone:near', word: 'Without it? Just… France.', far: [1.2, 1], set: (r, w) => (w.phone.time(0), w.phone.say('flat')) },
];

// ---------- chapter 5 ----------
const cat5 = (w, o) => w.wall.put({ pic: 'cat', ...o }), told = (n) => [['WRONG, OUT OF 100', 'dim'], '2010               28.2', '2011               25.8', '2012  2ND PLACE    26.2', ['2012  TORONTO      16.4', 'teal']].slice(0, n);
const BACK5 = [
  { cam: 'wall:front', set: (r, w) => cat5(w, { art: knobs(true) }) },
  { cam: 'near:all', set: (r, w) => w.near.put({ by: 'meaning' }) },
  { cam: 'near:all', set: (r, w) => w.near.put({ by: 'dots' }) },
  { cam: 'hotel:wide', set: (r, w) => w.hotel.put({ bid: 44, left: 2 }) },
  { img: 'tahoe' },
  { cam: 'flap:side', set: (r, w) => w.flap.put(told(5)) },
  { img: 'florence' },
  { cam: 'bedroom:night', set: (r, w) => w.bedroom.put({ cards: 2, on: 1, day: 3 }) },
  { cam: 'bedroom:wide', set: (r, w) => w.bedroom.put({ cards: 0, on: 0 }) },
  { img: 'lanparty' },
  { img: 'london1820' },
  { img: 'feifei' },
  { img: 'lecun' },
  { cam: 'glass:one', set: (r, w) => w.glass.put({ pic: FACE.pic, upTo: 5, focus: [4, FACE.pane], level: FACE.level }) },
  { cam: 'glass:door', set: (r, w) => w.glass.put({ pic: 'cat', upTo: 5 }) },
  { cam: 'slides:rig', set: (r, w) => w.slides.put({ table: 0.12, screen: 1, angle: 58, push: 0.52 }) },
  { img: 'hubel' },
  { cam: 'slides:table', set: (r, w) => w.slides.put({ show: 'alex' }) },
  { cam: 'slides:table', set: (r, w) => w.slides.put({ show: 'own', at: 0 }) },
  { cam: 'wall:front', set: (r, w) => cat5(w, { art: walk(2) }) },
  { cam: 'wall:wide', set: (r, w) => cat5(w, { slide: EDGE, at: [90, 90], seen: 1 }) },
  { img: 'papert' },
  { cam: 'wall:lamps', set: (r, w) => cat5(w) },
  { img: 'fox' },
  { img: 'fold' },
  { cam: 'wall:front', set: (r, w) => cat5(w) },
];
const ON5 = [
  { ms: 2200, cam: 'wall:front', word: 'What is it?', far: [1.15, 1], set: (r, w) => cat5(w) },
  { ms: 1500, img: 'fold', word: 'How did you know?' },
  { ms: 2000, cam: 'wall:lamps', word: 'All it gets is numbers.', far: [1.3, 0.9], set: (r, w) => cat5(w) },
  { ms: 1500, img: 'papert', word: 'One summer, he said.' },
  { ms: 2600, cam: 'wall:wide', word: 'So look at a little. Everywhere.', far: [1.1, 0.95], set: (r, w) => (cat5(w, { slide: EDGE, at: [6, 6] }), w.wall.sweep(2500)) },
  { ms: 1500, cam: 'wall:front', word: 'You can read this now.', far: [1.1, 0.95], set: (r, w) => cat5(w, { art: walk(2) }) },
  { ms: 2300, cam: 'slides:top', word: 'Nobody drew these.', far: [1.2, 1], set: (r, w) => (w.slides.put({ show: 'own', at: 0 }), w.slides.train(2100)) },
  { ms: 1500, img: 'hubel', word: 'A cat had them first.' },
  { ms: 2300, cam: 'glass:door', word: 'You walked in.', far: [1.1, 0.8], turn: [0.1, 0], set: (r, w) => (w.glass.put({ pic: 'cat', upTo: 0 }), w.glass.go(5, 1900)) },
  { ms: 2000, cam: 'glass:one', word: 'It knew a face. Nobody said the word.', far: [1.2, 1], set: (r, w) => w.glass.put({ pic: FACE.pic, upTo: 5, focus: [4, FACE.pane], level: FACE.level }) },
  { ms: 1400, word: 'You wrote it yourself.', code: true },
  { ms: 1500, img: 'feifei', word: 'Pictures.' },
  { ms: 2200, cam: 'bedroom:night', word: 'Toys.', far: [1.1, 0.95], set: (r, w) => (w.bedroom.put({ cards: 2, on: 1 }), w.bedroom.run(2100)) },
  { ms: 2100, cam: 'flap:front', word: 'And somebody who wouldn\'t stop.', far: [1.1, 0.95], set: (r, w) => (w.flap.put(told(4)), w.flap.turn(told(5), 1400)) },
  { ms: 1900, cam: 'hotel:screen', word: '44 million.', far: [1.2, 1], set: (r, w) => w.hotel.put({ bid: 44, left: 2 }) },
  { ms: 2400, cam: 'near:all', word: 'Everybody found their friends.', far: [1.05, 0.9], set: (r, w) => (w.near.put({ by: 'dots' }), w.near.order('meaning', 2200)) },
];

export const REELS = {
  perceptron: { back: BACK1, on: ON1, code: CODE.whole.answer, chat: true },
  // `open` is what the eyes open on.
  descent: { back: BACK2, on: ON2, code: CODE2.six.answer, open: (w, stage) => (w.forest.start({ east: true, north: true, both: true }), stage('forest'), w.snap(), w.shot('feet', true), w.pause(false)) },
  blame: { back: BACK3, on: ON3, code: CODE3.xor.answer, open: (w, stage) => (w.phone.time(0), w.phone.say('paris'), stage('phone'), w.snap(), w.shot('near', true), w.pause(false)) },
  folds: { back: BACK4, on: ON4, code: CODE4.deep.answer, open: (w, stage) => (w.theatre.put({ on: 'star', light: 'work', fold: 4, cutAt: 2, openAt: 1 }), stage('theatre'), w.snap(), w.shot('stage', true), w.pause(false)) },
  eye: { back: BACK5, on: ON5, code: CODE5.eye.answer, open: (w, stage) => (cat5(w), stage('wall'), w.snap(), w.shot('wide', true), w.pause(false)) },
};
