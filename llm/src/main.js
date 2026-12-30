// The player. One beat per screen. Next moves one beat forward and runs only that
// beat's change; Back replays the current scene from its first beat, so a screen
// always shows the same state however you got there.

import SMALL from './small.json';
import { createRig } from './rig.js';
import { createWorld } from './world.js';
import { Score } from './score.js';
import { Blackboard } from './blackboard.js';
import { LESSONS } from './lessons.js';
import { bookCover } from './book.js';
import { CHAPTERS } from './course.js';
import { trainGateLive } from './course-kit.js';
import { makePanels } from './panels.js';
import { makePanels2 } from './panels2.js';
import { makePanels3 } from './panels3.js';
import { makePanels4 } from './panels4.js';
import { makePanels5 } from './panels5.js';
import { makePanels6 } from './panels6.js';
import { makePanels7 } from './panels7.js';
import { makePanels8 } from './panels8.js';
import { makePanels9 } from './panels9.js';
import { DEV } from './scale6.js';
import { makeActs } from './acts.js';
import { makeScreens } from './screens.js';
import { photo, photoCredits } from './photos.js';
import { makeCoder } from './coder.js';
import { makeFlash } from './flash.js';
import { ALL, markRead, mount, openBook, PARTS } from './book/index.js';

const $ = (s) => document.querySelector(s);
// Storage can be missing or refused (private windows, sandboxed frames): the course still runs.
const store = {
  get(k) {
    try {
      return JSON.parse(localStorage.getItem(k));
    } catch {
      return null;
    }
  },
  set(k, v) {
    try {
      localStorage.setItem(k, JSON.stringify(v));
    } catch {}
  },
};
const PLACE = 'krux-llm:place', CHAPTER = 'krux-llm:chapter', SEEN = 'krux-llm:seen', DONE = 'krux-llm:scenes', SOUND = 'krux-llm:sound', VOTES = 'krux-llm:votes';

// ---------- state ----------
let chapter, beats, scenes;
let i = -1;
let ctx = {};
let token = 0; // bumps on every screen change; cancels anything still animating
let task = null; // { beat, snap, done }
let labelsOn = true;
const seen = new Set(store.get(SEEN) || []);
const doneScenes = new Set(store.get(DONE) || []);
const votes = store.get(VOTES) || {}; // what the reader answered when there was no right answer
const sceneOf = (k) => scenes[beats[k].sc];
// Where the reader is in each chapter. Chapter 1 keeps the key it had when it was the only one.
const placeKey = (ch) => (ch === CHAPTERS[0] ? PLACE : `${PLACE}:${ch.id}`);
const placeIn = (ch) => {
  const at = store.get(placeKey(ch));
  return Number.isInteger(at) && at > 0 && at < ch.beats.length ? at : 0;
};
function openChapter(ch) {
  if (ch === chapter) return;
  ({ beats, scenes } = chapter = ch);
  i = -1;
  $('#strip').innerHTML = scenes.map((s) => `<i title="${s.title}"></i>`).join('');
}

// ---------- sound ----------
const score = new Score();
score.enabled = store.get(SOUND) !== false;
const sfx = (name, v = 1, key) => score.ctx && score.enabled && score.sfx(name, v, key);

// ---------- text ----------
// Course text is written in this repo, so it may contain HTML. [[id|words]] links a blackboard page.
const rich = (s) =>
  String(s)
    .replace(/\[\[([a-z0-9-]+)(?:\|(.+?))?\]\]/g, (_, id, label) => `<button class="term" data-lesson="${id}">${label || id.replace(/-/g, ' ')}</button>`)
    .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

