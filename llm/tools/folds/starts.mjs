// Starts a tiny network again and again from random knobs, and counts how many of its folds die.
//   node starts.mjs mask.gray [folds] [steps] [starts]
// mask.gray is src/sets/town/mask.png as plain bytes, one per spot:
//   python -c "from PIL import Image; open('mask.gray','wb').write(Image.open('src/sets/town/mask.png').convert('L').tobytes())"
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';

// kit.js draws, so it wants a browser. Only its dice are needed here.
const dice = readFileSync(new URL('../../src/kit.js', import.meta.url), 'utf8').match(/export (function rng|const rng)[\s\S]*?\n}?;?\n/)[0];
registerHooks({ load: (url, ctx, next) => (url.endsWith('/kit.js') ? { format: 'module', source: dice, shortCircuit: true } : next(url, { ...ctx, format: url.endsWith('.js') ? 'module' : ctx.format })) });
const { learner } = await import('../../src/border.js');

const mask = readFileSync(process.argv[2]), [folds = 3, steps = 600, starts = 1000] = process.argv.slice(3).map(Number);
const dead = {}, right = [];
for (let seed = 1; seed <= starts; seed++) {
  const b = learner(mask, Math.sqrt(mask.length), [folds], { of: steps, lr: 0.03, seed });
  b.step(steps);
  const { W, B } = b.net(), flat = [...B[0]].filter((lift, i) => Math.abs(W[0][i * 2]) + Math.abs(W[0][i * 2 + 1]) + lift <= 0).length;
  dead[flat] = (dead[flat] || 0) + 1;
  right.push([b.right(60), seed]);
}
right.sort((a, b) => a[0] - b[0]);
console.log({ starts, dead, 'no better than always Netherlands': right.filter((r) => r[0] < 0.7).length, middle: right[starts >> 1][0], best: right.at(-1) });
