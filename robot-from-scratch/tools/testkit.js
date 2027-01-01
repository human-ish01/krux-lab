// For testing in a tab the browser has put to sleep (no animation frames): run the course by hand.
// In the page: const T = await import('/tools/testkit.js'); await T.run(2)
// Timers in a background tab are slowed to one a second; a worker's are not.
const clock = new Worker(URL.createObjectURL(new Blob(['onmessage = ({ data: [id, ms] }) => setTimeout(() => postMessage(id), ms)'])));
const due = new Map();
let ids = 1e6;
clock.onmessage = ({ data }) => { const f = due.get(data); due.delete(data); f?.(); };
const later = (f, ms = 0, ...a) => { const id = ++ids; due.set(id, () => f(...a)); clock.postMessage([id, ms]); return id; };
const clear = window.clearTimeout.bind(window);
window.setTimeout = later;
window.clearTimeout = (id) => { if (!due.delete(id)) clear(id); };
window.requestAnimationFrame = (f) => later(() => f(performance.now()), 16);
let t = performance.now();
export async function run(sec, fps = 30) {
  while (!window.course) await new Promise((r) => setTimeout(r, 300));
  course.stage.timer = { update() {}, getDelta: () => 1 / fps, getElapsed: () => t / 1000 };
  t = Math.max(t, performance.now());
  for (let i = 0; i < sec * fps; i++) { t += 1000 / fps; course.tick(t); if (i % 6 === 5) await new Promise((r) => setTimeout(r)); }
}
export const see = () => ({
  chapter: document.querySelector('#act-label').textContent,
  line: document.querySelector('#dialogue:not(.hidden) .line')?.textContent,
  hint: document.querySelector('#dialogue:not(.hidden) .d-hint')?.textContent,
  choices: [...document.querySelectorAll('#choices:not(.hidden) .q, #choices:not(.hidden) .opt')].map((e) => e.textContent),
  actions: [...document.querySelectorAll('#actions:not(.hidden) .label, #actions:not(.hidden) button')].map((e) => e.textContent),
  story: [...document.querySelectorAll('#story-card:not(.hidden) .body p')].map((e) => e.textContent),
  lab: [...document.querySelectorAll('#lab > *')].map((e) => e.innerText.slice(0, 300)),
  paper: document.querySelector('#lesson:not(.hidden) h2')?.textContent,
  toasts: [...document.querySelectorAll('.toast')].map((e) => e.innerText),
});
const slowTimeout = later;
const nap = (ms) => new Promise((r) => slowTimeout(r, ms));
export function fast(k = 6) { window.setTimeout = (f, ms = 0, ...a) => slowTimeout(f, ms / k, ...a); } // pauses pass k times quicker
const vis = (s) => document.querySelector(s);
// Press Next through the talking until the reader has to do something. Returns what was said.
export async function play(max = 40, stop = null) {
  const said = [];
  let idle = 0, last = '';
  for (let n = 0; n < max * 4 && idle < 26; n++) {
    await run(0.25, 20);
    await nap(45);
    const line = vis('#dialogue:not(.hidden) .line')?.textContent || vis('#story-card:not(.hidden) .body')?.textContent || '', b = vis('#dialogue:not(.hidden) .nav-next:not([disabled])'), ex = vis('#choices:not(.hidden) .explain button');
    if (line && line !== last && !line.startsWith(last)) said.push(line);
    else if (line && said.length) said[said.length - 1] = line;
    last = line;
    if (stop && stop()) break;
    if (vis('#choices:not(.hidden) .opt') && !ex) break;
    if (vis('#actions:not(.hidden) button')) break;
    if (ex) { ex.click(); idle = 0; continue; }
    if (b && getComputedStyle(b).display !== 'none') { b.click(); idle = 0; } else idle++;
  }
  return { said, ...see(), errors: window.ERR };
}
export const pick = (i) => document.querySelectorAll('#choices:not(.hidden) .opt')[i].click();
export const act = (i = 0) => document.querySelectorAll('#actions:not(.hidden) button')[i].click();
window.ERR = [];
addEventListener('error', (e) => window.ERR.push(e.message));
const ce = console.error; console.error = (...a) => { window.ERR.push(a.map((x) => x?.stack || String(x)).join(' ').slice(0, 400)); ce(...a); };
// Keep pressing Next until something matching sel is on the page (or `real` seconds of real time pass).
export async function to(sel, real = 30) {
  const t0 = performance.now(), said = [], seen = () => [...document.querySelectorAll(sel)].some((e) => e.offsetParent !== null || e.getClientRects().length);
  let last = '';
  while (performance.now() - t0 < real * 1000) {
    await run(0.2, 20);
    await nap(30);
    if (seen()) return { ok: true, said };
    const line = vis('#dialogue:not(.hidden) .line')?.textContent || '', b = vis('#dialogue:not(.hidden) .nav-next:not([disabled])'), ex = vis('#choices:not(.hidden) .explain button');
    if (line !== last && line) { if (last && line.startsWith(last)) said[said.length - 1] = line; else said.push(line); last = line; }
    if (ex) ex.click(); else if (b) b.click();
  }
  return { ok: false, said, ...see(), errors: window.ERR };
}
export const OPT = '#choices:not(.hidden) .opt:not(.picked)', ACT = '#actions:not(.hidden) button';
export async function choose(i, real) { const r = await to(OPT, real); if (r.ok) { r.q = see().choices; pick(i); await nap(60); } return r; }
export async function press(i = 0, real) { const r = await to(ACT, real); if (r.ok) { r.q = see().actions; act(i); await nap(60); } return r; }
export async function hold(real) { await run(0.5); await nap(real * 1000); } // let the page's own animations finish before a picture
const ev = (type, x, y, target = window, extra = {}) => target.dispatchEvent(new PointerEvent(type, { clientX: x, clientY: y, button: type === 'pointermove' ? -1 : 0, pointerId: 1, pointerType: 'mouse', bubbles: true, ...extra }));
export async function drag(from, to, { sec = 0.6, target = course.stage.renderer.domElement, hold: h = 0.2 } = {}) {
  ev('pointerdown', ...from, target);
  for (let i = 1; i <= 10; i++) { ev('pointermove', from[0] + ((to[0] - from[0]) * i) / 10, from[1] + ((to[1] - from[1]) * i) / 10, target); await run(sec / 10); }
  await run(h);
  ev('pointerup', ...to, target);
}
export const move = (x, y) => ev('pointermove', x, y, course.stage.renderer.domElement, { movementX: 30, movementY: 10 });
export function slide(input, v) { input.value = v; input.dispatchEvent(new Event('input', { bubbles: true })); }
export const body = (n) => { const s = course.duck.sim, b = s.bodies.indexOf(n); return course.stage.pixel([...s.d.xpos.subarray(3 * b, 3 * b + 3)]); };
// chapter 5: go through the parts; stop with the duck missing part n
export async function pullPart(real = 12) {
  const go = () => document.querySelector('.labcard .go:not([disabled])');
  const t0 = performance.now();
  while (!go() && performance.now() - t0 < real * 1000) { await run(0.2, 20); await nap(20); }
  go().click();
  while (!document.querySelector('.labcard .gone:not([hidden])') && performance.now() - t0 < real * 1000) { await run(0.2, 20); await nap(20); }
  return { name: document.querySelector('.labcard h2').textContent, gone: document.querySelector('.labcard .gone').textContent, up: +course.duck.sim.upright.toFixed(2) };
}
// chapter 7: one joint. good = heat both, feed, leave
export async function joint(good = true) {
  const cv = document.querySelector('.labcard canvas'), r = cv.getBoundingClientRect(), at = (x, y) => [r.left + (x / 760) * r.width, r.top + (y / 360) * r.height];
  const P = (t, x, y) => cv.dispatchEvent(new PointerEvent(t, { clientX: at(x, y)[0], clientY: at(x, y)[1], pointerType: 'mouse', bubbles: true }));
  P('pointermove', 398, 230);
  await run(good ? 2.1 : 0.2);
  P('pointerdown', 398, 230); await run(1.0); P('pointerup', 398, 230);
  const mid = document.querySelector('.labcard .msg').textContent;
  if (window.SHOT) return mid;
  P('pointermove', 650, 60); await run(2.5);
  return [mid, document.querySelector('.labcard .msg').textContent];
}
// chapter 8: join two pins by their names, with real pointer events
export async function wire(a, b) {
  const pin = (s) => [...document.querySelectorAll('.wiring [role=button]')].find((e) => e.getAttribute('aria-label') === s), c = (e) => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  const A = pin(a), p = c(A), q = c(pin(b));
  A.dispatchEvent(new PointerEvent('pointerdown', { clientX: p[0], clientY: p[1], bubbles: true }));
  dispatchEvent(new PointerEvent('pointermove', { clientX: q[0], clientY: q[1] }));
  dispatchEvent(new PointerEvent('pointerup', { clientX: q[0], clientY: q[1] }));
  await run(0.2);
  return document.querySelector('.wiring .msg').textContent;
}
export async function untilTrue(f, real = 25, each) { const t0 = performance.now(); while (performance.now() - t0 < real * 1000) { if (f()) return true; each?.(); await run(0.2, 20); await nap(25); } return false; }
export const next = () => (vis('#choices:not(.hidden) .explain button') || vis('#dialogue:not(.hidden) .nav-next:not([disabled])'))?.click();
// chapter 9: let the page build up to step n (needs several calls: each lasts at most `real` seconds)
export async function buildTo(n, real = 40) {
  const steps = () => +(document.querySelector('.bench-card:not(.hidden) .where')?.textContent.match(/Step (\d+)/)?.[1] || 0);
  const said = [];
  let last = '';
  const ok = await untilTrue(() => steps() > n || document.querySelector('.sockets'), real, () => {
    const l = vis('#dialogue:not(.hidden) .line')?.textContent; if (l && l !== last) { if (last && l.startsWith(last)) said[said.length - 1] = l; else said.push(l); last = l; }
    next();
    document.querySelector('.bench-card:not(.hidden) [data-rest]:not([disabled])')?.click();
    document.querySelector(ACT)?.click();
  });
  return { ok, step: steps(), said, errors: window.ERR };
}
// chapter 10: change the program (from -> to) and run it
export const go = () => document.querySelector('.coder .go').click();
export function edit(from, into) { const t = document.querySelector('.editor textarea'); const was = t.value; t.value = t.value.replace(from, into); t.dispatchEvent(new Event('input', { bubbles: true })); return was !== t.value; }
export const line = (re, real = 25) => untilTrue(() => re.test(vis('#dialogue:not(.hidden) .line')?.textContent || ''), real, next);
