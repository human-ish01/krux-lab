// The director runs acts. Each act is an async function that receives `ctx`,
// a toolkit for staging scenes: story cards, subtitles, predictions, camera
// shots, panels, twins, measurements. Jumping chapters aborts the running act
// and every wait inside it, then resets the world.

import * as UI from '../ui/ui.js';
import { RobotView } from '../render/robot.js';
import { mjToThree } from '../render/stage.js';
import { FACTS } from '../content/facts.js';
import { LESSONS } from '../lessons/lessons.js';
import { bookCover, CHAPTER_COLORS } from '../ui/book.js';

const PROGRESS_KEY = 'herojump.progress';

export class Director {
  constructor({ sim, stage, robot, overlays, score, acts, tools, inspector, blackboard }) {
    Object.assign(this, { sim, stage, robot, overlays, score, acts, tools, inspector, blackboard });
    this.frameFns = new Set();
    this.twinViews = [];
    this.current = -1;
    this.abort = null;
    this.progress = loadProgress();
    this.labelLayer = document.querySelector('#twin-labels');
  }

  // --- per-frame -----------------------------------------------------------------
  frame(dt) {
    for (const v of this.twinViews) v.update();
    this.updateTwinLabels();
    for (const f of this.frameFns) f(dt);
  }

  // Numbered pills above each twin, so they can be told apart without colour.
  updateTwinLabels() {
    const cam = this.stage.camera;
    const w = this.stage.container.clientWidth;
    const h = this.stage.container.clientHeight;
    for (const v of this.twinViews) {
      if (!v.labelEl) continue;
      const p = this.sim.pelvis;
      const d = v.d;
      const pos = mjToThree([d.xpos[3 * p] + v.offset[0], d.xpos[3 * p + 1] + v.offset[1], d.xpos[3 * p + 2] + 0.62]);
      pos.project(cam);
      const visible = pos.z < 1 && Math.abs(pos.x) < 1.1 && Math.abs(pos.y) < 1.1;
      v.labelEl.style.display = visible ? '' : 'none';
      v.labelEl.style.left = `${((pos.x + 1) / 2) * w}px`;
      v.labelEl.style.top = `${((1 - pos.y) / 2) * h}px`;
    }
  }

  chapterLabel(i) {
    const a = this.acts[i];
    return `${a.numeral ? 'Ch ' + a.numeral + ' · ' : ''}${a.title}`;
  }
  prevChapter() {
    if (this.current > 0) this.play(this.current - 1);
  }
  nextChapter() {
    if (this.current < this.acts.length - 1) this.play(this.current + 1);
  }
  restartChapter() {
    if (this.current >= 0) this.play(this.current);
  }

  // --- playback -------------------------------------------------------------------
  async play(index) {
    if (this.abort) this.abort.abort();
    // Claim this play request, then wait a tick so the aborted act unwinds
    // before the world is reset. A newer request wins.
    const token = (this.playToken = (this.playToken || 0) + 1);
    await new Promise((r) => setTimeout(r, 30));
    if (token !== this.playToken) return;
    this.current = index;
    this.progress.act = index;
    saveProgress(this.progress);
    const act = this.acts[index];
    const abort = new AbortController();
    this.abort = abort;
    const ctx = this.makeContext(abort.signal, act);
    this.blackboard?.close();
    this.resetWorld();
    UI.clearHistory();
    UI.clearToasts();
    UI.notebook.clearTag(act.id);
    document.querySelector('#act-label').textContent = this.chapterLabel(index);
    document.querySelector('#prev-chapter').disabled = index === 0;
    document.querySelector('#next-chapter').disabled = index === this.acts.length - 1;
    try {
      await act.run(ctx);
      if (abort.signal.aborted) return;
      this.progress.done = [...new Set([...(this.progress.done || []), act.id])];
      saveProgress(this.progress);
      ctx.cleanup();
      if (index + 1 < this.acts.length) this.play(index + 1);
    } catch (e) {
      ctx.cleanup();
      if (e instanceof UI.AbortedError || e?.name === 'AbortedError') return;
      console.error(e);
      UI.toast({ kind: 'error', title: 'Something broke in this scene', body: String(e?.message || e), ms: 0 });
    }
  }

