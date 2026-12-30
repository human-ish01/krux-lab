// Practises the painter of chapter 9 with the page's own code and saves its knobs.   node tools/diffusion/train.mjs [steps]
import fs from 'fs';
import { makeCloud, makeNet, trainer, YOUNG } from '../../src/mind9.js';
const steps = +(process.argv[2] || 14000), net = makeNet(40, 3), t = trainer(net, { batch: 128, steps, rate: 0.004 });
for (let i = 0; i < 7; i++) { t.step(steps / 7); console.log(t.t, t.miss.toFixed(3)); }
const say = (name, o) => { const s = makeCloud(net, { n: 400, trail: 2, ...o }).run().score(); console.log(name.padEnd(26), `on ${(s.on * 100).toFixed(0)}%  covers ${(s.cover * 100).toFixed(0)}%`); };
say('dice, 64', {}); say('no dice, 64', { dice: false }); say('straight, 64', { mu: 0 }); say('straight, 16', { mu: 0, steps: 16 }); say('straight, 8', { mu: 0, steps: 8 }); say('straight, 4', { mu: 0, steps: 4 }); say('dice, 8', { steps: 8 });
for (const push of [1, 1.5, 2, 3, 5, 8]) for (const cls of [0, 1, 2]) say(`push ${push}, part ${cls}`, { steps: 32, mu: 0.5, cls, push });
// The page trains a second one live, for a few seconds. This is that same one, for readers who skip ahead.
const young = makeNet(40, YOUNG.seed), y = trainer(young, YOUNG); y.step(YOUNG.steps);
const pack = (n) => n.P.map((p) => Array.from(p, (v) => +v.toFixed(3)));
fs.writeFileSync('src/painter.json', JSON.stringify({ H: 40, steps, seen: steps * 128, P: pack(net), young: pack(young), miss: +y.miss.toFixed(3) }));
