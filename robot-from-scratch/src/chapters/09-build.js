import { Bench } from '../labs/bench.js';
import { store } from '../store.js';

// The servo driver's 16 sockets. This order is the course's own; the real one is whatever you plug in.
const PLUGS = [['Left hip turn', 'left_hip_yaw'], ['Left hip side', 'left_hip_roll'], ['Left hip swing', 'left_hip_pitch'], ['Left knee', 'left_knee'], ['Left ankle', 'left_ankle'], ['Right hip turn', 'right_hip_yaw'], ['Right hip side', 'right_hip_roll'], ['Right hip swing', 'right_hip_pitch'], ['Right knee', 'right_knee'], ['Right ankle', 'right_ankle'], ['Neck', 'neck_pitch'], ['Head nod', 'head_pitch'], ['Head turn', 'head_yaw']];

export default {
  id: 'build', title: 'Ninety-four steps', minutes: 20,
  logline: 'You put the whole thing together with your own mouse. Then it stands up.',
  async run(ctx) {
    const { say, duck, view, sim, stage } = ctx;
    duck.awake = false;
    ctx.music('warm');
    ctx.sim.paused = true;
    view.setExplode(1); // all of it, hanging in the air, before you start
    ctx.shot({ target: [0, 0, 0.26], dist: 2.05, az: 30, el: 10, dur: 0 });
    await ctx.title('Chapter 9', 'Ninety-four steps.', 'Tea first, maybe.');
    await say('This is the real build, in the real order, with the real screws. Drag each part from the tray to its glowing outline.');
    await say('It\'s 94 steps, so be kind to yourself. Do the ones you like by hand, and let the page do the rest of a section whenever you\'ve got the idea.');
    ctx.hush();
    await ctx.fade(1, 0.35);
    v0(view);
    const b = new Bench(ctx);
    b.end = 0;
    b.hide();
    ctx.shot({ target: [0, 0, 0.25], dist: 1.4, az: 30, el: 14, dur: 0 });
    await ctx.fade(0, 0.4);

    let mine = 0;
    b.onStep = (_, byHand) => { if (byHand) mine++; };
    const go = async (end) => { ctx.hush(); await b.build(end); await ctx.wait(0.5); };
    await go(2);
    await say('See how the servo drops into a pocket? The screws only stop it falling out. The pocket takes the load. Good designs let shapes do the work.');
    await go(4);
    await say('That silver disc is the horn. It\'s the only part of a servo that turns, so whatever you bolt to it becomes a joint. Knee, ankle, neck: always the same trick.');
    await go(20);
    ctx.sfx('reveal');
    await say('One leg. Five motors, five [[joints]], from hip to foot. Look at how the knee and ankle stack up: move one, and everything below comes along.');
    await say('The white rings are [[bushing|bushings]]. They carry the other side of each joint, so the servo\'s shaft doesn\'t have to do it alone.');
    const w = await ctx.buttons([{ label: 'Build it for me' }, { label: 'I\'ll do it myself', secondary: true }], 'The right leg is the left leg in a mirror. Same twenty steps.');
    if (w === 0) { b.end = 40; const p = b.build(40); b.play(); await p; await ctx.wait(0.6); } else await go(40);
    await say('Two legs, no body. It looks a bit creepy at this stage. They all do.');
    await go(48);
    await say('That\'s the trunk, the piece everything hangs from. Now the best bit so far. Grab a finished leg and bring it over, the whole thing in one go.');
    await go(54);
    await say('It could stand now, if it knew how. Neck next.');
    await go(64);
    await say('Three motors for a neck sounds like a lot. But one lifts, one nods and one turns, and that\'s the difference between looking at you and pointing at you.');
    await go(70);
    await say('Everything from the table is inside it now. Battery low and in the middle on purpose: [[balance|the lower the weight, the harder it is to tip over]].');
    await go(84);
    await say('And there\'s the duck. Same machine as a minute ago, but now you want to pat it. Those shells are from the Open Duck project; other people\'s free work is standing right here on your table.');
    await go(94);
    b.hide();
    ctx.sfx('reveal');
    store.set('built', { mine });
    await say(mine >= 20 ? `94 steps, ${mine} of them dragged in by your own hand. That's a proper build.` : 'All 94 steps. 81 parts, and nothing left over in the tray. Enjoy that, it\'s rare.');

    // first test: does each plug move the joint it should?
    await say('It isn\'t allowed to stand yet. First you check every motor, one by one, because everybody gets a plug wrong. I got one wrong on purpose. Find it.');
    ctx.hush();
    v0(view);
    sim.reset();
    straight(sim);
    view.live = true;
    ctx.shot({ target: [0, 0, 0.25], dist: 1.35, az: 34, el: 8, dur: 0.8 });
    const map = PLUGS.map(([, j]) => j), A = 11, B = 12;
    [map[A], map[B]] = [map[B], map[A]];
    const card = ctx.card('side', `<div class="eyebrow">Servo driver · sockets 0 to 12</div><p style="margin:6px 0 10px">Tap a label. The joint it names should move.</p><div class="sockets">${PLUGS.map(([n], i) => `<button class="pill" data-i="${i}">${i} · ${n}</button>`).join('')}</div>`), tried = new Set();
    let run = null;
    ctx.every((dt) => {
      if (!run) return;
      run.t += dt;
      const a = sim.j(run.j), [lo, hi] = sim.range[a], k = Math.min(1, run.t / 1.2), amp = Math.min(0.5, (hi - lo) * 0.35), mid = Math.max(lo + amp, Math.min(hi - amp, 0));
      sim.d.qpos[sim.qadr[a]] = k < 1 ? mid * Math.sin(Math.PI * k) + amp * Math.sin(2 * Math.PI * k * 1.5) * Math.sin(Math.PI * k) : 0;
      sim.mj.mj_forward(sim.m, sim.d);
      if (k >= 1) run = null;
    });
    const zero = () => { if (run) { sim.d.qpos[sim.qadr[sim.j(run.j)]] = 0; run = null; } };
    card.querySelectorAll('button').forEach((q) => (q.onclick = () => { zero(); run = { j: map[+q.dataset.i], t: 0 }; tried.add(+q.dataset.i); q.classList.add('on'); ctx.sfx('detent', 0.5); }));
    ctx.task('Test them all, or stop when you spot it.', 'Tap the labels');
    await ctx.until(() => tried.has(A) && tried.has(B) && !run);
    await ctx.wait(0.3);
    const ans = await ctx.guess('Which two plugs are swapped?', ['Left knee and right knee', 'Head nod and head turn', 'Neck and left ankle']);
    await say(ans === 1 ? 'That\'s the one. Head turn made it nod. In a leg, that same mistake throws the robot on its face.' : 'Look again: tap "Head turn", and it nods. In a leg, that same mistake throws the robot on its face.');
    [map[A], map[B]] = [map[B], map[A]];
    ctx.sfx('click');
    await say('I\'ve swapped them back. Now.');
    zero();
    card.remove();

    // it stands up by itself
    ctx.music('silence');
    ctx.hush();
    await ctx.button('Switch {duck} on'.replace('{duck}', store.get('name', '') || 'it'));
    ctx.sfx('power');
    duck.reset();
    straight(sim);
    duck.mood = 'sleepy';
    duck.rescue = true;
    const t0 = sim.d.time, home = sim.home;
    duck.legs = (s) => { const k = Math.min(1, Math.max(0, (s.d.time - t0 - 0.5) / 1.8)), e = k * k * (3 - 2 * k); for (const a of duck.legIds) s.d.ctrl[a] = home[a] * e; };
    duck.headBy = (s) => { for (const a of [duck.neck, duck.nod, duck.turn]) s.d.ctrl[a] = 0; };
    stage.follow(() => [sim.pos[0], sim.pos[1], 0.19]);
    ctx.shot({ target: [0, 0, 0.19], dist: 1.15, az: 22, el: 6, dur: 2.5 });
    await ctx.wait(2.4);
    duck.mood = 'wow';
    ctx.music('triumph');
    await ctx.wait(0.9);
    duck.mood = 'happy';
    duck.say('happy');
    duck.legs = null;
    duck.headBy = null;
    let look = [1.4, 0.4, 0.4];
    ctx.on(window, 'pointermove', (e) => { const p = stage.onScreenPlane(e, [0.5, 0, 0.3]); if (p) look = p; });
    duck.gaze = () => look;
    await ctx.wait(1.2);
    await say('It\'s standing. On its own two feet, on motors you put in.');
    duck.mood = null;
    ctx.note('Let shapes carry the load, test every motor before the first step, and keep the weight low.');
    await say('Take a moment. A while ago this was a list of parts.');
    await say('Of course, it doesn\'t know how to do anything yet. A body with nothing to say. So, let\'s teach it some words.');
  },
};
function v0(view) { view.apart = false; view.setExplode(0); view.explode = 0; for (const c of view.ids) view.nodes[c].position.set(0, 0, 0); view.show(); }
function straight(sim) { // legs straight, soles on the floor: how it comes off the bench
  const { d, m, mj } = sim;
  sim.joints.forEach((_, a) => { d.qpos[sim.qadr[a]] = 0; d.ctrl[a] = 0; });
  d.qvel.fill(0);
  mj.mj_forward(m, d);
  const z = (n) => d.site_xpos[3 * m.site(n).id + 2];
  d.qpos[2] -= Math.min(z('left_foot'), z('right_foot')) - 0.001;
  mj.mj_forward(m, d);
}
