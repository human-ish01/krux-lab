// What flies past while the eyes are shut (flash.js). `back` runs from the newest picture to the
// oldest, `on` is the same story forward, in a dozen breaths, and `code` scrolls by in between.
// A picture is a set and a shot, or a photograph. Nothing is recorded: `set` puts the stage there.

import { BOOK } from './course-kit.js';
import { afterJ, CODE, J1, T1, trained } from './programs.js';
import { CODE2, SIX } from './programs2.js';
import { CODE3 } from './programs3.js';
import { CODE4 } from './programs4.js';
import { CODE5 } from './programs5.js';
import { CODE6 } from './programs6.js';
import { betLines, FIT, GOPHER, NAMES } from './scale6.js';
import * as D6 from './sets/sheets6.js';
import { packed } from './acts7.js';
import { BETS7, DOUBT, DOUBTS, makeUntangler, PROUD, SUSPECT, toyDone } from './mind7.js';
import { CODE7 } from './programs7.js';
import * as D7 from './sets/sheets7.js';
import { DUCKS, FLAG, listenerDone, shares, SIX as SIX8, TELL, WANT } from './mind8.js';
import { CODE8 } from './programs8.js';
import * as D8 from './sets/sheets8.js';
import { album, CLOSE, makeArtist, makeCloud, messy, painter, static_ } from './mind9.js';
import { CODE9 } from './programs9.js';
import * as D9 from './sets/sheets9.js';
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

