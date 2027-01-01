import { src, duck, box } from './kit.js';

export const WORLD = {
  moravec: {
    title: 'Easy is hard', term: 'Moravec\'s paradox', eyebrow: 'Big ideas · page 1',
    big: 'What feels hard to you is easy for a computer. What you do without noticing is what it finds hard.',
    diagram(d) {
      d.line(80, 210, 600, 210, { w: 2 }); d.arrow(80, 210, 80, 30, { label: 'how hard', lx: 92, ly: 22, anchor: 'start' });
      const bar = (x, a, b, n) => { d.rect(x, 210 - a, 34, a, { fill: d.SOFT }); d.rect(x + 40, 210 - b, 34, b, { color: d.TEAL, fill: d.TEAL }); d.text(x + 37, 232, n, { size: 16 }); };
      bar(120, 150, 24, 'chess'); bar(240, 120, 14, 'big sums'); bar(380, 14, 130, 'folding a shirt'); bar(510, 10, 160, 'walking');
      d.text(330, 40, 'grey: for you', { size: 16, color: d.SOFT }); d.text(330, 62, 'teal: for a machine', { size: 16, color: d.TEAL });
    },
    body: [
      'In 1988 a robot builder called Hans Moravec wrote it down: it is "comparatively easy to make computers exhibit adult level performance" on tests of cleverness, and very hard to give them the skills of a one-year-old when it comes to seeing and moving. ' + src('https://en.wikipedia.org/wiki/Moravec%27s_paradox', 'Where I read it'),
      'His explanation is about practice. Seeing, balancing and grabbing were polished in animals over hundreds of millions of years. Chess is a few hundred years old. We are beginners at chess, so we notice the effort. We are masters at walking, so we don\'t.',
      'The drawing has no scale. It\'s there for the shape of the idea.',
    ],
    example: 'Standing still looks like doing nothing. {Duck} needs all ten leg motors working just to manage that.',
    seeAlso: ['loop', 'data-gap'],
  },
  loop: {
    title: 'Sense, decide, act', term: 'the loop', eyebrow: 'Big ideas · page 2',
    big: 'A robot goes round in a circle: feel, choose, move, feel what changed. It never stops.',
    diagram(d) {
      box(d, 70, 100, 130, 56, 'sense'); box(d, 255, 30, 130, 56, 'decide'); box(d, 440, 100, 130, 56, 'act');
      d.arrow(150, 96, 250, 62); d.arrow(388, 62, 490, 96); d.arrow(505, 162, 400, 214); d.arrow(240, 214, 135, 162);
      d.ellipse(320, 216, 160, 48, { color: d.TEAL }); d.text(320, 222, 'the world', { color: d.TEAL });
    },
    body: [
      'Each trip round is small. The motors move a little, the world changes a little, and the next look at the world is already different. That is what makes it work: a mistake is seen a moment later and corrected.',
      'Cut the circle anywhere and it breaks. A film of a robot only acts. A camera only senses. A chess program only decides.',
    ],
    example: '{Duck}\'s brain goes round this circle 50 times a second.',
    tryIt: { inputs: [{ key: 'n', label: 'Trips round the loop', min: 1, max: 100, step: 1, value: 50, format: (v) => `${v} a second` }], compute: (v) => `Between two looks the duck is blind for <b>${(1000 / v.n).toFixed(0)} thousandths of a second</b>. ${v.n < 10 ? 'Long enough to be halfway to the floor.' : 'Short enough to catch itself.'}` },
    seeAlso: ['feedback', 'setup'],
  },
  'data-gap': {
    title: 'Not enough practice', term: 'the data gap', eyebrow: 'Open problem · 1 of 6',
    big: 'A chatbot learned from almost everything people ever wrote down. Nobody ever wrote down how to pick up a sock.',
    diagram(d) {
      d.rect(90, 30, 190, 190, { fill: d.SOFT, gap: 9 }); d.text(185, 244, 'text to learn from', { size: 17 });
      d.rect(470, 217, 3, 3, { color: d.TEAL, fill: d.TEAL, fillStyle: 'solid' }); d.text(470, 244, 'robot practice', { size: 17, color: d.TEAL });
      d.arrow(520, 160, 477, 212, { color: d.TEAL, label: 'this dot', lx: 540, ly: 150 });
    },
    body: [
      'One researcher, Ken Goldberg, put a number on it in 2025. To read what a big language model was trained on, a person would need about 100,000 years. ' + src('https://news.berkeley.edu/?p=134910', 'UC Berkeley News') + '. Robots have nothing like that.',
      'So people try everything. They steer robot arms by hand, for hours, and record it. They let robots practise in simulation. They film people doing chores. NVIDIA trained one robot brain on 20,854 hours of video of human hands. ' + src('https://huggingface.co/blog/nvidia/gr00t-n1-7', 'NVIDIA'),
      'Nobody knows yet which kind of practice counts most. A lot of the money in chapter two is a bet on one of these.',
    ],
    seeAlso: ['robot-brain', 'sim-to-real'],
  },
  'robot-brain': {
    title: 'One brain, any job', term: 'a general robot brain', eyebrow: 'Open problem · 2 of 6',
    big: 'Instead of a new program for every job: one brain that looks, listens to a sentence, and moves whatever body it\'s in.',
    diagram(d) {
      box(d, 40, 40, 130, 46, 'camera'); box(d, 40, 160, 130, 46, '"fold the shirt"', { size: 15 });
      d.circle(320, 124, 120, { color: d.TEAL }); d.text(320, 120, 'one big', { color: d.TEAL }); d.text(320, 142, 'network', { color: d.TEAL });
      d.arrow(174, 66, 262, 104); d.arrow(174, 182, 262, 146); d.arrow(384, 124, 460, 124, { label: 'joint angles', lx: 424, ly: 108, size: 15 });
      d.robot(520, 214, 150);
    },
    body: [
      'The trade calls these "vision-language-action" models: pictures and words go in, movements come out. A well-known one is π0, from 2024. ' + src('https://arxiv.org/abs/2410.24164', 'The paper'),
      'They\'re getting better, and they\'re still clumsy. In July 2026 Google DeepMind\'s newest one screwed in a light bulb 36 times out of 100. ' + src('https://deepmind.google/blog/gemini-robotics-2-brings-whole-body-intelligence-to-robots/', 'Google DeepMind'),
      'The hope is that the same thing happens as with chatbots: enough practice, and it starts handling jobs it never saw. Whether robots get there the same way is the big open question.',
    ],
    seeAlso: ['data-gap', 'neural-net'],
  },
  'sim-to-real': {
    title: 'The computer world is too tidy', term: 'sim-to-real', eyebrow: 'Open problem · 3 of 6',
    big: 'A robot can practise for years overnight in a simulation. Then it meets a real floor, with crumbs on it.',
    diagram(d) {
      d.rect(40, 20, 240, 200, { dash: [8, 6] }); d.text(160, 246, 'in the computer', { size: 16, color: d.SOFT }); d.line(60, 200, 260, 200, { rough: 0.1 }); duck(d, 155, 200, 140);
      d.arrow(296, 120, 352, 120, { color: d.TEAL });
      d.curve([[370, 204], [420, 198], [470, 208], [520, 200], [610, 206]], { w: 2 }); d.text(490, 246, 'on your floor', { size: 16, color: d.SOFT }); duck(d, 490, 200, 140, { tip: 0.5, color: d.RED });
    },
    body: [
      'In simulation every motor is perfect, every floor is flat and nothing ever gets warm. Real motors are late, gears have slack, and screws loosen.',
      'It can be done. In 2021 a four-legged robot learned to walk in under four minutes of simulated practice, then walked for real. ' + src('https://arxiv.org/abs/2109.11978', 'Rudin and others'),
      'The usual trick is to make the simulation messy on purpose: a bit more weight here, a bit less grip there, sensors that lie a little. If it copes with a thousand slightly wrong worlds, the real one is only one more.',
    ],
    example: '{Duck}\'s walking brain has only ever walked in simulation. Getting it to walk on a table is exactly this problem, and it isn\'t solved for this duck yet.',
    seeAlso: ['trial', 'ppo'],
  },
  touch: {
    title: 'Hands that feel', term: 'touch', eyebrow: 'Open problem · 4 of 6',
    big: 'Try doing up a button with numb fingers. That\'s how most robots live.',
    diagram(d) {
      d.path('M120 210 C120 150 130 120 160 96 L176 40 C180 26 200 28 200 44 L196 104 L214 34 C218 20 238 24 236 40 L224 108 L250 48 C256 36 274 42 270 58 L246 126 C262 116 280 116 284 128 C262 146 250 178 244 210 Z');
      for (const [x, y] of [[188, 44], [226, 40], [262, 56], [274, 128], [190, 80], [222, 84], [200, 140], [180, 170], [218, 168]]) d.circle(x, y, 7, { color: d.TEAL, fill: d.TEAL, fillStyle: 'solid' });
      d.text(190, 240, 'your hand: about 17,000 sensors', { size: 16 });
      d.line(430, 60, 430, 170, { w: 3 }); d.line(520, 60, 520, 170, { w: 3 }); d.line(430, 60, 475, 34, { w: 3 }); d.line(520, 60, 475, 34, { w: 3 }); d.text(475, 240, 'a common robot gripper: often none', { size: 16 });
    },
    body: [
      'Your hand has around 17,000 touch sensors. The builder of the Roomba, Rodney Brooks, uses that number to explain why he doubts that humanoids will be good with their hands soon. ' + src('https://rodneybrooks.com/why-todays-humanoids-wont-learn-dexterity/', 'His essay'),
      'Video of a hand shows where it goes. It doesn\'t show how hard it squeezes, or the tiny slip that makes you squeeze harder. A robot that learns from video never sees the part that matters.',
    ],
    seeAlso: ['data-gap'],
  },
  heavy: {
    title: 'The weight trap', term: 'the weight trap', eyebrow: 'Open problem · 5 of 6',
    big: 'Want it stronger? Bigger motors. Bigger motors weigh more. So now it needs to be stronger.',
    diagram(d) {
      box(d, 60, 40, 150, 50, 'stronger motor'); box(d, 430, 40, 150, 50, 'more weight'); box(d, 430, 160, 150, 50, 'bigger battery'); box(d, 60, 160, 150, 50, 'needs more push');
      d.arrow(214, 65, 424, 65); d.arrow(505, 94, 505, 154); d.arrow(424, 185, 216, 185); d.arrow(135, 154, 135, 96, { color: d.RED });
    },
    body: [
      'Make a robot twice as tall and keep its shape, and it weighs eight times as much. Its joints then have to push about sixteen times as hard, because the weight also sits twice as far away.',
      'The motors with their gears are 30 to 50 percent of what the parts of a humanoid cost. ' + src('https://www.koreajoongangdaily.com/business/actuators-become-new-battleground-in-humanoid-robot-race/12288658', 'Korea JoongAng Daily'),
      'And batteries run out. Unitree\'s small humanoid R1 costs from $4,900 and runs for about an hour. ' + src('https://www.unitree.com/R1', 'Unitree'),
    ],
    tryIt: { inputs: [{ key: 'k', label: 'Size', min: 0.5, max: 4, step: 0.1, value: 1, format: (v) => `${v.toFixed(1)} × the duck` }], compute: (v, k) => { const m = k.sim.mass; return `${(0.45 * v.k * 100).toFixed(0)} cm tall, about <b>${(m * v.k ** 3).toFixed(1)} kg</b>, and its knees need <b>${(v.k ** 4).toFixed(1)} ×</b> the turning force.`; } },
    seeAlso: ['torque', 'balance'],
  },
  reliability: {
    title: 'Doing it a thousand times', term: 'reliability', eyebrow: 'Open problem · 6 of 6',
    big: 'A demo has to work once, on camera. A job has to work on a wet Tuesday, for the nine-hundredth time.',
    diagram(d) {
      for (let i = 0; i < 100; i++) d.circle(70 + (i % 20) * 26, 50 + Math.floor(i / 20) * 34, 14, { color: i === 67 ? d.RED : d.SOFT, fill: i === 67 ? d.RED : undefined, fillStyle: 'solid', w: 1.2 });
      d.text(320, 240, '99 good ones and one on the floor', { size: 18 });
    },
    body: [
      'Say a robot works 99 percent of the time. Sounds great. In a factory that means about five hours of standing still each month, and factories expect 99.99. ' + src('https://spectrum.ieee.org/humanoid-robot-scaling', 'IEEE Spectrum'),
      'The last bit is the hard bit. Going from 90 to 99 means finding the ten odd things that go wrong. Going from 99 to 99.99 means finding things that happen once in ten thousand tries, and you have to wait for them.',
    ],
    tryIt: { inputs: [{ key: 'p', label: 'Works', min: 90, max: 99.99, step: 0.01, value: 99, format: (v) => `${v.toFixed(2)}% of the time` }, { key: 'n', label: 'Steps in the job', min: 1, max: 100, step: 1, value: 20, format: (v) => `${v}` }], compute: (v) => `The whole job goes right <b>${(100 * (v.p / 100) ** v.n).toFixed(1)}%</b> of the time.` },
    seeAlso: ['trial'],
  },
};
