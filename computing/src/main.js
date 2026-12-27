// Chapter 1. One scene per screen: at most about twenty words, and something to do with your hands.
// The shell (title screen, top bar, dialogue card, panels, notebook, paper pages) is the one from film/.
import { makeWorld } from './world.js';
import { Blackboard } from './blackboard.js';
import { bookCover } from './book.js';
import { LESSONS } from './pages.js';
import * as snd from './sound.js';
import { $, act, advance, choose, clearScene, done, hint, hooks, idea, notebook, pad, panel, readout, saveSettings, say, settings, store, titleCard, who } from './ui.js';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const TITLE = 'The room that counted', SAVE = 'computing.place.2';
const st = { at: 0, push: [-1, -1], fed: false, h: 0, v: 0, n: 0, path: [0], stepped: 0, done: false };
let W, turn = 0, tags = [];
const push = () => Math.max(0, st.push[0]) * 10 + Math.max(0, st.push[1]);
const minus = (n) => String(n).replace('-', '−');

function reset() { Object.assign(st, { h: 0, v: push(), n: 0, path: [0], done: false }); }
function show() { W.number('pull', 1); W.number('speed', st.v); W.number('height', st.h); }
const sums = () => { tags[0] && (tags[0].b.textContent = '−1'); tags[1] && (tags[1].b.textContent = minus(st.v)); tags[2] && (tags[2].b.textContent = st.h); };
// The whole flight: height takes the speed, speed loses one. It lands after 2 × push + 1 steps.
function step() { st.h += st.v; st.v -= 1; st.n++; st.path.push(st.h); if (st.h <= 0) st.done = true; }
function sky(c) {
  const g = c.getContext('2d'), w = c.width, h = c.height, v = push(), N = 2 * v + 1, top = Math.max(1, (v * (v + 1)) / 2), X = (k) => 34 + (k / N) * (w - 80), Y = (q) => h - 34 - (q / top) * (h - 74);
  g.clearRect(0, 0, w, h); g.fillStyle = '#d4d4d8'; g.fillRect(0, h - 32, w, 3);
  g.strokeStyle = '#18181b'; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(22, h - 38); g.lineTo(40, h - 58); g.stroke();
  g.fillStyle = '#0d9488'; const every = Math.max(1, Math.round(N / 60)); st.path.forEach((q, k) => { if (k % every && k !== st.path.length - 1) return; g.beginPath(); g.arc(X(k), Y(Math.max(0, q)), k === st.path.length - 1 ? 11 : 4.5, 0, 7); g.fill(); });
}
const three = () => (tags = W.setTags([['Pull', W.PLACE.pull], ['Speed', W.PLACE.speed], ['Height', W.PLACE.height]]), sums());
const digits = () => String(2 * push() + 1).padStart(3, '0').split('').map(Number);
const canvas = (w, h, cls) => { const c = document.createElement('canvas'); c.width = w; c.height = h; c.className = cls; return c; };
// The corner of the card, large. The holes are only two millimetres wide.
const zoom = () => { const c = canvas(394, 1082, 'zoom'); c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'The first columns of the card, enlarged'); return c; };
const closeup = (c, which) => { const s = W.sheet(which); c.getContext('2d').drawImage(s, 0, s.height * 0.2, s.width * 0.128, s.height * 0.8, 0, 0, c.width, c.height); };
const padPanel = (title, desc, fn) => { const p = panel(title, desc), row = document.createElement('div'), z = zoom(); row.className = 'split'; row.append(z, pad(fn)); p.append(row); return { p, z }; };
const PUNCHED = () => W.card.draw(st.push, 2);

