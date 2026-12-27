// Small things you can run inside the paper pages of the "CPU or GPU" section.
const el = (tag, cls, html = '') => { const e = document.createElement(tag); if (cls) e.className = cls; e.innerHTML = html; return e; };
const PIC = [10, 20, 30, 20, 10, 20, 60, 90, 60, 20, 30, 90, 200, 90, 30, 20, 60, 90, 60, 20, 10, 20, 30, 20, 10];

// The 5 × 5 picture. Add 50 to every dot, with as many workers as you choose. Each turn, every worker does one dot.
export function grid(box, { slider = false, after } = {}) {
  const w = el('div', 'w-grid'), cells = el('div', 'cells'), side = el('div', 'side'), count = el('div', 'count'), bar = el('div', 'btns');
  let n = slider ? 5 : 1, run = 0, timer;
  const paint = (done) => { cells.innerHTML = PIC.map((v, i) => { const x = v + (i < done ? 50 : 0); return `<i class="${i < done ? 'done' : ''}" style="background:rgb(${x},${x},${x});color:${x > 120 ? '#111' : '#eee'}">${x}</i>`; }).join(''); };
  const say = (turn, done) => (count.innerHTML = `<b>${n}</b> worker${n > 1 ? 's' : ''}<br>turn <b>${turn}</b> of ${Math.ceil(25 / n)}<br>${done} of 25 dots done`);
  const play = () => { clearInterval(timer); const me = ++run; let turn = 0; paint(0); say(0, 0);
    timer = setInterval(() => { if (me !== run || !w.isConnected) return clearInterval(timer); turn++; const done = Math.min(25, turn * n); paint(done); say(turn, done); if (done >= 25) { clearInterval(timer); after?.(n); } }, n >= 25 ? 700 : Math.max(150, 300 - n * 8)); };
  const btn = (t, f) => { const b = el('button', 'btn-secondary', t); b.onclick = f; bar.append(b); return b; };
  if (slider) {
    const r = el('input'); r.type = 'range'; r.min = 1; r.max = 25; r.value = n; const lab = el('span', 'lab', `${n} workers`);
    r.oninput = () => { n = +r.value; lab.textContent = `${n} worker${n > 1 ? 's' : ''}`; clearInterval(timer); run++; paint(0); say(0, 0); };
    bar.append(lab, r); btn('Play', play);
  } else { btn('1 worker (CPU)', () => { n = 1; play(); }); btn('25 workers (GPU)', () => { n = 25; play(); }); }
  side.append(count, bar); w.append(cells, side); box.append(w); paint(0); say(0, 0);
}

// Carrying against doing the sums. Measured on the owner's PC on 2026-12-28 (Ryzen 5 5600, RTX 5060 Ti):
// CPU = NumPy on one core; GPU = an OpenGL compute shader, time with the copies there and back. Middle of two runs, in ms.
export const MEASURED = {
  small: { name: '25 dots, add 50', cpu: 0.0012, carry: 0.165, sums: 0.063 },
  big: { name: '25 million dots, add 50', cpu: 19.8, carry: 92.8, sums: 0.73 },
  heavy: { name: '10 million numbers, 200 rounds of sums each', cpu: 213.5, carry: 37.1, sums: 0.53 },
};
const ms = (v) => (v < 0.01 ? v.toFixed(4) : v < 1 ? v.toFixed(2) : v < 10 ? v.toFixed(1) : Math.round(v)) + ' ms';
export function trip(box, { cases = ['small', 'big', 'heavy'], after } = {}) {
  const w = el('div', 'w-trip'), pick = el('div', 'btns'), rows = el('div', 'rows'), note = el('p', 'w-note', 'Measured on this course owner’s PC: Ryzen 5 5600 and RTX 5060 Ti. One CPU core. A better-tuned copy to the GPU would be faster, so read the shape, not the last digit.');
  const show = (k) => { const c = MEASURED[k], gpu = c.carry + c.sums, max = Math.max(c.cpu, gpu), pc = (v) => Math.max(0.5, (v / max) * 100) + '%';
    rows.innerHTML = `<div class="r"><span>CPU</span><div class="bar"><i class="work" style="width:${pc(c.cpu)}"></i></div><b>${ms(c.cpu)}</b></div><div class="r"><span>GPU</span><div class="bar"><i class="go" style="width:${pc(c.carry)}"></i><i class="work" style="width:${pc(c.sums)}"></i></div><b>${ms(gpu)}</b></div><div class="key"><i class="go"></i> carrying there and back &nbsp; <i class="work"></i> doing the sums &nbsp; shorter is better</div>`;
    pick.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.k === k)); after?.(k); };
  cases.forEach((k) => { const b = el('button', 'btn-secondary', MEASURED[k].name); b.dataset.k = k; b.onclick = () => show(k); pick.append(b); });
  if (cases.length < 2) pick.style.display = 'none';
  w.append(pick, rows, note); box.append(w); show(cases[0]); return { show };
}

