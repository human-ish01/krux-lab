// Learning the jump plan in the browser: try a population of plans, score each
// with the viewer's reward, keep the best, nudge it, repeat. Off-screen tries
// use their own copy of the world so the film stays responsive.

import { jumpController, randomParams, mutate, EPISODE } from './a67-jump.js';
import { EpisodeMeter, scoreOf } from './a67-score.js';
import { rng, gaussian } from './a67-mlp.js';

// Run one try in world `d` (an MjData) without drawing it. `yieldFn` is awaited
// every few hundred steps so the page can breathe (and the act can be aborted).
export async function evaluate(sim, d, params, yieldFn, T = EPISODE) {
  sim.reset('stand', d);
  const ctrl = jumpController(sim, params);
  const meter = new EpisodeMeter(sim, d);
  const n = Math.round(T / sim.dt);
  for (let i = 0; i < n; i++) {
    ctrl(sim, d);
    sim.mj.mj_step(sim.m, d);
    meter.step();
    if (i % 500 === 499) await yieldFn();
  }
  return meter.result();
}

// What kind of jump is it? Used to branch the narration on what really happened.
export function classify(r) {
  if (r.fell) return 'crash';
  if (r.landed && r.air < 0.12) return 'fake'; // feet barely left the floor
  if (r.landed) return 'real';
  return 'stand'; // never left the floor, never fell
}

export class Trainer {
  constructor(sim, { seed = 7, pop = 6 } = {}) {
    this.sim = sim;
    this.rand = rng(seed);
    this.pop = pop;
    this.generation = 0;
    this.best = null; // {p, r, s}
    this.curve = []; // best score per generation
    this.pool = Array.from({ length: pop }, () => randomParams(this.rand));
    this.tries = 0;
    this.landedTries = 0;
  }
  // Score a whole generation off-screen. weights: the viewer's reward.
  async runGeneration(d, weights, yieldFn) {
    const scored = [];
    for (const p of this.pool) {
      const r = await evaluate(this.sim, d, p, yieldFn);
      this.tries++;
      scored.push({ p, r, s: scoreOf(r, weights) });
    }
    return this.absorb(scored, weights);
  }
  // Take already-scored tries (e.g. from twins run on screen), keep the best,
  // and breed the next generation from it.
  absorb(scored, weights) {
    this.landedTries = (this.landedTries || 0) + scored.filter((x) => x.r.landed).length;
    if (this.best) {
      // the reward may have changed since the best was found: re-score it
      this.best.s = scoreOf(this.best.r, weights);
      scored.push(this.best);
    }
    scored.sort((a, b) => b.s - a.s);
    this.best = scored[0];
    this.curve.push(this.best.s);
    this.generation++;
    this.pool = Array.from({ length: this.pop }, () => mutate(this.best.p, this.rand, gaussian));
    return scored;
  }
  // Start over (keeps nothing).
  reset(seed) {
    Object.assign(this, new Trainer(this.sim, { seed, pop: this.pop }));
  }
}
