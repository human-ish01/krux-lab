// Evaluate every lesson's example text and try-it maths against the real model.
import { makeSim, run } from './headless.mjs';
import { LESSONS } from '../src/lessons/lessons.js';
const sim = await makeSim();
run(sim, 0.5);
const strip = (s) => s.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
for (const [id, L] of Object.entries(LESSONS)) {
  console.log(`\n## ${id}: ${L.title}`);
  if (L.example) console.log('  example:', strip(L.example(sim)));
  if (L.tryIt) {
    const vals = Object.fromEntries(L.tryIt.inputs.map((i) => [i.key, i.value]));
    console.log('  try (defaults):', strip(L.tryIt.compute(vals, sim)));
  }
}
