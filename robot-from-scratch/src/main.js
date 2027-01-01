import * as THREE from 'three';
import loadMujoco from '@mujoco/mujoco';
import * as UI from '../../film/src/ui/ui.js';
import { Score } from '../../film/src/audio/score.js';
import { DuckStage } from './render/set.js';
import { DuckView } from './render/duck-view.js';
import { Face } from './render/face.js';
import { DuckSim, Walker } from './sim/duck.js';
import { Duck } from './duck.js';
import { Paper } from './paper.js';
import { Director } from './director.js';
import { CHAPTERS } from './chapters/index.js';

const $ = (s) => document.querySelector(s);
const url = (f) => new URL(`duck/${f}`, document.baseURI).href;

async function boot() {
  const bar = $('.pc-bar div'), title = $('#pc-title'), eyebrow = $('#pc-eyebrow'), start = $('#start-btn');
  const step = (p, msg) => { bar.style.width = `${Math.round(p * 100)}%`; if (msg) title.textContent = msg; };
  let stage, duck, mj, xml;
  const score = new Score();
  score.enabled = UI.settings.sound;
  try {
    stage = new DuckStage($('#stage'));
    step(0.08, 'Waking the physics engine');
    [mj, xml] = await Promise.all([loadMujoco(), fetch(url('duck.xml')).then((r) => r.text())]);
    step(0.35, 'Unpacking 81 parts');
    const view = await DuckView.load(url('parts.json'), (p) => step(0.35 + 0.5 * p));
    const sim = new DuckSim(mj, xml);
    const walker = new Walker(await fetch(url('walk.json')).then((r) => r.json()), sim);
    stage.world.add(view.group);
    duck = new Duck({ sim, view, face: new Face(view), walker, score });
    step(0.95, 'Almost there');
  } catch (e) {
    console.error(e);
    eyebrow.textContent = 'Could not start';
    title.textContent = `Something did not load: ${e?.message || e}`;
    title.style.color = 'var(--danger)';
    return;
  }

  const paper = new Paper({ duck, score });
  const director = new Director({ duck, stage, score, paper, chapters: CHAPTERS, mj, xml });
  UI.hooks.sfx = (n, k) => score.sfx(n, k);
  UI.hooks.openLesson = (id) => paper.open(id);
  UI.hooks.lessonTitle = (id) => paper.title(id);
  UI.hooks.isLessonOpen = () => paper.isOpen;
  UI.bindDialogue();

  // --- the loop
  const slow = [];
  let last = performance.now();
  const tick = (now) => {
    const raw = Math.max(0, (now - last) / 1000), dt = Math.min(raw, 0.05);
    last = now;
    if (!document.hidden && raw > 0 && raw < 0.5) { // drop picture quality a step if this computer struggles
      slow.push(raw);
      if (slow.length >= 120) {
        const median = slow.sort((a, b) => a - b)[60];
        slow.length = 0;
        if (median > 0.025 && (stage.quality ?? 3) > 0) stage.degrade();
      }
    }
    duck.sim.advance(dt);
    duck.frame(dt);
    director.frame(dt);
    stage.render();
  };
  const loop = (now) => { tick(now); requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
  window.course = { stage, duck, director, paper, score, UI, THREE, tick, mj, xml };

  // --- home: the duck is already there, watching the pointer
  const home = $('#home');
  const wide = () => innerWidth > 900;
  const pose = () => stage.frameAt(wide() ? innerWidth * 0.24 : 0, wide() ? -innerHeight * 0.1 : innerHeight * 0.2);
  stage.fadeTo(0, 0);
  stage.follow(() => [0, 0, 0.2]);
  stage.shot({ target: [0, 0, 0.2], dist: 1.45, az: 24, el: 9, fov: 30, dur: 0 });
  pose();
  addEventListener('resize', () => { if (home.isConnected) pose(); });
  const watch = (e) => { const p = stage.onScreenPlane(e, [0.5, 0, 0.3]); if (p) duck.gaze = p; };
  addEventListener('pointermove', watch);

  const at = Math.min(director.progress.at || 0, CHAPTERS.length - 1), done = director.progress.done.length;
  bar.style.width = `${Math.round((done / CHAPTERS.length) * 100)}%`;
  eyebrow.textContent = done || at ? `Your progress · ${done} of ${CHAPTERS.length} chapters finished` : 'Ready';
  title.textContent = done || at ? `Next: ${director.label(at)}` : `${CHAPTERS.length} chapters, starting with "${CHAPTERS[0].title}"`;
  start.innerHTML = `${done || at ? 'Continue' : 'Begin'} <span class="arrow">→</span>`;
  start.disabled = false;

  const begin = (i) => {
    score.start();
    score.setEnabled(UI.settings.sound);
    if (home.isConnected) {
      score.sfx('key');
      removeEventListener('pointermove', watch);
      home.classList.add('gone');
      $('#topbar').classList.remove('hidden');
      setTimeout(() => home.remove(), 800);
    }
    director.play(i);
  };
  director.begin = begin;
  start.onclick = () => begin(at);
  $('#home-chapters').onclick = () => director.openMenu();
  const jump = new URLSearchParams(location.hash.slice(1)).get('ch'); // #ch=5 opens that chapter
  if (jump) begin(Math.max(0, Math.min(CHAPTERS.length - 1, (parseInt(jump, 10) || 1) - 1)));

  // --- bar
  $('#menu-btn').onclick = () => (score.sfx('click'), director.openMenu());
  $('#settings-btn').onclick = () => (score.sfx('click'), director.openSettings());
  $('#prev-chapter').onclick = () => director.current > 0 && (score.sfx('key'), director.play(director.current - 1));
  $('#next-chapter').onclick = () => director.current < CHAPTERS.length - 1 && (score.sfx('key'), director.play(director.current + 1));
  $('#restart-btn').onclick = () => (score.sfx('key'), director.play(director.current));
  const sound = $('#sound-btn'), paint = () => (sound.querySelector('.lbl').textContent = UI.settings.sound ? 'Sound on' : 'Sound off');
  paint();
  sound.onclick = () => { UI.settings.sound = !UI.settings.sound; UI.saveSettings(); score.setEnabled(UI.settings.sound); paint(); };

  addEventListener('keydown', (e) => {
    if (e.target?.matches?.('input, textarea, select')) return;
    if (e.key === 'Escape') return paper.isOpen ? paper.close() : document.querySelectorAll('.modal').forEach((m) => m.classList.add('hidden'));
    if (paper.isOpen || home.isConnected || document.querySelector('.modal:not(.hidden)') || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowRight') {
      if (e.target?.matches?.('button') && e.key !== 'ArrowRight') return;
      e.preventDefault();
      UI.advance();
    } else if (e.key === 'ArrowLeft') { e.preventDefault(); UI.back(); }
    else if (e.key === 'm' || e.key === 'M') director.openMenu();
  });
}
boot();
