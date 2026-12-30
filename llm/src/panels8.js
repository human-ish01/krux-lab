// The side panels of chapter 8. Same idea as panels.js: everything on them is read live.
import { pc, shares, SIX, size, bytes, TRAITS } from './mind8.js';

const row = (k, v, cls = '') => `<span class="k">${k}</span><span class="v ${cls}">${v}</span>`;
const slider = (name, min, max, v) => `<div class="ctl"><div class="row"><span>${name}</span><span class="v"></span></div><input type="range" min="${min}" max="${max}" step="1" value="${v}" aria-label="${name}"></div>`;

export function makePanels8({ world, ctx, changed }) {
  const X = () => world.exchange;
  return {
    // Who picked up, and what they said.
    jack8: {
      paint(el) {
        const j = ctx().jack8, says = ['“The.” Thanks for nothing.', '“I\'m a thing.” Whose thing?', '“Of.” Of what?', '“People aren\'t sure about me.”', '“Is.” Is what?', 'It called itself. Lonely.'];
        el.innerHTML = `<h3>${j === undefined ? 'Nobody yet' : SIX[j] + ' picks up'}</h3><p style="margin:6px 0 0">${j === undefined ? 'Click a name in the top row.' : says[j]}</p>`;
      },
    },
    // What the asking word is looking for: four little sliders, 0 to 2.
    want8: {
      make(el) {
        el.innerHTML = `<h3>“very” looks for</h3><div class="six-sliders">${TRAITS.map((t) => slider(t[0].toUpperCase() + t.slice(1), 0, 2, 0)).join('')}</div><div class="readout"></div>`;
        el.querySelectorAll('input').forEach((inp, i) => { inp.oninput = () => { (ctx().want8 ||= [0, 0, 0, 0])[i] = +inp.value; X().redraw(); changed(); }; });
      },
      paint(el) {
        const w = ctx().want8 || [0, 0, 0, 0], P = shares(w), best = P.indexOf(Math.max(...P));
        el.querySelectorAll('input').forEach((inp, i) => { if (document.activeElement !== inp) inp.value = w[i]; });
        el.querySelectorAll('.ctl .v').forEach((v, i) => (v.textContent = w[i]));
        el.querySelector('.readout').innerHTML = row('best match', w.some(Boolean) ? SIX[best] : 'nobody', best === 3 && w.some(Boolean) ? 'good' : 'bad') + row('its share', w.some(Boolean) ? pc(P[best]) : '…');
      },
    },
    // The volume: what the matches are divided by.
    volume8: {
      make(el) {
        el.innerHTML = `<h3>Turn it down</h3>${slider('Divide by', 1, 12, 1)}<div class="readout"></div>`;
        el.querySelector('input').oninput = (e) => { const c = ctx(); c.by8 = +e.target.value; (c.tried8 ||= new Set()).add(c.by8 > 6 ? 'soft' : c.by8 === 2 ? 'two' : ''); X().redraw(); changed(); };
      },
      paint(el) {
        const by = ctx().by8 || 1, P = shares([1, 0, 2, 0], by), inp = el.querySelector('input');
        if (document.activeElement !== inp) inp.value = by;
        el.querySelector('.ctl .v').textContent = by;
        el.querySelector('.readout').innerHTML = row('Wikipedia', pc(P[3])) + row('reliability', pc(P[1])) + row('everybody else', pc(P[0] + P[2] + P[4] + P[5]));
      },
    },
    // How long the text is.
    words8: {
      make(el) {
        el.innerHTML = `<h3>How long is the text?</h3>${slider('Words', 2, 100, 9)}<div class="readout"></div>`;
        el.querySelector('input').oninput = (e) => { ctx().n8 = +e.target.value; X().redraw(); changed(); };
      },
      paint(el) {
        const n = ctx().n8 || 9, inp = el.querySelector('input');
        if (document.activeElement !== inp) inp.value = n;
        el.querySelector('.ctl .v').textContent = n;
        el.querySelector('.readout').innerHTML = row('words', `${(n / 9).toFixed(1)} ×`) + row('matches', `${((n * n) / 81).toFixed(1)} ×`, 'bad');
      },
    },
    // One card on the cabinet is about 7 KB of memory.
    mem8: {
      paint(el) {
        const b = bytes[ctx().plan8 || 'all'];
        el.innerHTML = `<h3>For one word</h3><div class="big-read">${size(b)}</div><div class="readout">${row('a chat of 100,000', size(b * 1e5), b * 1e5 > 1e11 ? 'bad' : 'good')}${row('one big AI chip', '192 GB')}</div>`;
      },
    },
  };
}