// A real picture you can zoom into until the dots show, and then the numbers on the dots.
export function zoom(box, src, { fx = 0.14, fy = 0.38, after } = {}) {
  const w = el('div', 'w-zoom'), c = el('canvas'), cap = el('div', 'cap'), img = new Image(), LEVELS = [1, 5, 24, 96];
  c.width = 960; c.height = 540; const g = c.getContext('2d'); let level = 0, data;
  const paint = () => {
    if (!img.width) return;
    const z = LEVELS[level], sw = img.width / z, sh = img.height / z, sx = Math.max(0, Math.min(img.width - sw, fx * img.width - sw / 2)), sy = Math.max(0, Math.min(img.height - sh, fy * img.height - sh / 2));
    g.imageSmoothingEnabled = z < 4; g.drawImage(img, sx, sy, sw, sh, 0, 0, 960, 540);
    cap.textContent = [`The whole picture: ${img.width} × ${img.height} dots.`, 'Closer. Still looks smooth.', 'Closer. Now you can see squares.', 'Each square is one dot. The number is how bright it is, 0 to 255. (A colour dot really keeps three: red, green, blue.)'][level];
    if (z < 90) return;
    const px = 960 / sw; g.font = '600 13px "Geist Mono", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let y = 0; y < Math.ceil(sh); y++) for (let x = 0; x < Math.ceil(sw); x++) {
      const X = Math.floor(sx) + x, Y = Math.floor(sy) + y, i = (Y * img.width + X) * 4, v = Math.round(0.3 * data[i] + 0.59 * data[i + 1] + 0.11 * data[i + 2]);
      g.fillStyle = v > 130 ? '#111' : '#fff'; g.fillText(v, (X - sx + 0.5) * px, (Y - sy + 0.5) * px);
    }
  };
  img.onload = () => { const t = el('canvas'); t.width = img.width; t.height = img.height; const tg = t.getContext('2d'); tg.drawImage(img, 0, 0); try { data = tg.getImageData(0, 0, img.width, img.height).data; } catch { data = null; } paint(); };
  img.src = src; w.append(c, cap); box.append(w);
  return { step() { if (level < LEVELS.length - 1) level++; if (level === LEVELS.length - 1 && !data) level--; paint(); const last = level >= LEVELS.length - 1 || !data; if (last) after?.(); return last; } };
}

// The same moving dot drawn 10 times a second and 60 times a second.
export function fps(box) {
  const w = el('div', 'w-fps', '<div class="lane"><span>10 pictures a second</span><div><i></i></div></div><div class="lane"><span>60 pictures a second</span><div><i></i></div></div>'), [a, b] = w.querySelectorAll('i'); box.append(w);
  const at = (t) => (0.5 - 0.5 * Math.cos(t * 1.6)) * 100;
  const tick = (now) => { if (!w.isConnected) return; const t = now / 1000; b.style.left = at(t) + '%'; a.style.left = at(Math.floor(t * 10) / 10) + '%'; requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}
