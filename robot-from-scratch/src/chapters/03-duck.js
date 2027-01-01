import { hand, watchPointer } from '../labs/hand.js';
import { store, duckName } from '../store.js';

export default {
  id: 'duck', title: 'The duck on the table', minutes: 8,
  logline: 'You give it a name, push it over, and pull it into 81 pieces.',
  async run(ctx) {
    const { say, duck, view } = ctx, look = watchPointer(ctx);
    duck.gaze = look;
    ctx.shot({ target: [0, 0, 0.21], dist: 1.1, az: 28, el: 8, dur: 0 });
    ctx.music('warm');
    await ctx.title('Chapter 3', 'The duck on the table.', 'Go on, touch it.');
    await say('We can\'t keep calling it "the duck". You\'re going to spend a lot of time together.');
    ctx.hush();
    const form = ctx.card('side', `<div class="eyebrow">Name it</div><p style="margin:8px 0">Anything you like. It will answer to it.</p><form><input class="name-in" maxlength="14" aria-label="Name" placeholder="Pip" style="width:100%"><button class="btn-primary" style="width:100%;margin-top:10px">That's its name</button></form>`), d = ctx.deferred();
    form.querySelector('input').value = duckName();
    form.querySelector('form').onsubmit = (e) => { e.preventDefault(); store.set('name', form.querySelector('input').value.trim().replace(/[*`[\]{}|]/g, '') || 'Pip'); d.done(); };
    await d.promise;
    form.remove();
    duck.mood = 'love';
    duck.face.text = duckName().slice(0, 12).toUpperCase();
    duck.say('happy');
    await say('{Duck}. Yes. That\'s it exactly.');
    duck.face.text = '';
    duck.mood = null;

    const h = hand(ctx);
    ctx.task('Now don\'t be polite. Press on {duck}, drag, and let go. You can\'t break anything.', 'Pull it about');
    await ctx.until(() => h.pulls >= 2 && !duck.sim.hand);
    if (!h.falls) { ctx.task('It holds up better than you\'d think. Harder. Push it over.', 'Knock it down'); await ctx.until(() => h.falls > 0, 40); }
    if (h.falls) await say('And down it goes. I\'ll stand it up again, that part is on me.');
    else await say('Stubborn, isn\'t it? Those are eight fairly strong motors saying no.');
    ctx.fact('mujoco');
    await say('Nobody drew that fall. The page works out every push, bounce and slip as it happens, two hundred times a second.');
    await say('Notice what {duck} did while it was tipping over. Nothing. It didn\'t even try to catch itself. Keep that in mind, we\'ll come back to it.');
    ctx.fact('opendc');

    // teardown
    await say('Ready? Let\'s look inside.');
    ctx.hush();
    duck.reset();
    duck.gaze = null;
    await ctx.wait(1);
    ctx.sim.paused = true;
    ctx.music('wonder');
    const p = ctx.panel('Take it apart', 'All the way to the right.');
    let k = 0, most = 0;
    const s = p.slider({ label: 'Pulled apart', min: 0, max: 1, step: 0.005, value: 0, format: (v) => `${Math.round(v * 100)}%`, onInput: (v) => { k = v; most = Math.max(most, v); } });
    let now = 0;
    ctx.every((dt) => {
      if (Math.abs(k - now) < 1e-4) return;
      const was = 1 + 1.15 * now, c = ctx.stage.camera, t = ctx.stage.controls.target;
      now += (k - now) * Math.min(1, dt * 8);
      if (Math.abs(k - now) < 0.002) now = k;
      view.setExplode(now);
      c.position.sub(t).multiplyScalar((1 + 1.15 * now) / was).add(t); // step back as it opens up
    });
    ctx.follow(() => [0, 0, 0.21 + 0.1 * now]);
    ctx.task('Slide it, all the way. Then drag the picture to look around.', 'Use the slider');
    await ctx.until(() => most > 0.97);
    await ctx.wait(1);
    await say('81 parts, 142 screws, and 90 nuts and washers. That\'s all of it. There\'s no secret box in the middle.');
    await say('And it sorts itself into seven piles, the same seven you\'d find in yourself.');
    p.close();
    k = 0;
    await ctx.until(() => now < 0.01);
    view.setExplode(0);
    ctx.shot({ target: [0, 0, 0.21], dist: 1.15, az: 34, el: 10, dur: 1.2 });

    const all = view.ids, kind = (q) => all.filter((c) => view.comps[c].kind === q), cover = all.filter((c) => /^(odm_|top_hatch|head_top|head_base|ear_|face_plate|neck_sleeve)/.test(c));
    const piles = [
      ['Bones', all.filter((c) => view.comps[c].kind === 'printed' && !cover.includes(c)), 'Frames and brackets that hold everything apart at the right distance. All printed at home.'],
      ['Muscles', [...kind('servo'), ...kind('horn')], 'Thirteen servos. Ten in the legs, three in the neck and head.'],
      ['Brain', ['comp_esp32_devkit'], 'That one little board. The rest of the body is there to serve it.'],
      ['Nerves', ['comp_pca9685'], 'The brain talks, this passes it on to each muscle.'],
      ['Senses', ['comp_imu_mpu6050', 'comp_pir_hcsr501', 'comp_esp32cam'], 'Balance deep in the body, a motion detector in the chest, a camera in the face.'],
      ['Food', ['comp_battery_2x18650', 'comp_belly_bay', 'comp_switch_kcd1'], 'Two battery cells, and a stomach that turns their power into something the others can eat.'],
      ['Skin', cover, 'It holds nothing up. It\'s there so you feel like patting it, which turns out to matter.'],
    ];
    const card = ctx.card('side', `<div class="eyebrow">Seven piles</div><div class="tiles" style="grid-template-columns:1fr 1fr;margin-top:10px">${piles.map(([n], i) => `<button class="tile" style="min-height:0;padding:10px 12px" data-i="${i}"><b>${n}</b></button>`).join('')}</div><p class="about" style="min-height:66px;margin-top:12px"></p>`), seen = new Set(), done = ctx.deferred();
    card.querySelectorAll('.tile').forEach((b) => (b.onclick = () => {
      const [, list, text] = piles[+b.dataset.i];
      view.show({ focus: list });
      ctx.sfx('detent');
      card.querySelectorAll('.tile').forEach((o) => o.classList.toggle('open', o === b));
      card.querySelector('.about').textContent = `${text} ${list.length > 1 ? `${list.length} pieces.` : ''}`;
      seen.add(b.dataset.i);
      if (seen.size === 7) done.done();
    }));
    ctx.task('Tap each pile. The rest turns to glass so you can see where it lives.', 'All seven');
    await done.promise;
    await say('Bones, muscles, brain, nerves, senses, food, skin. If you can explain those seven, you can explain any robot on Earth.');
    card.remove();
    view.show();
    ctx.sim.paused = false;
    duck.gaze = look;
    duck.say('quack');
    ctx.note('81 parts, seven piles: bones, muscles, brain, nerves, senses, food, skin.');
    await say('We\'ll take them one at a time. Muscle first, because it\'s the one with the surprise in it.');
  },
};
