import { makeSim } from './headless.mjs';
import { Trainer, evaluate, classify } from '../src/acts/lib/a67-train.js';
import { rng } from '../src/acts/lib/a67-mlp.js';
const sim = await makeSim();
const d = new sim.mj.MjData(sim.m);
const y = async () => {};
const fmt = r => `rise ${r.rise.toFixed(1)}cm air ${r.air.toFixed(2)}s upright ${r.upright.toFixed(2)} landed ${r.landed} fell ${r.fell} energy ${r.energy.toFixed(0)}J`;
for (const [name, W] of [['height only', { rise: 1 }], ['landing bonus', { rise: 1, upright: 20, landed: 60, energy: -0.01 }], ['air only', { air: 1 }]]) {
  const t = new Trainer(sim, { seed: 7 });
  const t0 = performance.now();
  for (let g = 0; g < 12; g++) await t.runGeneration(d, W, y);
  const ms = (performance.now() - t0) / 12;
  console.log(name.padEnd(14), 'curve', t.curve.map(s => s.toFixed(0)).join(' '), `| ${ms.toFixed(0)} ms/gen | best:`, classify(t.best.r), fmt(t.best.r));
  // domain randomisation: 20 worlds
  const rand = rng(99); let landed = 0, fell = 0;
  for (let i = 0; i < 20; i++) {
    sim.setMassScale(0.85 + 0.3 * rand()); sim.setFrictionScale(0.5 + 0.7 * rand());
    const r = await evaluate(sim, d, t.best.p, y); if (r.landed) landed++; if (r.fell) fell++;
  }
  sim.restoreWorld();
  console.log('   20 randomised worlds: landed', landed, 'fell', fell);
}
