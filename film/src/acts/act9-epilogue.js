// Act IX: Your Turn. Where the field is, what to build, and an open workshop.

export default {
  id: 'epilogue',
  numeral: 'IX',
  title: 'Your Turn',
  logline: 'Where this is going, and what you can build.',
  minutes: 5,
  async run(ctx) {
    const { sim, stage, tools, robot, overlays } = ctx;
    ctx.setup({ key: 'stand' });
    ctx.fade(1, 0);
    ctx.music('wonder', 3);

    await ctx.story({
      place: 'After',
      lines: [
        'Arjun still has the notebook. On the first page it says "12 motors?" with a question mark. He never crossed it out.',
        'You have now seen everything he learned. A body is links, joints and motors. Each motor is a spring with a brake. Standing still is a fall you keep catching.',
        'A jump written out by hand only works in the world it was written for. A brain needs senses, and it learns from a score, which it will try to cheat.',
      ],
    });

    ctx.fade(0, 2);
    ctx.mood('studio', 2);
    await ctx.shot({ target: () => [0, 0, 0.8], dist: 3.8, az: -30, el: 10, dur: 4 });
    await ctx.narrate('Research labs teach humanoids to move in the same order you just saw, only much bigger.');
    const pipeline = ctx.panel({ title: 'How labs do it, and where you saw it' });
    pipeline.readout([
      { label: 'Capture: film a person moving', get: () => 'not in this film' },
      { label: 'Reconstruct: video → 3D body motion', get: () => 'not in this film' },
      { label: 'Retarget: human motion → robot joints', get: () => 'not in this film' },
      { label: 'Track: train a policy under physics', get: () => 'Acts VI–VIII' },
      { label: 'Evaluate: success over many trials', get: () => 'Act VIII' },
      { label: 'Harden: randomise mass, friction, delay', get: () => 'Acts V, VII' },
    ]);
    ctx.fact('beyondmimic', 14000);
    await ctx.narrate('In 2025, a research team taught the G1 in a simulator to copy people doing cartwheels and spin-kicks, then ran it on the real robot.');
    ctx.fact('atlas', 14000);
    await ctx.narrate('By 2026, humanoids were starting to work in factories. Getting one to move once is no longer the hard part. Getting it to work every time, in every place, is.');

    pipeline.close();
    const next = ctx.panel({
      title: 'If you want to build this yourself',
      desc: 'Everything in this film is free and runs on a normal laptop. These are the real tools behind it.',
    });
    next.text(
      '<a href="https://mujoco.readthedocs.io/" target="_blank" rel="noopener">MuJoCo documentation</a> · the physics engine.<br>' +
        '<a href="https://github.com/google-deepmind/mujoco_menagerie" target="_blank" rel="noopener">MuJoCo Menagerie</a> · standard robot models, including this G1.<br>' +
        '<a href="https://mujocolab.github.io/mjlab/main/source/installation.html" target="_blank" rel="noopener">mjlab</a> · GPU training for humanoid motion tracking (needs an NVIDIA GPU; on Windows, via WSL).<br>' +
        '<a href="https://arxiv.org/abs/2508.08241" target="_blank" rel="noopener">BeyondMimic</a> · the paper on tracking human motion with the G1.',
      true,
    );

    // --- the open workshop ------------------------------------------------------------------
    ctx.music('warm', 3);
    await ctx.narrate('The workshop is open. Every control from the film is here at once. The physics pages are in the Chapters menu if you want to read any of them again.');
    const w = ctx.panel({ title: 'World', desc: 'Change the rules: [[weight|gravity]], [[friction|grip]], mass.' });
    w.buttons(
      [
        { label: 'Earth', on: true, onClick: () => sim.setGravity(9.81) },
        { label: 'Mars', onClick: () => sim.setGravity(3.71) },
        { label: 'Moon', onClick: () => sim.setGravity(1.62) },
        { label: 'No gravity', onClick: () => sim.setGravity(0) },
      ],
      { toggle: true },
    );
    w.slider({ label: 'Floor grip', min: 0.05, max: 2, step: 0.05, value: 1, format: (v) => `${(v * 100).toFixed(0)}%`, onInput: (v) => sim.setFrictionScale(v) });
    w.slider({ label: 'Mass of every part', min: 0.5, max: 2, step: 0.05, value: 1, format: (v) => `${(v * 100).toFixed(0)}%`, onInput: (v) => sim.setMassScale(v) });
    const mo = ctx.panel({ title: 'Motors', desc: 'All 29 at once: [[stiffness]], [[damping]] and [[torque]] limits.' });
    mo.buttons([
      { label: 'Motors on', onClick: () => sim.setMotors(true) },
      { label: 'Motors off', onClick: () => sim.setMotors(false) },
    ]);
    mo.slider({ label: 'Stiffness (kp)', min: 0, max: 1000, step: 5, value: sim.kp[0], format: (v) => v.toFixed(0), onInput: (v) => sim.setGains({ kp: v }) });
    mo.slider({ label: 'Damping (× default)', min: 0, max: 4, step: 0.05, value: 1, format: (v) => `${v.toFixed(2)}×`, onInput: (v) => sim.setGains({ kd: (a) => sim.defaultKd[a] * v }) });
    mo.slider({ label: 'Torque limits', min: 0.1, max: 2, step: 0.05, value: 1, format: (v) => `${(v * 100).toFixed(0)}%`, onInput: (v) => sim.setForceScale(v) });
    const live = ctx.panel({ title: 'Live' });
    live.readout([
      { label: 'Pelvis height', get: () => `${sim.pelvisHeight().toFixed(2)} m` },
      { label: 'Lean', get: () => `${sim.tilt().toFixed(0)}°`, cls: () => (sim.tilt() > 45 ? 'bad' : '') },
      { label: 'Standing', get: () => (sim.fallen() ? 'no' : 'yes'), cls: () => (sim.fallen() ? 'bad' : 'good') },
    ]);
    tools.configure({ play: true, reset: true, push: true, overlays: true, camera: true });

    await ctx.wait(1);
    await ctx.button('Show the credits', { prompt: 'Stay as long as you like.' });
    tools.configure({});
    ctx.music('resolve', 3);
    await ctx.fade(1, 2);
    await ctx.story({
      place: 'Credits',
      lines: [
        'Physics: *MuJoCo 4.0.1*, by Google DeepMind, compiled to WebAssembly and running in your browser.',
        'Robot: the *Unitree G1* model from MuJoCo Menagerie (BSD-3-Clause), derived from Unitree Robotics\' public description.',
        'Drawing: *three.js* and *rough.js*. Brains: *onnxruntime-web*. Music and sounds: made live in your browser.',
        'Story, film and every mistake: *Krux*. The people are made up. The physics is real.',
        'Every idea starts at the crux.',
      ],
    });
  },
};