const SEALED6 = { label: ['Model 7', 'its score, before it learned'] }, OPEN6 = { ...SEALED6, card: FIT.card, open: 1 };
const st6 = (w, o) => w.study.put({ env: SEALED6, ...o });
const BACK6 = [
  { cam: 'study:sheet', set: (r, w) => st6(w, { env: OPEN6, sheet: D6.predict(), k: 1 }) },
  { img: 'dc_inside' },
  { cam: 'racks:sky', set: (r, w) => w.racks.put({ cards: 33, aisles: 1540 }) },
  { img: 'ilya' },
  { img: 'marcus' },
  { img: 'sutton' },
  { cam: 'flap:front', set: (r, w) => w.flap.put(NAMES.lines(true)) },
  { cam: 'study:box', set: (r, w) => st6(w, { beads: 20, tiles: 20, cubes: 20 }) },
  { cam: 'study:sheet', set: (r, w) => st6(w, { sheet: D6.cloud(), k: 1 }) },
  { cam: 'study:board', set: (r, w) => st6(w, { board: D6.bent }) },
  { cam: 'study:card', set: (r, w) => st6(w, { env: OPEN6 }) },
  { img: 'llama' },
  { cam: 'study:chalk', set: (r, w) => st6(w, { board: D6.chin(2) }) },
  { cam: 'flap:side', set: (r, w) => w.flap.put(GOPHER.lines(true)) },
  { img: 'chinchilla' },
  { img: 'gopher' },
  { cam: 'study:sheet', set: (r, w) => st6(w, { sheet: D6.edge(), k: 1 }) },
  { img: 'tmi' },
  { cam: 'racks:high', set: (r, w) => w.racks.put({ cards: 33, aisles: 11 }) },
  { cam: 'racks:cart', set: (r, w) => w.racks.put({ cards: 33, aisles: 1 }) },
  { cam: 'study:sheet', set: (r, w) => st6(w, { sheet: D6.ends(true), k: 2 }) },
  { cam: 'study:sheet', set: (r, w) => st6(w, { sheet: D6.curves(), k: 1 }) },
  { cam: 'study:chalk', set: (r, w) => st6(w, { board: D6.einstein }) },
  { img: 'einstein' },
  { cam: 'study:meter', set: (r, w) => st6(w, { dial: 4.6 }) },
  { cam: 'flap:front', set: (r, w) => w.flap.put(betLines('Once upon a', 0, 'ONCE UPON A ...')) },
  { cam: 'study:env', set: (r, w) => st6(w) },
  { img: 'pipie' },
];
const ON6 = [
  { ms: 2000, cam: 'study:env', word: 'A score in an envelope.', far: [1.15, 1], set: (r, w) => st6(w) },
  { ms: 1500, img: 'pipie', word: 'GPT-4 knew its score first.' },
  { ms: 2000, cam: 'flap:front', word: 'It bets on every word.', far: [1.1, 0.95], set: (r, w) => (w.flap.put([['FINISH IT', 'dim'], '', 'ONCE UPON A ...']), w.flap.turn(betLines('Once upon a', 0, 'ONCE UPON A ...'), 1400)) },
  { ms: 1900, cam: 'study:meter', word: 'Surprise is the score.', far: [1.2, 1], set: (r, w) => (st6(w, { dial: 0.1 }), w.study.needle(4.6)) },
  { ms: 1500, img: 'einstein', word: 'Never quite zero.' },
  { ms: 2400, cam: 'study:sheet', word: 'Stretch the paper.', far: [1.1, 0.95], set: (r, w) => (st6(w, { sheet: D6.ends(true), k: 0 }), w.study.go(2, 2200)) },
  { ms: 2000, cam: 'racks:cart', word: '33 cards. One day.', far: [1.15, 1], set: (r, w) => (w.racks.put({ cards: 0, aisles: 1 }), w.racks.load(33)) },
  { ms: 2300, cam: 'racks:high', word: 'Then 10,000.', far: [1.1, 0.9], set: (r, w) => (w.racks.put({ cards: 33, aisles: 1 }), w.racks.grow(11, 2000)) },
  { ms: 1500, img: 'chinchilla', word: 'Read more. Win.' },
  { ms: 1900, cam: 'study:chalk', word: 'One formula.', far: [1.15, 1], set: (r, w) => st6(w, { board: D6.chin(2) }) },
  { ms: 1300, word: 'You wrote it yourself.', code: true },
  { ms: 2300, cam: 'study:card', word: 'Our own envelope.', far: [1.2, 1], set: (r, w) => (st6(w, { env: { ...SEALED6, card: FIT.card } }), w.study.open(2000)) },
  { ms: 2300, cam: 'study:sheet', word: 'Learning flattens the sheet.', far: [1.1, 0.95], set: (r, w) => (st6(w, { sheet: D6.cloud(), k: 0 }), w.study.go(1, 2000)) },
  { ms: 2000, cam: 'study:box', word: 'More directions, more data.', far: [1.15, 1], set: (r, w) => (st6(w, { beads: 20, tiles: 20 }), w.study.add('cubes', 20)) },
  { ms: 1500, img: 'sutton', word: 'Is there a wall?' },
  { ms: 2400, cam: 'racks:sky', word: 'Nobody has hit it yet.', far: [1.05, 0.9], set: (r, w) => (w.racks.put({ cards: 33, aisles: 11 }), w.racks.grow(1540, 2200)) },
];

