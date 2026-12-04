// Act VIII: The Hero Jump.
// Runs the trained policy (public/policies/hero_jump.onnx) if it exists.
// If it does not, the film says so and stops. It never fakes the jump.

import { loadPolicy, attachPolicy } from '../policy/runtime.js';
import { VectorStrip } from '../policy/viz.js';

export default {
  id: 'herojump',
  numeral: 'VIII',
  title: 'The Hero Jump',
  logline: 'Day 28.',
  minutes: 8,
  async run(ctx) {
    const { sim, stage, robot, tools } = ctx;
    ctx.setup({ key: 'stand' });
    ctx.fade(1, 0);
    ctx.music('night', 3);

    await ctx.story({
      place: 'Days 7 to 27',
      lines: [
        'For three weeks the real Tara sat in the corner of the workshop with tape around one ankle, waiting for a part.',
        'Arjun spent those weeks with her twin, the one inside the computer.',
        'He learned that her motors behave like springs. That standing still is really a fall you keep catching. That a jump written out by hand only works in the exact world it was written for.',
        'He learned that she needed a brain, that a brain needs senses, and that if you give it a score, it will find a way to cheat.',
        'On day 27 the part arrived. Baba fitted it without saying anything, and then stayed up with him.',
        'At 3:12 in the morning, the training finished.',
      ],
    });

    // --- is there a real brain? --------------------------------------------------------
    let policy = null;
    let loadError = null;
    try {
      // Development only: #testpolicy runs the RANDOM test network from
      // tools/fixtures to exercise this chapter. It is never in a build.
      if (import.meta.env?.DEV && location.hash.includes('testpolicy')) {
        policy = await loadPolicy('random_test', new URL(/* @vite-ignore */ '../../tools/fixtures/', import.meta.url).href);
        if (policy) ctx.toast({ kind: 'TEST MODE', title: 'Random, untrained test brain', body: 'Development check of this chapter. Not the hero jump.', ms: 0 });
      } else {
        policy = await loadPolicy('hero_jump');
      }
    } catch (e) {
      loadError = e;
    }
    if (!policy) return pending(ctx, loadError);
    return heroJump(ctx, policy);
  },
};

// ---------------------------------------------------------------------------------------
async function pending(ctx, loadError) {
  const { sim, tools } = ctx;
  ctx.music('silence', 2);
  ctx.mood('sorrow', 0);
  ctx.fade(0, 2);
  await ctx.shot({ target: () => [0, 0, 0.8], dist: 4.5, az: 0, el: 6, fov: 28, dur: 5 });
  await ctx.story({
    place: 'This is where the film stops',
    lines: [
      'In the story, the training finished at 3:12 in the morning.',
      'In real life, it has not been done yet.',
      'Everything else you have seen is real physics. We are not going to fake the one moment that matters most.',
      'The last scene needs a brain that has really learned to jump. That means a [[neuron|neural network]] trained by trial and error, in thousands of copies of this simulation at once, on a graphics card. That training is being built next.',
      'When it is done, this chapter will play: the real jump, how often it really lands, and a chance for you to try to break it.',
    ],
  });
  ctx.mood('night', 2);
  ctx.music('night', 3);
  const p = ctx.panel({
    title: 'What this chapter is waiting for',
    desc: 'The film looks for these files and plays the ending as soon as they exist. The format is written down in `POLICY_CONTRACT.md`.',
  });
  p.readout([
    { label: 'The trained brain (`hero_jump.onnx`)', get: () => 'not yet', cls: () => 'bad' },
    { label: 'Its settings (`hero_jump.json`)', get: () => 'not yet', cls: () => 'bad' },
    { label: 'The code that runs a brain here (tested with a random one)', get: () => 'ready', cls: () => 'good' },
    { label: 'Same robot, same physics, same senses', get: () => 'ready', cls: () => 'good' },
  ]);
  if (loadError) p.text(`The files are there but could not be used: ${String(loadError.message || loadError)}`);
  tools.configure({ play: true, reset: true, push: true, overlays: true, camera: true });
  await ctx.narrate('Until then, Tara is yours. Push her, look inside her, knock her over.', { wait: false, hint: 'Play with Tara' });
  await ctx.wait(1.2);
  await ctx.button('Go to the last chapter', { prompt: 'You can keep playing with her in the last chapter too.' });
  await ctx.fade(1, 1.5);
}

