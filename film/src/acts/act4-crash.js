// Act IV: The Crash. A jump written by hand, open-loop. It leaves the ground;
// it does not come back upright. Ideas: take-off speed (energy, impulse) and
// open-loop control.

import { scriptedJump, jumpDuration, ARJUN_SCRIPT as ARJUN, saveScript } from './lib/a45-scripted-jump.js';
import { JumpMeter, Recorder, feetDown } from './lib/a45-physics.js';

const DEG = 180 / Math.PI;

export default {
  id: 'crash',
  numeral: 'IV',
  title: 'The Crash',
  logline: 'A jump written by hand. A broken ankle.',
  minutes: 10,
  async run(ctx) {
    const { sim, stage, overlays } = ctx;
    const g = sim.gravity;
    const mass = sim.totalMass();
    const knee = sim.actuatorId('left_knee_joint');
    const kneeLimit = sim.forceLimit(knee);

    // --- the night it broke (story) -------------------------------------------------
    ctx.setup({ key: 'stand' });
    ctx.fade(1, 0);
    ctx.music('curious', 3);
    await ctx.story({
      place: 'Day 6 · The workshop · 9:12 pm',
      lines: [
        'By day six, Tara could stand. Stiff, like a statue, but standing.',
        'Arjun had watched forty videos of robots jumping. He thought he had it. Bend the knees. Straighten them fast. Swing the arms up.',
        'He wrote it as twelve lines of code. Crouch for half a second. Straighten in a tenth of a second. Arms up.',
        'Mishti stood on the paint bucket so she could see. Baba leaned in the doorway with his arms folded.',
      ],
    });
    ctx.music('tension', 1.5);
    ctx.sfx('riser', 0.9);
    await ctx.story({
      place: 'Day 6 · 9:31 pm',
      lines: ['"Three. Two. One."'],
    });
    ctx.music('silence', 0.3);
    ctx.sfx('impact', 1.2);
    await ctx.story({
      place: 'Day 6 · 9:31 pm',
      lines: [
        'Tara left the floor. For a moment she was in the air.',
        'Then she came down crooked, and her right foot folded under her.',
        'The sound was not loud. That was the worst part.',
      ],
    });
    ctx.music('sorrow', 4);
    ctx.mood('sorrow', 0);
    await ctx.story({
      place: 'Day 6 · 11:05 pm',
      lines: [
        'The right ankle motor still turned, but it ground and clicked. The supplier wrote back within the hour. A new part would take three weeks.',
        "Mishti's birthday was in twenty-two days.",
        'Baba said nothing about the money. He picked the cracked cover plate up off the floor, turned it over in his hands, and put it in his shirt pocket.',
        '"Sorry, Baba," Arjun said.',
        '"Do you know why it fell?"',
        'He did not.',
      ],
    });

    // --- recreate the script on the twin -----------------------------------------------
    ctx.fade(0, 2);
    ctx.follow(() => sim.com());
    stage.camera.position.set(0.5, 1.0, 4.0);
    await ctx.shot({ target: () => sim.com(), dist: 3.6, az: 75, el: 6, dur: 3 });
    await ctx.title('ACT IV', 'The Crash', 'Why did it fall?', 3500);
    ctx.mood('night', 2);
    ctx.music('night', 3);

    await ctx.narrate("Let's find out. This is Arjun's code, running on a copy of Tara inside the computer. Same robot, same physics. Here, nothing breaks.");
    await ctx.narrate(
      'The code is just a list of joint angles over time. **Crouch**: bend the hips, knees and ankles. **Push**: straighten them as fast as he asked. **Arms**: swing them up. Then bend again to land.',
    );
    await ctx.narrate("That's all it does. It never checks on Tara. It doesn't know if she is upright, tipping, or already on the floor.");

    const first = await ctx.guess("What will Arjun's code do to Tara?", [
      'She stays on the ground',
      'A small hop, and she lands fine',
      'She leaves the ground and lands upright',
      'She leaves the ground and ends up on the floor',
    ], { id: 'crash-first' });

    // --- the experiment machinery ----------------------------------------------------------
    let params = { ...ARJUN };
    let last = null; // last meter
    const rec = new Recorder(sim, 8);
    const tries = { n: 0, flew: 0, landed: 0 };

    const p = ctx.panel({
      title: "Arjun's code",
      desc: 'Joint angles over time. **It uses no sensors.** Change the numbers, then run it.',
    });
    p.slider({
      label: 'Crouch: how far the knees bend',
      min: 0.2, max: 1.0, step: 0.01, value: params.crouch,
      format: (v) => `${(2 * v * DEG).toFixed(0)}°`,
      onInput: (v) => (params.crouch = v),
    });
    p.slider({
      label: 'Push: time to straighten the legs',
      min: 0.05, max: 0.3, step: 0.005, value: params.pushTime,
      format: (v) => `${(v * 1000).toFixed(0)} ms`,
      onInput: (v) => (params.pushTime = v),
    });
    p.slider({
      label: 'Arm swing',
      min: 0, max: 1, step: 0.05, value: params.arms,
      format: (v) => `${(v * 100).toFixed(0)}%`,
      onInput: (v) => (params.arms = v),
    });
    let live = null;
    p.readout([
      { label: 'Highest the hips rose', get: () => (live ? `${(live.rise * 100).toFixed(1)} cm` : '—') },
      { label: 'Time in the air', get: () => (live ? `${(live.air * 1000).toFixed(0)} ms` : '—') },
      { label: 'Fastest upward speed', get: () => (live ? `${live.takeoffV.toFixed(2)} m/s` : '—') },
      {
        label: `Knee effort (limit ${kneeLimit.toFixed(0)} N·m)`,
        get: () => (live ? `${(live.maxKneeEffort * 100).toFixed(0)}%` : '—'),
        cls: () => (live && live.maxKneeEffort > 0.97 ? 'bad' : ''),
      },
      {
        label: 'Result',
        get: () => (!live ? '—' : live.fellAt !== null ? `fell at ${live.fellAt.toFixed(2)} s` : 'upright'),
        cls: () => (!live ? '' : live.fellAt !== null ? 'bad' : 'good'),
      },
    ]);

    // Run the code once on the main robot. Returns the meter.
    const attempt = async () => {
      ctx.setup({ key: 'stand' });
      sim.speed = 1;
      overlays.flags.trail = true;
      overlays.clearTrail();
      const meter = new JumpMeter(sim);
      live = meter;
      const startAt = sim.time + 0.5;
      const remove = ctx.controller(scriptedJump(sim, { ...params }, { startTime: startAt }));
      let started = false;
      let wasDown = true;
      let whooshed = false;
      const listen = (s) => {
        if (!started && s.time >= startAt) {
          meter.reset();
          started = true;
        }
        if (!started) return;
        meter.step();
        const down = feetDown(s) > 0;
        if (wasDown && !down && meter.fellAt === null && !whooshed) { whooshed = true; ctx.sfx('whoosh', 0.5); }
        wasDown = down;
      };
      sim.stepListeners.add(listen);
      rec.start();
      const end = startAt + jumpDuration(params) + 3;
      let boomed = false;
      await ctx.until(() => {
        if (meter.fellAt !== null && !boomed) {
          boomed = true;
          stage.impact(0.04);
        }
        return sim.time >= end || (meter.fellAt !== null && sim.time > startAt + meter.fellAt + 1.5);
      });
      rec.stop();
      sim.stepListeners.delete(listen);
      remove();
      tries.n++;
      const flew = meter.air > 0.05;
      if (flew) tries.flew++;
      if (meter.landed) tries.landed++;
      ctx.note(
        `Try ${tries.n}: knees ${(2 * params.crouch * DEG).toFixed(0)}°, push ${(params.pushTime * 1000).toFixed(0)} ms → rose **${(meter.rise * 100).toFixed(1)} cm**, air **${(meter.air * 1000).toFixed(0)} ms**, ${meter.landed ? '**upright**' : `**fell at ${meter.fellAt.toFixed(2)} s**`}`,
      );
      last = meter;
      saveScript(params);
      return meter;
    };
    const outcomeOf = (m) => (m.air <= 0.05 ? (m.landed ? (m.rise > 0.01 ? 1 : 0) : 3) : m.landed ? 2 : 3);

    ctx.tools.configure({ camera: true, overlays: true });
    await ctx.narrate("Run Arjun's exact code first. Keep your eyes on her feet.", { wait: false, hint: "Press Run Arjun's code" });
    await ctx.button("Run Arjun's code");
    ctx.hideSubs();
    const m1 = await attempt();
    const o1 = outcomeOf(m1);
    const said = ['She stays on the ground', 'A small hop, and she lands fine', 'She leaves the ground and lands upright', 'She leaves the ground and ends up on the floor'];
    await ctx.narrate(
      `${o1 === first ? 'You guessed right.' : `You guessed: "${said[first]}".`} What happened: **${said[o1].toLowerCase()}**. Her hips rose ${(m1.rise * 100).toFixed(1)} cm, and her feet were off the floor for ${(m1.air * 1000).toFixed(0)} ms.`,
    );
    await ctx.narrate('Watch it again, four times slower. Look at her the moment her feet touch down.', { wait: false, hint: 'Press Replay in slow motion' });
    await ctx.button('Replay in slow motion');
    ctx.hideSubs();
    sim.paused = false;
    await rec.replay(ctx.onFrame, 0.25);

    // --- take-off speed -----------------------------------------------------------------------
    ctx.music('curious', 3);
    await ctx.narrate('Start with the part that worked: going up.');
    const hero = 0.3;
    const vHero = Math.sqrt(2 * g * hero);
    await ctx.narrate(
      `How high you go is settled before your feet leave the floor. It depends on one thing: how fast you are going up at that moment. For a ${(hero * 100).toFixed(0)} cm hero jump, Tara would need to leave the floor at **${vHero.toFixed(2)} m/s**.`,
    );
    await ctx.narrate(`Her fastest upward speed in Arjun's jump was **${m1.takeoffV.toFixed(2)} m/s**. Where does the ${vHero.toFixed(2)} come from? From [[energy]]: speed at the bottom turns into height at the top.`);
    ctx.note(`Take-off speed for ${(hero * 100).toFixed(0)} cm: **${vHero.toFixed(2)} m/s** (√2gh). Arjun's code reached **${m1.takeoffV.toFixed(2)} m/s**`);
    await ctx.lesson('energy');

    const avgForce = (mass * m1.takeoffV) / params.pushTime + mass * g;
    await ctx.narrate(
      `Now, how do legs make that speed? By pushing on the floor. Arjun gave them ${(params.pushTime * 1000).toFixed(0)} ms. To get ${mass.toFixed(1)} kg moving at ${m1.takeoffV.toFixed(2)} m/s that quickly, the floor had to push back with about **${avgForce.toFixed(0)} N** on average. That's about ${(avgForce / (mass * g)).toFixed(1)} times her [[weight]].`,
    );
    await ctx.narrate('The shorter the push, the harder it has to be. That trade has a name: [[impulse]].');
    await ctx.lesson('impulse');
    await ctx.narrate(
      `And her knees? At their hardest they gave **${(m1.maxKneeEffort * 100).toFixed(0)}%** of the ${kneeLimit.toFixed(0)} N·m [[torque]] their motors can make. ${m1.maxKneeEffort > 0.97 ? 'Flat out. A faster push will not make the motors any stronger.' : 'There was a little strength left over.'}`,
    );
    ctx.concept(
      'Take-off speed',
      'Your height is decided by how fast you leave the floor. Legs make that speed by pushing on the floor for a short time, and a shorter push has to be a harder one.',
      'energy',
    );

    // --- free attempts ---------------------------------------------------------------------------
    await ctx.narrate(
      'Now it is your code. Arjun spent the whole night changing numbers. **Change the crouch, the push and the arms. Try to make her land upright.**',
    );
    ctx.tools.configure({ camera: true, overlays: true, play: true });
    for (;;) {
      const choice = await ctx.buttons(
        ['Run my code', ...(last ? [{ label: 'Replay slowly', secondary: true }] : []), ...(tries.n >= 3 ? [{ label: "I've seen enough", secondary: true }] : [])],
        tries.n < 3 ? `Run it ${3 - tries.n} more ${3 - tries.n === 1 ? 'time' : 'times'}. So far: ${tries.n} tries, ${tries.landed} upright.` : `Tries: ${tries.n} · left the ground: ${tries.flew} · ended upright: ${tries.landed}`,
      );
      if (choice === 0) await attempt();
      else if (choice === 1 && last) {
        sim.paused = false;
        await rec.replay(ctx.onFrame, 0.25);
      } else break;
    }
    await ctx.narrate(`Your ${tries.n} tries: **${tries.flew}** left the ground, **${tries.landed}** ended upright.`);
    if (tries.landed > 0) {
      await ctx.narrate(
        'Look at the notebook. The tries that stayed upright are the ones that barely left the floor. A hop small enough to land is a twitch, not a jump.',
      );
    } else {
      await ctx.narrate("Not one stayed upright. Arjun's notebook from that night has three pages of the same.");
    }

    // --- eight twins ------------------------------------------------------------------------------------
    ctx.music('tension', 3);
    await ctx.narrate('One more test, and it is the one that matters. Say a jump *did* work once. Would it work again?');
    await ctx.narrate(
      'Here are eight copies of Tara, all running **your last code**. Each one is a tiny bit different: a nudge of a few newtons during the crouch, a start a few milliseconds late. Less than a breath of wind.',
    );
    const many = await ctx.guess('How many of the eight end up upright?', ['None', '1 to 3', '4 to 7', 'All 8'], { id: 'crash-twins' });

    sim.reset('stand');
    ctx.setup({ key: 'stand' });
    overlays.flags.trail = false;
    const twins = [];
    const ys = [-3.2, -2.4, -1.6, -0.8, 0.8, 1.6, 2.4, 3.2];
    let seed = 7;
    const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const torso = sim.torso;
    for (let i = 0; i < 8; i++) {
      const delay = rand() * 0.02;
      const ang = rand() * 2 * Math.PI;
      const f = 2 + 8 * rand();
      const at = 0.5 + rand() * 0.4;
      const tw = ctx.twin({ offset: [0, ys[i]], label: String(i + 1) });
      const ctrl = scriptedJump(sim, { ...params }, { startTime: 0.5 + delay });
      tw.controller = (s, d) => ctrl(s, d);
      tw.extForce = (s, d) => {
        for (let k = 0; k < 6; k++) d.xfrc_applied[6 * torso + k] = 0;
        if (d.time >= at && d.time < at + 0.1) {
          d.xfrc_applied[6 * torso] = f * Math.cos(ang);
          d.xfrc_applied[6 * torso + 1] = f * Math.sin(ang);
        }
      };
      tw.meter = new JumpMeter(sim, tw.d);
      tw.started = false;
      tw.nudge = f;
      tw.num = i + 1;
      twins.push(tw);
    }
    // the main robot runs the clean code in the middle
    const mainMeter = new JumpMeter(sim);
    const mainStart = sim.time + 0.5;
    ctx.controller(scriptedJump(sim, { ...params }, { startTime: mainStart }));
    const listen = (s) => {
      for (const tw of twins) {
        if (!tw.started && tw.d.time >= 0.5) {
          tw.meter.reset();
          tw.started = true;
        }
        if (tw.started) tw.meter.step();
        if (tw.meter.fellAt !== null && !tw.marked) {
          tw.marked = true;
          ctx.sfx('thud', 0.35);
        }
      }
      if (s.time >= mainStart) {
        if (!mainMeter.started) {
          mainMeter.reset();
          mainMeter.started = true;
        }
        mainMeter.step();
      }
    };
    sim.stepListeners.add(listen);
    ctx.follow(null);
    sim.speed = 0.5;
    await ctx.shot({ target: [0, 0.6, 0.5], dist: 11.5, az: 10, el: 16, dur: 2.5 });
    ctx.narrate('Half speed. The solid one in the middle gets no nudge at all.', { wait: false, hint: 'Watch the eight copies' });
    const windowEnd = 0.5 + jumpDuration(params) + 3;
    await ctx.until(() => twins.every((t) => t.d.time >= windowEnd) || twins.every((t) => t.meter.fellAt !== null && t.d.time > 0.5 + t.meter.fellAt + 1));
    sim.stepListeners.delete(listen);
    sim.speed = 1;
    const upright = twins.filter((t) => t.meter.landed);
    for (const t of upright) t.setLabel(`${t.num} · upright`, true);
    const falls = twins.filter((t) => !t.meter.landed).map((t) => t.meter.fellAt);
    const bucket = upright.length === 0 ? 0 : upright.length <= 3 ? 1 : upright.length <= 7 ? 2 : 3;
    ctx.sfx('reveal', 0.6);
    await ctx.narrate(
      `**${upright.length} of 8** ended upright. ${bucket === many ? 'Just as you guessed.' : `You guessed ${['none', '1 to 3', '4 to 7', 'all 8'][many]}.`}${
        falls.length > 1 ? ` The ones that fell went down between ${Math.min(...falls).toFixed(2)} s and ${Math.max(...falls).toFixed(2)} s after the code began. The same twelve lines, eight different endings.` : ''
      }`,
    );
    ctx.note(`8 nudged copies, your code: **${upright.length}/8** upright`);
    await ctx.narrate("This is why Arjun's jump failed. And why changing numbers all night would never have fixed it.");
    await ctx.narrate(
      'The code sends the same orders whatever happens. When the landing is a little off, and it always is, nothing in the code notices. Nothing corrects. She follows orders all the way to the floor.',
    );
    ctx.concept(
      'Open-loop control',
      'Orders decided in advance and sent without checking what the body is doing. It only works in the exact world it was written for. The fix is a loop: feel, compare, correct, many times a second.',
    );
    ctx.clearTwins();

    // --- sandbox ---------------------------------------------------------------------------------------
    ctx.music('night', 3);
    ctx.mood('night', 1);
    ctx.setup({ key: 'stand' });
    ctx.follow(() => sim.com());
    await ctx.shot({ target: () => sim.com(), dist: 3.6, az: 70, el: 8, dur: 2 });
    ctx.tools.configure({ camera: true, overlays: true, play: true, reset: true, push: true });
    await ctx.narrate('The code is yours now. Try pushing her in mid-air with the hand tool. She will not notice that either.', { wait: false, hint: 'Run the code, or move on' });
    for (;;) {
      const c = await ctx.buttons(['Run my code', { label: 'Continue to Chapter V', secondary: true }]);
      if (c === 0) await attempt();
      else break;
    }

    await ctx.story({
      place: 'Day 6 · 1:50 am',
      lines: [
        'Arjun wrote one sentence in his notebook and underlined it twice.',
        'She does not know she is falling.',
      ],
    });
    await ctx.fade(1, 2);
  },
};
