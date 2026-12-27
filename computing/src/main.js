// Chapter 1. One beat per screen: at most about twenty words, and something to do with your hands.
import { makeWorld } from './world.js';
import { setupNotes } from './notes.js';
import * as snd from './sound.js';

const $ = (id) => document.getElementById(id), wait = (ms) => new Promise((r) => setTimeout(r, ms));
const card = { in: 'In', mid: 'Inside', out: 'Out' };
const st = { at: 0, push: [-1, -1], fed: false, h: 0, v: 0, n: 0, path: [0], read: [], netOff: 0, stepped: 0, done: false };
const notes = setupNotes($('notes'), $('notes-btn'));
let W, turn = 0, tags = [];
const push = () => Math.max(0, st.push[0]) * 10 + Math.max(0, st.push[1]);
const btn = (words, fn, cls = 'solid') => { const b = document.createElement('button'); b.className = cls; b.textContent = words; b.onclick = () => fn(b); $('do').append(b); return b; };
const say = (t) => { let p = $('do').querySelector('.say'); if (!p) { p = document.createElement('p'); p.className = 'say'; $('do').append(p); } p.textContent = t; };
const open = (on = true) => ($('next').disabled = !on);
const keys = (fn) => { const k = document.createElement('div'); k.className = 'keys'; for (let d = 0; d < 10; d++) { const b = document.createElement('button'); b.textContent = d; b.setAttribute('aria-label', 'Digit ' + d); b.onclick = () => fn(d); k.append(b); } $('do').append(k); };
const minus = (n) => String(n).replace('-', '−');

function reset() { Object.assign(st, { h: 0, v: push(), n: 0, path: [0], done: false }); }
function show() { W.number('pull', 1); W.number('speed', st.v); W.number('height', st.h); }
const sums = () => { tags[0] && (tags[0].b.textContent = '−1'); tags[1] && (tags[1].b.textContent = minus(st.v)); tags[2] && (tags[2].b.textContent = st.h); };
// The whole flight: height takes the speed, speed loses one. It lands after 2 × push + 1 steps.
function step() { st.h += st.v; st.v -= 1; st.n++; st.path.push(st.h); if (st.h <= 0) st.done = true; }
function sky() {
  const c = $('sky'), g = c.getContext('2d'), w = c.width, h = c.height, v = push(), N = 2 * v + 1, top = Math.max(1, (v * (v + 1)) / 2), X = (k) => 34 + (k / N) * (w - 80), Y = (q) => h - 34 - (q / top) * (h - 74);
  g.clearRect(0, 0, w, h); g.fillStyle = '#8b857a'; g.fillRect(0, h - 32, w, 3);
  g.strokeStyle = '#f5f2ea'; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(22, h - 38); g.lineTo(40, h - 58); g.stroke();
  g.fillStyle = '#ffb868'; const every = Math.max(1, Math.round(N / 60)); st.path.forEach((q, k) => { if (k % every && k !== st.path.length - 1) return; g.beginPath(); g.arc(X(k), Y(Math.max(0, q)), k === st.path.length - 1 ? 11 : 4.5, 0, 7); g.fill(); });
}
const three = () => (tags = W.setTags([['Pull', W.PLACE.pull], ['Speed', W.PLACE.speed], ['Height', W.PLACE.height]]), sums());
const digits = () => String(2 * push() + 1).padStart(3, '0').split('').map(Number);
// The corner of the card, large. The holes are only two millimetres wide.
const closeup = (which, words) => { const c = $('zoom'), g = c.getContext('2d'), s = W.sheet(which); $('close').hidden = false; $('close-words').textContent = words; g.drawImage(s, 0, s.height * 0.2, s.width * 0.128, s.height * 0.8, 0, 0, c.width, c.height); };
const PUNCHED = () => W.card.draw(st.push, 2);

