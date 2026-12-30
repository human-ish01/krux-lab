// The side panels of chapter 6. Same idea as panels.js: everything on them is read live.
import { BIG, chin, FIT, GOPHER, MODELS, READ } from './scale6.js';
import { words } from './sets/sheets6.js';
import * as D from './sets/sheets6.js';

const row = (k, v, cls = '') => `<span class="k">${k}</span><span class="v ${cls}">${v}</span>`;
const big = (title, n, unit = '', rows = '') => `<h3>${title}</h3><div class="big-read">${n}${unit ? `<small>${unit}</small>` : ''}</div>${rows ? `<div class="readout">${rows}</div>` : ''}`;
const pct = (p) => (p >= 0.995 ? '99%+' : p < 0.01 ? (p * 100).toFixed(1) + '%' : Math.round(p * 100) + '%');
// A slider that runs along powers of ten.
const LOG = (lo, hi) => ({ to: (v) => Math.round(((Math.log10(v) - lo) / (hi - lo)) * 1000), from: (q) => 10 ** (lo + ((hi - lo) * q) / 1000) });
const NS = LOG(9, 12.5), DS = LOG(10.5, 13.5);

export function makePanels6({ world, ctx, changed }) {
  const S = () => world.study;
  return {
    bet: {
      make(el) {
        el.innerHTML = '<h3>The bet on the real word</h3><div class="ctl"><div class="row"><span>Bet</span><span class="v"></span></div><input type="range" min="1" max="99" step="1" value="50" aria-label="The bet on the real word"></div><div class="readout"></div>';
        el.querySelector('input').oninput = (e) => {
          const p = +e.target.value / 100, c = ctx();
          S().needle(-Math.log(p));
          (c.bets6 ||= []).push(p);
          changed();
        };
      },
      paint(el) {
        const v = S().s.dial, p = Math.exp(-v), i = el.querySelector('input');
        if (document.activeElement !== i) i.value = Math.round(p * 100);
        el.querySelector('.v').textContent = pct(p);
        el.querySelector('.readout').innerHTML = row('surprise', v.toFixed(2), v > Math.log(100) - 0.01 ? 'bad' : v < 0.2 ? 'good' : '');
      },
    },
    reading: {
      paint(el) {
        const toks = READ[ctx().reader || 1], n = Math.max(1, Math.min(toks.length, Math.round(toks.length * S().s.k))), seen = toks.slice(0, n), avg = seen.reduce((a, [, l]) => a + l, 0) / n;
        el.innerHTML = big(`Machine ${ctx().reader || 1}`, avg.toFixed(2), 'average surprise', row('words read', `${n} of ${toks.length}`) + row('knobs', words(MODELS[(ctx().reader || 1) - 1].N)));
      },
    },
    six: {
      paint(el) {
        const k = Math.min(1, S().s.k), done = k >= 1;
        el.innerHTML = `<h3>Six machines</h3><div class="readout">${MODELS.slice(0, 6).map((m, i) => row(`No. ${i + 1}`, done ? m.loss.toFixed(3) : '…')).join('')}</div>`;
      },
    },
    flops: {
      paint(el) {
        // The story's own numbers: the cart, GPT-3's machine, and one site at the end of 2026 (facts.js).
        const r = world.racks.s, today = r.aisles > 100, cards = r.aisles === 11 ? 10000 : today ? 1480000 : r.cards;
        el.innerHTML = today
          ? big('Cards', '1.5 million', 'H100 class', row('power', '1.2 gigawatts') + row('one site, 2026', 'estimated'))
          : big('Cards', cards.toLocaleString('en-US'), 'V100, 2020', row('sums a second', cards ? `${(cards / 33).toFixed(cards < 330 ? 1 : 0)} petaflops` : '…'));
      },
    },
    knobs6: {
      make(el) {
        el.innerHTML = `<h3>Your machine</h3>
          <div class="ctl"><div class="row"><span>Knobs, N</span><span class="v n"></span></div><input class="n" type="range" min="0" max="1000" step="1" aria-label="Knobs"></div>
          <div class="ctl"><div class="row"><span>Words read, D</span><span class="v d"></span></div><input class="d" type="range" min="0" max="1000" step="1" aria-label="Words read"></div>
          <div class="readout"></div>`;
        const put = () => {
          const c = ctx();
          c.N6 = NS.from(+el.querySelector('input.n').value);
          c.D6 = DS.from(+el.querySelector('input.d').value);
          S().board(D.live(c.N6, c.D6));
          changed();
        };
        el.querySelectorAll('input').forEach((i) => (i.oninput = put));
      },
      paint(el) {
        const c = ctx(), N = c.N6 || GOPHER.N, Dd = c.D6 || GOPHER.D, a = document.activeElement;
        const n = el.querySelector('input.n'), d = el.querySelector('input.d');
        if (a !== n) n.value = NS.to(N);
        if (a !== d) d.value = DS.to(Dd);
        el.querySelector('.v.n').textContent = words(N);
        el.querySelector('.v.d').textContent = words(Dd);
        const L = chin(N, Dd), money = (N * Dd) / (GOPHER.N * GOPHER.D);
        el.querySelector('.readout').innerHTML = row('score', L.toFixed(3), GOPHER.beats(N, Dd) ? 'good' : '') + row('Gopher', GOPHER.score.toFixed(3)) + row('money', money.toFixed(2) + ' × Gopher', money > 1.0001 ? 'bad' : '');
      },
    },
    envelope: {
      paint(el) {
        el.innerHTML = big('Machine 7', BIG.loss.toFixed(3), 'real score', row('the guess', FIT.pred.toFixed(3)) + row('off by', (FIT.off * 100).toFixed(1) + '%', FIT.hit ? 'good' : 'bad'));
      },
    },
    islands: {
      paint(el) {
        const k = S().s.k;
        el.innerHTML = big('Digits it never saw', k >= 1 ? `${D.CLOUD_RIGHT}` : '?', `of ${D.CLOUD_OF}`, row('read right', k >= 1 ? pct(D.CLOUD_RIGHT / D.CLOUD_OF) : '…'));
      },
    },
    gap: {
      paint(el) {
        const s = S().s, what = ctx().gapOf || 'beads', n = s[what], all = what === 'beads' ? n : what === 'tiles' ? n * n : n * n * n, side = { beads: 1.1, tiles: 0.34, cubes: 0.26 }[what];
        el.innerHTML = big({ beads: 'Beads on the wire', tiles: 'Tiles in the tray', cubes: 'Sugar cubes' }[what], n ? all.toLocaleString('en-US') : '0', '', row('gap', n ? `${((side / n) * 100).toFixed(1)} cm` : '…') + row('directions', { beads: 1, tiles: 2, cubes: 3 }[what]));
      },
    },
  };
}
