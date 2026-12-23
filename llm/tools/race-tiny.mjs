// Runs the race of src/race.js once and writes how it ended, for readers who skip it on the page.
//
//   node tools/race-tiny.mjs

import { writeFileSync } from 'node:fs';
import { race } from '../src/race.js';

const r = race();
while (!r.done) r.go();
const end = (who) => ({ wrong: +r[who].wrong.toFixed(3), looks: r[who].looks, curve: r[who].curve.map(([k, l]) => [k, +l.toFixed(3)]), lines: Array.from({ length: 4 }, () => r.say(who)) });
const out = { down: end('down'), guess: end('guess') };
writeFileSync(new URL('../src/race-end.js', import.meta.url), `// Made by tools/race-tiny.mjs. Don't edit.\nexport default ${JSON.stringify(out)};\n`);
console.log(out.down.wrong, out.down.lines, out.guess.wrong, out.guess.lines);