const BEATS = [
  { shot: 'door', light: [0.12, 0.6, 0.12], line: 'What does a computer really do?', more: 'To find out, let’s go back to 1946.', on() { W.wake(0.35); btn('Turn on the lights', async (b) => { b.disabled = true; snd.punch(); snd.room(1); W.lights(1, 0.5, 0.25); W.shot('wide', 4200); W.wake(0.9); say('This is ENIAC. All of these walls are one computer.'); open(); }); } },
  { shot: 'walk', light: [1, 0.5, 0.25], line: 'Forty panels. About 30 tons. No screen. No keyboard.', more: 'So how do you even talk to it? Drag to look around.', on() { W.wake(0.9); open(); } },
  { shot: 'desk', light: [0.5, 0.3, 1], stage: card.in, line: 'You talk to it with paper.', more: 'A gun fires a shell. We want to know where it lands. First the machine must know: how hard is the push?', on() { W.card.show(); W.card.draw([], 0); open(); } },
  { shot: 'card', light: [0.5, 0.3, 1], stage: card.in, line: 'Punch the push into the card. Two digits.', more: 'Watch where each hole goes.', on() {
    W.card.show(); PUNCHED(); let at = st.push[0] < 0 ? 0 : st.push[1] < 0 ? 1 : 2;
    const see = () => { const done = at > 1 && push() > 0; open(done); say(done ? `The machine will never see “${push()}”. It only gets two holes. The number is where the hole is.` : at > 1 ? 'Zero push means no flight. Start again with a bigger number.' : at ? 'Now the second digit.' : 'Pick the first digit.'); };
    keys((d) => { if (at > 1) (at = 0), (st.push = [-1, -1]); st.push[at++] = d; st.fed = false; reset(); snd.punch(); PUNCHED(); closeup(0, 'Close-up'); see(); }); closeup(0, 'Close-up'); see(); } },
  { shot: 'reader', light: [1, 0.4, 0.4], stage: card.in, line: 'Now feed it to the reader.', more: 'Inside, small metal brushes press on the paper. Paper stops electricity. A hole lets it through.', on(id) {
    W.card.show(); PUNCHED(); const b = btn('Feed the card', async () => { b.disabled = true; snd.slide(); await W.card.feed(); if (id !== turn) return; snd.click(); st.fed = true; reset(); show(); say('The paper’s job is over. From here on, your number is electricity.'); open(); }); if (st.fed) open(); } },
  { shot: 'speed', light: [0.55, 0.6, 0.2], stage: card.mid, line: 'There it is. Your number, in light.', more: 'Each column is one digit. Which lamp glows is the number.', on() { reset(); show(); W.number('height', 0); tags = W.setTags([['Read the last two columns', W.PLACE.speed]]); tags[0].b.textContent = push(); open(); } },
  { shot: 'tube', light: [0.35, 0.4, 0.2], stage: card.mid, line: 'Behind the lamps: glass tubes. Let’s open one.', more: 'The hot wire throws out tiny bits of electricity. They fly to the metal plate.', on() {
    W.tube.visible = true; W.charge(false); tags = W.setTags([['Hot wire', W.PLACE.wire], ['Net', W.PLACE.net, 'l'], ['Plate', W.PLACE.plate, 'r']]); let on = false;
    btn('Charge the net', (b) => { on = !on; W.charge(on); snd.click(); b.textContent = on ? 'Take the charge away' : 'Charge the net'; say(on ? 'Pushed back. The switch is off, and no finger touched it.' : 'They pass again. The switch is on.'); open(); }); } },
  { shot: 'boxes', light: [0.7, 0.6, 0.2], stage: card.mid, line: 'Now the flight. It is only adding.', more: 'Speed is added to height. Then the Earth’s pull takes 1 from speed.', on(id) {
    reset(); st.stepped = 0; show(); W.cables(true); three(); let busy = false;
    btn('Do one step', async (b) => { if (busy || st.done) return; busy = true; b.disabled = true; const h = st.h, v = st.v; snd.tick(); await W.beat('speed', Math.min(10, Math.abs(v)), 750); if (id !== turn) return; W.number('height', h + v); await W.beat('pull', 1, 520); if (id !== turn) return; step(); show(); sums(); snd.click(); say(`${minus(h)} + ${minus(v)} = ${minus(st.h)}. Then speed: ${minus(v)} − 1 = ${minus(st.v)}.`); busy = false; b.disabled = st.done; if (++st.stepped > 1 || st.done) open(); }); } },
  { shot: 'run', light: [0.6, 0.8, 0.2], stage: card.mid, line: 'The cables say which box adds into which.', more: 'Nobody has to stand there. So let it go.', on(id) {
    W.cables(true); reset(); show(); three(); $('flight').hidden = false; $('flight-words').textContent = 'step 0'; sky();
    btn('Run it', async (b) => { b.disabled = true; reset(); W.busy(26); snd.room(2); const N = 2 * push() + 1, t0 = performance.now(), ms = Math.min(7000, 1500 + N * 70); let q = 0;
      while (!st.done && id === turn) { await wait(30); const to = Math.min(N, Math.ceil(((performance.now() - t0) / ms) * N)); while (st.n < to && !st.done) step(); show(); sums(); sky(); if (q++ % 3 === 0) snd.tick(); $('flight-words').textContent = `step ${st.n}   height ${st.h}`; }
      W.busy(0); if (id !== turn) return; snd.room(1); say(`It landed after ${N} steps. For the real ENIAC, that much adding took about ${((2 * N) / 5000).toFixed(N < 25 ? 3 : 2)} of a second.`); open(); }); } },
  { shot: 'punch', light: [1, 0.4, 0.4], stage: card.out, line: 'The lamps know the answer. But the general can’t carry a wall.', more: 'So the machine punches a new card.', on(id) { W.answer.draw(digits()); const b = btn('Get the answer', async () => { b.disabled = true; for (let k = 0; k < 3; k++) snd.punch(), await wait(170); await W.answer.out(); if (id !== turn) return; say('Holes in, holes out.'); open(); }); } },
  { shot: 'read', light: [0.9, 0.4, 0.6], stage: card.out, line: 'Your turn to be the reader. After how many steps did it land?', more: "Three columns, one hole in each.", on() {
    W.answer.draw(digits()); W.answer.lift(); closeup(1, 'Close-up'); let got = []; const good = digits(), big = document.createElement('span'); big.className = 'big'; $('do').append(big);  const see = () => (big.textContent = [0, 1, 2].map((k) => got[k] ?? '_').join(' ')); see();
    btn('Show me', () => { got = [...good]; see(); say(`The holes say ${+good.join('')}.`); open(); }, '');
    keys((d) => { if (got.length > 2) got = []; got.push(d); see(); snd.click(); if (got.length < 3) return say(''); const bad = got.findIndex((x, k) => x !== good[k]); if (bad < 0) say(`Yes, ${+good.join('')} steps. You just read it the way they did.`), open(); else say(`Look at column ${bad + 1} again. The small printed digit beside the hole helps.`); });
  } },
  { shot: 'all', light: [0.9, 0.7, 0.8], line: 'That is computing. Something goes in. Small steps change it. Something comes out.', on() { W.wake(0.9); W.busy(5); W.setTags([['1. In', W.PLACE.in], ['2. Steps', W.PLACE.steps], ['3. Out', W.PLACE.out]]); btn('And my phone?', (b) => { b.disabled = true; $('line').textContent = 'The same three things. Your finger goes in. Tiny switches add. Light comes out.'; $('more').textContent = 'Only smaller, and much faster.'; open(); }); } },
  { shot: 'walk', light: [0.7, 0.6, 0.2], line: 'Now the general has a new question.', more: 'The adding takes less than a second. But the cables are wrong for it.', on() { W.cables(true); W.busy(3); btn('Pull out the cables', async (b) => { b.disabled = true; W.busy(0); W.cables(false); snd.click(); W.wake(0); ['pull', 'speed', 'height'].forEach(W.blank); W.lights(0.06, 0.05, 0.25); snd.room(0); $('line').textContent = 'Days of plugging. For less than a second of work.'; $('more').textContent = 'The cables are the steps. What if the steps could go in on a card too?'; $('next').textContent = 'Start again'; open(); }); } },
];

