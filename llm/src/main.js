// The course player. One beat per screen. Next moves one beat forward and runs
// only that beat's board change; Back rebuilds the board from the start of the
// chapter, so every screen always shows the same state however you got there.

import { createRig, fmt } from './rig.js';
import { Blackboard } from './blackboard.js';
import { LESSONS } from './lessons.js';
import { bookCover, CHAPTER_COLORS } from './book.js';
import { CHAPTERS, BOOK, CORNERS, trainGateLive } from './course.js';

const $ = (s) => document.querySelector(s);
const KEY = 'krux-llm:pos';
// Storage can be missing or refused (private windows, sandboxed frames): the course still runs.
const store = {
  get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { store.set(k, v); } catch {} },
};
const SEEN = 'krux-llm:seen';

// ---------- state ----------
let ch = 0;
let i = -1;
let ctx = {};
let token = 0; // bumps on every screen change; cancels live training
let task = null; // { beat, snap, done }
let labelsOn = true;
const seen = new Set((() => { try { return JSON.parse(store.get(SEEN) || '[]'); } catch { return []; } })());
const chapter = () => CHAPTERS[ch];
const beats = () => chapter().beats;

// ---------- text ----------
// Course text is written in this repo, so it may contain HTML. [[id|words]] links a blackboard page.
const rich = (s) =>
  String(s)
    .replace(/\[\[([a-z0-9-]+)(?:\|(.+?))?\]\]/g, (_, id, label) => `<button class="term" data-lesson="${id}">${label || id.replace(/-/g, ' ')}</button>`)
    .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
const textOf = (b) => (typeof b.text === 'function' ? b.text(rig, ctx) : b.text);

// ---------- rig and blackboard ----------
let panelQueued = false;
const rig = createRig($('#stage'), {
  onChange: () => {
    if (panelQueued) return;
    panelQueued = true;
    requestAnimationFrame(() => {
      panelQueued = false;
      paintPanels();
      checkTask();
    });
  },
});
const board = new Blackboard();
function openLesson(id) {
  if (!LESSONS[id]) return;
  seen.add(id);
  store.set(SEEN, JSON.stringify([...seen]));
  board.open(id);
}
document.addEventListener('click', (e) => {
  const t = e.target.closest?.('[data-lesson]');
  if (!t) return;
  e.preventDefault();
  e.stopPropagation();
  $('#menu').classList.add('hidden');
  openLesson(t.dataset.lesson);
});

// ---------- panels ----------
let shownPanels = [];
function setPanels(list = []) {
  const host = $('#panels');
  if (list.join() !== shownPanels.join()) {
    host.innerHTML = '';
    for (const p of list) {
      const el = document.createElement('div');
      el.className = 'panel';
      el.dataset.p = p;
      host.appendChild(el);
    }
    shownPanels = [...list];
    document.body.classList.toggle('has-panels', list.length > 0);
  }
  paintPanels();
}
function paintPanels() {
  for (const el of document.querySelectorAll('#panels .panel')) PANELS[el.dataset.p]?.(el);
}

