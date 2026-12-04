import { sim, trial, fmt } from './a45-jump.mjs';
let rng = 12345; const rand = () => (rng = (rng * 1103515245 + 12345) % 2147483648) / 2147483648;
const found = [];
let n = 0, flew = 0;
for (let i = 0; i < 300; i++) {
  const p = { crouch: 0.3 + 0.7 * rand(), crouchTime: 0.3 + 1.0 * rand(), hold: 0.4 * rand(), pushTime: 0.05 + 0.2 * rand(), toe: 0.4 * rand(), arms: rand(), land: 0.7 * rand(), landAfter: 0.4 * rand() };
  const r = trial(p, { extra: 2 });
  n++;
  if (r.air > 0.1) { flew++; if (r.landed) found.push({ p, r: fmt(r) }); }
}
console.log('trials', n, 'with >100ms flight', flew, 'of which landed', found.length);
for (const f of found.slice(0, 10)) console.log(JSON.stringify(f.p, (k, v) => typeof v === 'number' ? +v.toFixed(3) : v), f.r);