// ---------------------------------------------------------------------------------------
async function heroJump(ctx, policy) {
  const { sim, stage, robot, tools, overlays } = ctx;
  const meta = policy.meta;
  const ev = meta.eval || {};
  ctx.music('warm', 3);
  await ctx.story({
    place: 'Day 28 · 5:40 pm · The workshop',
    lines: [
      'Paper chains over the welding bench. A cake on an upside-down crate. Twenty neighbours and three cousins, all pretending they had just dropped by.',
      'Mishti wore a red cape Aai had cut from an old sari.',
      'Arjun opened his laptop first. Not the real robot. The twin.',
      '"Once in here," he said. "If she lands it here, she can try it out there."',
    ],
  });

  ctx.setup({ key: meta.start_keyframe || 'stand' });
  const handle = attachPolicy(sim, policy);
  ctx.fade(0, 2);
  ctx.mood('spotlight', 2);
  await ctx.shot({ target: () => sim.com(), dist: 3.4, az: 25, el: 8, fov: 32, dur: 4 });

  // The brain card: everything here comes from the policy's own files.
  const card = ctx.panel({ title: 'The brain', desc: `\`${policy.name}.onnx\`, running in your browser every ${(meta.decimation * sim.dt * 1000).toFixed(0)} ms.` });
  card.readout([
    { label: 'Trained with', get: () => String(meta.trained_with || 'not stated') },
    { label: "Trainer's own test", get: () => (ev.trials ? `${ev.landed} of ${ev.trials} landed` : 'not reported') },
    { label: 'Decisions made here', get: () => String(handle.state.decisions) },
    { label: 'Time per decision', get: () => `${handle.state.lastMs.toFixed(2)} ms` },
  ]);
  const senses = new VectorStrip();
  card.el.appendChild(senses.canvas);
  card.text('What she senses, live: 96 numbers. Teal means positive, charcoal negative.');
  ctx.onFrame(() => {
    senses.set(handle.obs);
    senses.draw();
  });
  if (policy.metrics?.reward?.length) {
    const r = policy.metrics.reward;
    const curve = card.plot({ series: [{ label: 'training score (from the training log)', color: '#0d9488' }], window: r.length, min: Math.min(...r), max: Math.max(...r) });
    r.forEach((v) => curve.push([v]));
  }

  await ctx.say('arjun', 'No script this time. Fifty times a second she checks how she is standing and decides what to do.');
  const guess = await ctx.guess('Will Tara land the jump in the twin?', ['She lands it', 'She jumps but falls', 'She does not leave the ground'], { id: 'herojump' });

  // --- the jump ---------------------------------------------------------------------------
  const results = [];
  const attempt = async ({ label = '' } = {}) => {
    handle.rearm();
    ctx.setup({ key: meta.start_keyframe || 'stand' });
    overlays.clearTrail();
    overlays.flags.trail = true;
    await ctx.simFor(1.0); // settle on her own brain
    const z0 = sim.pelvisHeight();
    const frames = [];
    let peak = z0;
    let airStart = null;
    let airTime = 0;
    const rec = ctx.onFrame(() => {
      frames.push(Float64Array.from(sim.d.qpos));
      peak = Math.max(peak, sim.pelvisHeight());
      const air = sim.floorContacts().length === 0;
      if (air && airStart === null) airStart = sim.time;
      if (!air && airStart !== null) {
        airTime = Math.max(airTime, sim.time - airStart);
        airStart = null;
      }
    });
    handle.trigger();
    ctx.sfx('riser', 0.5);
    await ctx.simFor(meta.jump_duration + 1.5);
    rec();
    const fell = sim.fallen();
    const r = { label, rise: peak - z0, airTime, landed: !fell && airTime > 0, leftGround: airTime > 0, fell, frames };
    results.push(r);
    return r;
  };

  ctx.music('tension', 2);
  for (const n of ['Three', 'Two', 'One']) {
    ctx.sfx('heartbeat', 0.8);
    await ctx.say('mishti', `${n}…`, { auto: 900 });
  }
  ctx.hideSubs();
  const first = await attempt({ label: 'first jump' });

  if (first.landed) {
    ctx.music('triumph', 0.5);
    ctx.mood('triumph', 0.4);
    stage.impact(0.04);
    ctx.sfx('impact', 1);
    await ctx.wait(1.2);
    // slow-motion replay from the recorded states
    await ctx.narrate('Again. Slowly.', { auto: 1200 });
    await replay(ctx, first.frames, 0.25);
    await ctx.say('mishti', 'She did it! Arjun! She did the hero!');
  } else {
    ctx.music('sorrow', 1);
    ctx.mood('sorrow', 1);
    ctx.sfx('fail');
    await ctx.wait(1);
    await ctx.narrate(first.leftGround ? 'She left the floor. She did not land.' : 'She never left the floor.');
    await ctx.say('arjun', 'Then she does not try it out there. Not today.');
  }
  ctx.note(
    `Hero jump, twin: ${first.landed ? '**landed**' : first.leftGround ? '**fell**' : '**no take-off**'} · rise **${(first.rise * 100).toFixed(0)} cm** · air **${first.airTime.toFixed(2)} s**`,
  );
  await ctx.narrate(
    `Measured just now: her hips rose **${(first.rise * 100).toFixed(0)} cm** and both feet were off the floor for **${first.airTime.toFixed(2)} s**. You guessed "${['She lands it', 'She jumps but falls', 'She does not leave the ground'][guess]}".`,
  );
  await ctx.narrate('How fast she must leave the floor to rise that high is a question of [[energy]]. How hard the floor must push to get her there is [[impulse]].');

  // --- evaluation: try to break it ---------------------------------------------------------------
  ctx.mood('studio', 1);
  ctx.music('curious', 2);
  await ctx.narrate('One jump does not prove much. What counts is how often she lands, including in conditions she never practised in.');
  const p = ctx.panel({ title: 'Try to break it', desc: 'Change the world, then make her jump again. Every try is counted.' });
  const world = { gravity: 9.81, mass: 1, friction: 1 };
  p.buttons(
    [
      { label: 'Earth', on: true, onClick: () => (world.gravity = 9.81) },
      { label: 'Mars', onClick: () => (world.gravity = 3.71) },
      { label: 'Moon', onClick: () => (world.gravity = 1.62) },
    ],
    { toggle: true },
  );
  p.slider({ label: 'Mass of every part', min: 0.8, max: 1.2, step: 0.01, value: 1, format: (v) => `${(v * 100).toFixed(0)}%`, onInput: (v) => (world.mass = v) });
  p.slider({ label: 'Floor grip', min: 0.3, max: 1.5, step: 0.05, value: 1, format: (v) => `${(v * 100).toFixed(0)}%`, onInput: (v) => (world.friction = v) });
  p.readout([
    { label: 'Jumps tried', get: () => String(results.length) },
    { label: 'Landed', get: () => `${results.filter((r) => r.landed).length} of ${results.length}`, cls: () => 'good' },
  ]);
  tools.configure({ push: true, overlays: true, camera: true });
  while (true) {
    const i = await ctx.buttons([{ label: 'Jump, Tara!' }, { label: "I'm done testing", secondary: true }], 'Tip: pick ✋ Push in the toolbar and shove her while she is in the air.');
    if (i === 1) break;
    sim.setGravity(world.gravity);
    sim.setMassScale(world.mass);
    sim.setFrictionScale(world.friction);
    const r = await attempt({ label: `g ${world.gravity}, mass ${world.mass.toFixed(2)}, grip ${world.friction.toFixed(2)}` });
    ctx.sfx(r.landed ? 'chime' : 'thud');
    ctx.note(`Jump ${results.length} (${r.label}): ${r.landed ? '**landed**' : '**fell**'}, rise ${(r.rise * 100).toFixed(0)} cm`);
  }
  sim.restoreWorld();
  sim.kp.set(meta.kp);
  sim.kd.set(meta.kd);
  sim.applyGains();
  const landed = results.filter((r) => r.landed).length;
  ctx.concept('Testing', `Counting how many tries succeed, including in conditions the robot never practised in. Here: **${landed} of ${results.length}** jumps landed.`);

  // --- the ending -----------------------------------------------------------------------------------
  handle.detach();
  ctx.music(first.landed ? 'resolve' : 'night', 3);
  await ctx.fade(1, 2);
  if (first.landed) {
    await ctx.story({
      place: 'Day 28 · 6:05 pm',
      lines: [
        'Then he carried the laptop to the real Tara, and did it again.',
        'The workshop went silent. Twenty-three people held their breath, and one of them was wearing a cape.',
        'She crouched. She pushed. For a moment, she was not touching anything at all.',
        'Mishti did not scream. She just put her hand on Arjun\'s arm, the way Baba does.',
        'Baba was looking at his son, not the robot.',
      ],
    });
  } else {
    await ctx.story({
      place: 'Day 28 · 6:05 pm',
      lines: [
        'He closed the laptop. He did not risk the real Tara.',
        'Mishti asked if they could try tomorrow. He said yes, and this time he knew exactly what a yes would cost.',
        'Baba put a hand on his shoulder. "The ankle is fixed," he said. "Fix the brain."',
      ],
    });
  }
}

// Replays recorded states at a slower speed with an orbiting camera.
async function replay(ctx, frames, speed) {
  const { sim, stage } = ctx;
  if (!frames.length) return;
  const keep = sim.snapshot();
  sim.paused = true;
  stage.drift = 0.35;
  let t = 0;
  await new Promise((resolve) => {
    const off = ctx.onFrame((dt) => {
      t += dt * speed * 60; // frames were recorded at the display rate
      const i = Math.min(frames.length - 1, Math.floor(t));
      sim.d.qpos.set(frames[i]);
      sim.mj.mj_forward(sim.m, sim.d);
      if (i >= frames.length - 1) {
        off();
        resolve();
      }
    });
  });
  stage.drift = 0;
  sim.restore(keep);
  sim.paused = false;
}
