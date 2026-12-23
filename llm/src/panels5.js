// The side panels of chapter 5. Same idea as panels.js: everything on them is read live.
import { rightBy } from './album5.js';
import { ALBUM, FACE, FIRST, NEAR } from './said.js';

const num = (n) => Math.round(n).toLocaleString('en-US');
const pct = (p) => (p > 0.995 ? '99%+' : Math.floor(p * 100) + '%');
const row = (k, v, cls = '') => `<span class="k">${k}</span><span class="v ${cls}">${v}</span>`;
const big = (title, n, unit = '', rows = '') => `<h3>${title}</h3><div class="big-read">${n}${unit ? `<small>${unit}</small>` : ''}</div>${rows ? `<div class="readout">${rows}</div>` : ''}`;
const ALL = 14197122; // photos in ImageNet
const EYE = [101, 98]; // the dot in the middle of the closest shot

export function makePanels5({ world, ctx }) {
  const W = () => world.wall;
  return {
    dot: { paint: (el) => { const [r, g, b] = W().dot(...EYE); el.innerHTML = `<h3>One dot</h3><div class="readout">${row('red', r)}${row('green', g)}${row('blue', b)}</div>`; } },
    dots: {
      paint(el) {
        let t = '';
        for (let k = 0; k < 40; k++) t += W().dot(EYE[0] - 6 + (k % 13), EYE[1] + Math.floor(k / 13)).join(' ') + ' ';
        el.innerHTML = `<h3>The whole photo</h3><div class="big-read">${num(150528)}<small>numbers</small></div><p class="numbers5">${t}…</p>`;
      },
    },
    changed: { paint: (el) => { const n = W().differs; el.innerHTML = big('Numbers that changed', num(n), 'of 150,528', n ? row('the cat', 'still a cat') : ''); } },
    rule: {
      paint(el) {
        const k = ctx().rule;
        if (k === null || k === undefined) return void (el.innerHTML = `<h3>Your rule</h3><div class="big-read">?</div>`);
        const q = ALBUM.rules[k], wrong = ALBUM.cats.filter((c, i) => !c && q.lets[i]).length, lost = ALBUM.cats.filter((c, i) => c && !q.lets[i]).length;
        el.innerHTML = `<h3>“${q.name}”</h3><div class="big-read">${rightBy(k)}<small>of 9 right</small></div><div class="readout">${row('not a cat, let in', wrong, wrong ? 'bad' : 'good')}${row('cats lost', lost, lost ? 'bad' : 'good')}</div>`;
      },
    },
    plug: { paint: (el) => (el.innerHTML = big('Knobs you need', num(4096 * 150528), 'for one row', row('switches in the row', '4,096') + row('each one sees', 'every dot'))) },
    peek: { paint: (el) => (el.innerHTML = big('You have seen', Math.round(W().seen * 100) + '%', 'of the photo')) },
    beep: {
      paint(el) {
        const h = W().heard;
        el.innerHTML = `<h3>It says</h3><div class="big-read">${h > 0.72 ? 'THIS!' : h > 0.35 ? 'warm' : h > 0.08 ? 'hmm' : 'nothing'}</div><div class="bar5"><i style="width:${Math.round(h * 100)}%"></i></div>`;
      },
    },
    upright: { paint: (el) => { const s = world.slides; el.innerHTML = big('“Which way is up?”', pct(s.right), 'right', row('steps', num(s.step)) + row('just guessing', '25%')); } },
    angle: {
      make(el) {
        el.innerHTML = '<h3>Turn the edge</h3><div class="ctl"><div class="row"><span>Angle</span><span class="v"></span></div><input type="range" min="0" max="180" step="1" aria-label="Angle"></div><div class="readout"></div>';
        el.querySelector('input').oninput = (e) => world.slides.turn(+e.target.value);
      },
      paint(el) {
        const s = world.slides, q = s.likes(), i = el.querySelector('input');
        if (document.activeElement !== i) i.value = s.s.angle;
        el.querySelector('.v').textContent = Math.round(s.s.angle) + '°';
        el.querySelector('.readout').innerHTML = row('the cell', q > 0.85 ? 'fires!' : q > 0.3 ? 'a little' : 'silent', q > 0.85 ? 'good' : '');
      },
    },
    says: { paint: (el) => (el.innerHTML = `<h3>What is it?</h3><div class="readout">${FIRST.says.map(([n, p], i) => row(n.toLowerCase(), p, i ? '' : 'good')).join('')}</div>`) },
    // What the window at the end says about the photo in front of it. The photo hangs next to it.
    faces: {
      paint(el) {
        const g = world.glass, now = g.s.thinking || !g.s.rows ? null : Math.min(1, g.sum(4, FACE.pane) / FACE.loudest), c = g.s.cover;
        const at = c ? `<i style="left:${c[0] / 2.24}%;top:${c[1] / 2.24}%;width:${c[2] / 2.24}%;height:${c[3] / 2.24}%"></i>` : '';
        el.innerHTML = `<div class="shot5">${g.src ? `<img src="${g.src}" alt="">` : ''}${at}</div>` + big(`Window ${FACE.pane} says`, now === null ? '…' : now < 0.15 ? 'nothing' : now < 0.5 ? 'not much' : 'there!') + `<div class="bar5"><i style="width:${Math.round((now || 0) * 100)}%"></i></div>`;
      },
    },
    reads: {
      paint(el) {
        const d = W().drawn;
        if (!d) return void (el.innerHTML = big('It reads', '?', '', row('knobs', 810)));
        const o = [...d.p].map((p, n) => [n, p]).sort((a, b) => b[1] - a[1]).slice(0, 3);
        el.innerHTML = big('It reads', d.n, '', o.map(([n, p]) => row(n, pct(p), p > 0.8 ? 'good' : '')).join(''));
      },
    },
    label: {
      paint(el) {
        const c = ctx(), n = c.labelled || 0, s = n ? c.labelMs / n / 1000 : 0;
        el.innerHTML = big('Is it a cat?', `${n}`, 'of 14,197,122', n ? row('your speed', s.toFixed(1) + ' s') : '');
      },
    },
    years: {
      paint(el) {
        const c = ctx(), s = (c.labelMs || 21000) / (c.labelled || 10) / 1000, y = (s * ALL) / 31557600;
        el.innerHTML = big('You\'d be done in', y < 1 ? num(y * 365.25) : y.toFixed(1), y < 1 ? 'days' : 'years', row('your speed', s.toFixed(1) + ' s') + row('photos', num(ALL)));
      },
    },
    days: { paint: (el) => { const b = world.bedroom, d = Math.min(6, Math.max(0, b.s.day)); el.innerHTML = big('Day', Math.max(1, Math.ceil(d)), 'of 6', row('rounds', `${b.round} of 90`)); } },
    friends: {
      paint(el) {
        const s = world.near.s, m = s.by === 'meaning';
        el.innerHTML = big('Hung up by', m ? '4,096 lamps' : 'dots', '', row('closest photo shows the same thing', `${m ? NEAR.right : NEAR.rightDots} of ${NEAR.all}`, m ? 'good' : 'bad'));
      },
    },
  };
}
