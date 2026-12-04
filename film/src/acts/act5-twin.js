// Act V: The Twin. The simulator itself: time steps, gravity, friction, mass.
// Ideas: simulation and time step; the sim-to-real gap.

import { scriptedJump, jumpDuration, loadScript } from './lib/a45-scripted-jump.js';
import { JumpMeter, BlowupWatch } from './lib/a45-physics.js';

const STEPS_MS = [1, 2, 5, 10, 15, 20, 25, 30];
const GRAVITY = { Earth: 9.81, Mars: 3.71, Moon: 1.62 };

export default {
  id: 'twin',
  numeral: 'V',
  title: 'The Twin',
  logline: 'A world made of numbers.',
  minutes: 8,
  async run(ctx) {
    const { sim, stage, overlays } = ctx;
    const m = sim.m;
    const script = loadScript();
    const defaultTs = sim.orig.timestep;

    // --- story --------------------------------------------------------------------------
    ctx.setup({ key: 'stand' });
    ctx.fade(1, 0);
    ctx.music('night', 3);
    await ctx.story({
      place: 'Day 7 · 2:15 am',
      lines: [
        'Arjun could not sleep, and he could not touch Tara. One more fall and there would be nothing left to fix her with.',
        "At two in the morning he found a file, free for anyone to download, that describes the robot. How heavy every part is. How far every joint can bend. How strong every motor is.",
        'A program called a physics simulator reads that file and works out what the robot would do, one tiny slice of time after another.',
        'A copy of Tara made of numbers. A twin. She could fall a thousand times before morning and nothing would break.',
      ],
    });
    ctx.fade(0, 2);
    ctx.mood('night', 0);
    ctx.follow(() => sim.com());
    stage.camera.position.set(3.2, 1.3, 2.2);
    await ctx.title('ACT V', 'The Twin', 'A world made of numbers', 3500);

    // --- what the twin is made of ---------------------------------------------------------
    let collisionShapes = 0;
    for (let g = 0; g < m.ngeom; g++) if (m.geom_contype[g] && m.geom_bodyid[g] > 0) collisionShapes++;
    const file = ctx.panel({ title: 'The twin, from its file', desc: 'Read live from the model and the running simulation.' });
    let lastSteps = sim.stepsTaken;
    let lastT = performance.now();
    let rate = 0;
    ctx.onFrame(() => {
      const now = performance.now();
      if (now - lastT > 1000) {
        rate = ((sim.stepsTaken - lastSteps) * 1000) / (now - lastT);
        lastSteps = sim.stepsTaken;
        lastT = now;
      }
    });
    file.readout([
      { label: 'Solid parts', get: () => `${m.nbody - 1}` },
      { label: 'Joints', get: () => `${m.njnt - 1} hinges + 1 free base` },
      { label: 'Shapes that can touch things', get: () => `${collisionShapes}` },
      { label: 'Total mass', get: () => `${sim.totalMass().toFixed(2)} kg` },
      { label: 'Gravity', get: () => `${sim.gravity.toFixed(2)} m/s²` },
      { label: 'One time step', get: () => `${(m.opt.timestep * 1000).toFixed(0)} ms` },
      { label: 'Steps worked out so far', get: () => sim.stepsTaken.toLocaleString() },
      { label: 'Steps per real second', get: () => (rate ? rate.toFixed(0) : '…') },
    ]);
    await ctx.narrate(
      `This is everything the twin knows. ${m.nbody - 1} solid parts, ${m.nu} motors, and ${collisionShapes} shapes that can touch the floor or each other.`,
    );
    await ctx.narrate(
      `And this is how she moves. Every **${(defaultTs * 1000).toFixed(0)} milliseconds** of pretend time, the simulator adds up every push and pull on every part: gravity, the motors, the floor. It works out how fast each part should now be going, and moves everything forward a little. Then it does it again.`,
    );
    await ctx.narrate(`That's ${(1 / defaultTs).toFixed(0)} steps for every second of Tara's life. Watch the counter. Your computer is doing it right now.`);

    // --- the break: a bigger time step --------------------------------------------------------
    ctx.music('curious', 3);
    await ctx.narrate("All those steps take computer time. Arjun's first idea: make each step longer. Fewer steps, faster answers.");
    const tsGuess = await ctx.guess(
      `What happens if each step is **30 ms** instead of ${(defaultTs * 1000).toFixed(0)} ms, while Tara just stands still?`,
      ['Nothing changes', 'She moves in slow motion', 'She looks jerky, but stands', 'Something goes badly wrong'],
      { id: 'twin-timestep' },
    );
    ctx.setup({ key: 'stand' });
    sim.setTimestep(0.03);
    const watch = new BlowupWatch(sim.d);
    const watchStep = () => watch.check();
    sim.stepListeners.add(watchStep);
    const ok = await ctx.until(() => watch.boomAt !== null, { timeout: 10 });
    sim.stepListeners.delete(watchStep);
    if (ok) {
      sim.paused = true;
      ctx.sfx('impact', 1.2);
      stage.impact(0.12);
      ctx.mood('sorrow', 0.3);
      await ctx.wait(1);
      const shown = watch.peak >= 1e6 ? `${(watch.peak / 1e6).toFixed(0)} million` : Math.round(watch.peak).toLocaleString();
      await ctx.narrate(
        `${tsGuess === 3 ? 'Yes.' : 'No.'} A robot standing perfectly still started to shake after ${(watch.shakeAt ?? watch.boomAt).toFixed(2)} s. By ${watch.boomAt.toFixed(2)} s, one part was spinning at **${shown} radians per second**${watch.minZ < -0.05 ? `, and her hips had been thrown ${(-watch.minZ).toFixed(1)} m *under the floor*` : watch.maxZ > 1.2 ? `, and her hips had been thrown ${watch.maxZ.toFixed(1)} m into the air` : ''}. Nothing real does that. The numbers blew up.`,
      );
      if (watch.selfReset) {
        await ctx.narrate('The simulator saw the impossible numbers and put the world back to the start by itself. That is a safety catch, not physics.');
      }
      ctx.note(`Time step 30 ms, standing still: the world blew up after **${watch.boomAt.toFixed(2)} s**`);
    } else {
      await ctx.narrate('This time the world held together for ten seconds. That was luck, not safety. We will push it further in a moment.');
    }
    await ctx.narrate(
      "Here's why. Each step pretends the pushes stay the same until the next step. Tara's motors are stiff: a tiny error gets a big push back. With long steps that push lasts too long and overshoots. The next step pushes back even harder. Every step makes it worse.",
    );
    await ctx.lesson('timestep');
    sim.setTimestep(defaultTs);
    sim.paused = false;
    ctx.setup({ key: 'stand' });
    ctx.mood('night', 1);

    // time step sandbox with the jump
    ctx.music('night', 3);
    await ctx.narrate(
      `Now try something fast and violent: **your code from Chapter IV** (knees ${(2 * script.crouch * 57.2958).toFixed(0)}°, push ${(script.pushTime * 1000).toFixed(0)} ms). Pick a step size and run it. Find the biggest step that does not blow up.`,
    );
    let tsMs = 2;
    const tsPanel = ctx.panel({ title: 'Time step', desc: 'Smaller steps: more work, closer to the truth. Bigger steps: less work, until they fail.' });
    tsPanel.buttons(
      STEPS_MS.map((v) => ({ label: `${v} ms`, on: v === 2, onClick: () => (tsMs = v) })),
      { toggle: true },
    );
    let lastRun = null;
    const runs = [];
    tsPanel.readout([
      { label: 'Last run', get: () => (lastRun ? `${lastRun.ts} ms steps` : '—') },
      {
        label: 'Result',
        get: () => (!lastRun ? '—' : lastRun.exploded ? `blew up at ${lastRun.boom.toFixed(2)} s` : `rose ${(lastRun.rise * 100).toFixed(1)} cm, ${lastRun.landed ? 'upright' : 'fell'}`),
        cls: () => (lastRun?.exploded ? 'bad' : ''),
      },
    ]);
    const runScript = async (params, { ts = defaultTs, g = 9.81, extra = 3 } = {}) => {
      ctx.setup({ key: 'stand' });
      sim.setTimestep(ts);
      sim.setGravity(g);
      overlays.flags.trail = true;
      overlays.clearTrail();
      const meter = new JumpMeter(sim);
      const startAt = sim.time + 0.4;
      const remove = ctx.controller(scriptedJump(sim, params, { startTime: startAt }));
      let started = false;
      const listen = (s) => {
        if (!started && s.time >= startAt) {
          meter.reset();
          started = true;
        }
        if (started) meter.step();
      };
      const watch = new BlowupWatch(sim.d);
      const watchStep = () => watch.check();
      sim.stepListeners.add(listen);
      sim.stepListeners.add(watchStep);
      let boom = null;
      const end = startAt + jumpDuration(params) + extra;
      await ctx.until(() => {
        if (watch.boomAt !== null) {
          boom = Math.max(0, watch.boomAt - startAt);
          return true;
        }
        return sim.time >= end || (meter.fellAt !== null && sim.time > startAt + meter.fellAt + 1.5);
      });
      sim.stepListeners.delete(listen);
      sim.stepListeners.delete(watchStep);
      remove();
      if (boom !== null) {
        sim.paused = true;
        ctx.sfx('impact', 1);
        stage.impact(0.1);
        await ctx.wait(1.2);
        sim.setTimestep(defaultTs);
        ctx.setup({ key: 'stand' });
      }
      overlays.flags.trail = false;
      return { exploded: boom !== null, boom, rise: meter.rise, landed: meter.landed, air: meter.air, fellAt: meter.fellAt };
    };
    for (;;) {
      const c = await ctx.buttons(
        [`Run the code (${tsMs} ms steps)`, ...(runs.length >= 3 ? [{ label: 'Done', secondary: true }] : [])],
        runs.length < 3 ? `Try at least three step sizes. Runs so far: ${runs.length}` : `Runs so far: ${runs.length}`,
      );
      if (c === 1) break;
      const r = await runScript(script, { ts: tsMs / 1000 });
      lastRun = { ts: tsMs, ...r };
      runs.push(lastRun);
      ctx.note(`Step ${tsMs} ms: ${r.exploded ? `**blew up** at ${r.boom.toFixed(2)} s` : `rose **${(r.rise * 100).toFixed(1)} cm**, ${r.landed ? 'upright' : 'fell'}`}`);
    }
    sim.setTimestep(defaultTs);
    tsPanel.close();
    const fine = runs.filter((r) => !r.exploded);
    const blown = runs.filter((r) => r.exploded);
    const rises = [...new Set(fine.map((r) => r.ts))].map((ts) => fine.find((r) => r.ts === ts));
    let summary = '';
    if (blown.length) summary += `Blew up at: ${[...new Set(blown.map((r) => r.ts + ' ms'))].join(', ')}. `;
    if (rises.length > 1) {
      summary += `And look at the runs that survived. The *same* code rose ${rises.map((r) => `${(r.rise * 100).toFixed(1)} cm at ${r.ts} ms`).join(', ')}.`;
    }
    if (summary) await ctx.narrate(summary);
    await ctx.narrate(
      'A simulator does not give you *the* answer. It gives you *an* answer, and how close it is depends on how small its steps are. Something fast, like a jump, needs the smallest steps of all.',
    );
    ctx.concept(
      'Time step',
      'A simulator moves time forward in small jumps and works everything out again at each one. Steps that are too big make the answers drift, and then blow up.',
      'timestep',
    );

    // --- gravity ------------------------------------------------------------------------------
    ctx.music('wonder', 3);
    await ctx.narrate('In a world made of numbers, you can change things real life never lets you touch. Start with gravity, the pull that gives her [[weight]].');
    await ctx.narrate('First, for comparison, your code on Earth.', { wait: false, hint: 'Watch her jump on Earth' });
    await ctx.wait(0.8);
    await ctx.shot({ target: () => sim.com(), dist: 4.2, az: 80, el: 6, dur: 1.5 });
    const earth = await runScript(script, { g: GRAVITY.Earth });
    ctx.note(`Earth (g ${GRAVITY.Earth}): rose **${(earth.rise * 100).toFixed(1)} cm**`);
    const moonGuess = await ctx.guess(
      `The Moon pulls with ${GRAVITY.Moon} m/s², about a sixth of Earth's. Same code, same motors. How high does she go on the Moon?`,
      ['About the same', 'About twice as high', 'About six times as high', 'She floats away'],
      { id: 'twin-moon' },
    );
    ctx.mood('studio', 1);
    await ctx.shot({ target: () => sim.com(), dist: 6, az: 80, el: 8, dur: 1.5 });
    const moon = await runScript(script, { g: GRAVITY.Moon, extra: 5 });
    sim.setGravity(GRAVITY.Earth);
    const ratio = earth.rise > 0.005 ? moon.rise / earth.rise : null;
    const pick = ratio === null ? null : ratio < 1.5 ? 0 : ratio < 3.5 ? 1 : ratio < 20 ? 2 : 3;
    await ctx.narrate(
      `On the Moon her hips rose **${(moon.rise * 100).toFixed(1)} cm**${ratio ? `, ${ratio.toFixed(1)} times her jump on Earth` : ''}. ${pick === moonGuess ? 'Your guess was right.' : ''} ${moon.landed ? 'And she stayed upright.' : 'And she still ended up on the floor. More time in the air is more time to tip over.'}`,
    );
    ctx.note(`Moon (g ${GRAVITY.Moon}): rose **${(moon.rise * 100).toFixed(1)} cm**${ratio ? ` (×${ratio.toFixed(1)})` : ''}`);
    await ctx.narrate(
      `Why so much? Her legs give her about the same speed leaving the floor, and the height that speed buys depends on gravity ([[energy]]). A sixth of the pull should give about ${(GRAVITY.Earth / GRAVITY.Moon).toFixed(1)} times the height. Her body is not a single point, so the real number is close, not exact.`,
    );

    // --- friction and mass ------------------------------------------------------------------
    ctx.music('curious', 3);
    await ctx.narrate('Now the floor. Every surface in the file has a number for how grippy it is: its [[friction]]. Ours is 1. Turn it into ice.');
    ctx.setup({ key: 'stand' });
    sim.setFrictionScale(0.1);
    const ice = await runScript(script, {});
    await ctx.narrate(
      `On ice (grip × 0.1) the same push lifted her only **${(ice.rise * 100).toFixed(1)} cm**, against ${(earth.rise * 100).toFixed(1)} cm on the workshop floor. Her feet slid instead of pushing. You can only push off something that pushes back.`,
    );
    ctx.note(`Ice (grip × 0.1): rose **${(ice.rise * 100).toFixed(1)} cm**`);
    sim.setFrictionScale(1);

    // --- the gap ---------------------------------------------------------------------------------
    ctx.music('night', 3);
    ctx.mood('night', 1);
    await ctx.narrate('That was when Arjun saw the catch. The twin is perfect at being the file. But is the file really Tara?');
    const gap = ctx.panel({
      title: 'What the twin does not know',
      desc: 'Things about the real robot that are missing from its file, or only guessed.',
    });
    for (const line of [
      'Motors get warm and grow weaker.',
      'Gears have a little play in them.',
      'Real sensors are noisy and a little late. Here every reading is exact and instant.',
      'A cracked cover plate. A loose cable. A battery at 40%.',
      'A floor that is not perfectly flat, or a mat softer than concrete.',
      'The exact weight of every part. The file has what the factory measured.',
    ]) gap.text('• ' + line);
    await ctx.narrate(
      'Each of those is a small lie the twin tells. Small lies are fine when you are only watching. But anything that *learns* inside the twin learns the lies too, and the real Tara will not play along.',
    );
    ctx.concept(
      'Sim-to-real gap',
      'The difference between the robot in the simulator and the real one. Something that works in the twin can fail on the real robot, because the numbers in the file are never exactly true.',
    );
    gap.close();

    // --- sandbox ----------------------------------------------------------------------------------------
    file.close();
    ctx.setup({ key: 'stand' });
    ctx.tools.configure({ camera: true, overlays: true, play: true, reset: true, push: true });
    const world = ctx.panel({ title: 'Change the world', desc: 'Everything here is a number in the twin. Change it and run your code, or just watch her stand.' });
    let gNow = 9.81;
    world.buttons(
      Object.entries(GRAVITY).map(([k, v]) => ({ label: `${k} ${v}`, on: k === 'Earth', onClick: () => { gNow = v; sim.setGravity(v); } })),
      { toggle: true },
    );
    world.slider({ label: 'Floor grip ([[friction]])', min: 0.05, max: 2, step: 0.05, value: 1, format: (v) => `× ${v.toFixed(2)}`, onInput: (v) => sim.setFrictionScale(v) });
    world.slider({ label: 'Robot mass', min: 0.5, max: 4, step: 0.1, value: 1, format: (v) => `× ${v.toFixed(1)} (${(sim.orig.body_mass.reduce((a, b) => a + b, 0) * v).toFixed(1)} kg)`, onInput: (v) => sim.setMassScale(v) });
    let sandboxTs = defaultTs;
    world.slider({ label: 'Time step', min: 1, max: 30, step: 1, value: defaultTs * 1000, format: (v) => `${v.toFixed(0)} ms`, onInput: (v) => { sandboxTs = v / 1000; sim.setTimestep(sandboxTs); } });
    let boomed = false;
    let sandWatch = new BlowupWatch(sim.d);
    const sandStep = () => sandWatch.check();
    sim.stepListeners.add(sandStep);
    ctx.onFrame(() => {
      if (!boomed && sandWatch.boomAt !== null) {
        boomed = true;
        sim.paused = true;
        ctx.sfx('impact', 1);
        stage.impact(0.1);
        ctx.toast({ kind: 'Blew up', title: 'The numbers blew up', body: 'Pick a smaller time step, then press Reset.', ms: 6000 });
      }
    });
    const offTools = ctx.tools.on((type) => {
      if (type === 'reset') {
        boomed = false;
        sandWatch = new BlowupWatch(sim.d);
        sim.paused = false;
      }
    });
    await ctx.narrate('The world is yours. Try a heavy Tara on Mars, or a light one on ice. Try four times her mass and just let her stand.', { wait: false, hint: 'Change the world, run the code, or move on' });
    for (;;) {
      const c = await ctx.buttons(['Run my code here', { label: 'Continue to Chapter VI', secondary: true }]);
      if (c === 1) break;
      const fr = sim.m.geom_friction[0] / sim.orig.geom_friction[0];
      const ms = sim.m.body_mass[1] / sim.orig.body_mass[1];
      sim.stepListeners.delete(sandStep);
      const r = await runScript(script, { ts: sandboxTs, g: gNow, extra: gNow < 5 ? 5 : 3 });
      sim.stepListeners.add(sandStep);
      // runScript resets the robot but keeps the world numbers; restore what the sliders say
      sim.setFrictionScale(fr);
      sim.setMassScale(ms);
      boomed = false;
      sandWatch = new BlowupWatch(sim.d);
      sim.paused = false;
      ctx.note(`Sandbox (g ${gNow}, grip ×${fr.toFixed(2)}, mass ×${ms.toFixed(1)}, step ${(sandboxTs * 1000).toFixed(0)} ms): ${r.exploded ? '**blew up**' : `rose **${(r.rise * 100).toFixed(1)} cm**, ${r.landed ? 'upright' : 'fell'}`}`);
    }

    offTools();
    sim.stepListeners.delete(sandStep);
    // --- coda --------------------------------------------------------------------------------------------
    sim.restoreWorld();
    ctx.setup({ key: 'stand' });
    await ctx.story({
      place: 'Day 7 · 5:40 am',
      lines: [
        'By morning Tara had fallen hundreds of times inside the twin. Not one screw came loose.',
        'But every fall was the same kind of fall. The code did what it was told and never noticed the floor coming.',
        'Arjun wrote a second line under the first. She needs to feel. Then she needs to decide.',
      ],
    });
    await ctx.fade(1, 2);
  },
};
