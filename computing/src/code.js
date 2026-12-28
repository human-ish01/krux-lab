// Things you can run in Lesson 1 (From your code to silicon): the loop as orders, the adder, a gate, a silicon switch.
const el = (tag, cls, html = '') => { const e = document.createElement(tag); if (cls) e.className = cls; e.innerHTML = html; return e; };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// The loop after translation. Order names are plain words; a real CPU has its own short names for the same things.
export const ORDERS = [['PUT', '1 in box i'], ['PRINT', 'box i'], ['ADD', '1 to box i'], ['COMPARE', 'is box i above 100?'], ['JUMP', 'back to order 2, if the answer was no'], ['STOP', '']];
export const orderList = (box) => { const w = el('ol', 'orders', ORDERS.map(([a, b]) => `<li><b>${a}</b> ${b}</li>`).join('')); box.append(w); return w; };

// A tiny CPU you step by hand: fetch the order, read it, do it.
export function cpu(box) {
  const w = el('div', 'w-cpu', '<div class="left"></div><div class="right"><div class="phases"><span>1 Fetch</span><span>2 Read</span><span>3 Do</span></div><div class="ibox"><small>box i</small><b>?</b></div><div class="flag">above 100? <b>-</b></div><div class="tape"><small>screen</small><div></div></div><div class="count">orders done: <b>0</b></div><div class="what"></div></div>');
  box.append(w); const list = orderList(w.querySelector('.left')), rows = [...list.children], ph = [...w.querySelectorAll('.phases span')], q = (s) => w.querySelector(s);
  const S = { pc: 0, i: null, above: null, out: [], n: 0, over: false };
  const paint = () => { rows.forEach((r, k) => r.classList.toggle('on', k === S.pc && !S.over)); q('.ibox b').textContent = S.i ?? '?'; q('.flag b').textContent = S.above == null ? '-' : S.above ? 'yes' : 'no'; q('.tape div').textContent = S.out.slice(-9).join('  '); q('.count b').textContent = S.n; };
  const exec = () => { const k = S.pc; let t; S.n++;
    if (k === 0) { S.i = 1; t = 'Put 1 in box i.'; S.pc = 1; }
    else if (k === 1) { S.out.push(S.i); t = `Print what is in box i: ${S.i}.`; S.pc = 2; }
    else if (k === 2) { t = `${S.i} + 1 = ${S.i + 1}. Keep it in box i.`; S.i++; S.pc = 3; }
    else if (k === 3) { S.above = S.i > 100; t = `Is ${S.i} above 100? ${S.above ? 'Yes' : 'No'}.`; S.pc = 4; }
    else if (k === 4) { t = S.above ? 'The answer was yes. No jump. Go on to the next order.' : 'The answer was no. Jump back to order 2.'; S.pc = S.above ? 5 : 1; }
    else { t = 'Stop.'; S.over = true; }
    return t; };
  paint();
  return {
    state: S,
    async step() { if (S.over) return; ph.forEach((p) => p.classList.remove('on')); ph[0].classList.add('on'); q('.what').textContent = `Take order ${S.pc + 1} from memory.`; await wait(260); ph[1].classList.add('on'); q('.what').textContent = `It says ${ORDERS[S.pc][0]}.`; await wait(260); ph[2].classList.add('on'); q('.what').textContent = exec(); paint(); },
    run() { return new Promise((res) => { ph.forEach((p) => p.classList.add('on')); const t = setInterval(() => { if (!w.isConnected) { clearInterval(t); return; } for (let k = 0; k < 5 && !S.over; k++) q('.what').textContent = exec(); paint(); if (S.over) { clearInterval(t); res(); } }, 30); }); },
  };
}

// box i as a row of 8 switches. Add 1 and watch the "pass one left" travel.
export function adder(box, { start = 5, after } = {}) {
  const w = el('div', 'w-add', `<div class="row">${'<i></i>'.repeat(8)}<span class="num"></span></div><div class="say">Each lamp is one switch: on or off. You do not need to read them. Watch what “add 1” does.</div>`);
  box.append(w); const lamps = [...w.querySelectorAll('i')].reverse(), num = w.querySelector('.num'), say = w.querySelector('.say'); let n = start, busy = false, presses = 0;
  const paint = () => { lamps.forEach((l, k) => l.classList.toggle('on', !!((n >> k) & 1))); num.textContent = 'box i = ' + n; }; paint();
  return { async add() { if (busy) return; busy = true; let k = 0, passed = 0;
    while ((n >> k) & 1) { lamps[k].classList.add('hit'); say.textContent = 'This switch is on. On + 1 = off, and pass one to the left.'; await wait(650); lamps[k].classList.remove('hit', 'on'); k++; passed++; }
    lamps[k].classList.add('hit'); say.textContent = 'This switch is off. Off + 1 = on. Finished.'; await wait(650); lamps[k].classList.remove('hit'); n = (n + 1) % 256; paint();
    say.textContent = passed ? `Added 1. The “one” was passed left ${passed} time${passed > 1 ? 's' : ''}, like 9 + 1 = 0, carry 1.` : 'Added 1. Only one switch changed.'; busy = false; after?.(++presses, n); } };
}