const PANELS = {
  meter(el) {
    const s = rig.state();
    const big = rig.mode === 'big';
    const verdict = s.sum > 0 ? (big ? 'Right of zero: it says T' : 'Right of zero: positive') : s.sum < 0 ? (big ? 'Left of zero: it says J' : 'Left of zero: negative') : 'Exactly zero: no answer yet';
    const pinned = Math.abs(s.sum) > 100 ? '<small>needle pinned at ' + fmt(Math.sign(s.sum) * 100) + '</small>' : '';
    const cell = (v, tip) => `<span class="${v > 0 ? 'p' : v < 0 ? 'n' : ''}" title="${tip}">${fmt(v)}</span>`;
    const pushes = s.x.map((x, k) => cell(x * s.w[k], `switch ${k + 1}: ${x > 0 ? 'up' : 'down'} (${fmt(x)}) × knob ${fmt(s.w[k])}`));
    el.innerHTML = `<h3>The needle</h3>
      <div class="big-read">${fmt(s.sum)}<small>µA</small>${pinned}</div>
      <p class="desc" style="margin:0">${verdict}</p>
      <p class="desc" style="margin:10px 0 0">Each box is one push: switch × knob.</p>
      <div class="contrib" style="grid-template-columns:repeat(${s.cols},1fr)">${pushes.join('')}</div>
      <div class="contrib" style="grid-template-columns:1fr"><span class="${s.b > 0 ? 'p' : s.b < 0 ? 'n' : ''}">bias ${fmt(s.b)}</span></div>`;
  },
  cases(el) {
    const c = ctx.last?.c;
    const row = (n, t) => `<div class="${c === n ? 'on' : ''}"><b>Case ${n}</b>${t}</div>`;
    el.innerHTML = `<h3>The learning rule</h3>
      <p class="desc">We hold the answer sheet. The rule compares it with the needle.</p>
      <div class="cases-mini">
        ${row(1, 'Wanted right, got 0 or left. Every knob turns 10 toward its switch.')}
        ${row(2, 'Wanted left, got 0 or right. Every knob turns 10 away from its switch.')}
        ${row(3, 'Wanted right, got right. Nothing moves.')}
        ${row(4, 'Wanted left, got left. Nothing moves.')}
      </div>`;
  },
  tests(el) {
    const t = ctx.tests || [];
    el.innerHTML = `<h3>Test · knobs frozen</h3>
      <p class="desc">${t.filter(Boolean).length} of ${t.filter((v) => v !== undefined).length} shown so far are correct.</p>
      <div class="tests-row">${BOOK.map((p, k) => {
        const m = t[k] === undefined ? '<span class="mark">·</span>' : t[k] ? '<span class="mark ok">✓ ' + p.name + '</span>' : '<span class="mark bad">✗</span>';
        return `<div class="t"><span class="pix">${p.rows.map((r) => [...r].map((c) => `<i class="${c === 'X' ? 'on' : ''}"></i>`).join('')).join('')}</span>${m}</div>`;
      }).join('')}</div>`;
  },
  plane(el) {
    el.innerHTML = `<h3>The two-switch square</h3><p class="desc">Each corner is one way to set the two switches. Teal side: needle right.</p>${planeSvg()}`;
  },
};

// The square of four inputs, the line w₁x + w₂y + b = 0, and the side the needle calls positive.
function planeSvg() {
  if (rig.mode !== 'small') return '';
  const { w, b } = rig.state();
  const S = 240, R = 1.6;
  const px = (x) => ((x + R) / (2 * R)) * S;
  const py = (y) => S - ((y + R) / (2 * R)) * S;
  const f = (x, y) => w[0] * x + w[1] * y + b;
  // Clip the view square to the positive half-plane.
  const sq = [[-R, -R], [R, -R], [R, R], [-R, R]];
  const pos = [];
  for (let k = 0; k < 4; k++) {
    const a = sq[k], c = sq[(k + 1) % 4], fa = f(...a), fc = f(...c);
    if (fa > 0) pos.push(a);
    if ((fa > 0) !== (fc > 0) && fa !== fc) {
      const t = fa / (fa - fc);
      pos.push([a[0] + t * (c[0] - a[0]), a[1] + t * (c[1] - a[1])]);
    }
  }
  let line = '';
  if (w[0] || w[1]) {
    const pts = [];
    if (Math.abs(w[1]) > 1e-9) for (const x of [-R, R]) pts.push([x, -(w[0] * x + b) / w[1]]);
    else for (const y of [-R, R]) pts.push([-b / w[0], y]);
    line = `<line x1="${px(pts[0][0])}" y1="${py(pts[0][1])}" x2="${px(pts[1][0])}" y2="${py(pts[1][1])}" stroke="#18181b" stroke-width="2"/>`;
  }
  const tg = ctx.gateTargets || [];
  const dots = CORNERS.map(([x, y], k) => {
    const want = tg[k], got = f(x, y);
    const ok = want === undefined ? null : got * want > 0;
    const fill = want > 0 ? '#0d9488' : '#fff';
    const mark = ok === null ? '' : `<text x="${px(x) + (x > 0 ? 16 : -16)}" y="${py(y) + 4}" text-anchor="middle" font-family="Geist Mono, monospace" font-size="12" fill="${ok ? '#0f766e' : '#dc2626'}">${ok ? '✓' : '✗'}</text>`;
    return `<circle cx="${px(x)}" cy="${py(y)}" r="9" fill="${fill}" stroke="#18181b" stroke-width="1.5"/>${mark}
      <text x="${px(x)}" y="${py(y) + (y > 0 ? -15 : 24)}" text-anchor="middle" font-family="Geist Mono, monospace" font-size="10" fill="#71717a">${x > 0 ? 'up' : 'dn'},${y > 0 ? 'up' : 'dn'}</text>`;
  }).join('');
  return `<svg class="plane" viewBox="0 0 ${S} ${S}">
    ${pos.length > 2 ? `<polygon points="${pos.map(([x, y]) => `${px(x)},${py(y)}`).join(' ')}" fill="rgba(13,148,136,0.14)"/>` : ''}
    <line x1="${px(0)}" y1="6" x2="${px(0)}" y2="${S - 6}" stroke="#e4e4e7"/><line x1="6" y1="${py(0)}" x2="${S - 6}" y2="${py(0)}" stroke="#e4e4e7"/>
    <text x="${S - 8}" y="${py(0) - 6}" text-anchor="end" font-family="Geist Mono, monospace" font-size="10" fill="#a1a1aa">switch 1</text>
    <text x="${px(0) + 6}" y="14" font-family="Geist Mono, monospace" font-size="10" fill="#a1a1aa">switch 2</text>
    ${line}${dots}</svg>`;
}

