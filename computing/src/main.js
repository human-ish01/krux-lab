// The director: the title screen, the chapters, and one scene after another.
// The shell (top bar, dialogue card, panels, notebook, paper pages) is the one from film/.
import { Blackboard } from './blackboard.js';
import { bookCover } from './book.js';
import { LESSONS } from './pages.js';
import * as snd from './sound.js';
import ch1 from './ch1.js';
import ch2 from './ch2.js';
import { $, advance, clearScene, done, hooks, notebook, saveSettings, say, settings, store, titleCard, who } from './ui.js';

const CHAPTERS = [ch1, ch2], SAVE = 'computing.place.3', COLORS = ['#0d9488', '#334155'];
const WHO = { In: 'In · what you give', Inside: 'Inside · what the machine does', Out: 'Out · what you get' };
let C = -1, W = null, scenes = [], at = 0, turn = 0, loading = 0;
const seen = () => store.get('computing.done.2', []);
const save = () => store.set(SAVE, { ch: C, at, notes: notebook.data(), keep: CHAPTERS[C].keep() });

const D = { next: () => go(at + 1), back: () => go(at - 1), alive: (id) => id === turn };

function go(k) {
  const ch = CHAPTERS[C], end = scenes.length - 1;
  at = Math.max(0, Math.min(end, k));
  const b = scenes[at], id = ++turn;
  W.stop(); W.setTags([]); ch.clear(at); clearScene();
  $('#title-card').classList.add('hidden'); $('#dialogue').classList.remove('hidden');
  who(WHO[b.stage] || b.stage || `Chapter ${C + 1}`); if (b.line) say(b.line, b.more);
  $('.nav-back').disabled = $('#prev-scene').disabled = !at; $('#next-scene').disabled = at === end;
  $('#act-label').innerHTML = `<span class="long">Ch ${C + 1} · ${ch.title} · </span>${at + 1} / ${end + 1}`;
  if (!at) titleCard(`Chapter ${C + 1}`, ch.title, ch.kicker);
  if (at === end) { store.set('computing.done.2', [...new Set([...seen(), C])]); $('.nav-next .words').textContent = CHAPTERS[C + 1] ? `Chapter ${C + 2}` : 'Start again'; }
  W.lights(...b.light); b.on(id); W.shot(b.shot);
  save();
}

// Opens a chapter: its own room is fetched and built only now.
async function play(c, k = 0, fresh = true) {
  const me = ++loading, ch = CHAPTERS[c];
  turn++; clearScene(); $('#dialogue').classList.add('hidden'); notebook.clear();
  if (c !== C) {
    W?.dispose(); W = null; C = c;
    $('#act-label').textContent = `Chapter ${c + 1} · opening`;
    titleCard(`Chapter ${c + 1}`, ch.title, ch.kicker, 60000);
    try { const make = await ch.load(); if (me !== loading) return; W = await make($('#stage'), $('#tags')); }
    catch (e) { console.error(e); $('#title-card .l2').textContent = 'This device could not open the 3D room.'; return; }
    if (me !== loading) return W.dispose();
    scenes = ch.start(W, D);
  }
  if (fresh) ch.restart();
  go(k);
}
const again = () => play(C, 0);

// ---------- menus ----------
function openMenu() {
  const el = $('#menu'), ids = Object.keys(LESSONS).filter((k) => k !== 'mine'), mins = CHAPTERS.reduce((a, c) => a + c.minutes, 0);
  el.innerHTML = `<div class="box"><div class="modal-head"><div><div class="eyebrow">${CHAPTERS.length} chapters · about ${mins} min · ${seen().length} finished</div><h2>Chapters</h2><p class="lead">Pick any chapter. Your place is saved in this browser.</p></div><button class="btn-icon" data-close title="Close (Esc)">✕</button></div>
    <div class="shelf"></div><div class="eyebrow section-title">Our notes, on paper</div><div class="glossary">${ids.map((id) => `<button data-page="${id}">${LESSONS[id].title}<small>${board.seen.has(id) ? 'read' : ''}</small></button>`).join('')}</div></div>`;
  CHAPTERS.forEach((ch, i) => {
    const b = document.createElement('button');
    b.className = 'shelf-item' + (i === C ? ' current' : '');
    b.append(bookCover({ title: ch.cover, tag: `Ch ${i + 1}`, num: String(i + 1), color: COLORS[i], done: seen().includes(i) }));
    b.insertAdjacentHTML('beforeend', `<div><div class="s-title">${ch.title}</div><div class="eyebrow s-meta">~${ch.minutes} min${i === C ? ' · you are here' : ''}</div><div class="s-log">${ch.log}</div></div>`);
    b.onclick = () => { el.classList.add('hidden'); play(i, 0); };
    el.querySelector('.shelf').append(b);
  });
  el.classList.remove('hidden');
}
function openSettings() {
  const el = $('#settings');
  el.innerHTML = `<div class="box narrow"><div class="modal-head"><div><div class="eyebrow">Saved in this browser</div><h2>Settings</h2></div><button class="btn-icon" data-close title="Close (Esc)">✕</button></div>
    <label class="setting"><span>Type the lines out<small>Letter by letter, or all at once.</small></span><input type="checkbox" ${settings.typing ? 'checked' : ''}></label>
    <div class="setting"><span>Start over<small>Back to chapter 1, scene 1. Your own notes stay.</small></span><button class="btn-secondary">Start over</button></div></div>`;
  el.querySelector('input').onchange = (e) => { settings.typing = e.target.checked; saveSettings(); };
  el.querySelector('.btn-secondary').onclick = () => { el.classList.add('hidden'); store.set('computing.done.2', []); play(0, 0); };
  el.classList.remove('hidden');
}
for (const id of ['#menu', '#settings']) $(id).onclick = (e) => { if (e.target === $(id) || e.target.closest('[data-close], [data-page]')) $(id).classList.add('hidden'); };

