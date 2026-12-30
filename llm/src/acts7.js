// What the buttons of chapter 7 do. acts.js explains `wait`.
import { BETS7, CHORDS, GOES, LENS, makeToy, makeUntangler, pc, roll, toyDone } from './mind7.js';
import * as D from './sets/sheets7.js';

// The machine with two lamps, once its five ideas are squeezed in. The untangler works on this one.
let toy_ = null;
export const packed = () => (toy_ ||= toyDone(0.05, 3));

export function makeActs7({ world, ctx, sfx, changed, until, beat }) {
  const B = () => world.booth, flag = (k, v = true) => ((ctx()[k] = v), changed());

  return {
    // Play the drawing on the screen. The beat says how far, how long and which flag to set.
    async play7(wait) {
      const { to = 1, ms = 1800, snd = 'type', flag: f, lin = true, end = 'ding' } = beat().play;
      B().go(to, ms, lin);
      if (!(await until(wait, () => !B().s.busy, 90, () => sfx(snd, snd === 'type' ? 0.4 : 0.15)))) return;
      sfx(end, 0.5);
      flag(f);
    },
    // Roll the dice over the ten bets.
    async dice7(wait) {
      const c = ctx();
      const was = c.rolled7;
      let w = roll(BETS7.plain);
      if (w === was) w = roll(BETS7.plain); // the same twice in a row is fair, but dull
      for (let k = 0; k < 9; k++) {
        B().screen(D.bets(BETS7.plain, { pick: BETS7.plain[(k * 7 + 3) % 10][0] }), 1);
        sfx('type', 0.6);
        if (!(await wait(50 + k * 16))) return;
      }
      B().screen(D.bets(BETS7.plain, { pick: w }), 1);
      sfx('step', 0.6);
      if (!(await wait(650))) return;
      B().screen(D.goesOn(w, GOES[w], { title: `Roll ${(c.rolls7 || 0) + 1}` }), 0);
      B().go(1, 1300, true);
      if (!(await until(wait, () => !B().s.busy, 80, () => sfx('type', 0.3)))) return;
      c.rolled7 = w;
      c.rolls7 = (c.rolls7 || 0) + 1;
      changed();
    },
    // One press, one line shorter.
    async shorter7() {
      const c = ctx(), draw = beat().draw;
      if (!draw) return;
      c.short++;
      world.study.board(draw(c.short));
      sfx('page', 0.9);
      changed();
    },
    // Up 26 floors, and on every floor the machine has to say what it would answer now.
    async ride7(wait) {
      const L = world.lift;
      L.go(26, 11500);
      sfx('power', 0.5);
      let was = 0;
      const ok = await until(wait, () => !L.s.busy, 60, () => {
        const n = Math.max(1, Math.min(26, Math.round(L.s.at)));
        if (n === was) return;
        was = n;
        const [t, p] = LENS[n][0];
        L.tag(t.trim() === '<bos>' ? '(start)' : t.trim(), `${pc(p)} sure`);
        sfx('type', 0.7);
        changed();
      });
      if (!ok) return;
      sfx('ding', 0.6);
      flag('rode7');
    },
    // For readers who would rather press a button than turn the knob.
    async turn7() { B().stop((B().s.stop + 1) % 3); },
    // Hold three keys down.
    async chord7(wait) {
      const c = ctx(), list = beat().chords, k = c.chord7 || 0, ch = CHORDS.find((q) => q.id === list[k % list.length]);
      B().hold(ch.keys);
      ch.keys.forEach((n) => sfx('note', 0.8, 24 + n));
      c.chord7 = k + 1;
      c.chordName7 = ch.name;
      changed();
      await wait(100);
    },
    // Several chords at once: the reader has to find out which.
    async song7(wait) {
      const f = [5, 9, 0], g = [7, 11, 2];
      B().hold([...f, ...g]);
      f.forEach((n) => sfx('note', 0.9, 24 + n));
      g.forEach((n) => sfx('note', 0.5, 24 + n));
      if (!(await wait(1400))) return;
      flag('heard7');
    },
    // The small machine learns, here and now.
    async toy7(wait) {
      const c = ctx(), { often, seed, flag: f } = beat().toy;
      c.toy7 = makeToy(often, seed);
      sfx('power', 0.5);
      for (let k = 0; k < 75; k++) {
        c.toy7.step(40);
        B().redraw();
        if (k % 4 === 0) sfx('type', 0.25);
        if (!(await wait(36))) return;
      }
      sfx('reveal', 0.7);
      flag(f);
    },
    // The untangler learns from the dots alone.
    async untangle7(wait) {
      const c = ctx();
      c.unt7 = makeUntangler(packed().W, 2);
      sfx('power', 0.5);
      for (let k = 0; k < 100; k++) {
        c.unt7.step(k < 30 ? 3 : 8);
        B().redraw();
        if (k % 5 === 0) sfx('type', 0.25);
        if (!(await wait(45))) return;
      }
      sfx('ding', 0.6);
      flag('learned7');
    },
  };
}