// ---------- tasks ----------
function checkTask() {
  if (!task || task.done) return;
  if (task.beat.task.done(rig, task.snap, ctx)) {
    task.done = true;
    paintFoot();
  }
}
function paintFoot() {
  const hint = $('#dialogue .d-hint');
  const next = $('#dialogue .nav-next');
  const blocked = task && !task.done;
  next.disabled = !!blocked;
  hint.classList.toggle('task', !!blocked);
  if (blocked) {
    hint.innerHTML = `${task.beat.task.hint}<button class="skip">skip</button>`;
    hint.querySelector('.skip').onclick = () => ((task.done = true), paintFoot());
  } else hint.textContent = `${i + 1} / ${beats().length}`;
  $('#dialogue .nav-back').disabled = i <= 0;
  next.innerHTML = i >= beats().length - 1 ? 'Finish <span class="arrow">→</span>' : 'Next <span class="arrow">→</span>';
}

// ---------- screens ----------
function hideAll() {
  $('#story-card').classList.add('hidden');
  $('#title-card').classList.add('hidden');
  $('#choices').classList.add('hidden');
  const acts = $('#dialogue .d-acts');
  acts.innerHTML = '';
  acts.classList.add('hidden');
}

function resetBoard() {
  ctx = {};
  rig.setMode('small');
  rig.zero();
  rig.allDown();
  rig.setMode('big');
  rig.zero();
  rig.allDown();
}

function applyBeat(b) {
  if (b.mode) rig.setMode(b.mode);
  b.set?.(rig, ctx);
}

function go(k, fwd = false) {
  const list = beats();
  if (k < 0) return;
  if (k >= list.length) return openMenu();
  token++;
  if (fwd && k === i + 1) applyBeat(list[k]);
  else {
    resetBoard();
    for (let j = 0; j <= k; j++) applyBeat(list[j]);
    rig.snapSettle();
  }
  i = k;
  store.set(KEY, JSON.stringify({ ch, i }));
  show(list[k], fwd);
}

function show(b, fwd) {
  hideAll();
  task = null;
  const d = $('#dialogue');
  $('#act-label').textContent = `Chapter ${chapter().numeral} · ${chapter().title} · ${i + 1}/${beats().length}`;
  rig.emphasize(b.emph || []);
  if (b.kind === 'say' || b.kind === 'ask') setPanels(b.panels || []);
  if (b.shot) rig.shot(b.shot);

  if (b.kind === 'title') {
    const el = $('#title-card');
    el.querySelector('.kicker').textContent = b.kicker || '';
    el.querySelector('.l1').textContent = b.l1 || '';
    el.querySelector('.l2').textContent = b.l2 || '';
    el.classList.remove('hidden', 'out');
    for (const c of el.querySelectorAll('.kicker, .l1, .l2')) {
      c.style.animation = 'none';
      void c.offsetWidth;
      c.style.animation = '';
    }
    setPanels([]);
    d.classList.remove('hidden');
    d.classList.add('nav-only');
  } else if (b.kind === 'page') {
    const card = $('#story-card');
    card.querySelector('.place').textContent = b.place || '';
    card.querySelector('.body').innerHTML = b.body.map((p, k) => `<p style="animation-delay:${k * 0.35}s">${rich(p)}</p>`).join('');
    card.querySelector('.src').innerHTML = b.src || '';
    card.classList.remove('hidden');
    card.scrollTop = 0;
    setPanels([]);
    d.classList.remove('hidden');
    d.classList.add('nav-only');
  } else if (b.kind === 'say') {
    d.classList.remove('hidden', 'nav-only');
    d.querySelector('.line').innerHTML = rich(textOf(b));
    setPanels(b.panels || []);
    if (b.buttons) buttons(b);
    if (b.task) {
      task = { beat: b, snap: b.task.init?.(rig), done: false };
      checkTask();
    }
    if (b.lesson && fwd) setTimeout(() => beats()[i] === b && openLesson(b.lesson), 500);
  } else if (b.kind === 'ask') {
    d.classList.add('hidden');
    setPanels(b.panels || []);
    ask(b);
  }
  paintFoot();
}

