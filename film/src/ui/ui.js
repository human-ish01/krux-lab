// Screen-space UI for the film: story pages, the dialogue card with Back/Next,
// predictions, buttons, panels, live plots, code views, the notebook.
// Every wait takes an AbortSignal so the viewer can jump between chapters.
//
// Markup in any text: **bold**, *em*, `code`, and [[lesson-id]] or
// [[lesson-id|words]] for a term that opens the physics blackboard.

const $ = (sel) => document.querySelector(sel);

export class AbortedError extends Error {
  constructor() {
    super('aborted');
    this.name = 'AbortedError';
  }
}

// Hooks filled in by main.js (avoids import cycles).
export const hooks = {
  sfx: () => {},
  openLesson: () => {},
  lessonTitle: (id) => id,
  isLessonOpen: () => false,
};

// --- settings -------------------------------------------------------------------
export const settings = loadSettings();
function loadSettings() {
  const def = { autoplay: false, voice: false, sound: true, typing: true, textSpeed: 1 };
  try {
    return { ...def, ...JSON.parse(localStorage.getItem('herojump.settings') || '{}') };
  } catch {
    return def;
  }
}
export function saveSettings() {
  try {
    localStorage.setItem('herojump.settings', JSON.stringify(settings));
  } catch {}
}

// --- text ---------------------------------------------------------------------------
function escapeHtml(s) {
  return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
}
export function richText(s) {
  return escapeHtml(s)
    .replace(/\[\[([a-z0-9-]+)(?:\|(.+?))?\]\]/g, (_, id, label) => `<button class="term" data-lesson="${id}">${label || hooks.lessonTitle(id)}</button>`)
    .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
    .replace(/`(.+?)`/g, '<code>$1</code>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>');
}
export function plainText(s) {
  return String(s)
    .replace(/\[\[([a-z0-9-]+)(?:\|(.+?))?\]\]/g, (_, id, label) => label || hooks.lessonTitle(id))
    .replace(/[*`]/g, '');
}
// Clicking a term anywhere opens its lesson (and never advances the story).
document.addEventListener('click', (e) => {
  const t = e.target.closest?.('.term');
  if (!t) return;
  e.preventDefault();
  e.stopPropagation();
  hooks.openLesson(t.dataset.lesson);
});

// --- the advance bus: Next button, space, enter, right arrow ----------------------------
const advanceWaiters = new Set();
let reviewIndex = null; // non-null while looking back through history
export function advance() {
  if (hooks.isLessonOpen()) return;
  if (reviewIndex !== null) return reviewForward();
  if (!advanceWaiters.size) return;
  hooks.sfx('key');
  for (const w of [...advanceWaiters]) w();
}
export function back() {
  if (hooks.isLessonOpen()) return;
  reviewBack();
}
function waitAdvance(signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(new AbortedError());
    const done = () => {
      cleanup();
      resolve();
    };
    const onAbort = () => {
      cleanup();
      reject(new AbortedError());
    };
    function cleanup() {
      advanceWaiters.delete(done);
      signal?.removeEventListener('abort', onAbort);
      refreshNav();
    }
    advanceWaiters.add(done);
    signal?.addEventListener('abort', onAbort);
    refreshNav();
  });
}
export function sleep(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(new AbortedError());
    const t = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(t);
      reject(new AbortedError());
    };
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}
function readTime(text) {
  const words = plainText(text).split(/\s+/).length;
  return (1800 + words * 340) / settings.textSpeed;
}

// --- history (for Back) -------------------------------------------------------------------
// Every line shown in this chapter, so the viewer can step back and re-read.
const history = [];
let live = { kind: 'none' }; // what the dialogue card shows when not reviewing
export function clearHistory() {
  history.length = 0;
  reviewIndex = null;
  document.body.classList.remove('reviewing');
  refreshNav();
}
function pushHistory(entry) {
  history.push(entry);
}

// --- dialogue card ---------------------------------------------------------------------------
const dlg = () => $('#dialogue');
function setDialogue({ who = '', text = '', html = null, hint = '', task = false, navOnly = false, tag = '' }) {
  const d = dlg();
  d.classList.remove('hidden');
  d.classList.toggle('nav-only', navOnly);
  const whoEl = d.querySelector('.who');
  whoEl.textContent = who && who !== 'narrator' ? who : navOnly ? '' : '';
  whoEl.classList.toggle('speaker', !!who && who !== 'narrator');
  const line = d.querySelector('.line');
  line.classList.toggle('hidden', navOnly);
  if (html !== null) line.innerHTML = html;
  else if (!navOnly) line.innerHTML = richText(text);
  const h = d.querySelector('.d-hint');
  h.textContent = hint;
  h.classList.toggle('task', task);
  const t = d.querySelector('.review-tag');
  t.textContent = tag;
  t.classList.toggle('hidden', !tag);
}
export function hideDialogue() {
  dlg().classList.add('hidden');
  live = { kind: 'none' };
  refreshNav();
}
// Back is possible when there is any earlier line in this chapter.
function refreshNav() {
  const d = dlg();
  if (!d) return;
  const next = d.querySelector('.nav-next');
  const backBtn = d.querySelector('.nav-back');
  const liveIdx = liveHistoryIndex();
  const canBack = reviewIndex !== null ? reviewIndex > 0 : liveIdx > 0 || (liveIdx === -1 && history.length > 0);
  backBtn.disabled = !canBack;
  next.disabled = reviewIndex === null && advanceWaiters.size === 0;
  d.classList.toggle('reviewing', reviewIndex !== null);
}
function liveHistoryIndex() {
  return live.kind === 'line' || live.kind === 'story' ? history.length - 1 : -1;
}
function showHistory(i) {
  const e = history[i];
  const liveIdx = liveHistoryIndex();
  const total = liveIdx >= 0 ? liveIdx : history.length;
  setDialogue({
    who: e.who || (e.place ? '' : ''),
    html: (e.place ? `<span class="eyebrow" style="display:block;margin-bottom:4px">${escapeHtml(e.place)}</span>` : '') + richText(e.text),
    hint: 'Next returns to where you were',
    tag: `Looking back · ${i + 1} of ${total}`,
  });
}
function reviewBack() {
  const liveIdx = liveHistoryIndex();
  const from = reviewIndex !== null ? reviewIndex : liveIdx >= 0 ? liveIdx : history.length;
  if (from <= 0) return;
  hooks.sfx('page');
  if (reviewIndex === null) document.body.classList.add('reviewing');
  reviewIndex = from - 1;
  showHistory(reviewIndex);
  refreshNav();
}
function reviewForward() {
  hooks.sfx('page');
  const liveIdx = liveHistoryIndex();
  const end = liveIdx >= 0 ? liveIdx : history.length;
  reviewIndex++;
  if (reviewIndex >= end) {
    reviewIndex = null;
    document.body.classList.remove('reviewing');
    restoreLive();
  } else {
    showHistory(reviewIndex);
  }
  refreshNav();
}
function restoreLive() {
  if (live.kind === 'line') setDialogue({ who: live.who, html: live.html, hint: live.hint, task: live.task });
  else if (live.kind === 'story') setDialogue({ navOnly: true, hint: live.hint });
  else if (live.kind === 'task') setDialogue({ who: live.who, html: live.html, hint: live.hint, task: true });
  else dlg().classList.add('hidden');
}

// Wire the dialogue buttons once.
export function bindDialogue() {
  const d = dlg();
  d.querySelector('.nav-next').addEventListener('click', (e) => {
    e.stopPropagation();
    advance();
  });
  d.querySelector('.nav-back').addEventListener('click', (e) => {
    e.stopPropagation();
    back();
  });
  refreshNav();
}

// --- voice (optional) ------------------------------------------------------------------------------
function speak(text, who) {
  if (!settings.voice || !('speechSynthesis' in window)) return;
  const u = new SpeechSynthesisUtterance(plainText(text));
  const en = speechSynthesis.getVoices().filter((v) => v.lang.startsWith('en'));
  const pick = (re) => en.find((v) => re.test(v.name)) || en[0];
  if (who === 'mishti') {
    u.voice = pick(/female|zira|samantha/i);
    u.pitch = 1.45;
  } else if (who === 'baba') {
    u.voice = pick(/male|david|daniel/i);
    u.pitch = 0.85;
  } else {
    u.voice = pick(/india|ravi|heera|natural/i);
  }
  u.rate = 0.97;
  speechSynthesis.cancel();
  speechSynthesis.speak(u);
}

// --- story page ------------------------------------------------------------------------------------
export async function storyCard({ place, lines, src }, signal) {
  const card = $('#story-card');
  card.querySelector('.place').textContent = place || '';
  const body = card.querySelector('.body');
  body.innerHTML = '';
  card.querySelector('.src').innerHTML = '';
  card.classList.remove('hidden');
  hooks.sfx('page');
  try {
    for (let i = 0; i < lines.length; i++) {
      body.querySelectorAll('p').forEach((p) => p.classList.add('past'));
      const p = document.createElement('p');
      p.innerHTML = richText(lines[i]);
      body.appendChild(p);
      pushHistory({ kind: 'story', place, text: lines[i] });
      live = { kind: 'story', hint: `${i + 1} / ${lines.length}` };
      setDialogue({ navOnly: true, hint: `${i + 1} / ${lines.length}` });
      speak(lines[i], 'narrator');
      if (i === lines.length - 1 && src) card.querySelector('.src').innerHTML = src;
      if (settings.autoplay) await Promise.race([sleep(readTime(lines[i]), signal), waitAdvance(signal)]);
      else await waitAdvance(signal);
    }
  } finally {
    card.classList.add('hidden');
    live = { kind: 'none' };
    dlg().classList.add('hidden');
    refreshNav();
  }
}

export async function titleCard({ kicker, title, sub, hold = 3400 }, signal) {
  const el = $('#title-card');
  el.querySelector('.kicker').textContent = kicker || '';
  el.querySelector('.l1').textContent = title || '';
  el.querySelector('.l2').textContent = sub || '';
  el.classList.remove('hidden', 'out');
  for (const c of el.querySelectorAll('.kicker, .l1, .l2')) {
    c.style.animation = 'none';
    void c.offsetWidth;
    c.style.animation = '';
  }
  hooks.sfx('title');
  try {
    await Promise.race([sleep(hold, signal), waitAdvance(signal)]);
    el.classList.add('out');
    await sleep(650, signal);
  } finally {
    el.classList.add('hidden');
  }
}

// --- subtitles in the dialogue card -----------------------------------------------------------------
// wait=false shows an instruction while the scene waits for the viewer to do
// something; `hint` then says what (Next is disabled until it is done).
// record=false keeps a line out of the Back history (e.g. a running count).
export async function say(who, text, { signal, wait = true, auto = null, hint = null, record = true } = {}) {
  const name = (who || 'narrator').toLowerCase();
  const html = richText(text);
  const taskHint = wait ? '' : hint || 'Your turn: try it in the scene';
  if (record) pushHistory({ kind: 'line', who: name === 'narrator' ? '' : name, text });
  live = { kind: wait ? 'line' : 'task', who: name, html, hint: taskHint, task: !wait };
  if (reviewIndex === null) setDialogue({ who: name, html: '', hint: taskHint, task: !wait });
  refreshNav();
  speak(text, name);
  const line = dlg().querySelector('.line');
  const token = ++sayToken;
  if (reviewIndex === null) await typewrite(line, html, signal, token);
  if (!wait) return;
  const autoMs = auto ?? (settings.autoplay ? readTime(text) : null);
  if (autoMs != null) await Promise.race([sleep(autoMs, signal), waitAdvance(signal)]);
  else await waitAdvance(signal);
}

// Only the newest line may type; an older one still typing stops at once.
let sayToken = 0;
async function typewrite(line, html, signal, token) {
  line.innerHTML = html;
  const nodes = [];
  const walker = document.createTreeWalker(line, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) nodes.push({ node: walker.currentNode, text: walker.currentNode.nodeValue });
  const total = nodes.reduce((s, n) => s + n.text.length, 0);
  const hidden = nodes.map(({ node }) => {
    const span = document.createElement('span');
    span.style.opacity = '0';
    node.after(span);
    return span;
  });
  const show = (n) => {
    let left = n;
    nodes.forEach((t, i) => {
      const k = Math.max(0, Math.min(t.text.length, left));
      t.node.nodeValue = t.text.slice(0, k);
      hidden[i].textContent = t.text.slice(k);
      left -= t.text.length;
    });
  };
  let skipped = false;
  const skip = () => (skipped = true);
  advanceWaiters.add(skip);
  refreshNav();
  try {
    const speed = 60 * settings.textSpeed;
    const start = performance.now();
    let lastTick = 0;
    while (!skipped) {
      if (signal?.aborted) throw new AbortedError();
      if (token !== sayToken) return; // a newer line took over the card
      if (reviewIndex !== null) {
        await new Promise((r) => requestAnimationFrame(r));
        continue;
      }
      const n = Math.floor(((performance.now() - start) / 1000) * speed);
      if (n >= total) break;
      if (settings.typing && n - lastTick >= 3) {
        hooks.sfx('type');
        lastTick = n;
      }
      show(n);
      await new Promise((r) => requestAnimationFrame(r));
    }
  } finally {
    advanceWaiters.delete(skip);
    refreshNav();
  }
  if (reviewIndex === null && token === sayToken) line.innerHTML = html;
}
export function hideSubs() {
  if (live.kind === 'line' || live.kind === 'task') hideDialogue();
}

// --- predictions ---------------------------------------------------------------------------------------
export async function choose(question, options, { tag = 'Predict first', signal } = {}) {
  hideDialogue();
  const el = $('#choices');
  el.innerHTML = `<div class="eyebrow tag">${escapeHtml(tag)}</div><div class="q">${richText(question)}</div><div class="opts"></div>`;
  const opts = el.querySelector('.opts');
  el.classList.remove('hidden');
  pushHistory({ kind: 'line', who: '', text: `${tag}: ${question}` });
  return new Promise((resolve, reject) => {
    const btns = options.map((o, i) => {
      const b = document.createElement('button');
      b.className = 'opt';
      b.innerHTML = `<span class="k">${i + 1}</span><span>${richText(o)}</span>`;
      b.onclick = () => pick(i);
      opts.appendChild(b);
      return b;
    });
    const onKey = (e) => {
      if (hooks.isLessonOpen() || reviewIndex !== null) return;
      const n = parseInt(e.key, 10);
      if (n >= 1 && n <= options.length) pick(n - 1);
    };
    const onAbort = () => {
      cleanup();
      el.classList.add('hidden');
      reject(new AbortedError());
    };
    function cleanup() {
      window.removeEventListener('keydown', onKey);
      signal?.removeEventListener('abort', onAbort);
    }
    function pick(i) {
      cleanup();
      hooks.sfx('key');
      btns.forEach((b, j) => b.classList.toggle('picked', j === i));
      for (const b of btns) b.onclick = null;
      history[history.length - 1].text += ` · You picked: ${plainText(options[i])}`;
      resolve(i);
    }
    window.addEventListener('keydown', onKey);
    signal?.addEventListener('abort', onAbort);
  });
}
export async function revealChoice(correct, explain, signal) {
  const el = $('#choices');
  const btns = [...el.querySelectorAll('.opt')];
  btns.forEach((b, i) => {
    if (correct != null) {
      b.classList.toggle('right', i === correct);
      b.classList.toggle('dim', i !== correct && !b.classList.contains('picked'));
    }
  });
  if (correct != null) hooks.sfx('reveal');
  const e = document.createElement('div');
  e.className = 'explain';
  e.innerHTML = `<div>${explain ? richText(explain) : ''}</div>`;
  const btn = document.createElement('button');
  btn.className = 'btn-primary';
  btn.innerHTML = 'Next <span class="arrow">→</span>';
  e.appendChild(btn);
  el.appendChild(e);
  if (explain) pushHistory({ kind: 'line', who: '', text: explain });
  try {
    await new Promise((resolve, reject) => {
      const go = () => {
        advanceWaiters.delete(go);
        refreshNav();
        resolve();
      };
      btn.onclick = () => {
        hooks.sfx('key');
        go();
      };
      advanceWaiters.add(go);
      signal?.addEventListener('abort', () => reject(new AbortedError()), { once: true });
    });
  } finally {
    el.classList.add('hidden');
  }
}
export function hideChoices() {
  $('#choices').classList.add('hidden');
}

// --- action buttons ---------------------------------------------------------------------------------------
export function actions(buttons, { label = '', signal } = {}) {
  hideDialogue();
  const el = $('#actions');
  el.innerHTML = label ? `<div class="label">${richText(label)}</div>` : '<div class="label"></div>';
  el.classList.remove('hidden');
  if (label) pushHistory({ kind: 'line', who: '', text: label });
  return new Promise((resolve, reject) => {
    const onAbort = () => {
      el.classList.add('hidden');
      reject(new AbortedError());
    };
    signal?.addEventListener('abort', onAbort, { once: true });
    const list = buttons.map((b) => (typeof b === 'string' ? { label: b } : b));
    // secondary buttons first, the main action last (rightmost)
    const order = list.map((b, i) => ({ ...b, i })).sort((a, b) => (b.secondary ? 1 : 0) - (a.secondary ? 1 : 0));
    for (const b of order) {
      const btn = document.createElement('button');
      btn.className = b.secondary ? 'btn-secondary' : 'btn-primary';
      btn.innerHTML = escapeHtml(b.label) + (b.secondary ? '' : ' <span class="arrow">→</span>');
      btn.onclick = () => {
        hooks.sfx('key');
        signal?.removeEventListener('abort', onAbort);
        el.classList.add('hidden');
        resolve(b.i);
      };
      el.appendChild(btn);
    }
  });
}
export function hideActions() {
  $('#actions').classList.add('hidden');
}

// --- notebook ------------------------------------------------------------------------------------------------
export const notebook = {
  // tag: the chapter that wrote the entry, so a replayed chapter replaces its own.
  add(text, tag = '') {
    const nb = $('#notebook');
    nb.classList.remove('hidden');
    const li = document.createElement('li');
    li.dataset.tag = tag;
    li.innerHTML = richText(text);
    nb.querySelector('ol').appendChild(li);
    nb.scrollTop = nb.scrollHeight;
  },
  clear() {
    $('#notebook ol').innerHTML = '';
    $('#notebook').classList.add('hidden');
  },
  clearTag(tag) {
    document.querySelectorAll(`#notebook li[data-tag="${tag}"]`).forEach((li) => li.remove());
    if (!document.querySelector('#notebook li')) $('#notebook').classList.add('hidden');
  },
};

// --- toasts ---------------------------------------------------------------------------------------------------
// kind: 'concept' (a new idea, with a link to its blackboard page), 'fact'
// (a sourced real-world fact) or any other label.
export function toast({ kind = 'concept', title, body, src, lesson = null, ms = 10000 }) {
  const el = document.createElement('div');
  el.className = 'toast ' + kind;
  const label = kind === 'concept' ? 'New idea' : kind === 'fact' ? 'In the real world' : kind;
  el.innerHTML =
    `<div class="eyebrow t-kind">${escapeHtml(label)}</div>` +
    (title ? `<div class="t-title">${richText(title)}</div>` : '') +
    (body ? `<div class="t-body">${richText(body)}</div>` : '') +
    (src ? `<div class="t-src">Source: ${src}</div>` : '');
  if (lesson) {
    const a = document.createElement('div');
    a.className = 't-actions';
    const b = document.createElement('button');
    b.className = 'btn-secondary';
    b.textContent = 'Explain it on paper';
    b.onclick = () => hooks.openLesson(lesson);
    a.appendChild(b);
    el.appendChild(a);
  }
  $('#toasts').appendChild(el);
  const remove = () => {
    el.classList.add('out');
    setTimeout(() => el.remove(), 400);
  };
  if (ms) setTimeout(remove, ms);
  el.addEventListener('click', (e) => {
    if (!e.target.closest('button')) remove();
  });
  return remove;
}
export function clearToasts() {
  $('#toasts').innerHTML = '';
}

// Kept for older act code: the light design has no letterbox.
export function cinema() {}

// --- panels ------------------------------------------------------------------------------------------------------
export class Panel {
  constructor({ title, desc } = {}) {
    this.el = document.createElement('div');
    this.el.className = 'panel';
    if (title) {
      const h = document.createElement('h3');
      h.textContent = title;
      this.el.appendChild(h);
    }
    if (desc) {
      const p = document.createElement('p');
      p.className = 'desc';
      p.innerHTML = richText(desc);
      this.el.appendChild(p);
    }
    this.updaters = [];
    $('#panels').appendChild(this.el);
  }
  // html=true only for trusted strings written in this codebase (links).
  text(s, html = false) {
    const p = document.createElement('p');
    p.className = 'desc';
    p.innerHTML = html ? s : richText(s);
    this.el.appendChild(p);
    return p;
  }
  slider({ label, min, max, step = 0.01, value, format = (v) => v.toFixed(2), onInput }) {
    const wrap = document.createElement('div');
    wrap.className = 'ctl';
    wrap.innerHTML = `<div class="row"><span>${richText(label)}</span><span class="v"></span></div><input type="range" min="${min}" max="${max}" step="${step}" value="${value}">`;
    const input = wrap.querySelector('input');
    const v = wrap.querySelector('.v');
    let lastSnd = 0;
    const set = () => {
      const x = parseFloat(input.value);
      v.textContent = format(x);
      const now = performance.now();
      if (now - lastSnd > 45) {
        hooks.sfx('detent');
        lastSnd = now;
      }
      onInput?.(x);
    };
    input.addEventListener('input', set);
    v.textContent = format(value);
    this.el.appendChild(wrap);
    return {
      input,
      get value() {
        return parseFloat(input.value);
      },
      set value(x) {
        input.value = x;
        v.textContent = format(x);
      },
      fire: set,
    };
  }
  buttons(items, { toggle = false } = {}) {
    const wrap = document.createElement('div');
    wrap.className = 'ctl';
    const row = document.createElement('div');
    row.className = 'btns';
    wrap.appendChild(row);
    const btns = items.map((it) => {
      const b = document.createElement('button');
      b.textContent = it.label;
      b.onclick = () => {
        hooks.sfx('click');
        if (toggle) btns.forEach((x) => x.classList.toggle('on', x === b));
        it.onClick?.(b);
      };
      if (it.on) b.classList.add('on');
      row.appendChild(b);
      return b;
    });
    this.el.appendChild(wrap);
    return btns;
  }
  // rows: [{label, get: () => string, cls: () => 'good'|'bad'|''}]
  readout(rows) {
    const g = document.createElement('div');
    g.className = 'readout';
    const vals = rows.map((r) => {
      const k = document.createElement('div');
      k.className = 'k';
      k.innerHTML = richText(r.label);
      const v = document.createElement('div');
      v.className = 'v';
      g.append(k, v);
      return v;
    });
    this.el.appendChild(g);
    this.updaters.push(() =>
      rows.forEach((r, i) => {
        vals[i].textContent = r.get();
        vals[i].className = 'v ' + (r.cls?.() || '');
      }),
    );
    return g;
  }
  plot(opts) {
    const p = new Plot(opts);
    this.el.appendChild(p.canvas);
    this.updaters.push(() => p.draw());
    return p;
  }
  code(src) {
    const pre = document.createElement('div');
    pre.className = 'code';
    pre.innerHTML = highlight(src);
    this.el.appendChild(pre);
    return pre;
  }
  editor({ value, onRun, runLabel = 'Run this code' }) {
    const ta = document.createElement('textarea');
    ta.className = 'code-edit';
    ta.spellcheck = false;
    ta.value = value;
    ta.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.key === 'Tab') {
        e.preventDefault();
        const s = ta.selectionStart;
        ta.value = ta.value.slice(0, s) + '  ' + ta.value.slice(ta.selectionEnd);
        ta.selectionStart = ta.selectionEnd = s + 2;
      }
    });
    const err = document.createElement('div');
    err.className = 'err';
    this.el.appendChild(ta);
    const [btn] = this.buttons([{ label: runLabel, onClick: () => onRun(ta.value, err) }]);
    this.el.appendChild(err);
    return { ta, err, btn };
  }
  update() {
    for (const u of this.updaters) u();
  }
  close() {
    this.el.remove();
  }
}

