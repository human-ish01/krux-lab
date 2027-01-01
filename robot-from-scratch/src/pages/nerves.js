import { src, box, r1 } from './kit.js';

export const NERVES = {
  pwm: {
    title: 'Talking in pulses', term: 'pulses', eyebrow: 'Nerves · page 1',
    big: 'One wire, on or off. The message is how long it stays on.',
    diagram(d) {
      const row = (y, w, n, c) => { d.lines([[60, y], [90, y], [90, y - 40], [90 + w, y - 40], [90 + w, y], [330, y], [330, y - 40], [330 + w, y - 40], [330 + w, y], [480, y]], { color: c, w: 2.2, rough: 0.4 }); d.text(500, y - 12, n, { anchor: 'start', size: 16, color: c }); };
      row(70, 26, 'short: one way', d.INK); row(140, 48, 'middle', d.TEAL); row(210, 74, 'long: other way', d.INK); d.dim(90, 236, 330, 236, '20 ms, then again', { dy: 18 });
    },
    body: ['The servo waits for the wire to go high and starts counting. When it goes low, it stops. The count is the angle. 1.5 thousandths of a second is the middle.', 'Then nothing, until the next pulse 20 thousandths later. That\'s 50 pulses a second.', 'Why not send a number? Because this needs almost no electronics in the servo, and it still works on a noisy wire. The idea comes from model aeroplanes.'],
    example: 'Making 13 of these at once, perfectly on time, is dull work. So {duck}\'s brain hands it to a PCA9685, a chip that does nothing else, for up to 16 servos. ' + src('https://www.adafruit.com/product/815', 'Adafruit'),
    tryIt: { inputs: [{ key: 'p', label: 'Pulse', min: 500, max: 2500, step: 10, value: 1500, format: (v) => `${(v / 1000).toFixed(2)} ms` }], compute: (v) => `The driver counts to 4096 in every 20 ms, so this pulse is <b>${Math.round((v.p / 20000) * 4096)}</b> counts long. It's on ${((v.p / 20000) * 100).toFixed(1)}% of the time.` },
    seeAlso: ['servo', 'esp32'],
  },
  esp32: {
    title: 'The brain', term: 'ESP32', eyebrow: 'Nerves · page 2',
    big: 'A computer the size of a stamp. No screen, no keyboard, no apps. One program, for ever.',
    diagram(d) {
      d.rect(200, 50, 240, 150); d.rect(270, 80, 100, 90, { fill: d.SOFT, gap: 10 }); d.text(320, 130, 'chip');
      for (let i = 0; i < 8; i++) { d.line(200, 64 + i * 17, 184, 64 + i * 17); d.line(440, 64 + i * 17, 456, 64 + i * 17); }
      d.arrow(100, 100, 178, 100, { label: 'what it feels', lx: 104, ly: 86 }); d.arrow(462, 150, 545, 150, { label: 'what it does', lx: 536, ly: 136, color: d.TEAL }); d.text(320, 236, 'USB: how your program gets in', { size: 16, color: d.SOFT });
    },
    body: ['Your laptop runs hundreds of programs and shares its time between them. This runs yours and nothing else, so it\'s never late.', 'It goes up to 240 million ticks a second, with about half a megabyte to remember things in. A single phone photo wouldn\'t fit. ' + src('https://documentation.espressif.com/esp32_datasheet_en.pdf', 'Espressif'), 'The metal legs along the edge are pins. A program can make a pin high or low, or ask whether it is.'],
    notes: ['High means 3.3 volts here. More than 3.6 on a pin and the chip is damaged.'],
    seeAlso: ['setup', 'i2c', 'voltage'],
  },
  imu: {
    title: 'The inner ear', term: 'motion sensor', eyebrow: 'Nerves · page 3',
    big: 'Close your eyes and tip your head. You still know. So does this.',
    diagram(d) {
      d.rect(90, 60, 160, 130); d.circle(170, 160, 34, { color: d.TEAL, fill: d.TEAL }); d.spring(92, 160, 152, 4, 8); d.text(170, 226, 'a weight on springs', { size: 16 }); d.arrow(170, 82, 170, 136, { color: d.TEAL, label: 'down', lx: 204, ly: 108 });
      d.circle(450, 125, 110); d.turn(450, 125, 74, -2.4, -0.4, { color: d.TEAL }); d.text(450, 131, 'how fast?', { size: 16 }); d.text(450, 226, 'turning speed', { size: 16 });
    },
    body: ['It holds two sensors. One feels which way is down, like a weight on springs. The other feels how fast it\'s turning.', 'Each has a flaw. The weight gets confused when you shake it. The turning sensor drifts, a little every minute. Programs mix the two: the fast one for quick changes, the steady one to correct it.', 'In the real chip both are carved from silicon, smaller than a grain of rice.'],
    example: (k) => { const u = k.sim.up(), g = k.sim.sensor('gyro'); return `At this moment {duck} feels itself leaning <b>${(Math.acos(Math.min(1, u[2])) * 57.3).toFixed(1)}°</b> and turning at ${(Math.hypot(...g) * 57.3).toFixed(0)}° a second.`; },
    seeAlso: ['feedback', 'i2c'],
  },
  pir: {
    title: 'Noticing you', term: 'motion detector', eyebrow: 'Nerves · page 4',
    big: 'You glow. Not in a colour you can see, but in warmth, and this can see it.',
    diagram(d) {
      d.ellipse(110, 130, 80, 110); d.line(110, 78, 110, 182, { color: d.SOFT }); d.text(110, 214, 'two halves', { size: 16 });
      d.line(150, 110, 560, 30, { dash: [7, 6], color: d.SOFT }); d.line(150, 130, 600, 130, { dash: [7, 6], color: d.SOFT }); d.line(150, 150, 560, 230, { dash: [7, 6], color: d.SOFT });
      d.robot(400, 116, 80, { color: d.TEAL }); d.arrow(440, 90, 440, 180, { color: d.TEAL, label: 'you, walking by', lx: 520, ly: 100 });
    },
    body: ['Behind the white dome sits a sensor split in two halves. When a warm body crosses the view, one half warms up before the other. That difference is the signal. ' + src('https://learn.adafruit.com/pir-passive-infrared-proximity-motion-sensor/how-pirs-work', 'Adafruit'), 'Stand perfectly still and both halves see the same, so you vanish. That\'s why office lights go out on people who are thinking.', 'It answers yes or no, and nothing else. Not who, not where. For waking up, that\'s plenty.'],
    seeAlso: ['loop'],
  },
  voltage: {
    title: 'Push', term: 'voltage', eyebrow: 'Electricity · page 1',
    big: 'Voltage is how hard electricity is pushed. Every part is built for one push, and only one.',
    diagram(d) {
      const tank = (x, h, n, c) => { d.lines([[x, 40], [x, 200], [x + 90, 200], [x + 90, 40]]); d.rect(x + 3, 200 - h, 84, h, { color: c, fill: c }); d.curve([[x + 90, 190], [x + 112, 192], [x + 116 + h / 3, 214]], { color: c, w: 3 }); d.text(x + 45, 232, n, { size: 17 }); };
      tank(60, 146, '7.4 V battery', d.RED); tank(260, 118, '6 V servos', d.INK); tank(450, 64, '3.3 V brain', d.TEAL);
    },
    body: ['Picture a tank of water with a hole at the bottom. The higher the water, the harder it squirts. Height is voltage.', 'Give a part too little and it sulks: dim, slow, restarting. Give it too much and it\'s gone, usually without a sound.', 'A lithium cell isn\'t constant either. Full, it gives 4.2 volts. Mostly about 3.7. Below 3 it\'s empty, and going lower harms it. ' + src('https://learn.adafruit.com/li-ion-and-lipoly-batteries/voltages', 'Adafruit')],
    tryIt: { inputs: [{ key: 'v', label: 'Each cell', min: 2.8, max: 4.2, step: 0.05, value: 3.7, format: (v) => `${v.toFixed(2)} V` }], compute: (v) => `Two in a row give <b>${(2 * v.v).toFixed(1)} volts</b>. ${v.v < 3 ? 'Time to stop and charge.' : v.v > 4.1 ? 'Freshly charged.' : 'Somewhere in the middle.'}` },
    seeAlso: ['current', 'buck', 'battery'],
  },
  current: {
    title: 'Flow', term: 'current', eyebrow: 'Electricity · page 2',
    big: 'Voltage is the push. Current is how much comes through. A part takes only the current it needs, so the supply must be able to give the most.',
    diagram(d) {
      d.line(60, 100, 280, 100); d.line(60, 130, 280, 130); for (let i = 0; i < 4; i++) d.arrow(80 + i * 50, 115, 108 + i * 50, 115, { head: 7, w: 1.6 }); d.text(170, 170, 'brain: a trickle');
      d.line(350, 60, 590, 60); d.line(350, 170, 590, 170); for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) d.arrow(364 + i * 44, 80 + j * 24, 392 + i * 44, 80 + j * 24, { head: 7, w: 1.6, color: d.TEAL }); d.text(470, 210, 'eight stuck servos: a flood', { color: d.TEAL });
    },
    body: ['A supply that says "10 amps" doesn\'t force 10 amps into anything. It means it can give up to 10 before it gives in.', 'When it gives in, the voltage drops, the brain blinks out and restarts. That\'s the most common mystery in home robots: it works, until it moves.', 'Thin wires count as well. Too much flow through a thin wire makes it hot.'],
    tryIt: { inputs: [{ key: 'n', label: 'Big servos stuck at once', min: 0, max: 8, step: 1, value: 4 }, { key: 'a', label: 'Each one takes', min: 1.4, max: 2.5, step: 0.1, value: 2.5, format: (v) => `${v.toFixed(1)} amps` }], compute: (v) => `<b>${r1(v.n * v.a)} amps</b>. ${v.n * v.a > 10 ? 'More than a 10 amp converter gives. Luckily all eight never stick at once for long.' : 'A 10 amp converter can feed that.'}` },
    notes: ['1.4 amps is what the servo\'s maker says; 2.5 is what shops say. Plan for the bigger number.'],
    seeAlso: ['voltage', 'buck'],
  },
  ground: {
    title: 'The shared floor', term: 'ground', eyebrow: 'Electricity · page 3',
    big: '"3.3 volts" means 3.3 above something. Ground is that something, and everyone has to agree on it.',
    diagram(d) {
      d.line(60, 200, 290, 200, { w: 3, color: d.TEAL }); d.rect(80, 140, 50, 60); d.rect(210, 140, 50, 60); d.arrow(145, 196, 145, 112, { label: '3.3', lx: 168, ly: 130 }); d.arrow(196, 112, 196, 196); d.text(175, 232, 'same floor: understood', { size: 16, color: d.TEAL });
      d.line(360, 200, 460, 200, { w: 3 }); d.line(500, 130, 600, 130, { w: 3, color: d.RED }); d.rect(380, 140, 50, 60); d.rect(530, 70, 50, 60); d.arrow(445, 196, 445, 112, { label: '3.3?', lx: 474, ly: 116 }); d.text(480, 232, 'two floors: nonsense', { size: 16, color: d.RED });
    },
    body: ['If I say "the shelf is two metres high" and we stand on different floors, you\'ll look in the wrong place. Signals have the same trouble.', 'So all the minus wires are joined: battery, converters, brain, driver, sensors. It\'s called ground, GND on the boards, and the wire is black by habit.', 'It\'s also the way back. Electricity goes round, never one way. Without a return path nothing flows at all.'],
    notes: ['When something is wired "exactly right" and does nothing, check ground first.'],
    seeAlso: ['voltage', 'i2c'],
  },
  buck: {
    title: 'Turning the push down', term: 'buck converter', eyebrow: 'Electricity · page 4',
    big: 'It opens and closes a tap, very fast, so that on average less push comes through.',
    diagram(d) {
      d.lines([[60, 190], [60, 70], [110, 70], [110, 190], [140, 190], [140, 70], [190, 70], [190, 190], [220, 190], [220, 70], [270, 70], [270, 190]], { rough: 0.4 }); d.text(165, 226, 'open, shut, open, shut'); d.text(165, 52, '7.4', { size: 16, color: d.SOFT });
      d.arrow(300, 130, 366, 130, { label: 'smooth it', ly: 114 }); d.curve([[390, 94], [430, 92], [480, 95], [530, 92], [590, 94]], { color: d.TEAL, w: 3 }); d.line(390, 190, 590, 190, { color: d.SOFT }); d.text(490, 226, 'a steady 6', { color: d.TEAL });
    },
    body: ['A coil and a capacitor smooth the bursts into a steady flow, the way a heavy wheel keeps turning between kicks.', 'Hardly anything is wasted. Good ones pass on 85 to 95 percent. ' + src('https://www.pololu.com/product/2851', 'Pololu'), 'Servos start and stop with a jerk, so you also put a fat capacitor across their supply. It\'s a small bucket next to the tap, for the moment when everyone drinks at once.'],
    example: '{Duck} has two: one set to 6.0 volts for the thirteen servos, able to give 10 amps or more, and a small 5 volt one for the brain and the voice.',
    seeAlso: ['voltage', 'current'],
  },
  battery: {
    title: 'The food', term: 'battery', eyebrow: 'Electricity · page 5',
    big: 'Lithium cells hold a lot for their weight. Treat them like a pan of hot oil: useful, fine, never careless.',
    diagram(d) {
      for (const y of [70, 150]) { d.rect(120, y, 260, 56); d.rect(380, y + 18, 12, 20, { fill: d.INK, fillStyle: 'solid' }); d.text(250, y + 34, '18650: 3.7 V'); }
      d.lines([[392, 98], [430, 98], [430, 134], [90, 134], [90, 178], [120, 178]]); d.arrow(392, 178, 500, 178, { label: '7.4 V', lx: 520, ly: 166 }); d.arrow(118, 98, 60, 98, { label: '−', lx: 48, ly: 92 });
    },
    body: ['18 millimetres across, 65 long: that\'s where the name 18650 comes from. Two in a row add their push.', 'Three rules. Never join plus to minus. Always use a protection board; it cuts the power when a cell is too full, too empty, or giving too much. And charge it where you can see it.'],
    seeAlso: ['voltage', 'buck'],
  },
  i2c: {
    title: 'The classroom wire', term: 'I2C', eyebrow: 'Nerves · page 5',
    big: 'Two wires, many parts. Each part has a number, and answers only when that number is called.',
    diagram(d) {
      box(d, 40, 60, 110, 120, 'brain'); d.line(150, 90, 600, 90, { color: d.TEAL, w: 2.4 }); d.line(150, 120, 600, 120, { w: 2.4 }); d.text(610, 84, 'SDA', { size: 14, anchor: 'end', color: d.TEAL }); d.text(610, 138, 'SCL', { size: 14, anchor: 'end' });
      for (const [x, n, a] of [[200, 'balance', '0x68'], [330, 'servos', '0x40'], [460, 'display', '0x3C']]) { d.line(x + 40, 90, x + 40, 170, { color: d.TEAL }); d.line(x + 60, 120, x + 60, 170); d.rect(x, 170, 100, 44); d.text(x + 50, 190, n, { size: 16 }); d.text(x + 50, 207, a, { size: 13, color: d.SOFT }); }
    },
    body: ['One wire carries the bits (SDA). The other ticks, so everybody reads at the same moment (SCL).', 'The brain says: "0x68, how far are you leaning?" All three hear it. Only the balance sensor has that number, so only it replies.', 'Two parts with the same number would both answer at once. That\'s why boards let you change theirs with a drop of solder.'],
    notes: ['0x68 is a number written the way programmers like it. It\'s 104.'],
    seeAlso: ['uart', 'ground'],
  },
  uart: {
    title: 'Mouth to ear', term: 'serial', eyebrow: 'Nerves · page 6',
    big: 'Two parts, two wires. What one says, the other must hear. So the wires cross.',
    diagram(d) {
      box(d, 60, 60, 150, 140, 'voice board'); box(d, 430, 60, 150, 140, 'brain');
      d.text(222, 92, 'TX', { size: 14, anchor: 'start' }); d.text(222, 182, 'RX', { size: 14, anchor: 'start' }); d.text(418, 92, 'RX', { size: 14, anchor: 'end' }); d.text(418, 182, 'TX', { size: 14, anchor: 'end' });
      d.arrow(212, 100, 426, 100, { color: d.TEAL, label: '"somebody said hello"', ly: 122, size: 16 }); d.arrow(428, 162, 214, 162, { label: '"chirp, please"', ly: 154, size: 16 });
    },
    body: ['TX means "I transmit", RX means "I receive". Everybody connects TX to TX the first time. Nothing breaks, nothing works.', 'Both sides must also speak at the same speed. {Duck}\'s voice board and brain have agreed on 115,200 bits a second.'],
    seeAlso: ['i2c'],
  },
  solder: {
    title: 'A good joint', term: 'solder', eyebrow: 'Hot metal',
    big: 'Solder goes where the heat is. So heat the two things you want to join.',
    diagram(d) {
      const pin = (x) => d.rect(x - 5, 60, 10, 150, { fill: d.SOFT }), pad = (x) => d.line(x - 60, 180, x + 60, 180, { w: 6 });
      pin(120); pad(120); d.path('M76 178 C100 172 110 130 114 96 L126 96 C130 130 140 172 164 178 Z', { color: d.TEAL, fill: d.TEAL }); d.text(120, 236, 'good: a volcano', { size: 16, color: d.TEAL });
      pin(320); pad(320); d.circle(334, 152, 52, { color: d.RED, fill: d.RED }); d.text(320, 236, 'cold: a ball', { size: 16, color: d.RED });
      pin(520); pad(520); d.ellipse(520, 140, 118, 92, { color: d.RED, fill: d.RED }); d.text(520, 236, 'too much', { size: 16, color: d.RED });
    },
    body: ['1. Iron on the pin and the pad, both at once. 2. Count to two. 3. Feed solder into the corner where they meet, not onto the iron. 4. Solder away. 5. Iron away. Don\'t breathe on it. ' + src('https://www.ifixit.com/News/6864/how-to-solder', 'iFixit has a lovely guide'), 'Ordinary 60/40 solder is fully melted by 190 °C. The iron is set much hotter, around 330 to 370, because the metal drinks the heat.', 'Open a window. Wash your hands afterwards. Put the iron back in its stand every single time.'],
    notes: ['Flux is the sticky stuff inside the solder. It eats the rust-like skin off the metal so the solder can grip. That\'s the part that smokes.'],
    seeAlso: ['ground', 'current'],
  },
};