function buttons(b) {
  const acts = $('#dialogue .d-acts');
  acts.classList.remove('hidden');
  for (const spec of b.buttons) {
    const btn = document.createElement('button');
    btn.className = 'btn-secondary';
    btn.textContent = spec.label;
    btn.onclick = async () => {
      if (spec.run) {
        spec.run(rig, ctx);
        paintPanels();
        return;
      }
      if (spec.live) {
        const my = token;
        const wait = (ms) => new Promise((r) => setTimeout(() => r(my === token), ms));
        acts.querySelectorAll('button').forEach((x) => (x.disabled = true));
        btn.textContent = 'Training…';
        await trainGateLive(rig, ctx, spec.live, wait);
        if (my !== token) return;
        btn.textContent = spec.label;
        acts.querySelectorAll('button').forEach((x) => (x.disabled = false));
        paintPanels();
        checkTask();
      }
    };
    acts.appendChild(btn);
  }
}

function ask(b) {
  const el = $('#choices');
  el.innerHTML = `<div class="eyebrow tag">${b.tag || 'Predict'}</div><div class="q">${rich(b.q)}</div><div class="opts"></div>`;
  el.classList.remove('hidden');
  const opts = el.querySelector('.opts');
  const btns = b.opts.map((o, k) => {
    const x = document.createElement('button');
    x.className = 'opt';
    x.innerHTML = `<span class="k">${k + 1}</span><span>${rich(o)}</span>`;
    x.onclick = () => pick(k);
    opts.appendChild(x);
    return x;
  });
  let picked = false;
  function pick(k) {
    if (picked) return;
    picked = true;
    btns.forEach((x, j) => {
      x.onclick = null;
      x.classList.toggle('picked', j === k);
      x.classList.toggle('right', j === b.right);
      x.classList.toggle('dim', j !== b.right && j !== k);
    });
    const e = document.createElement('div');
    e.className = 'explain';
    e.innerHTML = `<div>${k === b.right ? '<b>You got it.</b> ' : `<b>The answer is ${b.right + 1}.</b> `}${rich(b.explain)}</div>`;
    const nb = document.createElement('button');
    nb.className = 'btn-primary';
    nb.innerHTML = 'Next <span class="arrow">→</span>';
    nb.onclick = () => go(i + 1, true);
    e.appendChild(nb);
    el.appendChild(e);
  }
  el.pick = pick;
  el.picked = () => picked;
}

function next() {
  const b = beats()[i];
  if (b?.kind === 'ask' && !$('#choices').picked?.()) return;
  if (task && !task.done) return;
  go(i + 1, true);
}

// ---------- menu ----------
function openMenu() {
  const el = $('#menu');
  const total = CHAPTERS.reduce((s, a) => s + (a.minutes || 0), 0);
  el.innerHTML = `<div class="box">
    <div class="modal-head">
      <div><div class="eyebrow">${CHAPTERS.length} chapter${CHAPTERS.length === 1 ? '' : 's'} so far · about ${total} min</div><h2>LLM from scratch</h2>
      <p class="lead">Each chapter starts where the last one hit a wall. New chapters are added as the course gets to them.</p></div>
      <button class="btn-icon" data-close title="Close (Esc)">✕</button>
    </div>
    <div class="shelf"></div>
    <div class="eyebrow section-title">The blackboard pages · ${[...seen].filter((s) => LESSONS[s]).length} of ${Object.keys(LESSONS).length} opened</div>
    <div class="glossary">${Object.entries(LESSONS)
      .map(([id, L]) => `<button data-lesson="${id}">${L.title}<small>${seen.has(id) ? 'read' : ''}</small></button>`)
      .join('')}</div>
  </div>`;
  const shelf = el.querySelector('.shelf');
  CHAPTERS.forEach((a, k) => {
    const item = document.createElement('button');
    item.className = 'shelf-item' + (k === ch ? ' current' : '');
    item.appendChild(bookCover({ title: a.title, tag: `Ch ${a.numeral}`, color: CHAPTER_COLORS[k % CHAPTER_COLORS.length], num: a.numeral }));
    const meta = document.createElement('div');
    meta.innerHTML = `<div class="s-title">${a.title}</div><div class="eyebrow s-meta">~${a.minutes} min${k === ch && i >= 0 ? ` · screen ${i + 1} of ${a.beats.length}` : ''}</div><div class="s-log">${a.logline}</div>`;
    item.appendChild(meta);
    item.onclick = () => {
      el.classList.add('hidden');
      begin(k === ch && i >= 0 && i < a.beats.length - 1 ? i : 0);
    };
    shelf.appendChild(item);
  });
  const soon = document.createElement('div');
  soon.className = 'shelf-item soon';
  soon.appendChild(bookCover({ title: 'Next wall', tag: 'Ch 2', color: CHAPTER_COLORS[1], num: '2' }));
  const sm = document.createElement('div');
  sm.innerHTML = '<div class="s-title">Not written yet</div><div class="eyebrow s-meta">comes after the book does</div><div class="s-log">One line cannot solve XOR. The next chapter wires neurons together.</div>';
  soon.appendChild(sm);
  shelf.appendChild(soon);
  el.classList.remove('hidden');
  el.onclick = (e) => {
    if (e.target === el || e.target.closest('[data-close]')) el.classList.add('hidden');
  };
}

