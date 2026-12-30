// What the buttons of chapter 9 do. acts.js explains `wait`.
import { makeArtist, makeNet, NAMES, trainer, YOUNG } from './mind9.js';

export function makeActs9({ world, ctx, sfx, changed, until, beat }) {
  const D = () => world.darkroom, flag = (k, v = true) => ((ctx()[k] = v), changed());

  return {
    // Play the drawing on the projector screen, or the walk in the tray.
    async play9(wait) {
      const { to = 1, ms = 1800, snd = 'type', flag: f, lin = true, end = 'ding' } = beat().play;
      D().go(to, ms, lin);
      if (!(await until(wait, () => !D().s.busy, 90, () => sfx(snd, 0.35)))) return;
      sfx(end, 0.5);
      flag(f);
    },
    // Three hundred dots of static, following the arrows.
    async flow9(wait) {
      const { make, ms = 80, flag: f, end = 'reveal' } = beat().flow;
      D().flow(make(ctx()), ms);
      sfx('swoosh', 0.6);
      if (!(await until(wait, () => !D().s.busy, 110, () => sfx('step', 0.2)))) return;
      sfx(end, 0.6);
      flag(f);
    },
    // A picture comes up in the tray.
    async draw9(wait) {
      const { make, ms = 110, keep, cap, flag: f, end = 'reveal' } = beat().draw;
      D().draw(make(), { ms, keep, cap });
      sfx('swoosh', 0.6);
      if (!(await until(wait, () => !D().s.busy, 130, () => sfx('page', 0.22)))) return;
      sfx(end, 0.8);
      flag(f);
    },
    // Several pictures in a row, each one hung on the line when it is done.
    async rolls9(wait) {
      const { seeds, near, flag: f } = beat().rolls, line = [];
      D().hang([]);
      for (const seed of seeds) {
        const a = makeArtist({ seed, near, steps: near ? 24 : 16, hi: near ? 6 : 20 });
        D().draw(a, { ms: near ? 45 : 50, beside: [...line] });
        if (!(await until(wait, () => !D().s.busy, 130, () => sfx('page', 0.2)))) return;
        line.push({ px: a.x.slice(), cap: near ? 'new' : `${NAMES[a.whose().face]}, again` });
        D().hang([...line]);
        sfx('ding', 0.5);
        if (!(await wait(160))) return;
      }
      sfx('reveal', 0.6);
      flag(f);
    },
    // The little machine practises live. Its arrows start out pointing anywhere.
    async learn9(wait) {
      const c = ctx();
      c.net9 = makeNet(40, YOUNG.seed);
      c.learn9 = trainer(c.net9, YOUNG);
      sfx('power', 0.5);
      for (let k = 0; k < 90; k++) {
        c.learn9.step(YOUNG.steps / 90);
        if (k % 2 === 0) D().redraw(), changed();
        if (k % 6 === 0) sfx('type', 0.25);
        if (!(await wait(24))) return;
      }
      D().redraw();
      sfx('reveal', 0.7);
      flag('taught9');
    },
  };
}
