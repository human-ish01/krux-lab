// Chapter 2: the Manchester Baby, 1948. The steps go inside the machine, as numbers.
// Made simpler than the record: the real Baby had seven orders and could only take away. See the "What is real" page.
import * as snd from './sound.js';
import { act, choose, done, hint, idea, notebook, pad, panel, readout, say } from './ui.js';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const JUMP = 0, TAKE = 1, ADD = 2, AWAY = 3, PUT = 4, STOP = 7;
// One row, the way the Baby kept a step: the first marks say which row, marks 14 to 16 say which order.
const enc = (order, row) => (order << 13) | row;
const words = (v) => { const r = v & 31; return { [JUMP]: 'jump to another row', [TAKE]: `take row ${r}`, [ADD]: `add row ${r}`, [AWAY]: `take away row ${r}`, [PUT]: `put it in row ${r}`, [STOP]: 'stop' }[(v >>> 13) & 7] || 'nothing it knows'; };
const s = { a: -1, b: -1, keyed: 0, sub: false, mem: new Uint32Array(32), ptr: 1, hold: 0 };
let W, D;
const big = () => (s.a >= s.b ? 10 : 11), small = () => (s.a >= s.b ? 11 : 10);
const sum = () => s.a + s.b, diff = () => Math.abs(s.a - s.b);
const steps = () => [enc(TAKE, big()), enc(s.sub ? AWAY : ADD, small()), enc(PUT, 12), enc(STOP, 0)];
function build(answer = 0) {
  s.mem.fill(0); if (s.a >= 0) s.mem[10] = s.a; if (s.b >= 0) s.mem[11] = s.b; s.mem[12] = answer;
  steps().slice(0, s.keyed).forEach((v, k) => (s.mem[1 + k] = v));
}
const show = (mark = -1) => W.screen.set(s.mem, mark);
// Does the row the pointer stands on, whatever is in it.
function step() {
  const at = s.ptr, v = s.mem[at], r = v & 31, order = (v >>> 13) & 7; let told = `Row ${at} says: ${words(v)}.`;
  if (order === TAKE) { s.hold = s.mem[r]; told += ` The machine now holds **${s.hold}**.`; }
  else if (order === ADD) { told += ` ${s.hold} + ${s.mem[r]} = **${s.hold + s.mem[r]}**.`; s.hold += s.mem[r]; }
  else if (order === AWAY) { told += ` ${s.hold} − ${s.mem[r]} = **${s.hold - s.mem[r]}**.`; s.hold -= s.mem[r]; }
  else if (order === PUT) { s.mem[r] = s.hold; told += ` Watch row ${r} change.`; }
  if (order === JUMP) s.ptr = s.mem[r] & 31; else if (order !== STOP) s.ptr = at + 1;
  return { at, told, stop: order === STOP };
}

// One row, enlarged: sixteen of its marks, with what they are worth or what they mean.
function rowView(v, kind, small) {
  const c = document.createElement('canvas'); c.width = 640; c.height = small ? 62 : 150; c.className = 'rowview';
  // a number: its first eight marks. A step: marks 1 to 5, a gap, then marks 14 to 16.
  const cols = kind === 'num' ? [0, 1, 2, 3, 4, 5, 6, 7] : [0, 1, 2, 3, 4, -1, 13, 14, 15], w = 600 / cols.length, x0 = 20;
  c.paint = (v) => {
    const g = c.getContext('2d'); g.fillStyle = '#04110b'; g.fillRect(0, 0, 640, 150); if (small) g.translate(0, -44); g.textAlign = 'center';
    cols.forEach((k, i) => {
      const x = x0 + i * w + w / 2; g.font = '600 30px "Geist Mono", monospace';
      if (k < 0) { g.fillStyle = '#3f7d64'; g.fillText('···', x, 86); return; }
      const one = (v >>> k) & 1; g.fillStyle = one ? '#b9ffd9' : '#58b890'; one ? g.fillRect(x - 24, 70, 48, 11) : g.fillRect(x - 5, 70, 11, 11);
      if (kind === 'num' && k < 5) g.fillText(1 << k, x, 44);
    });
    if (small) return g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = '#8fd9b6'; g.font = '500 25px Geist, sans-serif';
    const brace = (a, b, t) => { g.fillRect(x0 + a * w + 8, 104, (b - a) * w - 16, 3); g.fillText(t, x0 + ((a + b) / 2) * w, 136); };
    if (kind === 'num') brace(0, 5, 'the number above each mark'); else { brace(0, 5, 'which row'); brace(6, 9, 'what to do'); }
  };
  c.paint(v); return c;
}
const label = (t) => { const e = document.createElement('div'); e.className = 'rowname'; e.innerHTML = t; return e; };
// The steps, in marks and in words, as far as they are keyed in.
function listSteps(p) {
  p.querySelectorAll('.rowname, .rowview').forEach((e) => e.remove());
  for (let k = 0; k < s.keyed; k++) p.append(label(`Row ${k + 1}: <b>${words(s.mem[1 + k])}</b>`), rowView(s.mem[1 + k], 'step', true));
}

