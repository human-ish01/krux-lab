import * as THREE from 'three';
import { WiringLab } from '../labs/wiring.js';
import { watchPointer } from '../labs/hand.js';
import { store } from '../store.js';

// everything that carries current, laid out on the table the way you would test it
const TABLE = [
  [['comp_battery_2x18650'], [-0.13, -0.17], 'Battery'], [['comp_switch_kcd1'], [0.02, -0.19], 'Switch'], [['comp_belly_bay'], [-0.16, 0], 'Converter, voice'],
  [['comp_esp32_devkit'], [-0.03, -0.03], 'ESP32'], [['comp_pca9685'], [-0.05, 0.12], 'Servo driver'], [['comp_imu_mpu6050'], [0.06, 0.07], 'Balance'], [['comp_pir_hcsr501'], [0.13, -0.08], 'Motion'], [['comp_speaker_40'], [-0.17, 0.15], 'Speaker'],
];

// the wires on the table: from, to, colour, and how far each one swings out
const WIRES = [
  [[-0.13, -0.14], [0.01, -0.19], '#dc2626', 0.02], [[0.0, -0.18], [-0.16, -0.03], '#dc2626', 0.03], [[-0.15, -0.14], [-0.17, -0.03], '#27272a', -0.02],
  [[-0.15, 0.02], [-0.07, 0.08], '#ea580c', 0.02], [[-0.16, 0.03], [-0.075, 0.095], '#27272a', 0.03], [[-0.14, -0.01], [-0.045, -0.05], '#dc2626', -0.02], [[-0.15, -0.01], [-0.04, -0.04], '#27272a', -0.03],
  [[-0.02, 0.0], [0.055, 0.065], '#0d9488', 0.02], [[-0.02, -0.005], [0.06, 0.063], '#2563eb', 0.03], [[-0.03, 0.0], [-0.03, 0.09], '#0d9488', 0.01], [[-0.025, 0.0], [-0.025, 0.09], '#2563eb', 0.018],
  [[-0.01, -0.01], [0.155, 0.075], '#0d9488', -0.03], [[-0.01, -0.015], [0.155, 0.08], '#2563eb', -0.045], [[0.12, -0.08], [-0.01, -0.04], '#7c3aed', 0.02], [[0.12, -0.085], [-0.045, -0.045], '#dc2626', 0.035], [[0.12, -0.075], [-0.04, -0.04], '#27272a', 0.005], [[-0.16, 0.03], [-0.17, 0.13], '#27272a', -0.02], [[-0.155, 0.03], [-0.165, 0.13], '#dc2626', -0.03],
];

