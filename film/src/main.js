import * as THREE from 'three';
import { loadSim } from './sim/sim.js';
import { Stage } from './render/stage.js';
import { RobotView, Overlays } from './render/robot.js';
import { Score } from './audio/score.js';
import { PhysicsSound } from './audio/physics-sound.js';
import { Director } from './story/director.js';
import { Tools, Inspector } from './ui/interaction.js';
import { Blackboard } from './lessons/blackboard.js';
import { bookCover } from './ui/book.js';
import * as UI from './ui/ui.js';
import { ACTS } from './acts/index.js';

const $ = (s) => document.querySelector(s);

async function boot() {
  $('#hero-book').appendChild(bookCover({ title: 'Hero Jump', tag: 'Field manual', color: '#0d9488', num: '01', large: true }));
  const bar = $('.pc-bar div');
  const title = $('#pc-title');
  const eyebrow = $('#pc-eyebrow');
  const stage = new Stage($('#stage'));
  let sim;
  try {
    sim = await loadSim((p, msg) => {
      bar.style.width = `${Math.round(p * 100)}%`;
      title.textContent = msg;
    });
  } catch (e) {
    console.error(e);
    eyebrow.textContent = 'Could not start';
    title.textContent = 'The physics engine did not load: ' + (e?.message || e);
    title.style.color = 'var(--danger)';
    return;
  }

  const robot = new RobotView(sim, sim.d);
  stage.world.add(robot.group);
  const overlays = new Overlays(sim, stage.world);
  const score = new Score();
  score.enabled = UI.settings.sound;
  const physicsSound = new PhysicsSound(score, sim);
  const blackboard = new Blackboard({ sim, score });
  const inspector = new Inspector({ sim, robot, overlays });
  const tools = new Tools({ sim, stage, robot, overlays, inspector, score });
  const director = new Director({ sim, stage, robot, overlays, score, acts: ACTS, tools, inspector, blackboard });

  // UI hooks
  UI.hooks.sfx = (n, k) => score.sfx(n, k);
  UI.hooks.openLesson = (id) => blackboard.open(id);
  UI.hooks.lessonTitle = (id) => blackboard.title(id);
  UI.hooks.isLessonOpen = () => blackboard.isOpen;
  UI.bindDialogue();

  window.film = { sim, stage, robot, overlays, director, score, tools, inspector, blackboard, THREE, advance: UI.advance, back: UI.back };

  stage.fadeTo(1, 0);
  stage.followFn = () => sim.com();
  stage.camera.position.set(2.4, 0.9, 2.4);

  // --- main loop ---
  const timer = new THREE.Timer();
  const frameTimes = [];
  const loop = (now) => {
    timer.update(now);
    const rawDt = timer.getDelta();
    const dt = Math.min(rawDt, 0.05);
    // Adaptive quality: if the median frame over ~2 s is slower than ~40 fps
    // while the page is visible, drop one rendering quality step.
    if (!document.hidden && rawDt > 0 && rawDt < 0.5) {
      frameTimes.push(rawDt);
      if (frameTimes.length >= 120) {
        const median = frameTimes.sort((a, b) => a - b)[60];
        frameTimes.length = 0;
        if (median > 0.025 && (stage.quality ?? 3) > 0) stage.degrade();
      }
    }
    sim.advance(dt);
    robot.update();
    overlays.update();
    director.frame(dt);
    physicsSound.update(dt);
    stage.render();
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
  // Testing in a background tab (where the browser pauses animation frames):
  // replace requestAnimationFrame with a timer, then call film.kick().
  window.film.kick = () => loop(performance.now());

  // --- home screen ---
  const start = $('#start-btn');
  const saved = Math.min(director.progress.act || 0, ACTS.length - 1);
  const watched = (director.progress.done || []).length;
  bar.style.width = `${Math.round((watched / ACTS.length) * 100)}%`;
  if (saved > 0 || watched > 0) {
    eyebrow.textContent = `Your progress · ${watched} of ${ACTS.length} chapters watched`;
    title.textContent = `Next: ${director.chapterLabel(saved)}`;
    start.innerHTML = 'Continue <span class="arrow">→</span>';
  } else {
    eyebrow.textContent = 'Ready';
    title.textContent = `${ACTS.length} chapters, starting with ${ACTS[0].title}`;
    start.innerHTML = 'Begin <span class="arrow">→</span>';
  }
  start.disabled = false;

  const begin = (index) => {
    score.start();
    score.setEnabled(UI.settings.sound);
    score.sfx('key');
    $('#home').classList.add('gone');
    $('#topbar').classList.remove('hidden');
    setTimeout(() => $('#home').remove(), 800);
    director.play(index);
  };
  start.onclick = () => begin(saved);
  // Development shortcut: #act=N opens that chapter directly.
  const params = new URLSearchParams(location.search || location.hash.slice(1));
  if (params.has('act')) begin(Math.max(0, Math.min(ACTS.length - 1, parseInt(params.get('act'), 10) || 0)));

  // --- chrome ---
  $('#menu-btn').onclick = () => (score.sfx('click'), director.openMenu());
  $('#settings-btn').onclick = () => (score.sfx('click'), director.openSettings());
  $('#prev-chapter').onclick = () => (score.sfx('key'), director.prevChapter());
  $('#next-chapter').onclick = () => (score.sfx('key'), director.nextChapter());
  $('#restart-btn').onclick = () => (score.sfx('key'), director.restartChapter());
  const soundBtn = $('#sound-btn');
  const paintSound = () => (soundBtn.querySelector('.lbl').textContent = UI.settings.sound ? 'Sound on' : 'Sound off');
  paintSound();
  soundBtn.onclick = () => {
    UI.settings.sound = !UI.settings.sound;
    UI.saveSettings();
    score.setEnabled(UI.settings.sound);
    paintSound();
  };

  window.addEventListener('keydown', (e) => {
    if (e.target?.matches?.('input, textarea, select')) return;
    if (e.key === 'Escape') {
      if (blackboard.isOpen) return blackboard.close();
      document.querySelectorAll('.modal').forEach((m) => m.classList.add('hidden'));
      inspector.close();
      return;
    }
    if (blackboard.isOpen) return;
    if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowRight') {
      if (e.target?.matches?.('button') && e.key !== 'ArrowRight') return; // let focused buttons act
      e.preventDefault();
      UI.advance();
    } else if (e.key === 'ArrowLeft' || e.key === 'Backspace') {
      e.preventDefault();
      UI.back();
    } else if (e.key === 'm' || e.key === 'M') {
      director.openMenu();
    }
  });
}

boot();