const SMALL = innerWidth <= 760; // a phone cannot fit the wider view
const SCENES = [
  { shot: 'door', light: [0.12, 0.6, 0.12], line: 'What does a computer really do?', more: 'To find out, let’s go back to 1946.', on(id) { W.wake(0.35); titleCard('Chapter 1', TITLE, 'ENIAC, 1946');
    act('Turn on the lights', () => { snd.punch(); snd.room(1); W.lights(1, 0.5, 0.25); W.shot('wide', 4200); W.wake(0.9); say('This is ENIAC. All of these walls are **one computer**.'); done(); }); } },
  { shot: 'walk', light: [1, 0.5, 0.25], line: 'No screen. No keyboard. No mouse.', more: 'So how does a human give it anything? Drag to look around.', on() { W.wake(0.9); done(); } },
  { shot: 'desk', light: [0.5, 0.3, 1], stage: 'In', line: 'A human gives it a number, on paper.', more: 'Our question: a gun fires a shell. When does it land? The machine needs one number from you: how fast the shell starts.', on() { W.card.show(); W.card.draw([], 0); done(); } },
  { shot: 'card', light: [0.5, 0.3, 1], stage: 'In', line: 'Your number: how fast the shell starts. Punch two digits.', more: 'Each digit becomes one hole.', on() {
    W.card.show(); PUNCHED(); let at = st.push[0] < 0 ? 0 : st.push[1] < 0 ? 1 : 2;
    const { z } = padPanel('Card punch', 'The corner of your card, enlarged.', (d) => { if (at > 1) (at = 0), (st.push = [-1, -1]); st.push[at++] = d; st.fed = false; reset(); snd.punch(); PUNCHED(); closeup(z, 0); see(); });
    const see = (first) => { const ok = at > 1 && push() > 0; done(ok);
      if (ok) { say(`You gave **${push()}**. The machine gets two holes. [[place|Where the hole is]], that is the number.`); notebook.add(1, `**You give:** the start speed, ${push()}. Two holes in a card.`); idea('place', 'A number can be a place'); }
      else { hint(at === 1 ? 'Your turn: the second digit' : 'Your turn: the first digit'); if (at > 1) say('Zero speed means no flight. Start again with a bigger number.'); else if (at && !first) say('That hole is your first digit. Now the second one.'); } };
    closeup(z, 0); see(true); } },
  { shot: 'reader', light: [1, 0.4, 0.4], stage: 'In', line: 'Now give the card to the machine.', more: 'Paper stops electricity. A hole lets it through. So the machine can feel your holes.', on(id) {
    W.card.show(); PUNCHED(); act('Feed the card', async (b) => { b.disabled = true; snd.slide(); await W.card.feed(); if (id !== turn) return; snd.click(); st.fed = true; reset(); show(); say('Your part is done. Your number is now **electricity**, inside the machine.'); done(); }); if (st.fed) done(); } },
  { shot: 'speed', light: [0.55, 0.6, 0.2], stage: 'Inside', line: 'The machine now holds your number. As light.', more: 'One column for each digit. The lamp that glows is the digit.', on() { reset(); show(); W.number('height', 0); tags = W.setTags([['Read the last two columns', W.PLACE.speed]]); tags[0].b.textContent = push(); done(); } },
  { shot: 'tube', light: [0.35, 0.4, 0.2], stage: 'Inside', line: 'How does it hold a number? With switches made of glass.', more: 'Electricity flies from the hot wire to the plate. That is ON.', on() {
    W.tube.visible = true; W.charge(false); tags = W.setTags([['Hot wire', W.PLACE.wire], ['Net', W.PLACE.net, 'l'], ['Plate', W.PLACE.plate, 'r']]); let on = false;
    act('Charge the net', (b) => { on = !on; W.charge(on); snd.click(); b.textContent = on ? 'Remove charge' : 'Charge the net'; say(on ? 'Stopped. That is OFF. And [[switch|no finger touched it]].' : 'It flies again. That is ON.'); done(); if (on) idea('switch', 'A switch no finger touches'); }, { again: true }); } },
  { shot: 'boxes', light: [0.7, 0.6, 0.2], stage: 'Inside', line: 'What does the machine do with your number? Only [[adding|adding]].', more: 'One step is one small moment of the flight. Height gets the speed added. Then speed loses 1, because the Earth pulls.', on(id) {
    reset(); st.stepped = 0; show(); W.cables(true); three(); let busy = false;
    const p = panel('The sum', 'One step at a time.'), r = readout(['Step', 'Height', 'Speed']), paint = () => r.set(st.n, minus(st.h), minus(st.v)); p.append(r.el); paint();
    act('Do one step', async (b) => { if (busy || st.done) return; busy = true; b.disabled = true; const h = st.h, v = st.v; snd.tick(); await W.beat('speed', Math.min(10, Math.abs(v)), 750); if (id !== turn) return; W.number('height', h + v); await W.beat('pull', 1, 520); if (id !== turn) return; step(); show(); sums(); paint(); snd.click(); say(`${minus(h)} + ${minus(v)} = ${minus(st.h)}. Then speed: ${minus(v)} − 1 = ${minus(st.v)}.`); busy = false; b.disabled = st.done; notebook.add(2, '**The machine does:** height + speed, then speed − 1. Again and again.'); if (++st.stepped > 1 || st.done) done(); }, { again: true }); } },
  { shot: SMALL ? 'boxes' : 'run', light: [0.6, 0.8, 0.2], stage: 'Inside', on() { W.cables(true); reset(); show();
    choose(`Your whole flight takes ${2 * push() + 1} steps. How long did the real ENIAC need for that much adding?`, ['About an hour', 'About a minute', 'Less than a second'], 2, 'It did about 5,000 additions a second. Let’s watch it, slowed down.', () => go(st.at + 1), () => go(st.at - 1)); } },
  { shot: SMALL ? 'boxes' : 'run', light: [0.6, 0.8, 0.2], stage: 'Inside', line: '[[program|The cables]] tell it what to add to what.', more: 'No human helps now. Let it run.', on(id) {
    W.cables(true); reset(); show(); three();
    const p = panel('The flight', 'Each dot is one step.'), c = canvas(720, 320, 'sky'), r = readout(['Step', 'Height', 'Speed']), paint = () => { sky(c); r.set(st.n, minus(st.h), minus(st.v)); }; p.append(c, r.el); paint();
    act('Run it', async (b) => { b.disabled = true; reset(); W.busy(26); snd.room(2); const N = 2 * push() + 1, t0 = performance.now(), ms = Math.min(7000, 1500 + N * 70); let q = 0;
      while (!st.done && id === turn) { await wait(30); const to = Math.min(N, Math.ceil(((performance.now() - t0) / ms) * N)); while (st.n < to && !st.done) step(); show(); sums(); paint(); if (q++ % 3 === 0) snd.tick(); }
      if (id !== turn) return; W.busy(0); snd.room(1); say(`It landed after **${N} steps**. The machine did every step alone.`, `The real ENIAC needed about ${((2 * N) / 5000).toFixed(N < 25 ? 3 : 2)} of a second for that.`); done(); idea('program', 'The cables were the program'); }); } },
  { shot: 'punch', light: [1, 0.4, 0.4], stage: 'Out', line: 'The answer is inside, as lamps. A human needs it on paper.', more: 'So the machine punches a new card.', on(id) { W.answer.draw(digits()); act('Get the answer', async (b) => { b.disabled = true; for (let k = 0; k < 3; k++) snd.punch(), await wait(170); await W.answer.out(); if (id !== turn) return; say('That card is what you get back.', 'Holes in, holes out.'); done(); }); } },
  { shot: 'read', light: [0.9, 0.4, 0.6], stage: 'Out', line: 'Read your answer. After how many steps did it land?', more: 'Three columns. One hole in each.', on() {
    W.answer.draw(digits()); W.answer.lift(); let got = []; const good = digits(), big = document.createElement('div'); big.className = 'big';
    const see = () => (big.textContent = [0, 1, 2].map((k) => got[k] ?? '_').join(' ')), yes = (t) => { say(t); notebook.add(3, `**You get:** a new card. Its holes say ${good.join('')}.`); done(); };
    const { p, z } = padPanel('Answer card', 'The small printed digit beside a hole helps.', (d) => { if (got.length > 2) got = []; got.push(d); see(); snd.click(); if (got.length < 3) return; const bad = got.findIndex((x, k) => x !== good[k]); if (bad < 0) yes(`Yes, **${+good.join('')} steps**. You just read it the way they did.`); else say(`Look at column ${bad + 1} again. Which printed digit is missing there?`); });
    p.insertBefore(big, p.children[1]); see(); closeup(z, 1); hint('Your turn: type what the holes say');
    act('Show me', () => { got = [...good]; see(); yes(`The holes say **${+good.join('')}**.`); }, { quiet: true });
  } },
  { shot: 'all', light: [0.9, 0.7, 0.8], line: 'That is [[computing|computing]]. You give something. The machine does small steps. You get something back.', on() { W.wake(0.9); W.busy(5); W.setTags([['1. You give', W.PLACE.in], ['2. Machine does', W.PLACE.steps], ['3. You get', W.PLACE.out]]); act('And my phone?', () => { say('Same on your phone. You give a touch. Tiny switches add. You get light on the screen.', 'Only smaller, and much faster.'); done(); idea('build', 'You can build the smallest one'); }); } },
  { shot: 'walk', light: [0.7, 0.6, 0.2], stage: 'Bottleneck 1', line: 'Now a new question comes.', more: 'The adding takes under a second. But the cables are set for the old question.', on() { W.cables(true); W.busy(3); act('Pull out the cables', () => { W.busy(0); W.cables(false); snd.click(); W.wake(0); ['pull', 'speed', 'height'].forEach(W.blank); W.lights(0.06, 0.05, 0.25); snd.room(0); say('Changing the cables could take days. For under a second of work.', 'What if the steps could go in on a card, like the number?'); notebook.add(4, '**Bottleneck 1:** new question, new cables. Days.'); done(); }); } },
  { shot: 'tube', light: [0.35, 0.4, 0.2], stage: 'Bottleneck 2', line: 'Remember the glass switch? This room has about 18,000 of them.', more: 'They glow hot, like bulbs. And bulbs burn out.', on() {
    W.tube.visible = true; W.charge(false); W.wake(0.9);
    act('Burn one out', () => { W.burn(true); snd.click(); W.wake(0); ['pull', 'speed', 'height'].forEach(W.blank); W.lights(0.08, 0.05, 0.2); snd.room(0); say('One dead tube, and the answer can be wrong. Humans must find it.', 'At first, several burned out almost every day. About half the time, the machine could not work.'); notebook.add(5, '**Bottleneck 2:** tubes burn out. Half the time, no work.'); done(); }); } },
  { shot: 'all', light: [0.9, 0.7, 0.8], stage: 'Bottleneck 3', on() { W.wake(0.9);
    choose('How many numbers can this whole room keep inside at one time?', ['20', '2,000', '2 million'], 0, 'Only 20. The room will show you which boxes.', () => go(st.at + 1), () => go(st.at - 1)); } },
  { shot: 'door', light: [0.55, 0.04, 0.3], stage: 'Bottleneck 3', line: 'Only 20 numbers. Ten digits each.', more: 'Each lit box holds one number. That is all of them. One photo on your phone is millions of numbers.', on() { W.keep(20); notebook.add(6, '**Bottleneck 3:** room for only 20 numbers.'); done(); } },
  { shot: 'wide', light: [0.25, 0.3, 0.2], stage: 'The three bottlenecks', line: 'ENIAC worked. But three walls stood in the way.', more: '[[walls|Days of cables. Tubes that burn out. Room for only 20 numbers.]] Chapter 2 starts at the first wall.', on() { W.wake(0.2); store.set('computing.done', [1]); $('.nav-next .words').textContent = 'Start again'; done(); idea('walls', 'ENIAC’s three bottlenecks'); } },
];
const END = SCENES.length - 1;