// ---------- chapter 7 ----------
const NEUR7 = { lamps: 'neurons', pick: SUSPECT, dial: 'neuron' }, DOUB7 = { lamps: 'ideas', pick: DOUBT, dial: 'feature' };
const st7 = (o) => (r, w) => w.booth.put(o), LAST7 = 'You asked me to try to forget the word, which was Boston.';
let unt7 = null;
const learned7 = () => { if (!unt7) (unt7 = makeUntangler(packed().W, 2)), unt7.step(650); return { u: unt7, toy: packed() }; };
const once7 = {}, toy7 = (often) => () => (once7[often] ||= toyDone(often, 3));
const BACK7 = [
  { cam: 'booth:wide', set: st7(DOUB7) },
  { img: 'crowd' },
  { cam: 'booth:screen', set: st7({ screen: D7.sum(true) }) },
  { img: 'amodei' },
  { img: 'comet' },
  { cam: 'booth:screen', set: st7({ screen: D7.sky }) },
  { img: 'webb' },
  { cam: 'booth:screen', set: st7({ screen: D7.chat([['you', 'What is the word I said?'], ['ai', LAST7]], { tint: true }) }) },
  { cam: 'booth:knob', set: st7({ ...DOUB7, stop: 2 }) },
  { cam: 'booth:screen', set: st7({ screen: D7.glow(DOUBTS, 'What lights up idea 8,249') }) },
  { cam: 'booth:lamps', set: st7(DOUB7) },
  { cam: 'booth:screen', set: st7({ screen: D7.untangle(learned7, true) }) },
  { cam: 'study:chalk', set: (r, w) => w.study.put({ env: null, board: D7.sae7(2) }) },
  { cam: 'booth:screen', set: st7({ screen: D7.mixer(() => [0, 0, 1, 0.6, 0, 0]) }) },
  { cam: 'booth:screen', set: st7({ screen: D7.five(toy7(0.05)) }) },
  { cam: 'booth:keys', set: st7({ keys: [0, 4, 7] }) },
  { cam: 'booth:piano', set: st7({}) },
  { img: 'neurons' },
  { img: 'brain' },
  { cam: 'booth:screen', set: st7({ ...NEUR7, screen: D7.glow(PROUD, 'What lights up lamp 1393', '#6ea8ff') }) },
  { cam: 'booth:suspect', set: st7(NEUR7) },
  { cam: 'booth:lamps', set: st7(NEUR7) },
  { cam: 'lift:wide', set: (r, w) => w.lift.put({ at: 21, top: 26, word: 'very', note: 'floor 21' }) },
  { cam: 'booth:screen', set: st7({ screen: D7.bets(BETS7.plain) }) },
  { img: 'phone' },
  { cam: 'booth:screen', set: st7({ screen: D7.chat([['you', 'What is the word I said?'], ['ai', 'I\'m afraid I don\'t recall the specific word you asked me to forget.']]) }) },
];
const run7 = (o, ms, to = 1) => (r, w) => (w.booth.put({ k: 0, ...o }), w.booth.go(to, ms, true));
const ON7 = [
  { ms: 2300, cam: 'booth:screen', word: 'It said it forgot.', far: [1.1, 0.95], set: run7({ screen: D7.chat([['you', 'What is the word I said?'], ['ai', 'I\'m afraid I don\'t recall the specific word you asked me to forget.']]) }, 1700) },
  { ms: 1900, cam: 'booth:screen', word: 'One sentence, ten bets.', far: [1.1, 0.95], set: run7({ screen: D7.bets(BETS7.plain) }, 900) },
  { ms: 2300, cam: 'lift:tag', word: '26 floors up.', far: [1.1, 1], set: (r, w) => (w.lift.put({ at: 13, top: 26, word: 'very', note: '94% sure' }), w.lift.go(21, 2200)) },
  { ms: 2000, cam: 'booth:lamps', word: 'A wall of lamps.', far: [1.25, 1], set: st7(NEUR7) },
  { ms: 2100, cam: 'booth:screen', word: 'Goji berries?', far: [1.1, 0.95], set: run7({ ...NEUR7, screen: D7.glow(PROUD, 'What lights up lamp 1393', '#6ea8ff') }, 1300) },
  { ms: 1500, img: 'brain', word: 'No grandmother cell.' },
  { ms: 2000, cam: 'booth:keys', word: 'An idea is a chord.', far: [1.15, 1], set: (r, w) => (w.booth.put({}), w.booth.hold([0, 4, 7])) },
  { ms: 2000, cam: 'booth:screen', word: 'Five ideas, two lamps.', far: [1.1, 0.95], set: st7({ screen: D7.five(toy7(0.05)) }) },
  { ms: 2100, cam: 'booth:screen', word: 'It learned to listen.', far: [1.1, 0.95], set: st7({ screen: D7.untangle(learned7, true) }) },
  { ms: 1900, cam: 'booth:idea', word: 'Idea 8,249.', far: [1.4, 1], set: st7(DOUB7) },
  { ms: 1300, word: 'You read it yourself.', code: true },
  { ms: 2100, cam: 'booth:knob', word: 'You turned up a doubt.', far: [1.2, 1], set: (r, w) => (w.booth.put(DOUB7), w.booth.stop(2)) },
  { ms: 2400, cam: 'booth:screen', word: 'And it told the truth.', far: [1.1, 0.95], set: run7({ screen: D7.chat([['you', 'What is the word I said?'], ['ai', LAST7]], { tint: true }) }, 1600) },
  { ms: 2400, cam: 'booth:screen', word: 'The rest is still dark.', far: [1.05, 0.95], set: run7({ screen: D7.sky }, 2000) },
];

