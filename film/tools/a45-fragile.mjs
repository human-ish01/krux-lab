import { sim, trial, fmt } from './a45-jump.mjs';
const lucky = { crouch: 0.741, crouchTime: 1.282, hold: 0.315, pushTime: 0.205, toe: 0.152, arms: 0.22, land: 0.507, landAfter: 0.023 };
console.log('lucky        ', fmt(trial(lucky)));
for (const f of [5, 10, 20, 40]) for (const dir of [1, -1]) console.log(`push ${dir*f}N x`, fmt(trial(lucky, { push: { at: 0.5, f: [dir * f, 0, 0] } })));
for (const f of [10, 20]) console.log(`push ${f}N y`, fmt(trial(lucky, { push: { at: 0.5, f: [0, f, 0] } })));
for (const m of [0.95, 1.05, 0.9, 1.1]) console.log(`mass x${m}`, fmt(trial(lucky, { mass: m })));
for (const fr of [0.5, 0.8, 1.2]) console.log(`friction x${fr}`, fmt(trial(lucky, { friction: fr })));
for (const dp of [-0.02, 0.02]) console.log(`pushTime ${dp}`, fmt(trial({ ...lucky, pushTime: lucky.pushTime + dp })));
for (const dc of [-0.03, 0.03]) console.log(`crouch ${dc}`, fmt(trial({ ...lucky, crouch: lucky.crouch + dc })));