// --- live plot -------------------------------------------------------------------------------------------------------
// Colours: series colours are given by the caller; the defaults below match
// the light theme (ink, teal, muted).
export const PLOT_COLORS = ['#18181b', '#0d9488', '#a1a1aa', '#dc2626'];
export class Plot {
  constructor({ series, min = -1, max = 1, window = 300, lines = [], height = 90, auto = false }) {
    this.series = series.map((s, i) => ({ ...s, color: lightColor(s.color, i) }));
    this.min = min;
    this.max = max;
    this.window = window;
    this.lines = lines;
    this.auto = auto;
    this.data = series.map(() => []);
    this.canvas = document.createElement('canvas');
    this.canvas.className = 'plot';
    this.canvas.style.height = height + 'px';
    this.h = height;
  }
  push(values) {
    values.forEach((v, i) => {
      const a = this.data[i];
      a.push(v);
      if (a.length > this.window) a.shift();
    });
  }
  clear() {
    this.data = this.series.map(() => []);
  }
  draw() {
    const c = this.canvas;
    const dpr = window.devicePixelRatio || 1;
    const w = c.clientWidth || 280;
    const h = this.h;
    if (c.width !== Math.round(w * dpr)) {
      c.width = Math.round(w * dpr);
      c.height = Math.round(h * dpr);
    }
    const g = c.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);
    let lo = this.min;
    let hi = this.max;
    if (this.auto) {
      const all = this.data.flat().filter(Number.isFinite);
      if (all.length) {
        lo = Math.min(lo, ...all);
        hi = Math.max(hi, ...all);
      }
    }
    const y = (v) => h - 16 - ((v - lo) / (hi - lo || 1)) * (h - 26);
    g.font = '10px "Geist Mono", monospace';
    for (const l of this.lines) {
      g.strokeStyle = lightColor(l.color, 2, true);
      g.setLineDash([3, 4]);
      g.beginPath();
      g.moveTo(0, y(l.y));
      g.lineTo(w, y(l.y));
      g.stroke();
      g.setLineDash([]);
      if (l.label) {
        g.fillStyle = '#71717a';
        g.fillText(l.label, w - g.measureText(l.label).width - 4, y(l.y) - 3);
      }
    }
    this.series.forEach((s, i) => {
      const a = this.data[i];
      if (a.length < 2) return;
      g.strokeStyle = s.color;
      g.lineWidth = 1.6;
      g.beginPath();
      a.forEach((v, k) => {
        const x = (k / (this.window - 1)) * w;
        const yy = y(Math.max(lo, Math.min(hi, v)));
        k ? g.lineTo(x, yy) : g.moveTo(x, yy);
      });
      g.stroke();
    });
    let lx = 6;
    this.series.forEach((s) => {
      g.fillStyle = s.color;
      g.fillRect(lx, h - 9, 8, 2);
      g.fillStyle = '#71717a';
      g.fillText(s.label, lx + 11, h - 5);
      lx += g.measureText(s.label).width + 24;
    });
  }
}
// Map the old dark-theme colours onto the light palette.
function lightColor(c, i, line = false) {
  const map = { '#58c4ff': '#18181b', '#ffb347': '#0d9488', '#ffd166': '#0d9488', '#3ddc97': '#0d9488', '#ff5c5c': '#dc2626', '#ff6b6b': '#dc2626', '#8b97a8': '#a1a1aa', '#c7a6ff': '#71717a', '#ff8fb1': '#71717a', '#7ee787': '#0d9488' };
  if (!c) return line ? '#d4d4d8' : PLOT_COLORS[i % PLOT_COLORS.length];
  const k = String(c).toLowerCase();
  if (map[k]) return map[k];
  if (/^rgba?\(255,\s*255,\s*255/.test(k)) return '#d4d4d8';
  return c;
}

export function highlight(src) {
  return escapeHtml(src)
    .replace(/(\/\/.*)$/gm, '<span class="cm">$1</span>')
    .replace(/\b(const|let|return|function|if|else|for|of|new|Math)\b(?![^<]*<\/span>)/g, '<span class="kw">$1</span>')
    .replace(/\b(\d+\.?\d*)\b(?![^<]*<\/span>)/g, '<span class="num">$1</span>')
    .replace(/\b([a-zA-Z_]\w*)(?=\()(?![^<]*<\/span>)/g, '<span class="fn">$1</span>');
}
