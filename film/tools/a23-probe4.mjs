import { makeSim, run } from './headless.mjs';
import { convexHull, pointInPolygon } from '../src/render/robot.js';
const sim = await makeSim();
import { patchFloorContacts } from "../src/acts/lib/a23-contacts.js"; patchFloorContacts(sim);
function trial(label, F, dur = 0.1, kdS = 1) {
  sim.restoreWorld(); sim.reset('stand'); if (kdS !== 1) sim.setGains({ kd: (a) => sim.defaultKd[a]*kdS });
  run(sim, 0.5); const t0 = sim.time; sim.shove('torso_link', F, dur);
  let fellAt = null, leftAt = null, maxTilt = 0;
  run(sim, 4, (s) => {
    if (fellAt === null && s.fallen()) fellAt = s.time - t0;
    maxTilt = Math.max(maxTilt, s.tilt());
    if (leftAt === null && (Math.round(s.time*500) % 10 === 0)) {
      const hull = convexHull(s.floorContacts().map(c => [c.pos[0], c.pos[1]])); const c = s.com();
      if (hull.length >= 3 && !pointInPolygon([c[0], c[1]], hull)) leftAt = s.time - t0;
      if (hull.length < 3 && s.time - t0 > 0.05) leftAt = leftAt ?? (s.time - t0);
    }
  });
  console.log(label.padEnd(26), 'fell', fellAt?.toFixed(2) ?? '-', 'comLeftSupport', leftAt?.toFixed(2) ?? '-', 'maxTilt', maxTilt.toFixed(1));
}
sim.reset('stand'); run(sim, 0.3);
const hull = convexHull(sim.floorContacts().map(c => [c.pos[0], c.pos[1]]));
const xs = hull.map(p=>p[0]), ys = hull.map(p=>p[1]); const c = sim.com();
console.log('support box x', Math.min(...xs).toFixed(3), Math.max(...xs).toFixed(3), 'y', Math.min(...ys).toFixed(3), Math.max(...ys).toFixed(3), 'com', c.map(v=>v.toFixed(3)), 'contacts', sim.floorContacts().length);
for (const f of [10, 20, 30, 40, 50, 60]) trial(`forward ${f}N 0.1s`, [f, 0, 0]);
for (const f of [10, 20, 30, 40, 50, 60]) trial(`back ${f}N`, [-f, 0, 0]);
for (const f of [20, 40, 60, 80, 100, 140]) trial(`side ${f}N`, [0, f, 0]);
for (const f of [30, 40, 60]) trial(`forward ${f}N kd x5`, [f, 0, 0], 0.1, 5);
