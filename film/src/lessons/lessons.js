// The physics pages. Written for a curious 13-year-old: everyday intuition first,
// then a drawing, then the formula with every symbol explained, then Tara's real
// numbers. Model numbers are read live from the simulation; nothing is typed in
// by hand except physical constants (g on Earth, the Moon, Mars, Jupiter).
//
// Each lesson: { title, term, eyebrow, big, body[], diagram(d, v), formulas[{expr, legend}],
//                example(sim), tryIt{inputs[], compute(vals, sim), diagram?}, notes[], seeAlso[] }

const G = 9.81; // m/s², standard gravity on Earth
const r1 = (x) => (Math.round(x * 10) / 10).toLocaleString('en-US');
const r0 = (x) => Math.round(x).toLocaleString('en-US');
const r2 = (x) => x.toFixed(2);
const mass = (sim) => sim.totalMass();
const knee = (sim) => sim.actuatorId('left_knee_joint');

export const LESSONS = {
  // -------------------------------------------------------------------------------
  weight: {
    title: 'Mass and weight',
    term: 'weight',
    eyebrow: 'Physics · page 1',
    big: 'Mass is how much stuff something is made of. Weight is how hard gravity pulls on that stuff.',
    diagram(d) {
      d.ground(120, 520, 220);
      d.robot(320, 220, 170);
      d.circle(320, 132, 10, { fill: d.TEAL, color: d.TEAL, fillStyle: 'solid' });
      d.arrow(320, 140, 320, 210, { color: d.TEAL, label: 'gravity pulls down (weight)', lx: 440, ly: 182 });
      d.arrow(298, 248, 298, 224, { label: '', w: 2 });
      d.arrow(342, 248, 342, 224, { w: 2 });
      d.text(320, 258, 'the floor pushes back up', { size: 16, color: d.SOFT });
    },
    body: [
      'Mass is measured in kilograms. It stays the same wherever you take it: on Earth, on the Moon, in space.',
      'Weight is a force, so it is measured in newtons. On Earth, gravity pulls on every kilogram with about 9.81 newtons. On the Moon it pulls with only 1.62 newtons per kilogram, so the same robot weighs about a sixth as much there.',
      'When Tara stands still, she does not sink into the floor because the floor pushes back up on her feet with exactly her weight.',
    ],
    formulas: [
      {
        expr: 'W = m × g',
        legend: [
          ['W', 'weight, in newtons (N)'],
          ['m', 'mass, in kilograms (kg)'],
          ['g', 'how hard gravity pulls each kilogram: 9.81 N/kg on Earth'],
        ],
      },
    ],
    example: (sim) => {
      const m = mass(sim);
      let live = '';
      try {
        const n = sim.floorContacts().reduce((s, c) => s + c.normal, 0);
        if (n > 1) live = ` Right now, in the simulation, the floor is pushing up on her feet with <b>${r0(n)} N</b>.`;
      } catch {}
      return `<p>Tara's mass, added up from all 30 parts in her model file: <b>${r2(m)} kg</b>. Her weight on Earth: ${r2(m)} × 9.81 ≈ <b>${r0(m * G)} N</b>.${live}</p>`;
    },
    tryIt: {
      inputs: [{ key: 'g', label: 'Gravity', min: 0, max: 25, step: 0.01, value: 9.81, format: (v) => `${v.toFixed(2)} N/kg` }],
      compute: (v, sim) => {
        const places = [['Moon', 1.62], ['Mars', 3.71], ['Earth', 9.81], ['Jupiter', 24.79]];
        const near = places.find(([, g]) => Math.abs(g - v.g) < 0.06);
        return `Tara would weigh <b>${r0(mass(sim) * v.g)} N</b>${near ? ` (that's ${near[0]})` : ''}. Her mass is still ${r2(mass(sim))} kg.`;
      },
    },
    notes: ['Gravity values for other worlds are surface gravity: Moon 1.62, Mars 3.71, Jupiter 24.79 N/kg.'],
    seeAlso: ['force', 'com'],
  },

  // -------------------------------------------------------------------------------
  force: {
    title: 'Force',
    term: 'force',
    eyebrow: 'Physics · page 2',
    big: 'A force is a push or a pull. Forces are what change the way things move.',
    diagram(d) {
      d.ground(80, 560, 210);
      d.rect(250, 130, 120, 80, { fill: d.SOFT });
      d.text(310, 178, 'm', { size: 26 });
      d.arrow(140, 170, 240, 170, { label: 'F (your push)', ly: 155 });
      d.arrow(390, 110, 500, 110, { color: d.TEAL, label: 'a (it speeds up)', ly: 95 });
    },
    body: [
      'We measure force in newtons (N). One newton is about the weight of a small apple, about 100 grams, sitting on your hand.',
      'If nothing pushes or pulls on something, it keeps doing what it was already doing: sitting still, or sliding along at the same speed. A push makes it speed up, slow down or change direction.',
      'The heavier the thing, the bigger the push you need to change its motion by the same amount. Pushing a bicycle is easy. Pushing a car takes a lot more force for the same change.',
    ],
    formulas: [
      {
        expr: 'F = m × a',
        legend: [
          ['F', 'the total force (all pushes and pulls added up), in newtons'],
          ['m', 'mass, in kilograms'],
          ['a', 'acceleration: how quickly the speed changes, in m/s²'],
        ],
      },
    ],
    example: (sim) => {
      const m = mass(sim);
      return `<p>To make Tara's whole body (${r2(m)} kg) gain 1 m/s of speed every second, the total force on her must be ${r2(m)} × 1 ≈ <b>${r0(m)} N</b>, on top of the force that holds her up against gravity.</p>`;
    },
    tryIt: {
      inputs: [{ key: 'F', label: 'Extra force on Tara', min: 0, max: 400, step: 1, value: 100, format: (v) => `${v} N` }],
      compute: (v, sim) => `She would speed up by <b>${r2(v.F / mass(sim))} m/s every second</b>.`,
    },
    seeAlso: ['weight', 'motion', 'torque'],
  },

  // -------------------------------------------------------------------------------
  torque: {
    title: 'Torque: a turning push',
    term: 'torque',
    eyebrow: 'Physics · page 3',
    big: 'Torque is a force that makes something turn. It depends on how hard you push and how far from the pivot you push.',
    diagram(d) {
      d.circle(140, 150, 26, { fill: d.INK, fillStyle: 'solid' });
      d.text(140, 196, 'pivot (a joint)', { size: 16, color: d.SOFT });
      d.rect(140, 142, 360, 16);
      d.arrow(480, 70, 480, 138, { label: 'F', lx: 500, ly: 100 });
      d.dim(140, 225, 480, 225, 'r: distance from the pivot', { dy: 22 });
      d.turn(140, 150, 70, -2.4, -0.9, { color: d.TEAL, label: 'τ', lx: 196, ly: 70 });
    },
    body: [
      'Try opening a door by pushing right next to its hinges. It barely moves. Push the same amount at the handle, far from the hinges, and it swings open. Same push, more turning. That turning effect is torque.',
      'Every joint in Tara is a pivot. So her motors do not really make forces: they make torques, turning one part of her body against the next.',
      'Torque is measured in newton-metres (N·m): newtons multiplied by metres.',
    ],
    formulas: [
      {
        expr: 'τ = F × r',
        legend: [
          ['τ', '"tau": the torque, in newton-metres (N·m)'],
          ['F', 'the force, in newtons'],
          ['r', 'distance from the pivot to where the force acts, in metres (measured at right angles to the push)'],
        ],
      },
    ],
    example: (sim) => {
      const lim = sim.orig.forcerange[2 * knee(sim) + 1];
      return `<p>Tara's knee motor can turn with at most <b>${r0(lim)} N·m</b> (from her model file). That is like hanging a ${r0(lim / G)} kg bag one metre from her knee, or a ${r0((2 * lim) / G)} kg bag half a metre away. A wrist motor, by comparison, manages only ${r0(sim.orig.forcerange[2 * sim.actuatorId('left_wrist_pitch_joint') + 1])} N·m.</p>`;
    },
    tryIt: {
      inputs: [
        { key: 'F', label: 'Force', min: 0, max: 600, step: 5, value: 200, format: (v) => `${v} N` },
        { key: 'r', label: 'Distance from pivot', min: 0.05, max: 1, step: 0.01, value: 0.4, format: (v) => `${r2(v)} m` },
      ],
      compute: (v, sim) => {
        const t = v.F * v.r;
        const lim = sim.orig.forcerange[2 * knee(sim) + 1];
        return `Torque = ${v.F} × ${r2(v.r)} = <b>${r1(t)} N·m</b>. ${t > lim ? `More than her knee motor can give (${r0(lim)} N·m): the knee would give way.` : `Her knee motor could hold that (limit ${r0(lim)} N·m).`}`;
      },
    },
    seeAlso: ['force', 'stiffness', 'radians'],
  },

  // -------------------------------------------------------------------------------
  radians: {
    title: 'Angles in radians',
    term: 'radians',
    eyebrow: 'Physics · page 4',
    big: 'Robots measure angles in radians. Half a turn is π radians, about 3.14. One radian is about 57.3°.',
    diagram(d) {
      const cx = 220;
      const cy = 140;
      const R = 90;
      d.circle(cx, cy, 2 * R, { color: d.SOFT });
      d.line(cx, cy, cx + R, cy);
      d.line(cx, cy, cx + R * Math.cos(-1), cy + R * Math.sin(-1));
      d.turn(cx, cy, R, 0, -1, { color: d.TEAL, w: 3 });
      d.text(cx + 58, cy - 92, 'arc = r', { color: d.TEAL });
      d.text(cx + 48, cy + 22, 'r');
      d.text(cx + 30, cy - 8, '1 rad', { size: 16 });
      d.text(470, 110, '180° = π rad ≈ 3.14 rad', { size: 20 });
      d.text(470, 150, '360° = 2π rad ≈ 6.28 rad', { size: 20 });
    },
    body: [
      'Walk along the edge of a circle for a distance equal to its radius. The angle you have turned through, seen from the centre, is one radian. It sounds odd, but it keeps the maths of turning simple, so physics engines like MuJoCo use it.',
      'In this film the numbers on screen are usually shown in degrees, because degrees are easier to picture. Inside the simulator, everything is radians.',
    ],
    formulas: [
      {
        expr: 'degrees = radians × 180 ÷ π',
        legend: [['π', '"pi", about 3.1416']],
      },
    ],
    example: (sim) => {
      const [lo, hi] = sim.jointRange[knee(sim)];
      return `<p>Tara's knee is allowed to move from <b>${r2(lo)}</b> to <b>${r2(hi)}</b> radians. In degrees: ${r0((lo * 180) / Math.PI)}° (very slightly backwards) to ${r0((hi * 180) / Math.PI)}° (fully bent).</p>`;
    },
    tryIt: {
      inputs: [{ key: 'rad', label: 'Angle', min: 0, max: 6.28, step: 0.01, value: 1, format: (v) => `${r2(v)} rad` }],
      compute: (v) => `= <b>${r1((v.rad * 180) / Math.PI)}°</b>`,
      diagram(d, v) {
        const cx = 320;
        const cy = 130;
        const R = 90;
        d.circle(cx, cy, 2 * R, { color: d.SOFT, rough: 0.6 });
        d.line(cx, cy, cx + R, cy);
        d.line(cx, cy, cx + R * Math.cos(-v.rad), cy + R * Math.sin(-v.rad));
        if (v.rad > 0.05) d.turn(cx, cy, 40, 0, -v.rad, { color: d.TEAL });
      },
    },
    seeAlso: ['torque'],
  },

  // -------------------------------------------------------------------------------
  stiffness: {
    title: 'Stiffness: the spring inside a motor',
    term: 'stiffness',
    eyebrow: 'Physics · page 5',
    big: "Tara's motors act like springs: the further a joint is from where it should be, the harder the motor pushes it back.",
    diagram(d) {
      d.line(90, 80, 90, 200, { w: 3 });
      for (let y = 86; y < 200; y += 14) d.line(90, y, 78, y + 10, { w: 1, color: d.SOFT });
      d.spring(90, 140, 330, 8, 14);
      d.rect(330, 105, 80, 70, { fill: d.SOFT });
      d.line(270, 215, 270, 95, { dash: [6, 6], color: d.SOFT });
      d.text(270, 235, 'where it should be', { size: 15, color: d.SOFT });
      d.dim(270, 88, 330, 88, 'x (the error)', { dy: -10 });
      d.arrow(470, 140, 420, 140, { color: d.TEAL, label: 'pulls back', lx: 520, ly: 146 });
    },
    body: [
      'Stretch a spring a little and it pulls back gently. Stretch it twice as far and it pulls back twice as hard. That rule is called Hooke\'s law.',
      'Each of Tara\'s motors is given a target angle. The gap between where the joint is and where it should be is called the error. The motor turns back with a torque in proportion to that error. The number that says "how hard per radian of error" is the stiffness.',
      'High stiffness: a stiff, strong spring. Low stiffness: a floppy one.',
    ],
    formulas: [
      {
        expr: 'τ = k<sub>p</sub> × (θ<sub>target</sub> − θ)',
        legend: [
          ['τ', 'torque the motor makes, N·m'],
          ['k<sub>p</sub>', 'stiffness, in N·m for every radian of error'],
          ['θ<sub>target</sub>', '"theta target": the angle the joint should be at'],
          ['θ', 'the angle it is actually at'],
        ],
      },
    ],
    example: (sim) => {
      const kp = sim.defaultKp[knee(sim)];
      return `<p>In her model file every motor starts with k<sub>p</sub> = <b>${r0(kp)}</b> N·m per radian. If her knee is 0.1 radian (about 6°) short of its target, the motor pushes with ${r0(kp)} × 0.1 = <b>${r0(kp * 0.1)} N·m</b>.</p>`;
    },
    tryIt: {
      inputs: [
        { key: 'err', label: 'Error', min: 0, max: 30, step: 0.5, value: 6, format: (v) => `${v}°` },
        { key: 'kp', label: 'Stiffness k<sub>p</sub>', min: 0, max: 1000, step: 10, value: 500, format: (v) => `${v}` },
      ],
      compute: (v, sim) => {
        const t = v.kp * ((v.err * Math.PI) / 180);
        const lim = sim.orig.forcerange[2 * knee(sim) + 1];
        return `The knee motor would ask for <b>${r1(t)} N·m</b>. ${t > lim ? `But it can only give ${r0(lim)} N·m, so it gives that and no more.` : ''}`;
      },
    },
    seeAlso: ['damping', 'pd', 'torque'],
  },

  // -------------------------------------------------------------------------------
  damping: {
    title: 'Damping: the brake',
    term: 'damping',
    eyebrow: 'Physics · page 6',
    big: 'A spring on its own bounces back and forth for a long time. Damping is a brake that pushes against speed, so the bouncing dies away.',
    diagram(d) {
      // two sketches of a joint let go from an error: without and with damping
      d.line(60, 130, 600, 130, { color: d.SOFT, w: 1 });
      d.text(70, 40, 'no brake', { anchor: 'start', size: 16 });
      d.text(70, 250, 'with a brake', { anchor: 'start', size: 16, color: d.TEAL });
      d.curve(response(0.03).map(([t, x]) => [60 + t * 180, 130 - x * 70]), { w: 1.8 });
      d.curve(response(0.45).map(([t, x]) => [60 + t * 180, 130 - x * 70]), { color: d.TEAL, w: 2.6 });
      d.text(600, 150, 'time →', { anchor: 'end', size: 15, color: d.SOFT });
    },
    body: [
      'Push down on the corner of a car and let go. It rises once and stops. That is the shock absorber at work. It does not care where the car is, only how fast it is moving, and it always pushes against that movement.',
      'Tara\'s motors do the same. The faster a joint is turning, the harder the motor brakes it. That brake is the damping.',
    ],
    formulas: [
      {
        expr: 'τ<sub>brake</sub> = − k<sub>d</sub> × ω',
        legend: [
          ['k<sub>d</sub>', 'damping: how strong the brake is'],
          ['ω', '"omega": how fast the joint is turning, in radians per second'],
          ['−', 'the minus sign: the brake always pushes against the motion'],
        ],
      },
    ],
    example: (sim) => {
      const kd = sim.defaultKd[knee(sim)];
      return `<p>Her knee's damping in the model file is k<sub>d</sub> ≈ <b>${r1(kd)}</b>. If the knee is turning at 2 radians per second (about a third of a turn per second), the brake pushes back with ${r1(kd)} × 2 ≈ <b>${r0(kd * 2)} N·m</b>.</p>`;
    },
    tryIt: {
      inputs: [{ key: 'z', label: 'Brake strength', min: 0, max: 1.6, step: 0.01, value: 0.2, format: (v) => (v < 0.05 ? 'almost none' : v < 0.9 ? 'some' : v < 1.1 ? 'just enough' : 'a lot') }],
      compute: (v) =>
        v.z < 0.9
          ? 'It overshoots and swings back and forth before settling.'
          : v.z < 1.1
            ? 'It settles as fast as it can without overshooting. Engineers call this "critically damped".'
            : 'No overshoot, but it creeps back slowly: too much brake.',
      diagram(d, v) {
        d.line(40, 130, 600, 130, { color: d.SOFT, w: 1, rough: 0.4 });
        d.curve(response(v.z).map(([t, x]) => [40 + t * 186, 130 - x * 80]), { color: d.TEAL, w: 2.4, rough: 0.5 });
      },
    },
    notes: ['The curves are a real calculation: a spring and brake started 1 unit away from target, step by step.'],
    seeAlso: ['stiffness', 'pd'],
  },

  // -------------------------------------------------------------------------------
  pd: {
    title: 'The motor rule: spring plus brake',
    term: 'motor rule',
    eyebrow: 'Control · page 7',
    big: 'Every one of Tara\'s 29 motors follows the same simple rule, hundreds of times a second: push toward the target, brake against speed, never more than the limit.',
    diagram(d) {
      d.rect(40, 100, 120, 56);
      d.text(100, 134, 'target θ', { size: 17 });
      d.arrow(160, 128, 230, 128);
      d.circle(250, 128, 38);
      d.text(250, 134, '−', { size: 22 });
      d.arrow(269, 128, 330, 128);
      d.rect(330, 96, 130, 64);
      d.text(395, 124, 'motor', { size: 17 });
      d.text(395, 146, 'spring + brake', { size: 14, color: d.SOFT });
      d.arrow(460, 128, 530, 128, { label: 'torque', ly: 116 });
      d.rect(530, 100, 80, 56);
      d.text(570, 134, 'joint', { size: 17 });
      d.lines([[570, 156], [570, 215], [250, 215], [250, 147]], { color: d.TEAL, w: 2 });
      d.arrow(250, 170, 250, 149, { color: d.TEAL });
      d.text(410, 238, 'the sensor reports the real angle and speed back', { size: 15, color: d.TEAL });
    },
    body: [
      'Engineers call this PD control. P is for proportional: the spring part, which grows in proportion to the error. D is for derivative: the brake part. "Derivative" is the maths word for "how fast something is changing".',
      'The rule never plans ahead. It only reacts to the error right now. That is why a robot needs something smarter on top of it to balance or jump: a brain that keeps choosing new targets.',
    ],
    formulas: [
      {
        expr: 'τ = k<sub>p</sub>(θ<sub>target</sub> − θ) − k<sub>d</sub>ω',
        legend: [
          ['then', 'the torque is cut to the motor\'s limit if it asks for more'],
        ],
      },
    ],
    example: (sim) => {
      const k = knee(sim);
      const a = sim.jointAngle(k);
      const tgt = sim.d.ctrl[k];
      const w = sim.jointVel(k);
      const kp = sim.kp[k];
      const kd = sim.kd[k];
      const ask = kp * (tgt - a) - kd * w;
      const lim = sim.forceLimit(k);
      // four decimals so the printed sum matches the printed answer
      const n = (x) => (x < 0 ? '−' : '') + Math.abs(x).toFixed(4);
      return `<p>Her left knee, right now: target ${n(tgt)} rad, angle ${n(a)} rad, turning at ${n(w)} rad/s, k<sub>p</sub> = ${r0(kp)}, k<sub>d</sub> = ${r1(kd)}.<br>τ = ${r0(kp)} × (${n(tgt)} − (${n(a)})) − ${r1(kd)} × (${n(w)}) ≈ <b>${r1(ask)} N·m</b>${Math.abs(ask) > lim ? `, cut to the ${r0(lim)} N·m limit` : ''}.</p>`;
    },
    seeAlso: ['stiffness', 'damping', 'neuron'],
  },

  // -------------------------------------------------------------------------------
  com: {
    title: 'Centre of mass',
    term: 'centre of mass',
    eyebrow: 'Physics · page 8',
    big: 'The centre of mass is the balance point: the one spot where you can pretend all of an object\'s mass is squeezed together.',
    diagram(d) {
      d.ground(80, 560, 220);
      d.poly([[300, 220], [340, 220], [320, 190]], { fill: d.SOFT });
      d.line(120, 188, 520, 188, { w: 3 });
      d.rect(130, 140, 60, 48, { fill: d.INK });
      d.text(160, 130, '3 kg', { size: 16 });
      d.rect(470, 158, 40, 30);
      d.text(490, 150, '1 kg', { size: 16 });
      d.arrow(320, 120, 320, 178, { color: d.TEAL, label: 'balance point', lx: 320, ly: 108 });
    },
    body: [
      'Balance a ruler on one finger. There is exactly one point where it does not tip either way: its centre of mass.',
      'For something made of many parts, the centre of mass is an average of where all the parts are, where heavier parts count more. A heavy part pulls the balance point towards itself.',
      'For Tara, the heavy torso sits high and the legs are lighter, so her centre of mass ends up around her hips.',
    ],
    formulas: [
      {
        expr: 'x<sub>com</sub> = (m<sub>1</sub>x<sub>1</sub> + m<sub>2</sub>x<sub>2</sub> + …) ÷ (m<sub>1</sub> + m<sub>2</sub> + …)',
        legend: [
          ['m<sub>1</sub>, m<sub>2</sub> …', 'the mass of each part'],
          ['x<sub>1</sub>, x<sub>2</sub> …', 'where each part is'],
        ],
      },
    ],
    example: (sim) => `<p>Right now Tara's centre of mass is <b>${r0(sim.com()[2] * 100)} cm</b> above the floor. Her torso alone is ${r2(sim.m.body_mass[sim.torso])} kg of her ${r2(mass(sim))} kg.</p>`,
    tryIt: {
      inputs: [
        { key: 'a', label: 'Left weight', min: 0.5, max: 5, step: 0.5, value: 3, format: (v) => `${v} kg` },
        { key: 'b', label: 'Right weight', min: 0.5, max: 5, step: 0.5, value: 1, format: (v) => `${v} kg` },
      ],
      compute: (v) => {
        const x = (v.a * 0 + v.b * 1) / (v.a + v.b);
        return `On a 1 m bar, the balance point is <b>${r0(x * 100)} cm</b> from the left end.`;
      },
      diagram(d, v) {
        const x = (v.b * 1) / (v.a + v.b);
        const X = 120 + x * 400;
        d.line(120, 150, 520, 150, { w: 3, rough: 0.5 });
        d.rect(100, 150 - 12 * v.a, 40, 12 * v.a, { fill: d.INK, rough: 0.5 });
        d.rect(500, 150 - 12 * v.b, 40, 12 * v.b, { fill: d.INK, rough: 0.5 });
        d.poly([[X - 18, 190], [X + 18, 190], [X, 152]], { fill: d.TEAL, color: d.TEAL, rough: 0.5 });
      },
    },
    seeAlso: ['support', 'weight'],
  },

  // -------------------------------------------------------------------------------
  support: {
    title: 'Support area and tipping over',
    term: 'support area',
    eyebrow: 'Physics · page 9',
    big: 'You stay up as long as your centre of mass is directly above the area your feet cover. Once it moves outside, you are falling.',
    diagram(d) {
      d.ground(40, 600, 215);
      // stable box
      d.rect(110, 95, 90, 120);
      d.circle(155, 150, 10, { fill: d.TEAL, color: d.TEAL, fillStyle: 'solid' });
      d.line(155, 150, 155, 213, { color: d.TEAL, dash: [5, 5] });
      d.text(155, 245, 'inside: stays up', { size: 16, color: d.TEAL });
      // tipping box, rotated about its right corner past its tipping angle
      // (this 90 × 120 box tips beyond atan(45/60) ≈ 37°; drawn at 46°)
      const cx = 470;
      const cy = 215;
      const a = 0.8;
      const pts = [[0, 0], [-90, 0], [-90, -120], [0, -120]].map(([x, y]) => [cx + x * Math.cos(a) - y * Math.sin(a), cy + x * Math.sin(a) + y * Math.cos(a)]);
      d.poly(pts);
      const com = [cx + -45 * Math.cos(a) - -60 * Math.sin(a), cy + -45 * Math.sin(a) + -60 * Math.cos(a)];
      d.circle(com[0], com[1], 10, { fill: d.RED, color: d.RED, fillStyle: 'solid' });
      d.line(com[0], com[1], com[0], 213, { color: d.RED, dash: [5, 5] });
      d.text(470, 245, 'outside: tips over', { size: 16, color: d.RED });
    },
    body: [
      'Draw a line around everywhere your feet touch the floor. That shape is your support area.',
      'Now imagine a weight hanging straight down from your centre of mass. If it lands inside the shape, the floor can push back in a way that keeps you up. If it lands outside, gravity turns you over the edge, and the only way to save yourself is to move your feet.',
      'This rule is exact for something standing still. When a robot moves fast, engineers use a related idea called the zero-moment point, but the picture is the same: keep the push of the floor under you.',
    ],
    example: (sim) => `<p>Standing, Tara's centre of mass is ${r0(sim.com()[2] * 100)} cm up, but her feet only cover a patch roughly the size of two shoe soles. That is why a small shove is enough to move her centre of mass past the edge.</p>`,
    tryIt: {
      inputs: [{ key: 't', label: 'Tilt', min: 0, max: 25, step: 0.5, value: 6, format: (v) => `${v}°` }],
      compute: (v) => {
        const tip = (Math.atan(15 / 69) * 180) / Math.PI;
        return v.t < tip
          ? `Still inside. A box 30 cm wide with its centre of mass 69 cm up falls past <b>${r1(tip)}°</b>.`
          : `<b>Over the edge.</b> Past ${r1(tip)}° it can only fall.`;
      },
      diagram(d, v) {
        // 1 px = 1 cm: a box 30 cm wide and 138 cm tall, so its centre of mass
        // is 69 cm up, tilting about its right-hand bottom corner.
        const a = (v.t * Math.PI) / 180;
        const cx = 360;
        const cy = 245;
        const w = 30;
        const h = 138;
        const P = (x, y) => [cx + x * Math.cos(a) - y * Math.sin(a), cy + x * Math.sin(a) + y * Math.cos(a)];
        d.line(200, cy, 520, cy, { rough: 0.4 });
        d.poly([P(0, 0), P(-w, 0), P(-w, -h), P(0, -h)], { rough: 0.5 });
        const com = P(-w / 2, -h / 2);
        const inside = v.t < (Math.atan(15 / 69) * 180) / Math.PI;
        const c = inside ? d.TEAL : d.RED;
        d.circle(com[0], com[1], 10, { fill: c, color: c, fillStyle: 'solid', rough: 0.4 });
        d.line(com[0], com[1], com[0], cy, { color: c, dash: [5, 5], rough: 0.3 });
      },
    },
    seeAlso: ['com', 'friction'],
  },

  // -------------------------------------------------------------------------------
  motion: {
    title: 'Speed and acceleration',
    term: 'acceleration',
    eyebrow: 'Physics · page 10',
    big: 'Speed is how fast your position changes. Acceleration is how fast your speed changes.',
    diagram(d) {
      // a falling ball drawn at equal time steps: the gaps grow
      d.line(160, 30, 160, 240, { color: d.SOFT, w: 1 });
      for (let i = 0; i <= 5; i++) {
        const t = i * 0.1;
        const y = 36 + 0.5 * G * t * t * 160;
        d.circle(220, y, 18, { fill: i === 5 ? d.TEAL : undefined, color: i === 5 ? d.TEAL : d.INK, fillStyle: 'solid' });
        d.text(150, y + 5, `${(t).toFixed(1)} s`, { size: 14, anchor: 'end', color: d.SOFT });
      }
      d.text(420, 90, 'equal time steps…', { size: 18 });
      d.text(420, 120, '…bigger and bigger gaps:', { size: 18 });
      d.text(420, 150, 'it keeps speeding up', { size: 18, color: d.TEAL });
    },
    body: [
      'Something moving at 2 metres per second covers 2 metres every second. If its speed goes from 0 to 2 m/s in one second, its acceleration is 2 metres per second, per second, written 2 m/s².',
      'Gravity gives everything the same downward acceleration, about 9.81 m/s² on Earth. A dropped ball goes 9.81 m/s faster with every second it falls (if we ignore the air).',
    ],
    formulas: [
      { expr: 'v = Δx ÷ Δt', legend: [['v', 'speed (velocity), m/s'], ['Δ', '"delta": the change in something'], ['x, t', 'position and time']] },
      { expr: 'a = Δv ÷ Δt', legend: [['a', 'acceleration, m/s²']] },
    ],
    example: () => `<p>Falling from rest for 0.3 s, anything (Tara included) reaches 9.81 × 0.3 ≈ <b>2.9 m/s</b> and drops ½ × 9.81 × 0.3² ≈ <b>44 cm</b>.</p>`,
    tryIt: {
      inputs: [{ key: 't', label: 'Falling time', min: 0, max: 1, step: 0.01, value: 0.3, format: (v) => `${r2(v)} s` }],
      compute: (v) => `Speed: <b>${r2(G * v.t)} m/s</b> · fallen: <b>${r0(0.5 * G * v.t * v.t * 100)} cm</b>`,
    },
    seeAlso: ['force', 'energy'],
  },

  // -------------------------------------------------------------------------------
  energy: {
    title: 'Energy: speed becomes height',
    term: 'energy',
    eyebrow: 'Physics · page 11',
    big: 'A jump is a trade. The speed you have when your feet leave the floor turns into height on the way up.',
    diagram(d) {
      d.ground(60, 580, 220);
      d.curve([[120, 220], [200, 120], [300, 70], [400, 120], [480, 220]], { color: d.SOFT, dash: [6, 7] });
      d.circle(150, 180, 22, { fill: d.TEAL, color: d.TEAL, fillStyle: 'solid' });
      d.arrow(150, 180, 195, 125, { color: d.TEAL, label: 'fast', lx: 128, ly: 140 });
      d.circle(300, 70, 22, { fill: d.INK, fillStyle: 'solid' });
      d.text(300, 40, 'top: stopped for an instant', { size: 16 });
      d.dim(540, 220, 540, 70, 'h', { dx: 16, dy: 4 });
    },
    body: [
      'Moving things carry kinetic energy: the faster and heavier, the more. Lifted things carry potential energy: the higher and heavier, the more.',
      'When Tara\'s feet leave the floor, her legs have already given her body its speed. On the way up gravity slows her, and her kinetic energy turns into potential energy. At the top she is still for an instant: it has all become height. If we ignore the air, the energy at take-off equals the energy at the top.',
    ],
    formulas: [
      { expr: 'KE = ½ m v²', legend: [['KE', 'kinetic energy, in joules (J)'], ['v', 'speed, m/s']] },
      { expr: 'PE = m g h', legend: [['PE', 'potential energy, J'], ['h', 'height gained, m']] },
      { expr: '½ m v² = m g h  →  v = √(2 g h)', legend: [['', 'the mass m cancels out!']] },
    ],
    example: (sim) => {
      const v = Math.sqrt(2 * G * 0.2);
      return `<p>To raise her body 20 cm, Tara must leave the floor at v = √(2 × 9.81 × 0.20) ≈ <b>${r2(v)} m/s</b>, and she would be in the air for about <b>${r2((2 * v) / G)} s</b>. Notice the mass cancelled: a heavy robot needs the same take-off speed as a light one for the same height. It just needs much more force to get there (her ${r2(mass(sim))} kg makes that hard).</p>`;
    },
    tryIt: {
      inputs: [{ key: 'h', label: 'Jump height', min: 1, max: 60, step: 1, value: 20, format: (v) => `${v} cm` }],
      compute: (v) => {
        const s = Math.sqrt(2 * G * (v.h / 100));
        return `Take-off speed <b>${r2(s)} m/s</b> · time in the air <b>${r2((2 * s) / G)} s</b>`;
      },
    },
    seeAlso: ['impulse', 'motion'],
  },

  // -------------------------------------------------------------------------------
  impulse: {
    title: 'Momentum and impulse',
    term: 'impulse',
    eyebrow: 'Physics · page 12',
    big: 'To change how something moves you need a force for some time. A longer push can be gentler and still do the same job.',
    diagram(d) {
      d.line(70, 210, 600, 210);
      d.line(70, 210, 70, 30);
      d.text(60, 40, 'force', { size: 15, anchor: 'end', color: d.SOFT });
      d.text(600, 236, 'time', { size: 15, anchor: 'end', color: d.SOFT });
      d.rect(110, 50, 50, 160, { fill: d.INK });
      d.text(135, 40, 'short, hard', { size: 15 });
      d.rect(300, 170, 200, 40, { fill: d.TEAL, color: d.TEAL });
      d.text(400, 160, 'long, gentle', { size: 15, color: d.TEAL });
      d.text(400, 110, 'same area = same change', { size: 18 });
    },
    body: [
      'Momentum is mass times velocity: how much "oomph" a moving thing has. To change it you need a force acting for some time. Force multiplied by time is called the impulse.',
      'That is why you bend your knees when you land. Stretching the stop over a longer time makes the force on your body smaller. The same is true for taking off: a very short push has to be very strong.',
    ],
    formulas: [
      { expr: 'p = m × v', legend: [['p', 'momentum, in kg·m/s (the same as N·s)']] },
      { expr: 'J = F × Δt = Δp', legend: [['J', 'impulse'], ['Δt', 'how long the push lasts']] },
    ],
    example: (sim) => {
      const m = mass(sim);
      const v = Math.sqrt(2 * G * 0.2);
      const p = m * v;
      return `<p>For a 20 cm jump Tara needs ${r2(v)} m/s, so momentum ${r2(m)} × ${r2(v)} ≈ <b>${r0(p)} N·s</b>. If her legs push for 0.1 s, the floor must give her ${r0(p)} ÷ 0.1 ≈ <b>${r0(p / 0.1)} N</b> extra, on top of the ${r0(m * G)} N that holds up her weight. Spread over 0.3 s, it is only ${r0(p / 0.3)} N extra. (This assumes a steady push.)</p>`;
    },
    tryIt: {
      inputs: [
        { key: 'h', label: 'Jump height', min: 5, max: 50, step: 1, value: 20, format: (v) => `${v} cm` },
        { key: 't', label: 'Push time', min: 0.05, max: 0.5, step: 0.01, value: 0.15, format: (v) => `${r2(v)} s` },
      ],
      compute: (v, sim) => {
        const m = mass(sim);
        const extra = (m * Math.sqrt(2 * G * (v.h / 100))) / v.t;
        return `Floor push needed: <b>${r0(extra + m * G)} N</b> (${r0(extra)} extra + ${r0(m * G)} for her weight)`;
      },
    },
    seeAlso: ['energy', 'force'],
  },

  // -------------------------------------------------------------------------------
  friction: {
    title: 'Friction: the floor\'s grip',
    term: 'friction',
    eyebrow: 'Physics · page 13',
    big: 'Friction is the floor pushing sideways against a sliding foot. It can only push back up to a limit; past that, the foot slides.',
    diagram(d) {
      d.ground(80, 560, 200);
      d.rect(250, 120, 140, 80, { fill: d.SOFT });
      d.arrow(320, 120, 320, 60, { label: 'N (floor pushes up)', lx: 410, ly: 80 });
      d.arrow(130, 160, 245, 160, { label: 'your push', ly: 148 });
      d.arrow(360, 192, 270, 192, { color: d.TEAL, label: 'friction pushes back', lx: 320, ly: 236 });
    },
    body: [
      'Push a heavy box gently and nothing happens: friction pushes back just as hard. Push harder and at some point it starts to slide.',
      'That limit depends on two things: how hard the surfaces press together, and how grippy the materials are, a number called μ ("mu"). Ice has a tiny μ. Rubber on concrete has a big one.',
    ],
    formulas: [
      {
        expr: 'F<sub>friction</sub> ≤ μ × N',
        legend: [
          ['μ', 'grip of the two surfaces (no units)'],
          ['N', 'how hard the floor pushes up, in newtons'],
        ],
      },
    ],
    example: (sim) => {
      const muFloor = sim.orig.geom_friction[3 * sim.floorGeom];
      const foot = sim.bodyId('left_ankle_roll_link');
      let muFoot = null;
      for (let g = 0; g < sim.m.ngeom; g++) if (sim.m.geom_bodyid[g] === foot && sim.m.geom_contype[g]) muFoot = sim.orig.geom_friction[3 * g];
      const mu = Math.max(muFloor, muFoot ?? 0);
      const m = mass(sim);
      return `<p>In this simulation the floor has μ = ${muFloor} and her feet ${muFoot}. When two surfaces meet, MuJoCo uses the larger of the two, so μ = <b>${mu}</b>. Standing still, the floor pushes up with about ${r0(m * G)} N, so it can hold her feet against up to about <b>${r0(mu * m * G)} N</b> of sideways push before they slide.</p>`;
    },
    tryIt: {
      inputs: [{ key: 'mu', label: 'Grip μ', min: 0.02, max: 1.5, step: 0.01, value: 1, format: (v) => `${r2(v)}${v < 0.1 ? ' (ice)' : ''}` }],
      compute: (v, sim) => `Her feet slide if the sideways push is more than <b>${r0(v.mu * mass(sim) * G)} N</b>.`,
    },
    seeAlso: ['force', 'support'],
  },

  // -------------------------------------------------------------------------------
  timestep: {
    title: 'How a simulator moves time',
    term: 'time step',
    eyebrow: 'Simulation · page 14',
    big: 'A simulator cannot run time smoothly. It jumps forward in tiny steps and works everything out again at each step.',
    diagram(d) {
      const f = (t) => 130 - 70 * Math.cos(t * 6);
      const smooth = [];
      for (let i = 0; i <= 60; i++) smooth.push([60 + i * 9, f(i * 0.03)]);
      d.curve(smooth, { color: d.SOFT, w: 1.4 });
      const steps = [];
      for (let i = 0; i <= 12; i++) {
        steps.push([60 + i * 45, f(i * 0.15)]);
        if (i < 12) steps.push([60 + (i + 1) * 45, f(i * 0.15)]);
      }
      d.lines(steps, { color: d.TEAL, w: 2.2 });
      d.text(560, 240, 'each flat stretch is one step', { size: 15, color: d.TEAL, anchor: 'end' });
    },
    body: [
      'At every step the simulator adds up all the forces, works out how much each part should speed up, then nudges every speed and position forward by one step\'s worth of time.',
      'Small steps are accurate but take more computing. Bigger steps are cheaper, until they overshoot: a stiff spring corrects too much in one jump, then corrects back even harder the next, and the numbers explode.',
    ],
    formulas: [
      { expr: 'v<sub>new</sub> = v + a × Δt', legend: [['Δt', 'the time step']] },
      { expr: 'x<sub>new</sub> = x + v<sub>new</sub> × Δt', legend: [] },
    ],
    example: (sim) => {
      const ts = sim.orig.timestep;
      return `<p>Tara's world steps forward <b>${r0(ts * 1000)} milliseconds</b> at a time: <b>${r0(1 / ts)} steps</b> for every simulated second. MuJoCo uses a more careful version of the recipe above (its "implicitfast" method), but the trade-off between step size and safety is the same.</p>`;
    },
    tryIt: {
      inputs: [{ key: 'dt', label: 'Step size', min: 0.01, max: 0.25, step: 0.005, value: 0.05, format: (v) => `${r0(v * 1000)} ms` }],
      compute: (v) => {
        const w = 10; // a spring that would swing back and forth about 1.6 times a second
        return v.dt * w < 2
          ? `Stable: the stepped answer (teal) follows the true swing (grey)${v.dt > 0.12 ? ', but badly' : ''}.`
          : '<b>It explodes.</b> Each step overshoots more than the last.';
      },
      diagram(d, v) {
        const w = 10;
        const T = 2.4;
        const X = (t) => 40 + (t / T) * 560;
        const Y = (x) => 130 - Math.max(-1.6, Math.min(1.6, x)) * 70;
        const truth = [];
        for (let t = 0; t <= T; t += 0.02) truth.push([X(t), Y(Math.cos(w * t))]);
        d.curve(truth, { color: d.SOFT, w: 1.2, rough: 0.3 });
        let x = 1;
        let vel = 0;
        const pts = [[X(0), Y(x)]];
        for (let t = v.dt; t <= T + 1e-9; t += v.dt) {
          vel += -w * w * x * v.dt;
          x += vel * v.dt;
          pts.push([X(t), Y(x)]);
          if (Math.abs(x) > 1.6) break;
        }
        d.lines(pts, { color: d.TEAL, w: 2.2, rough: 0.3 });
      },
    },
    seeAlso: ['motion', 'stiffness'],
  },

  // -------------------------------------------------------------------------------
  neuron: {
    title: 'A tiny piece of a brain',
    term: 'neural network',
    eyebrow: 'Robot brains · page 15',
    big: 'An artificial neuron takes some numbers, multiplies each by a weight, adds them up, and squashes the result.',
    diagram(d) {
      const ins = [60, 130, 200];
      ins.forEach((y, i) => {
        d.circle(90, y, 34);
        d.text(90, y + 6, `x${i + 1}`, { size: 16 });
        d.arrow(108, y, 290, 130, { color: d.SOFT, w: 1.6 });
        d.text(200, (y + 130) / 2 - 6, `w${i + 1}`, { size: 15, color: d.TEAL });
      });
      d.circle(330, 130, 80);
      d.text(330, 126, 'add up', { size: 15 });
      d.text(330, 146, 'squash', { size: 15 });
      d.arrow(371, 130, 500, 130, { label: 'output', ly: 118 });
    },
    body: [
      'A weight says how much each input matters: a big weight for an important input, a negative weight for an input that should push the other way.',
      'Squashing keeps the answer between −1 and +1. Here we use a function called tanh, which looks like a stretched letter S.',
      'A network is many neurons arranged in layers, each layer feeding the next. Learning means finding good weights.',
    ],
    formulas: [
      {
        expr: 'out = tanh(w<sub>1</sub>x<sub>1</sub> + w<sub>2</sub>x<sub>2</sub> + … + b)',
        legend: [
          ['x', 'the inputs: what the robot senses'],
          ['w', 'the weights: the numbers learning adjusts'],
          ['b', 'the bias: one extra adjustable number'],
        ],
      },
    ],
    example: () => {
      const sizes = [96, 64, 64, 29];
      let n = 0;
      const parts = [];
      for (let i = 0; i < sizes.length - 1; i++) {
        const k = sizes[i] * sizes[i + 1] + sizes[i + 1];
        parts.push(`${sizes[i]}×${sizes[i + 1]} + ${sizes[i + 1]}`);
        n += k;
      }
      return `<p>The brains in this film take 96 numbers in, have two layers of 64 neurons, and give 29 numbers out (one target per motor). Counting every weight and bias: ${parts.join(' + ')} = <b>${r0(n)}</b> numbers to tune.</p>`;
    },
    tryIt: {
      inputs: [
        { key: 'x', label: 'Input x (how far she leans)', min: -1, max: 1, step: 0.05, value: 0.3, format: (v) => r2(v) },
        { key: 'w', label: 'Weight w', min: -4, max: 4, step: 0.1, value: 2, format: (v) => r1(v) },
      ],
      compute: (v) => `out = tanh(${r1(v.w)} × ${r2(v.x)}) = <b>${r2(Math.tanh(v.w * v.x))}</b>`,
    },
    seeAlso: ['reward', 'pd'],
  },

  // -------------------------------------------------------------------------------
  reward: {
    title: 'Learning from a score',
    term: 'reward',
    eyebrow: 'Robot brains · page 16',
    big: 'Trial-and-error learning needs a score for every try. The learner never sees what you meant. It only sees the score.',
    diagram(d) {
      const n = [
        [150, 70, 'try'],
        [490, 70, 'score it'],
        [490, 200, 'keep the better'],
        [150, 200, 'change a little'],
      ];
      n.forEach(([x, y, t]) => {
        d.ellipse(x, y, 190, 60);
        d.text(x, y + 6, t, { size: 18 });
      });
      d.arrow(250, 70, 390, 70, { color: d.TEAL });
      d.arrow(490, 102, 490, 168, { color: d.TEAL });
      d.arrow(390, 200, 250, 200, { color: d.TEAL });
      d.arrow(150, 168, 150, 102, { color: d.TEAL });
    },
    body: [
      'Try something. Give it a score. Keep what scored better, change it a little, and try again. Repeat thousands of times. Robotics people call this reinforcement learning, and the score is called the reward.',
      'The catch: if the score forgets something you care about, the learner will happily ignore it. Reward only height and it may learn to throw itself into the air and crash. People call that reward hacking.',
      'Real robot brains are trained this way inside simulators, with thousands of copies of the robot practising at once on a graphics card, because a real robot would break long before it learned.',
    ],
    formulas: [{ expr: 'score = w<sub>1</sub>·height + w<sub>2</sub>·landed − w<sub>3</sub>·energy …', legend: [['w', 'how much you care about each thing']] }],
    seeAlso: ['neuron'],
  },
};

// The step response of a spring with a brake (damping ratio z), released 1 unit
// from its target, computed in small time steps. Used by the damping drawings.
function response(z, T = 3, w = 6) {
  const pts = [];
  let x = 1;
  let v = 0;
  const dt = 0.002;
  for (let t = 0; t <= T + 1e-9; t += dt) {
    if (Math.round(t / dt) % 15 === 0) pts.push([t, x]);
    const a = -w * w * x - 2 * z * w * v;
    v += a * dt;
    x += v * dt;
  }
  return pts;
}
