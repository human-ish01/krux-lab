// The director: the front page with the course, the simulations, and one scene after another.
// The shell (top bar, dialogue card, panels, notebook, paper pages) is the one from film/.
import { Blackboard } from './blackboard.js';
import { LESSONS, TOPICS, noteOf } from './pages.js';
import * as snd from './sound.js';
import ch1 from './ch1.js';
import ch2 from './ch2.js';
import ch3 from './ch3.js';
import ch4 from './ch4.js';
import { $, advance, clearScene, done, hooks, notebook, saveSettings, say, settings, store, titleCard, who } from './ui.js';

const CHAPTERS = [ch1, ch2, ch3, ch4], SAVE = 'computing.place.3';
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
  who(WHO[b.stage] || b.stage || ch.label); if (b.line) say(b.line, b.more);
  $('.nav-back').disabled = $('#prev-scene').disabled = !at; $('#next-scene').disabled = at === end;
  $('#act-label').innerHTML = `<span class="long">${ch.label} · ${ch.title} · </span>${at + 1} / ${end + 1}`;
  if (!at && !ch.plain) titleCard(ch.label, ch.title, ch.kicker);
  if (at === end) { store.set('computing.done.2', [...new Set([...seen(), C])]); $('.nav-next .words').textContent = CHAPTERS[C + 1] && C < 1 ? CHAPTERS[C + 1].label : 'Back to the course'; }
  W.lights(...(b.light || [])); b.on(id); W.shot(b.shot);
  save();
}

// Opens a chapter: its own room is fetched and built only now.
async function play(c, k = 0, fresh = true) {
  const me = ++loading, ch = CHAPTERS[c];
  turn++; clearScene(); $('#dialogue').classList.add('hidden'); notebook.clear();
  if (c !== C) {
    W?.dispose(); W = null; C = c;
    $('#act-label').textContent = `${ch.label} · opening`;
    titleCard(ch.label, ch.title, ch.kicker, 60000);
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
// The course, as a list: topics, their pages (notes and diagrams) and their simulations. Used on the front page and in the menu.
function course(el, run) {
  el.repaint = () => course(el, run);
  el.innerHTML = TOPICS.map((t, i) => { let n = 0; return `<section class="topic"><div class="eyebrow">Topic ${i + 1}</div><h3>${t.title}</h3><p class="t-sub">${t.sub}</p><ol>${t.items.map((it) => it.group ? `<li class="group eyebrow">${it.group}</li>`
    : it.page ? `<li><button class="row" data-page="${it.page}"><span class="n">${i + 1}.${++n}</span><span class="t">${LESSONS[it.page].title}</span><small>${noteOf(it.page).trim() ? 'your notes' : board.seen.has(it.page) ? 'read' : ''}</small></button></li>`
    : `<li><button class="row sim" data-sim="${it.sim}"><span class="n">${i + 1}.${++n}</span><span class="t">${CHAPTERS[it.sim].label} · ${CHAPTERS[it.sim].title}<i>${CHAPTERS[it.sim].kicker} · ${CHAPTERS[it.sim].tag} · about ${CHAPTERS[it.sim].minutes} min</i></span><small>${seen().includes(it.sim) ? 'done' : 'play ▶'}</small></button></li>`).join('')}</ol></section>`; }).join('')
    + '<div class="course-foot"><button class="btn-secondary" data-page="mine">My general notes</button><button class="btn-secondary" data-copy>Copy all my notes</button><span>Your notes are kept in this browser only. Copy them to keep them safe.</span></div>';
  el.querySelectorAll('[data-sim]').forEach((b) => (b.onclick = () => run(+b.dataset.sim)));
  el.querySelector('[data-copy]').onclick = async (e) => {
    const all = Object.keys(LESSONS).filter((id) => noteOf(id).trim()).map((id) => `## ${LESSONS[id].title}\n\n${noteOf(id).trim()}\n`).join('\n') || 'No notes yet.';
    try { await navigator.clipboard.writeText('# Computing from scratch: my notes\n\n' + all); e.target.textContent = 'Copied'; } catch { e.target.textContent = 'This browser would not copy'; }
  };
}
function openMenu() {
  const el = $('#menu');
  el.innerHTML = `<div class="box"><div class="modal-head"><div><div class="eyebrow">Computing from scratch</div><h2>The course</h2><p class="lead">Topics with notes and diagrams. Simulations where you touch the machine.</p></div><button class="btn-icon" data-close title="Close (Esc)">✕</button></div><div class="course"></div></div>`;
  course(el.querySelector('.course'), (i) => { el.classList.add('hidden'); play(i, 0); });
  el.classList.remove('hidden');
}
function openSettings() {
  const el = $('#settings');
  el.innerHTML = `<div class="box narrow"><div class="modal-head"><div><div class="eyebrow">Saved in this browser</div><h2>Settings</h2></div><button class="btn-icon" data-close title="Close (Esc)">✕</button></div>
    <label class="setting"><span>Type the lines out<small>Letter by letter, or all at once.</small></span><input type="checkbox" ${settings.typing ? 'checked' : ''}></label>
    <div class="setting"><span>Start over<small>Back to simulation 1, scene 1. Your own notes stay.</small></span><button class="btn-secondary">Start over</button></div></div>`;
  el.querySelector('input').onchange = (e) => { settings.typing = e.target.checked; saveSettings(); };
  el.querySelector('.btn-secondary').onclick = () => { el.classList.add('hidden'); store.set('computing.done.2', []); play(0, 0); };
  el.classList.remove('hidden');
}
for (const id of ['#menu', '#settings']) $(id).onclick = (e) => { if (e.target === $(id) || e.target.closest('[data-close]')) $(id).classList.add('hidden'); };

const board = new Blackboard({ sim: { paused: false }, score: { sfx: (n) => (n === 'shutter' ? snd.slide() : snd.tick()) } });
hooks.openPage = (id) => board.open(id);
board.afterClose = () => document.querySelectorAll('.course').forEach((el) => el.repaint?.());
hooks.tap = snd.click;
$('.nav-next').onclick = () => (at < scenes.length - 1 ? go(at + 1) : CHAPTERS[C + 1] && C < 1 ? play(C + 1) : openMenu());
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

// ---------- the front page: the course ----------
// Nothing here waits for the app around the page: a slow font or a missing signal must never hold the door.
const was = store.get(SAVE, null), on = !!was && (was.ch > 0 || was.at > 0) && !!CHAPTERS[was.ch];
document.fonts.load('600 20px "Geist Mono"').catch(() => {});
const begin = async (c, k, keep) => {
  $('#home').classList.add('gone'); $('#topbar').classList.remove('hidden'); setTimeout(() => $('#home')?.remove(), 800);
  if (keep) CHAPTERS[c].restore(keep);
  await play(c, k, false);
  if (keep && was?.notes) notebook.load(was.notes);
};
course($('#course'), (i) => { snd.punch(); on && was.ch === i ? begin(i, was.at, was.keep) : begin(i, 0); });
const q = new URLSearchParams(location.search); // shortcut: ?ch=2&scene=5
if (q.get('scene') || q.get('ch')) begin((q.get('ch') || 1) - 1, (q.get('scene') || 1) - 1);
