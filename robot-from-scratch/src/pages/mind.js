import { src, duck, box } from './kit.js';
import { store } from '../store.js';
import { KNOBS } from '../sim/reflex.js';

export const MIND = {
  setup: {
    title: 'setup and loop', term: 'setup and loop', eyebrow: 'Mind · page 1',
    big: 'Wake up once. Then do your thing, over and over.',
    diagram(d) {
      box(d, 60, 90, 130, 60, 'setup()'); d.arrow(194, 120, 280, 120, { label: 'once', ly: 106 }); box(d, 290, 90, 130, 60, 'loop()', { color: d.TEAL }); d.turn(355, 120, 92, 0.6, -3.6, { color: d.TEAL, label: 'for ever', lx: 500, ly: 60 });
    },
    body: ['setup is for things you do once: say hello, make a face, set up the sensors. loop is the sense-decide-act circle, written down.', 'Between { and } sits a group of lines that belong together. Each instruction ends with a semicolon, the way a sentence ends with a full stop.', 'if asks a question. When the answer is yes, it does the first group. Otherwise it does the group after else.'],
    example: 'The words you used here, like face() and servo(), are this course\'s own. On the real chip somebody writes them once, a few lines each, and then everyone can use them. That\'s called a library.',
    seeAlso: ['loop', 'esp32'],
  },
  feedback: {
    title: 'Push against the error', term: 'a reflex', eyebrow: 'Mind · page 2',
    big: 'Feel how wrong you are. Push back that much. Feel again.',
    diagram(d) {
      d.line(60, 210, 280, 170, { w: 3 }); duck(d, 165, 190, 150, { tip: -0.02 }); d.arrow(250, 90, 200, 90, { color: d.TEAL, label: 'push back', lx: 292, ly: 84 });
      d.line(400, 200, 600, 200); d.line(400, 200, 400, 40); d.line(400, 200, 580, 60, { color: d.TEAL, w: 2.6 }); d.text(500, 228, 'how far it leans', { size: 16 }); d.text(420, 34, 'how hard it pushes', { size: 16, anchor: 'start' });
    },
    body: ['You do this on a bus. It brakes, you tip, your calves push before you\'ve thought about it. Nobody plans a stumble.', 'The slope of that teal line is the whole secret. Too flat, and the push comes too weak. Too steep, and you throw yourself over the other side.', 'Feeling the speed as well helps a lot. It tells you where you\'ll be in a moment, so you can begin early.'],
    formulas: [{ expr: 'push = A × lean + B × speed', legend: [['A', 'how strongly to answer a lean'], ['B', 'how strongly to answer the speed of tipping']] }],
    example: () => { const r = store.get('reflex'); return `{Duck}'s reflex has ${KNOBS.length} such numbers, for hips, knees and ankles. ${r ? `The ones it found: ${r.p.map((v) => v.toFixed(2)).join(', ')}.` : 'They start at zero.'}`; },
    tryIt: {
      inputs: [{ key: 'a', label: 'A, answer to the lean', min: 0, max: 40, step: 0.5, value: 6 }, { key: 'b', label: 'B, answer to the speed', min: 0, max: 12, step: 0.25, value: 0 }],
      compute: (v) => { const e = run(v); return Math.abs(e.at(-1)) > 1.4 ? '<b>Over it goes.</b>' : Math.max(...e.slice(-60).map(Math.abs)) > 0.08 ? 'It hangs on, but it keeps rocking.' : '<b>Steady.</b>'; },
      diagram: (d, v) => { const e = run(v); d.line(40, 130, 610, 130, { color: d.SOFT, w: 1.2 }); d.lines(e.map((q, i) => [40 + (i * 570) / e.length, 130 - Math.max(-1.4, Math.min(1.4, q)) * 80]), { color: d.TEAL, w: 2.4, rough: 0.2 }); d.text(70, 30, 'lean', { size: 15 }); d.text(590, 152, 'time', { size: 15 }); },
    },
    notes: ['The little graph is a simple upside-down broom, not the duck. It falls by itself unless you push.'],
    seeAlso: ['loop', 'trial', 'imu'],
  },
  trial: {
    title: 'Trial and error, done properly', term: 'trial and error', eyebrow: 'Mind · page 3',
    big: 'You\'re on a hill in thick fog, looking for the top. You can\'t see. But you can feel which way is up.',
    diagram(d) {
      for (const r of [230, 170, 110, 52]) d.ellipse(400, 118, r * 1.5, r * 0.85, { color: d.SOFT, w: 1.3 }); d.text(400, 124, 'top', { size: 17 });
      d.circle(180, 196, 9, { fill: d.INK, fillStyle: 'solid' }); for (const [a, b] of [[220, 176], [140, 216], [172, 160], [188, 232]]) { d.line(180, 196, a, b, { w: 1.3 }); d.circle(a, b, 6, { color: d.SOFT }); }
      d.arrow(180, 196, 236, 160, { color: d.TEAL, w: 3 }); d.arrow(236, 160, 298, 150, { color: d.TEAL, w: 3 }); d.arrow(298, 150, 352, 128, { color: d.TEAL, w: 3 }); d.text(100, 160, 'nudges', { size: 16 });
    },
    body: ['Standing at your ten numbers, you try a small random step, and its exact opposite. Each is scored by how long the duck stays up.', 'Do that for eight random directions. Keep the five that taught you most. Then take one step, leaning towards the ones that scored better. That\'s one round.', 'Nobody tells it how to bend a knee. The only thing it ever hears is a score.', 'This recipe is close to one published in 2018, which taught simulated robots to run. ' + src('https://arxiv.org/abs/1803.07055', 'Mania, Guy and Recht')],
    example: () => { const e = store.get('exam'), r = store.get('reflex'); return e && r ? `Yours: ${r.tries} tries. ${e.none} of 40 tips survived before, ${e.after} after.` : '8 random directions, 2 ways each, 3 tips: 48 tries in every round.'; },
    notes: ['One warning: it gets good at the score, not at what you meant. Reward it for not falling and it may decide never to move.'],
    seeAlso: ['feedback', 'neural-net', 'sim-to-real'],
  },
  'neural-net': {
    title: 'More numbers', term: 'a neural network', eyebrow: 'Mind · page 4',
    big: 'Ten numbers can lean. To walk, you need a bigger rule: the same idea, thousands of times.',
    diagram(d) {
      const cols = [[90, 5], [250, 6], [410, 6], [560, 4]], at = (c, i) => [cols[c][0], 125 + (i - (cols[c][1] - 1) / 2) * 34];
      for (let c = 0; c < 3; c++) for (let i = 0; i < cols[c][1]; i++) for (let j = 0; j < cols[c + 1][1]; j++) d.line(...at(c, i), ...at(c + 1, j), { w: 0.6, color: d.SOFT, rough: 0.4 });
      for (let c = 0; c < 4; c++) for (let i = 0; i < cols[c][1]; i++) d.circle(...at(c, i), 18, { fill: c === 3 ? d.TEAL : '#fff', fillStyle: 'solid', color: c === 3 ? d.TEAL : d.INK });
      d.text(90, 246, 'what it feels', { size: 16 }); d.text(560, 246, 'joint angles', { size: 16, color: d.TEAL });
    },
    body: ['Each dot adds up what comes in from the left, each line with its own strength, then passes the sum on, squashed a little. Every line is a number that can be nudged.', 'On the left goes everything the duck can feel. On the right come the angles for its motors. In between, nobody can point to a line and tell you what it\'s for.', 'That\'s fine. You couldn\'t point at the bit of your brain that rides a bicycle either.'],
    example: (k) => `{Duck}'s walking brain takes ${k.walker.x.length} numbers in and gives ${k.walker.map.length} out, through ${k.walker.size.toLocaleString('en-US')} adjustable numbers.`,
    seeAlso: ['ppo', 'trial', 'robot-brain'],
  },
  ppo: {
    title: 'How it learned to walk', term: 'PPO', eyebrow: 'Mind · page 5',
    big: 'Practise in thousands of copies, keep what paid off, and never change your mind too much at once.',
    diagram(d) {
      for (let i = 0; i < 5; i++) duck(d, [50, 130, 95, 185, 235][i], [100, 100, 190, 190, 100][i], 74, { tip: [0, 0.3, -0.1, 0.9, 0.05][i], color: i === 4 ? d.TEAL : d.SOFT });
      d.arrow(310, 120, 380, 120, { label: 'score', ly: 106 }); d.line(410, 200, 610, 200); d.line(410, 200, 410, 40); d.curve([[412, 194], [450, 180], [490, 120], [540, 78], [605, 64]], { color: d.TEAL, w: 2.6 }); d.text(510, 230, 'practice', { size: 16 });
    },
    body: ['Your method nudged all the numbers and looked at the final score. With 55,309 numbers that\'s slow. PPO is cleverer: it nudges the movements, notes which ones led somewhere better than expected, and shifts the numbers to make those more likely.', 'Its trademark is caution. However good a round looked, the new brain may differ only a little from the old one. Otherwise one lucky round ruins a week of practice. ' + src('https://arxiv.org/abs/1707.06347', 'The 2017 paper'), 'What it was paid for: moving at the speed you ask for, staying upright, and not wasting effort.'],
    example: '4,000 rounds and 285,081,600 steps of practice, in 2 hours, 7 minutes and 43 seconds on one graphics card. In {duck}\'s own time, that\'s about 66 days without sleep.',
    seeAlso: ['neural-net', 'sim-to-real'],
  },
};
function run({ a, b }) { // an upside-down broom that falls unless pushed
  let x = 0.35, v = 0;
  const out = [];
  for (let i = 0; i < 300; i++) { const push = a * x + b * v; v += (9 * x - push) * 0.02; x += v * 0.02; if (Math.abs(x) > 1.5) { x = Math.sign(x) * 1.5; v = 0; } out.push(x); if (Math.abs(x) >= 1.5) break; }
  while (out.length < 300) out.push(out.at(-1));
  return out;
}