  resetWorld() {
    const { sim, stage, robot, overlays } = this;
    sim.restoreWorld();
    sim.controllers.clear();
    sim.stepListeners.clear();
    sim.gate = null;
    sim.clearGhosts();
    for (const v of this.twinViews) v.dispose();
    this.twinViews = [];
    this.labelLayer.innerHTML = '';
    sim.harness.on = false;
    sim.speed = 1;
    sim.paused = false;
    sim.reset('stand');
    robot.clearHighlights();
    robot.heat = false;
    robot.xray = false;
    robot.group.visible = true;
    Object.assign(overlays.flags, { com: false, support: false, contacts: false, trail: false, joint: null, push: true });
    overlays.clearTrail();
    stage.followFn = () => sim.com();
    stage.drift = 0;
    stage.camera.fov = 35;
    stage.camera.updateProjectionMatrix();
    this.frameFns.clear();
    document.querySelector('#panels').innerHTML = '';
    UI.hideSubs();
    UI.hideChoices();
    UI.hideActions();
    UI.cinema(false);
    this.inspector.close();
    this.tools.configure({});
    stage.mood('studio', 0.6);
    stage.fadeTo(0, 0.6);
  }

  makeContext(signal, act) {
    const d = this;
    const { sim, stage, robot, overlays, score } = this;
    const panels = [];
    const ownFrames = new Set();
    const check = () => {
      if (signal.aborted) throw new UI.AbortedError();
    };

    const ctx = {
      signal,
      sim,
      stage,
      robot,
      overlays,
      score,
      act,
      progress: this.progress,
      tools: this.tools,
      inspector: this.inspector,

      // --- words ---
      story: (spec) => UI.storyCard(spec, signal),
      title: (kicker, title, sub, hold) => UI.titleCard({ kicker, title, sub, hold }, signal),
      say: (who, text, opts = {}) => UI.say(who, text, { ...opts, signal }),
      narrate: (text, opts = {}) => UI.say('narrator', text, { ...opts, signal }),
      hideSubs: UI.hideSubs,

      // --- choices ---
      async predict(question, options, { answer = null, explain = '', id = null } = {}) {
        const pick = await UI.choose(question, options, { signal });
        score.sfx('click');
        if (id) {
          d.progress.predictions = d.progress.predictions || {};
          d.progress.predictions[id] = { pick, options };
          saveProgress(d.progress);
        }
        if (answer !== null || explain) {
          await UI.revealChoice(answer, explain, signal);
        } else {
          UI.hideChoices();
        }
        return pick;
      },
      // Prediction whose answer is revealed later, by the experiment itself.
      async guess(question, options, { id = null, tag = 'PREDICT FIRST' } = {}) {
        const pick = await UI.choose(question, options, { signal, tag });
        score.sfx('click');
        await UI.sleep(500, signal);
        UI.hideChoices();
        if (id) {
          d.progress.predictions = d.progress.predictions || {};
          d.progress.predictions[id] = { pick, options };
          saveProgress(d.progress);
        }
        return pick;
      },
      choose: (q, options, tag = 'CHOOSE') => UI.choose(q, options, { signal, tag }).then((i) => (UI.hideChoices(), i)),
      button: (label, { secondary = null, prompt = '' } = {}) =>
        UI.actions(secondary ? [label, { label: secondary, secondary: true }] : [label], { label: prompt, signal }),
      buttons: (list, prompt = '') => UI.actions(list, { label: prompt, signal }),

      // --- time ---
      wait: (sec) => UI.sleep(sec * 1000, signal),
      // wait for simulated seconds to pass (respects slow motion and pause)
      simFor(sec) {
        const end = sim.time + sec;
        return ctx.until(() => sim.time >= end || sim.blewUp);
      },
      until(pred, { timeout = null } = {}) {
        return new Promise((resolve, reject) => {
          check();
          const start = performance.now();
          const f = () => {
            if (signal.aborted) {
              ownFrames.delete(f);
              d.frameFns.delete(f);
              return reject(new UI.AbortedError());
            }
            let ok = false;
            try {
              ok = pred();
            } catch (e) {
              console.error(e);
            }
            if (ok) {
              ownFrames.delete(f);
              d.frameFns.delete(f);
              resolve(true);
            } else if (timeout && performance.now() - start > timeout * 1000) {
              ownFrames.delete(f);
              d.frameFns.delete(f);
              resolve(false);
            }
          };
          ownFrames.add(f);
          d.frameFns.add(f);
        });
      },
      onFrame(fn) {
        ownFrames.add(fn);
        d.frameFns.add(fn);
        return () => {
          ownFrames.delete(fn);
          d.frameFns.delete(fn);
        };
      },

      // --- camera and look ---
      shot: (spec) => {
        check();
        return stage.shot(spec);
      },
      follow(fn) {
        stage.followFn = fn;
      },
      cinema: UI.cinema,
      mood: (name, dur) => stage.mood(name, dur),
      fade: (v, dur) => stage.fadeTo(v, dur),
      music: (cue, fade) => score.cue(cue, fade),
      sfx: (name, k) => score.sfx(name, k),

      // --- teaching ---
      fact(id, ms = 12000) {
        const f = FACTS[id];
        if (f) UI.toast({ kind: 'fact', title: f.title, body: f.body, src: f.src, ms });
      },
      // A new idea, named after the viewer has seen it happen. `lesson` links
      // the card to its page on the physics blackboard.
      concept(name, body, lesson = null) {
        score.sfx('reveal');
        UI.toast({ kind: 'concept', title: name, body, lesson, ms: lesson ? 14000 : 11000 });
        d.progress.glossary = d.progress.glossary || {};
        d.progress.glossary[name] = body;
        saveProgress(d.progress);
      },
      // Open a page of the physics blackboard and wait until the viewer closes
      // it. The simulation holds still while it is open.
      async lesson(id) {
        check();
        if (!LESSONS[id] || !d.blackboard) return;
        UI.hideDialogue();
        await d.blackboard.open(id);
        check();
      },
      note(text) {
        UI.notebook.add(text, act.id);
        score.sfx('tick', 0.6);
      },
      panel(spec) {
        const p = new UI.Panel(spec);
        panels.push(p);
        const f = () => p.update();
        ownFrames.add(f);
        d.frameFns.add(f);
        const close = p.close.bind(p);
        p.close = () => {
          ownFrames.delete(f);
          d.frameFns.delete(f);
          close();
        };
        return p;
      },
      toast: UI.toast,

      // --- world ---
      setup({ key = 'stand', harness = false, motors = true, paused = false } = {}) {
        sim.reset(key);
        sim.harness.on = harness;
        sim.setMotors(motors);
        sim.paused = paused;
        overlays.clearTrail();
      },
      controller(fn) {
        sim.controllers.add(fn);
        return () => sim.controllers.delete(fn);
      },
      // A twin: a translucent copy of Tara in its own world. Twins are grey
      // and told apart by their `label` (shown above the head). Use
      // `g.setLabel(text, best)` to change the label and `best` to colour it teal.
      twin(opts = {}) {
        const g = sim.addGhost(opts);
        const v = new RobotView(sim, g.d, { ghost: true, offset: g.offset });
        stage.world.add(v.group);
        d.twinViews.push(v);
        g.view = v;
        const label = opts.label ?? String(d.twinViews.length);
        g.setLabel = (text, best = false) => {
          if (!v.labelEl) {
            v.labelEl = document.createElement('div');
            v.labelEl.className = 'twin-label';
            d.labelLayer.appendChild(v.labelEl);
          }
          v.labelEl.textContent = text;
          v.labelEl.classList.toggle('best', best);
          v.setEmphasis(best);
        };
        if (label) g.setLabel(label);
        return g;
      },
      clearTwins() {
        sim.clearGhosts();
        for (const v of d.twinViews) v.dispose();
        d.twinViews = [];
        d.labelLayer.innerHTML = '';
      },

      cleanup() {
        for (const f of ownFrames) d.frameFns.delete(f);
        ownFrames.clear();
        for (const p of panels) p.close();
        UI.hideSubs();
        UI.hideChoices();
        UI.hideActions();
      },
    };
    return ctx;
  }

