// The side panels. Each one reads the live state of the board or the 3D set, so
// nothing on them is typed in. A panel is { make?(el), paint(el) }: `make` builds
// it once (sliders keep their grip), `paint` runs on every change.

import { fmt } from './rig.js';
import { BOOK, CORNERS } from './course-kit.js';
import { JOBS } from './sets/trio.js';
import { GPT3 } from './sets/tower.js';

const MONO = 'Geist Mono, monospace';
const num = (n) => Math.round(n).toLocaleString('en-US');
const f2 = (v) => (Math.abs(v) < 0.005 ? '0.00' : (v < 0 ? '−' : '') + Math.abs(v).toFixed(2));
const sign = (v) => (v > 0 ? '+1' : '−1');
const cellCls = (v) => (v > 0 ? 'p' : v < 0 ? 'n' : '');
const row = (k, v, cls = '') => `<span class="k">${k}</span><span class="v ${cls}">${v}</span>`;

// ---------- the two-switch square ----------
const S = 240, R = 1.6;
const px = (x) => ((x + R) / (2 * R)) * S;
const py = (y) => S - ((y + R) / (2 * R)) * S;
// The side of the square a board says yes to, and the line where it changes its mind.
function half(w, b, fill) {
  const f = (x, y) => w[0] * x + w[1] * y + b;
  const sq = [[-R, -R], [R, -R], [R, R], [-R, R]], pos = [];
  for (let k = 0; k < 4; k++) {
    const a = sq[k], c = sq[(k + 1) % 4], fa = f(...a), fc = f(...c);
    if (fa > 0) pos.push(a);
    if (fa > 0 !== fc > 0 && fa !== fc) {
      const t = fa / (fa - fc);
      pos.push([a[0] + t * (c[0] - a[0]), a[1] + t * (c[1] - a[1])]);
    }
  }
  let out = pos.length > 2 ? `<polygon points="${pos.map(([x, y]) => `${px(x)},${py(y)}`).join(' ')}" fill="${fill}"/>` : '';
  if (w[0] || w[1]) {
    const pts = Math.abs(w[1]) > 1e-9 ? [-R, R].map((x) => [x, -(w[0] * x + b) / w[1]]) : [-R, R].map((y) => [-b / w[0], y]);
    out += `<line x1="${px(pts[0][0])}" y1="${py(pts[0][1])}" x2="${px(pts[1][0])}" y2="${py(pts[1][1])}" stroke="#18181b" stroke-width="2"/>`;
  }
  return out;
}
const square = (areas, targets, got, now) => {
  const dots = CORNERS.map(([x, y], k) => {
    const want = targets?.[k], ok = want === undefined ? null : got(x, y) * want > 0;
    const mark = ok === null ? '' : `<text x="${px(x) + (x > 0 ? 17 : -17)}" y="${py(y) + 4}" text-anchor="middle" font-family="${MONO}" font-size="13" fill="${ok ? '#0f766e' : '#dc2626'}">${ok ? '✓' : '✗'}</text>`;
    const here = now && now[0] === x && now[1] === y ? `<circle cx="${px(x)}" cy="${py(y)}" r="14" fill="none" stroke="#0d9488" stroke-width="2"/>` : '';
    return `${here}<circle cx="${px(x)}" cy="${py(y)}" r="9" fill="${want > 0 ? '#0d9488' : '#fff'}" stroke="#18181b" stroke-width="1.5"/>${mark}
      <text x="${px(x)}" y="${py(y) + (y > 0 ? -18 : 28)}" text-anchor="middle" font-family="${MONO}" font-size="10" fill="#71717a">${x > 0 ? 'up' : 'down'}, ${y > 0 ? 'up' : 'down'}</text>`;
  }).join('');
  return `<svg class="plane" viewBox="0 0 ${S} ${S}">${areas}
    <line x1="${px(0)}" y1="6" x2="${px(0)}" y2="${S - 6}" stroke="#d4d4d8"/><line x1="6" y1="${py(0)}" x2="${S - 6}" y2="${py(0)}" stroke="#d4d4d8"/>
    <text x="${S - 6}" y="${py(0) - 6}" text-anchor="end" font-family="${MONO}" font-size="10" fill="#71717a">switch 1</text>
    <text x="${px(0) + 6}" y="12" font-family="${MONO}" font-size="10" fill="#71717a">switch 2</text>${dots}</svg>`;
};