// ---------- the stage: the first board, and the world of other sets ----------
let queued = false;
const heard = { flips: 0, turns: 0 };
function changed() {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => {
    queued = false;
    const f = rig.stats.flips + world.stats.flips, t = rig.stats.turns + world.stats.turns;
    if (f > heard.flips) sfx('click', 0.7);
    if (t > heard.turns) sfx('detent', 0.5);
    heard.flips = f;
    heard.turns = t;
    paintPanels();
    checkTask();
  });
}
const rig = createRig($('#stage-rig'), { onChange: changed });
const world = createWorld($('#stage-world'), { onChange: changed, sfx });
const coder = makeCoder({
  rig, world, ctx: () => ctx, sfx, rich,
  onSolved() {
    ctx.solved = i;
    checkTask();
  },
});
const PANELS = {
  ...makePanels({ rig, world, ctx: () => ctx, sfx, coder: { make: (el) => coder.make(el, beats[i]), paint: () => coder.paint() } }),
  ...makePanels2({ world, ctx: () => ctx }),
  ...makePanels3({ world, ctx: () => ctx }),
  ...makePanels4({ world, ctx: () => ctx }),
  ...makePanels5({ world, ctx: () => ctx }),
  ...makePanels6({ world, ctx: () => ctx, changed }),
  ...makePanels7({ world, ctx: () => ctx, changed }),
  ...makePanels8({ world, ctx: () => ctx, changed }),
  ...makePanels9({ world, ctx: () => ctx, changed }),
};
const ACTS = makeActs({ world, ctx: () => ctx, sfx, changed, paint: () => paintPanels(), beat: () => beats[i] });
const screens = makeScreens({
  sfx,
  // The reader pressed send on the ChatGPT screen. `gone` is true once the message has left.
  onSend(gone) {
    ctx.sent = true;
    checkTask();
    if (gone) go(i + 1, true);
  },
});

const flash = makeFlash({
  rig, world, sfx, score,
  stage: (name) => stage(name),
  // The ChatGPT screen is what the reader was looking at when the eyes closed.
  chat(on) {
    screens.chat(on ? 'done' : null);
    cover(on);
  },
});

let onStage = null, hideTimer = 0, covered = false;
// Bring one set forward. The one behind it stops drawing once the fade is over.
function stage(name) {
  if (name === onStage) return;
  onStage = name;
  const isRig = name === 'rig';
  $('#stage-rig').classList.toggle('on', isRig);
  $('#stage-world').classList.toggle('on', !!name && !isRig);
  if (isRig) rig.setRunning(true);
  else if (name) world.show(name);
  power();
}
// Only the set in front draws, and nothing draws while a photograph covers the stage.
function power() {
  clearTimeout(hideTimer);
  hideTimer = setTimeout(() => {
    if (covered || onStage !== 'rig') rig.setRunning(false);
    if (covered) world.pause(true);
    else if (onStage === 'rig' || !onStage) world.show(null);
  }, 900);
}
const covers = new Set(); // what lies over the stage: a photograph, a reading page, the open book
function cover(on, what = 'photo') {
  covers[on ? 'add' : 'delete'](what);
  on = covers.size > 0;
  if (on === covered) return;
  covered = on;
  if (!on) onStage === 'rig' ? rig.setRunning(true) : world.pause(false);
  power();
}
const book = (id) => (cover(true, 'book'), openBook(id, () => cover(false, 'book')));
function camera(b, still) {
  if (!b.cam) return;
  const [set, shot] = b.cam.split(':'), arrived = set !== onStage;
  stage(set);
  const cam = set === 'rig' ? rig : world;
  if (still) return cam.shot(shot, true);
  if (b.from) cam.shot(b.from, true);
  else if (set !== 'rig' && (b.cut || arrived)) return cam.cut(shot);
  else if (arrived) return cam.shot(shot, true);
  cam.shot(shot);
}

// Labels stay as the last beat left them, until the set changes.
function labelsFor(k) {
  for (let j = k; j >= sceneOf(k).at; j--) {
    if (beats[j].tags) return beats[j].tags;
    if (beats[j].cut) return null;
  }
  return null;
}