// The part that adds two switches: your half adder.
export function half(box, { after } = {}) {
  const w = el('div', 'w-half', '<div class="ins"><button data-k="0">A: off</button><span>+</span><button data-k="1">B: off</button></div><div class="gates"><div><small>Gate 1 asks</small>Is exactly one of them on?<b class="lamp"></b><i>this place</i></div><div><small>Gate 2 asks</small>Are both on?<b class="lamp"></b><i>pass one left</i></div></div><div class="say"></div>');
  box.append(w); const v = [0, 0], btn = [...w.querySelectorAll('button')], lamp = [...w.querySelectorAll('.lamp')], seen = new Set();
  const paint = () => { btn.forEach((b, k) => { b.textContent = 'AB'[k] + ': ' + (v[k] ? 'on' : 'off'); b.classList.toggle('on', !!v[k]); }); lamp[0].classList.toggle('on', v[0] !== v[1]); lamp[1].classList.toggle('on', !!(v[0] && v[1]));
    w.querySelector('.say').textContent = ['off + off: nothing on.', 'One is on: this place is on.', 'on + on: this place goes off, and one is passed left.'][v[0] + v[1]]; };
  btn.forEach((b) => (b.onclick = () => { v[b.dataset.k] ^= 1; paint(); seen.add(v[0] + v[1]); after?.(v[0] + v[1], seen.size); })); paint();
}

const svg = (box, cls, inner) => { const w = el('div', cls, `<svg viewBox="0 0 640 230">${inner}</svg>`); box.append(w); return w; };

// Two switches in one line. Electricity gets to the lamp only if both are closed. This is the "are both on?" gate.
export function gate(box, { after } = {}) {
  const w = svg(box, 'w-gate', '<path class="wire" d="M40 150H170M250 150H350M430 150H520"/><g class="sw" data-k="0"><rect x="160" y="96" width="100" height="74" rx="8"/><line x1="170" y1="150" x2="246" y2="112"/><text x="210" y="196">switch A</text></g><g class="sw" data-k="1"><rect x="340" y="96" width="100" height="74" rx="8"/><line x1="350" y1="150" x2="426" y2="112"/><text x="390" y="196">switch B</text></g><circle class="bulb" cx="550" cy="150" r="28"/><text x="550" y="206">lamp</text><text x="40" y="136" class="s">electricity in</text><circle class="flow" r="6" cy="150" cx="40"/>');
  const v = [0, 0], sw = [...w.querySelectorAll('.sw')];
  const paint = () => { sw.forEach((s, k) => { s.classList.toggle('on', !!v[k]); s.querySelector('line').setAttribute('y2', v[k] ? 150 : 112); s.querySelector('line').setAttribute('x2', (k ? 180 : 0) + (v[k] ? 250 : 246)); }); w.classList.toggle('lit', !!(v[0] && v[1])); w.classList.toggle('half', !!v[0] && !v[1]); };
  sw.forEach((s) => (s.onclick = () => { v[s.dataset.k] ^= 1; paint(); after?.(v[0] && v[1]); })); paint();
}

// One switch, cut open. A slice of silicon; a small voltage on the gate plate pulls electrons under it and makes a path.
export function silicon(box) {
  const dots = Array.from({ length: 14 }, (_, k) => `<circle class="e" r="4" cx="${232 + k * 13.5}" cy="${118 + (k % 2) * 7}"/>`).join('');
  const w = svg(box, 'w-si', `<rect class="slab" x="60" y="110" width="520" height="100" rx="8"/><rect class="well" x="90" y="110" width="130" height="46" rx="6"/><rect class="well" x="420" y="110" width="130" height="46" rx="6"/><rect class="skin" x="222" y="100" width="196" height="10"/><rect class="plate" x="222" y="64" width="196" height="36" rx="5"/><text x="320" y="87" class="w">gate</text><text x="155" y="138" class="w">in</text><text x="485" y="138" class="w">out</text><text x="320" y="196" class="d">silicon</text><text x="320" y="40" class="s lbl">no voltage on the gate: no path</text><path class="cur" d="M155 110V70M485 110V70"/>${dots}<path class="arrow" d="M170 128H470"/>`);
  return { set(on) { w.classList.toggle('on', on); w.querySelector('.lbl').textContent = on ? 'voltage on the gate: electrons gather, a path opens' : 'no voltage on the gate: no path'; } };
}

// The floors, top to bottom. Shows where you are.
export const FLOORS = ['Your code', 'Orders', 'Fetch, read, do', 'The adder', 'A gate', 'A silicon switch'];
export const floors = (box, at, upto = at) => box.append(el('div', 'floors', FLOORS.map((f, k) => `<span class="${k === at ? 'on' : k <= upto ? 'seen' : ''}">${k + 1}. ${f}</span>`).join('')));

// A 7 made of dots, the way the screen shows it.
export function seven(box) { const P = ['11111', '00001', '00010', '00100', '01000', '01000', '01000']; box.append(el('div', 'w-seven', P.map((r) => [...r].map((c) => `<i class="${c === '1' ? 'on' : ''}"></i>`).join('')).join(''))); }