// How sharp the switch is: slider position 0 is a snap, 1 is a soft dimmer.
const softOf = (t) => (t < 0.02 ? Infinity : Math.pow(20, 1 - t));

export function makePanels({ rig, world, ctx, sfx }) {
  const bowl = () => world.bowl;
  const range = (label, min, max, step, value) =>
    `<div class="ctl"><div class="row"><span>${label}</span><span class="v"></span></div><input type="range" min="${min}" max="${max}" step="${step}" value="${value}" aria-label="${label}"></div>`;

  return {
    meter: {
      paint(el) {
        const s = rig.state(), says = rig.mode === 'small' ? ['yes', 'no'] : ctx().letters ? ['T', 'J'] : null;
        const verdict = s.sum ? (s.sum > 0 ? 'Right' : 'Left') + ' of zero.' + (says ? ` It says ${says[s.sum > 0 ? 0 : 1]}.` : '') : 'Exactly zero. No answer yet.';
        const pinned = Math.abs(s.sum) > 100 ? `<small>needle stops at ${fmt(Math.sign(s.sum) * 100)}</small>` : '';
        const cell = (v, tip) => `<span class="${cellCls(v)}" title="${tip}">${fmt(v)}</span>`;
        el.innerHTML = `<h3>The needle</h3>
          <div class="big-read">${fmt(s.sum)}<small>µA</small>${pinned}</div>
          <p class="desc" style="margin:0">${verdict}</p>
          <p class="desc" style="margin:10px 0 0">Each box is one push: switch × knob.</p>
          <div class="contrib" style="grid-template-columns:repeat(${s.cols},1fr)">${s.x.map((x, k) => cell(x * s.w[k], `switch ${k + 1}: ${x > 0 ? 'up' : 'down'} (${fmt(x)}) × knob ${fmt(s.w[k])}`)).join('')}</div>
          <div class="contrib" style="grid-template-columns:1fr"><span class="${cellCls(s.b)}">bias ${fmt(s.b)}</span></div>`;
      },
    },
    cases: {
      paint(el) {
        const c = ctx().last?.c;
        const box = (n, t) => `<div class="${c === n ? 'on' : ''}"><b>Case ${n}</b>${t}</div>`;
        el.innerHTML = `<h3>The rule</h3>
          <p class="desc">What we wanted, against what the needle said.</p>
          <div class="cases-mini">
            ${box(1, 'Wanted right, got 0 or left. Knobs turn toward their switches.')}
            ${box(2, 'Wanted left, got 0 or right. Knobs turn away from their switches.')}
            ${box(3, 'Wanted right, got right. Nothing moves.')}
            ${box(4, 'Wanted left, got left. Nothing moves.')}
          </div>`;
      },
    },
    tests: {
      paint(el) {
        const t = ctx().tests || [];
        el.innerHTML = `<h3>Test · knobs frozen</h3>
          <p class="desc">${t.filter(Boolean).length} of ${t.filter((v) => v !== undefined).length} shown so far are correct.</p>
          <div class="tests-row">${BOOK.map((p, k) => {
            const m = t[k] === undefined ? '<span class="mark">·</span>' : t[k] ? `<span class="mark ok">✓ ${p.name}</span>` : '<span class="mark bad">✗</span>';
            return `<div class="t"><span class="pix">${p.rows.map((r) => [...r].map((c) => `<i class="${c === 'X' ? 'on' : ''}"></i>`).join('')).join('')}</span>${m}</div>`;
          }).join('')}</div>`;
      },
    },
    plane: {
      paint(el) {
        if (rig.mode !== 'small') return;
        const { w, b } = rig.state(), tg = ctx().gateTargets;
        el.innerHTML = `<h3>All four settings</h3><p class="desc">${tg ? 'Filled corners should be yes.' : 'Each corner is one way to set the two switches.'} The teal side is where the needle goes right.</p>
          ${square(half(w, b, 'rgba(13,148,136,0.16)'), tg, (x, y) => w[0] * x + w[1] * y + b)}`;
      },
    },

    // ---------- the Mark I ----------
    cards: {
      paint(el) {
        const { log, last } = world.mark1, tail = log.slice(-20).filter(Boolean).length;
        const word = (v) => (v > 0 ? 'right' : v < 0 ? 'left' : 'nothing');
        el.innerHTML = `<h3>Cards shown</h3>
          <div class="big-read">${log.length}<small>${log.length ? `last ${Math.min(20, log.length)}: ${tail} correct` : 'none yet'}</small></div>
          <div class="log-dots">${log.slice(-80).map((ok) => `<i class="${ok ? 'ok' : 'bad'}"></i>`).join('')}</div>
          <p class="desc">${last ? (last.ok ? `The mark was on the ${word(last.right ? 1 : -1)}. It said ${word(last.said)}. No motor ran.` : `The mark was on the ${word(last.right ? 1 : -1)}. It said ${word(last.said)}. Wrong, so ${last.moved} motors ran.`) : 'It has never seen a card. Every knob is at zero.'}</p>`;
      },
    },

    // ---------- three boards ----------
    trio: {
      paint(el) {
        const t = world.trio, s = t.state(), ids = [...s.on];
        const got = (id, x) => t.out(id, x), jobs = ids.map((id) => JOBS[id].t);
        const rows = CORNERS.map((x, k) => `<tr class="${x[0] === s.x[0] && x[1] === s.x[1] ? 'now' : ''}"><td>${x.map((v) => (v > 0 ? 'up' : 'down')).join(', ')}</td>${ids
          .map((id, j) => {
            const v = got(id, x), ok = v === jobs[j][k];
            return `<td class="${ok ? 'ok' : 'bad'}">${v > 0 ? 'yes' : 'no'}</td>`;
          })
          .join('')}</tr>`).join('');
        const areas = ids.filter((id) => id !== 'C').map((id) => half(s[id].w, s[id].b, 'rgba(13,148,136,0.16)')).join('');
        const lastId = ids[ids.length - 1];
        el.innerHTML = `<h3>${ids.length > 2 ? 'What each board says' : 'Board ' + ids.join(' and ')}</h3>
          <table class="says"><tr><th>switches</th>${ids.map((id) => `<th>${id === 'C' ? 'C · final' : id}</th>`).join('')}</tr>${rows}</table>
          ${square(areas, JOBS[lastId].t, (x, y) => got(lastId, [x, y]), s.x)}
          <p class="desc" style="margin-bottom:0">${ids.length > 1 ? 'Dark teal: A and B both say yes.' : `Its job: ${JOBS[lastId].say}.`}</p>`;
      },
    },

    // ---------- how wrong ----------
    knob1: {
      make(el) {
        el.innerHTML = `<h3>One knob</h3>${range('the knob', -1.5, 3.5, 0.1, bowl().s.a)}<div class="readout"></div>`;
        el.querySelector('input').oninput = (e) => bowl().put(+e.target.value);
      },
      paint(el) {
        const a = bowl().s.a, miss = 1 - a;
        el.querySelector('.ctl .v').textContent = f2(a);
        el.querySelector('input').value = a;
        el.querySelector('.readout').innerHTML = row('needle', f2(a)) + row('we wanted', '1.00') + row('missed by', f2(miss)) + row('how wrong (miss × miss)', f2(miss * miss), miss * miss < 0.02 ? 'good' : '');
      },
    },
    walk: {
      make(el) {
        el.innerHTML = `<h3>In the fog</h3><p class="desc">One tap turns one knob a little.</p>
          <div class="pads"><button data-d="0,1" title="knob 2 up">↑<small>knob 2</small></button><button data-d="-1,0" title="knob 1 down">←<small>knob 1</small></button><button data-d="1,0" title="knob 1 up">→<small>knob 1</small></button><button data-d="0,-1" title="knob 2 down">↓<small>knob 2</small></button></div>
          <div class="readout"></div>`;
        el._was = null;
        el.onclick = (e) => {
          const b = e.target.closest('[data-d]');
          if (!b) return;
          const [da, db] = b.dataset.d.split(',').map(Number), s = bowl().s;
          el._was = bowl().err();
          bowl().put(s.a + da * 0.3, s.b + db * 0.3);
          sfx(bowl().err() < el._was ? 'step' : 'thud', 0.6);
        };
      },
      paint(el) {
        const e = bowl().err(), d = el._was === null ? 0 : e - el._was;
        el.querySelector('.readout').innerHTML = row('how wrong', f2(e), e < 0.35 ? 'good' : '') + row('that step', el._was === null ? 'none yet' : d < -1e-9 ? 'down ' + f2(-d) : d > 1e-9 ? 'up ' + f2(d) : 'flat', d < 0 ? 'good' : d > 0 ? 'bad' : '');
      },
    },
    roll: {
      paint(el) {
        const b = bowl(), [p, q] = b.slope(), z = Math.hypot(p, q);
        el.innerHTML = `<h3>Under the ball</h3><div class="readout">
          ${row('knob 1', f2(b.s.a))}${row('knob 2', f2(b.s.b))}${row('how wrong', f2(b.err()), b.err() < 0.27 ? 'good' : '')}
          ${row('slope', z < 1e-6 ? '0.00 (flat)' : f2(z), z < 1e-6 && b.err() > 0.3 ? 'bad' : '')}${row('steps taken', b.s.steps)}</div>`;
      },
    },
    lms: {
      paint(el) {
        const { a, b } = bowl().s, W = [1, 1, 1, -1];
        const rows = CORNERS.map(([x, y], k) => ({ x, y, e: W[k] - (a * x + b * y + 0.5) }));
        const m1 = rows.reduce((s, r) => s + r.e * r.x, 0) / 2, m2 = rows.reduce((s, r) => s + r.e * r.y, 0) / 2;
        const [p, q] = bowl().slope();
        el.innerHTML = `<h3>Two ways to find downhill</h3>
          <table class="says num"><tr><th>switches</th><th>miss</th><th>× sw 1</th><th>× sw 2</th></tr>
          ${rows.map((r) => `<tr><td>${sign(r.x)}, ${sign(r.y)}</td><td>${f2(r.e)}</td><td>${f2(r.e * r.x)}</td><td>${f2(r.e * r.y)}</td></tr>`).join('')}
          <tr class="now"><td colspan="2">blackboard</td><td>${f2(m1)}</td><td>${f2(m2)}</td></tr>
          <tr><td colspan="2">measured</td><td>${f2(-p)}</td><td>${f2(-q)}</td></tr></table>
          <p class="desc" style="margin-bottom:0">Blackboard is twice the average of each column. Measured means nudging the knob and reading the error again. How wrong now: <b>${f2(bowl().err())}</b></p>`;
      },
    },
    soft: {
      make(el) {
        el.innerHTML = `<h3>The switch</h3><div class="curve"></div>${range('snap → dimmer', 0, 1, 0.02, 0)}<div class="readout"></div>`;
        const inp = el.querySelector('input');
        inp.oninput = () => {
          el._t = +inp.value;
          bowl().soft(softOf(el._t));
        };
        el._t = 0;
      },
      paint(el) {
        const s = bowl().s.soft, pts = [];
        for (let i = 0; i <= 120; i++) {
          const z = (i / 120) * 6 - 3, v = s === Infinity ? (z > 0 ? 1 : -1) : Math.tanh(s * z);
          pts.push(`${(i / 120) * 260 + 10},${50 - v * 34}`);
        }
        el.querySelector('.curve').innerHTML = `<svg viewBox="0 0 280 100"><line x1="10" y1="50" x2="270" y2="50" stroke="#e4e4e7"/><line x1="140" y1="8" x2="140" y2="92" stroke="#e4e4e7"/><polyline points="${pts.join(' ')}" fill="none" stroke="#0d9488" stroke-width="3" stroke-linejoin="round"/><text x="12" y="98" font-family="${MONO}" font-size="10" fill="#71717a">no</text><text x="268" y="12" text-anchor="end" font-family="${MONO}" font-size="10" fill="#71717a">yes</text></svg>`;
        el.querySelector('.ctl .v').textContent = s === Infinity ? 'snaps' : s > 5 ? 'sharp' : s > 1.6 ? 'softer' : 'glides';
        const [p, q] = bowl().slope(), z = Math.hypot(p, q);
        el.querySelector('.readout').innerHTML = row('slope under the ball', z < 1e-6 ? '0.00' : z < 0.005 ? 'almost 0' : f2(z), z < 0.005 ? 'bad' : 'good');
      },
    },

    // ---------- the tower ----------
    stack: {
      paint(el) {
        const n = world.tower.count;
        el.innerHTML = `<h3>Your network</h3><div class="big-read">${n}<small>layers</small></div>
          <div class="readout">${row('neurons in one layer', num(GPT3.perLayer))}${row('neurons so far', num(n * GPT3.perLayer))}</div>
          <div class="meter-bar"><div style="width:${(n / GPT3.layers) * 100}%"></div></div><p class="desc" style="margin-bottom:0">${n >= GPT3.layers ? 'That is GPT-3.' : 'GPT-3 has 96.'}</p>`;
      },
    },
  };
}
