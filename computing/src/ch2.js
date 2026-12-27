// Chapter 2: the Manchester Baby, 1948. What to do ("add") goes inside the machine, by buttons, next to the numbers.
// Told with three words only: input, process, output. Made simpler than the record; see the "What is real" page.
import * as snd from './sound.js';
import { act, choose, done, hint, idea, notebook, pad, panel, say } from './ui.js';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const TAKE = 1, ADD = 3, PUT = 4, AWAY = 5, STOP = 7;
const enc = (order, row) => (order << 13) | row;
const s = { a: -1, b: -1, op: '', changed: false, ran: false, seen: false, mem: new Uint32Array(32) };
let W, D, F;
const other = (o) => (o === 'add' ? 'take away' : 'add');
const op = () => (s.changed ? other(s.op) : s.op);
// Taking away goes bigger first, so what went in matches what happens.
const order = () => { if (op() === 'take away' && s.a < s.b) { [s.a, s.b] = [s.b, s.a]; return true; } };
const sumText = () => (op() === 'add' ? `${s.a} + ${s.b}` : `${s.a} − ${s.b}`);
const answer = () => (op() === 'add' ? s.a + s.b : s.a - s.b);
// What the little screen holds: the steps in lines 1 to 4, the two numbers, and the answer once it has run.
function build() {
  s.mem.fill(0); if (s.a >= 0) s.mem[10] = s.a; if (s.b >= 0) s.mem[11] = s.b; if (s.ran) s.mem[12] = answer();
  if (s.op) [enc(TAKE, 10), enc(op() === 'add' ? ADD : AWAY, 11), enc(PUT, 12), enc(STOP, 0)].forEach((v, k) => (s.mem[1 + k] = v));
}
const show = (mark = -1) => { build(); W.screen.set(s.mem, mark); };

// The strip that stays all chapter: input, process, output, with the real values. One box is lit.
function flow(on) {
  const p = panel('Input, process, output'), box = document.createElement('div'); box.className = 'flow'; p.append(box);
  F = (now = on, say = {}) => {
    const rows = [['Input', 'what you give', say.inp ?? (s.a < 0 ? '?' : s.b < 0 ? `${s.a}, ?` : `${s.a}, ${s.b}, ${op() || '?'}`)], ['Process', 'what the machine does', say.proc ?? (s.ran ? sumText() : '?')], ['Output', 'what you get', say.out ?? (s.seen ? answer() : '?')]];
    box.innerHTML = rows.map(([k, d, v], i) => `<div class="fl${i === now ? ' on' : ''}"><div><b>${k}</b><span>${d}</span></div><i>${v}</i></div>`).join('');
  };
  F();
}
// One line of the screen, enlarged. Only to look at, not to read.
function dots(v) {
  const c = document.createElement('canvas'); c.width = 640; c.height = 70; c.className = 'rowview';
  c.paint = (v) => { const g = c.getContext('2d'); g.fillStyle = '#04110b'; g.fillRect(0, 0, 640, 70);
    for (let k = 0; k < 16; k++) { const one = (v >>> k) & 1, x = 20 + k * 37.5 + 19; g.fillStyle = one ? '#b9ffd9' : '#58b890'; one ? g.fillRect(x - 14, 31, 28, 8) : g.fillRect(x - 4, 31, 8, 8); } };
  c.paint(v); return c;
}
const label = (t) => { const e = document.createElement('div'); e.className = 'rowname'; e.innerHTML = t; return e; };