const board = new Blackboard({ sim: { paused: false }, score: { sfx: (n) => (n === 'shutter' ? snd.slide() : snd.tick()) } });
hooks.openPage = (id) => board.open(id);
hooks.tap = snd.click;
$('.nav-next').onclick = () => (at < scenes.length - 1 ? go(at + 1) : CHAPTERS[C + 1] ? play(C + 1) : play(0));
$('.nav-back').onclick = $('#prev-scene').onclick = () => go(at - 1);
$('#next-scene').onclick = () => go(at + 1);
$('#restart-btn').onclick = again;
$('#menu-btn').onclick = openMenu;
$('#settings-btn').onclick = openSettings;
$('#mine-btn').onclick = () => board.open('mine');
const paintSound = () => ($('#sound-btn .lbl').textContent = settings.sound ? 'Sound on' : 'Sound off');
if (!settings.sound) snd.toggle();
paintSound();
$('#sound-btn').onclick = () => { settings.sound = snd.toggle(); saveSettings(); paintSound(); };
new ResizeObserver(() => document.body.style.setProperty('--low', Math.max($('#dialogue').offsetHeight, 90) + 'px')).observe($('#dialogue'));
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { if (board.isOpen) return board.close(); document.querySelectorAll('.modal').forEach((m) => m.classList.add('hidden')); return; }
  if ($('#home') || !W || board.isOpen || e.target.matches?.('input, textarea') || document.querySelector('.modal:not(.hidden)')) return;
  if (e.key === 'ArrowRight' || ((e.key === ' ' || e.key === 'Enter') && !e.target.matches?.('button'))) { e.preventDefault(); $('#choices').classList.contains('hidden') ? advance() : $('#choices .btn-primary')?.click(); }
  else if ((e.key === 'ArrowLeft' || e.key === 'Backspace') && at) { e.preventDefault(); go(at - 1); }
  else if (e.key === 'm' || e.key === 'M') openMenu();
});

// ---------- the title screen ----------
// Nothing here waits for the app around the page: a slow font or a missing signal must never hold the door.
$('#hero-book').append(bookCover({ title: 'Computing from scratch', tag: 'Field manual', num: '01', large: true }));
const was = store.get(SAVE, null), on = !!was && (was.ch > 0 || was.at > 0) && !!CHAPTERS[was.ch], start = $('#start-btn');
document.fonts.load('600 20px "Geist Mono"').catch(() => {});
$('.pc-bar div').style.width = (seen().length / CHAPTERS.length) * 100 + '%';
$('#pc-eyebrow').textContent = on ? `Your place · chapter ${was.ch + 1}, scene ${was.at + 1}` : 'Ready';
$('#pc-title').textContent = on ? `Chapter ${was.ch + 1}: ${CHAPTERS[was.ch].title}` : `${CHAPTERS.length} chapters, starting with ${CHAPTERS[0].title}`;
start.innerHTML = `${on ? 'Continue' : 'Begin'} <span class="arrow">→</span>`;
start.disabled = false;
const begin = async (c, k, keep) => {
  $('#home').classList.add('gone'); $('#topbar').classList.remove('hidden'); setTimeout(() => $('#home')?.remove(), 800);
  if (keep) CHAPTERS[c].restore(keep);
  await play(c, k, false);
  if (keep && was?.notes) notebook.load(was.notes);
};
start.onclick = () => { snd.punch(); on ? begin(was.ch, was.at, was.keep) : begin(0, 0); };
const q = new URLSearchParams(location.search); // shortcut: ?ch=2&scene=5
if (q.get('scene') || q.get('ch')) begin((q.get('ch') || 1) - 1, (q.get('scene') || 1) - 1);
