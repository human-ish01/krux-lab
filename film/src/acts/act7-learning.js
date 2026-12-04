// Act VII: Learning by Falling. Reward, reward hacking, domain randomisation,
// and the honest bridge to reinforcement learning.

import { jumpController, PARAMS, EPISODE } from './lib/a67-jump.js';
import { EpisodeMeter, TERMS, scoreOf } from './lib/a67-score.js';
import { Trainer, evaluate, classify } from './lib/a67-train.js';
import { rng } from './lib/a67-mlp.js';

// Light palette for the 20-worlds grid: teal = a real jump that landed,
// red = crashed, greys = did not really jump.
const CLASS_COLOR = { crash: '#dc2626', fake: '#a1a1aa', stand: '#d4d4d8', real: '#0d9488' };
const CLASS_LABEL = { crash: 'crashed', fake: 'barely left the floor', stand: 'never jumped', real: 'jumped and landed' };
const fmtR = (r) => `rose ${r.rise.toFixed(1)} cm, both feet off the floor for ${r.air.toFixed(2)} s, and ${r.fell ? 'fell' : 'stayed standing'}`;

export default {
  id: 'learning',
  numeral: 'VII',
  title: 'Learning by Falling',
  logline: 'A score for a good jump, and how it gets cheated.',
  minutes: 12,
  async run(ctx) {
    const { sim, stage, robot, tools } = ctx;
    ctx.setup({ key: 'stand', harness: false, motors: true });
    ctx.fade(1, 0);
    ctx.mood('studio', 0);
    ctx.music('curious', 3);
    stage.camera.position.set(3.2, 1.3, 1.6);

    await ctx.story({
      place: 'Day 12 · The workshop · after school',
      lines: [
        'Sixteen days left. Nobody can pick twelve thousand numbers by hand, and Arjun did not try.',
        'He would let Tara *try* instead. Give every try a score. Keep the best one, change it a little, and try again.',
        'Before trusting that with a whole brain, he tested it on something small: the jump plan from the night of the crash. Just seven numbers.',
      ],
    });
    ctx.fade(0, 1.5);
    await ctx.title('Chapter VII', 'Learning by Falling', 'First, write down what "good" means', 3500);

    // --- the plan and the loop ------------------------------------------------------------------
    const trainer = new Trainer(sim, { seed: 7, pop: 6 });
    let totalTries = 0; // every try made in this chapter, across all searches
    const planPanel = ctx.panel({
      title: 'The jump plan: seven numbers',
      desc: 'Crouch, push, swing the arms, lean, bend to land. A **plan** plays the same way every time, whatever happens.',
    });
    planPanel.readout(PARAMS.map((d) => ({ label: d.label, get: () => `${d.min}–${d.max} ${d.unit}` })));
    planPanel.text('Each number can be anywhere in its range. The search chooses them.');
    await ctx.narrate('Six twins each try a slightly different plan. Each try gets a score. The best plan is kept, and the next six are small changes to it.');
    await ctx.narrate('The search knows nothing about physics. It only tries, scores and keeps the best. So everything depends on the score.');
    planPanel.close();

    // --- reward panel -------------------------------------------------------------------------------
    const weights = { rise: 1, air: 0, upright: 0, landed: 0, energy: 0 };
    const rewardPanel = ctx.panel({
      title: 'The score',
      desc: 'Score of one try = each measurement × how much you care about it, all added up. Arjun\'s first score only cares about height.',
    });
    const sliders = {};
    for (const t of TERMS) {
      const range = { rise: [0, 2], air: [0, 30], upright: [0, 60], landed: [0, 150], energy: [-0.1, 0] }[t.key];
      sliders[t.key] = rewardPanel.slider({
        label: `${t.label} (${t.unit})`,
        min: range[0],
        max: range[1],
        step: (range[1] - range[0]) / 100,
        value: weights[t.key],
        format: (v) => `× ${v.toFixed(t.key === 'energy' ? 3 : 1)}`,
        onInput: (v) => (weights[t.key] = v),
      });
      sliders[t.key].input.disabled = true;
    }
    const lockSliders = (lock) => Object.values(sliders).forEach((s) => (s.input.disabled = lock));

    // progress panel
    const prog = ctx.panel({ title: 'How the search is doing', desc: 'Best score so far, one point per round of six tries.' });
    const plot = prog.plot({ series: [{ label: 'best score', color: '#0d9488' }], min: 0, max: 10, window: 40, auto: true, height: 80 });
    prog.readout([
      { label: 'Round', get: () => String(trainer.generation) },
      { label: 'Tries so far', get: () => String(trainer.tries) },
      { label: 'Best score', get: () => (trainer.best ? trainer.best.s.toFixed(1) : '–') },
    ]);
    const planLine = prog.text('');
    prog.updaters.push(() => {
      const p = trainer.best?.p;
      const s = p ? PARAMS.map((d) => `${d.label.toLowerCase()} ${p[d.key].toFixed(2)}`).join(' · ') : '';
      if (planLine.textContent !== s) planLine.textContent = s ? `Best plan: ${s}` : '';
    });
    const showScorePanels = (on) => {
      rewardPanel.el.style.display = on ? '' : 'none';
      prog.el.style.display = on ? '' : 'none';
    };

    // --- helpers -------------------------------------------------------------------------------------------
    const liveGeneration = async () => {
      ctx.clearTwins();
      robot.group.visible = false;
      ctx.follow(null);
      const twins = trainer.pool.map((p, i) => {
        const g = ctx.twin({ offset: [0, (i - 2.5) * 1.3], controller: jumpController(sim, p), label: `Twin ${i + 1}` });
        g.state.meter = new EpisodeMeter(sim, g.d);
        g.state.p = p;
        g.state.n = i + 1;
        return g;
      });
      const listener = () => {
        for (const g of twins) g.state.meter.step();
      };
      sim.stepListeners.add(listener);
      ctx.overlays.flags.trail = false;
      await ctx.shot({ target: () => [0, 1.2, 0.5], dist: 10.5, az: 8, el: 14, dur: 1.5 });
      ctx.sfx('power', 0.6);
      await ctx.until(() => twins[0].state.meter.t >= EPISODE);
      sim.stepListeners.delete(listener);
      const scored = twins.map((g) => {
        const r = g.state.meter.result();
        return { p: g.state.p, r, s: scoreOf(r, weights), g };
      });
      trainer.tries += scored.length;
      totalTries += scored.length;
      const bestNow = scored.reduce((a, b) => (b.s > a.s ? b : a));
      bestNow.g.setLabel(`Twin ${bestNow.g.state.n} · best`, true);
      ctx.sfx('chime', 0.5);
      trainer.absorb(scored.map(({ p, r, s }) => ({ p, r, s })), weights);
      plot.push([trainer.best.s]);
      return { scored, bestN: bestNow.g.state.n };
    };
    const fastForward = async (gens) => {
      ctx.clearTwins();
      // Tara waits, frozen, while her plans are tried off-screen
      ctx.overlays.flags.trail = false;
      robot.group.visible = true;
      sim.reset('stand');
      ctx.follow(() => sim.com());
      stage.shot({ target: () => sim.com(), dist: 3.6, az: 40, el: 10, dur: 1.5 });
      stage.drift = 0.12;
      sim.paused = true;
      const d = new sim.mj.MjData(sim.m);
      const t0 = performance.now();
      try {
        for (let g = 0; g < gens; g++) {
          await trainer.runGeneration(d, weights, () => ctx.wait(0));
          totalTries += trainer.pop;
          plot.push([trainer.best.s]);
          ctx.sfx('tick', 0.4);
        }
      } finally {
        d.delete();
        sim.paused = false;
        stage.drift = 0;
      }
      return (performance.now() - t0) / 1000;
    };
    const replay = async (p, speed = 0.5) => {
      ctx.clearTwins();
      robot.group.visible = true;
      ctx.setup({ key: 'stand', harness: false, motors: true });
      ctx.overlays.flags.trail = true;
      ctx.overlays.clearTrail();
      ctx.follow(() => sim.com());
      await ctx.shot({ target: () => sim.com(), dist: 3.8, az: 70, el: 6, dur: 1.2 });
      const meter = new EpisodeMeter(sim, sim.d);
      const listener = () => meter.step();
      sim.stepListeners.add(listener);
      const off = ctx.controller(jumpController(sim, p));
      sim.speed = speed;
      let thud = false;
      await ctx.until(() => {
        if (!thud && meter.fell) {
          thud = true;
          ctx.sfx('thud', 0.8);
          stage.impact(0.05);
        }
        return meter.t >= EPISODE;
      });
      sim.speed = 1;
      off();
      sim.stepListeners.delete(listener);
      return meter.result();
    };
    const search = async (gensFast = 11) => {
      await ctx.narrate('Round 1, live. Six twins, six plans.', { wait: false, hint: 'Watch the six twins' });
      const { bestN } = await liveGeneration();
      await ctx.wait(1.2);
      await ctx.narrate(`Twin ${bestN} scored best this round. Now ${gensFast} more rounds, out of sight and faster than real time.`, {
        wait: false,
        hint: 'Searching',
      });
      const secs = await fastForward(gensFast);
      await ctx.narrate(`Done. **${trainer.tries} tries** in ${secs.toFixed(1)} seconds on your computer. Here is the winning plan, slowed down.`);
      return replay(trainer.best.p);
    };

    // --- round 1: height only ---------------------------------------------------------------------------
    const pick1 = await ctx.guess('The score is **height only**. After a dozen rounds, what will the search have found?', [
      'A clean, high jump that lands',
      'A huge leap that ends in a crash',
      'Nothing. The score will not get better',
    ], { id: 'reward-height' });
    const r1 = await search();
    const c1 = classify(r1);
    ctx.note(`Height-only score: best plan ${CLASS_LABEL[c1]}, **${r1.rise.toFixed(1)} cm** higher`);
    const first = trainer.curve[0];
    await ctx.narrate(
      `The best score went from **${first.toFixed(1)}** in round 1 to **${trainer.best.s.toFixed(1)}**. So it did learn something. The winner ${fmtR(r1)}.`,
    );
    if (c1 === 'crash') {
      await ctx.narrate(
        `${pick1 === 1 ? 'As you guessed. ' : ''}It learned to throw her as high as it could, and she crashed. The score never mentioned landing, so the search never cared about landing.`,
      );
    } else if (c1 === 'real') {
      await ctx.narrate('This time the highest plan also happened to land. That was luck. Nothing in the score asked for it.');
    } else {
      await ctx.narrate('The best plan barely jumped at all. This time, height alone did not give the search much to work with.');
    }
    await ctx.lesson('reward');
    ctx.concept(
      'Reward',
      'The one number that tells a learner how good a try was. It is the only thing the learner knows about what you want. Anything you leave out, it will ignore.',
      'reward',
    );

    // --- round 2: the viewer writes the score -----------------------------------------------------------
    ctx.music('tension', 2);
    await ctx.say('arjun', 'Fine. I will tell it to land.');
    await ctx.narrate(
      'Now **you** write the score. The sliders in "The score" are unlocked. Add what was missing: landing, staying upright, not wasting [[energy]]. Then start the search.',
    );
    lockSliders(false);
    let attempt = 0;
    let lastResult = r1;
    for (;;) {
      await ctx.button('Search with my score', { prompt: 'Set the sliders in "The score" first.' });
      lockSliders(true);
      attempt++;
      trainer.reset(7 + attempt);
      plot.clear();
      const r = await search();
      const c = classify(r);
      lastResult = r;
      const w = { ...weights };
      ctx.note(`Your score #${attempt}: best plan ${CLASS_LABEL[c]} (${r.rise.toFixed(1)} cm, ${r.air.toFixed(2)} s off the floor)`);
      if (c === 'fake') {
        await ctx.narrate(
          `Look closely. Her feet left the floor for **${r.air.toFixed(2)} s** and her hips rose **${r.rise.toFixed(1)} cm**. By the rules of your score, that counts as "left the floor and landed".`,
        );
        await ctx.narrate('It found the safest jump there is: hardly a jump at all. It did exactly what you wrote, not what you meant.');
      } else if (c === 'crash') {
        const crashScore = scoreOf(r, w);
        const heightPts = w.rise * r.rise;
        const landingPts = w.landed + w.upright;
        if (heightPts > landingPts) {
          await ctx.narrate(
            `A crash again, and it scored **${crashScore.toFixed(1)}**. With your sliders, ${r.rise.toFixed(0)} cm of height was worth ${heightPts.toFixed(1)} points. A perfect landing could only earn ${landingPts.toFixed(0)}.`,
          );
          await ctx.narrate('The search did not misunderstand you. It found the gap in your sums.');
        } else {
          await ctx.narrate(
            `A crash again, scoring **${crashScore.toFixed(1)}**, even though you made a landing worth ${landingPts.toFixed(0)} points. So why didn't it go for them?`,
          );
          if (!trainer.landedTries) {
            await ctx.narrate(
              `Because in all ${trainer.tries} tries, not one plan landed. A score that only pays for success gives no clue how to get closer to it. With nothing to climb towards, the search just improved the crash.`,
            );
          } else {
            await ctx.narrate(
              `${trainer.landedTries} of ${trainer.tries} tries did land, but each of them scored less than this crash once everything was added up. Look at what else your sliders reward.`,
            );
          }
        }
      } else if (c === 'stand') {
        await ctx.narrate('It learned not to jump at all. Standing still never falls, so with your sliders, doing nothing won.');
      } else {
        await ctx.narrate(`It jumped **${r.rise.toFixed(1)} cm** and landed, in this one world. Your score worked. Hold on to that, because the next test is harder.`);
      }
      const again = await ctx.buttons(['Change the score and try again', { label: 'Move on', secondary: true }], 'Getting a score right usually takes many tries.');
      if (again === 1) break;
      lockSliders(false);
    }
    ctx.concept(
      'Reward hacking',
      'When a learner finds a way to score high that is not what you wanted: a crash that counts as "high", a twitch that counts as "landed". It is not cheating. It is the score taken literally.',
      'reward',
    );

    // --- domain randomisation -------------------------------------------------------------------------------
    ctx.music('curious', 2);
    const bestP = trainer.best.p;
    await ctx.narrate(
      `The real Tara is not exactly this model. Her motors may be a little weaker or stronger, her feet a bit more or less grippy, her mass not exactly ${sim.totalMass().toFixed(2)} kg.`,
    );
    showScorePanels(false);
    const pickDR = await ctx.guess(
      'Take the best plan from your last search and run it in **20 slightly different worlds**: mass from 85% to 115%, floor grip from slippery to grippy. In how many will it do what it did here?',
      ['All 20', 'Most of them', 'A few', 'None'],
      { id: 'domain-random' },
    );
    const drPanel = ctx.panel({ title: '20 slightly different worlds', desc: 'Same plan in every one. Each square is one world.' });
    const grid = document.createElement('div');
    grid.style.cssText = 'display:grid;grid-template-columns:repeat(10,1fr);gap:4px;margin-top:6px';
    const cells = Array.from({ length: 20 }, () => {
      const c = document.createElement('div');
      c.style.cssText = 'aspect-ratio:1;border-radius:4px;background:#f4f4f5;border:1px solid #e5e7eb';
      grid.appendChild(c);
      return c;
    });
    drPanel.el.appendChild(grid);
    const legend = drPanel.text('');
    const runRandomised = async (p) => {
      sim.paused = true;
      ctx.clearTwins();
      const d = new sim.mj.MjData(sim.m);
      const rand = rng(2026);
      const counts = { crash: 0, fake: 0, stand: 0, real: 0 };
      const nominal = classify(lastResult);
      let same = 0;
      try {
        for (let i = 0; i < 20; i++) {
          const mass = 0.85 + 0.3 * rand();
          const fric = 0.5 + 0.7 * rand();
          sim.setMassScale(mass);
          sim.setFrictionScale(fric);
          const r = await evaluate(sim, d, p, () => ctx.wait(0));
          const c = classify(r);
          counts[c]++;
          totalTries++;
          if (c === nominal) same++;
          cells[i].style.background = CLASS_COLOR[c];
          cells[i].style.borderColor = CLASS_COLOR[c];
          cells[i].title = `mass ×${mass.toFixed(2)}, grip ×${fric.toFixed(2)}: ${fmtR(r)}`;
          ctx.sfx('tick', 0.4);
        }
      } finally {
        d.delete();
        sim.restoreWorld();
        sim.paused = false;
      }
      legend.innerHTML = Object.entries(counts)
        .filter(([, n]) => n)
        .map(([k, n]) => `<span style="color:${CLASS_COLOR[k]}">■</span> ${n} ${CLASS_LABEL[k]}`)
        .join(' &nbsp; ');
      return { counts, same, nominal };
    };
    const dr = await runRandomised(bestP);
    ctx.note(`20 different worlds: **${dr.same}/20** did the same as in the original world (${CLASS_LABEL[dr.nominal]})`);
    await ctx.narrate(
      `In **${dr.same} of 20** worlds the plan did the same as it did here (${CLASS_LABEL[dr.nominal]}).${[
        dr.same === 20,
        dr.same >= 12 && dr.same < 20,
        dr.same >= 1 && dr.same < 12,
        dr.same === 0,
      ].indexOf(true) === pickDR ? ' Close to your guess.' : ''}`,
    );
    if (dr.nominal === 'real') {
      if (dr.same < 20) {
        await ctx.narrate(
          `It landed here, but in only ${dr.same} of the 20 almost-identical worlds. A plan tuned for one world is tuned to that world's exact numbers. The real Tara would be world number 21.`,
        );
      } else {
        await ctx.narrate(
          `It landed in all 20. A small, careful hop like this one (${lastResult.rise.toFixed(1)} cm) has room for error. Ask for a hero jump and that room disappears.`,
        );
      }
    } else {
      await ctx.narrate(
        `A plan that fails here mostly fails everywhere${dr.counts.real ? `, though ${dr.counts.real} of the 20 worlds happened to give a clean landing` : ''}. Changing the world does not rescue a bad plan. It is how you check that a good one holds up.`,
      );
    }
    if (dr.counts.real === 0) {
      await ctx.narrate('Not one of the 20 worlds gave a clean jump and landing. A plan cannot feel her feet slip on a less grippy floor, so it cannot do anything about it. (See [[friction]].)');
    }
    ctx.concept(
      'Domain randomisation',
      'Training in many slightly different simulated worlds (different masses, grip, delays, sensor noise) so the learner cannot rely on any one of them. It is how robots trained in simulation cope with the real world.',
      'friction',
    );

    // --- the bridge -------------------------------------------------------------------------------------------
    ctx.music('night', 3);
    ctx.mood('night', 2);
    drPanel.close();
    await ctx.say('arjun', 'A plan can only play back. She needs something that reacts. The brain from the other night.');
    await ctx.narrate(
      'That is called **reinforcement learning**. It is the same loop you just ran: try, score, keep what works. But instead of seven fixed numbers, it tunes a [[neuron|neural network]] that reads her senses 50 times a second.',
    );
    await ctx.narrate(
      `It needs far more tries than the ${totalTries} your computer made in this chapter. Labs run thousands of simulated robots at once on a graphics card, in randomised worlds, for hours. Most of their effort still goes into getting the score right.`,
    );
    let metrics = null;
    try {
      const res = await fetch(`${import.meta.env?.BASE_URL ?? '/'}policies/hero_jump.metrics.json`, { cache: 'no-store' });
      if (res.ok && (res.headers.get('content-type') || '').includes('json')) metrics = await res.json();
    } catch {}
    if (metrics && Array.isArray(metrics.reward) && metrics.reward.length > 1) {
      const mp = ctx.panel({ title: "Tara's real training run", desc: `Average score per ${metrics.x_label || 'round'}, straight from the training logs.` });
      const lo = Math.min(...metrics.reward);
      const hi = Math.max(...metrics.reward);
      const pl = mp.plot({ series: [{ label: 'average score', color: '#0d9488' }], min: lo, max: hi, window: metrics.reward.length, height: 100 });
      for (const v of metrics.reward) pl.push([v]);
      await ctx.narrate(
        `This is the real curve from training Tara's hero-jump brain: ${metrics.reward.length} points, going from ${metrics.reward[0].toFixed(1)} to ${metrics.reward[metrics.reward.length - 1].toFixed(1)}.`,
      );
    } else {
      await ctx.narrate(
        'The training run for the hero-jump brain in this film **has not happened yet**. When it has, its real learning curve will appear here, made from the actual numbers.',
      );
    }
    ctx.concept(
      'Reinforcement learning',
      'Learning by trying, scoring and adjusting, over millions of tries. For robots it happens mostly in simulation, because there a fall costs nothing.',
      'reward',
    );

    // --- sandbox: the reward lab ----------------------------------------------------------------------------------
    ctx.music('curious', 3);
    lockSliders(false);
    showScorePanels(true);
    const lab = ctx.panel({ title: 'Score lab', desc: 'Your score, your search. Watch what it learns.' });
    let busy = false;
    const guard = (fn) => async () => {
      if (busy) return;
      busy = true;
      try {
        await fn();
      } catch (e) {
        if (e?.name !== 'AbortedError') console.error(e);
      } finally {
        busy = false;
      }
    };
    lab.buttons([
      { label: 'Search 10 more rounds', onClick: guard(async () => (await fastForward(10), (lastResult = await replay(trainer.best.p)))) },
      { label: 'Replay the best plan', onClick: guard(async () => (lastResult = await replay(trainer.best.p))) },
      { label: 'Start over', onClick: guard(async () => (trainer.reset(Math.floor(Math.random() * 1e6)), plot.clear())) },
    ]);
    lab.readout([{ label: 'Best plan', get: () => (lastResult ? `${CLASS_LABEL[classify(lastResult)]}, ${lastResult.rise.toFixed(1)} cm` : '–') }]);
    tools.configure({ camera: true, play: true });
    await ctx.narrate('Play with the score. Can you find sliders that make the search land a real jump? Can you make it cheat in a new way?', {
      wait: false,
      hint: 'Try your own scores',
    });
    await ctx.wait(2);
    await ctx.button('Back to the story', { prompt: 'The searches run on your own computer, in this tab.' });
    while (busy) await ctx.wait(0.2);

    // --- close ------------------------------------------------------------------------------------------------------
    ctx.music('warm', 3);
    await ctx.story({
      place: 'Day 13 · 11:20 pm',
      lines: [
        'That night Arjun wrote the real training program: a brain, a score with many parts, and many slightly different worlds running at once. He pressed enter and went to bed.',
        'At midnight Mishti crept in to see Tara, and found the screen full of tiny robots falling over.',
        '"Is she learning?" she asked at breakfast.',
        '"She is falling," Arjun said. "Millions of times."',
        'Mishti thought about it. "That is how I learned cycling."',
      ],
    });
    await ctx.fade(1, 2);
  },
};
