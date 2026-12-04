// Act II: First Breath. The cable comes off. Motors: stiffness, damping, torque limits.
// Every outcome below is measured live; thresholds were found headlessly first
// (tools/a23-probe*.mjs) and the narration branches on what actually happens.

import { highlight } from '../ui/ui.js';
import { crouchTargets, rampTo, enterTorqueMode, watch } from './lib/a23-motion.js';

const DEG = 180 / Math.PI;
const CROUCH = 0.8; // knee bend (rad) used for every experiment

export default {
  id: 'breath',
  numeral: 'II',
  title: 'First Breath',
  logline: 'Motors on. Too soft, too stiff, just right.',
  minutes: 10,
  async run(ctx) {
    const { sim, stage, tools } = ctx;
    const KNEE = sim.actuatorId('left_knee_joint');
    const kneeLimit = sim.forceLimit(KNEE);

    // --- Day 2: the cable comes off -------------------------------------------------------
    ctx.setup({ key: 'stand', harness: true, motors: false });
    ctx.fade(1, 0);
    ctx.mood('studio', 0);
    ctx.music('warm', 3);
    stage.camera.position.set(3.2, 1.2, 1.6);

    await ctx.story({
      place: 'Day 2 · The workshop · 5:45 pm',
      lines: [
        'Baba shut the shop an hour early. He did not say why.',
        'He stood at the back in his welding apron, arms folded, while Arjun climbed the frame to unhook the cable.',
        'Mishti sat on her paint bucket with both hands over her mouth.',
      ],
    });
    ctx.fade(0, 1.5);
    await ctx.title('Chapter II', 'First Breath', 'Too soft, too stiff, just right', 3500);
    ctx.follow(null);
    await ctx.shot({ target: () => [0, 0, 0.75], dist: 3.3, az: 35, el: 8, dur: 3 });

    await ctx.narrate('Tara still hangs from the frame. Her motors are off, so every joint is as loose as a sleeping arm.');
    await ctx.say('arjun', 'Cable first. Motors after. I want to see what she does on her own.');
    await ctx.say('baba', 'On her own she does nothing. That is what *off* means.');

    const p1 = await ctx.guess('The cable comes off. The motors are off. What happens?', [
      'She stays standing',
      'She sags slowly, over a few seconds',
      'She drops in under a second',
    ], { id: 'breath-cable' });

    ctx.music('tension', 1.5);
    ctx.sfx('click');
    await ctx.wait(0.6);
    sim.harness.on = false;
    // Timed by the pelvis: hanging limp, her torso is already slumped, so
    // tilt alone would call it a fall before anything has moved.
    const tDrop0 = sim.time;
    let dropT = null;
    await ctx.until(() => {
      if (sim.pelvisHeight() < 0.42) dropT = sim.time - tDrop0;
      return dropT !== null || sim.time - tDrop0 > 4;
    });
    if (dropT !== null) {
      ctx.sfx('thud');
      stage.impact(0.05);
    }
    await ctx.simFor(1.2);
    ctx.music('sorrow', 2);
    const right1 = dropT === null ? 0 : dropT < 1 ? 2 : 1;
    if (dropT !== null) {
      ctx.note(`Motors off, cable released: hips below 42 cm after **${dropT.toFixed(2)} s**`);
      await ctx.narrate(
        `**${dropT.toFixed(2)} seconds.** ${p1 === right1 ? 'Just as you guessed.' : 'Quicker than you guessed.'} She didn't sag. She dropped. Nothing in her joints was holding against her [[weight]].`,
      );
    } else {
      await ctx.narrate('She is still up. Something is holding her, so the motors may not be fully off. We will carry on.');
    }
    await ctx.shot({ target: () => sim.com(), dist: 2.6, az: 70, el: 25, dur: 3 });
    await ctx.say('mishti', 'Is she hurt?');
    await ctx.say('arjun', "She can't be hurt. She isn't anything yet.");
    await ctx.narrate('He didn\'t believe that. He felt every joint with his fingers before they lifted her back onto the hook.');

    // --- motors on -------------------------------------------------------------------------
    ctx.setup({ key: 'stand', harness: true, motors: false });
    ctx.mood('night', 1);
    await ctx.shot({ target: () => [0, 0, 0.8], dist: 3.0, az: 20, el: 6, dur: 2.5 });
    await ctx.narrate('Second try. This time all 29 motors get power before the cable comes off.');
    await ctx.button('Power on the motors');
    sim.setMotors(true);
    ctx.sfx('power');
    ctx.mood('studio', 1.2);
    await ctx.wait(1.6);
    await ctx.button('Release the cable');
    sim.harness.on = false;
    const w2 = watch(sim, KNEE);
    ctx.music('wonder', 2);
    await ctx.simFor(3);
    w2.stop();
    if (w2.fellAt === null) {
      ctx.note(`Motors on (stiffness ${sim.kp[KNEE].toFixed(0)}), cable off: **standing** after 3 s`);
      await ctx.wait(0.5);
      stage.drift = 0.05;
      await ctx.narrate('She stands.');
      await ctx.wait(1.5);
      await ctx.narrate('Baba unfolded his arms.');
      await ctx.say('baba', '…She is standing.');
      await ctx.narrate('He said it quietly, the way he talks about a good weld. Arjun had never heard him use that voice for something he hadn\'t made himself.');
      stage.drift = 0;
    } else {
      await ctx.narrate(`She fell after ${w2.fellAt.toFixed(2)} s. That shouldn't happen with the motors on. Try Restart at the top of the screen.`);
    }

    // --- how does a motor aim? --------------------------------------------------------------
    ctx.music('curious', 2);
    await ctx.narrate('Each motor has been told an angle to hold. We call it the *target*. How does a motor get there?');
    await ctx.narrate('It looks at how far the joint is from its target, and turns it back. The further off, the harder it turns. That turning push is called [[torque]].');

    const law = ctx.panel({ title: 'Left knee motor, live', desc: 'This rule runs 500 times a second, for all 29 motors. The numbers are the real ones from the simulation, right now.' });
    const lawCode = law.code('');
    let lawTick = 0;
    const drawLaw = () => {
      const target = sim.d.ctrl[KNEE];
      const angle = sim.jointAngle(KNEE);
      const speed = sim.jointVel(KNEE);
      const kp = sim.motorsOn ? sim.kp[KNEE] : 0;
      const kd = sim.motorsOn ? sim.kd[KNEE] : 0;
      const tq = sim.torque(KNEE);
      const lim = sim.forceLimit(KNEE);
      lawCode.innerHTML = highlight(
        `// target ${target.toFixed(3)} rad   angle ${angle.toFixed(3)} rad\n` +
          `// speed  ${speed.toFixed(3)} rad/s\n` +
          `torque = kp * (target - angle) - kd * speed\n` +
          `       = ${kp.toFixed(0)} * (${(target - angle).toFixed(4)}) - ${kd.toFixed(1)} * (${speed.toFixed(3)})\n` +
          `       = ${tq.toFixed(1)}   // N·m, never more than ±${lim.toFixed(0)}`,
      );
    };
    const offLaw = ctx.onFrame(() => {
      if (++lawTick % 6 === 0) drawLaw();
    });
    drawLaw();
    await ctx.narrate('`kp` is the motor\'s [[stiffness]]: how hard it turns back for each [[radians|radian]] it is off. The model file gives every motor 500.');
    await ctx.narrate(
      `Look at the torque. Standing straight, her knee needs almost nothing: **${Math.abs(sim.torque(KNEE)).toFixed(1)} N·m** right now. Her leg bones are stacked like a pillar, so her weight goes straight down through them.`,
    );
    ctx.note(`Knee torque standing straight: **${Math.abs(sim.torque(KNEE)).toFixed(1)} N·m** (limit ${kneeLimit.toFixed(0)})`);
    await ctx.say('arjun', 'Then bend her knees. Make the motors work.');

    // --- the crouch --------------------------------------------------------------------------
    await ctx.shot({ target: () => sim.com(), dist: 2.7, az: 75, el: 6, dur: 2.5 });
    const crouch = crouchTargets(sim, CROUCH);
    await rampTo(ctx, crouch, 1.2);
    await ctx.simFor(1.5);
    const needTq = Math.abs(sim.torque(KNEE));
    const sag = (crouch[KNEE] - sim.jointAngle(KNEE)) * DEG;
    ctx.note(`Knee bent ${(CROUCH * DEG).toFixed(0)}°: knee torque **${needTq.toFixed(1)} N·m**, sitting **${Math.abs(sag).toFixed(1)}°** off target`);
    await ctx.narrate(`Now the knee is bent ${(CROUCH * DEG).toFixed(0)}°, and it has to work: **${needTq.toFixed(1)} N·m** just to hold still.`);
    await ctx.narrate(
      `Look closely. The knee sits **${Math.abs(sag).toFixed(1)}°** short of its target. That's expected. This kind of motor only pushes when the joint is off target, so a small miss is what holds her up.`,
    );

    // --- experiment 1: too soft ------------------------------------------------------------------
    const reCrouch = async () => {
      sim.restoreWorld();
      sim.reset('stand');
      sim.setTargets(sim.keyCtrl('stand'));
      await rampTo(ctx, crouch, 1.0);
      await ctx.simFor(1.2);
    };
    const runExp = async (apply, secs = 5) => {
      apply();
      const w = watch(sim, KNEE);
      await ctx.until(() => w.fellAt !== null || w.elapsed() > secs || sim.blewUp);
      if (w.fellAt !== null) {
        ctx.sfx('thud');
        stage.impact(0.04);
        await ctx.simFor(1.0);
      }
      w.stop();
      return w;
    };

    ctx.music('tension', 2);
    await ctx.narrate('Arjun wanted to know how stiff she really had to be. Softer motors are gentler on people nearby, and on the robot when something goes wrong.');
    const p2 = await ctx.guess('Every motor\'s stiffness is cut in half, from 500 to 250, in this crouch. What happens?', [
      'Nothing you can see',
      'She sinks a little lower and holds',
      'She sinks and falls',
    ], { id: 'breath-soft' });
    const e1 = await runExp(() => sim.setGains({ kp: (a) => sim.defaultKp[a] * 0.5 }));
    const right2 = e1.fellAt !== null ? 2 : 1;
    if (e1.fellAt !== null) {
      ctx.note(`Stiffness ×0.5 in the crouch: **fell after ${e1.fellAt.toFixed(2)} s**`);
      await ctx.narrate(
        `She fell after **${e1.fellAt.toFixed(2)} s**. ${p2 === right2 ? 'You saw it coming.' : 'Half as stiff put her on the floor.'} Softer motors let every joint sink further. Sinking moved her weight, and the motors were too gentle to push it back.`,
      );
    } else {
      ctx.note('Stiffness ×0.5 in the crouch: **held**');
      await ctx.narrate(`She held${p2 === right2 ? ', as you guessed' : ''}, but lower than before. Every joint sits further from its target.`);
    }

    // --- experiment 2: too stiff, no damping ----------------------------------------------------------
    await reCrouch();
    await ctx.say('arjun', 'So stiffer is safer. Make it sixteen times stiffer.');
    await ctx.say('baba', 'And take the brakes off too?');
    await ctx.narrate('The other number, `kd`, is the [[damping]]. It pushes against speed, like a brake. Baba was joking. Arjun took the brakes off anyway.');
    const p3 = await ctx.guess('Stiffness ×16 (8,000), damping zero. What happens?', [
      'Rock solid',
      'She shivers, but holds',
      'She shakes herself over',
    ], { id: 'breath-stiff' });
    stage.shot({ target: () => sim.com(), dist: 2.2, az: 55, el: 4, dur: 1.5 });
    const e2 = await runExp(() => sim.setGains({ kp: (a) => sim.defaultKp[a] * 16, kd: 0 }), 4);
    const rate = e2.flips / Math.max(0.1, e2.fellAt ?? e2.elapsed());
    const right3 = e2.fellAt !== null ? 2 : e2.flips > 20 ? 1 : 0;
    ctx.note(`Stiffness ×16, damping 0: knee reversed direction **${e2.flips} times** (${rate.toFixed(0)}/s)${e2.fellAt !== null ? `, fell after **${e2.fellAt.toFixed(2)} s**` : ', held'}`);
    if (e2.fellAt !== null) {
      await ctx.narrate(
        `Her knee changed direction **${e2.flips} times** before she fell, after ${e2.fellAt.toFixed(2)} s. ${p3 === right3 ? 'You called it.' : ''} Every small miss got a huge push. She overshot, got a huge push back, and overshot again. With no brake, each swing grew.`,
      );
    } else {
      await ctx.narrate(`She held, but her knee changed direction **${e2.flips} times** in ${e2.elapsed().toFixed(1)} s. A shiver you can almost hear. Every small miss gets a huge push and overshoots.`);
    }
    await ctx.say('mishti', 'She was *shaking*.');
    await ctx.lesson('stiffness');

    // --- experiment 3: torque limit -----------------------------------------------------------------
    await reCrouch();
    // Cap only the two knees, relative to what this crouch measurably needs.
    const holdTq = Math.abs(sim.torque(KNEE));
    const knees = [KNEE, sim.actuatorId('right_knee_joint')];
    const capKnees = (nm) => {
      for (const k of knees) {
        sim.m.actuator_forcerange[2 * k] = -nm;
        sim.m.actuator_forcerange[2 * k + 1] = nm;
      }
    };
    await ctx.narrate(
      `One more number. Every motor has a ceiling: the most torque it can ever give. Her knee's ceiling is **${kneeLimit.toFixed(0)} N·m**. Holding this crouch takes **${holdTq.toFixed(1)}**, about ${((100 * holdTq) / kneeLimit).toFixed(0)}% of it.`,
    );
    await ctx.narrate(`Arjun lowered the knees' ceiling to just above that: **${(holdTq * 1.05).toFixed(1)} N·m**.`);
    const e3a = await runExp(() => capKnees(holdTq * 1.05), 3);
    ctx.note(`Knees capped at ${(holdTq * 1.05).toFixed(1)} N·m (105% of need): ${e3a.fellAt === null ? '**held**' : `fell after ${e3a.fellAt.toFixed(2)} s`}`);
    await ctx.narrate(e3a.fellAt === null ? 'She held. Just enough is enough.' : `She fell after ${e3a.fellAt.toFixed(2)} s even so.`);
    await reCrouch();
    const holdTq2 = Math.abs(sim.torque(KNEE));
    const cap = holdTq2 * 0.95;
    const p4 = await ctx.guess(
      `Now the ceiling drops to **${cap.toFixed(1)} N·m**, 5% less than the ${holdTq2.toFixed(1)} her knees need. What happens?`,
      ['She sinks a little, then holds', 'She sinks slowly over several seconds', 'She collapses'],
      { id: 'breath-limit' },
    );
    const e3 = await runExp(() => capKnees(cap), 4);
    const right4 = e3.fellAt === null ? 0 : e3.fellAt < 2 ? 2 : 1;
    if (e3.fellAt !== null) {
      ctx.note(`Knees capped at ${cap.toFixed(1)} N·m (95% of the ${holdTq2.toFixed(1)} needed): **collapsed after ${e3.fellAt.toFixed(2)} s**`);
      await ctx.narrate(
        `She collapsed in **${e3.fellAt.toFixed(2)} s**. ${p4 === right4 ? 'Right.' : ''} Once a motor hits its ceiling it can't push any harder. The knee bends a bit more, and a more bent knee needs even more torque, which it doesn't have. So it keeps going.`,
      );
    } else {
      ctx.note(`Knees capped at ${cap.toFixed(1)} N·m: **held**`);
      await ctx.narrate('She held, just. Look at the knee in the motor panel. It is pressed right up against its ceiling.');
    }
    await ctx.say('baba', 'Steel is the same. A beam carries its load. One kilo past it, it doesn\'t bend a little. It goes.');

    ctx.concept(
      'The motor rule',
      'Turn back towards the target in proportion to how far off you are (stiffness), push against your own speed (damping), and never go past the ceiling. Too soft sags. Too stiff with no brake shakes.',
      'pd',
    );
    await ctx.wait(2);
    ctx.concept('Torque ceiling', 'The most turning push a motor can ever give. Past it, a joint can\'t hold its place however hard it is asked.', 'torque');

    // --- sandbox --------------------------------------------------------------------------------------
    ctx.music('night', 3);
    await reCrouch();
    await ctx.narrate('Your turn. These are her real motor settings. Find the edges yourself.');
    tools.configure({ play: true, reset: false, camera: true, overlays: true, push: true });

    let kpS = 1;
    let kdS = 1;
    let fS = 1;
    let depth = CROUCH;
    const lab = { on: false, fn: null, targets: crouchTargets(sim, depth), last: 0, remove: null };
    const applyAll = () => {
      sim.setGains({ kp: (a) => sim.defaultKp[a] * kpS, kd: (a) => sim.defaultKd[a] * kdS });
      sim.setForceScale(fS);
    };
    const box = ctx.panel({ title: 'Her motors', desc: 'Stiffness and damping multiply every motor\'s value from the model file. The ceiling scales every motor\'s limit.' });
    box.slider({
      label: '[[stiffness|Stiffness]] (kp)',
      min: -1.3,
      max: 1.5,
      step: 0.01,
      value: 0,
      format: (v) => `×${Math.pow(10, v).toFixed(2)}  (knee ${(sim.defaultKp[KNEE] * Math.pow(10, v)).toFixed(0)})`,
      onInput: (v) => {
        kpS = Math.pow(10, v);
        if (!lab.on) applyAll();
      },
    });
    box.slider({
      label: '[[damping|Damping]] (kd)',
      min: 0,
      max: 6,
      step: 0.05,
      value: 1,
      format: (v) => `×${v.toFixed(2)}  (knee ${(sim.defaultKd[KNEE] * v).toFixed(1)})`,
      onInput: (v) => {
        kdS = v;
        if (!lab.on) applyAll();
      },
    });
    box.slider({
      label: 'Torque ceiling',
      min: 0.05,
      max: 1,
      step: 0.01,
      value: 1,
      format: (v) => `${(v * 100).toFixed(0)}%  (knee ${(kneeLimit * v).toFixed(0)} N·m)`,
      onInput: (v) => {
        fS = v;
        sim.setForceScale(v);
      },
    });
    box.slider({
      label: 'Knee bend',
      min: 0,
      max: 1.6,
      step: 0.01,
      value: depth,
      format: (v) => `${(v * DEG).toFixed(0)}°`,
      onInput: (v) => {
        depth = v;
        const t = crouchTargets(sim, v);
        if (lab.on) lab.targets = t;
        else sim.setTargets(t);
      },
    });
    let falls = 0;
    let wasFallen = false;
    box.readout([
      { label: 'Knee torque', get: () => `${Math.abs(lab.on ? lab.last : sim.torque(KNEE)).toFixed(1)} / ${sim.forceLimit(KNEE).toFixed(0)} N·m`, cls: () => (Math.abs(sim.torque(KNEE)) > 0.97 * sim.forceLimit(KNEE) ? 'bad' : '') },
      { label: 'Knee off target', get: () => `${(((lab.on ? lab.targets[KNEE] : sim.d.ctrl[KNEE]) - sim.jointAngle(KNEE)) * DEG).toFixed(1)}°` },
      { label: 'Status', get: () => (sim.fallen() ? 'fallen' : 'standing'), cls: () => (sim.fallen() ? 'bad' : 'good') },
      { label: 'Falls so far', get: () => String(falls) },
    ]);
    const plot = box.plot({
      series: [
        { label: 'knee angle', color: '#18181b' },
        { label: 'target', color: '#0d9488' },
      ],
      min: -0.1,
      max: 1.8,
      window: 300,
    });
    ctx.onFrame(() => {
      plot.push([sim.jointAngle(KNEE), lab.on ? lab.targets[KNEE] : sim.d.ctrl[KNEE]]);
      const f = sim.fallen();
      if (f && !wasFallen) {
        falls++;
        ctx.sfx('thud', 0.6);
      }
      wasFallen = f;
    });
    box.buttons([
      {
        label: '↺ Stand her up',
        onClick: async () => {
          sim.reset('stand');
          if (lab.on) {
            lab.targets = crouchTargets(sim, depth);
          } else {
            sim.setTargets(crouchTargets(sim, depth));
          }
        },
      },
      {
        label: 'Back to the model\'s values',
        onClick: () => {
          kpS = kdS = fS = 1;
          box.el.querySelectorAll('input[type=range]').forEach((inp, i) => {
            if (i < 3) {
              inp.value = [0, 1, 1][i];
              inp.dispatchEvent(new Event('input'));
            }
          });
        },
      },
    ]);

    // --- the motor lab: write your own law -------------------------------------------------------------
    const labPanel = ctx.panel({
      title: 'Motor lab: write the rule yourself',
      desc: 'Replace the built-in motor with your own function. It runs 500 times a second for each of the 29 motors and returns a torque in N·m (cut to the ceiling).',
    });
    const status = labPanel.text('Using the built-in motor.');
    const DEFAULT_LAW = `function motor(angle, speed, target, kp, kd) {
  // angle, target in rad; speed in rad/s
  // kp, kd: this motor's stiffness and damping from the model
  return kp * (target - angle) - kd * speed;
}`;
    const stopLab = () => {
      lab.remove?.();
      lab.remove = null;
      if (lab.on) {
        lab.on = false;
        sim.restoreWorld();
        applyAll();
        sim.setTargets(lab.targets);
      }
      status.innerHTML = 'Using the built-in motor.';
    };
    const ed = labPanel.editor({
      value: DEFAULT_LAW,
      runLabel: 'Run my motor rule',
      onRun: (src, errEl) => {
        errEl.textContent = '';
        let fn;
        try {
          fn = new Function(`"use strict"; return (${src});`)();
          if (typeof fn !== 'function') throw new Error('The code must be a single function.');
          const probe = fn(0.5, 0.1, 0.6, 500, 10);
          if (!Number.isFinite(probe)) throw new Error(`Your function returned ${probe} for a test input; it must return a number.`);
        } catch (e) {
          errEl.textContent = String(e.message || e);
          return;
        }
        if (!lab.on) lab.targets = Float64Array.from(sim.d.ctrl);
        lab.remove?.();
        lab.on = true;
        lab.fn = fn;
        enterTorqueMode(sim);
        const kps = Float64Array.from({ length: sim.m.nu }, (_, a) => sim.defaultKp[a] * kpS);
        const kds = Float64Array.from({ length: sim.m.nu }, (_, a) => sim.defaultKd[a] * kdS);
        lab.remove = ctx.controller((s, d) => {
          if (!lab.on) return;
          try {
            for (let a = 0; a < s.m.nu; a++) {
              let tq = lab.fn(s.jointAngle(a, d), s.jointVel(a, d), lab.targets[a], kps[a], kds[a]);
              if (!Number.isFinite(tq)) throw new Error(`returned ${tq} for ${s.actuatorNames[a]}`);
              const lim = s.forceLimit(a);
              tq = Math.max(-lim, Math.min(lim, tq));
              d.ctrl[a] = tq;
              if (a === KNEE) lab.last = tq;
            }
          } catch (e) {
            errEl.textContent = 'Stopped: ' + String(e.message || e) + '. Switched back to the built-in motor.';
            queueMicrotask(stopLab);
            lab.on = false;
          }
        });
        status.innerHTML = '<b style="color:var(--accent-ink)">Your motor rule is driving all 29 motors.</b>';
      },
    });
    labPanel.buttons([{ label: 'Back to the built-in motor', onClick: stopLab }]);
    void ed;

    await ctx.narrate(
      'Try making her as soft as she can be and still stand. Shake her with high stiffness and no damping. Lower the ceiling until the knee gives. Or rewrite the motor rule: drop the damping part, or square the error.',
      { wait: false, hint: 'Play with her motors' },
    );
    await ctx.wait(2);
    await ctx.button('Continue the story', { prompt: 'Take as long as you like. Everything here is live.' });
    stopLab();
    offLaw();

    // --- outro --------------------------------------------------------------------------------------
    ctx.music('warm', 3);
    ctx.mood('night', 2);
    sim.restoreWorld();
    sim.reset('stand');
    tools.configure({});
    await ctx.shot({ target: () => [0, 0, 0.9], dist: 3.6, az: 140, el: 12, dur: 4 });
    await ctx.narrate('That night she stood in the middle of the workshop with the lights off, motors humming, perfectly still.');
    await ctx.narrate('Before bed, Arjun wrote one line in his notebook:');
    await ctx.say('arjun', '*Standing still is solved.*');
    await ctx.narrate('He was wrong about that too.');
    await ctx.fade(1, 2);
  },
};