// ---------- blackboard ----------
const board = new Blackboard();
function openLesson(id) {
  if (!LESSONS[id]) return;
  seen.add(id);
  store.set(SEEN, [...seen]);
  sfx('shutter');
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
let shownPanels = '';
function setPanels(list = []) {
  const host = $('#panels'), key = list.join() && list.join() + (list.some((p) => PANELS[p].make) ? i : '');
  if (key !== shownPanels) {
    host.innerHTML = '';
    for (const p of list) {
      const el = document.createElement('div');
      el.className = 'panel';
      el.dataset.p = p;
      host.appendChild(el);
      PANELS[p].make?.(el);
    }
    shownPanels = key;
    document.body.classList.toggle('has-panels', list.length > 0);
    document.body.classList.toggle('has-code', list.includes('code'));
  }
  paintPanels();
}
function paintPanels() {
  for (const el of document.querySelectorAll('#panels .panel')) PANELS[el.dataset.p].paint(el);
}

// ---------- tasks ----------
function checkTask() {
  if (!task || task.done) return;
  if (task.beat.task.done(rig, task.snap, ctx, world)) {
    task.done = true;
    sfx('pencil-tick');
    paintFoot();
    // Some tasks carry the film on by themselves once they are done.
    if (task.beat.task.then) {
      const my = token;
      setTimeout(() => my === token && go(i + 1, true), task.beat.task.then);
    }
  }
}
function paintFoot() {
  const hint = $('#dialogue .d-hint'), next = $('#dialogue .nav-next');
  const blocked = task && !task.done, sc = sceneOf(i);
  next.disabled = !!blocked;
  hint.classList.toggle('task', !!blocked);
  if (blocked) {
    // Stuck? Where the film can do the task for you, it shows you how it's done.
    const t = task.beat.task;
    hint.innerHTML = `${t.hint}<button class="skip">${t.solve ? 'show me' : 'skip'}</button>`;
    hint.querySelector('.skip').onclick = () => {
      t.solve?.(rig, ctx, world);
      task.done = true;
      paintFoot();
    };
  } else if (beats[i].kind === 'read') {
    hint.innerHTML = '<button class="skip">skip to the film</button>';
    hint.querySelector('.skip').onclick = () => {
      let k = i;
      while (beats[k]?.kind === 'read') k++;
      go(k, true);
    };
  } else hint.textContent = task ? 'Done' : screens.reelAt ? screens.reelAt.join(' / ') : `${i - sc.at + 1} / ${sc.n}`;
  $('#dialogue .nav-back').disabled = i <= 0;
  next.innerHTML = `${beats[i].next || (i >= beats.length - 1 ? 'Finish' : 'Next')} <span class="arrow">→</span>`;
}

// ---------- moving through the film ----------
let leaveRead = null;
function hideAll() {
  leaveRead?.();
  leaveRead = null;
  cover(false, 'page');
  $('#read').classList.add('hidden');
  for (const id of ['#story-card', '#title-card', '#choices', '#end']) $(id).classList.add('hidden');
  const acts = $('#dialogue .d-acts');
  acts.innerHTML = '';
  acts.classList.add('hidden');
}
function clearStage() {
  ctx = {};
  rig.hold(null);
  rig.setMode('small');
  rig.zero();
  rig.allDown();
  rig.setMode('big');
  rig.zero();
  rig.allDown();
}
const applyBeat = (b) => b.set?.(rig, ctx, world);

function go(k, fwd = false) {
  if (k < 0) return;
  if (k >= beats.length) {
    doneScenes.add(sceneOf(i).id);
    store.set(DONE, [...doneScenes]);
    const after = CHAPTERS[CHAPTERS.indexOf(chapter) + 1];
    if (!after) return openMenu();
    openChapter(after);
    return go(0);
  }
  token++;
  const b = beats[k], step = fwd && k === i + 1;
  if (step && b.sc !== beats[i].sc) {
    doneScenes.add(sceneOf(i).id);
    store.set(DONE, [...doneScenes]);
  }
  if (step) applyBeat(b);
  else {
    clearStage();
    let cam = null;
    // A title card sits on the last frame of the scene before it, so replay that one too.
    const from = b.kind === 'title' && b.sc && k === sceneOf(k).at ? scenes[b.sc - 1].at : sceneOf(k).at;
    for (let j = from; j <= k; j++) {
      applyBeat(beats[j]);
      if (beats[j].cam) cam = beats[j];
    }
    rig.snapSettle();
    if (cam && cam !== b) {
      camera(cam, true);
    } else if (!cam) stage(null);
    if (onStage && onStage !== 'rig') world.snap();
  }
  i = k;
  store.set(placeKey(chapter), i);
  store.set(CHAPTER, chapter.id);
  show(b, step);
}

function show(b, fwd) {
  flash.stop();
  hideAll();
  coder.leave();
  task = null;
  const d = $('#dialogue'), sc = sceneOf(i);
  $('#act-label').textContent = `Scene ${b.sc + 1}/${scenes.length} · ${sc.title}`;
  $('#prev-chapter').disabled = i === 0;
  $('#next-chapter').disabled = b.sc >= scenes.length - 1;
  document.querySelectorAll('#strip i').forEach((el, k) => {
    el.classList.toggle('done', k < b.sc);
    el.style.setProperty('--p', k === b.sc ? (i - sc.at + 1) / sc.n : k < b.sc ? 1 : 0);
  });
  score.cue(b.cue || sc.cue, 3);
  document.body.classList.toggle('night', !!b.night);
  document.body.classList.remove('quiet');
  rig.emphasize(b.emph || []);
  world.emphasize(b.emph || [], b.kind === 'title' ? [] : labelsFor(i));
  cover(screens.set(b, beats[i - 1], fwd) && b.kind !== 'title');
  camera(b, false);
  screens.preload(beats.slice(i + 1, i + 5).flatMap((x) => [].concat(x.img || x.pic?.img || [])));
  snapshot(b.pic);
  document.body.classList.toggle('nav-photo', b.kind === 'end' || document.body.classList.contains('on-photo'));

  const nav = (only) => {
    d.classList.remove('hidden');
    d.classList.toggle('nav-only', only);
  };
  if (b.kind === 'title') {
    const el = $('#title-card');
    for (const [q, t] of [['.kicker', b.kicker], ['.l1', b.l1], ['.l2', b.l2]]) {
      const x = el.querySelector(q);
      x.textContent = t || '';
      x.style.animation = 'none';
      void x.offsetWidth;
      x.style.animation = '';
    }
    el.classList.toggle('dark', !!b.night || document.body.classList.contains('on-photo'));
    el.classList.remove('hidden');
    setPanels([]);
    nav(true);
    if (fwd) sfx('title', 0.8);
  } else if (b.kind === 'photo' || b.kind === 'reel') {
    setPanels([]);
    nav(true);
  } else if (b.kind === 'flash') {
    d.classList.add('hidden');
    setPanels([]);
    const my = token;
    flash.play(b.reel, () => my === token && go(i + 1, true));
  } else if (b.kind === 'end') {
    setPanels([]);
    nav(true);
    ending(b);
  } else if (b.kind === 'page') {
    page(b);
    setPanels([]);
    nav(true);
    if (fwd) sfx('page', 0.8);
  } else if (b.kind === 'read') {
    const el = $('#read');
    el.classList.remove('hidden');
    leaveRead = mount(el, b.sec, true);
    cover(true, 'page');
    el.scrollTop = 0;
    setPanels([]);
    nav(true);
    if (fwd) sfx('page', 0.8);
  } else if (b.kind === 'say') {
    nav(false);
    d.querySelector('.line').innerHTML = rich(typeof b.text === 'function' ? b.text(rig, ctx, world) : b.text);
    setPanels(b.code ? ['code'] : b.panels);
    if (b.buttons) buttons(b);
    // A coding step is done when Python ran it and it came out right.
    const job = b.task || (b.code && !b.code.free ? { hint: 'Fill the gap and run it', done: () => ctx.solved === i } : null);
    if (job) {
      task = { beat: { ...b, task: job }, snap: job.init?.(rig, ctx, world), done: false };
      checkTask();
    }
  } else {
    d.classList.add('hidden');
    setPanels(b.panels);
    (b.kind === 'ways' ? ways : b.kind === 'vote' ? vote : ask)(b);
  }
  paintFoot();
}

// ---------- a small photograph beside the 3D picture ----------
function snapshot(o) {
  const el = $('#pic'), p = o && photo(o.img);
  el.classList.toggle('hidden', !p);
  if (!p) return (el.innerHTML = '');
  el.className = o.when || '';
  el.innerHTML = `<div class="frame"><img src="${p.src}" alt="${esc(p.what || '')}"></div>${o.cap ? `<figcaption>${o.cap}</figcaption>` : ''}`;
  el.style.animation = 'none';
  void el.offsetWidth;
  el.style.animation = '';
}

// ---------- a full page ----------
function page(b) {
  const card = $('#story-card'), body = card.querySelector('.body');
  card.dataset.kind = b.kind;
  card.querySelector('.place').textContent = b.place || '';
  const paras = b.body || [];
  body.innerHTML = paras.map((p, k) => `<p style="animation-delay:${k * 0.35}s">${rich(p)}</p>`).join('');
  card.classList.remove('hidden');
  card.scrollTop = 0;
}

// ---------- the last screen of a chapter ----------
// Black. One line, then the next, and then a door that is still shut.
async function ending(b) {
  const el = $('#end'), my = token, wait = (ms) => new Promise((r) => setTimeout(() => r(my === token), ms));
  el.innerHTML = '';
  el.classList.remove('hidden', 'over');
  if (!(await wait(1500))) return;
  for (const [k, line] of b.lines.entries()) {
    const last = k === b.lines.length - 1;
    el.innerHTML = `<div class="en-line${last ? ' last' : ''}">${line}</div>`;
    sfx(last ? 'impact' : 'heartbeat', last ? 0.8 : 0.7);
    if (!(await wait(last ? 2600 : 2700))) return;
  }
  el.insertAdjacentHTML('beforeend', `<div class="en-then"><span class="pixel">${b.then}</span><small>${b.sub}</small></div>`);
  el.classList.add('over');
  sfx('title', 1);
}

// ---------- buttons that do something on the stage ----------
function buttons(b) {
  const acts = $('#dialogue .d-acts');
  acts.classList.remove('hidden');
  for (const spec of b.buttons) {
    const btn = document.createElement('button');
    btn.className = 'btn-secondary';
    btn.textContent = spec.label;
    btn.onclick = async () => {
      if (spec.run) spec.run(rig, ctx, world);
      else {
        const my = token, wait = (ms) => new Promise((r) => setTimeout(() => r(my === token), ms));
        const all = acts.querySelectorAll('button');
        all.forEach((x) => (x.disabled = true));
        if (spec.live) await trainGateLive(rig, ctx, spec.live, wait);
        else await ACTS[spec.act](wait);
        if (my !== token) return;
        all.forEach((x) => (x.disabled = false));
      }
      paintPanels();
      checkTask();
    };
    acts.appendChild(btn);
  }
}

// ---------- questions ----------
function choices(b, tag, onPick) {
  const el = $('#choices');
  el.innerHTML = `<div class="eyebrow tag">${tag}</div><div class="q">${rich(b.q)}</div><div class="opts"></div>`;
  el.classList.remove('hidden');
  const btns = b.opts.map((o, k) => {
    const x = document.createElement('button');
    x.className = 'opt';
    x.innerHTML = `<span class="k">${k + 1}</span><span>${rich(o.t || o)}</span>`;
    x.onclick = () => pick(k);
    el.querySelector('.opts').appendChild(x);
    return x;
  });
  const say = (html, open) => {
    el.querySelector('.explain')?.remove();
    const e = document.createElement('div');
    e.className = 'explain';
    e.innerHTML = `<div>${html}</div>`;
    if (open) {
      const nb = document.createElement('button');
      nb.className = 'btn-primary';
      nb.innerHTML = 'Next <span class="arrow">→</span>';
      nb.onclick = () => go(i + 1, true);
      e.appendChild(nb);
    }
    el.appendChild(e);
  };
  const pick = (k) => b.opts[k] !== undefined && onPick(k, btns, say);
  el.pick = pick;
  el.open = false;
  return el;
}
// One guess, then the answer.
function ask(b) {
  const el = choices(b, b.tag || 'Predict', (k, btns, say) => {
    if (el.open) return;
    el.open = true;
    btns.forEach((x, j) => {
      x.classList.toggle('picked', j === k);
      x.classList.toggle('right', j === b.right);
      x.classList.toggle('dim', j !== b.right && j !== k);
    });
    const ok = k === b.right;
    sfx(ok ? 'reveal' : 'click', 0.7);
    say(`<b>${ok ? 'Right.' : b.replies?.[k] || 'Not quite.'}</b> ${rich(b.explain)}`, true);
  });
}
// Several fixes. Try any of them; the one that works opens the way on.
function ways(b) {
  const el = choices(b, 'What would you try?', (k, btns, say) => {
    btns.forEach((x, j) => x.classList.toggle('picked', j === k));
    btns[k].classList.add(b.opts[k].good ? 'right' : 'tried');
    if (b.opts[k].good) el.open = true;
    sfx(b.opts[k].good ? 'reveal' : 'thud', 0.6);
    say(rich(b.opts[k].r), el.open);
  });
}

// No right answer. The film remembers what you said and brings it back later.
function vote(b) {
  const before = votes[b.recall];
  const el = choices(b, b.tag || 'No wrong answer', (k, btns, say) => {
    el.open = true;
    btns.forEach((x, j) => (x.classList.toggle('picked', j === k), x.classList.toggle('dim', j !== k)));
    votes[b.id] = k;
    store.set(VOTES, votes);
    sfx('reveal', 0.6);
    say(rich(typeof b.reply === 'function' ? b.reply(k, before) : b.reply[k]), true);
  });
  if (b.recall && before !== undefined) el.querySelector('.q').insertAdjacentHTML('beforeend', `<small>At the start you said: “${b.opts[before]}”</small>`);
}

const asking = (b) => b.kind === 'ask' || b.kind === 'ways' || b.kind === 'vote';
function next() {
  if (beats[i].kind === 'read') markRead(beats[i].sec.id);
  if (beats[i].kind === 'flash') return go(i + 1, true);
  if (asking(beats[i]) && !$('#choices').open) return;
  if (task && !task.done) return;
  if (screens.reelStep(1)) return paintFoot();
  go(i + 1, true);
}
function back() {
  if (screens.reelStep(-1)) return paintFoot();
  go(beats[i - 1]?.kind === 'flash' ? i - 2 : i - 1);
}

// ---------- menu ----------
function openMenu() {
  const el = $('#menu'), finished = i >= beats.length - 1;
  const list = scenes
    .map((s, k) => `<button data-scene="${k}" class="${i >= 0 && beats[i].sc === k ? 'current' : ''}"><span class="n">${k + 1}</span><span class="t">${s.title}<small>${s.line}</small></span>${s.codes ? '<span class="py">Python</span>' : ''}<span class="st">${doneScenes.has(s.id) ? '✓' : ''}</span></button>`)
    .join('');
  const words = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen'];
  const pages = Object.entries(LESSONS).filter(([, L]) => (L.chapter || '1') === chapter.numeral);
  const last = chapter === CHAPTERS.at(-1);
  el.innerHTML = `<div class="box">
    <div class="modal-head">
      <div><div class="eyebrow">Chapter ${chapter.numeral} · ${chapter.title} · about ${chapter.minutes} min</div><h2>${finished ? `That was chapter ${chapter.numeral}` : `${words[scenes.length] || scenes.length} scenes`}</h2>
</div>
      <button class="btn-icon" data-close title="Close (Esc)">✕</button>
    </div>
    <div class="chapters">${CHAPTERS.map((c, k) => `<button data-chapter="${k}" class="${c === chapter ? 'current' : ''}"><small>Chapter ${c.numeral}</small>${c.title}</button>`).join('')}</div>
    <div class="scene-list">${list}</div>
    <button class="btn-secondary" data-book="${PARTS.find((p) => p.ch === chapter.numeral)?.sections[0].id || ''}">Read this chapter as a book</button>
    <div class="eyebrow section-title">Blackboard pages · ${pages.filter(([id]) => seen.has(id)).length} of ${pages.length} opened</div>
    <div class="glossary">${pages
      .map(([id, L]) => `<button data-lesson="${id}">${L.title}<small>${seen.has(id) ? 'read' : ''}</small></button>`)
      .join('')}</div>
    <details class="credits"><summary>Credits</summary>
      <p>The lesson follows <i>The Welch Labs Illustrated Guide to AI</i>, in our own words and drawings. The posts are real, copied from X on 23 December 2026. The ChatGPT screens are our own drawings; ChatGPT and its logo belong to OpenAI. The Python is MicroPython (MIT licence). Written with Claude, which Anthropic makes.</p>
      <p>The hiker in the snow starts from MakeHuman's body (CC0). The comet, its path and the race are worked out on this page.</p>
      <p>Europe at night: NASA, Black Marble 2016. The Moon: NASA's Scientific Visualization Studio, from the Lunar Reconnaissance Orbiter. Coasts: Natural Earth. Towns: GeoNames (CC BY 4.0). The map of Baarle: © OpenStreetMap contributors (ODbL); its house heights, roofs and trees are made up.</p>
      <p>The big network is AlexNet, one-card version, with the knobs that come with torchvision (BSD licence). The small one that reads your drawing was trained by us on Optical Recognition of Handwritten Digits, E. Alpaydin and C. Kaynak, UCI (CC BY 4.0).</p>
      ${DEV ? '<p>Chapter 6 is a preview. Its seven story machines were not trained yet: their scores, the guess in the envelope and what they write are test numbers, not results.</p>' : ''}
      <p>Photographs from Wikimedia Commons, cropped: ${photoCredits().map((p) => `${esc(p.what)} (${esc(p.author)}, ${esc(p.licence)})`).join('; ')}.</p>
      <details class="credits"><summary>The ${Object.keys(SMALL).length} small photos of chapter 5</summary><p>${Object.values(SMALL).map((p) => `${esc(p.title.replace(/^File:|\.\w+$/g, ''))} (${esc(p.author.replace(/\s*\(\s*www\.[^)]*\)/, ''))}, ${esc(p.licence)})`).join('; ')}.</p></details>
    </details>
  </div>`;
  el.classList.remove('hidden');
  el.scrollTop = 0;
  el.onclick = (e) => {
    const s = e.target.closest('[data-scene]'), c = e.target.closest('[data-chapter]');
    if (c) {
      const ch = CHAPTERS[+c.dataset.chapter];
      el.classList.add('hidden');
      if (ch !== chapter) openChapter(ch), begin(placeIn(ch));
      return;
    }
    if (s) begin(scenes[+s.dataset.scene].at);
    if (s || e.target === el || e.target.closest('[data-close]')) el.classList.add('hidden');
  };
}

