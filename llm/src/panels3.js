// The side panels of chapter 3. Same idea as panels.js: everything on them is read live.

import { CLEAN, HALF } from './blame.js';
import { KNOBS } from './tiny.js';
import { photo } from './photos.js';
import { GEARS } from './sets/bike.js';

const num = (n) => Math.round(n).toLocaleString('en-US');
const pct = (p) => (p > 0.995 ? '99%+' : Math.round(p * 100) + '%');
const row = (k, v, cls = '') => `<span class="k">${k}</span><span class="v ${cls}">${v}</span>`;

// Who still had the lamp on. Every line here is in facts.js.
export const PEOPLE = [
  { name: 'Geoffrey Hinton', job: 'Student, Edinburgh', img: 'hinton', lines: ['His boss keeps saying: drop it.', 'He keeps saying: give me six more months.'], stamp: 'WON\'T LISTEN' },
  { name: 'David Rumelhart', job: 'Psychologist, San Diego', img: 'rumelhart', lines: ['Studies minds, not machines.', 'A friend says: like a dog with a bone. He wipes his blackboard with a sock.'], stamp: 'WON\'T STOP' },
  { name: 'Yann LeCun', job: 'Student, Paris', face: './tweets/ylecun.jpg', lines: ['Finds almost the same trick by himself.', 'Writes it down in French.'], stamp: 'NOBODY READ IT' },
  { name: 'Paul Werbos', job: 'Found it first, in 1974', img: 'werbos', lines: ['It\'s in his thesis. Almost nobody opens it.', 'He keeps writing.'], stamp: 'TOO EARLY' },
];

export function makePanels3({ world, ctx }) {
  return {
    gears: {
      make(el) {
        el.innerHTML = `<h3>Teeth at the back</h3><div class="gears">${GEARS.map((g) => `<button data-g="${g}">${g}</button>`).join('')}</div><div class="big-read"></div>`;
        el.querySelectorAll('button').forEach((b) => (b.onclick = () => {
          const bike = world.bike;
          if (bike.s.busy) return;
          bike.gear(+b.dataset.g);
          bike.turn(1);
          ctx().geared = (ctx().geared || 0) + 1;
          this.paint(el);
        }));
      },
      paint(el) {
        const b = world.bike;
        el.querySelectorAll('button').forEach((x) => x.classList.toggle('on', +x.dataset.g === b.s.teeth));
        el.querySelector('.big-read').innerHTML = `${b.matter}<small>metres for one push</small>`;
      },
    },
    guilt: {
      paint(el) {
        el.innerHTML = `<h3>Who did it</h3><div class="big-read">${HALF}<small>knobs did half of it</small></div><div class="readout">${row('did nothing at all', num(CLEAN), 'good')}${row('knobs in here', num(KNOBS))}</div>`;
      },
    },
    gps: {
      paint(el) {
        const e = world.earth, p = e.model.bets([48.8575, 2.3514]);
        el.innerHTML = `<h3>You're in Paris. It says</h3><div class="readout">${['Madrid', 'Paris', 'Berlin', 'Barcelona'].slice(0, e.model.n).map((w, k) => row(w, pct(p[k]), p[k] === Math.max(...p) ? (k === 1 ? 'good' : 'bad') : '')).join('')}${row('steps', e.s.steps)}</div>`;
      },
    },
    // The knob on the wall, for people who would rather slide than grab.
    wallknob: {
      make(el) {
        el.innerHTML = '<h3>The knob</h3><div class="ctl"><div class="row"><span>Turn it</span><span class="v"></span></div><input type="range" min="-1" max="2" step="0.01" aria-label="The knob"></div><div class="readout"></div>';
        el.querySelector('input').oninput = (e) => world.board.knob(+e.target.value);
      },
      paint(el) {
        const c = world.board.now, best = c.p[1] === Math.max(...c.p);
        el.querySelector('.ctl .v').textContent = c.w.toFixed(2).replace('-', '−');
        el.querySelector('input').value = c.w;
        el.querySelector('.readout').innerHTML = row('Paris', pct(c.p[1]), best ? 'good' : 'bad') + row('Madrid', pct(c.p[0])) + row('how wrong', c.wrong.toFixed(2));
      },
    },
    border: {
      paint(el) {
        const s = world.town.s;
        el.innerHTML = `<h3>Gets it right</h3><div class="big-read">${s.steps ? pct(s.right) : '?'}</div><div class="readout">${row('knobs', num(s.size || (s.middle ? 257 : 3)))}${row('steps', num(s.steps))}</div>`;
      },
    },
    person: {
      paint(el) {
        const k = ctx().desk;
        if (k === undefined) return (el.innerHTML = ''), el.classList.add('gone');
        el.classList.remove('gone');
        if (el.dataset.k === String(k)) return;
        el.dataset.k = k;
        const p = PEOPLE[k], pic = p.img && photo(p.img);
        el.innerHTML = `<figure><img src="${p.face || pic.src}" alt="${p.name}" style="object-position:${pic?.at || '50% 50%'}"></figure><b>${p.name}</b><small>${p.job}</small>${p.lines.map((l) => `<p>${l}</p>`).join('')}<i>${p.stamp}</i>`;
        el.style.animation = 'none';
        void el.offsetWidth;
        el.style.animation = '';
      },
    },
  };
}