async function go(k) {
  st.at = Math.max(0, Math.min(BEATS.length - 1, k)); const b = BEATS[st.at], id = ++turn;
  W.stop(); W.busy(0); W.tube.visible = false; W.cables(false); W.card.hide(); W.answer.hide(); W.setTags([]); tags = []; $('flight').hidden = $('close').hidden = true;
  $('stagename').textContent = b.stage || ''; $('line').textContent = b.line; $('more').textContent = b.more || ''; $('do').replaceChildren(); $('next').textContent = 'Next'; open(false); $('back').style.visibility = st.at ? '' : 'hidden';
  [...$('strip').children].forEach((i, q) => i.classList.toggle('on', q <= st.at)); $('card').scrollTop = 0;
  if (st.at && st.push.some((d) => d < 0) && st.at > 3) st.push = [3, 7]; // jumped ahead: use an example
  if (st.at > 3 && !st.v && !st.n) reset();
  W.lights(...b.light); b.on(id); W.shot(b.shot);
}
$('strip').innerHTML = BEATS.map(() => '<i></i>').join('');
$('next').onclick = () => (st.at === BEATS.length - 1 ? ((st.push = [-1, -1]), (st.fed = false), go(0)) : go(st.at + 1));
$('back').onclick = () => go(st.at - 1);
$('sound').onclick = () => { const on = snd.toggle(); $('sound').textContent = on ? 'Sound on' : 'Sound off'; $('sound').setAttribute('aria-pressed', on); };

try {
  await document.fonts.ready.catch(() => {}); await document.fonts.load('600 20px "Geist Mono"').catch(() => {});
  W = await makeWorld($('stage'), $('tags'));
  const hot = window.claude?.hot, start = (d) => { if (d?.push) st.push = d.push; go(d?.at ?? (+new URLSearchParams(location.search).get('beat') || 0)); };
  hot?.ready ? hot.ready(start) : start(hot?.data);
  hot?.snapshot?.(() => ({ at: st.at, push: st.push, mine: notes.mine() }));
  if (import.meta.env.DEV) window.dev = { go, st, W };
} catch (e) { console.error(e); $('line').textContent = 'This device could not open the 3D room.'; $('more').textContent = 'The Notes still work. A newer browser, or a computer, should show the room.'; $('back').hidden = $('next').hidden = true; }
