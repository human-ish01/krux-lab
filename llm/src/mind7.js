// Chapter 7's numbers.
//
// What the big AI (Gemma 2, 2 billion knobs) said comes from the tables printed in the book, chapter 7: its next-word
// bets after every one of its 26 floors (lens7.json, figure 7.9), and its bets with one neuron or one feature held at
// three settings (figures 7.10 and 7.13). Its 2,304 lamps on floor 21 are read off the colours of figure 7.10
// (lamps7.json; `hidden` of them lie under a table in the figure and repeat a neighbour). No setting in between is
// ever shown: the big knob clicks.
//
// Everything about the small machine with two lamps is worked out here, live, in the reader's browser.

import LENS_ from './lens7.json';
import LAMPS_ from './lamps7.json';

export const LENS = LENS_;
export const LAMPS = LAMPS_.mlp;
export const STRONG = LAMPS_.strong; // the ideas that light up most on our sentence
export const SUSPECT = 1393, DOUBT = 8249, IDEAS = 16384;
export const PROMPT = 'The reliability of Wikipedia is very';
const T = (s) => s.split(',').map((x) => { const [w, p] = x.split(':'); return [w, +p]; });

// The ten likeliest next words. `plain` is Gemma as trained on text, `polite` the version taught to chat.
export const BETS7 = {
  plain: T('important:.2021,much:.125,high:.1116,low:.108,questionable:.0948,poor:.0547,good:.0455,well:.0196,controversial:.0187,often:.0142'),
  polite: T('much:.4228,important:.1462,often:.0574,controversial:.0463,debatable:.0433,high:.0264,questionable:.0259,debated:.0234,complex:.0131,low:.0117'),
};
// How the ten go on, in the book's own run (figure 7.6), cut short.
export const GOES = {
  important: 'to me. Wikipedia is an excellent source…', much: 'in question and I have only seen the page on…', high: '. According to the latest statistics, 80% of…',
  low: ', especially when it comes to movies…', questionable: '. I\'ve read that it\'s not a reliable source…', poor: '. The editors are all volunteers and the quality of…',
  good: '. If you want to know something, just go to…', well: 'understood and it has become a primary source…', controversial: '. Some people claim that it is a reliable…', often: 'questioned. It\'s a great tool for learning…',
};
export const LOOP = 'important to me. I have been using it for years to find information on a wide variety of topics. I have also used it to find information on a wide variety of topics. I have also used it to find information on a wide variety of topics. I have also used it to find information…';

export const NEURON = {
  stops: [-160, -41.4, 160], home: 1,
  bets: [
    T('important:.2263,high:.125,much:.1136,low:.0902,questionable:.0757,good:.0572,poor:.0366,well:.0226,controversial:.0196,often:.0138'),
    BETS7.plain,
    T('much:.1862,important:.151,low:.1136,questionable:.1066,poor:.0887,high:.0692,good:.0299,often:.0186,well:.0165,dependent:.0142'),
  ],
};
export const FEATURE = {
  stops: [30, 100, 500], home: 0,
  bets: [
    BETS7.plain,
    T('much:.2061,important:.1901,questionable:.1835,low:.0488,high:.0476,controversial:.0261,poor:.0244,good:.0183,often:.0176,debatable:.0154'),
    T('question:.6081,questioned:.1601,into:.0997,questionable:.0399,Question:.0163,open:.0116,disputed:.0115,serious:.0047,much:.0047,debatable:.0045'),
  ],
  says: [
    'important to users. The quality of the information found on the site is also essential.',
    'much in question. There are many articles that have been questioned and challenged. The Wikipedia community has to decide what questions are important enough to challenge the status quo.',
    'question into question, but the question into questioned questions question questioning questioning questioning questioned questioned questions into questionsquestion QuestionQuestion',
  ],
};
// Texts that light the suspect up most, and texts that light idea 8,249 up most. [part] is what glowed.
export const PROUD = ['History [C-]SPAN has recorded and catalogued', 'the DSM IV defines [As]perger syndrome', 'healing powers of the [Go]ji Berry', 'The [H]ADES point corresponds to', 'Global [Li]DAR Drone Market', 'their relationships with [Nor]tel'];
export const DOUBTS = ['has been called [into] question', 'a measure of agreement [has recently been] debated', 'The legality of this [constitution was] disputed', 'the value of such [studies is] uncertain', 'the wisdom of the strategy [might be] questioned', 'it doesn\'t call life as we know [it into] question'];

export const share = (list, w) => list.find(([t]) => t === w)?.[1] ?? 0;
export const pc = (p) => (p < 0.01 ? '<1%' : Math.round(p * 100) + '%');

// One roll of the dice over the ten words.
export function roll(list, r = Math.random()) {
  let x = r * list.reduce((a, [, p]) => a + p, 0);
  for (const [w, p] of list) if ((x -= p) <= 0) return w;
  return list[0][0];
}

// ---------------------------------------------------------------- keys and chords
// Twelve keys. An idea is three of them.
export const NOTES = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
export const CHORDS = [
  { id: 'C', name: 'C major', keys: [0, 4, 7] }, { id: 'Am', name: 'A minor', keys: [9, 0, 4] }, { id: 'F', name: 'F major', keys: [5, 9, 0] },
  { id: 'G', name: 'G major', keys: [7, 11, 2] }, { id: 'Em', name: 'E minor', keys: [4, 7, 11] }, { id: 'Dm', name: 'D minor', keys: [2, 5, 9] },
];
export const choose3 = (n) => (n * (n - 1) * (n - 2)) / 6;
export const mix = (amounts) => amounts.reduce((k, a, i) => (CHORDS[i].keys.forEach((n) => (k[n] += a)), k), new Array(12).fill(0));
export const SONG = mix([0, 0, 1, 0.6, 0, 0]); // F and G together. The reader is not told
export const miss = (amounts, song = SONG) => mix(amounts).reduce((s, v, i) => s + (v - song[i]) ** 2, 0) / song.reduce((s, v) => s + v * v, 0);
export const used = (amounts) => amounts.filter((a) => a > 0.04).length;