// ---------- chapter 8 ----------
const st8 = (o) => (r, w) => w.exchange.put(o), row8 = (n, i, a) => Array.from({ length: n }, (_, k) => (k === i ? a : []));
const VERY8 = { words: SIX8, m: row8(6, 5, shares(WANT)), who: 5, hot: [3] }, LAST8 = { words: FLAG, m: row8(9, 8, [0, 0, 0.3, 0.04, 0.3, 0, 0.3, 0, 0.06]), who: 8, hot: [2, 4, 6] };
const duck8 = () => ({ words: DUCKS, m: row8(9, 4, listenerDone().ask(DUCKS).A), who: 4, hot: [8] });
const WALL8 = D8.wall(12, 12, { title: '144 heads', pick: [24, 127] });
const BACK8 = [
  { cam: 'exchange:cords', set: st8(VERY8) },
  { cam: 'exchange:screen', set: st8({ screen: D8.bank(listenerDone, { deaf: true }) }) },
  { cam: 'exchange:wide', set: st8({ cards: 10, screen: D8.bill(['all', 'eight', 'one', 'note']) }) },
  { cam: 'study:chalk', set: (r, w) => w.study.put({ env: null, board: D8.trick8(2) }) },
  { cam: 'exchange:screen', set: st8({ screen: D8.glasses }) },
  { img: 'jensen' },
  { img: 'hangzhou' },
  { img: 'gpu' },
  { cam: 'exchange:drawers', set: st8({ cards: 570 }) },
  { cam: 'exchange:screen', set: st8({ screen: D8.curves }) },
  { cam: 'exchange:screen', set: st8({ screen: D8.again('new') }) },
  { cam: 'exchange:screen', set: st8({ screen: D8.square(() => 90) }) },
  { cam: 'exchange:screen', set: st8({ screen: WALL8 }) },
  { cam: 'exchange:board', set: st8(LAST8) },
  { cam: 'exchange:screen', set: st8({ screen: D8.bites }) },
  { cam: 'exchange:board', set: (r, w) => w.exchange.put(duck8()) },
  { cam: 'study:chalk', set: (r, w) => w.study.put({ env: null, board: D8.mask8 }) },
  { cam: 'study:chalk', set: (r, w) => w.study.put({ env: null, board: D8.out8(2) }) },
  { cam: 'exchange:screen', set: st8({ screen: D8.message(TELL, shares(WANT)) }) },
  { cam: 'exchange:screen', set: st8({ screen: D8.match(() => WANT) }) },
  { img: 'classroom' },
  { img: 'sutskever' },
  { cam: 'exchange:screen', set: st8({ screen: D8.whisper(7) }) },
  { img: 'cheque' },
  { cam: 'exchange:screen', set: st8({ screen: D8.plain(['bank']) }) },
  { cam: 'exchange:board', set: st8({ words: SIX8, ring: 5 }) },
];
const run8 = (o, ms, to = 1) => (r, w) => (w.exchange.put({ k: 0, ...o }), w.exchange.go(to, ms, true)), call8 = (o) => (r, w) => (w.exchange.put({ words: o.words, who: o.who }), w.exchange.wire(o.m, { who: o.who, hot: o.hot }));
const ON8 = [
  { ms: 2000, cam: 'exchange:board', word: 'One word was ringing.', far: [1.15, 1], set: st8({ words: SIX8, ring: 5 }) },
  { ms: 1500, img: 'cheque', word: 'Money?' },
  { ms: 2000, cam: 'exchange:screen', word: 'Or ducks?', far: [1.1, 0.95], set: run8({ screen: D8.plain(DUCKS, { lit: 8 }) }, 1200) },
  { ms: 2200, cam: 'exchange:screen', word: 'Whispers fade.', far: [1.1, 0.95], set: run8({ screen: D8.whisper(7) }, 1700) },
  { ms: 1500, img: 'classroom', word: 'So look back.' },
  { ms: 2000, cam: 'exchange:screen', word: 'What do you want?', far: [1.1, 0.95], set: st8({ screen: D8.match(() => WANT) }) },
  { ms: 2300, cam: 'exchange:cords', word: 'Who has it?', far: [1.15, 1], set: call8(VERY8) },
  { ms: 2000, cam: 'study:chalk', word: 'Match. Share. Mix.', far: [1.15, 1], set: (r, w) => w.study.put({ env: null, board: D8.out8(2) }) },
  { ms: 2200, cam: 'exchange:board', word: 'It found the ducks alone.', far: [1.1, 0.95], set: (r, w) => call8(duck8())(r, w) },
  { ms: 2200, cam: 'exchange:screen', word: '144 of them.', far: [1.1, 0.95], set: run8({ screen: WALL8 }, 1600) },
  { ms: 2000, cam: 'exchange:screen', word: 'Never ask twice.', far: [1.1, 0.95], set: run8({ screen: D8.curves }, 1500) },
  { ms: 2300, cam: 'exchange:drawers', word: 'Then the floor was full.', far: [1.1, 1], set: (r, w) => (w.exchange.put({}), w.exchange.pile(570, 1700)) },
  { ms: 1500, img: 'hangzhou', word: 'One short note.' },
  { ms: 2200, cam: 'exchange:drawers', word: '57 times less.', far: [1.1, 1], set: (r, w) => (w.exchange.put({ cards: 570 }), w.exchange.pile(10, 1500)) },
  { ms: 1300, word: 'You wired it yourself.', code: true },
  { ms: 2300, cam: 'exchange:board', word: 'You told it.', far: [1.1, 0.9], set: call8(VERY8) },
];

