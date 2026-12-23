// What the buttons of chapter 4 do. acts.js explains `wait`.

export function makeActs4({ world, ctx, sfx, changed, until }) {
  const T = () => world.theatre;
  const flag = (k, v = true) => ((ctx()[k] = v), changed());
  // Pull the camera back while the tower grows, one fold at a time.
  const folds = async (wait, to, grow, shot, ms = 900) => {
    const c = ctx();
    if (c.height >= to) return;
    c.height++;
    grow(1e-4 * 2 ** c.height);
    if (shot) world.shot(shot);
    sfx('fold', 1);
    sfx('step', 0.6);
    changed();
    await wait(ms);
    if (c.height === to) sfx('reveal', 0.8);
  };
  // Learn a row of n folds, here and now.
  const learn = (n, steps, done) => async (wait) => {
    const s = T().s;
    T().stop();
    T().look({ lines: [n < 20 ? 1 : 0.5, 0, 0, 0] });
    T().train([n], steps);
    await until(wait, () => !s.busy, 140, (k) => k % 3 === 0 && sfx('type', 0.35));
    if (done) flag(done);
    sfx(done ? 'reveal' : 'step', 0.8);
  };

  return {
    // ---------- the star ----------
    async cutPlain(wait) {
      T().cut();
      sfx('snip', 1);
      if (!(await wait(1500))) return;
      sfx('thud', 0.4);
      flag('cut1');
    },
    async foldStar(wait) {
      const c = ctx();
      if (c.folded >= 4) return;
      c.folded++;
      T().fold(c.folded);
      sfx('fold', 1);
      await wait(1150);
      changed();
    },
    async cutStar(wait) {
      T().cut();
      sfx('snip', 1);
      if (!(await wait(1500))) return;
      sfx('thud', 0.4);
      flag('cut2');
    },
    async openStar(wait) {
      T().open(2800);
      world.shot('top');
      for (let k = 0; k < 4; k++) {
        sfx('fold', 0.8);
        if (!(await wait(640))) return;
      }
      sfx('title', 1);
      flag('opened');
    },
    // ---------- rows of tipping ----------
    async tipIt(wait) {
      T().look({ up: 1 }, 1300);
      sfx('whoosh', 0.4);
      if (!(await wait(1200))) return;
      T().look({ wash: 1, edge: 1 }, 700);
      sfx('fold', 0.5);
      await wait(700);
      flag('tipped');
    },
    // Every row tips what the last one tipped. So the sheet turns, and stays flat.
    async addRows(wait) {
      const c = ctx(), to = [2, 3, 10, 100].find((n) => n > c.rows) || 100, at = [...T().s.knobs], a = 2.4 * Math.log(to), goal = to === 100 ? [-0.45, 0.8, -0.2] : [Math.cos(a) * 0.9, Math.sin(a) * 0.8, 0.3 * Math.cos(a * 1.7)];
      const from = c.rows;
      for (let k = 1; k <= 14; k++) {
        const e = k / 14, s = e * e * (3 - 2 * e);
        T().tilt(at.map((v, j) => v + (goal[j] - v) * s));
        c.rows = Math.round(from + (to - from) * e);
        if (k % 3 === 0) sfx('detent', 0.7), changed();
        if (!(await wait(55))) return;
      }
      sfx('thud', 0.6);
      changed();
    },
    async shorterCard() {
      sfx('pencil', 1);
      T().shorter();
      changed();
    },
    async pressDown(wait) {
      T().look({ lie: 1 }, 1500);
      sfx('fold', 1);
      if (!(await wait(1500))) return;
      T().look({ lines: [1, 0, 0, 0] }, 500);
      sfx('reveal', 0.8);
      flag('pushed4');
    },
    // ---------- one row ----------
    async addThree(wait) {
      const c = ctx(), was = T().now;
      sfx('whoosh', 0.7);
      T().put({ on: 'map', light: 'work', map: { up: 0, lie: 1, wash: 0, edge: 0, lines: [1, 0, 0, 0] } });
      T().again(was);
      world.shot('low');
      T().look({ up: 1 }, 1500);
      if (!(await wait(1500))) return;
      sfx('fold', 1);
      T().look({ wash: 1, edge: 1 }, 700);
      await wait(600);
      c.added = true;
      sfx('reveal', 0.8);
      changed();
    },
    row8: learn(8, 1200),
    row16: learn(16, 1400),
    row64: learn(64, 2000, 'wide64'),
    async dealOne(wait) {
      const c = ctx();
      if (c.dealt >= T().prints) return;
      c.dealt++;
      T().deal(c.dealt);
      sfx('page', 1);
      await wait(700);
      sfx('thud', 0.35);
      changed();
    },
    // ---------- in half ----------
    async foldHalf(wait) {
      const c = ctx();
      if (c.halved >= 6) return;
      c.halved++;
      T().fold(c.halved, 900);
      sfx('fold', 1);
      await wait(950);
      changed();
    },
    async pokeIt(wait) {
      sfx('snip', 0.6);
      if (!(await wait(420))) return;
      T().poke();
      sfx('step', 1);
      await wait(400);
      flag('poked');
    },
    async openHalf(wait) {
      T().open(3400);
      for (let k = 0; k < 6; k++) {
        sfx('fold', 0.8);
        if (!(await wait(540))) return;
      }
      sfx('title', 1);
      flag('unhalved');
    },
    // ---------- to the Moon ----------
    foldTen: (wait) => folds(wait, 10, () => T().fold(ctx().height, 500), null, 560),
    foldTown: (wait) => folds(wait, ctx().height < 19 ? 19 : 23, (m) => world.town.tower(m), 'tower', 1500),
    foldMoon: (wait) => folds(wait, 42, (m) => world.moon.tower(m / 1000), null, 1300),
    // ---------- four rows ----------
    async nextRow(wait) {
      const c = ctx();
      if (c.deep >= 4) return;
      c.deep++;
      T().look({ lines: [0, 1, 2, 3].map((k) => +(k < c.deep)), shards: c.deep >= 4 ? 1 : 0 }, 900);
      sfx('fold', 1);
      changed();
      if (!(await wait(950))) return;
      sfx(c.deep >= 4 ? 'reveal' : 'step', 0.7);
      changed();
    },
    async cutTown(wait) {
      T().look({ up: 1, lie: 1 }, 2200);
      sfx('riser', 0.8);
      if (!(await wait(2000))) return;
      sfx('snip', 1);
      T().look({ wash: 1, edge: 1, lines: [0, 0, 0, 0] }, 900);
      if (!(await wait(900))) return;
      sfx('title', 1);
      flag('cut4');
    },
    async growDeep(wait) {
      const n = T().moments;
      for (let k = 0; k < n; k++) {
        T().net('deep', k);
        sfx('type', 0.7);
        changed();
        if (!(await wait(k < 2 ? 700 : 430))) return;
      }
      sfx('reveal', 0.9);
      flag('grown');
    },
    async throwDice(wait) {
      const c = ctx(), s = T().s;
      c.throws = (c.throws || 0) + 1;
      sfx('step', 1);
      T().train([3], 600, { seed: 1 + Math.floor(Math.random() * 1000) });
      changed();
      await until(wait, () => !s.busy, 120, (k) => k % 2 === 0 && sfx('type', 0.3));
      sfx(s.right >= 0.78 ? 'reveal' : s.right < 0.7 ? 'fail' : 'thud', 0.8);
      changed();
    },
    // ---------- the lift ----------
    async ride4(wait) {
      const L = world.lift;
      L.gate(0);
      sfx('impact', 0.35);
      L.go(4, 5200);
      await until(wait, () => !L.s.busy, 420, () => sfx('step', 0.3));
      sfx('ding', 1);
      flag('rode');
    },
    async ride126(wait) {
      const L = world.lift;
      sfx('impact', 0.4);
      sfx('riser', 0.7);
      L.go(126, 9000);
      let was = 1;
      await until(wait, () => {
        const f = Math.round(L.s.at);
        if (f !== was) (was = f), sfx('detent', 0.6);
        return !L.s.busy;
      }, 60);
      if (L.s.at < 126) return;
      L.tag('Paris', 'the next word');
      sfx('ding', 1);
      flag('rode126');
    },
    async rideDown(wait) {
      const L = world.lift;
      sfx('impact', 0.5);
      L.go(1, 8000);
      let was = 126;
      await until(wait, () => {
        const f = Math.round(L.s.at);
        if (f !== was) (was = f), sfx('detent', 0.5);
        return !L.s.busy;
      }, 60);
      if (L.s.at > 1) return;
      L.tag('blame', 'everybody got some');
      sfx('ding', 0.8);
      flag('downed');
    },
    // ---------- take it out ----------
    async takeFolds(wait) {
      sfx('tear', 1);
      T().look({ up: 0 }, 900);
      if (!(await wait(1000))) return;
      T().folds(false);
      T().look({ up: 1, lie: 0 }, 900);
      ctx().unfolded = true;
      changed();
      await wait(700);
      sfx('fail', 0.9);
      changed();
    },
    async askFlat(wait) {
      const p = world.phone;
      sfx('click', 1);
      p.say('flat?');
      if (!(await wait(1100))) return;
      for (let k = 0; k < 6; k++) {
        sfx('type', 0.4);
        if (!(await wait(110))) return;
      }
      p.say('flat');
      sfx('thud', 0.8);
      flag('asked4');
    },
  };
}
