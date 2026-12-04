// Act III: Standing Is Slow Falling. Centre of mass and the support polygon.
// Shove sizes were found headlessly (tools/a23-probe4.mjs): with the model's motors,
// a 0.1 s shove of 50 N to the chest from the front tipped her; 30 N from behind
// and 100 N from the side did not. The narration below uses the live result.

import { supportStats, cm, watch } from './lib/a23-motion.js';

const SHOVE_TIME = 0.1; // seconds each shove lasts

export default {
  id: 'balance',
  numeral: 'III',
  title: 'Standing Is Slow Falling',
  logline: 'Mishti pushes. Tara falls.',
  minutes: 10,
  async run(ctx) {
    const { sim, stage, overlays, tools } = ctx;
    const KNEE = sim.actuatorId('left_knee_joint');
    const mass = sim.totalMass();

    ctx.setup({ key: 'stand', harness: false, motors: true });
    ctx.fade(1, 0);
    ctx.mood('studio', 0);
    ctx.music('warm', 3);
    stage.camera.position.set(3, 1.2, 2);

    await ctx.story({
      place: 'Day 4 · The workshop · 4:20 pm',
      lines: [
        'Nobody at school believed Mishti. A robot that waves? In *Nashik*?',
        'She came home with her friend Riya as a witness, dropped her bag at the door, and walked straight up to Tara.',
        'Arjun looked up from the laptop a second too late.',
      ],
    });
    ctx.fade(0, 1.5);
    await ctx.title('Chapter III', 'Standing Is Slow Falling', 'Where the weight goes', 3500);
    await ctx.shot({ target: () => [0, 0, 0.8], dist: 3.2, az: 25, el: 8, dur: 3 });

    await ctx.say('mishti', 'Riya says robots fall over if you push them. Tara won\'t. Watch.');
    await ctx.say('arjun', 'Mishti, wait—');
    await ctx.narrate('Before her hand lands, let\'s look at what she is about to test.');

    // --- centre of mass ----------------------------------------------------------------------------
    ctx.music('curious', 2);
    overlays.flags.com = true;
    ctx.sfx('reveal', 0.6);
    await ctx.shot({ target: () => sim.com(), dist: 2.6, az: 70, el: 6, dur: 2.5 });
    const com0 = sim.com();
    await ctx.narrate(
      `The teal dot is Tara's [[com|centre of mass]]. You can treat all ${mass.toFixed(1)} kg of her as if it sat at that one point. Right now it is **${cm(com0[2])}** above the floor, around her hips.`,
    );
    await ctx.narrate('The line drops straight down from it. Gravity pulls along that line. Keep an eye on where it lands.');

    // --- support polygon ----------------------------------------------------------------------------
    overlays.flags.support = true;
    ctx.sfx('reveal', 0.6);
    await ctx.shot({ target: () => [sim.com()[0], sim.com()[1], 0.05], dist: 1.6, az: 30, el: 55, dur: 3 });
    await ctx.simFor(0.2);
    const st = supportStats(sim);
    await ctx.narrate(
      'The teal shape on the floor goes around every point where her feet touch the ground. It is her [[support|support area]]. The floor can only push back from inside it.',
    );
    if (st.valid) {
      ctx.note(`Support area: **${cm(st.length)}** heel-to-toe, **${cm(st.width)}** wide`);
      ctx.note(`Centre of mass: **${cm(st.back)}** from the heel edge, **${cm(st.front)}** from the toes`);
      await ctx.narrate(
        `It is **${cm(st.length)}** from heel to toe and **${cm(st.width)}** across. While the line lands inside it, the floor can hold her up.`,
      );
      await ctx.narrate(
        `Now look where the line lands. Only **${cm(st.back)}** in front of the heel edge, and **${cm(st.front)}** behind the toes. Sideways she has **${cm(st.side)}** to spare.`,
      );
    }

    // --- the prediction ----------------------------------------------------------------------------
    const trials = [
      { key: 'side', label: '100 N, from the side', force: [0, 100, 0], who: 'Riya, from the side', shot: { az: 0, el: 10 } },
      { key: 'behind', label: '30 N, from behind', force: [30, 0, 0], who: 'Mishti, from behind', shot: { az: 90, el: 10 } },
      { key: 'front', label: '50 N, from the front', force: [-50, 0, 0], who: 'Mishti, from the front', shot: { az: 90, el: 10 } },
    ];
    await ctx.shot({ target: () => sim.com(), dist: 3.0, az: 40, el: 10, dur: 2 });
    await ctx.narrate(
      `Three quick shoves to the chest, each lasting ${SHOVE_TIME} s. A shove is a [[force]], measured in newtons. 100 newtons feels like a 10 kg bag resting on your hand.`,
    );
    const pick = await ctx.guess('Which shove knocks Tara over?', [...trials.map((t) => t.label), 'None. She weighs 33 kg', 'All of them'], { id: 'balance-shove' });

    // --- run the three shoves ------------------------------------------------------------------------
    ctx.music('tension', 2);
    const results = [];
    for (const t of trials) {
      sim.reset('stand');
      overlays.clearTrail();
      await ctx.shot({ target: () => sim.com(), dist: 3.0, az: t.shot.az, el: t.shot.el, dur: 1.6 });
      await ctx.simFor(0.4);
      await ctx.narrate(`**${t.label}.** ${t.who}.`, { wait: false, hint: 'Watch the teal line' });
      await ctx.wait(1.2);
      ctx.sfx('click');
      sim.shove('torso_link', t.force, SHOVE_TIME);
      const w = watch(sim, KNEE);
      let maxErr = 0;
      const errFn = (s) => {
        if (s.fallen()) return;
        for (let a = 0; a < s.m.nu; a++) maxErr = Math.max(maxErr, Math.abs(s.d.ctrl[a] - s.jointAngle(a)));
      };
      sim.stepListeners.add(errFn);
      let leftAt = null;
      let outFrames = 0;
      const stopFrame = ctx.onFrame(() => {
        if (leftAt !== null || w.fellAt !== null) return;
        if (overlays.comInside === false) {
          if (++outFrames >= 4) leftAt = w.elapsed();
        } else outFrames = 0;
      });
      await ctx.until(() => w.fellAt !== null || w.elapsed() > 3);
      if (w.fellAt !== null) {
        ctx.sfx('thud');
        stage.impact(0.06);
        await ctx.simFor(1.2);
      }
      stopFrame();
      w.stop();
      sim.stepListeners.delete(errFn);
      results.push({ ...t, fellAt: w.fellAt, leftAt, tilt: w.peakTilt, maxErr: (maxErr * 180) / Math.PI });
      ctx.note(
        `${t.label}: ${w.fellAt !== null ? `**fell** after ${w.fellAt.toFixed(2)} s` : `**stayed up**, leaned ${w.peakTilt.toFixed(1)}° at most`}`,
      );
      if (w.fellAt === null) await ctx.narrate(`She rocked, leaned **${w.peakTilt.toFixed(1)}°** at most, and settled.`);
    }

    const fell = results.filter((r) => r.fellAt !== null);
    const correctIdx = fell.length === 0 ? 3 : fell.length === 3 ? 4 : fell.length === 1 ? trials.findIndex((t) => t.key === fell[0].key) : null;
    ctx.music('sorrow', 2);
    const front = results.find((r) => r.key === 'front');
    if (front.fellAt !== null) {
      await ctx.shot({ target: () => sim.com(), dist: 2.4, az: 60, el: 30, dur: 3 });
      await ctx.narrate(
        `It wasn't the hardest shove. It was half the side push. ${pick === correctIdx ? 'You called it.' : 'Most people bet on the hardest one.'} She didn't stumble or step. She tipped backwards in one piece, like a plank.`,
      );
      await ctx.say('mishti', 'I hardly touched her…');
      await ctx.narrate('Riya didn\'t say anything. She didn\'t need to.');
    } else {
      await ctx.narrate(
        fell.length
          ? `What knocked her over: ${fell.map((f) => f.label).join(', ')}.`
          : 'This time none of them knocked her over. Small differences in how she stood matter. You can push harder yourself in a minute and find her limit.',
      );
    }

    // --- why ----------------------------------------------------------------------------------------
    ctx.music('curious', 3);
    sim.reset('stand');
    await ctx.shot({ target: () => [sim.com()[0], sim.com()[1], 0.4], dist: 2.4, az: 90, el: 15, dur: 2.5 });
    const impulse = 50 * SHOVE_TIME;
    await ctx.narrate(
      `The front shove was 50 N for ${SHOVE_TIME} s. Spread over ${mass.toFixed(1)} kg, that sets her moving at just **${((impulse / mass) * 100).toFixed(0)} cm per second**. Tiny.`,
    );
    if (st.valid) {
      await ctx.narrate(
        `But backwards she only had **${cm(st.back)}** of room before her centre of mass passed her heels. Sideways she had ${cm(st.side)}. That's why the biggest shove did nothing and a middling one won.`,
      );
    }
    if (front.leftAt !== null && front.fellAt !== null) {
      ctx.note(`Front shove: centre of mass left the support **${front.leftAt.toFixed(2)} s** after the push; she hit the floor at **${front.fellAt.toFixed(2)} s**`);
      await ctx.narrate(
        `The support area turned red **${front.leftAt.toFixed(2)} s** after the shove. She hit the floor at **${front.fellAt.toFixed(2)} s**. In between, she was already falling. It just hadn't finished yet.`,
      );
    }
    if (front.fellAt !== null) {
      ctx.note(`Front shove, until she was down: largest joint error **${front.maxErr.toFixed(1)}°**`);
      await ctx.narrate(
        `And her motors? They did exactly what they were told. Until she was down, no joint moved more than **${front.maxErr.toFixed(1)}°** from its target. She held her pose almost perfectly, all the way to the floor.`,
      );
    }
    if (front.fellAt !== null) await ctx.lesson('support');
    await ctx.say('arjun', 'That\'s the problem. She\'s holding a *pose*. She isn\'t *balancing*.');
    await ctx.narrate(
      'You don\'t stand like a statue. When someone pushes you, you lean into it, bend your ankles, swing an arm or take a step. You feel yourself start to fall and you fix it, many times a second, without thinking.',
    );
    await ctx.narrate('Tara feels nothing. Nothing inside her is paying attention.');
    ctx.concept('Centre of mass', 'The one point where you can pretend a body\'s whole mass sits. Gravity pulls straight down through it.', 'com');
    await ctx.wait(2);
    ctx.concept(
      'Support area',
      'The patch of floor inside everything that touches it: here, her feet. If the centre of mass moves past its edge, she falls unless she does something about it.',
      'support',
    );

    // --- sandbox --------------------------------------------------------------------------------------
    ctx.music('night', 3);
    sim.reset('stand');
    overlays.flags.trail = false;
    await ctx.shot({ target: () => sim.com(), dist: 3.2, az: 40, el: 12, dur: 2 });
    tools.configure({ push: true, overlays: true, play: true, reset: true, camera: true });
    tools.mode = 'push';
    tools.render();
    await ctx.narrate(
      '**Your turn.** Drag any part of her with the ✋ Push tool and try to knock her over. Then the hard part: push her as far as you can *without* knocking her over. Watch the teal line and the support area.',
      { wait: false, hint: 'Drag Tara to push her' },
    );
    let maxSafe = 0;
    let falls = 0;
    let wasFallen = false;
    let currentPeak = 0;
    const box = ctx.panel({ title: 'Balance', desc: 'Live from the simulation. "Margin" is how far the teal line is from the nearest edge of her support area.' });
    let lastStats = supportStats(sim);
    let tick = 0;
    ctx.onFrame(() => {
      if (++tick % 4 === 0) lastStats = supportStats(sim);
      const f = sim.push?.force ? Math.hypot(...sim.push.force) : 0;
      currentPeak = Math.max(currentPeak, f);
      const fallen = sim.fallen();
      if (fallen && !wasFallen) {
        falls++;
        ctx.sfx('thud', 0.6);
        currentPeak = 0;
      }
      if (!sim.push && !fallen && currentPeak > 0) {
        maxSafe = Math.max(maxSafe, currentPeak);
        currentPeak = 0;
      }
      wasFallen = fallen;
    });
    const margin = () => {
      const s = lastStats;
      if (!s.valid) return null;
      return s.inside ? Math.min(s.back, s.front, s.side) : -1;
    };
    box.readout([
      { label: 'Centre of mass over support?', get: () => (lastStats.valid ? (lastStats.inside ? 'yes' : 'NO') : 'feet off floor'), cls: () => (lastStats.valid && lastStats.inside ? 'good' : 'bad') },
      { label: 'Margin', get: () => (margin() === null ? '—' : margin() < 0 ? 'outside' : cm(margin())), cls: () => (margin() !== null && margin() >= 0 && margin() < 0.02 ? 'bad' : '') },
      { label: 'Your push now', get: () => `${(sim.push?.force ? Math.hypot(...sim.push.force) : 0).toFixed(0)} N` },
      { label: 'Biggest push she survived', get: () => `${maxSafe.toFixed(0)} N` },
      { label: 'Times you knocked her over', get: () => String(falls) },
    ]);
    const plot = box.plot({ series: [{ label: 'lean (°)', color: '#0d9488' }], min: 0, max: 30, window: 300 });
    ctx.onFrame(() => plot.push([Math.min(30, sim.tilt())]));
    const offTools = tools.on((type) => {
      if (type === 'reset') {
        wasFallen = false;
        currentPeak = 0;
      }
    });
    await ctx.wait(2);
    await ctx.button('Continue the story', { prompt: 'Knock her down as often as you like. Reset brings her back.' });
    if (maxSafe > 0) ctx.note(`Biggest push you gave her without a fall: **${maxSafe.toFixed(0)} N**`);

    offTools();
    // --- outro ------------------------------------------------------------------------------------------
    tools.configure({});
    tools.mode = 'inspect';
    overlays.flags.support = false;
    overlays.flags.com = false;
    sim.reset('stand');
    ctx.music('night', 3);
    ctx.mood('night', 2);
    await ctx.story({
      place: 'Day 4 · 11:50 pm',
      lines: [
        'Mishti said sorry to Tara before bed. Out loud, with her hand on the robot\'s shoulder. Nobody laughed.',
        'Arjun crossed out *Standing still is solved* and wrote underneath:',
        '*She can\'t feel herself falling. Something has to notice, and decide, many times a second.*',
        'He looked at the calendar. Twenty-four days.',
        'Building something that notices and decides would take weeks he didn\'t have. So he skipped it. *A jump is just bend, then push*, he wrote. *I can script that by hand.*',
      ],
    });
    await ctx.fade(1, 2);
  },
};