  // --- menus ---------------------------------------------------------------------------------
  openMenu() {
    const el = document.querySelector('#menu');
    const done = new Set(this.progress.done || []);
    const total = this.acts.reduce((s, a) => s + (a.minutes || 0), 0);
    const seen = this.blackboard?.seen || new Set();
    el.innerHTML = `<div class="box">
      <div class="modal-head">
        <div><div class="eyebrow">${this.acts.length} chapters · about ${total} min · ${done.size} watched</div><h2>Chapters</h2>
        <p class="lead">Pick any chapter. Your place is saved in this browser.</p></div>
        <button class="btn-icon" data-close title="Close (Esc)">✕</button>
      </div>
      <div class="shelf"></div>
      <div class="eyebrow section-title">The physics pages · ${seen.size} of ${Object.keys(LESSONS).length} opened</div>
      <div class="glossary">${Object.entries(LESSONS)
        .map(([id, L]) => `<button data-lesson="${id}">${L.title}<small>${seen.has(id) ? 'read' : ''}</small></button>`)
        .join('')}</div>
    </div>`;
    const shelf = el.querySelector('.shelf');
    this.acts.forEach((a, i) => {
      const item = document.createElement('button');
      item.className = 'shelf-item' + (i === this.current ? ' current' : '');
      item.appendChild(bookCover({ title: a.title, tag: `Ch ${a.numeral || i}`, color: CHAPTER_COLORS[i % CHAPTER_COLORS.length], num: a.numeral || String(i), done: done.has(a.id) }));
      const meta = document.createElement('div');
      meta.innerHTML = `<div class="s-title">${a.title}</div><div class="eyebrow s-meta">${a.minutes ? '~' + a.minutes + ' min' : ''}${i === this.current ? ' · you are here' : ''}</div><div class="s-log">${a.logline || ''}</div>`;
      item.appendChild(meta);
      item.onclick = () => {
        this.score.sfx('key');
        el.classList.add('hidden');
        this.play(i);
      };
      shelf.appendChild(item);
    });
    el.classList.remove('hidden');
    el.onclick = (e) => {
      const lesson = e.target.closest('[data-lesson]');
      if (lesson) {
        el.classList.add('hidden');
        this.blackboard?.open(lesson.dataset.lesson);
        return;
      }
      if (e.target === el || e.target.closest('[data-close]')) el.classList.add('hidden');
    };
  }

