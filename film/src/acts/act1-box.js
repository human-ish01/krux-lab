// Act I: The Box. Links, joints, motors, degrees of freedom, torque.

export default {
  id: 'box',
  numeral: 'I',
  title: 'The Box',
  logline: 'Twenty-nine ways to move. Arjun counts them wrong.',
  minutes: 10,
  async run(ctx) {
    const { sim, stage, robot, inspector, tools } = ctx;
    const m = sim.m;
    const deg = (r) => Math.round((r * 180) / Math.PI);
    ctx.setup({ key: 'stand', harness: true, motors: false });
    ctx.fade(1, 0);
    ctx.mood('studio', 0);
    ctx.music('warm', 3);
    stage.camera.position.set(3, 1.3, 2);

    await ctx.story({
      place: 'Day 1 · The workshop · 6:10 am',
      lines: [
        "Arjun didn't sleep. At six in the morning he was back in the workshop with the manual and a notebook.",
        'Mishti was already there in her school uniform, sitting on an upside-down paint bucket, watching Tara hang from the frame Baba had welded the night before.',
      ],
    });
    ctx.fade(0, 1.5);
    await ctx.title('Chapter I', 'The Box', '29 ways to move', 3400);
    await ctx.shot({ target: () => [0, 0, 0.85], dist: 3.0, az: 30, el: 10, dur: 3 });

    await ctx.narrate('A robot like Tara is built from solid pieces called **links**: a thigh, a shin, a forearm.');
    await ctx.narrate('Where two links meet there is a **joint**, a hinge that lets one piece turn against the other.');
    await ctx.narrate('And at almost every joint there is a **motor**, so the robot can turn that hinge by itself.');

    // --- prediction ---------------------------------------------------------------------
    await ctx.say('arjun', 'Two legs, two arms. Hip, knee, ankle. Shoulder, elbow, wrist… Twelve motors. Maybe fourteen.');
    const guess = await ctx.guess('How many motors does Tara have?', ['12', '23', '29', '43'], { id: 'motors' });
    const guessN = [12, 23, 29, 43][guess];

    // --- explore ---------------------------------------------------------------------------
    ctx.setup({ key: 'stand', harness: true, motors: true });
    tools.configure({ camera: true });
    await ctx.narrate("Let's find out the way he did. One part at a time.");
    ctx.narrate('Click any part of Tara to look at it.', { wait: false, hint: 'Click any part of Tara' });
    let selected = null;
    const off = tools.on((type, body) => {
      if (type === 'select') selected = body;
    });
    await ctx.until(() => selected != null);
    await ctx.wait(0.8);
    await ctx.narrate(
      'Every part has a mass, taken straight from her model file. If a motor moves it, you can also see its angle, its limits, and how hard the motor is pushing right now.',
    );

    ctx.narrate('Now find her **knee**. Either one.', { wait: false, hint: 'Click a knee' });
    await ctx.until(() => selected != null && /knee/.test(sim.bodyNames[selected]));
    ctx.sfx('chime', 0.5);
    const knee = sim.actuatorId('left_knee_joint');
    const [klo, khi] = sim.jointRange[knee];
    const klim = sim.forceLimit(knee);
    await ctx.narrate(
      `Her knee bends from ${deg(klo)}° to ${deg(khi)}°. Like yours, it hardly bends backwards at all. (Inside the simulator, angles are kept in [[radians]].)`,
    );
    await ctx.narrate(`Its motor can turn the knee with at most **${klim.toFixed(0)} newton-metres** of [[torque]]. That number will matter a lot later.`);
    ctx.note(`Knee: ${deg(klo)}° to ${deg(khi)}°, strongest turn **${klim.toFixed(0)} N·m**`);
    await ctx.narrate('If "torque" and "newton-metres" are new words, here is what they mean, with her knee as the example.');
    await ctx.lesson('torque');

    // heaviest part
    let heaviest = 1;
    for (let b = 1; b < m.nbody; b++) if (m.body_mass[b] > m.body_mass[heaviest]) heaviest = b;
    ctx.narrate('One more. Find the **heaviest** part of her body.', { wait: false, hint: 'Click the heaviest part' });
    selected = null;
    const t0 = performance.now();
    await ctx.until(() => selected === heaviest || performance.now() - t0 > 45000);
    if (selected !== heaviest) {
      inspector.open(heaviest);
      await ctx.narrate("It's this one.");
    } else {
      ctx.sfx('chime', 0.5);
    }
    const total = sim.totalMass();
    const hm = m.body_mass[heaviest];
    await ctx.narrate(
      `The torso: **${hm.toFixed(2)} kg** of her ${total.toFixed(2)} kg. About ${((100 * hm) / total).toFixed(0)}% of all her [[weight|mass]], sitting high up on two thin legs.`,
    );
    ctx.note(`Torso **${hm.toFixed(2)} kg** of **${total.toFixed(2)} kg** in total`);
    await ctx.say('arjun', "Remember that. Whatever she does, she'll be carrying that.");
    off();
    inspector.close();

    // --- the count ------------------------------------------------------------------------------
    ctx.music('curious', 2);
    await ctx.narrate('Now count the motors with me.');
    await ctx.shot({ target: () => [0, 0, 0.75], dist: 2.6, az: 10, el: 6, dur: 2 });
    for (let a = 0; a < m.nu; a++) {
      const body = sim.bodyActuator.indexOf(a);
      robot.highlight(body, 0x0d9488, 0.6);
      ctx.sfx('tick', 0.7);
      ctx.narrate(`**${a + 1}**  ·  ${sim.actuatorNames[a].replace(/_joint$/, '').replace(/_/g, ' ')}`, { wait: false, hint: 'Counting', record: false });
      await ctx.wait(a < 6 ? 0.5 : 0.24);
    }
    ctx.sfx('reveal');
    await ctx.wait(0.6);
    const right = guessN === m.nu;
    await ctx.narrate(
      `**${m.nu} motors.** ${right ? "You got it. Arjun didn't." : `You said ${guessN}. Arjun said twelve.`}`,
    );
    await ctx.narrate('Three in each hip, one in each knee, two in each ankle, three in the waist, three in each shoulder, one in each elbow and three in each wrist.');
    ctx.note(`Motors: **${m.nu}**. Your guess: ${guessN}`);
    robot.clearHighlights();

    await ctx.narrate(
      `There is one part no motor holds: the pelvis. It floats. It can slide three ways and turn three ways. So the simulator keeps track of **${m.nv}** different ways Tara can move: ${m.nu} joints plus 6 for her floating body.`,
    );
    ctx.concept('Degrees of freedom', `The number of separate ways something can move. Tara has ${m.nv}, and something has to control all of them at once.`);
    ctx.note(`Degrees of freedom: **${m.nv}** (${m.nu} joints + 6 for the floating pelvis)`);

    // --- the wave ------------------------------------------------------------------------------------
    ctx.music('warm', 3);
    await ctx.story({
      place: 'Day 1 · 7:30 am',
      lines: ['Mishti had ten minutes before school. Arjun wanted to show her one thing first.'],
    });
    ctx.follow(null);
    await ctx.shot({ target: () => [0, -0.2, 1.0], dist: 3.1, az: 20, el: 8, dur: 2.5 });
    const rRoll = sim.actuatorId('right_shoulder_roll_joint');
    const rPitch = sim.actuatorId('right_shoulder_pitch_joint');
    const rElbow = sim.actuatorId('right_elbow_joint');
    const rYaw = sim.actuatorId('right_shoulder_yaw_joint');
    const start = { roll: sim.d.ctrl[rRoll], pitch: sim.d.ctrl[rPitch] };
    const p = ctx.panel({
      title: 'Right arm motors',
      desc: 'Each slider sets the angle one motor **tries to reach**. The motor does the rest, under real physics.',
    });
    const mk = (label, a) =>
      p.slider({
        label,
        min: sim.jointRange[a][0],
        max: sim.jointRange[a][1],
        value: sim.d.ctrl[a],
        format: (v) => `${deg(v)}°`,
        onInput: (v) => (sim.d.ctrl[a] = v),
      });
    mk('Shoulder: out to the side', rRoll);
    mk('Shoulder: forward and back', rPitch);
    mk('Shoulder: twist', rYaw);
    mk('Elbow', rElbow);
    ctx.narrate('Make Tara wave. Lift her right arm out to the side, then move the elbow back and forth.', { wait: false, hint: 'Use the sliders on the right' });
    let swings = 0;
    let lastDir = 0;
    let lastVal = sim.d.ctrl[rElbow];
    await ctx.until(() => {
      const raised = Math.abs(sim.d.ctrl[rRoll] - start.roll) > 0.7 || Math.abs(sim.d.ctrl[rPitch] - start.pitch) > 1.0;
      const v = sim.d.ctrl[rElbow];
      const dv = v - lastVal;
      if (Math.abs(dv) > 0.15) {
        const dir = Math.sign(dv);
        if (dir !== lastDir) swings++;
        lastDir = dir;
        lastVal = v;
      }
      return raised && swings >= 3;
    });
    ctx.sfx('chime');
    await ctx.say('mishti', 'She waved at me! Arjun, she waved!');
    await ctx.wait(0.5);
    p.close();
    ctx.concept('Motor', "The part that turns a joint. Each of Tara's motors is told an angle and pushes to get there, but never harder than its limit.", 'torque');
    await ctx.narrate('She ran to school and told everyone her robot could wave.');
    ctx.music('night', 3);
    await ctx.shot({ target: () => [0, 0, 1.6], dist: 3.4, az: 60, el: 25, dur: 4 });
    await ctx.narrate('Arjun stayed behind, looking at the cable that was holding Tara up.');
    await ctx.say('arjun', 'Waving is easy when something else is carrying your weight.');
    await ctx.narrate('Tomorrow, the cable comes off.');
    await ctx.fade(1, 2);
  },
};