// ---------- start ----------
let started = false;
function begin(k) {
  if (!started) {
    started = true;
    $('#home').classList.add('gone');
    $('#topbar').classList.remove('hidden');
    setTimeout(() => $('#home')?.remove(), 800);
  }
  // Browsers only allow sound after a click, and every way in here is one.
  try {
    score.start();
  } catch {}
  go(k, false);
}
function paintSound() {
  $('#sound-btn .lbl').textContent = score.enabled ? 'Sound on' : 'Sound off';
  $('#sound-btn .ico').textContent = score.enabled ? '♪' : '♩';
  $('#sound-btn').setAttribute('aria-pressed', score.enabled);
}

function boot() {
  // On a phone the panels sit on top of the dialogue card, however tall it is.
  const cards = ['#dialogue', '#choices'].map($);
  const measure = () => document.body.style.setProperty('--card-h', Math.max(...cards.map((c) => c.offsetHeight)) + 'px');
  cards.forEach((c) => new ResizeObserver(measure).observe(c));
  $('#hero-book').appendChild(bookCover({ title: 'LLM from scratch', tag: 'Krux', color: '#334155', num: '01', large: true }));
  $('#home-meta').textContent = `${CHAPTERS.length} chapters · you build it in Python`;
  // One card for each chapter. The one you were last in comes with the dark button.
  const lastIn = CHAPTERS.find((c) => c.id === store.get(CHAPTER)) || CHAPTERS[0], fresh = !CHAPTERS.some(placeIn);
  $('#home-chapters').innerHTML = CHAPTERS.map((c, k) => {
    const at = placeIn(c), main = c === lastIn || fresh;
    return `<section class="card progress-card">
      <div class="pc-left">
        <div class="eyebrow">Chapter ${c.numeral} · about ${c.minutes} min${at ? ` · scene ${c.beats[at].sc + 1} of ${c.scenes.length}` : ''}</div>
        <div class="pc-title">${at ? c.scenes[c.beats[at].sc].title : c.title}<small>${c.hook}</small></div>
        <div class="pc-bar"><div style="width:${Math.round((at / c.beats.length) * 100)}%"></div></div>
      </div>
      <div class="pc-btns">${PARTS.some((p) => p.ch === c.numeral) ? `<button data-read="${c.numeral}" class="btn-secondary">Read</button>` : ''}<button data-open="${k}" class="${main ? 'btn-primary' : 'btn-secondary'}">${at ? 'Continue' : 'Begin'} <span class="arrow">→</span></button></div>
    </section>`;
  }).join('');
  $('#home-chapters').onclick = (e) => {
    const r = e.target.closest('[data-read]');
    if (r) return book(PARTS.find((p) => p.ch === r.dataset.read).sections[0].id);
    const b = e.target.closest('[data-open]');
    if (!b) return;
    const c = CHAPTERS[+b.dataset.open];
    openChapter(c);
    begin(placeIn(c));
  };

  // The parts of the book that have no film of their own.
  const extra = PARTS.filter((p) => !CHAPTERS.some((c) => c.numeral === p.ch));
  $('#home-chapters').insertAdjacentHTML('beforebegin', `<div class="home-book"><button class="btn-secondary" data-book>Open the whole book</button> ${extra.map((p) => `<button class="btn-ghost" data-book="${p.sections[0].id}">${p.title}</button>`).join('')}</div>`);
  document.addEventListener('click', (e) => {
    const x = e.target.closest?.('[data-book]'), ref = e.target.closest?.('#read [data-sec]');
    if (x) $('#menu').classList.add('hidden'), book(x.dataset.book || undefined);
    else if (ref) book(ref.dataset.sec);
  });
  $('#menu-btn').onclick = openMenu;
  $('#prev-chapter').onclick = () => {
    const sc = sceneOf(i), k = beats[i].sc;
    go(i > sc.at || !k ? sc.at : scenes[k - 1].at);
  };
  $('#next-chapter').onclick = () => go(scenes[beats[i].sc + 1].at);
  $('#restart-btn').onclick = () => go(sceneOf(i).at);
  $('#labels-btn').onclick = () => {
    labelsOn = !labelsOn;
    rig.labels(labelsOn);
    world.labels(labelsOn);
    $('#labels-btn .lbl').textContent = labelsOn ? 'Labels on' : 'Labels off';
  };
  $('#sound-btn').onclick = () => {
    score.setEnabled(!score.enabled);
    store.set(SOUND, score.enabled);
    paintSound();
  };
  paintSound();
  $('#dialogue .nav-next').onclick = next;
  $('#dialogue .nav-back').onclick = back;
  $('#flash .fl-skip').onclick = next;

  window.addEventListener('keydown', (e) => {
    if (!started || e.target?.matches?.('input, textarea, select')) return;
    if (e.key === 'Escape') {
      if (board.isOpen) return board.close();
      $('#menu').classList.add('hidden');
      return;
    }
    if (board.isOpen || !$('#menu').classList.contains('hidden')) return;
    if (asking(beats[i]) && /^[1-9]$/.test(e.key)) return $('#choices').pick(parseInt(e.key, 10) - 1);
    if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowRight') {
      if (e.target?.matches?.('button') && e.key !== 'ArrowRight') return;
      e.preventDefault();
      next();
    } else if (e.key === 'ArrowLeft' || e.key === 'Backspace') {
      e.preventDefault();
      back();
    } else if (e.key === 'm' || e.key === 'M') openMenu();
  });

  // Development shortcuts: ?ch=2, with ?beat=N or ?scene=N, opens that screen directly.
  const q = new URLSearchParams(location.search);
  openChapter(CHAPTERS[(parseInt(q.get('ch'), 10) || 1) - 1] || CHAPTERS[0]);
  if (q.has('beat')) begin(Math.max(0, Math.min(beats.length - 1, parseInt(q.get('beat'), 10) || 0)));
  else if (q.has('scene')) begin(scenes[Math.max(1, Math.min(scenes.length, parseInt(q.get('scene'), 10) || 1)) - 1].at);
  const page = location.hash.match(/^#read=([a-z0-9-]+)/);
  if (page) book(page[1]);
  window.course = { go, next, back, rig, world, flash, CHAPTERS, openChapter, book: { ALL, openBook: book }, get beats() { return beats; }, get scenes() { return scenes; }, get i() { return i; }, get ctx() { return ctx; }, get task() { return task; } };
}

boot();