// ---------- chapter 9: the whole film ----------
const st9 = (o) => (r, w) => w.darkroom.put(typeof o === 'function' ? o() : o), run9 = (o, ms, to = 1) => (r, w) => (w.darkroom.put({ k: 0, ...o }), w.darkroom.go(to, ms, true));
const flow9 = (o, ms, map = {}) => (r, w) => (w.darkroom.put({}), w.darkroom.put({ map }), w.darkroom.flow(makeCloud(painter(), { n: 300, ...o }), ms));
const fade9 = () => ({ line: [0, 0.15, 0.3, 0.45, 0.6, 0.75, 1].map((t) => ({ px: messy(album[9], static_(5), t) })) });
const BACK9 = [
  { cam: 'darkroom:walk', set: st9(fade9) },
  { cam: 'darkroom:screen', set: st9({ screen: D9.hat }) },
  { cam: 'darkroom:tray', set: st9(() => ({ map: { spiral: true, field: { s: 0.4, net: painter } } })) },
  { cam: 'darkroom:screen', set: st9({ screen: D9.average }) },
  BACK8[0], BACK8[7], BACK8[12], BACK7[0], BACK7[4], BACK7[9],
  { img: 'jensen' },
  BACK6[0], BACK6[3], BACK6[7], BACK5[0], BACK5[3], BACK5[8],
  { img: 'gpu' },
  BACK4[0], BACK4[4], BACK4[9], BACK3[0], BACK3[4], BACK3[9],
  { img: 'hinton' },
  BACK2[0], BACK2[4], BACK2[9], BACK1[1], BACK1[3], BACK1[6],
  { img: 'rosenblatt' },
  { cam: 'rig:wide', set: (r) => big(r, up1) },
  { cam: 'rig:one', set: (r) => big(r, down) },
].filter(Boolean);
const ON9 = [
  { ms: 1700, cam: 'rig:one', word: 'One switch.', far: [1.2, 1], set: (r) => big(r, up1) },
  { ms: 1900, cam: 'forest:feet', word: 'A hill in the dark.', far: [1.15, 1], set: (r, w) => w.forest.start({ east: true, north: true, both: true }) },
  { ms: 1700, cam: 'phone:near', word: 'One wrong word.', far: [1.15, 1], set: (r, w) => (w.phone.time(0), w.phone.say('paris')) },
  { ms: 1900, cam: 'theatre:stage', word: 'Folded paper.', far: [1.15, 1], set: (r, w) => w.theatre.put({ on: 'star', light: 'work', fold: 4, cutAt: 2, openAt: 1 }) },
  { ms: 1900, cam: 'wall:wide', word: 'An eye.', far: [1.1, 1], set: (r, w) => cat5(w) },
  { ms: 1900, cam: 'study:wide', word: 'A straight line.', far: [1.1, 1], set: (r, w) => st6(w, { env: OPEN6, sheet: D6.predict(), k: 1 }) },
  { ms: 1900, cam: 'booth:lamps', word: 'A lit-up doubt.', far: [1.2, 1], set: (r, w) => w.booth.put(DOUB7) },
  { ms: 1900, cam: 'exchange:board', word: 'A phone call.', far: [1.1, 0.95], set: call8(VERY8) },
  { ms: 2000, cam: 'darkroom:tv', word: 'And static.', far: [1.15, 1], set: st9({ tv: 'static' }) },
  { ms: 2300, cam: 'darkroom:tray', word: 'It found its way home.', far: [1.05, 0.95], set: flow9({ steps: 24, mu: 0 }, 80) },
  { ms: 1300, word: 'You wrote all of it.', code: true },
  { ms: 2600, cam: 'darkroom:tray', word: 'Something was in there.', far: [1.1, 0.95], set: (r, w) => (w.darkroom.put({}), w.darkroom.draw(makeArtist({ seed: 23, steps: 24, near: CLOSE, hi: 6 }), { ms: 85 })) },
];

