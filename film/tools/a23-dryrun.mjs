// Dry-run an act's script headlessly with a mock director (no DOM, no rendering).
// Usage: node tools/a23-dryrun.mjs 2 [choiceIndex]
import * as THREE from 'three';
import { makeSim } from './headless.mjs';
import { Overlays } from '../src/render/robot.js';

const which = process.argv[2] || '2';
const choice = parseInt(process.argv[3] || '0', 10);
const file = { 2: '../src/acts/act2-breath.js', 3: '../src/acts/act3-balance.js' }[which];
const act = (await import(file)).default;
const sim = await makeSim();
const overlays = new Overlays(sim, new THREE.Group());
const frames = new Set();
const log = (...a) => console.log(`[t=${sim.time.toFixed(2)}]`, ...a);
const FRAME = 1 / 60;
function frame() {
  const n = Math.round(FRAME / sim.dt);
  if (!sim.paused) for (let i = 0; i < n; i++) sim.stepOnce();
  overlays.update();
  for (const f of [...frames]) f(FRAME);
}
const passTime = (sec) => { for (let t = 0; t < sec; t += FRAME) frame(); };
const stub = () => new Proxy(function () {}, { get: (t, k) => (k === 'then' ? undefined : k === 'value' ? 0 : stub()), apply: () => stub() });
const panel = (spec) => ({
  text: (s) => (log('  panel text:', s.slice(0, 80)), { innerHTML: '' }),
  slider: (o) => { o.format?.(o.value); return { value: o.value, input: {} }; },
  buttons: (items) => items.map(() => ({ classList: { toggle() {} } })),
  readout: (rows) => { frames.add(() => rows.forEach((r) => (r.get(), r.cls?.()))); },
  plot: () => ({ push() {}, clear() {} }),
  code: () => ({ innerHTML: '' }),
  editor: (o) => { panelEditors.push(o); return { ta: {}, err: {}, btn: {} }; },
  el: { querySelectorAll: () => [] },
  close() {},
  update() {},
});
const panelEditors = [];
const ctx = {
  sim, overlays, signal: { aborted: false },
  stage: { camera: { position: { set() {} } }, impact() {}, drift: 0, shot: async () => {} },
  robot: { highlight() {}, clearHighlights() {} },
  tools: { configure() {}, on: () => () => {}, render() {}, mode: 'inspect' },
  inspector: { open() {}, close() {} },
  story: async (s) => log('STORY', s.place, '|', s.lines.join(' / ').slice(0, 200)),
  title: async (k, t) => log('TITLE', k, t),
  say: async (who, text) => log(`${who.toUpperCase()}:`, text),
  narrate: async (text) => log('NARR:', text),
  guess: async (q, opts) => (log('GUESS', q, '->', opts[choice] ?? opts[0]), Math.min(choice, opts.length - 1)),
  predict: async (q, opts) => (log('PREDICT', q), 0),
  button: async (l) => (log('BUTTON', l), 0),
  buttons: async () => 0,
  wait: async (s) => passTime(s),
  simFor: async (s) => { const end = sim.time + s; let g = 0; while (sim.time < end && !sim.blewUp && g++ < 1e5) frame(); },
  until: async (pred, { timeout } = {}) => { let g = 0; while (!pred()) { frame(); if (++g > 60 * 120) throw new Error('until() never resolved'); if (timeout && g > timeout * 60) return false; } return true; },
  onFrame: (fn) => (frames.add(fn), () => frames.delete(fn)),
  shot: async () => {}, follow() {}, cinema() {}, mood: async () => {}, fade: async () => {}, music() {}, sfx(n) { if (n === 'thud') log('  *thud*'); },
  fact() {}, concept: (n) => log('CONCEPT', n), note: (t) => log('NOTE', t), toast() {},
  panel,
  setup({ key = 'stand', harness = false, motors = true, paused = false } = {}) { sim.reset(key); sim.harness.on = harness; sim.setMotors(motors); sim.paused = paused; },
  controller: (fn) => (sim.controllers.add(fn), () => sim.controllers.delete(fn)),
};
sim.restoreWorld(); sim.reset('stand');
// Simulate the viewer using the motor lab (Act II) when the sandbox opens.
const origButton = ctx.button;
ctx.button = async (l) => {
  if (l === 'Continue the story' && panelEditors.length) {
    const ed = panelEditors[0];
    const err = { textContent: '' };
    ed.onRun(ed.value, err); log('LAB run default law, err=', JSON.stringify(err.textContent));
    passTime(3); log('  lab: pelvis', sim.pelvisHeight().toFixed(3), 'fallen', sim.fallen());
    ed.onRun('function motor(a, s, t, kp, kd) { return kp * (t - a); }', err); passTime(3); log('  lab no damping: fallen', sim.fallen(), 'err', JSON.stringify(err.textContent));
    ed.onRun('function motor() { return undefined.x; }', err); passTime(0.2); log('  lab throwing law: err=', JSON.stringify(err.textContent));
    ed.onRun('not code', err); log('  lab syntax error: err=', JSON.stringify(err.textContent));
  }
  return origButton(l);
};
const t0 = Date.now();
await act.run(ctx);
console.log(`DONE act ${which} in ${((Date.now() - t0) / 1000).toFixed(1)} s wall, sim t=${sim.time.toFixed(1)}`);
