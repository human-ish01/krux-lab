// What the buttons of chapter 5 do. acts.js explains `wait`.
import { album5, isCat, LABEL, rightBy } from './album5.js';
import { FACE, FIRST } from './said.js';
import { knobs, match } from './sets/boards.js';

export function makeActs5({ world, ctx, sfx, changed, until, beat }) {
  const W = () => world.wall, flag = (k, v = true) => ((ctx()[k] = v), changed());
  const cat = (o) => W().put({ pic: 'cat', ...o });
  const HEAD = ['WRONG, OUT OF 100', 'dim'];
  // Turn the board over, line by line, with the sound of it.
  const flap = async (wait, lines, ms = 1500) => {
    world.flap.turn(lines, ms);
    sfx('riser', 0.4);
    return until(wait, () => !world.flap.s.busy, 90, () => sfx('type', 0.35));
  };
  const rule = (i) => async (wait) => {
    const c = ctx();
    c.rule = i;
    album5(world, i);
    sfx('shutter', 0.8);
    changed();
    if (!(await wait(700))) return;
    sfx(rightBy(i) > 7 ? 'step' : 'thud', 0.6);
    if (!c.tried.includes(i)) c.tried.push(i);
    changed();
  };
  const bit = (k) => async () => {
    cat({ art: match(k, 0) });
    sfx(k === 'edge' ? 'ding' : k === 'flat' ? 'type' : 'thud', 0.9);
    const c = ctx();
    if (!c.bits.includes(k)) c.bits.push(k);
    changed();
  };
  const walkIt = (done) => async (wait) => {
    W().sweep(5200);
    if (!(await until(wait, () => !W().s.busy, 90, () => W().heard > 0.25 && sfx('ding', 0.08 + W().heard * 0.5)))) return;
    sfx('reveal', 0.9);
    flag(done);
  };
  const nudge = (to, done) => async (wait) => {
    W().nudge(to, 1100);
    sfx('whoosh', 0.5);
    if (!(await until(wait, () => !W().s.busy, 120, changed))) return;
    sfx('step', 0.7);
    flag(done);
  };
  const label = (yes) => async () => {
    const c = ctx(), t = performance.now(), name = LABEL[c.labelled];
    if (c.labelled >= 10) return;
    c.labelMs += Math.min(8000, t - (c.labelT || t - 1800));
    c.labelT = t;
    sfx(yes === isCat(name) ? 'ding' : 'thud', 0.6);
    c.labelled++;
    if (c.labelled < 10) W().put({ pic: LABEL[c.labelled] });
    sfx('shutter', 0.5);
    changed();
  };

  return {
    // ---------- the lamp wall ----------
    async catOn(wait) {
      sfx('power', 1);
      for (const [p, ms] of [[0.5, 90], [0, 130], [0.8, 70], [0.1, 160], [1, 0]]) {
        cat({ power: p });
        if (ms && !(await wait(ms))) return;
      }
      sfx('impact', 0.4);
      flag('catOn');
    },
    nudgeCat: nudge([9, 4], 'moved'),
    nudgeTwo: nudge([-30, 10], 'moved2'),
    rule0: rule(0), rule1: rule(1), rule2: rule(2), rule3: rule(3),
    async yearTwo(wait) {
      if (await flap(wait, [HEAD, '', '2010               28.2', '2011               25.8'])) sfx('thud', 0.6), flag('year2');
    },
    sweep5: walkIt('swept'),
    sweepMine: walkIt('swept2'),
    bitEdge: bit('edge'), bitFlat: bit('flat'), bitOther: bit('other'),
    // One press, one line shorter. The beat knows what is on the board.
    async shorter5() {
      const c = ctx(), draw = beat().draw;
      if (!draw) return;
      c.short++;
      cat({ art: draw(c.short) });
      sfx('page', 0.9);
      changed();
    },
    async takeSlide(wait) {
      sfx('tear', 0.8);
      cat({ art: knobs(true) });
      if (!(await wait(900))) return;
      sfx('fail', 0.7);
      flag('unslid');
    },
    async wipe5() { W().wipe(); sfx('page', 0.6); },
    labelYes: label(true), labelNo: label(false),

    // ---------- the lab ----------
    async growSlides(wait) {
      world.slides.train(9000);
      if (!(await until(wait, () => !world.slides.s.busy, 150, (k) => (changed(), k % 2 === 0 && sfx('type', 0.3))))) return;
      sfx('reveal', 1);
      flag('grown5');
    },
    async pushSlide(wait) {
      world.slides.pushIn(2600);
      sfx('snip', 0.4);
      if (!(await wait(900))) return;
      world.shot('scope');
      if (!(await until(wait, () => !world.slides.s.busy, 120))) return;
      sfx('title', 0.7);
      flag('pushed5');
    },

    // ---------- inside ----------
    async goOne(wait) {
      sfx('power', 0.9);
      world.glass.go(1, 1600);
      if (await until(wait, () => !world.glass.s.busy, 200)) sfx('reveal', 0.8), flag('in1');
    },
    async walkOn(wait) {
      const c = ctx();
      if (c.deep5 >= 5) return;
      c.deep5++;
      const at = c.deep5;
      world.glass.go(at, 1300);
      sfx('power', 0.6);
      if (!(await wait(500))) return;
      world.shot(at < 5 ? 'walk' + at : 'row5');
      sfx('step', 0.6);
      if (!(await wait(600))) return;
      sfx('step', 0.5);
      changed();
    },
    async cutFive(wait) {
      sfx('snip', 1);
      if (!(await wait(420))) return;
      world.glass.put({ pic: 'cat', upTo: 5, lamps: 1, seven: FIRST.lamps, says: FIRST.says });
      sfx('title', 0.9);
      flag('cut5');
    },
    // One more photo in front of the window that wakes up for one thing only.
    async nextFace(wait) {
      const c = ctx();
      if (c.face5 >= FACE.show.length - 1) return;
      c.face5++;
      sfx('shutter', 0.8);
      world.glass.put({ pic: FACE.show[c.face5], upTo: 5, focus: [4, FACE.pane], level: FACE.level });
      changed();
      if (!(await until(wait, () => !world.glass.s.thinking && world.glass.s.pic === FACE.show[c.face5], 90))) return;
      const loud = world.glass.sum(4, FACE.pane) / FACE.loudest;
      sfx(loud > 0.5 ? 'ding' : 'thud', 0.4 + loud * 0.5);
      changed();
    },
    async coverFace(wait) {
      const box = beat().box;
      sfx('page', 1);
      await world.glass.hide(box);
      if (!(await wait(700))) return;
      sfx('thud', 0.6);
      flag('covered');
    },

    // ---------- the bedroom, the hotel, the board ----------
    async plugCards(wait) {
      for (let k = 0; k < 2; k++) {
        world.bedroom.plug();
        if (!(await until(wait, () => !world.bedroom.s.busy, 100))) return;
        if (!(await wait(250))) return;
      }
      world.bedroom.power(1);
      sfx('power', 1);
      if (!(await wait(900))) return;
      flag('plugged');
    },
    async sixDays(wait) {
      world.bedroom.run(11000);
      world.shot('screen');
      sfx('click', 1);
      if (!(await until(wait, () => !world.bedroom.s.busy, 170, (k) => (changed(), k % 3 === 0 && sfx('type', 0.25))))) return;
      sfx('reveal', 1);
      flag('slept');
    },
    async bidUp(wait) {
      for (let m = 21; m <= 44; m++) {
        world.hotel.raise(m, 2);
        sfx(m % 2 ? 'type' : 'click', 0.7);
        if (!(await wait(Math.max(110, 420 - m * 9)))) return;
      }
      sfx('impact', 0.6);
      flag('bidUp');
    },
    async toronto(wait) {
      sfx('riser', 0.8);
      if (!(await wait(900))) return;
      if (!(await flap(wait, [HEAD, '2010               28.2', '2011               25.8', '2012  2ND PLACE    26.2', ['2012  TORONTO      16.4', 'teal']], 2400))) return;
      sfx('title', 1);
      flag('toronto');
    },
    async laterYears(wait) {
      const one = [HEAD, ['2012               16.4', 'teal'], '2013               11.7'];
      if (!(await flap(wait, one)) || !(await wait(500))) return;
      if (await flap(wait, [...one, '2014                6.7'])) sfx('step', 0.8), flag('later');
    },
    async bigger5(wait) {
      const all = beat().lines5;
      for (let n = 3; n <= all.length; n++) {
        if (!(await flap(wait, all.slice(0, n), 900)) || !(await wait(260))) return;
        sfx('impact', 0.2 + n * 0.1);
      }
      flag('big');
    },
    async flyNear(wait) {
      world.near.order('meaning', 4200);
      sfx('whoosh', 0.9);
      if (!(await until(wait, () => !world.near.s.busy, 200, (k) => k % 2 === 0 && sfx('page', 0.35)))) return;
      sfx('reveal', 1);
      flag('flown');
    },
  };
}