export default {
  id: 'wires', title: 'Nerves', minutes: 10,
  logline: 'Power, ground, and one thin pair of wires that three parts share. Then the switch.',
  async run(ctx) {
    const { say, view, duck, stage } = ctx;
    view.group.visible = false;
    ctx.sim.paused = true;
    ctx.follow(null);
    const set = ctx.group(), tags = [];
    for (const [list, [x, y], name] of TABLE) {
      const m = view.model(list), g = new THREE.Group();
      g.add(m);
      if (list[0] === 'comp_pir_hcsr501' || list[0] === 'comp_speaker_40' || list[0] === 'comp_switch_kcd1') m.rotation.y = -Math.PI / 2;
      g.updateMatrixWorld(true);
      const b = new THREE.Box3().setFromObject(g);
      g.position.set(x, y, -b.min.z);
      set.add(g);
      tags.push([[x, y, b.max.z - b.min.z + 0.02], name]);
    }
    const eye = view.model(['comp_oled13']), S = view.boxes.comp_oled13.getCenter(new THREE.Vector3()), [lo, hi] = view.screenBox; // the display stands up, facing you
    const glow = new THREE.Mesh(new THREE.PlaneGeometry((hi[1] - lo[1]) / 1000, (hi[2] - lo[2]) / 1000), new THREE.MeshBasicMaterial({ map: duck.face.tex, toneMapped: false }));
    glow.position.set((hi[0] - S.x) / 1000 + 0.0003, ((lo[1] + hi[1]) / 2 - S.y) / 1000, ((lo[2] + hi[2]) / 2 - S.z) / 1000);
    glow.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0)));
    const stand = new THREE.Group();
    stand.add(eye, glow);
    stand.position.set(0.16, 0.08, 0.024);
    set.add(stand);
    const loom = new THREE.Group(); // appears once the reader has wired it
    for (const [a, b, colour, swing] of WIRES) {
      const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), n = [-dy / l, dx / l], at = (k, z) => new THREE.Vector3(a[0] + dx * k + n[0] * swing * Math.sin(k * Math.PI), a[1] + dy * k + n[1] * swing * Math.sin(k * Math.PI), z);
      const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([at(0, 0.012), at(0.12, 0.022), at(0.35, 0.004), at(0.65, 0.004), at(0.88, 0.022), at(1, 0.012)]), 40, 0.0011, 8), new THREE.MeshStandardMaterial({ color: colour, roughness: 0.5 }));
      m.castShadow = true;
      loom.add(m);
    }
    loom.visible = false;
    set.add(loom);
    duck.face.on = false;
    ctx.shot({ target: [-0.01, 0, 0.0], dist: 1.02, az: 18, el: 42, dur: 0 });
    ctx.music('curious');
    await ctx.title('Chapter 8', 'Nerves.', 'Red isn\'t ground.');
    const shown = tags.map(([at, n]) => ctx.tag(at, n));
    await say('Before anything goes inside a body, you lay it out on the table, wire it, and switch it on. If something\'s wrong, you want to find out here.');
    await say('Think of electricity as water. The battery is the pump, wires are the pipes. [[voltage|Voltage]] is how hard it pushes. [[current|Current]] is how much flows.');
    await say('And every pump needs a way back. That\'s [[ground]]: the return pipe that all the parts share. Forget it once and nothing works, and nothing tells you why.');
    ctx.hush();
    shown.forEach((t) => t.remove());

    const lab = new WiringLab(ctx);
    ctx.task('Join the pins that belong together. The battery gives 7.4 volts; the servos want 6. Wrong wires only cost you smoke in here, so go ahead and try one.', 'Drag pin to pin');
    await lab.round('power');
    ctx.fact('li');
    await say('That box in the middle is a [[buck|buck converter]]. It takes a push of 7.4 and hands out a steady 6. The big muscles eat straight from it.');
    ctx.task('The brain is a delicate eater, so it gets its own small converter.', 'Drag pin to pin');
    await lab.round('brain');
    ctx.fact('esp32');
    await say('Notice we fed 5 volts to the pin marked VIN and no other. The board turns it down to 3.3 for itself. On any of the thin pins, 5 volts would be the end of it.');
    ctx.task('Now the clever bit. The balance sensor, the servo driver and the display all need to talk to the brain. Wire the first one; I\'ll copy it for the other two.', 'Drag pin to pin');
    await lab.round('talk');
    await say('One pair of wires, three listeners. It works like a classroom: the brain calls a name, and only that one answers. [[i2c|Here\'s how that looks on the wire]].');
    ctx.task('Last table. A motion sensor that says yes or no, and a voice board. Careful with the voice board: one talks where the other one listens.', 'Drag pin to pin');
    await lab.round('senses');
    lab.close();
    loom.visible = true;
    if (lab.mistakes) await say(`${lab.mistakes === 1 ? 'One wire went' : `${lab.mistakes} wires went`} somewhere exciting. In a real shop each of those is a trip back to buy the part again.`);
    else await say('No smoke at all. Suspicious. Go back some time and connect plus to minus, you\'ve earned it.');

    await ctx.ask('Someone sends you a photo. Each servo\'s red wire goes to the servo supply, its yellow wire goes to the driver, and the servos won\'t move. The supply and the brain have separate grounds. What\'s wrong?', ['Nothing, that\'s correct', 'The grounds aren\'t joined', 'Red and yellow are swapped'], {
      answer: 1, why: 'A signal is a height, and height only means something from a shared floor. Join the grounds and it all wakes up.',
    });

    // the switch
    ctx.hush();
    ctx.shot({ target: [0.02, 0, 0.0], dist: 0.8, az: 6, el: 32, dur: 1.6 });
    ctx.music('silence');
    await ctx.button('Switch it on', 'Hold your breath.');
    ctx.sfx('click');
    await ctx.wait(0.5);
    ctx.sfx('power');
    duck.face.reset();
    duck.face.text = 'HELLO';
    await ctx.wait(1.1);
    duck.say('hello');
    await ctx.wait(1.1);
    duck.face.text = '';
    duck.gaze = null;
    const look = watchPointer(ctx);
    ctx.every(() => { const p = stage.pixel([0.16, 0.08, 0.03]), q = look(); const r = stage.pixel(q); duck.face.look = [Math.max(-1, Math.min(1, -(r[0] - p[0]) / 300)) * -1, Math.max(-1, Math.min(1, (r[1] - p[1]) / 260))]; duck.mood = 'happy'; });
    duck.mood = 'happy';
    ctx.music('wonder');
    await say('It\'s awake. No body, no legs. Just a heap of boards on a table, and it\'s already looking at you.');
    store.set('wired', true);
    ctx.note('All grounds joined. Servos get 6 V of their own. The brain\'s pins never see more than 3.6 V.');
    await say('We should give it somewhere to live.');
  },
};
