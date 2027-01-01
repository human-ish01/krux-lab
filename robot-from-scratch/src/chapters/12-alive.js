import * as THREE from 'three';
import { Runner } from '../labs/code.js';
import { TrainLab } from '../labs/train.js';
import { MINE } from './10-code.js';
import { store, duckName } from '../store.js';
import { hand } from '../labs/hand.js';

export default {
  id: 'alive', title: 'It looks at you', minutes: 9,
  logline: 'Everything you made, running at once.',
  async run(ctx) {
    const { say, duck, view, stage, sim } = ctx, name = duckName() || 'the duck';
    ctx.mood('dark', 0);
    ctx.fade(1, 0);
    duck.mood = 'sleepy';
    duck.headBy = (s) => { s.d.ctrl[duck.turn] = 0; s.d.ctrl[duck.neck] = 0.3; s.d.ctrl[duck.nod] = 0.35; };
    ctx.shot({ target: [0, 0, 0.21], dist: 1.35, az: 30, el: 7, dur: 0 });
    ctx.music('night');
    await ctx.title('Chapter 12', 'It looks at you.', 'You know how it works now.');
    ctx.fade(0, 2);
    await say('It\'s late. The table\'s a mess. {Duck} is standing in the dark with its head down.');
    ctx.task('Everything is loaded. Your wiring, your program. Move, and let the sensor in its chest see you.', 'Move your mouse');
    let m = 0;
    ctx.on(window, 'pointermove', (e) => { m += Math.hypot(e.movementX || 0, e.movementY || 0); });
    await ctx.until(() => m > 200);
    ctx.sfx('power', 0.6);
    ctx.mood('lamp', 1.6);
    duck.headBy = null;
    duck.mood = 'wow';
    duck.say('hmm');
    await ctx.wait(0.9);
    ctx.music('wonder');
    const start = () => { let r = new Runner(ctx, store.get('program', '') || MINE, { legs: false }); if (r.error) r = new Runner(ctx, MINE, { legs: false }); return r; };
    let prog = start();
    await say('That\'s your program running. The one you kept. Every face it makes now, you wrote.');
    const talk = ctx.card('side', '<div class="eyebrow">Say something to it</div><div class="row" style="margin-top:10px"><button class="btn-secondary" data-w="hello">"Hello"</button><button class="btn-secondary" data-w="dance">"Dance"</button></div>');
    talk.querySelectorAll('button').forEach((b) => (b.onclick = () => { ctx.sfx('click'); prog.hear(b.dataset.w); }));
    await say('Say hello, if you taught it that. I\'ll wait.');
    talk.remove();
    prog.stop();

    // walking
    ctx.mood('studio', 1.5);
    duck.mood = 'happy';
    ctx.music('warm');
    await say('Now, the tray took ten numbers. I have a present for you. Somebody let a copy of this same duck practise [[neural-net|with 55,309 of them]].');
    await say('285 million steps of falling over, in two hours and eight minutes on one graphics card. The method is a cousin of yours. [[ppo|It\'s called PPO.]]');
    ctx.fact('ppo');
    const set = ctx.group(), ball = new THREE.Mesh(new THREE.SphereGeometry(0.035, 40, 28), new THREE.MeshStandardMaterial({ color: '#ea580c', roughness: 0.45 }));
    ball.castShadow = true;
    ball.position.set(0.7, 0.25, 0.035);
    set.add(ball);
    const spot = [0.7, 0.25];
    let far = 9, met = 0, throws = 0, down = null;
    const put = (e) => { const p = stage.onFloor(e, 0.035); if (!p) return; const c = duck.sim.pos, d = Math.hypot(p[0] - c[0], p[1] - c[1]), k = Math.min(1, 1.6 / d); spot[0] = c[0] + (p[0] - c[0]) * k; spot[1] = c[1] + (p[1] - c[1]) * k; };
    ctx.on(stage.renderer.domElement, 'pointerdown', (e) => { if (!e.button) down = [e.clientX, e.clientY]; }, true);
    ctx.on(window, 'pointerup', (e) => { if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 6) { put(e); throws++; met = 0; ctx.sfx('click'); } down = null; });
    ctx.every((dt) => {
      const x = ball.position.x, y = ball.position.y, nx = x + (spot[0] - x) * Math.min(1, dt * 6), ny = y + (spot[1] - y) * Math.min(1, dt * 6);
      ball.rotation.x += (ny - y) / 0.035; ball.rotation.y += (nx - x) / 0.035;
      ball.position.set(nx, ny, 0.035);
      if (walking) { far = duck.goTo(spot, 0.2); duck.gaze = () => [nx, ny, 0.03]; duck.mood = far < 0.24 ? 'love' : 'happy'; if (far < 0.24 && !met) { met = 1; caught++; duck.say('quack'); } }
    });
    let walking = true, caught = 0;
    ctx.follow(() => { const c = duck.sim.pos; return [c[0], c[1], 0.17]; });
    ctx.shot({ target: [0, 0, 0.17], dist: 1.75, az: 34, el: 20, dur: 2 });
    ctx.music('triumph');
    ctx.task('Click anywhere on the floor. The ball goes there, and so does {duck}.', 'Play');
    await ctx.until(() => throws >= 3 && caught >= 2, 90);
    await say('Look at it go. That\'s not an animation, by the way. Every step is worked out as it happens, and any one of them could go wrong.');
    const h = hand(ctx, { max: 9 });
    ctx.task('Give it a tug while it\'s walking, if you don\'t believe me.', 'Pull it');
    await Promise.race([ctx.until(() => h.pulls > 0 && !duck.sim.hand, 25), ctx.wait(25)]);
    await ctx.wait(1.5);
    walking = false;
    duck.stand();
    duck.mood = null;
    ball.visible = false;

    // your own reflex, once more
    const mine = store.get('reflex');
    if (mine) {
      ctx.hush();
      await ctx.fade(1, 0.5);
      set.visible = false;
      const tray = new TrainLab(ctx, ctx);
      tray.start(mine.p);
      tray.home(0);
      duck.mood = 'focus';
      ctx.shot({ target: [0, 0, 0.36], dist: 1.35, az: 62, el: 9, dur: 0 });
      let t = 0;
      ctx.every((dt) => { t += dt; if (tray.on !== false) { const a = Math.min(1, t / 3) * 0.24; tray.tilt = [a * Math.sin(t * 1.15), a * Math.cos(t * 1.15)]; } });
      ctx.fade(0, 0.8);
      await say('And this one\'s yours. Ten numbers, found on this computer, in front of you. I\'m only turning the tray.');
      await say('You\'ll never see those numbers in a video of a robot. But now you\'ll always know they\'re in there.');
      ctx.hush();
      await ctx.fade(1, 0.5);
      tray.on = false;
      duck.reset();
      tray.set.visible = false;
    }

    // pull back
    duck.sim = sim;
    view.group.position.z = 0;
    duck.reset();
    await ctx.wait(0.3);
    sim.paused = true;
    duck.mood = 'happy';
    let k = 0, want = 0, az = 24;
    ctx.follow(null);
    ctx.shot({ target: [0, 0, 0.21], dist: 1.2, az, el: 9, dur: 0 });
    ctx.every((dt) => { if (Math.abs(want - k) > 0.001) { k += (want - k) * Math.min(1, dt * 0.9); view.setExplode(k); } });
    ctx.music('resolve');
    ctx.fade(0, 1.2);
    await say('So. Here\'s what you know that you didn\'t know this morning.');
    want = 1;
    ctx.shot({ target: [0, 0, 0.25], dist: 2.15, az: 40, el: 10, dur: 8 });
    ctx.sfx('riser', 0.6);
    await ctx.wait(2.5);
    const spots = [['left_shin', 'a bone you printed', 1], ['comp_oled13', 'a face, 128 dots wide', -1], ['sv_left_knee', 'a muscle you beat at 11 kg·cm', 1], ['comp_imu_mpu6050', 'the sense that taught it balance', -1], ['comp_esp32_devkit', 'a brain that runs your program', 1], ['comp_battery_2x18650', 'its food', -1]];
    const live = ctx.callouts();
    for (const [c, text, side] of spots) { live.add(() => view.at(c), text, side); ctx.sfx('tick', 0.7); await ctx.wait(0.55); }
    await say('Each of those was a mystery box. Now you can point at any one of them and say what it\'s for, and what happens without it.');
    live.remove();
    want = 0;
    ctx.shot({ target: [0, 0, 0.21], dist: 1.1, az: 18, el: 7, dur: 5 });
    await say('Every robot in those billion-dollar videos is this, with more joints and more zeros. Senses, a loop, muscles, and a very long time spent falling over.');
    await ctx.until(() => k < 0.02);
    view.setExplode(0);
    sim.paused = false;
    duck.reset();
    let look = [1.2, 0.3, 0.35];
    ctx.on(window, 'pointermove', (e) => { const p = stage.onScreenPlane(e, [0.5, 0, 0.3]); if (p) look = p; });
    duck.gaze = () => look;
    await say('And it all started with something that couldn\'t bring you a glass of water.');
    duck.mood = 'love';
    duck.face.text = '';
    duck.say('happy');
    ctx.hush();
    const ex = store.get('exam'), rows = [['Parts', '81'], ['Screws', '142'], ['Joints you soldered', '4'], ['Steps in the build', '94'], ...(mine ? [['Tries it took to balance', String(mine.tries)]] : []), ...(ex ? [['Tips survived, of 40', `${ex.none} → ${ex.after}`]] : [])];
    const card = ctx.card('side', `<div class="eyebrow">Built, wired, programmed and taught</div><h2 style="font-size:26px" class="who"></h2><div class="readout">${rows.map(([a, b]) => `<div class="k">${a}</div><div class="v">${b}</div>`).join('')}</div>
      <div class="foot" style="display:block"><b>Want it on your real table?</b><p style="margin:6px 0">Every part here comes from a real design, checked for fit in software: about half a kilo of PETG, a kilo of cream PLA, 70 grams of dark PLA, and the parts from chapter five. Print the little fit test first.</p><p style="margin:0">The walking and the tray were trained in simulation. Getting them to work on a real one is <button class="term" data-lesson="sim-to-real">wall number three</button>. That one\'s open. You could be the one.</p></div>`);
    card.querySelector('.who').textContent = name[0].toUpperCase() + name.slice(1);
    ctx.note('You built a robot. You can explain every piece of it.');
    ctx.complete();
    await say('That\'s it. That\'s the whole thing. Look at what you made.');
    await ctx.title('The end', `${name[0].toUpperCase() + name.slice(1)}.`, 'You made that.', 4200);
    ctx.task('It\'s all yours now. Any chapter, any page, any time.', 'Chapters are top left');
    await ctx.button('Play with it a bit longer');
    card.remove();
    ball.visible = set.visible = true;
    walking = true;
    ctx.follow(() => { const c = duck.sim.pos; return [c[0], c[1], 0.17]; });
    ctx.shot({ target: [0, 0, 0.17], dist: 1.75, az: 34, el: 20, dur: 1.5 });
    ctx.task('Click the floor to throw the ball. Pull it if you like. It won\'t hold it against you.', 'For as long as you want');
    await ctx.until(() => false);
  },
};
