// The side panels of chapter 7. Same idea as panels.js: everything on them is read live.
import { FEATURE, miss, NEURON, NOTES, pc, share, SUSPECT, DOUBT, used } from './mind7.js';

const row = (k, v, cls = '') => `<span class="k">${k}</span><span class="v ${cls}">${v}</span>`;

export function makePanels7({ world, ctx, changed }) {
  const B = () => world.booth;
  return {
    // Which key was pressed last.
    keys7: {
      paint(el) {
        const c = ctx(), n = c.key7;
        el.innerHTML = `<h3>You pressed</h3><div class="big-read">${n === undefined ? '…' : NOTES[n]}</div>`;
      },
    },
    chord7: {
      paint(el) {
        el.innerHTML = `<h3>Three keys</h3><div class="big-read" style="font-size:30px">${ctx().chordName7 || '…'}</div>`;
      },
    },
    // Six sliders. They have no names, just like the ideas in a real machine.
    mix7: {
      make(el) {
        el.innerHTML = `<h3>Six chords, no names</h3><div class="six-sliders">${[0, 1, 2, 3, 4, 5].map((i) => `<div class="ctl"><div class="row"><span>Slider ${i + 1}</span><span class="v"></span></div><input type="range" min="0" max="10" step="1" value="0" aria-label="Slider ${i + 1}"></div>`).join('')}</div><div class="readout"></div>`;
        el.querySelectorAll('input').forEach((inp, i) => {
          inp.oninput = () => {
            const c = ctx();
            (c.mix7 ||= [0, 0, 0, 0, 0, 0])[i] = +inp.value / 10;
            B().redraw();
            changed();
          };
        });
      },
      paint(el) {
        const m = ctx().mix7 || [0, 0, 0, 0, 0, 0], off = miss(m);
        el.querySelectorAll('input').forEach((inp, i) => { if (document.activeElement !== inp) inp.value = Math.round(m[i] * 10); });
        el.querySelectorAll('.ctl .v').forEach((v, i) => (v.textContent = m[i].toFixed(1)));
        el.querySelector('.readout').innerHTML = row('off by', `${Math.round(off * 100)}%`, off < 0.01 ? 'good' : 'bad') + row('sliders used', used(m), used(m) <= 2 ? 'good' : 'bad');
      },
    },
    // What the big knob is holding, and what that does to four words. A word outside its ten best bets counts as 0%.
    held7: {
      paint(el) {
        const s = B().s, D = s.dial === 'feature' ? FEATURE : NEURON, bets = D.bets[s.stop];
        el.innerHTML = `<h3>${s.dial === 'feature' ? `Idea ${DOUBT.toLocaleString('en-US')}` : `Lamp ${SUSPECT}`}</h3><div class="big-read">${String(D.stops[s.stop]).replace('-', '−')}</div><div class="readout">${(s.dial === 'feature' ? ['questionable', 'question', 'much', 'important'] : ['high', 'low', 'questionable', 'poor']).map((w) => row(w, share(bets, w) ? pc(share(bets, w)) : '0%', share(bets, w) > share(D.bets[D.home], w) * 1.05 ? 'good' : share(bets, w) < share(D.bets[D.home], w) * 0.95 ? 'bad' : '')).join('')}</div>`;
      },
    },
  };
}
