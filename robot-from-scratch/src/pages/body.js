import { src, duck, box, r1 } from './kit.js';

const KGCM = 0.0980665;
export const BODY = {
  servo: {
    title: 'Inside a servo', term: 'servo', eyebrow: 'Muscles · page 1',
    big: 'A servo is a motor that knows where it is.',
    diagram(d) {
      d.rect(120, 60, 400, 150); d.rect(150, 120, 90, 70, { fill: d.SOFT }); d.text(195, 162, 'motor', { size: 17 });
      d.circle(268, 104, 26); d.circle(320, 104, 62); d.circle(384, 104, 48); d.circle(442, 104, 70, { color: d.TEAL }); d.line(442, 68, 442, 26, { w: 6, color: d.TEAL }); d.line(442, 28, 560, 28, { w: 6, color: d.TEAL }); d.text(330, 52, 'gears', { size: 16 });
      d.rect(415, 158, 56, 30); d.text(443, 178, 'sensor', { size: 14 }); d.rect(262, 160, 130, 30); d.text(327, 180, 'little brain', { size: 15 });
      d.arrow(412, 173, 396, 173, { head: 8 }); d.arrow(258, 175, 244, 175, { head: 8 }); d.arrow(50, 175, 118, 175, { label: 'yellow wire', lx: 66, ly: 162, size: 15 });
    },
    body: [
      'Four things share the box. A small fast motor. Gears that slow it down and make it strong. A sensor on the shaft that measures the angle. And a little circuit that compares that angle with the one you asked for.',
      'If they differ, the circuit runs the motor. A big difference means full power, a small one means a gentle push. When they match, it stops, and starts again the moment anything moves the shaft. That\'s why it resists you.',
      'The price for this comfort: a hobby servo never tells you anything. You say "57 degrees" and hope. Dearer robots use motors that talk back.',
    ],
    example: (k) => `{Duck} has ${k.sim.joints.length} of them: 8 big MG996R in the legs, and 5 small ones for turning the legs, the neck and the head.`,
    seeAlso: ['pwm', 'gears', 'torque', 'feedback'],
  },
  gears: {
    title: 'Trading speed for strength', term: 'gears', eyebrow: 'Muscles · page 2',
    big: 'A small wheel turning a big one: slower, and stronger by exactly the same amount.',
    diagram(d) {
      const cog = (x, y, r, n, o) => { const p = []; for (let i = 0; i < n * 4; i++) { const a = (i / (n * 4)) * 2 * Math.PI, q = i % 4 < 2 ? r : r * 0.86; p.push([x + q * Math.cos(a), y + q * Math.sin(a)]); } d.poly(p, { ...o, rough: 0.5 }); d.circle(x, y, 10); };
      cog(200, 130, 38, 10, { color: d.TEAL }); cog(332, 130, 96, 25, {});
      d.turn(200, 130, 56, -2.6, -0.9, { color: d.TEAL, label: 'fast, weak', lx: 130, ly: 58 }); d.turn(332, 130, 112, 0.7, -0.4, { label: 'slow, strong', lx: 520, ly: 134 });
    },
    body: [
      'If the big wheel has five times as many teeth, it turns once for every five turns of the small one. And it pushes five times as hard. You never get both; the gears only let you choose.',
      'You use this on a bicycle. In the easy gear your legs spin fast and the wheel creeps up the hill.',
      'A little is lost to rubbing on the way, so in real life it\'s always a bit less than five.',
    ],
    tryIt: { inputs: [{ key: 'a', label: 'Teeth on the small wheel', min: 8, max: 40, step: 1, value: 10 }, { key: 'b', label: 'Teeth on the big wheel', min: 8, max: 60, step: 1, value: 50 }], compute: (v) => `<b>${(v.b / v.a).toFixed(1)}</b> times slower, and ${(v.b / v.a).toFixed(1)} times the turning force.${v.b < v.a ? ' Under one: now it\'s a sprinter, faster and weaker.' : ''}` },
    seeAlso: ['servo', 'torque'],
  },
  torque: {
    title: 'Turning force', term: 'torque', eyebrow: 'Muscles · page 3',
    big: 'How hard something twists depends on the weight, and on how far out it hangs.',
    diagram(d) {
      d.rect(60, 90, 90, 70); d.circle(120, 125, 26, { color: d.TEAL }); d.line(120, 125, 520, 125, { w: 5 });
      for (const [x, m] of [[270, '2 kg'], [470, '1 kg']]) { d.line(x, 128, x, 170); const w = m === '2 kg' ? 58 : 42; d.rect(x - w / 2, 170, w, w * 0.8, { fill: d.SOFT }); d.text(x, 240, m); }
      d.dim(120, 84, 270, 84, '5 cm'); d.dim(120, 46, 470, 46, '10 cm'); d.text(560, 131, 'same twist', { size: 16, color: d.TEAL });
    },
    body: ['Hold a full bottle close to your chest. Now hold it at arm\'s length. The bottle didn\'t change, but your shoulder would swear it did.', 'Shops give a servo\'s strength in kg·cm: how many kilos it can just hold at one centimetre from the shaft. At ten centimetres, divide by ten.'],
    formulas: [{ expr: 'T = m × d', legend: [['T', 'turning force, in kg·cm'], ['m', 'the weight that hangs there, in kg'], ['d', 'how far from the shaft, in cm, measured straight sideways']] }],
    example: (k) => { const a = k.sim.j('left_knee'), f = Math.abs(k.sim.d.actuator_force[a]) / KGCM; return `Right now the simulation says {duck}'s left knee is holding <b>${r1(f)} kg·cm</b>. I let it use up to ${r1(k.sim.hold[a] / KGCM)}, and the maker promises 11.`; },
    tryIt: { inputs: [{ key: 'm', label: 'Weight', min: 0.1, max: 5, step: 0.1, value: 1, format: (v) => `${v.toFixed(1)} kg` }, { key: 'd', label: 'Distance', min: 1, max: 20, step: 0.5, value: 8, format: (v) => `${v} cm` }], compute: (v) => `That's <b>${r1(v.m * v.d)} kg·cm</b>. An MG996R at 6 volts ${v.m * v.d > 11 ? 'would lose' : 'can hold it, on paper'}.` },
    notes: ['Engineers use newton metres instead. 1 N·m is about 10.2 kg·cm.'],
    seeAlso: ['gears', 'heavy', 'servo'],
  },
  joints: {
    title: 'Counting joints', term: 'joints', eyebrow: 'Body · page 1',
    big: 'Every motor adds one way to move. Engineers count them, and call them degrees of freedom.',
    diagram(d) {
      const { P } = duck(d, 200, 230, 210);
      for (const [p, n, y] of [[[0, 12], 'ankle', 214], [[-16, 42], 'knee', 178], [[6, 78], 'hip: three motors', 138], [[30, 130], 'neck, nod, turn', 78]]) { const q = P(...p); d.line(q[0] + 8, q[1], 380, y - 6, { color: d.TEAL, w: 1.3 }); d.text(388, y, n, { anchor: 'start', color: d.TEAL }); }
    },
    body: ['A leg needs enough joints to put its foot down where it wants, flat on the floor. {Duck} has five per leg: three at the hip, one knee, one ankle.', 'Joints stack. When the hip moves, the knee, the ankle and the foot all come along, so a small mistake at the top is a big one at the bottom.'],
    example: (k) => `${k.sim.joints.length} motors: 5 in each leg and 3 for the neck and head.`,
    seeAlso: ['servo', 'balance'],
  },
  bushing: {
    title: 'The quiet side of a joint', term: 'bushing', eyebrow: 'Body · page 2',
    big: 'One side of the joint is driven. The other side only has to follow, smoothly, and carry half the load.',
    diagram(d) {
      d.rect(210, 60, 220, 120, { fill: d.SOFT, gap: 12 }); d.text(320, 128, 'servo in its holder', { size: 16 });
      d.line(170, 30, 170, 220, { w: 6 }); d.line(470, 30, 470, 220, { w: 6 }); d.line(170, 30, 470, 30, { w: 6 });
      d.rect(178, 96, 30, 48, { color: d.TEAL, fill: d.TEAL }); d.text(100, 126, 'horn: drives', { size: 15, color: d.TEAL }); d.rect(432, 106, 32, 28, { color: d.RED, fill: d.RED }); d.line(480, 120, 500, 120, { w: 6 }); d.text(556, 104, 'bushing:', { size: 15, color: d.RED }); d.text(556, 124, 'follows', { size: 15, color: d.RED });
    },
    body: ['A bracket held on one side only would bend like a diving board. So it wraps round the servo and is held on both sides.', 'On the far side sits a small printed ring, a bushing. The bolt clamps the ring tight, and the bracket turns on the ring. If the bracket turned on the bolt itself, the thread would saw into the plastic.'],
    seeAlso: ['joints', 'fdm'],
  },
  balance: {
    title: 'Not falling over', term: 'balance', eyebrow: 'Body · page 3',
    big: 'A thing stands as long as its middle of weight is above its feet.',
    diagram(d) {
      d.ground(60, 290, 220); const a = duck(d, 170, 220, 170), p = a.P(-2, 88); d.circle(...p, 12, { color: d.TEAL, fill: d.TEAL, fillStyle: 'solid' }); d.line(p[0], p[1], p[0], 220, { color: d.TEAL, dash: [6, 5] });
      d.ground(350, 600, 220); const b = duck(d, 450, 220, 170, { tip: 0.42 }), q = b.P(-2, 88); d.circle(...q, 12, { color: d.RED, fill: d.RED, fillStyle: 'solid' }); d.line(q[0], q[1], q[0], 220, { color: d.RED, dash: [6, 5] });
      d.text(170, 250, 'over the foot: stands', { size: 15 }); d.text(480, 250, 'past the toes: falls', { size: 15, color: d.RED });
    },
    body: ['Every body has one point where you could balance it on a finger. Drop a line from it to the floor. If it lands between the feet, you\'re fine. If it lands outside, you\'re already falling.', 'A low point is hard to push outside, so heavy things like batteries go at the bottom.', 'Walking is stranger. It means falling forward on purpose and getting a foot there in time.'],
    example: (k) => { const s = k.sim, m = s.m, o = [0, 0, 0]; let t = 0; for (let b = 1; b < m.nbody; b++) { const w = m.body_mass[b]; t += w; for (let i = 0; i < 3; i++) o[i] += w * s.d.xipos[3 * b + i]; } return `{Duck} weighs ${t.toFixed(2)} kg in the simulation, and that point sits ${(100 * o[2] / t).toFixed(0)} cm above the ${s.tray >= 0 ? 'tray' : 'floor'}.`; },
    seeAlso: ['feedback', 'heavy'],
  },
  fdm: {
    title: 'How a print happens', term: '3D printing', eyebrow: 'Bones · page 1',
    big: 'From a shape on a screen to a thing in your hand, in four steps.',
    diagram(d) {
      d.poly([[40, 170], [40, 90], [80, 60], [120, 90], [120, 170]]); d.text(80, 210, '1. shape', { size: 16 });
      for (let i = 0; i < 9; i++) d.line(190, 170 - i * 12, 270, 170 - i * 12, { w: 1.4 }); d.text(230, 210, '2. slices', { size: 16 });
      d.rect(340, 60, 90, 116); d.lines([[352, 72], [418, 72], [418, 164], [352, 164], [352, 72]]); d.lines([[352, 92], [380, 72], [352, 120], [418, 76], [352, 148], [418, 104], [366, 164], [418, 130]], { color: d.SOFT, w: 1.2 }); d.text(385, 210, '3. a path per slice', { size: 16 });
      d.poly([[530, 40], [570, 40], [570, 86], [553, 106], [547, 106], [530, 86]]); for (let i = 0; i < 4; i++) d.line(510, 172 - i * 12, 595, 172 - i * 12, { w: 5, color: d.TEAL }); d.line(550, 108, 550, 132, { color: d.TEAL, w: 3 }); d.text(552, 210, '4. melt and draw', { size: 16 });
    },
    body: ['A program called a slicer cuts the shape into flat layers and works out a path for each one: the walls first, then the filling.', 'The printer melts plastic string and draws those paths, one on top of the other. Each layer is still warm when the next one lands, and the two stick.', 'Our printer is a Bambu Lab A1. Its bed is 256 mm on each side and its nozzle is 0.4 mm wide. ' + src('https://www.ifixit.com/Device/Bambu_Lab_A1', 'iFixit')],
    example: 'The settings for this duck:<br>Bones: PETG, 0.2 mm layers, 4 walls, 40% gyroid filling.<br>Covers: cream PLA, 3 walls, 15% filling.<br>Small rings and spacers: PETG, 0.1 mm layers, solid.<br>In all, about half a kilo of PETG and a kilo of PLA.',
    seeAlso: ['layers', 'overhang', 'plastics'],
  },
  layers: {
    title: 'The grain in a print', term: 'layers', eyebrow: 'Bones · page 2',
    big: 'A print splits between its layers, the way wood splits along the grain.',
    diagram(d) {
      for (let i = 0; i < 13; i++) d.line(130, 210 - i * 12 - (i > 6 ? 6 : 0), 190 + (i > 6 ? 8 : 0), 210 - i * 12 - (i > 6 ? 10 : 0), { w: 4, color: i > 6 ? d.RED : d.INK });
      d.arrow(60, 66, 120, 66, { label: 'push', ly: 54, dx: -4 }); d.text(170, 244, 'standing: snaps', { color: d.RED });
      for (let i = 0; i < 5; i++) d.line(340, 200 - i * 12, 580, 200 - i * 12, { w: 4, color: d.TEAL });
      d.arrow(460, 84, 460, 140, { label: 'push', lx: 495, ly: 108 }); d.text(460, 244, 'lying down: bends', { color: d.TEAL });
    },
    body: ['Along a layer you pull on unbroken strings of plastic. Between layers there\'s only the thin seam where warm met cooler. Pulled apart there, a print may have about 40 percent of its strength. ' + src('https://dbe.unibas.ch/en/research/core-facility-3d-print-lab/3d-printing/fdm-technology', 'University of Basel'), 'So before printing, ask which way the part will be bent, and lay it so that the layers run in that direction.'],
    example: '{Duck}\'s thighs, shins and neck are all printed lying on their front edge, for this reason.',
    seeAlso: ['overhang', 'fdm'],
  },
  overhang: {
    title: 'Drawing on air', term: 'overhangs', eyebrow: 'Bones · page 3',
    big: 'Each layer may lean out a little past the one below. Lean too far and it droops.',
    diagram(d) {
      const stack = (x, s, c) => { for (let i = 0; i < 10; i++) d.line(x + i * s, 204 - i * 13, x + 70 + i * s, 204 - i * 13, { w: 5, color: c }); };
      stack(60, 5, d.TEAL); stack(240, 12, d.TEAL); for (let i = 0; i < 6; i++) d.line(450, 204 - i * 13, 510, 204 - i * 13, { w: 5 }); d.curve([[512, 128], [545, 132], [575, 160], [590, 190]], { w: 5, color: d.RED });
      d.text(110, 240, 'steep: fine', { size: 16 }); d.text(320, 240, '45°: just fine', { size: 16 }); d.text(530, 240, 'flat: spaghetti', { size: 16, color: d.RED });
    },
    body: ['Up to about 45 degrees from upright, every new line still rests mostly on the one below. That\'s a safe rule of thumb; good printers manage more.', 'For anything flatter there are three ways out. Turn the part. Change the shape, for example a pointed roof instead of a flat one. Or let the printer build a little tower underneath that you snap off afterwards, called a support.', 'Supports waste plastic and leave scars, so you try the other two first.'],
    tryIt: { inputs: [{ key: 'a', label: 'Lean', min: 0, max: 90, step: 1, value: 30, format: (v) => `${v}° from upright` }], compute: (v) => { const o = 0.2 * Math.tan((Math.min(89, v.a) * Math.PI) / 180), k = Math.min(1, o / 0.42); return `With 0.2 mm layers each line sticks out ${o > 5 ? 'more than 5' : o.toFixed(2)} mm. ${k >= 1 ? '<b>Nothing under it at all.</b>' : `<b>${Math.round(100 * (1 - k))}%</b> of it still has something underneath.`}`; } },
    notes: ['Taking a printed line as 0.42 mm wide, a common setting for a 0.4 mm nozzle.'],
    seeAlso: ['layers', 'fdm'],
  },
  plastics: {
    title: 'Which plastic?', term: 'PLA and PETG', eyebrow: 'Bones · page 4',
    big: 'PLA is easy and pretty. PETG takes more heat and more knocks.',
    diagram(d) {
      d.line(100, 200, 560, 200, { w: 2 }); for (const [t, x] of [[20, 130], [40, 230], [60, 330], [80, 430]]) { d.line(x, 194, x, 206); d.text(x, 228, `${t} °C`, { size: 15, color: d.SOFT }); }
      d.arrow(305, 120, 305, 192, { label: 'PLA softens: 55', lx: 270, ly: 108 }); d.arrow(370, 70, 370, 192, { color: d.TEAL, label: 'PETG softens: 68', lx: 440, ly: 60 });
    },
    body: ['Those are the temperatures at which each starts to bend under load, measured by one maker on its own filament. ' + src('https://help.prusa3d.com/filament-material-guide', 'Prusa'), 'People often say PETG is "stronger". It depends on what you do to it. PLA is stiffer and can even carry more before it gives. PETG gives a little instead of cracking, its layers stick better, and it doesn\'t go soft next to a warm motor.'],
    example: 'Motors get warm, so {duck}\'s frame is PETG. The covers only have to look nice, so they\'re PLA.',
    seeAlso: ['fdm', 'layers'],
  },
};
