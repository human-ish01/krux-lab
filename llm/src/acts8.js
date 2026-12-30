// What the buttons of chapter 8 do. acts.js explains `wait`.
import { makeListener } from './mind8.js';

export function makeActs8({ world, ctx, sfx, changed, until, beat }) {
  const X = () => world.exchange, flag = (k, v = true) => ((ctx()[k] = v), changed());

  return {
    // Play the drawing on the call board. The beat says how far, how long and which flag to set.
    async play8(wait) {
      const { to = 1, ms = 1800, snd = 'type', flag: f, lin = true, end = 'ding' } = beat().play;
      X().go(to, ms, lin);
      if (!(await until(wait, () => !X().s.busy, 90, () => sfx(snd, 0.35)))) return;
      sfx(end, 0.5);
      flag(f);
    },
    // Pull the cords this beat names.
    async wire8(wait) {
      const { m, who, hot, flag: f, end = 'ding' } = beat().wire;
      X().wire(m, { who, hot });
      sfx('detent', 1);
      if (!(await until(wait, () => !X().s.busy, 120, () => sfx('step', 0.25)))) return;
      sfx(end, 0.5);
      flag(f);
    },
    // For readers who would rather press a button than click a jack: try the next word.
    async plug8() { const c = ctx(); X().onJack?.([4, 2, 1, 0, 3][(c.tries8 = (c.tries8 ?? -1) + 1) % 5]); },
    // One press, one line shorter.
    async shorter8() {
      const c = ctx(), draw = beat().draw;
      if (!draw) return;
      c.short++;
      world.study.board(draw(c.short));
      sfx('page', 0.9);
      changed();
    },
    // The little machine finds out by itself whom "bank" should call.
    async listen8(wait) {
      const c = ctx();
      c.ear8 = makeListener();
      sfx('power', 0.5);
      for (let k = 0; k < 100; k++) {
        c.ear8.step(k < 60 ? 2 : 5);
        X().tune();
        if (k % 5 === 0) sfx('type', 0.25);
        if (!(await wait(45))) return;
      }
      sfx('reveal', 0.7);
      flag('heard8');
    },
    // Cards for one word, by the plan this beat uses.
    async cards8(wait) {
      const { n, ms = 2200, plan, flag: f, end = 'thud' } = beat().cards;
      if (plan) ctx().plan8 = plan;
      X().pile(n, ms);
      if (!(await until(wait, () => !X().s.busy, 70, () => sfx('page', 0.5)))) return;
      sfx(end, 0.8);
      flag(f);
    },
  };
}
