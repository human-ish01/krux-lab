// The side panels of chapter 2. Same idea as panels.js: everything on them is read live.

import { NUMBERS } from './sets/orbit.js';
import { BLUE, KNOBS, RED } from './tiny.js';

const num = (n) => Math.round(n).toLocaleString('en-US');
const f2 = (v) => (v < 0 ? '−' : '') + Math.abs(v).toFixed(2);
const pct = (p) => (p > 0.995 ? '99%+' : p >= 0.0995 ? Math.round(p * 100) + '%' : p < 0.0005 ? '0%' : (p * 100).toFixed(1) + '%');
const row = (k, v, cls = '') => `<span class="k">${k}</span><span class="v ${cls}">${v}</span>`;
const range = (label, min, max, step, value, cls = '') =>
  `<div class="ctl ${cls}"><div class="row"><span>${label}</span><span class="v"></span></div><input type="range" min="${min}" max="${max}" step="${step}" value="${value}" aria-label="${label}"></div>`;
const ms = (t) => (t >= 1 ? `${t.toFixed(0)} ms` : `${t.toFixed(3)} ms`);

export function makePanels2({ world, ctx }) {
  const odds = () => world.odds;
  return {
    // Pull Paris up and down.
    pull: {
      make(el) {
        el.innerHTML = `<h3>How wrong</h3><div class="big-read"></div>${range('Paris', 0.5, 99.5, 0.5, odds().s.p * 100)}`;
        el.querySelector('input').oninput = (e) => odds().pull(+e.target.value / 100);
      },
      paint(el) {
        const s = odds().s;
        el.querySelector('.big-read').textContent = f2(s.wrong);
        el.querySelector('.ctl .v').textContent = pct(s.p);
        el.querySelector('input').value = s.p * 100;
      },
    },
    // One dial. The line is drawn only where the reader has already been.
    dial: {
      make(el) {
        const id = odds().s.lock || 'red', K = id === 'red' ? RED : BLUE;
        el.dataset.id = id;
        el.innerHTML = `<h3>How wrong</h3><div class="big-read"></div><div class="curve"></div>${range(`${id} knob`, K.lo, K.hi, 0.05, odds().dials[id].at, id)}`;
        el.querySelector('input').oninput = (e) => odds().turn(id, +e.target.value);
      },
      paint(el) {
        const id = el.dataset.id, K = id === 'red' ? RED : BLUE, s = odds().s, at = odds().dials[id].at, color = id === 'red' ? '#dc2626' : '#2563eb';
        const X = (v) => 10 + ((v - K.lo) / (K.hi - K.lo)) * 260, Y = (l) => 92 - Math.min(1.3, l) * 62;
        const pts = [...s.seen[id]].sort((a, b) => a[0] - b[0]);
        el.querySelector('.big-read').innerHTML = `${f2(s.wrong)}<small>Paris ${pct(s.p)}</small>`;
        el.querySelector('.curve').innerHTML = `<svg viewBox="0 0 280 100"><line x1="10" y1="96" x2="270" y2="96" stroke="#e4e4e7"/>${pts.map(([v, l]) => `<circle cx="${X(v)}" cy="${Y(l)}" r="2.6" fill="${color}" opacity=".45"/>`).join('')}<circle cx="${X(at)}" cy="${Y(s.wrong)}" r="6.5" fill="${color}" stroke="#fff" stroke-width="2"/></svg>`;
        el.querySelector('.ctl .v').textContent = f2(at);
        el.querySelector('input').value = at;
      },
    },
    // The blue dial, while we look at what red can see.
    blue: {
      make(el) {
        el.innerHTML = `<h3>The red line</h3>${range('blue knob', BLUE.lo, BLUE.hi, 0.05, world.pair.s.blue, 'blue')}<div class="readout"></div>`;
        el.querySelector('input').oninput = (e) => world.pair.cut(+e.target.value);
      },
      paint(el) {
        const p = world.pair;
        el.querySelector('.ctl .v').textContent = f2(p.s.blue);
        el.querySelector('input').value = p.s.blue;
        el.querySelector('.readout').innerHTML = row('best red', f2(p.s.red)) + row('how wrong there', f2(p.wrong));
      },
    },
    tries: {
      paint(el) {
        const n = world.pair.s.pins;
        el.innerHTML = `<h3>${n} knob${n > 1 ? 's' : ''}</h3><div class="big-read">${num(10 ** n)}<small>tries</small></div>`;
      },
    },
    // How big is a step?
    stride: {
      make(el) {
        const c = ctx();
        c.rate ??= 0.05;
        // The slider is stretched so that small and huge both get room.
        el.innerHTML = `<h3>Size of a step</h3>${range('small → huge', 0, 1, 0.01, Math.log(c.rate / 0.02) / Math.log(200))}<div class="readout"></div>`;
        el.querySelector('input').oninput = (e) => ((c.rate = 0.02 * 200 ** +e.target.value), this.paint(el));
      },
      paint(el) {
        const c = ctx(), f = world.forest;
        el.querySelector('.ctl .v').textContent = f2(c.rate);
        el.querySelector('.readout').innerHTML = row('last walk', !f.s.steps || f.s.busy ? '…' : f.home ? `home in ${f.s.steps} steps` : f.s.flew ? 'flew off' : 'not home', f.s.busy || !f.s.steps ? '' : f.home ? 'good' : 'bad');
      },
    },
    // The six numbers of a path in the sky.
    six: {
      make(el) {
        const o = world.orbit;
        el.innerHTML = `<h3>Off by</h3><div class="big-read"></div><div class="six">${NUMBERS.map((n, k) => range(n, 0, 1, 0.002, o.s.q[k])).join('')}</div>`;
        el.querySelectorAll('input').forEach((i, k) => (i.oninput = () => o.turn(k, +i.value)));
      },
      paint(el) {
        const s = world.orbit.s, big = el.querySelector('.big-read');
        big.innerHTML = `${s.wrong < 9.5 ? s.wrong.toFixed(1) : num(s.wrong)}<small>million km</small>`;
        big.classList.toggle('good', world.orbit.fits);
        el.querySelectorAll('input').forEach((i, k) => +i.value !== s.q[k] && (i.value = s.q[k]));
      },
    },
    moved: {
      paint(el) {
        const m = ctx().moved;
        el.innerHTML = `<h3>Knobs that moved</h3><div class="big-read">${m ? num(m.n) : '?'}<small>of ${num(KNOBS)}</small></div><div class="readout">${row('you', !m ? '…' : m.how === 'teach' ? 'taught it' : 'asked it')}${m?.says ? row('it said', m.says, 'good') : ''}</div>`;
      },
    },
    sure: {
      paint(el) {
        const s = odds().s, c = ctx();
        el.innerHTML = `<h3>Paris</h3><div class="big-read">${pct(s.p)}</div><div class="readout">${row('how wrong', f2(s.wrong))}${row('steps', c.steps || 0)}${row('knobs moving', num(KNOBS))}</div>`;
      },
    },
    says: {
      paint(el) {
        const s = world.worm.says;
        el.innerHTML = `<h3>The capital of France is</h3><div class="big-read">${s.word}</div><div class="readout">${row('sure of it', pct(s.p))}${row('how wrong', f2(s.wrong), s.wrong > 1 ? 'bad' : 'good')}</div>`;
      },
    },
    scrub: {
      make(el) {
        el.innerHTML = `<h3>The capital of France is</h3><div class="big-read"></div>${range('before → after', 0, 1, 0.01, 1)}`;
        el.querySelector('input').oninput = (e) => {
          ctx().scrubbed = (ctx().scrubbed || 0) + 1;
          world.worm.slide(+e.target.value);
          this.paint(el);
        };
      },
      paint(el) {
        const s = world.worm.says;
        el.querySelector('.big-read').innerHTML = `${s.word}<small>${pct(s.p)}</small>`;
        el.querySelector('.ctl .v').textContent = '';
      },
    },
    turn: {
      make(el) {
        el.innerHTML = `<h3>Turn the can</h3>${range('turn', -1.6, 1.6, 0.02, world.shadow.s.turn)}`;
        el.querySelector('input').oninput = (e) => world.shadow.turn(+e.target.value);
      },
      paint(el) {
        el.querySelector('.ctl .v').textContent = '';
      },
    },
    rooms: {
      paint(el) {
        const s = world.doors.s, share = s.tries ? s.stuck / s.tries : null;
        el.innerHTML = `<h3>${s.n} door${s.n > 1 ? 's' : ''}</h3><div class="big-read">${share === null ? '?' : pct(share)}<small>trapped</small></div>
          <div class="readout">${row('rooms tried', num(s.tries))}${row('trapped', num(s.stuck), s.stuck ? 'bad' : 'good')}</div>`;
      },
    },
    hundred: {
      paint(el) {
        const s = world.peaks.s, c = ctx();
        const line = (v) => (v === null || v === undefined ? '…' : `${v} of 100`);
        el.innerHTML = `<h3>Reached the bottom</h3><div class="readout">${row('two directions', line(c.rained ?? s.rained), 'bad')}${row(`all ${world.peaks.knobs}`, line(s.freed), s.freed > 50 ? 'good' : '')}</div>`;
      },
    },
    lie: {
      paint(el) {
        const s = odds().s, c = ctx();
        el.innerHTML = `<h3>${c.about || 'The capital of France is'}</h3><div class="big-read">${pct(s.p)}<small>Rome</small></div><div class="readout">${row('lies read', c.lies || 0)}</div>`;
      },
    },
    clock: {
      paint(el) {
        const r = ctx().raced, w = world.tiny.s;
        el.innerHTML = `<h3>One step for Tiny</h3><div class="readout">
          ${row('one by one', !r ? (w.swept >= 0 ? `${num(w.swept)} knobs…` : '…') : ms(r.a), r ? 'bad' : '')}
          ${r?.b !== undefined || ctx().second ? row('the other way', r?.b ? ms(r.b) : '…', r?.b ? 'good' : '') : ''}
          ${r?.b ? row('same arrows?', r.same ? 'yes, all of them' : 'no', r.same ? 'good' : 'bad') : ''}</div>${r?.b ? `<p class="desc" style="margin-bottom:0">${num(Math.round(r.a / r.b / 100) * 100)} times faster.</p>` : ''}`;
      },
    },
  };
}