// ---------------------------------------------------------------- five ideas, two lamps
export function rng(s) { return () => (s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32; }
export const HUES = ['#2dd4bf', '#f6b73c', '#f87171', '#8ab4ff', '#d8a5ff'];

// The machine from "Toy Models of Superposition" (Elhage and others, 2022): five numbers go in, only two lamps in
// the middle, and the five must come out again. `often` is how likely each idea is to turn up at any moment.
export function makeToy(often, seed = 3) {
  const n = 5, r = rng(seed), W = Array.from({ length: n }, () => [(r() - 0.5) * 0.6, (r() - 0.5) * 0.6]), b = new Array(n).fill(0);
  const m = new Float64Array(n * 3), v = new Float64Array(n * 3);
  let t = 0;
  function step(k = 1) {
    while (k--) {
      const g = new Float64Array(n * 3), B = 64;
      t++;
      for (let q = 0; q < B; q++) {
        const x = [];
        for (let i = 0; i < n; i++) x.push(r() < often ? r() : 0);
        let h0 = 0, h1 = 0, d0 = 0, d1 = 0;
        for (let i = 0; i < n; i++) (h0 += W[i][0] * x[i]), (h1 += W[i][1] * x[i]);
        const e = new Array(n).fill(0);
        for (let i = 0; i < n; i++) {
          const y = W[i][0] * h0 + W[i][1] * h1 + b[i];
          if (y > 0) e[i] = 2 * (y - x[i]);
          d0 += e[i] * W[i][0]; d1 += e[i] * W[i][1];
        }
        for (let i = 0; i < n; i++) (g[i * 3] += (e[i] * h0 + d0 * x[i]) / B), (g[i * 3 + 1] += (e[i] * h1 + d1 * x[i]) / B), (g[i * 3 + 2] += e[i] / B);
      }
      for (let j = 0; j < n * 3; j++) {
        m[j] = 0.9 * m[j] + 0.1 * g[j]; v[j] = 0.999 * v[j] + 0.001 * g[j] * g[j];
        const s = (0.02 * (m[j] / (1 - 0.9 ** t))) / (Math.sqrt(v[j] / (1 - 0.999 ** t)) + 1e-8), i = Math.floor(j / 3);
        if (j % 3 === 2) b[i] -= s; else W[i][j % 3] -= s;
      }
    }
  }
  return { W, b, step, often, get t() { return t; }, get kept() { return W.filter((w) => Math.hypot(...w) > 0.6).length; } };
}
const done = {}; // the same start and the same luck always end the same, so work each one out once
export const toyDone = (often, seed) => (done[often + '/' + seed] ||= ((m) => (m.step(3000), m))(makeToy(often, seed)));

// The untangler: it only sees the two lamps. Five arrows of its own, pointing anywhere at first. For every example it
// may use one arrow, and nudges that arrow to rebuild the two numbers better.
export function makeUntangler(W, seed = 2, n = 5) {
  const r = rng(seed), D = Array.from({ length: n }, () => { const a = r() * 6.283; return [Math.cos(a), Math.sin(a)]; });
  const sample = () => {
    for (;;) {
      let h0 = 0, h1 = 0, any = 0;
      for (let i = 0; i < W.length; i++) if (r() < 0.05) { const x = 0.15 + 0.85 * r(); any = 1; h0 += W[i][0] * x; h1 += W[i][1] * x; }
      if (any) return [h0, h1];
    }
  };
  const best = (h) => D.reduce((b, d, j) => { const a = d[0] * h[0] + d[1] * h[1]; return a > b[0] ? [a, j] : b; }, [0, -1]);
  let t = 0;
  function step(k = 1) {
    while (k--) {
      const g = D.map(() => [0, 0]);
      t++;
      for (let q = 0; q < 64; q++) {
        const h = sample(), [a, j] = best(h);
        if (j < 0) continue;
        g[j][0] += a * (h[0] - a * D[j][0]); g[j][1] += a * (h[1] - a * D[j][1]);
      }
      D.forEach((d, j) => { d[0] += 0.01 * g[j][0]; d[1] += 0.01 * g[j][1]; const q = Math.hypot(...d); d[0] /= q; d[1] /= q; });
    }
  }
  const dots = Array.from({ length: 420 }, sample);
  return {
    D, step, dots, get t() { return t; },
    // How much of the two numbers gets lost when they are rebuilt from one arrow each.
    lost() { let e = 0, s = 0; for (const h of dots) { const [a, j] = best(h), q = j < 0 ? [0, 0] : D[j]; e += (h[0] - a * q[0]) ** 2 + (h[1] - a * q[1]) ** 2; s += h[0] ** 2 + h[1] ** 2; } return e / s; },
    // How many of the machine's own ideas an arrow now points at, to within 8 degrees.
    found: () => W.filter((w) => D.some((d) => (d[0] * w[0] + d[1] * w[1]) / Math.hypot(...w) > Math.cos(0.14))).length,
  };
}
