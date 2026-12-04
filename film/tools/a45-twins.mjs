import { makeSim, run } from './headless.mjs';
import { scriptedJump, jumpDuration, ARJUN_SCRIPT } from '../src/acts/lib/a45-scripted-jump.js';
import { JumpMeter } from '../src/acts/lib/a45-physics.js';
const sim = await makeSim();
for (const params of [ARJUN_SCRIPT, { crouch: 0.3, pushTime: 0.08, arms: 0 }]) {
  sim.reset('stand');
  let seed = 7; const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const torso = sim.torso; const twins = [];
  for (let i = 0; i < 8; i++) {
    const delay = rand() * 0.02, ang = rand() * 2 * Math.PI, f = 2 + 8 * rand(), at = 0.5 + rand() * 0.4;
    const tw = sim.addGhost({ offset: [0, i] });
    const c = scriptedJump(sim, { ...params }, { startTime: 0.5 + delay });
    tw.controller = (s, d) => c(s, d);
    tw.extForce = (s, d) => { for (let k = 0; k < 6; k++) d.xfrc_applied[6 * torso + k] = 0; if (d.time >= at && d.time < at + 0.1) { d.xfrc_applied[6*torso] = f*Math.cos(ang); d.xfrc_applied[6*torso+1] = f*Math.sin(ang); } };
    tw.meter = new JumpMeter(sim, tw.d); twins.push(tw);
  }
  run(sim, 0.5 + jumpDuration(params) + 3, () => { for (const t of twins) if (t.d.time >= 0.5) { if (!t.s) { t.meter.reset(); t.s = 1; } t.meter.step(); } });
  console.log(JSON.stringify(params), twins.map(t => t.meter.landed ? 'UP' : t.meter.fellAt.toFixed(2)).join(' '), 'air', twins.map(t => (t.meter.air*1000).toFixed(0)).join(','));
  sim.clearGhosts();
}