function go(k) {
  st.at = Math.max(0, Math.min(END, k)); const b = SCENES[st.at], id = ++turn;
  W.stop(); W.busy(0); W.burn(false); W.tube.visible = false; W.cables(false); W.card.hide(); W.answer.hide(); W.setTags([]); tags = [];
  clearScene(); $('#title-card').classList.add('hidden'); $('#dialogue').classList.remove('hidden');
  who({ In: 'In · what you give', Inside: 'Inside · what the machine does', Out: 'Out · what you get' }[b.stage] || b.stage || 'Chapter 1'); if (b.line) say(b.line, b.more);
  $('.nav-back').disabled = $('#prev-scene').disabled = !st.at; $('#next-scene').disabled = st.at === END;
  $('#act-label').innerHTML = `<span class="long">Ch 1 · ${TITLE} · </span>${st.at + 1} / ${END + 1}`;
  if (st.at > 3 && st.push.some((d) => d < 0)) st.push = [3, 7]; // jumped ahead: use an example
  if (st.at > 3 && !st.v && !st.n) reset();
  W.lights(...b.light); b.on(id); W.shot(b.shot);
  store.set(SAVE, { at: st.at, push: st.push, notes: notebook.data() });
}
const again = () => { st.push = [-1, -1]; st.fed = false; notebook.clear(); go(0); };

