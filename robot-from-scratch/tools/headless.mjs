// The course's physics without a browser: node tools/headless.mjs  (prints how the duck stands and walks)
import fs from 'node:fs';
import { pathToFileURL, fileURLToPath } from 'node:url';
import path from 'node:path';
import { DuckSim, Walker } from '../src/sim/duck.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const { default: load } = await import(pathToFileURL(path.join(here, '../../film/node_modules/@mujoco/mujoco/mujoco.js')));
const read = (f) => fs.readFileSync(path.join(here, '../public/duck', f), 'utf8');
export const mj = await load();
export const makeDuck = () => new DuckSim(mj, read('duck.xml'));
export const makeWalker = (sim) => new Walker(JSON.parse(read('walk.json')), sim);

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const s = makeDuck();
  console.log('joints', s.joints.join(' '), 'mass', s.mass.toFixed(3));
  let t0 = performance.now();
  for (let i = 0; i < 2000; i++) s.step();
  console.log(`10 s standing: upright ${s.upright.toFixed(3)}, height ${s.height.toFixed(3)}, ${(2000 / (performance.now() - t0)).toFixed(0)}k steps/s`);
  for (const dir of [[1, 0], [-1, 0], [0, 1]]) {
    const out = [];
    for (const f of [2, 4, 6, 8, 10, 12, 15, 20]) {
      s.reset(); for (let i = 0; i < 200; i++) s.step();
      s.shove([dir[0] * f, dir[1] * f, 0], 0.1); for (let i = 0; i < 600; i++) s.step();
      out.push(`${f}N:${s.fallen ? 'falls' : 'stands'}`);
    }
    console.log('push', dir, out.join(' '));
  }
  const w = makeWalker(s);
  for (const want of [[0, 0, 0], [0.2, 0, 0], [0.3, 0, 0], [-0.15, 0, 0], [0.15, 0, 0.6], [0, 0.1, 0]]) {
    s.reset(); w.reset(); w.want = want; const b = (q) => w.think(q); s.brains.add(b);
    let fell = 0; for (let i = 0; i < 2000 && !fell; i++) { s.step(); if (s.fallen) fell = i * 0.005; }
    s.brains.delete(b);
    console.log('walk', want, fell ? `fell at ${fell}s` : `10 s ok, went to x ${s.pos[0].toFixed(2)} y ${s.pos[1].toFixed(2)} yaw ${s.yaw.toFixed(2)}`);
  }
}
