// The side panels of chapter 4. Same idea as panels.js: everything on them is read live.

export const BEST = 816, DEAD = 15; // two of the thousand starts: one good, one where all three folds die
export const RED = [0.62, -0.78, 0.14]; // where the red thread lies: tip east, tip north, lift
const num = (n) => Math.round(n).toLocaleString('en-US');
const pct = (p) => (p > 0.995 ? '99%+' : Math.floor(p * 100) + '%');
const row = (k, v, cls = '') => `<span class="k">${k}</span><span class="v ${cls}">${v}</span>`;
// Flat pieces in the big networks, after each row of folds: counted on 9 million spots of the map (facts.js).
const PIECES = [244, 1077, 3588, 10440], ONEROW = 3124;
// 0.1 mm, doubled n times, in words.
export const tall = (n) => {
  const m = 1e-4 * 2 ** n, f = (v, u) => `${v < 10 ? v.toFixed(1).replace(/\.0$/, '') : num(v)}<small>${u}</small>`;
  return m < 0.01 ? f(m * 1000, 'millimetres') : m < 1 ? f(m * 100, 'centimetres') : m < 1000 ? f(m, 'metres') : f(m / 1000, 'kilometres');
};

export function makePanels4({ world, ctx }) {
  const T = () => world.theatre;
  const slider = (id, name) => `<div class="ctl"><div class="row"><span>${name}</span><span class="v" data-v="${id}"></span></div><input type="range" data-k="${id}" min="-1.2" max="1.2" step="0.01" aria-label="${name}"></div>`;
  return {
    rows: {
      paint(el) {
        const n = ctx().rows || 1;
        el.innerHTML = `<h3>Rows</h3><div class="big-read">${num(n)}</div><div class="readout">${row('folds', 0, 'bad')}${row('sheet', 'flat', 'bad')}</div>`;
      },
    },
    crease: {
      make(el) {
        el.innerHTML = `<h3>Your three knobs</h3>${slider(0, 'Tip it east')}${slider(1, 'Tip it north')}${slider(2, 'Lift it')}<div class="readout"></div>`;
        el.querySelectorAll('input').forEach((i) => (i.oninput = () => {
          const k = [...T().s.knobs];
          k[+i.dataset.k] = +i.value;
          if (Math.hypot(k[0], k[1]) < 0.05) k[0] = 0.05;
          T().tilt(k);
        }));
      },
      paint(el) {
        const k = T().s.knobs, on = T().off < 0.13;
        el.querySelectorAll('input').forEach((i) => document.activeElement !== i && (i.value = k[+i.dataset.k]));
        el.querySelectorAll('[data-v]').forEach((v) => (v.textContent = k[+v.dataset.v].toFixed(2).replace('-', '−')));
        el.querySelector('.readout').innerHTML = row('on the thread', on ? 'yes' : 'not yet', on ? 'good' : '');
      },
    },
    folds: {
      paint(el) {
        const s = T().s, n = s.row || 3;
        el.innerHTML = `<h3>Gets it right</h3><div class="big-read">${s.steps ? pct(s.right) : '?'}</div><div class="readout">${row('folds', n)}${row('knobs', num(n * 4 + 1))}${row('steps', num(s.steps))}</div>`;
      },
    },
    luck: {
      paint(el) {
        const s = T().s, good = s.right >= 0.78, dead = s.right < 0.7;
        el.innerHTML = `<h3>This start gets</h3><div class="big-read">${s.steps ? pct(s.right) : '?'}</div><div class="readout">${row('throws', ctx().throws || 0)}${row('verdict', s.busy ? '…' : dead ? 'learned nothing' : good ? 'alive' : 'meh', dead ? 'bad' : good ? 'good' : '')}</div>`;
      },
    },
    half: {
      paint(el) {
        const n = ctx().halved || 0;
        el.innerHTML = `<h3>Folds</h3><div class="big-read">${n}</div><div class="readout">${row('layers', 2 ** n)}</div>`;
      },
    },
    height: {
      paint(el) {
        const n = ctx().height || 0;
        el.innerHTML = `<h3>${n} folds</h3><div class="big-read">${tall(n)}</div>`;
      },
    },
    pieces: {
      paint(el) {
        const k = ctx().deep || 0;
        el.innerHTML = `<h3>${k ? `Row ${k} of 4` : 'One row'}</h3><div class="big-read">${num(k ? PIECES[k - 1] : ONEROW)}<small>flat pieces</small></div><div class="readout">${row('folds', k ? k * 32 : 128)}${k ? '' : row('gets it right', '93%')}</div>`;
      },
    },
    learning: {
      paint(el) {
        const s = T().s;
        el.innerHTML = `<h3>Gets it right</h3><div class="big-read">${pct(s.right)}</div><div class="readout">${row('steps', num(s.steps))}</div>`;
      },
    },
    unfold: {
      paint(el) {
        const off = ctx().unfolded;
        el.innerHTML = `<h3>Gets it right</h3><div class="big-read">${off ? '36%' : '98%'}</div><div class="readout">${row('knobs', num(3393))}${row('changed', 0)}${row('folds', off ? 'none' : 128, off ? 'bad' : 'good')}</div>`;
      },
    },
  };
}
