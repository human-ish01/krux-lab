// Headless test of src/policy/runtime.js with the random test policy.
import fs from 'node:fs';
import * as ort from 'onnxruntime-web';
import { makeSim } from './headless.mjs';
import { attachPolicy } from '../src/policy/runtime.js';

ort.env.wasm.numThreads = 1;
const dir = new URL('./fixtures/', import.meta.url);
const meta = JSON.parse(fs.readFileSync(new URL('random_test.json', dir), 'utf8'));
const session = await ort.InferenceSession.create(fs.readFileSync(new URL('random_test.onnx', dir)));
const sim = await makeSim();
sim.reset(meta.start_keyframe);
const h = attachPolicy(sim, { meta, session, ort });
let fellAt = null;
const t0 = Date.now();
while (sim.time < 3) {
  sim.advance(1 / 60);
  if (fellAt === null && sim.fallen()) fellAt = sim.time;
  await new Promise((r) => setImmediate(r)); // let inference promises resolve
}
console.log({ simSeconds: +sim.time.toFixed(3), decisions: h.state.decisions, expected: Math.floor(sim.time / (sim.dt * meta.decimation)), lastMs: +h.state.lastMs.toFixed(3), error: h.state.error && String(h.state.error), fellAt, wallMs: Date.now() - t0 });