const IN = 'Input · what you give', PR = 'Process · what the machine does', OUT = 'Output · what you get';
const SCENES = [
  { shot: 'door', light: [0.1, 0.3, 0], line: 'ENIAC’s problem: a new question meant days of moving cables.', more: 'Manchester, 1948. A much smaller machine tries another way.', on() {
    act('Turn on the lights', () => { snd.punch(); snd.room(1); W.lights(1, 0.6, 0); W.shot('wide', 4200); say('They call it **the Baby**. About 550 glass tubes. ENIAC had 18,000.'); done(); }); } },
  { shot: 'racks', light: [1, 0.6, 0.8], line: 'Every computer has three parts. Find them here.', more: 'Input: what you give. Process: what the machine does. Output: what you get.', on() { show(); flow(-1);
    W.setTags([['1. Input: the buttons', W.PLACE.buttons], ['2. Process: the glass tubes', W.PLACE.valves], ['3. Output: the small screen', W.PLACE.screen]]); done(); } },
  { shot: 'buttons', light: [0.8, 0.5, 0.8], stage: IN, line: 'Remember the card? A hole let electricity through. Here, a pressed button does the same.', more: 'So pressing buttons is making holes, without paper. Give two numbers now.', on() {
    let at = s.a < 0 ? 0 : s.b < 0 ? 1 : 2; show(); flow(0);
    let swapped; const fin = () => { say(`Your input: **${s.a}, ${s.b}, ${s.op}**. ${swapped ? 'Bigger number first, so it can take away.' : 'Each one went in as a pattern of on and off.'}`, `On ENIAC, “${s.op}” was days of cables. Here it is a few buttons.`); notebook.add(1, `**Input:** ${s.a}, ${s.b} and “${s.op}”. All by buttons.`); done(); };
    const ask = () => { hint('Your turn: what should it do?'); say('Good. Now tell it what to do with them.');
      ['Add', 'Take away'].forEach((t) => act(t, () => { s.op = t.toLowerCase(); s.ran = s.seen = s.changed = false; swapped = order(); snd.punch(); show(); F(); document.querySelectorAll('#acts button').forEach((b) => b.remove()); fin(); }, { quiet: t !== 'Add' })); };
    const p = panel('The buttons', 'Our shortcut. The real Baby had no digit buttons, only on and off.'), row = dots(0), cap = label('Your number on the glass: dash = hole, dot = no hole'); p.append(pad((d) => { if (at > 1) return; at++ ? (s.b = d) : (s.a = d); snd.click(); show(); F(); row.paint(d); at > 1 ? ask() : say(`**${s.a}** is now a pattern of dashes and dots on the glass. Like holes on a card, but in light.`, 'Now the second number.'); })); p.querySelector('.pad').before(cap, row);
    if (at > 1 && s.op) fin(); else if (at > 1) ask(); else hint('Your turn: two numbers'); } },
  { shot: 'racks', light: [0.8, 0.7, 0.8], stage: PR, line: 'Now the machine works alone. You only press Run.', more: 'Watch the glass tubes. That is where the work happens.', on(id) { show(); flow(1);
    act('Run', async (b) => { b.remove(); snd.punch(); W.lights(0.6, 1, 0.8);
      const told = [`It takes **${s.a}**.`, `It ${op() === 'add' ? 'adds' : 'takes away'} **${s.b}**.`, 'It keeps the answer inside.'], shown = [String(s.a), sumText(), sumText()];
      for (let k = 0; k < 3; k++) { say(told[k]); F(1, { proc: shown[k] }); snd.tick(); await wait(1400); if (!D.alive(id)) return; }
      s.ran = true; show(); F(); W.lights(0.8, 0.7, 0.8); say(`Done. **${sumText()}**, worked out by electricity in glass tubes.`, 'No human touched it after Run. The answer is inside. Now go and get it.'); notebook.add(2, `**Process:** the machine works out ${sumText()}, alone.`); done(); }); } },
  { shot: 'screen', light: [0.35, 0.5, 1], stage: OUT, line: 'Your output is on this small screen.', more: 'The screen is a card made of light. Dash = hole. Dot = no hole. The bright line is your answer.', on() { show(12); flow(2);
    act('What does it say?', () => { s.seen = true; F(); snd.click(); say(`It says **${answer()}**. ${sumText()} = ${answer()}.`, 'Input by buttons. Process in tubes. Output on a screen. That is the whole machine.'); notebook.add(3, `**Output:** ${answer()}, as dots and dashes on a screen.`); done(); }); } },
  { shot: 'desk', light: [0.5, 0.5, 1], stage: 'A new question', on() { show(); flow(0); const o = other(s.op);
    choose(`Now a new question: not “${s.op}”, but “${o}”. On ENIAC that meant days of cables. What must change here?`, ['Every cable', 'The whole machine', `Only the word “${s.op}”`], 2, `Only “${s.op}”. It becomes “${o}”. Nothing else.`, () => D.next(), () => D.back()); } },
  { shot: 'buttons', light: [0.8, 0.6, 0.8], stage: 'A new question', line: 'Change only that. Then run it again.', more: 'Same numbers. Same machine. New question.', on(id) { show(); flow(0); const o = other(s.op);
    act(`Change “${s.op}” to “${o}”`, (b) => { b.remove(); s.changed = true; s.ran = s.seen = false; const sw = order(); snd.punch(); show(); F(0); say(`Your input is now **${s.a}, ${s.b}, ${o}**. No cable moved.`, sw ? 'Bigger number first, so it can take away.' : '');
      act('Run', async (b) => { b.remove(); W.lights(0.6, 1, 0.8); F(1, { proc: String(s.a) }); snd.tick(); await wait(1100); if (!D.alive(id)) return; F(1, { proc: sumText() }); snd.tick(); await wait(1300); if (!D.alive(id)) return; s.ran = s.seen = true; show(12); F(2); W.lights(0.8, 0.6, 0.8);
        say(`**${sumText()} = ${answer()}**. A new question, in seconds. Not days.`, 'Why? “What to do” now lives [[stored|inside the machine]], next to your numbers.'); notebook.add(4, '**The new idea:** “what to do” goes in by buttons, like the numbers. No cables.'); done(); idea('stored', 'What to do lives inside'); }); }); } },
  { shot: 'buttons', light: [0.6, 0.5, 1], stage: 'Bottleneck 1 · the input', on() { show(2); flow(0); say(`We made it easy for you. In 1948 there was no “${op()}” button.`, 'People put it in as dots and dashes, one switch at a time. Now let one finger slip.');
    const p = panel(`How “${op()}” really goes in`, 'A dot or a dash for every button.'), v = dots(s.mem[2]), l = label(`This means: <b>${op()}</b>`); p.append(l, v);
    act('Slip on one button', () => { const bad = s.mem[2] ^ ((op() === 'add' ? 4 : 2) << 13); v.paint(bad); W.screen.set(Object.assign(s.mem.slice(), { 2: bad }), 2); l.innerHTML = 'This now means: <b>stop</b>'; snd.click(); F(0, { inp: `${s.a}, ${s.b}, stop`, proc: 'it stops', out: 'nothing' });
      say('One dot became a dash. Now it means **stop**. The machine stops, and never tells you why.', 'Giving input was slow, and easy to get wrong.'); notebook.add(5, '**Bottleneck 1:** input is dots and dashes. One slip breaks it.'); done(); }); } },
  { shot: 'racks', light: [0.6, 0.9, 0.5], stage: 'Bottleneck 2 · the process', on() { show();
    choose('The Baby’s first real question needed 3.5 million small steps. How long did the process take?', ['Under a second', 'About a minute', '52 minutes'], 2, '52 minutes. About 1,100 steps a second, on 550 hot glass tubes that still burn out.', () => D.next(), () => D.back()); } },
  { shot: 'screen', light: [0.35, 0.5, 1], stage: 'Bottleneck 3 · the memory', line: 'This screen is also where the machine keeps things. 32 lines. That is all.', more: 'Your numbers, “what to do” and the answer must all fit. And the dots fade, so it must draw them again and again.', on() {
    show(); flow(-1); notebook.add(6, '**Bottleneck 2:** the process is slow. About 1,100 steps a second, on tubes that burn out.');
    act('Stop drawing them again', () => { W.screen.fade(); snd.room(0); F(-1, { inp: 'gone', proc: 'gone', out: 'gone' }); say('Gone. Your numbers, and what to do with them.', 'A dot lasts about a fifth of a second.'); notebook.add(7, '**Bottleneck 3:** it can keep only 32 lines, and they fade.'); done(); }); } },
  { shot: 'door', light: [0.25, 0.5, 0.6], stage: 'The three bottlenecks', line: 'The Baby fixed ENIAC’s cables. Then it hit [[walls2|three new problems]].', more: 'Input in dots and dashes. A slow, hot process. A tiny memory that fades. The next chapter starts at the first one.', on() { show(); flow(-1); done(); idea('walls2', 'The Baby’s three bottlenecks'); } },
];

export default {
  title: 'The steps go inside', cover: 'Steps inside', kicker: 'Manchester, 1948', log: 'Buttons in, glass tubes work, a screen out.', minutes: 8,
  load: () => import('./world2.js').then((m) => m.makeBaby),
  start(world, director) { W = world; D = director; return SCENES; },
  // Before every scene: everything as it would be if you had played up to here.
  clear(k) {
    if (k > 2 && (s.a < 0 || s.b < 0 || !s.op)) (s.a = 7), (s.b = 5), (s.op = 'add'); // jumped ahead: use an example
    s.changed = k > 6; s.ran = k > 3 && k !== 6; s.seen = k > 4 && k !== 6; if (k > 2) order();
  },
  restart() { s.a = s.b = -1; s.op = ''; },
  keep: () => ({ a: s.a, b: s.b, op: s.op }),
  restore(d) { if (d?.a >= 0 && d?.b >= 0 && d.op) (s.a = d.a), (s.b = d.b), (s.op = d.op); },
};