// ---------- menus ----------
function openMenu() {
  const el = $('#menu'), seen = board.seen, ids = Object.keys(LESSONS).filter((k) => k !== 'mine');
  el.innerHTML = `<div class="box"><div class="modal-head"><div><div class="eyebrow">1 chapter so far</div><h2>Chapters</h2><p class="lead">Your place is saved in this browser.</p></div><button class="btn-icon" data-close title="Close (Esc)">✕</button></div>
    <div class="shelf"></div><div class="eyebrow section-title">Our notes, on paper</div><div class="glossary">${ids.map((id) => `<button data-page="${id}">${LESSONS[id].title}<small>${seen.has(id) ? 'read' : ''}</small></button>`).join('')}</div></div>`;
  const b = document.createElement('button');
  b.className = 'shelf-item current';
  b.append(bookCover({ title: 'Counting room', tag: 'Ch 1', num: '1', done: store.get('computing.done', []).includes(1) }));
  b.insertAdjacentHTML('beforeend', `<div><div class="s-title">${TITLE}</div><div class="eyebrow s-meta">~12 min · you are here</div><div class="s-log">Paper in, light inside, paper out.</div></div>`);
  b.onclick = () => { el.classList.add('hidden'); again(); };
  el.querySelector('.shelf').append(b);
  el.classList.remove('hidden');
}
function openSettings() {
  const el = $('#settings');
  el.innerHTML = `<div class="box narrow"><div class="modal-head"><div><div class="eyebrow">Saved in this browser</div><h2>Settings</h2></div><button class="btn-icon" data-close title="Close (Esc)">✕</button></div>
    <label class="setting"><span>Type the lines out<small>Letter by letter, or all at once.</small></span><input type="checkbox" ${settings.typing ? 'checked' : ''}></label>
    <div class="setting"><span>Start over<small>Forget your place and the notebook. Your own notes stay.</small></span><button class="btn-secondary">Start over</button></div></div>`;
  el.querySelector('input').onchange = (e) => { settings.typing = e.target.checked; saveSettings(); };
  el.querySelector('.btn-secondary').onclick = () => { el.classList.add('hidden'); again(); };
  el.classList.remove('hidden');
}
for (const id of ['#menu', '#settings']) $(id).onclick = (e) => { if (e.target === $(id) || e.target.closest('[data-close], [data-page]')) $(id).classList.add('hidden'); };

