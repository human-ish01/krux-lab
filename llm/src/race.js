// Two copies of Tiny, the same random knobs, the same 49 sentences. One feels the slope and steps
// down. The other changes every knob a little at random, asks "better or worse?", and keeps what helped.
// A look is one pass over the 49 sentences. A slope costs about three looks, and is charged as three.

import { dice, fresh, KNOBS, LESSONS, loss, slope, talk } from './tiny.js';

export const LOOKS = 1200;
const SHAKE = 0.01, RATE = 0.6; // the best shake of the sizes we tried: 0.003, 0.01 and 0.03

export function race(seed = 7) {
  const { g } = dice(seed), voice = [dice(5), dice(6)], s = new Float64Array(KNOBS);
  const start = fresh(41), was = loss(start, LESSONS);
  const down = { w: start.slice(), looks: 0, wrong: was, curve: [[0, was]] }, guess = { w: start.slice(), looks: 0, wrong: was, curve: [[0, was]], kept: 0 };
  return {
    down,
    guess,
    get done() {
      return down.looks >= LOOKS && guess.looks >= LOOKS;
    },
    // Always the one that has looked less goes next, so they stay level.
    go() {
      if (down.looks <= guess.looks) {
        slope(down.w, LESSONS, s);
        for (let i = 0; i < KNOBS; i++) down.w[i] -= RATE * s[i];
        down.looks += 3;
        if (down.looks % 24 === 0) (down.wrong = loss(down.w, LESSONS)), down.curve.push([down.looks, down.wrong]);
      } else {
        const q = guess.w.slice();
        for (let i = 0; i < KNOBS; i++) q[i] += g() * SHAKE;
        const l = loss(q, LESSONS);
        guess.looks++;
        if (l < guess.wrong) (guess.wrong = l), (guess.w = q), guess.kept++;
        if (guess.looks % 24 === 0) guess.curve.push([guess.looks, guess.wrong]);
      }
    },
    // Something it says right now. When it has nothing to say, ask again.
    say(who) {
      let text = '';
      for (let k = 0; k < 8 && !text; k++) text = talk(who === 'down' ? down.w : guess.w, voice[who === 'down' ? 0 : 1].r, '', 8);
      return text;
    },
  };
}
