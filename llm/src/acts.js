// What the buttons on the stage do. Each act gets `wait(ms)`, which answers false as soon as
// the reader has moved on, and then the act stops.

import { race } from './python/index.js';
import { RACE } from './programs.js';
import { backAll, bets, descend, FRANCE, KNOBS, lesson, LESSONS, nudgeAll, PARIS, slope, TRAINED, WORDS } from './tiny.js';

export function makeActs({ world, ctx, sfx, changed, paint }) {
  // Wait for something on the stage to finish, making a sound now and then.
  const until = async (wait, over, every = 120, sound) => {
    for (let k = 0; !over(); k++) {
      if (sound) sound(k);
      if (!(await wait(every))) return false;
    }
    return true;
  };
  const down = async () => {
    const c = ctx();
    c.way ||= descend(TRAINED, PARIS);
    world.odds.ask(c.way.next().value, FRANCE, 'paris', true);
    c.steps = (c.steps || 0) + 1;
    sfx('step', 0.6);
  };

  return {
    // ---------- chapter 1 ----------
    card1: async () => sfx(world.mark1.one().ok ? 'step' : 'type', 0.7),
    async card10(wait) {
      for (let k = 0; k < 10; k++) {
        sfx(world.mark1.one().ok ? 'step' : 'type', 0.7);
        changed();
        if (!(await wait(260))) return;
      }
    },
    step: async () => sfx(world.bowl.step(0.25) > 1e-6 ? 'step' : 'thud', 0.8),
    async roll(wait) {
      for (let k = 0; k < 60 && world.bowl.err() >= 0.12; k++) {
        world.bowl.step(0.5);
        if (k % 3 === 0) sfx('step', 0.5);
        if (!(await wait(110))) return;
      }
    },
    // How many letters can the reader's own code learn from in one second, here?
    async race(wait) {
      const show = (n) => ((ctx().race = { n }), paint());
      show(0);
      const r = await race(RACE, 1000, show);
      ctx().race = { n: r.times, done: true, failed: !r.times };
      sfx('impact', 0.5);
      changed();
      await wait(200);
    },
    // Ways out of a trap.
    async shake(wait) {
      const p = world.peaks;
      if (p.s.rained !== null) p.rest();
      p.shake();
      if (!(await until(wait, () => !p.s.busy, 230, () => sfx('step', 0.5)))) return;
      (ctx().tried ||= {}).shake = p.here;
      sfx('thud', 0.7);
      changed();
    },
    async rain(wait) {
      const p = world.peaks;
      p.rain();
      if (!(await until(wait, () => !p.s.busy, 90, (k) => k < 26 && sfx('step', 0.35)))) return;
      (ctx().tried ||= {}).rain = p.s.rained;
      ctx().rained = p.s.rained;
      sfx('thud', 0.7);
      changed();
    },
    async more(wait) {
      (ctx().tried ||= {}).more = true;
      sfx('thud', 0.7);
      changed();
      await wait(200);
    },
    // All the knobs at once. The film takes over from here.
    async sink(wait) {
      const p = world.peaks;
      document.body.classList.add('quiet');
      world.shot('over');
      sfx('riser', 1.75);
      p.sink();
      let near = false;
      while (p.s.sunk < 1) {
        if (!near && p.s.sunk > 0.72) (near = true), world.shot('into');
        if (!(await wait(50))) return;
      }
      if (!(await wait(250))) return;
      ctx().sunk = true;
      changed();
    },
    async grow() {
      const n = world.tower.count;
      world.tower.layers(n >= 64 ? 96 : n * 2);
      world.shot('low');
      sfx('impact', 0.4);
      changed();
    },

    // ---------- chapter 2 ----------
    east: async () => (world.forest.feel('east'), sfx('step', 1)),
    north: async () => (world.forest.feel('north'), sfx('step', 1)),
    async walk(wait) {
      const f = world.forest;
      f.start({ fog: 0.22 });
      f.walk(f.plan(ctx().rate, 30));
      world.shot('far');
      await until(wait, () => !f.s.busy, 190, () => sfx('step', 0.6));
      sfx(f.home ? 'reveal' : 'thud', 0.8);
    },
    // The path in the sky.
    orbitStep: async () => (world.orbit.step(), sfx('step', 0.8)),
    async orbitRun(wait) {
      const o = world.orbit;
      o.run();
      if (!(await until(wait, () => !o.s.busy, 170, () => sfx('step', 0.45)))) return;
      sfx('reveal', 0.9);
      changed();
    },
    // Training moves the knobs. Asking doesn't. Both are counted.
    async teachTiny(wait) {
      const c = ctx(), t = world.tiny;
      for (let k = 1; k >= 0; k -= 0.03) {
        t.back(k);
        if (!(await wait(22))) return;
      }
      sfx('step', 0.8);
      const n = slope(TRAINED, LESSONS).filter((v) => v !== 0).length;
      for (let k = 0; k <= 1; k += 0.03) {
        t.back(k);
        c.moved = { how: 'teach', n: Math.round(n * k) };
        paint();
        if (!(await wait(22))) return;
      }
      t.back();
      c.moved = { how: 'teach', n, of: KNOBS };
      (c.did ||= {}).teach = true;
      sfx('impact', 0.5);
      changed();
    },
    async askTiny(wait) {
      const c = ctx(), t = world.tiny;
      c.moved = { how: 'ask', n: 0 };
      changed();
      for (let k = 1; k >= 0; k -= 0.03) {
        t.back(k);
        if (!(await wait(22))) return;
      }
      t.back();
      const b = bets(TRAINED, FRANCE);
      c.moved = { how: 'ask', n: 0, says: WORDS[b.indexOf(Math.max(...b))] };
      (c.did ||= {}).ask = true;
      sfx('reveal', 0.6);
      changed();
    },
    // The switch.
    async blackout(wait) {
      const c = world.city;
      sfx('click', 1);
      document.body.classList.add('quiet');
      if (!(await wait(700))) return;
      c.cut();
      let had = 0;
      if (!(await until(wait, () => !c.s.busy, 60, () => c.s.off > had && ((had = c.s.off), sfx('thud', 0.8))))) return;
      if (!(await wait(900))) return;
      changed();
    },
    async duel(wait) {
      const d = world.duel;
      d.start();
      sfx('riser', 1);
      if (await until(wait, () => !d.s.running, 240, (k) => k % 5 === 0 && sfx('type', 0.4))) sfx('reveal', 0.8);
      changed();
    },
    down,
    async downAll(wait) {
      while (world.odds.s.p < 0.985) {
        await down();
        changed();
        if (!(await wait(190))) return;
      }
      sfx('reveal', 0.8);
      world.shot('row');
    },
    async scan(wait) {
      world.worm.scan();
      sfx('riser', 1);
      if (await until(wait, () => !world.worm.s.scanning)) sfx('impact', 0.5), (ctx().scanned = true);
    },
    async toss(wait) {
      world.worm.toss();
      world.shot('ball');
      ctx().tossed = true;
      if (await wait(900)) sfx('impact', 0.6);
    },
    // Every knob downhill, from far away. The film takes over here too.
    async dive(wait) {
      const w = world.worm;
      document.body.classList.add('quiet');
      world.shot('over');
      sfx('riser', 1.75);
      w.dive();
      let near = false;
      while (w.s.at < 1) {
        if (!near && w.s.at > 0.74) (near = true), world.shot('into');
        if (!(await wait(50))) return;
      }
      if (!(await wait(500))) return;
      ctx().dived = true;
      changed();
    },
    ...Object.fromEntries(
      ['train', 'you', 'bird'].map((who) => [
        'go_' + who,
        async (wait) => {
          const r = world.rail;
          r.go(who);
          let hit = false;
          await until(wait, () => !r.s.busy, 60, (k) => {
            if (who === 'train' && r.s.stuck && !hit) (hit = true), sfx('impact', 0.8);
            else if (k % 5 === 0 && who !== 'bird') sfx(who === 'train' ? 'detent' : 'step', 0.4);
          });
          sfx(who === 'train' ? 'thud' : 'reveal', 0.7);
        },
      ]),
    ),
    async flip(wait) {
      const d = world.doors;
      sfx('click', 1);
      d.flip();
      if (!(await wait(700))) return;
      sfx(d.s.trapped ? 'thud' : 'reveal', 0.6);
      if (d.s.flips === 1) d.many(999), changed();
    },
    async doors(wait) {
      const d = world.doors, n = { 1: 2, 2: 5, 5: 10, 10: 20 }[d.s.n] || 40;
      d.set(n);
      world.shot('room');
      if (!(await wait(700))) return;
      d.flip();
      d.many(999);
      changed();
      sfx(d.s.trapped ? 'thud' : 'reveal', 0.6);
    },
    async rainAll(wait) {
      const p = world.peaks;
      p.rainAll();
      let had = 0;
      if (!(await until(wait, () => !p.s.busy, 90, () => p.s.freed > had && ((had = p.s.freed), sfx('type', 0.7))))) return;
      ctx().freed = p.s.freed;
      sfx('impact', 0.6);
      changed();
    },
    async wipe(wait) {
      world.tiny.wipe();
      sfx('shutter');
      ctx().wiped = true;
      await wait(900);
    },
    async train(wait) {
      const t = world.tiny;
      t.train();
      if (await until(wait, () => !t.s.training, 200, (k) => k % 7 === 0 && sfx('type', 0.4))) (ctx().learned = true), sfx('reveal', 0.8);
    },
    async speak(wait) {
      world.tiny.more();
      sfx('type', 0.8);
      ctx().spoke = (ctx().spoke || 0) + 1;
      await wait(500);
    },
    // One wrong sentence, one step.
    async lie(wait) {
      const c = ctx();
      c.lied ||= descend(TRAINED, [lesson(FRANCE, 'rome')], { most: 9 });
      c.bad = c.lied.next().value;
      c.lies = (c.lies || 0) + 1;
      world.odds.ask(c.bad, FRANCE, 'rome', true, true);
      sfx('impact', 0.7);
      await wait(700);
    },
    // Nudge every knob, for real, and time it. The light only shows what was done.
    async nudge(wait) {
      const c = ctx(), all = nudgeAll();
      sfx('riser', 1);
      for (let k = 0; k <= 1; k += 0.0085) {
        world.tiny.sweep(k ** 1.5);
        paint();
        if (!(await wait(36))) return;
      }
      world.tiny.sweep();
      c.nudged = all.slopes;
      c.raced = { a: all.ms };
      sfx('thud', 0.7);
      changed();
    },
    async backwards(wait) {
      const c = ctx();
      c.second = true;
      const { ms: b, same } = backAll(c.nudged);
      if (!(await wait(500))) return;
      sfx('title', 1);
      for (let k = 0; k <= 1; k += 0.022) {
        world.tiny.back(k);
        if (!(await wait(26))) return;
      }
      world.tiny.back();
      c.raced = { ...c.raced, b, same };
      sfx('reveal', 0.8);
      changed();
    },
    ...Object.fromEntries(
      ['A', 'B', 'C'].map((id) => [
        'teach' + id,
        async (wait) => {
          for (let round = 0; round < 12; round++) {
            let wrong = 0;
            for (let k = 0; k < 4; k++) {
              if (world.trio.learn(id, k)) wrong++, sfx('detent', 0.8);
              if (!(await wait(420))) return;
            }
            if (!wrong) return;
          }
        },
      ]),
    ),
  };
}
