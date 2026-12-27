// Small things you can run inside the paper pages of the "CPU or GPU" section.
const el = (tag, cls, html = '') => { const e = document.createElement(tag); if (cls) e.className = cls; e.innerHTML = html; return e; };
const PIC = [10, 20, 30, 20, 10, 20, 60, 90, 60, 20, 30, 90, 200, 90, 30, 20, 60, 90, 60, 20, 10, 20, 30, 20, 10];

// The 5 × 5 picture. Add 50 to every dot, with as many workers as you choose. Each turn, every worker does one dot.
export function grid(box, { slider = false } = {}) {
  const w = el('div', 'w-grid'), cells = el('div', 'cells'), side = el('div', 'side'), count = el('div', 'count'), bar = el('div', 'btns');
  let n = slider ? 5 : 1, run = 0, timer;
  const paint = (done) => { cells.innerHTML = PIC.map((v, i) => { const x = v + (i < done ? 50 : 0); return `<i class="${i < done ? 'done' : ''}" style="background:rgb(${x},${x},${x});color:${x > 120 ? '#111' : '#eee'}">${x}</i>`; }).join(''); };
  const say = (turn, done) => (count.innerHTML = `<b>${n}</b> worker${n > 1 ? 's' : ''}<br>turn <b>${turn}</b> of ${Math.ceil(25 / n)}<br>${done} of 25 dots done`);
  const play = () => { clearInterval(timer); const me = ++run; let turn = 0; paint(0); say(0, 0);
    timer = setInterval(() => { if (me !== run || !w.isConnected) return clearInterval(timer); turn++; const done = Math.min(25, turn * n); paint(done); say(turn, done); if (done >= 25) clearInterval(timer); }, n >= 25 ? 700 : Math.max(160, 520 - n * 18)); };
  const btn = (t, f) => { const b = el('button', 'btn-secondary', t); b.onclick = f; bar.append(b); return b; };
  if (slider) {
    const r = el('input'); r.type = 'range'; r.min = 1; r.max = 25; r.value = n; const lab = el('span', 'lab', `${n} workers`);
    r.oninput = () => { n = +r.value; lab.textContent = `${n} worker${n > 1 ? 's' : ''}`; clearInterval(timer); run++; paint(0); say(0, 0); };
    bar.append(lab, r); btn('Play', play);
  } else { btn('1 worker (CPU)', () => { n = 1; play(); }); btn('25 workers (GPU)', () => { n = 25; play(); }); }
  side.append(count, bar); w.append(cells, side); box.append(w); paint(0); say(0, 0);
}

// Trip against work, for a small job and a big one. The units are made up: only the shape is true.
export function trip(box) {
  const w = el('div', 'w-trip'), pick = el('div', 'btns'), rows = el('div', 'rows'), note = el('p', 'w-note', 'Made-up units, only to show the shape. Real numbers come from timing it on your own card.');
  const CASES = { '25 dots': { cpu: 25, go: 100, work: 1, back: 100 }, '25 million dots': { cpu: 2500, go: 260, work: 25, back: 260 } };
  const show = (k) => { const c = CASES[k], max = Math.max(c.cpu, c.go + c.work + c.back), pc = (v) => Math.max(0.6, (v / max) * 100) + '%';
    rows.innerHTML = `<div class="r"><span>CPU</span><div class="bar"><i class="work" style="width:${pc(c.cpu)}"></i></div></div><div class="r"><span>GPU</span><div class="bar"><i class="go" style="width:${pc(c.go)}"></i><i class="work" style="width:${pc(c.work)}"></i><i class="go" style="width:${pc(c.back)}"></i></div></div><div class="key"><i class="go"></i> carrying &nbsp; <i class="work"></i> doing the sums &nbsp; shorter is better</div>`;
    pick.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.textContent === k)); };
  Object.keys(CASES).forEach((k) => { const b = el('button', 'btn-secondary', k); b.onclick = () => show(k); pick.append(b); });
  w.append(pick, rows, note); box.append(w); show('25 dots');
}
