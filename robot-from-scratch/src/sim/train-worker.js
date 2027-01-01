// A practice room: its own physics engine and its own duck on a tray, on another core of this computer.
import loadMujoco from '@mujoco/mujoco';
import { DuckSim } from './duck.js';
import { Reflex, attempt } from './reflex.js';

let sim, reflex;
onmessage = async ({ data }) => {
  if (data.xml) {
    sim = new DuckSim(await loadMujoco(), data.xml);
    reflex = new Reflex(sim);
    postMessage({ ready: true });
    return;
  }
  reflex.p = data.p;
  let film = null, k = 0;
  const B = sim.bodies.length, EVERY = 8; // a picture every 40 ms
  const shoot = () => { for (let b = 0; b < B; b++) { film.set(sim.d.xpos.subarray(3 * b, 3 * b + 3), k); film.set(sim.d.xquat.subarray(4 * b, 4 * b + 4), k + 3); k += 7; } };
  if (data.watch) film = new Float32Array(B * 7 * 56);
  const score = attempt(sim, reflex, data.tip, film && ((i) => { if (i % EVERY === 0) shoot(); }));
  if (film) { while (k < film.length) { if (k >= B * 7) film.copyWithin(k, k - B * 7, k); k += B * 7; } }
  postMessage({ id: data.id, score, film, bodies: film && sim.bodies }, film ? [film.buffer] : []);
};