const board = new Blackboard({ sim: { paused: false }, score: { sfx: (n) => (n === 'shutter' ? snd.slide() : snd.tick()) } });
hooks.openPage = (id) => board.open(id);
hooks.tap = snd.click;
$('.nav-next').onclick = () => (st.at === END ? again() : go(st.at + 1));
$('.nav-back').onclick = $('#prev-scene').onclick = () => go(st.at - 1);
$('#next-scene').onclick = () => go(st.at + 1);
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
  if ($('#home') || board.isOpen || e.target.matches?.('input, textarea') || document.querySelector('.modal:not(.hidden)')) return;
  if (e.key === 'ArrowRight' || ((e.key === ' ' || e.key === 'Enter') && !e.target.matches?.('button'))) { e.preventDefault(); $('#choices').classList.contains('hidden') ? advance() : $('#choices .btn-primary')?.click(); }
  else if ((e.key === 'ArrowLeft' || e.key === 'Backspace') && st.at) { e.preventDefault(); go(st.at - 1); }
  else if (e.key === 'm' || e.key === 'M') openMenu();
});

// ---------- the title screen ----------
$('#hero-book').append(bookCover({ title: 'Computing from scratch', tag: 'Field manual', num: '01', large: true }));
const bar = (k) => ($('.pc-bar div').style.width = k * 100 + '%');
bar(0.3);
try {
  // The name plates are painted with the web font, but a slow font must never hold the door.
  await Promise.race([document.fonts.load('600 20px "Geist Mono"').catch(() => {}), wait(2500)]);
  bar(0.55);
  W = await makeWorld($('#stage'), $('#tags'));
  const was = store.get(SAVE, null), start = $('#start-btn');
  if (was?.push) st.push = was.push;
  notebook.load(was?.notes); $('#notebook').classList.add('hidden');
  const on = was?.at > 0;
  bar(on ? was.at / END : 0);
  $('#pc-eyebrow').textContent = on ? `Your place · scene ${was.at + 1} of ${END + 1}` : 'Ready';
  $('#pc-title').textContent = `Chapter 1: ${TITLE}`;
  start.innerHTML = `${on ? 'Continue' : 'Begin'} <span class="arrow">→</span>`;
  start.disabled = false;
  const begin = (k) => { $('#home').classList.add('gone'); $('#topbar').classList.remove('hidden'); setTimeout(() => $('#home')?.remove(), 800); notebook.paint(); go(k); };
  start.onclick = () => { snd.punch(); begin(on ? was.at : 0); };
  const scene = new URLSearchParams(location.search).get('scene'); // shortcut: ?scene=5
  if (scene) begin(scene - 1);
  if (import.meta.env.DEV) window.dev = { go, st, W };
} catch (e) {
  console.error(e);
  $('#pc-eyebrow').textContent = 'Could not start';
  $('#pc-title').textContent = 'This device could not open the 3D room. A newer browser, or a computer, should.';
}
