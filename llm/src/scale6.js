// Chapter 6's numbers, all from our own run (scale.json, packed by tools/scale/pack.py from what the PC wrote)
// and from the digit reader (cloud.json, tools/scale/manifold.py). Nothing here is typed in by hand, except the
// Chinchilla formula and Gopher's and Chinchilla's sizes, which are in facts.js.

import RUN from './scale.json';
import CL from './cloud.json';

export const MODELS = RUN.models;
export const SMALL = MODELS[0], BIG = MODELS[6];
const pad = (a, b, w = 24) => a + ' '.repeat(Math.max(1, w - a.length - b.length)) + b;
const pc = (p) => (p >= 0.995 ? '99%' : p < 0.01 ? '<1%' : Math.round(p * 100) + '%');
const word = (t) => t.replace(/^[\sĠ▁]+/, '').toUpperCase() || '(SPACE)';

// ---------------------------------------------------------------- bets
export const BETS = RUN.bets;
export const betLines = (prompt, m, head) => [[head, 'dim'], ...BETS[prompt][m].slice(0, 5).map(([t, p]) => pad(word(t), pc(p)))];

// ---------------------------------------------------------------- reading a story
// Per word: [text, surprise]. The note says what a reader sees, worked out from the numbers.
export const READ = { 1: RUN.read['1'], 4: RUN.read['4'], 7: RUN.read['7'] };
{
  const r = READ[4], avg = (a) => a.reduce((s, [, l]) => s + l, 0) / a.length, tops = [...r].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([t]) => t.trim()).filter((t) => /\w/.test(t));
  const names = r.map(([t], i) => [t.trim(), i]).filter(([t]) => /^[A-Z][a-z]+$/.test(t) && !['Once', 'One', 'She', 'He', 'The', 'They', 'It', 'But', 'Then', 'When', 'So'].includes(t));
  const twice = names.find(([t], i) => names.findIndex(([u]) => u === t) !== i);
  let note = `Fewer red words. On average, ${avg(READ[1]).toFixed(1)} became ${avg(r).toFixed(1)}.`;
  if (twice) {
    const first = r[names.find(([t]) => t === twice[0])[1]][1], again = r[twice[1]][1];
    if (first > 2 * again) note = `Most surprising: “${tops[0]}”. And “${twice[0]}” the second time? ${again < 0.3 ? 'Almost no surprise.' : 'Much less surprise.'}`;
  }
  READ.note = note;
}

// ---------------------------------------------------------------- the fit, and the envelope
const at = new Date(RUN.fit.at), start = new Date(RUN.start7), mins = Math.max(1, Math.round((start - at) / 60000));
const pred = RUN.fit.pred, real = BIG.loss, off = Math.abs(real - pred) / real;
export const when = (iso) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
export const FIT = {
  ...RUN.fit, plain: RUN.fit.plain, real, pred, off, hit: off < 0.03,
  gap: mins < 120 ? `${mins} minute${mins > 1 ? 's' : ''}` : `${Math.round(mins / 60)} hours`,
  card: [['MODEL 7 · ITS SCORE', 34, undefined, '#7a6f62'], [pred.toFixed(3), 150], [`written ${when(RUN.fit.at)}`, 30, undefined, '#7a6f62']],
  verdict: `Guessed ${pred.toFixed(3)}. Real: ${real.toFixed(3)}. Off by ${(off * 100).toFixed(1)}%.`,
  after: off < 0.03
    ? 'Same trick as GPT-4. One home computer. Six small machines knew the seventh\'s score.'
    : 'So the line missed. Six tiny dots are a shaky ruler. GPT-4\'s team had far more, and still worried.',
};

// ---------------------------------------------------------------- compute
// A petaflop: 33 cards of 2020, a thousand million million sums a second. Our biggest machine, on that cart:
const secs = BIG.C / 1e15;
export const PFDAY = { ours: secs < 120 ? `${Math.round(secs)} seconds` : secs < 7200 ? `${Math.round(secs / 60)} minutes` : `${(secs / 3600).toFixed(1)} hours` };

// ---------------------------------------------------------------- Gopher and Chinchilla (Hoffmann et al. 2022, facts.js)
export const chin = (N, D) => 1.69 + 406.4 / N ** 0.34 + 410.7 / D ** 0.28;
const G = { N: 280e9, D: 300e9 };
export const GOPHER = {
  ...G, score: chin(G.N, G.D),
  lines: (won) => [['SAME MONEY', 'dim'], 'GOPHER      280 BILLION', 'CHINCHILLA   70 BILLION', '', won ? ['WINNER     CHINCHILLA', 'teal'] : 'WINNER               ?'],
  beats: (N, D) => chin(N, D) < chin(G.N, G.D) - 0.0005 && N * D <= G.N * G.D * 1.0001,
};

// ---------------------------------------------------------------- who is who
const NM = RUN.names, [nq, na] = NM.example;
const others = [...new Set((nq.match(/\b[A-Z][a-z]+\b/g) || []).filter((t) => !['One', 'The', 'Once', 'They'].includes(t)))];
export const NAMES = {
  ...NM, n: NM.n,
  opts: [...new Set([...others, na])].slice(0, 3),
  question: [['WHO IS IT?', 'dim'], '', ...nq.toUpperCase().match(/.{1,24}(\s|$)/g).map((l) => l.trim()).slice(0, 3), '...'],
  lines: (on) => [['MACHINE  RIGHT', 'dim'], ...[0, 1, 2, 3].map((i) => {
    const a = `${i + 1}  ${on ? pc(NM.right[i]).padStart(4) : '   ?'}`, j = i + 4;
    return j < 7 ? pad(a, `${j + 1}  ${on ? pc(NM.right[j]).padStart(4) : '   ?'}`, 20) : a;
  })],
};
{
  const r = NM.right, jumps = r.slice(1).map((v, i) => v - r[i]), big = Math.max(...jumps), k = jumps.indexOf(big);
  NAMES.say = big > 0.25
    ? `Machine 1: ${pc(r[0])}. Then, between machine ${k + 1} and ${k + 2}, a jump: ${pc(r[k])} to ${pc(r[k + 1])}.`
    : `Machine 1: ${pc(r[0])}. Machine 7: ${pc(r[6])}. Step by step, no sudden jump.`;
}

// ---------------------------------------------------------------- the digit reader
export const CLOUD = { ...CL, far: Math.round(CL.random[0] / CL.random[1]) };
export const DEV = !!RUN.dev;
export const RUN_WRITES = RUN.writes;
