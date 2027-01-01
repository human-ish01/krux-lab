// The director runs the chapters. A chapter is an async function that gets `ctx`: words, choices,
// camera, sound, labs. Leaving a chapter aborts every wait inside it, then the world is put back.
import * as THREE from 'three';
import * as UI from '../../film/src/ui/ui.js';
import { bookCover, CHAPTER_COLORS } from '../../film/src/ui/book.js';
import { FACTS } from './content/facts.js';
import { PAGES } from './pages/index.js';
import { store, named } from './store.js';

const $ = (s) => document.querySelector(s);

export class Director {
  constructor(parts) { // { duck, stage, score, paper, chapters }
    Object.assign(this, parts);
    this.frames = new Set();
    this.current = -1;
    this.progress = store.get('progress', { at: 0, done: [] });
  }
  save() { store.set('progress', this.progress); }
  frame(dt) { for (const f of [...this.frames]) f(dt); }
  label(i) { return `Ch ${i + 1} · ${this.chapters[i].title}`; }

  async play(i) {
    this.abort?.abort();
    const token = (this.token = (this.token || 0) + 1);
    await new Promise((r) => setTimeout(r, 30)); // let the old chapter unwind
    if (token !== this.token) return;
    const ch = this.chapters[i], abort = (this.abort = new AbortController());
    this.current = i;
    this.progress.at = i;
    this.save();
    this.paper.close(true);
    this.resetWorld();
    UI.clearHistory();
    UI.clearToasts();
    UI.notebook.clearTag(ch.id);
    $('#act-label').textContent = this.label(i);
    $('#prev-chapter').disabled = i === 0;
    $('#next-chapter').disabled = i === this.chapters.length - 1;
    const ctx = this.context(abort.signal, ch);
    this.ctx = ctx;
    try {
      await ch.run(ctx);
      if (abort.signal.aborted) return;
      this.progress.done = [...new Set([...this.progress.done, ch.id])];
      this.save();
      ctx.cleanup();
      if (i + 1 < this.chapters.length) this.play(i + 1);
    } catch (e) {
      ctx.cleanup();
      if (e?.name === 'AbortedError') return;
      console.error(e);
      UI.toast({ kind: 'error', title: 'Something broke in this chapter', body: `${e?.message || e}. Restart the chapter to carry on.`, ms: 0 });
    }
  }
  resetWorld() {
    const { duck, stage } = this;
    this.frames.clear();
    duck.reset();
    duck.onPickUp = null;
    stage.floor.visible = stage.pool.visible = true;
    stage.follow(() => { const p = duck.sim.pos; return [p[0], p[1], 0.21]; });
    stage.drift = 0;
    stage.camera.fov = 35;
    stage.camera.updateProjectionMatrix();
    stage.controls.enabled = true;
    stage.frameAt(0, -40);
    $('#panels').innerHTML = $('#lab').innerHTML = $('#tags').innerHTML = '';
    UI.hideSubs(); UI.hideChoices(); UI.hideActions();
    stage.mood('studio', 0.6);
    stage.fadeTo(0, 0.6);
  }