// ---------- home ----------
let started = false;
function begin(k) {
  if (!started) {
    started = true;
    $('#home').classList.add('gone');
    $('#topbar').classList.remove('hidden');
    setTimeout(() => $('#home')?.remove(), 800);
  }
  i = -1;
  go(k, false);
}

function boot() {
  $('#hero-book').appendChild(bookCover({ title: 'LLM from scratch', tag: 'Krux', color: '#334155', num: '01', large: true }));
  const c = CHAPTERS[0];
  $('#home-meta').textContent = `${CHAPTERS.length} chapter so far · about ${c.minutes} min · ${Object.keys(LESSONS).length} blackboard pages`;
  let saved = null;
  try {
    saved = JSON.parse(store.get(KEY));
  } catch {}
  const at = saved && saved.ch === 0 && saved.i > 0 && saved.i < c.beats.length ? saved.i : 0;
  const start = $('#start-btn');
  $('.pc-bar > div').style.width = `${Math.round((at / c.beats.length) * 100)}%`;
  if (at > 0) {
    $('#pc-eyebrow').textContent = `Your place · screen ${at + 1} of ${c.beats.length}`;
    $('#pc-title').textContent = `Chapter 1 · ${c.title}`;
    start.innerHTML = 'Continue <span class="arrow">→</span>';
  }
  start.onclick = () => begin(at);

  $('#menu-btn').onclick = openMenu;
  $('#prev-chapter').disabled = true;
  $('#next-chapter').disabled = true;
  $('#restart-btn').onclick = () => go(0, false);
  $('#labels-btn').onclick = () => {
    labelsOn = !labelsOn;
    rig.labels(labelsOn);
    $('#labels-btn .lbl').textContent = labelsOn ? 'Labels on' : 'Labels off';
  };
  $('#dialogue .nav-next').onclick = next;
  $('#dialogue .nav-back').onclick = () => go(i - 1, false);

  window.addEventListener('keydown', (e) => {
    if (!started || e.target?.matches?.('input, textarea, select')) return;
    if (e.key === 'Escape') {
      if (board.isOpen) return board.close();
      $('#menu').classList.add('hidden');
      return;
    }
    if (board.isOpen || !$('#menu').classList.contains('hidden')) return;
    const b = beats()[i];
    if (b?.kind === 'ask' && /^[1-9]$/.test(e.key)) return $('#choices').pick?.(parseInt(e.key, 10) - 1);
    if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowRight') {
      if (e.target?.matches?.('button') && e.key !== 'ArrowRight') return;
      e.preventDefault();
      next();
    } else if (e.key === 'ArrowLeft' || e.key === 'Backspace') {
      e.preventDefault();
      go(i - 1, false);
    } else if (e.key === 'm' || e.key === 'M') openMenu();
  });

  // Development shortcut: ?beat=N opens that screen directly.
  const q = new URLSearchParams(location.search);
  if (q.has('beat')) begin(Math.max(0, Math.min(c.beats.length - 1, parseInt(q.get('beat'), 10) || 0)));
  window.course = { go: (k) => go(k, false), rig, get i() { return i; }, get ctx() { return ctx; } };
}

boot();
