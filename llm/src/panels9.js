// The side panels of chapter 9. Same idea as panels.js: everything on them is read live.
import { alpha, makeCloud, young } from './mind9.js';

const row = (k, v, cls = '') => `<span class="k">${k}</span><span class="v ${cls}">${v}</span>`;
const slider = (name, min, max, step, v) => `<div class="ctl"><div class="row"><span>${name}</span><span class="v"></span></div><input type="range" min="${min}" max="${max}" step="${step}" value="${v}" aria-label="${name}"></div>`;
const pc = (x) => `${Math.round(x * 100)}%`;
export const noiseAt = (u) => 3 * (0.05 / 3) ** u; // the slider of the arrows: 0 is heavy static, 1 is almost none
export const leaning = (push) => makeCloud(young(), { n: 300, steps: 24, mu: 0, cls: 1, push, trail: 6 }).run();

export function makePanels9({ world, ctx, changed }) {
  const D = () => world.darkroom;
  const one = (el, set) => { el.querySelector('input').oninput = (e) => { set(+e.target.value); D().redraw(); changed(); }; };
  const show = (el, v, text) => { const inp = el.querySelector('input'); if (document.activeElement !== inp) inp.value = v; el.querySelector('.ctl .v').textContent = text; };
  return {
    // How much static is on the picture.
    noise9: {
      make(el) { el.innerHTML = `<h3>Add static</h3>${slider('Step', 0, 1000, 5, 0)}<div class="readout"></div>`; one(el, (v) => { const c = ctx(); c.t9 = v / 1000; c.far9 = Math.max(c.far9 || 0, c.t9); }); },
      paint(el) { const t = ctx().t9 || 0; show(el, Math.round(t * 1000), Math.round(t * 1000)); el.querySelector('.readout').innerHTML = row('picture', pc(alpha(t)), alpha(t) > 0.5 ? 'good' : '') + row('static', pc(1 - alpha(t)), alpha(t) < 0.5 ? 'bad' : ''); },
    },
    // The two dots of a picture.
    two9: {
      make(el) {
        el.innerHTML = `<h3>Your picture</h3>${slider('Left dot', -1, 1, 0.1, 0)}${slider('Right dot', -1, 1, 0.1, 0)}`;
        el.querySelectorAll('input').forEach((inp, i) => { inp.oninput = () => { (ctx().two9 ||= [0, 0])[i] = +inp.value; D().redraw(); changed(); }; });
      },
      paint(el) { const w = ctx().two9 || [0, 0]; el.querySelectorAll('input').forEach((inp, i) => { if (document.activeElement !== inp) inp.value = w[i]; }); el.querySelectorAll('.ctl .v').forEach((v, i) => (v.textContent = w[i] > 0.9 ? 'white' : w[i] < -0.9 ? 'black' : w[i].toFixed(1))); },
    },
    // How much static there is, for the arrows.
    time9: {
      make(el) { el.innerHTML = `<h3>How much static?</h3>${slider('Heavy → almost none', 0, 1, 0.01, 0)}<div class="readout"></div>`; one(el, (v) => { const c = ctx(); c.u9 = v; c.seen9 = Math.max(c.seen9 || 0, v); }); },
      paint(el) { const u = ctx().u9 || 0, s = noiseAt(u); show(el, u, s.toFixed(2)); el.querySelector('.readout').innerHTML = row('arrows say', s > 0.75 ? 'to the middle' : s > 0.3 ? 'hmm …' : 'nearest bit of curl', s < 0.3 ? 'good' : ''); },
    },
    // The practice of the little machine.
    learn9: {
      paint(el) { const t = ctx().learn9; el.innerHTML = `<h3>Practice</h3><div class="readout">${row('messy dots seen', (t?.seen || 0).toLocaleString('en-US'))}${row('misses by', (t?.t ? t.miss : 1).toFixed(2), t?.t && t.miss < 0.55 ? 'good' : 'bad')}</div>`; },
    },
    // Where the crowd ended up.
    tally9: {
      paint(el) {
        const c = D().s.map?.cloud, done = c?.done && (c.f ?? 1) >= 1, s = done && c.score(0.09);
        el.innerHTML = `<h3>300 dots</h3><div class="readout">${row('on the curl', done ? pc(s.on) : '…', s.on > 0.7 ? 'good' : 'bad')}${row('of the curl found', done ? pc(s.cover) : '…', s.cover > 0.7 ? 'good' : 'bad')}</div>`;
      },
    },
    // How hard to lean on the word "dogs".
    push9: {
      make(el) {
        el.innerHTML = `<h3>“dogs”, please</h3>${slider('Push', 1, 6, 0.5, 1)}<div class="readout"></div>`;
        el.querySelector('input').oninput = (e) => { const c = ctx(); c.push9 = +e.target.value; D().s.map = { ...D().s.map, cloud: leaning(c.push9) }; D().redraw(); changed(); };
      },
      paint(el) { const p = ctx().push9 || 1, s = D().s.map?.cloud?.score(0.09) || { on: 0, cover: 0 }; show(el, p, p.toFixed(1)); el.querySelector('.readout').innerHTML = row('real dogs', pc(s.on), s.on > 0.74 ? 'good' : 'bad') + row('different ones', `${Math.round(s.cover * 20)} kinds`); },
    },
  };
}