  context(signal, ch) {
    const d = this, { duck, stage, score } = this, undo = new Set(), own = new Set();
    const check = () => { if (signal.aborted) throw new UI.AbortedError(); };
    const sfx = (n, k) => score.sfx(n, k);
    const ctx = {
      signal, duck, stage, score, ch, THREE, UI, sim: duck.sim, view: duck.view, mj: d.mj, xml: d.xml,
      get progress() { return d.progress; },

      // --- words. One voice: someone who has done this before, talking to you.
      say: (text, opts = {}) => UI.say('narrator', named(text), { ...opts, signal }),
      task: (text, hint = 'Your turn') => UI.say('narrator', named(text), { wait: false, hint, signal }),
      story: (place, lines, src) => UI.storyCard({ place, lines: lines.map(named), src }, signal),
      title: (kicker, title, sub, hold) => UI.titleCard({ kicker, title, sub, hold }, signal),
      hush: UI.hideDialogue,
      note(text) { UI.notebook.add(named(text), ch.id); sfx('tick', 0.6); },
      fact(id, ms = 13000) { const f = FACTS[id]; UI.toast({ kind: 'fact', title: f.title, body: f.body, src: f.src, ms }); },
      idea(name, body, page = null) { sfx('reveal'); UI.toast({ kind: 'concept', title: name, body: named(body), lesson: page, ms: 14000 }); },
      toast: (o) => UI.toast({ ...o, body: o.body && named(o.body) }),
      async page(id) { check(); UI.hideDialogue(); await d.paper.open(id); check(); },

      // --- choices
      async ask(question, options, { answer = null, why = '' } = {}) { // answered at once
        const i = await UI.choose(named(question), options.map(named), { signal, tag: 'What do you think?' });
        sfx('click');
        await UI.revealChoice(answer, named(why), signal);
        return i;
      },
      async guess(question, options) { // answered by what happens next
        const i = await UI.choose(named(question), options.map(named), { signal, tag: 'Guess first' });
        await UI.sleep(450, signal);
        UI.hideChoices();
        return i;
      },
      choose: (q, options, tag = 'Choose') => UI.choose(named(q), options.map(named), { signal, tag }).then((i) => (UI.hideChoices(), i)),
      button: (label, prompt = '') => UI.actions([label], { label: named(prompt), signal }),
      buttons: (list, prompt = '') => UI.actions(list, { label: named(prompt), signal }),

      // --- time
      wait: (s) => UI.sleep(s * 1000, signal),
      until(pred, timeout = 0) {
        return new Promise((resolve, reject) => {
          const t0 = performance.now();
          const end = (fn, v) => { own.delete(f); d.frames.delete(f); fn(v); };
          const f = () => {
            if (signal.aborted) return end(reject, new UI.AbortedError());
            if (pred()) return end(resolve, true);
            if (timeout && performance.now() - t0 > timeout * 1000) end(resolve, false);
          };
          own.add(f); d.frames.add(f);
          signal.addEventListener('abort', () => end(reject, new UI.AbortedError()), { once: true });
        });
      },
      every(fn) { own.add(fn); d.frames.add(fn); return () => { own.delete(fn); d.frames.delete(fn); }; },
      on(target, type, fn, opts) { target.addEventListener(type, fn, opts); const off = () => target.removeEventListener(type, fn, opts); undo.add(off); return () => { off(); undo.delete(off); }; },
      later(fn) { undo.add(fn); return () => { undo.delete(fn); fn(); }; }, // runs when the chapter ends, or when called
      // a promise the chapter can wait on that ends early if the reader leaves
      deferred() { let ok; const p = new Promise((res, rej) => { ok = res; signal.addEventListener('abort', () => rej(new UI.AbortedError()), { once: true }); }); p.catch(() => {}); return { done: ok, promise: p }; },
      check,

      // --- picture and sound
      shot: (s) => (check(), stage.shot(s)),
      follow: (fn) => stage.follow(fn),
      mood: (n, t) => stage.mood(n, t),
      fade: (v, t) => stage.fadeTo(v, t),
      music: (n, t) => score.cue(n, t),
      sfx,
      group() { // things that belong to this chapter's set only
        const g = new THREE.Group();
        stage.world.add(g);
        undo.add(() => { g.removeFromParent(); });
        return g;
      },
      tag(at, text, cls = '') { // a small label that sticks to a spot (duck metres)
        const el = document.createElement('div');
        el.className = `twin-label ${cls}`;
        el.textContent = named(text);
        $('#tags').append(el);
        const off = ctx.every(() => {
          const [x, y, ok] = stage.pixel(typeof at === 'function' ? at() : at);
          el.style.display = ok ? '' : 'none';
          el.style.left = `${x}px`; el.style.top = `${y}px`;
        });
        return { el, remove() { off(); el.remove(); } };
      },
      callouts() { // labels in two columns beside the picture, each with a line to its spot; they never cover each other
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), list = [];
        svg.setAttribute('class', 'leads');
        $('#tags').append(svg);
        const off = ctx.every(() => {
          const top = 76, foot = innerHeight - 230, mid = innerWidth / 2, reach = Math.min(440, mid - 12);
          for (const side of [-1, 1]) {
            const col = list.filter((c) => c.side === side).map((c) => ({ c, p: stage.pixel(c.at()) })).sort((a, b) => a.p[1] - b.p[1]);
            let y = top;
            col.forEach(({ c, p }, i) => { c.y = y = Math.min(Math.max(y, p[1] - 14), foot - (col.length - 1 - i) * 46); y += 46; });
            for (const { c, p } of col) {
              c.now = c.now === undefined ? c.y : c.now + (c.y - c.now) * 0.15;
              c.el.style.top = `${c.now}px`;
              c.el.style[side < 0 ? 'right' : 'left'] = `${mid + reach - c.el.offsetWidth}px`;
              const x = mid + side * (reach - c.el.offsetWidth);
              c.line.setAttribute('d', `M${x} ${c.now + 15}L${p[0]} ${p[1]}`);
              c.dot.setAttribute('cx', p[0]); c.dot.setAttribute('cy', p[1]);
            }
          }
        });
        const part = (n, o) => { const e = document.createElementNS(svg.namespaceURI, n); for (const k in o) e.setAttribute(k, o[k]); svg.append(e); return e; };
        return {
          add(at, text, side) {
            const el = document.createElement('div');
            el.className = 'twin-label big pinned';
            el.textContent = named(text);
            $('#tags').append(el);
            list.push({ at, side, el, line: part('path', {}), dot: part('circle', { r: 3.5 }) });
          },
          remove() { off(); svg.remove(); list.forEach((c) => c.el.remove()); },
        };
      },
      card(cls = '', html = '') { // a lab's own surface, in the free space above the dialogue
        const el = document.createElement('section');
        el.className = `labcard ${cls}`;
        el.innerHTML = named(html);
        $('#lab').append(el);
        undo.add(() => el.remove());
        return el;
      },
      panel(title, desc) {
        const p = new UI.Panel({ title, desc: desc && named(desc) }), off = ctx.every(() => p.update()), close = p.close.bind(p);
        p.close = () => { off(); close(); };
        undo.add(p.close);
        return p;
      },
      complete() { d.progress.done = [...new Set([...d.progress.done, ch.id])]; d.save(); }, // for a chapter that never ends by itself
      cleanup() {
        for (const f of own) d.frames.delete(f);
        own.clear();
        for (const f of [...undo]) f();
        undo.clear();
        UI.hideSubs(); UI.hideChoices(); UI.hideActions();
      },
    };
    return ctx;
  }

  // ------------------------------------------------------------------------------------ menus
  openMenu() {
    const el = $('#menu'), done = new Set(this.progress.done), min = this.chapters.reduce((s, a) => s + a.minutes, 0), seen = this.paper.seen;
    el.innerHTML = `<div class="box">
      <div class="modal-head"><div><div class="eyebrow">${this.chapters.length} chapters · about ${min} min · ${done.size} finished</div><h2>Chapters</h2>
        <p class="lead">Pick any chapter. Your place is saved in this browser.</p></div>
        <button class="btn-icon" data-close title="Close (Esc)">✕</button></div>
      <div class="shelf"></div>
      <div class="eyebrow section-title">The paper pages · ${seen.size} of ${Object.keys(PAGES).length} read</div>
      <div class="glossary">${Object.entries(PAGES).map(([id, L]) => `<button data-lesson="${id}">${L.title}<small>${seen.has(id) ? 'read' : ''}</small></button>`).join('')}</div></div>`;
    this.chapters.forEach((a, i) => {
      const item = document.createElement('button');
      item.className = 'shelf-item' + (i === this.current ? ' current' : '');
      const cover = bookCover({ title: a.title, tag: `Ch ${i + 1}`, color: CHAPTER_COLORS[i % CHAPTER_COLORS.length], num: String(i + 1), done: done.has(a.id) });
      cover.querySelector('.title').textContent = a.title; // wrap by width, not one word a line: these titles are longer
      item.append(cover);
      const m = document.createElement('div');
      m.innerHTML = `<div class="s-title">${a.title}</div><div class="eyebrow s-meta">~${a.minutes} min${i === this.current ? ' · you are here' : ''}</div><div class="s-log">${named(a.logline)}</div>`;
      item.append(m);
      item.onclick = () => { this.score.sfx('key'); el.classList.add('hidden'); this.begin ? this.begin(i) : this.play(i); };
      el.querySelector('.shelf').append(item);
    });
    el.classList.remove('hidden');
    el.onclick = (e) => {
      const l = e.target.closest('[data-lesson]');
      if (l) { el.classList.add('hidden'); this.paper.open(l.dataset.lesson); }
      else if (e.target === el || e.target.closest('[data-close]')) el.classList.add('hidden');
    };
  }
  openSettings() {
    const el = $('#settings'), s = UI.settings;
    el.innerHTML = `<div class="box narrow">
      <div class="modal-head"><div><div class="eyebrow">Saved in this browser</div><h2>Settings</h2></div><button class="btn-icon" data-close title="Close (Esc)">✕</button></div>
      <label class="setting"><span>Move on by itself<small>Each line moves on after a reading pause. You can still press Next.</small></span><input type="checkbox" data-k="autoplay" ${s.autoplay ? 'checked' : ''}></label>
      <label class="setting"><span>Typing sound<small>A soft click as each line types out.</small></span><input type="checkbox" data-k="typing" ${s.typing ? 'checked' : ''}></label>
      <label class="setting"><span>Read lines aloud<small>Uses your browser's built-in voices.</small></span><input type="checkbox" data-k="voice" ${s.voice ? 'checked' : ''}></label>
      <label class="setting"><span>Text speed<small>How fast lines type out.</small></span><input type="range" min="0.5" max="3" step="0.25" data-k="textSpeed" value="${s.textSpeed}"></label>
      <div class="setting"><span>Start over<small>Forget your place, the duck's name and everything it learned.</small></span><button class="btn-secondary" id="wipe">Start over</button></div>
      <p class="lead" style="margin-top:18px">Physics: MuJoCo 4.0.1, running in your browser. The robot is Duck13; its body shells and leg design come from Open Duck Mini v2 (Apache-2.0). Drawing: three.js and rough.js.</p></div>`;
    el.classList.remove('hidden');
    el.querySelectorAll('input').forEach((i) => (i.onchange = () => { s[i.dataset.k] = i.type === 'checkbox' ? i.checked : parseFloat(i.value); UI.saveSettings(); }));
    let sure = false;
    el.querySelector('#wipe').onclick = (e) => {
      if (!sure) { sure = true; e.target.textContent = 'Yes, forget it all'; return; }
      store.clear();
      location.reload();
    };
    el.onclick = (e) => { if (e.target === el || e.target.closest('[data-close]')) el.classList.add('hidden'); };
  }
}
