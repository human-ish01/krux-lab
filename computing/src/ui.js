// The shell's moving parts: the dialogue card, side panels, predictions, notebook and small cards.
// Looks and names follow film/src/ui/ui.js. Text may use **bold** and [[page-id|words]].
export const $ = (s) => document.querySelector(s);
export const hooks = { openPage() {}, tap() {} };

export const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};
export const settings = { typing: true, sound: true, ...store.get('computing.settings', {}) };
export const saveSettings = () => store.set('computing.settings', settings);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

export const rich = (s) => String(s)
  .replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c])
  .replace(/\[\[([a-z0-9]+)\|(.+?)\]\]/g, '<button class="term" data-page="$1">$2</button>')
  .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
document.addEventListener('click', (e) => { const t = e.target.closest?.('[data-page]'); if (t) hooks.openPage(t.dataset.page); });

// ---------- the dialogue card ----------
let typing = 0;
export function say(text, more = '') {
  const line = $('#dialogue .line'), me = ++typing;
  line.innerHTML = rich(text) + (more ? ` <span class="more">${rich(more)}</span>` : '');
  if (calm || !settings.typing) return;
  // Every letter is there from the start, only unseen, so the card never changes size.
  const walk = document.createTreeWalker(line, NodeFilter.SHOW_TEXT), all = [];
  while (walk.nextNode()) all.push(walk.currentNode);
  const parts = all.map((n) => { const rest = document.createElement('span'); rest.className = 'typing'; rest.textContent = n.nodeValue; const full = n.nodeValue; n.nodeValue = ''; n.after(rest); return { n, rest, full }; });
  const t0 = performance.now(), total = parts.reduce((a, p) => a + p.full.length, 0);
  const tick = (now) => {
    if (me !== typing) return;
    let left = Math.floor((now - t0) * 0.075);
    for (const p of parts) { const k = Math.max(0, Math.min(p.full.length, left)); p.n.nodeValue = p.full.slice(0, k); p.rest.textContent = p.full.slice(k); left -= p.full.length; }
    if ((now - t0) * 0.075 < total) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
export const who = (t) => ($('#dialogue .who').textContent = t);

// `done` opens Next. Until then the card says what to do, and the main button takes Next's place.
let isDone = false;
export function done(on = true) {
  isDone = on;
  const main = $('#acts .btn-primary');
  $('.nav-next').disabled = !on;
  if (on) { $('.d-hint').textContent = ''; $('.d-hint').classList.remove('task'); $('#acts .quiet')?.remove(); if (main) main.dataset.again ? (main.className = 'btn-secondary') : main.remove(); }
  $('.nav-next').classList.toggle('hidden', !on && !!$('#acts .btn-primary'));
}
export const hint = (t) => { $('.d-hint').textContent = t; $('.d-hint').classList.add('task'); };
export function act(words, fn, { again = false, quiet = false } = {}) {
  const b = document.createElement('button');
  b.className = quiet ? 'btn-secondary quiet' : 'btn-primary';
  if (again) b.dataset.again = 1;
  b.textContent = words;
  b.onclick = () => fn(b);
  $('#acts').append(b);
  done(isDone);
  return b;
}
export function advance() {
  if (isDone) return $('.nav-next').click();
  const b = $('#acts .btn-primary');
  if (b && !b.disabled) b.click();
}
export function clearScene() {
  typing++;
  $('#acts').replaceChildren(); $('#panels').replaceChildren(); $('#toasts').replaceChildren(); $('#choices').classList.add('hidden');
  $('.d-hint').textContent = ''; $('.d-hint').classList.remove('task'); $('.nav-next .words').textContent = 'Next'; done(false);
}

// ---------- panels on the right ----------
export function panel(title, desc = '') {
  const p = document.createElement('div');
  p.className = 'panel';
  p.innerHTML = `<h3>${title}</h3>${desc ? `<p class="desc">${rich(desc)}</p>` : ''}`;
  $('#panels').append(p);
  return p;
}
export function pad(fn) {
  const k = document.createElement('div');
  k.className = 'pad';
  for (let d = 0; d < 10; d++) { const b = document.createElement('button'); b.textContent = d; b.setAttribute('aria-label', 'Digit ' + d); b.onclick = () => fn(d); k.append(b); }
  return k;
}
export function readout(names) {
  const g = document.createElement('div');
  g.className = 'readout';
  const v = names.map((n) => { const a = document.createElement('div'), b = document.createElement('div'); a.className = 'k'; a.textContent = n; b.className = 'v'; g.append(a, b); return b; });
  return { el: g, set: (...x) => x.forEach((t, k) => (v[k].textContent = t)) };
}

// ---------- predict first ----------
export function choose(q, options, right, explain, next, back) {
  const el = $('#choices');
  $('#dialogue').classList.add('hidden');
  el.innerHTML = `<div class="eyebrow tag">Predict first</div><div class="q">${rich(q)}</div><div class="opts"></div>`;
  const all = options.map((o, i) => { const b = document.createElement('button'); b.className = 'opt'; b.innerHTML = `<span class="k">${i + 1}</span><span>${o}</span>`; b.onclick = () => pick(i); el.querySelector('.opts').append(b); return b; });
  const foot = document.createElement('div');
  foot.className = 'explain';
  foot.innerHTML = '<button class="btn-secondary">← Back</button><div></div>';
  foot.firstChild.onclick = back;
  el.append(foot);
  function pick(i) {
    hooks.tap();
    all.forEach((b, k) => { b.onclick = null; b.classList.toggle('picked', k === i); b.classList.toggle('right', k === right); b.classList.toggle('dim', k !== right && k !== i); });
    foot.children[1].textContent = explain;
    const b = document.createElement('button'); b.className = 'btn-primary'; b.innerHTML = 'Next <span class="arrow">→</span>'; b.onclick = next; foot.append(b); b.focus({ preventScroll: true });
  }
  el.classList.remove('hidden');
}

// ---------- notebook, small cards, title ----------
const notes = new Map();
export const notebook = {
  add(key, text) { if (notes.get(key) === text) return; notes.set(key, text); this.paint(); },
  clear() { notes.clear(); this.paint(); },
  paint() { $('#notebook ol').innerHTML = [...notes.entries()].sort((a, b) => a[0] - b[0]).map(([, t]) => `<li>${rich(t)}</li>`).join(''); $('#notebook').classList.toggle('hidden', !notes.size); },
  data: () => [...notes],
  load(list) { notes.clear(); for (const [k, t] of list || []) notes.set(k, t); this.paint(); },
};
const told = new Set();
export function idea(page, title, ms = 9000) {
  if (told.has(page)) return;
  told.add(page);
  const e = document.createElement('div');
  e.className = 'toast concept';
  e.innerHTML = `<div class="eyebrow t-kind">New idea</div><div class="t-title">${title}</div><div class="t-actions"><button class="btn-secondary" data-page="${page}">Explain it on paper</button></div>`;
  $('#toasts').append(e);
  e.onclick = () => e.remove();
  setTimeout(() => e.remove(), ms);
}
export function titleCard(kicker, l1, l2, ms = 3000) {
  const c = $('#title-card');
  c.querySelector('.kicker').textContent = kicker; c.querySelector('.l1').textContent = l1; c.querySelector('.l2').textContent = l2;
  c.classList.remove('hidden', 'out');
  setTimeout(() => c.classList.add('out'), ms); setTimeout(() => c.classList.add('hidden'), ms + 650);
}
