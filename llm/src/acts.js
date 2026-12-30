// What the buttons on the stage do. Each act gets `wait(ms)`, which answers false as soon as
// the reader has moved on, and then the act stops.

import { race } from './python/index.js';
import { RACE } from './programs.js';
import { makeActs4 } from './acts4.js';
import { makeActs5 } from './acts5.js';
import { makeActs6 } from './acts6.js';
import { makeActs7 } from './acts7.js';
import { makeActs8 } from './acts8.js';
import { makeActs9 } from './acts9.js';
import { nudge } from './blame.js';
import { HAIR } from './proof.js';
import { backAll, bets, descend, FRANCE, KNOBS, lesson, LESSONS, nudgeAll, PARIS, slope, TRAINED, WORDS } from './tiny.js';

export function makeActs({ world, ctx, sfx, changed, paint, beat }) {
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
    // ---------- chapter 3 ----------
    // Press send on the phone, and watch the answer arrive.
    async send3(wait) {
      const p = world.phone, who = ctx().first ? 'baby' : 'paris';
      sfx('click', 1);
      p.say('asked');
      if (!(await wait(900))) return;
      p.say(who, 0);
      for (let k = 0; k <= 1.001; k += 0.05) {
        p.typing(k);
        sfx('type', 0.35);
        if (!(await wait(62))) return;
      }
      p.typing(1);
      sfx(who === 'baby' ? 'thud' : 'reveal', 0.8);
      ctx().sent3 = true;
      changed();
    },
    async thumbs(wait) {
      sfx('click', 1);
      world.phone.say('told');
      ctx().told = true;
      await wait(700);
      sfx('thud', 0.6);
    },
    // Nudge the knob on the chair, for real, and ask Tiny again.
    async nudge34(wait) {
      const r = nudge(34);
      world.room.nudge();
      sfx('detent', 1);
      if (!(await wait(650))) return;
      world.room.meter(0.58, ['HOW WRONG', r.now.toFixed(2)]);
      sfx('reveal', 0.6);
      ctx().asked34 = true;
      await wait(500);
    },
    async nudge3000(wait) {
      const r = nudge(3000);
      world.room.nudge();
      sfx('detent', 1);
      if (!(await wait(900))) return;
      world.room.meter(0.8, ['HOW WRONG', r.now.toFixed(2)]);
      sfx('thud', 0.4);
      ctx().asked3000 = true;
      await wait(400);
    },
    // One hair on the knob. The tug runs down the string to the far end.
    async nudgeWall(wait) {
      const b = world.board;
      sfx('detent', 1);
      sfx('twang', 1);
      b.pull();
      b.s.delta = true;
      b.knob(HAIR, true);
      for (let k = 0; k < 3; k++) {
        if (!(await wait(240))) return;
        sfx('step', 0.5);
      }
      b.tag('All');
      ctx().nudgedWall = true;
      sfx('reveal', 0.7);
      await wait(700);
    },
    async shorter() {
      sfx('pencil', 1);
      world.board.shorter();
      if (world.board.s.short === 3) sfx('reveal', 0.6);
    },
    // Training on the wall: the first lap card by card, then the rest quicker and quicker.
    async oneLap(wait) {
      const b = world.board;
      for (let k = 0; k < 4; k++) {
        b.lap(k);
        sfx(k === 3 ? 'detent' : 'step', 0.8);
        if (!(await wait(900))) return;
      }
      b.again();
      ctx().lapped = true;
      sfx('reveal', 0.6);
    },
    async manyLaps(wait) {
      const b = world.board;
      for (let n = b.s.run.n; n < 44; n++) {
        const ms = Math.max(16, 150 - n * 14);
        for (let k = 0; k < 4; k++) {
          b.lap(k);
          if (!(await wait(ms))) return;
        }
        sfx(n < 12 ? 'detent' : 'type', 0.45);
      }
      b.again();
      ctx().trained3 = true;
      sfx('title', 0.8);
    },
    async ship(wait) {
      sfx('tear', 0.7);
      world.board.keep();
      if (!(await wait(700))) return;
      sfx('thud', 0.8);
      if (!(await wait(500))) return;
      world.shot('card');
      ctx().shipped = true;
    },
    async tearIt(wait) {
      const b = world.board;
      sfx('tear', 1);
      b.tear();
      world.shot('halves');
      ctx().tore = true;
      if (!(await wait(700))) return;
      sfx('thud', 0.6);
      await wait(600);
    },
    async multiply(wait) {
      const b = world.board;
      for (const id of ['A', 'D']) {
        b.pluck(id);
        sfx('twang', id === 'A' ? 0.8 : 1);
        if (!(await wait(420))) return;
      }
      b.tag('All', ['−2.1', '∂L/∂w']);
      b.pluck('All');
      ctx().multiplied = true;
      sfx('title', 0.8);
      await wait(700);
    },
    async push(wait) {
      const b = world.bike;
      sfx('click', 0.7);
      b.turn(1);
      ctx().pushed = true;
      await until(wait, () => !b.s.busy, 130, () => sfx('detent', 0.35));
      sfx('reveal', 0.5);
    },
    async gpsRun(wait) {
      const e = world.earth;
      e.show({ blame: false, bets: !e.s.sheets });
      e.run(e.enough);
      await until(wait, () => !e.s.busy, 160, (k) => k % 2 === 0 && sfx('type', 0.35));
      ctx().travelled = true;
      sfx('reveal', 0.8);
    },
    async hallGo(wait) {
      const h = world.hall;
      sfx('riser', 0.8);
      h.go();
      world.shot('chase');
      await until(wait, () => !h.s.busy, 400, () => sfx('step', 0.5));
      sfx('impact', 0.7);
      ctx().ran = true;
    },
    // One wall at a time, and the camera walks back with it.
    async hallBack(wait) {
      const h = world.hall, n = Math.min(4, h.s.back + 1);
      sfx('thud', 0.8);
      h.back(n);
      world.shot(['last', 'last', 'face', 'close', 'long'][n]);
      await until(wait, () => !h.s.busy, 100);
      sfx(n === 4 ? 'title' : 'reveal', 0.6);
    },
    async hallFix(wait) {
      const h = world.hall;
      h.twist();
      sfx('riser', 0.8);
      for (let k = 0; k < 14; k++) {
        sfx('detent', 0.4);
        if (!(await wait(110))) return;
      }
      h.blamed(false);
      h.meet({ sure: true });
      if (!(await wait(500))) return;
      h.go();
      world.shot('end');
      await until(wait, () => !h.s.busy, 400, () => sfx('step', 0.5));
      ctx().mended = true;
      sfx('title', 0.9);
    },
    async snowfall(wait) {
      const w = world.winter;
      sfx('thud', 1);
      w.put({ ceil: 0, lamps: [0, 0, 0, 0] });
      if (!(await wait(1500))) return;
      w.put({ winter: 1, sky: 0 });
      sfx('riser', 0.6);
      ctx().snowed = true;
      await wait(3000);
    },
    ...Object.fromEntries(
      [0, 1, 2, 3].map((k) => [
        'desk' + k,
        async (wait) => {
          const c = ctx();
          (c.met ||= {})[k] = true;
          c.desk = undefined;
          paint();
          world.shot('d' + k);
          sfx('whoosh', 0.5);
          if (!(await wait(1300))) return;
          c.desk = k;
          sfx('shutter', 0.7);
          paint();
          await wait(500);
        },
      ]),
    ),
    async takeOut(wait) {
      for (let n = 1; n <= 6; n++) {
        world.phone.drop(n);
        sfx('thud', 0.6);
        if (!(await wait(430))) return;
      }
      ctx().taken = true;
    },
    async oneLine(wait) {
      const w = world.town;
      w.train([], 420);
      await until(wait, () => !w.s.busy, 160, (k) => k % 2 === 0 && sfx('type', 0.35));
      ctx().lined = true;
      sfx('thud', 0.7);
    },
    async bend(wait) {
      const w = world.town;
      w.train([64], 2000);
      sfx('riser', 0.7);
      await until(wait, () => !w.s.busy, 160, (k) => k % 3 === 0 && sfx('type', 0.3));
      ctx().bent = true;
      sfx('title', 1);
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
    ...makeActs4({ world, ctx, sfx, changed, until }),
    ...makeActs5({ world, ctx, sfx, changed, until, beat }),
    ...makeActs6({ world, ctx, sfx, changed, until, beat }),
    ...makeActs7({ world, ctx, sfx, changed, until, beat }),
    ...makeActs8({ world, ctx, sfx, changed, until, beat }),
    ...makeActs9({ world, ctx, sfx, changed, until, beat }),
  };
}
