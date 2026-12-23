// The maths on the detective's wall, worked out live. One place (Paris), one knob, three steps:
//   score = what came in × knob      guess = its slice of the pie      wrong = −log(guess)
// and the slope of each step, exactly, next to the slope you get by nudging.

import { PLACES } from './blame.js';

export const CAME = PLACES[1].at[1]; // how far east Paris is
export const NAMES = ['Madrid', 'Paris', 'Berlin'];

export function crime(w = 0) {
  const s = [CAME, CAME * w, -CAME], e = s.map(Math.exp), pie = e.reduce((a, b) => a + b, 0), p = e.map((v) => v / pie);
  return { w, s, e, pie, p, wrong: -Math.log(p[1]) };
}
export const START = crime(0);
// Turn the knob a hair, and see how far the other end goes.
export const HAIR = 0.01;
export const NUDGED = crime(HAIR);
export const MOVED = NUDGED.wrong - START.wrong;
// The same thing without touching the knob: one slope for each string.
export const BLAME = START.p.map((p, k) => p - (k === 1 ? 1 : 0));
export const SLOPE = CAME * BLAME[1];
// All six: the three knobs, then the three that add a little extra.
export const SIX = [...BLAME.map((b) => CAME * b), ...BLAME];
// Training, as small as it gets: guess, how wrong, blame, turn. Then again.
export const RATE = 0.1;
export const blameOf = (c) => CAME * (c.p[1] - 1);
// A knob in the middle, with three strings. The numbers are the ones in the Python step.
export const FAN = { theirs: [0.5, -0.2, 0.1], knobs: [1, 2, 3] };
FAN.each = FAN.theirs.map((b, k) => b * FAN.knobs[k]);
FAN.mine = FAN.each.reduce((a, b) => a + b, 0);