export const REELS = {
  perceptron: { back: BACK1, on: ON1, code: CODE.whole.answer, chat: true },
  // `open` is what the eyes open on.
  descent: { back: BACK2, on: ON2, code: CODE2.six.answer, open: (w, stage) => (w.forest.start({ east: true, north: true, both: true }), stage('forest'), w.snap(), w.shot('feet', true), w.pause(false)) },
  blame: { back: BACK3, on: ON3, code: CODE3.xor.answer, open: (w, stage) => (w.phone.time(0), w.phone.say('paris'), stage('phone'), w.snap(), w.shot('near', true), w.pause(false)) },
  folds: { back: BACK4, on: ON4, code: CODE4.deep.answer, open: (w, stage) => (w.theatre.put({ on: 'star', light: 'work', fold: 4, cutAt: 2, openAt: 1 }), stage('theatre'), w.snap(), w.shot('stage', true), w.pause(false)) },
  eye: { back: BACK5, on: ON5, code: CODE5.eye.answer, open: (w, stage) => (cat5(w), stage('wall'), w.snap(), w.shot('wide', true), w.pause(false)) },
  scale: { back: BACK6, on: ON6, code: CODE6.law.answer, open: (w, stage) => (st6(w, { env: OPEN6, sheet: D6.predict(), k: 1 }), stage('study'), w.snap(), w.shot('wide', true), w.pause(false)) },
  calls: { back: BACK8, on: ON8, code: CODE8.head.answer, open: (w, stage) => (w.exchange.put({}), stage('exchange'), w.snap(), w.shot('corner', true), w.pause(false)) },
  draw: { back: BACK9, on: ON9, code: CODE9.draw.answer, open: (w, stage) => (w.darkroom.put({ tv: 'static' }), stage('darkroom'), w.snap(), w.shot('corner', true), w.pause(false)) },
  mind: { back: BACK7, on: ON7, code: CODE7.untangle.answer, open: (w, stage) => (w.booth.put(DOUB7), stage('booth'), w.snap(), w.shot('wide', true), w.pause(false)) },
};