  openSettings() {
    const el = document.querySelector('#settings');
    const s = UI.settings;
    el.innerHTML = `<div class="box narrow">
      <div class="modal-head"><div><div class="eyebrow">Saved in this browser</div><h2>Settings</h2></div><button class="btn-icon" data-close title="Close (Esc)">✕</button></div>
      <label class="setting"><span>Move on by itself<small>Each line moves on after a reading pause. You can still press Next.</small></span><input type="checkbox" data-k="autoplay" ${s.autoplay ? 'checked' : ''}></label>
      <label class="setting"><span>Typing sound<small>A soft click as each line types out.</small></span><input type="checkbox" data-k="typing" ${s.typing ? 'checked' : ''}></label>
      <label class="setting"><span>Read lines aloud<small>Uses your browser's built-in voices. Quality varies a lot between computers.</small></span><input type="checkbox" data-k="voice" ${s.voice ? 'checked' : ''}></label>
      <label class="setting"><span>Text speed<small>How fast lines type out.</small></span><input type="range" min="0.5" max="3" step="0.25" data-k="textSpeed" value="${s.textSpeed}"></label>
      <div class="setting"><span>Start over<small>Forget watched chapters and predictions.</small></span><button class="btn-secondary" id="reset-progress">Start over</button></div>
      <p class="lead" style="margin-top:18px">Physics: MuJoCo 4.0.1 (WebAssembly). Robot: Unitree G1 model from MuJoCo Menagerie. Drawing: three.js and rough.js. The story is made up; the physics is real.</p>
      </div>`;
    el.classList.remove('hidden');
    el.querySelectorAll('input').forEach((inp) => {
      inp.onchange = () => {
        const k = inp.dataset.k;
        s[k] = inp.type === 'checkbox' ? inp.checked : parseFloat(inp.value);
        UI.saveSettings();
      };
    });
    el.querySelector('#reset-progress').onclick = () => {
      this.progress = { act: 0, done: [] };
      saveProgress(this.progress);
      UI.notebook.clear();
      el.classList.add('hidden');
      this.play(0);
    };
    el.onclick = (e) => {
      if (e.target === el || e.target.closest('[data-close]')) el.classList.add('hidden');
    };
  }
}

function loadProgress() {
  try {
    return JSON.parse(localStorage.getItem(PROGRESS_KEY) || '{"act":0,"done":[]}');
  } catch {
    return { act: 0, done: [] };
  }
}
function saveProgress(p) {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(p));
  } catch {}
}
