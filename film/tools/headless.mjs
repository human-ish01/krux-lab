// Run the film's physics without a browser, for tuning experiments.
//   import { makeSim } from './tools/headless.mjs';
//   const sim = await makeSim();
// Run from the film/ folder: node tools/your-experiment.mjs

import loadMujoco from '@mujoco/mujoco';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Sim } from '../src/sim/sim.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const MODEL_DIR = path.join(here, '..', 'public', 'models', 'g1');

export async function makeSim() {
  const mj = await loadMujoco();
  const manifest = JSON.parse(fs.readFileSync(path.join(MODEL_DIR, 'manifest.json'), 'utf8'));
  const vfs = new mj.MjVFS();
  for (const f of manifest.files) vfs.addBuffer(f, new Uint8Array(fs.readFileSync(path.join(MODEL_DIR, f))));
  const model = mj.MjModel.from_xml_path('scene.xml', vfs);
  vfs.delete();
  return new Sim(mj, model);
}

// Step for `seconds` of simulated time, calling onStep(sim) every step.
export function run(sim, seconds, onStep = null) {
  const n = Math.round(seconds / sim.dt);
  for (let i = 0; i < n; i++) {
    sim.stepOnce();
    if (onStep && onStep(sim) === false) break;
  }
}
