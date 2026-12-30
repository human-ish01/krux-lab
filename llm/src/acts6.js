// What the buttons of chapter 6 do. acts.js explains `wait`.
import { betLines, GOPHER, NAMES, READ } from './scale6.js';
import * as D from './sets/sheets6.js';

export function makeActs6({ world, ctx, sfx, changed, until, beat }) {
  const S = () => world.study, flag = (k, v = true) => ((ctx()[k] = v), changed());
  // Turn the board over, line by line, with the sound of it.
  const flap = async (wait, lines, ms = 1500) => {
    world.flap.turn(lines, ms);
    sfx('riser', 0.4);
    return until(wait, () => !world.flap.s.busy, 90, () => sfx('type', 0.35));
  };
  // Move the drawing on the blackboard or the paper to k, and wait for it.
  const go = async (wait, k, ms, sound = 'whoosh', lin = false) => {
    S().go(k, ms, lin);
    sfx(sound, 0.5);
    return until(wait, () => !S().s.busy, 120, changed);
  };
  const more = (key, n, done) => async (wait) => {
    S().add(key, n);
    sfx('shutter', 0.5);
    for (let k = 0; k < 6; k++) { sfx('type', 0.2); if (!(await wait(280))) return; }
    sfx('step', 0.6);
    flag(done);
  };
  const grow = (n, shot, done) => async (wait) => {
    world.racks.grow(n, n > 100 ? 4600 : 3000);
    sfx('riser', 0.6);
    if (!(await wait(500))) return;
    world.shot(shot);
    if (!(await until(wait, () => !world.racks.s.busy, 150, () => sfx('type', 0.15)))) return;
    sfx('impact', 0.5);
    flag(done);
  };

  return {
    async land6(wait) {
      sfx('whoosh', 0.6);
      if (!(await wait(700))) return;
      S().board(D.gpt4(1));
      sfx('reveal', 0.9);
      flag('landed');
    },
    async askOnce(wait) {
      if (await flap(wait, betLines('Once upon a', 0, 'ONCE UPON A ...'))) sfx('ding', 0.5), flag('asked');
    },
    async won6(wait) {
      if (await flap(wait, GOPHER.lines(true))) sfx('title', 0.7), flag('won6');
    },
    async names6(wait) {
      if (await flap(wait, NAMES.lines(true), 2000)) sfx('reveal', 0.6), flag('named');
    },
    // One press, one line shorter. The beat knows what is on the board.
    async shorter6() {
      const c = ctx(), draw = beat().draw;
      if (!draw) return;
      c.short++;
      S().board(draw(c.short));
      sfx('page', 0.9);
      changed();
    },
    // The machine reads, one word at a time, and the needle follows its surprise.
    async read6(wait) {
      const c = ctx(), toks = READ[c.reader], n = toks.length;
      let last = -1;
      S().sheet(D.read(toks));
      S().s.k = 0;
      S().go(1, n * 170, true);
      const ok = await until(wait, () => !S().s.busy, 50, () => {
        const i = Math.min(n - 1, Math.floor(S().s.k * n));
        if (i === last) return;
        last = i;
        S().needle(Math.min(5.3, toks[i][1]));
        if (toks[i][1] > 3) sfx('thud', 0.25);
        changed();
      });
      if (!ok) return;
      sfx('ding', 0.5);
      flag(c.reader === 1 ? 'read1' : 'read4');
    },
    async train6(wait) { if (await go(wait, 1, 5200, 'power')) sfx('reveal', 0.8), flag('trained6'); },
    async stretch6(wait) { if (await go(wait, 2, 3800, 'tear')) sfx('title', 0.8), flag('stretched'); },
    async edge6(wait) { if (await go(wait, 1, 2400, 'snip')) sfx('reveal', 0.7), flag('edged'); },
    async learn6(wait) { if (await go(wait, 1, 4200, 'power')) sfx('reveal', 0.9), flag('islands'); },
    async real6(wait) {
      if (!(await go(wait, 1, 1800, 'riser'))) return;
      sfx('impact', 0.7);
      flag('real7');
    },
    async open6(wait) {
      S().open(2800);
      sfx('tear', 0.8);
      if (!(await until(wait, () => !S().s.busy, 120))) return;
      sfx('reveal', 0.9);
      flag('opened');
    },
    async roll6() {
      const c = ctx();
      c.rolls++;
      S().board(D.digits(c.rolls));
      sfx('shutter', 0.6);
      changed();
    },
    beads10: more('beads', 10, 'b10'),
    beads20: more('beads', 20, 'b20'),
    tiles20: more('tiles', 20, 't20'),
    cubes20: more('cubes', 20, 'c20'),
    async load6(wait) {
      world.racks.load(33);
      sfx('shutter', 0.6);
      if (!(await until(wait, () => !world.racks.s.busy, 70, () => sfx('step', 0.15)))) return;
      sfx('power', 0.8);
      flag('loaded');
    },
    grow6: grow(11, 'high', 'grew6'),
    today6: grow(1540, 'sky', 'today6'),
  };
}