const SCENES = [
  { shot: 'door', light: [0.1, 0.3, 0], line: 'ENIAC hit a wall: a new question meant days of cables.', more: 'Manchester, 1948. A much smaller machine tries another way.', on() {
    act('Turn on the lights', () => { snd.punch(); snd.room(1); W.lights(1, 0.6, 0); W.shot('wide', 4200); say('They call it **the Baby**. About 550 glass tubes. ENIAC had 18,000.'); done(); }); } },
  { shot: 'desk', light: [1, 0.6, 0.6], line: 'Look for two things: a small round screen, and a block of buttons.', more: 'Everything you give goes in by the buttons. Everything you get shows on the screen. Drag to look around.', on() { show(); W.setTags([['The screen', W.PLACE.screen], ['The buttons', W.PLACE.buttons]]); done(); } },
  { shot: 'screen', light: [0.35, 0.5, 1], stage: 'In', line: 'This screen is the memory. 32 rows of marks.', more: 'A short dot means 0. A long dash means 1. Each row holds one thing. Right now, every row is empty.', on() { show(); done(); } },
  { shot: 'screen', light: [0.35, 0.5, 1], stage: 'In', line: 'Give it two numbers. One digit each.', more: 'Each number becomes dots and dashes in its own row.', on() {
    let at = s.a < 0 ? 0 : s.b < 0 ? 1 : 2;
    const p = panel('Your numbers', 'Rows 10 and 11 of the screen, enlarged.'), va = rowView(Math.max(0, s.a), 'num'), vb = rowView(Math.max(0, s.b), 'num');
    const see = (first) => { const ok = at > 1; done(ok); va.paint(Math.max(0, s.a)); vb.paint(Math.max(0, s.b)); build(); show(at ? (at > 1 ? 11 : 10) : -1);
      if (ok) { say(`You gave **${s.a}** and **${s.b}**. Above each mark is a number: 1, 2, 4, 8. [[marks|Add the numbers above the long dashes]], and you get yours.`); idea('marks', 'A number as dots and dashes'); }
      else { hint(at ? 'Your turn: the second number' : 'Your turn: the first number'); if (at && !first) say('That is row 10. Now the second number, for row 11.'); } };
    p.append(label('Row 10'), va, label('Row 11'), vb, pad((d) => { if (at > 1) (at = 0), (s.a = s.b = -1); at++ ? (s.b = d) : (s.a = d); s.keyed = 0; snd.click(); see(); })); see(true); } },
  { shot: 'desk', light: [0.5, 0.5, 1], stage: 'In', line: 'Now the new part. Give it the steps, the same way.', more: 'No cables. Each step is put into a row, as dots and dashes.', on() {
    const p = panel('The steps', 'First marks: which row. Last three: what to do.'); hint('Your turn: put in four steps');
    act('Put in a step', (b) => { s.keyed++; build(); show(s.keyed); listSteps(p); snd.punch(); p.scrollIntoView?.({ block: 'end' });
      if (s.keyed < 4) return say(`Row ${s.keyed} now says: **${words(s.mem[s.keyed])}**.`);
      b.remove(); say('Steps and numbers sit in the same glass. **Both are only marks.**'); notebook.add(1, '**You give:** two numbers and four steps. All as marks, by buttons.'); done(); W.shot('screen', 1600); idea('stored', 'Steps are numbers too'); }, { again: true }); } },
  { shot: 'screen', light: [0.35, 0.5, 1], stage: 'Inside', line: 'Inside is a pointer, like a finger on a line. It starts at row 1.', more: 'The machine reads that row as a step, does it, and moves down one row.', on() {
    s.ptr = 1; s.hold = 0; show(1);
    const p = panel('Inside', 'The bright row is where the pointer stands.'), r = readout(['Pointer on', 'It holds', 'Row 12']), v12 = rowView(s.mem[12], 'num'), paint = () => { r.set('row ' + s.ptr, s.hold, s.mem[12]); v12.paint(s.mem[12]); }; p.append(r.el, label('Row 12, enlarged'), v12); paint();
    act('Do one step', (b) => { const t = step(); snd.tick(); show(t.stop ? t.at : s.ptr); paint(); say(t.told); if (!t.stop) return; b.remove(); notebook.add(2, '**The machine does:** read a row, do it, move down one row.'); done(); }, { again: true }); } },
  { shot: 'screen', light: [0.35, 0.5, 1], stage: 'Out', line: 'You get the answer on the same screen, in row 12.', more: 'Add the numbers above the long dashes.', on() {
    show(12); let got = []; const good = String(sum()).split('').map(Number), bigNum = document.createElement('div'); bigNum.className = 'big';
    const see = () => (bigNum.textContent = good.map((_, k) => got[k] ?? '_').join(' ')), yes = (t) => { say(t); notebook.add(3, `**You get:** marks in row 12. They say ${sum()}.`); done(); };
    const p = panel('Row 12', 'Enlarged, with a number above each mark.'); p.append(bigNum, rowView(sum(), 'num'), pad((d) => { if (got.length >= good.length) got = []; got.push(d); see(); snd.click(); if (got.length < good.length) return; got.join('') === good.join('') ? yes(`Yes, **${sum()}**. ${s.a} + ${s.b}. You read the machine’s own marks.`) : say('Not yet. Add only the numbers above the long dashes.'); }));
    see(); hint('Your turn: type what row 12 says'); act('Show me', () => { got = [...good]; see(); yes(`Row 12 says **${sum()}**.`); }, { quiet: true }); } },
  { shot: 'desk', light: [0.5, 0.5, 1], stage: 'A new question', on() { show();
    choose('Now a new question: not add, but take away. On ENIAC that meant days of cables. What must change here?', ['Every cable', 'All four steps', 'One row'], 2, 'One row. Row 2 changes from “add” to “take away”.', () => D.next(), () => D.back()); } },
  { shot: 'desk', light: [0.5, 0.5, 1], stage: 'A new question', line: 'Change one row. Then run it again.', more: 'Row 2: “add” becomes “take away”. Only a few marks flip.', on(id) {
    show(2); const p = panel('The steps', 'Watch the last three marks of row 2.'); listSteps(p);
    act('Change row 2', (b) => { s.sub = true; build(sum()); show(2); listSteps(p); snd.punch(); say('Row 2 now says: **take away**. No cable moved.'); b.remove();
      act('Run it', async (b) => { b.disabled = true; s.ptr = 1; s.hold = 0;
        for (;;) { const t = step(); show(t.at); snd.tick(); await wait(700); if (!D.alive(id)) return; if (t.stop) break; }
        say(`${Math.max(s.a, s.b)} − ${Math.min(s.a, s.b)} = **${diff()}**. Row 12 holds the new answer.`, 'A new question, in seconds. Wall 1 from ENIAC is broken.'); notebook.add(4, '**New question:** change the marks, not the cables. Seconds, not days.'); done(); }); }); } },
  { shot: 'screen', light: [0.35, 0.5, 1], stage: 'One strange thing', on() { show();
    choose('A row of marks can be a step or a number. How does the machine tell which is which?', ['Steps have a special mark', 'It cannot. It trusts the pointer', 'A human tells it each time'], 1, 'It cannot tell. Whatever row the pointer stands on, it reads as a step.', () => D.next(), () => D.back()); } },
  { shot: 'screen', light: [0.35, 0.5, 1], stage: 'One strange thing', line: 'Let’s prove it. Put the pointer on row 10. That row is your number.', more: 'Then let the machine read it as a step.', on() {
    show(1); act('Point at row 10', (b) => { s.ptr = 10; show(10); snd.click(); b.remove();
      act('Do one step', () => { const n = s.mem[10], t = step(); show(s.ptr); snd.tick(); say(`It read your number ${n} as a step. To the machine, those marks say “${words(n)}”. ${s.ptr === 10 ? 'The pointer jumped, and landed on row 10 again.' : `The pointer flew off to row ${s.ptr}.`}`, 'Same marks. Number or step? Only the pointer decides.'); notebook.add(5, 'Steps and numbers look the same. **Only the pointer decides.**'); done(); }); }); } },
  { shot: 'racks', light: [1, 0.6, 0.8], line: 'That is the [[stored|stored program]]. The steps live inside, as numbers.', more: 'You give numbers and steps. The machine reads a step, does it, moves on. You get marks on a screen.', on() { show();
    W.setTags([['1. You give', W.PLACE.buttons, 'l'], ['2. Machine does', W.PLACE.valves], ['3. You get', W.PLACE.screen, 'l']]);
    act('And my laptop?', () => { say('The same today. An app is a long list of steps, kept as numbers. Opening it copies them into memory.', 'Then a pointer walks down the list.'); done(); }); } },
  { shot: 'buttons', light: [0.6, 0.5, 1], stage: 'Bottleneck 1', line: 'But look how you gave the steps. Mark by mark, in dots and dashes.', more: 'The first real program was 17 rows of this. Now let one finger slip.', on() {
    show(2); const p = panel('Row 2', 'The last three marks say what to do.'), v = rowView(s.mem[2], 'step'), l = label(`Row 2: <b>${words(s.mem[2])}</b>`); p.append(l, v);
    act('Flip one mark', () => { s.mem[2] ^= 4 << 13; show(2); v.paint(s.mem[2]); l.innerHTML = `Row 2: <b>${words(s.mem[2])}</b>`; snd.click(); say('One mark flipped. Row 2 now says **stop**. The machine will stop there and never tell you why.', 'Humans had to think in dots and dashes.'); notebook.add(6, '**Bottleneck 1:** humans must speak in marks. One slip breaks it.'); done(); }); } },
  { shot: 'racks', light: [0.6, 0.9, 0.5], stage: 'Bottleneck 2', on() { show();
    choose('The Baby’s first real program needed 3.5 million steps. How long did that take?', ['Under a second', 'About a minute', '52 minutes'], 2, '52 minutes. About 1,100 steps a second, on 550 hot glass tubes that still burn out.', () => D.next(), () => D.back()); } },
  { shot: 'screen', light: [0.35, 0.5, 1], stage: 'Bottleneck 3', line: 'And the memory: 32 rows. That is all of it.', more: 'Steps and numbers must share them. And the marks fade fast, so the machine redraws them all the time.', on() {
    show(); notebook.add(7, '**Bottleneck 2:** about 1,100 steps a second, on tubes that burn out.');
    act('Stop redrawing', () => { W.screen.fade(); snd.room(0); say('Gone. Every number and every step.', 'A mark lasts about a fifth of a second. So the Baby must redraw all of them, again and again.'); notebook.add(8, '**Bottleneck 3:** only 32 rows, and they fade.'); done(); }); } },
  { shot: 'door', light: [0.25, 0.5, 0.6], stage: 'The three bottlenecks', line: 'The Baby broke one wall. Then it hit [[walls2|three new ones]].', more: 'Speaking in marks. Slow, hot tubes. A tiny memory that fades. The next chapter starts at the first one.', on() { show(); done(); idea('walls2', 'The Baby’s three bottlenecks'); } },
];

export default {
  title: 'The steps go inside', cover: 'Steps inside', kicker: 'Manchester, 1948', log: 'Buttons in, marks on glass, marks out.', minutes: 13,
  load: () => import('./world2.js').then((m) => m.makeBaby),
  start(world, director) { W = world; D = director; return SCENES; },
  // Before every scene: the memory as it would be if you had played up to here.
  clear(k) {
    if (k > 3 && (s.a < 0 || s.b < 0)) (s.a = 7), (s.b = 5); // jumped ahead: use an example
    s.keyed = k > 4 ? 4 : 0; s.sub = k > 8; s.ptr = 1; s.hold = 0;
    build(k < 6 ? 0 : k > 8 ? diff() : sum());
  },
  restart() { s.a = s.b = -1; },
  keep: () => ({ a: s.a, b: s.b }),
  restore(d) { if (d?.a >= 0 && d?.b >= 0) (s.a = d.a), (s.b = d.b); },
};
