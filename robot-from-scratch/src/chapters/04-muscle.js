import { ServoLab, SERVO } from '../labs/servo.js';

const KGCM = 0.0980665; // newton metres in one kg·cm

export default {
  id: 'muscle', title: 'One muscle', minutes: 9,
  logline: 'You move a motor with a blink, look inside it, and find the weight that beats it.',
  async run(ctx) {
    const { say, duck, view } = ctx, lab = new ServoLab(ctx);
    ctx.music('curious');
    await ctx.title('Chapter 4', 'One muscle.', 'It listens to blinks.');
    await say('This is a servo. An MG996R, to be exact. There are eight of them in {duck}\'s legs. The real one is as long as your thumb; I\'ve made it four times bigger so we can see.');
    await say('Three wires go in. Two bring power. The third one, the yellow one, tells it where to point. And the way it does that is lovely.');

    const p = ctx.panel('The yellow wire', 'The power on this wire blinks, fifty times a second.');
    const s = p.slider({ label: 'How long each blink lasts', min: 500, max: 2500, step: 10, value: 1500, format: (v) => `${(v / 1000).toFixed(2)} ms`, onInput: (v) => { lab.pulse = v; } });
    lab.scope(p);
    p.readout([{ label: 'It points to', get: () => `${Math.round(lab.angle)}°` }]);
    ctx.task('Make the blink longer. Then shorter. Watch the orange lever.', 'Move the slider');
    let far = 0;
    ctx.every(() => { far = Math.max(far, Math.abs(lab.pulse - 1500)); });
    await ctx.until(() => far > 500);
    await ctx.wait(0.7);
    const goal = lab.mark(-60), hold = { t: 0 };
    ctx.task('Now park it on the teal mark.', 'Line them up');
    ctx.every((dt) => { hold.t = Math.abs(lab.angle + 60) < 3 ? hold.t + dt : 0; });
    await ctx.until(() => hold.t > 0.8);
    ctx.sfx('reveal');
    goal();
    await say('That\'s all a servo understands. The length of a blink means an angle. 1.5 thousandths of a second is the middle.');
    ctx.fact('servoSignal');
    ctx.idea('Talking in pulses', 'You don\'t send a servo a number. You hold a wire on for a moment, and the length of that moment is the number.', 'pwm');

    await say('Try to push the lever away and it pushes back. It doesn\'t just go to an angle, it holds it. So how does it know where it is?');
    ctx.hush();
    await ctx.button('Turn the case to glass');
    ctx.sfx('whoosh');
    lab.open(true);
    ctx.shot({ target: lab.world([0.004, 0, 0.026]), dist: 0.66, az: -70, el: 26, dur: 1.4 });
    const tags = [['motor', 'Motor: fast and weak'], ['gears', 'Gears: slow and strong'], ['pot', 'Angle sensor'], ['board', 'Little brain']].map(([k, t]) => ctx.tag(() => lab.spot(k), t, 'big'));
    ctx.every((dt) => { lab.pulse = 1500 + 550 * Math.sin((lab.clock = (lab.clock || 0) + dt) * 0.9); s.value = lab.pulse; });
    await say('Look at that. A tiny motor, spinning like mad. It has speed and almost no strength.');
    await say('So it hands over to the [[gears]]. Each pair swaps some speed for strength. What crawls out at the end can hold a two-kilo bag of flour, five centimetres from the shaft.');
    await say('Under the shaft sits a sensor that measures the angle. And the little board asks one question all day: am I there yet? No? A bit more, then.');
    ctx.idea('It\'s a robot already', 'It senses its angle, compares it with what you asked, and moves. Sense, decide, act, in a box the size of a matchbox.', 'servo');
    tags.forEach((t) => t.remove());
    lab.open(false);
    p.close();

    // the strength test
    ctx.hush();
    await ctx.fade(1, 0.35);
    lab.layDown();
    lab.fixed = 1500;
    ctx.shot({ target: [0.05, 0, 0.41], dist: 1.6, az: 12, el: 5, dur: 0 });
    await ctx.fade(0, 0.5);
    ctx.every(() => { if (lab.fixed) lab.pulse = lab.fixed; });
    await say('Now the part that bites every beginner. On its side, lever level, with a weight on a string.');
    const q = ctx.panel('Beat the servo', 'Its maker promises 11 kg·cm at 6 volts.');
    q.slider({ label: 'Weight', min: 0, max: 5, step: 0.1, value: 0, format: (v) => `${v.toFixed(1)} kg`, onInput: (v) => { lab.kg = v; } });
    q.slider({ label: 'Distance from the shaft', min: 2, max: 12, step: 0.5, value: 4, format: (v) => `${v} cm`, onInput: (v) => { lab.cm = v; lab.setArm(); } });
    q.readout([{ label: 'Weight × distance', get: () => `${(lab.kg * lab.cm).toFixed(1)} kg·cm`, cls: () => (lab.kg * lab.cm > SERVO.kgcm ? 'bad' : '') }, { label: 'Servo', get: () => (lab.stalled ? 'losing' : lab.kg ? 'holding' : 'bored'), cls: () => (lab.stalled ? 'bad' : 'good') }]);
    ctx.task('Hang something heavy on it. Find the weight that wins.', 'Make it lose');
    await ctx.until(() => lab.stalled);
    ctx.sfx('fail');
    await ctx.wait(1);
    await say(`There. ${lab.kg.toFixed(1)} kilos at ${lab.cm} centimetres, and it gives up.`);
    await ctx.ask('Say it can just hold 2 kilos at 5 centimetres. You move the weight out to 10 centimetres. What can it hold now?', ['Still 2 kilos', '1 kilo', '4 kilos'], {
      answer: 1, why: 'Twice as far out, half the weight. That\'s why a door handle sits far from the hinge.',
    });
    ctx.idea('Turning force', 'What matters is weight times distance from the shaft. Engineers call it torque, and it decides how big a robot can be.', 'torque');
    ctx.fact('mg996r');
    await say('While it\'s stuck, by the way, it eats. A servo that can\'t move still pulls all the current it can, and turns it into heat.');
    ctx.fact('stall');
    q.close();

    // the same thing in the duck's knee
    ctx.hush();
    await ctx.fade(1, 0.35);
    lab.g.visible = false;
    ctx.sim.paused = false;
    view.group.visible = true;
    duck.reset();
    let deep = 0;
    const L = duck.legIds, kn = duck.sim.j('left_knee');
    duck.legs = (sim) => {
      for (const a of L) sim.d.ctrl[a] = sim.home[a];
      for (const side of ['left', 'right']) { sim.d.ctrl[sim.j(`${side}_knee`)] = 0.35 + 0.95 * deep; sim.d.ctrl[sim.j(`${side}_hip_pitch`)] = -0.175 - 0.475 * deep; sim.d.ctrl[sim.j(`${side}_ankle`)] = -0.175 - 0.475 * deep; }
    };
    ctx.follow(() => { const c = duck.sim.pos; return [c[0], c[1], 0.17]; });
    ctx.shot({ target: [0, 0, 0.17], dist: 1.25, az: 78, el: 6, dur: 0 });
    await ctx.fade(0, 0.5);
    const r = ctx.panel('Left knee', 'Read from the simulation as you move it.');
    let now = 0, max = 0;
    ctx.every(() => { now += (Math.abs(duck.sim.d.actuator_force[kn]) / KGCM - now) * 0.12; max = Math.max(max, deep); });
    r.slider({ label: 'Crouch', min: 0, max: 1, step: 0.01, value: 0, format: (v) => `${Math.round(v * 100)}%`, onInput: (v) => { deep = v; } });
    r.readout([{ label: 'The knee is holding', get: () => `${now.toFixed(1)} kg·cm` }, { label: 'I let it use at most', get: () => `${(duck.sim.hold[kn] / KGCM).toFixed(1)} kg·cm` }]);
    ctx.task('Same servo, back in the leg. Make {duck} crouch and watch the number.', 'Slide to 100%');
    await ctx.until(() => max > 0.95);
    await ctx.wait(1.4);
    await say('Do a half squat yourself and hold it. Feel your thighs? That\'s the same number climbing. The knee moves away from under the weight.');
    await say('I only trust the servo with about 60 percent of what the box promises. Makers measure on a good day.');
    ctx.note('A servo turns blinks into angles, and it can lift weight × distance up to its limit.');
    r.close();
    duck.say('ok');
    await say('That\'s one muscle. Let\'s go shopping for the rest.');
  },
};
