// Act VI: A Brain. Senses, observations, a network, and the control loop.

import { MLP } from './lib/a67-mlp.js';
import { brainController } from './lib/a67-brain.js';
import { ObsStrip, NetView } from './lib/a67-viz.js';
import { buildObservation, OBS_SIZE } from '../policy/observation.js';

const SIZES = [96, 64, 64, 29];
const RED = 0xdc2626;

export default {
  id: 'brain',
  numeral: 'VI',
  title: 'A Brain',
  logline: 'Senses, a network, and six flailing twins.',
  minutes: 12,
  async run(ctx) {
    const { sim, stage, robot, tools } = ctx;
    ctx.setup({ key: 'stand', harness: false, motors: true });
    ctx.fade(1, 0);
    ctx.mood('night', 0);
    ctx.music('night', 3);
    stage.camera.position.set(3.2, 1.3, 1.6);

    await ctx.story({
      place: 'Day 9 · The workshop · 2:10 am',
      lines: [
        'The new ankle motor was still on a ship somewhere. Nineteen days to the birthday.',
        'Arjun had stopped writing jump plans. On a clean page he wrote one line and underlined it twice:',
        '*A statue cannot catch itself.*',
        'Something inside Tara had to notice she was falling and do something about it. Again and again, many times a second.',
      ],
    });
    ctx.fade(0, 1.5);
    await ctx.title('Chapter VI', 'A Brain', 'What does she need to feel?', 3500);
    await ctx.shot({ target: () => [0, 0, 0.9], dist: 3.2, az: 25, el: 8, dur: 3 });

    // --- what does a brain need to know? -------------------------------------------------------
    await ctx.say('arjun', 'When someone pushes me, I feel it before I think. What does she feel?');
    await ctx.predict(
      'To catch herself after a push, what does Tara need to know **first**?',
      ['Where the camera is', 'How heavy she is', 'Which way is down, and how fast she is turning', 'What time it is'],
      {
        answer: 2,
        id: 'brain-first-sense',
        explain:
          'Her [[weight]] does not change when she is pushed. Her tilt does, and so does how fast she is turning. A small sensor in her hips measures exactly those two things.',
      },
    );

    // --- the senses -------------------------------------------------------------------------
    sim.harness.on = true; // the gantry catches her while we look at her senses
    const defaultQpos = sim.keyCtrl('stand');
    const obs = new Float32Array(OBS_SIZE);
    const senses = ctx.panel({
      title: 'What Tara senses right now',
      desc: '96 numbers, read 50 times a second. **Teal** squares are positive numbers, **dark** squares negative. Pale squares are close to zero.',
    });
    const strip = new ObsStrip(150);
    senses.el.appendChild(strip.canvas);
    senses.updaters.push(() => {
      buildObservation(sim, sim.d, { defaultQpos, lastAction: null, out: obs });
      strip.draw(obs);
    });
    senses.readout([
      { label: 'Down, as she feels it (x, y, z)', get: () => sim.gravityInPelvis().map((v) => v.toFixed(2)).join(', ') },
      { label: 'Turning speed (rad/s)', get: () => sim.sensorValue('imu-pelvis-angular-velocity').map((v) => v.toFixed(2)).join(', ') },
      { label: 'Torso lean', get: () => sim.tilt().toFixed(1) + '°' },
    ]);
    await ctx.narrate(
      'Inside her hips sits an **IMU**, short for inertial measurement unit. It is a small chip that feels gravity and turning, a bit like the one in a phone that knows which way up it is.',
    );
    await ctx.narrate(
      'When she stands straight, "down" points along her own body, so the third number is close to −1. Lean her over and some of that moves into the other two numbers.',
    );
    await ctx.narrate(
      'Each motor also has an **encoder**, which reports its joint angle in [[radians]] and how fast it is turning. That is 29 angles and 29 speeds. Add the IMU and you have almost everything she knows about herself.',
    );

    tools.configure({ push: true, camera: true });
    tools.mode = 'push';
    tools.render();
    let maxTilt = 0;
    const offTilt = ctx.onFrame(() => (maxTilt = Math.max(maxTilt, sim.tilt())));
    await ctx.narrate('**Push her.** Drag any part of her body and watch the numbers change. The frame will catch her.', {
      wait: false,
      hint: 'Drag Tara to push her',
    });
    await ctx.until(() => maxTilt > 8, { timeout: 60 });
    await ctx.wait(2.5);
    offTilt();
    ctx.note(`Biggest lean you caused: **${maxTilt.toFixed(1)}°**`);
    await ctx.narrate(
      `You leaned her ${maxTilt.toFixed(1)}°, and the squares changed with you. Those 96 numbers are all a brain ever gets. It never sees Tara. It only sees the numbers.`,
    );
    ctx.concept(
      'Observation',
      'The list of numbers a robot brain gets each time it decides. Here there are 96: which way is down, how fast she is turning, every joint angle and speed, what it told the motors last time, and whether to jump.',
    );
    tools.mode = 'inspect';
    tools.configure({ camera: true });

    // --- the network --------------------------------------------------------------------------
    ctx.music('curious', 3);
    senses.close();
    const net = new MLP(SIZES, 1);
    let driving = false; // once the brain drives Tara, show its own activity
    const netPanel = ctx.panel({
      title: 'A brain: 96 → 64 → 64 → 29',
      desc: `A small [[neuron|neural network]]. Each dot adds up the dots wired into it, each multiplied by a weight, then squashes the total to between −1 and 1. This one holds **${net.paramCount.toLocaleString('en')}** numbers. All of them random for now.`,
    });
    const view = new NetView(net, 200);
    netPanel.el.appendChild(view.canvas);
    netPanel.updaters.push(() => {
      if (!driving) {
        buildObservation(sim, sim.d, { defaultQpos, lastAction: null, out: obs });
        net.forward(obs);
      }
      view.draw();
    });
    await ctx.narrate('The 96 senses go in on the left. On the right come 29 numbers, one for each motor, saying how far from her standing pose to aim.');
    await ctx.narrate(
      `In between there are ${net.paramCount.toLocaleString('en')} weights. The right set of numbers could make this jump. Random numbers will not.`,
    );

    // --- the random brain drives Tara ------------------------------------------------------------
    const pick = await ctx.guess(
      'Arjun connects this random brain to Tara and lets go of her. What happens?',
      ['She stands still, because random numbers cancel out', 'She wobbles about but stays up', 'She falls within a few seconds', 'She takes a step'],
      { id: 'random-brain' },
    );
    ctx.setup({ key: 'stand', harness: false, motors: true });
    driving = true;
    const ctrl = brainController(sim, net, { decimation: 10, actionScale: 0.25 });
    const stepsAtStart = sim.stepsTaken;
    const offCtrl = ctx.controller(ctrl);
    ctx.follow(() => sim.com());
    stage.shot({ target: () => sim.com(), dist: 3.4, az: 35, el: 10, dur: 1.5 });
    ctx.sfx('power', 0.6);
    const t0 = sim.time;
    let fellAt = null;
    await ctx.until(() => {
      if (fellAt === null && sim.fallen()) fellAt = sim.time - t0;
      return fellAt !== null || sim.time - t0 > 8;
    });
    if (fellAt !== null) ctx.sfx('thud', 0.8);
    await ctx.simFor(1.2);
    const ticks = ctrl.state.ticks;
    const steps = sim.stepsTaken - stepsAtStart;
    offCtrl();
    ctx.note(fellAt !== null ? `Random brain: fell after **${fellAt.toFixed(2)} s**` : `Random brain: still up after **8 s**`);
    if (fellAt !== null) {
      await ctx.narrate(
        `She fell after **${fellAt.toFixed(2)} seconds**.${pick === 2 ? ' Just as you guessed.' : ''} A random brain answers every wobble with a random kick, and each kick causes the next wobble.`,
      );
    } else {
      await ctx.narrate('She is still up after 8 seconds. This random brain happened to keep its kicks small. That was luck. Next, six more brains get a turn.');
    }
    await ctx.lesson('neuron');

    // --- the control loop ---------------------------------------------------------------------------
    await ctx.narrate(
      `In that run the brain decided **${ticks}** times, and the simulation took **${steps.toLocaleString('en')}** steps. That is one decision every ${(steps / Math.max(1, ticks)).toFixed(0)} steps.`,
    );
    await ctx.narrate(
      'Feel, decide, move, then feel again. That loop never stops. The brain decides 50 times a second. In between, each motor keeps working towards its last target on its own, 500 times a second, using its [[pd|motor rule]].',
    );
    ctx.concept(
      'Control loop',
      'Feel, decide, move, over and over. Here the brain decides every 20 ms (50 times a second) and the motors correct themselves every 2 ms. A brain that is too slow for its body falls over between decisions.',
      'pd',
    );
    ctx.note(`Control loop: **${ticks}** decisions / **${steps}** physics steps`);

    // --- six twins -------------------------------------------------------------------------------------
    ctx.music('tension', 2);
    await ctx.narrate('Maybe that brain was just unlucky. Arjun made five more. Six random brains, in six copies of Tara standing side by side.');
    const twinPick = await ctx.guess('Six random brains. How many twins will still be standing after 3 seconds?', ['All six', 'Four or five', 'Two or three', 'One or none'], {
      id: 'six-twins',
    });
    netPanel.close();
    ctx.setup({ key: 'stand', harness: false, motors: true });
    robot.group.visible = false;
    ctx.follow(null);
    const twins = [];
    for (let i = 0; i < 6; i++) {
      const brain = new MLP(SIZES, 101 + i);
      // no brain yet: the twins hold the standing pose while the camera moves
      const g = ctx.twin({ offset: [0, (i - 2.5) * 1.15], controller: null, label: `Twin ${i + 1}` });
      g.state.fellAt = null;
      g.state.brain = brain;
      g.state.n = i + 1;
      twins.push(g);
    }
    await ctx.shot({ target: () => [0, 0, 0.5], dist: 10, az: 10, el: 18, dur: 2 });
    ctx.sfx('power', 0.8);
    for (const g of twins) g.controller = brainController(sim, g.state.brain);
    const tw0 = twins[0].d.time;
    await ctx.until(() => {
      for (const g of twins) {
        if (g.state.fellAt === null && sim.fallen(g.d)) {
          g.state.fellAt = g.d.time - tw0;
          ctx.sfx('thud', 0.4);
          g.setLabel(`Twin ${g.state.n} · fell`);
          for (const p of g.view.parts) p.mesh.material.color.set(RED);
        }
      }
      return twins[0].d.time - tw0 >= 3;
    });
    const upAt3 = twins.filter((g) => g.state.fellAt === null).length;
    const times = twins.filter((g) => g.state.fellAt !== null).map((g) => g.state.fellAt);
    const bucket = upAt3 === 6 ? 0 : upAt3 >= 4 ? 1 : upAt3 >= 2 ? 2 : 3;
    ctx.note(`Six random brains: **${upAt3} of 6** standing at 3 s`);
    await ctx.narrate(
      `**${upAt3} of 6** still standing after 3 seconds.${times.length ? ` The others fell between ${Math.min(...times).toFixed(2)} and ${Math.max(...times).toFixed(2)} s.` : ''}${bucket === twinPick ? ' Your guess was right.' : ''}`,
    );
    await ctx.narrate(
      `Every twin has the same body in the same world. The only difference is the ${net.paramCount.toLocaleString('en')} numbers in its head. Change the numbers and you change what the robot does.`,
    );
    ctx.concept(
      'Policy',
      'Robot builders call the brain a **policy**: a rule that turns what the robot senses into what its motors should do. Teaching Tara to jump means finding the numbers inside the policy that make her jump and land.',
      'neuron',
    );
    ctx.clearTwins();
    robot.group.visible = true;

    // --- sandbox: the brain lab ----------------------------------------------------------------------------
    ctx.music('night', 3);
    ctx.setup({ key: 'stand', harness: false, motors: true });
    ctx.follow(() => sim.com());
    await ctx.shot({ target: () => sim.com(), dist: 3.6, az: 30, el: 10, dur: 1.5 });
    const lab = { seed: 7, gain: 1, scale: 0.25 };
    let labNet = new MLP(SIZES, lab.seed, lab.gain);
    let labCtrl = null;
    let offLab = () => {};
    let startT = sim.time;
    let fellLab = null;
    const install = () => {
      offLab();
      sim.reset('stand');
      labNet = new MLP(SIZES, lab.seed, lab.gain);
      labView.setNet(labNet);
      labCtrl = brainController(sim, labNet, { actionScale: lab.scale });
      offLab = ctx.controller(labCtrl);
      startT = sim.time;
      fellLab = null;
    };
    const p = ctx.panel({
      title: 'Brain lab',
      desc: 'Make your own random brains. Change how big their weights are, and how far they are allowed to move the motors.',
    });
    const labView = new NetView(labNet, 150);
    p.el.appendChild(labView.canvas);
    p.updaters.push(() => labView.draw());
    p.slider({ label: 'Size of the weights', min: 0, max: 3, step: 0.05, value: lab.gain, onInput: (v) => (lab.gain = v) });
    p.slider({ label: 'How far it may move the motors', min: 0, max: 0.6, step: 0.01, value: lab.scale, onInput: (v) => (lab.scale = v) });
    p.buttons([
      { label: 'New random brain', onClick: () => ((lab.seed += 1), install()) },
      { label: 'Same brain, again', onClick: () => install() },
    ]);
    p.readout([
      {
        label: 'Standing for',
        get: () => {
          if (fellLab === null && sim.fallen()) fellLab = sim.time - startT;
          return fellLab !== null ? `fell at ${fellLab.toFixed(2)} s` : `${(sim.time - startT).toFixed(1)} s`;
        },
        cls: () => (fellLab !== null ? 'bad' : 'good'),
      },
      { label: 'Brain', get: () => `number ${lab.seed}` },
    ]);
    install();
    tools.configure({ push: true, camera: true, play: true });
    await ctx.narrate(
      'Your turn. Try a brain that is only allowed to move the motors a tiny bit. Try huge weights. Push the ones that stay up. Which brain lasts longest, and is it really doing anything?',
      { wait: false, hint: 'Play in the brain lab' },
    );
    await ctx.wait(2);
    await ctx.button('Back to the story', { prompt: 'Stay in the lab as long as you like.' });
    offLab();

    // --- close ------------------------------------------------------------------------------------------------
    ctx.music('warm', 3);
    ctx.mood('night', 2);
    await ctx.story({
      place: 'Day 9 · 3:40 am',
      lines: [
        'Aai came down with two cups of chai and found him asleep on the notebook.',
        `She read the page under his arm. *${net.paramCount.toLocaleString('en')} numbers. Somewhere there is a set of them that jumps.*`,
        'She left the second cup beside him. She switched off the light above the robot, but not the one above her son.',
      ],
    });
    await ctx.fade(1, 2);
  },
};
