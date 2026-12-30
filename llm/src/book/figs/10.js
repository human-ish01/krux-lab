// The pictures of part 10. The same things look the same in all the maps: blue = the pieces talk, amber = each one thinks alone,
// grey = calm the numbers, teal = the thing to look at now.
import katex from 'katex';
import { C, axes as axes0, button, dice, html, node, note, pick, play, row, shade, slider, small, svg } from '../kit.js';

// ---------- small helpers ----------
const { abs, cos, exp, log, max, min, PI, round, sin, sqrt } = Math;
const range = (n, f = (i) => i) => Array.from({ length: n }, (_, i) => f(i)), sum = (a) => a.reduce((x, y) => x + y, 0), clamp = (v, a, b) => max(a, min(b, v));
const softmax = (z, T = 1) => { const m = max(...z), e = z.map((v) => exp((v - m) / T)), s = sum(e); return e.map((v) => v / s); };
const bell = (x, m = 0, s = 1) => exp(-((x - m) ** 2) / (2 * s * s)) / (s * sqrt(2 * PI));
const mix = (a, b, t) => a + (b - a) * t;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
// 73000000000 -> "73 billion"
const big = (n) => { const [d, w] = n >= 1e12 ? [1e12, 'trillion'] : n >= 1e9 ? [1e9, 'billion'] : [1e6, 'million'], v = n / d; return `${v >= 20 ? round(v) : v >= 2 ? +v.toFixed(1) : +v.toFixed(2)} ${w}`; };
const UP = '⁰¹²³⁴⁵⁶⁷⁸⁹', ten = (k) => `10${String(k).replace(/\d/g, (d) => UP[d])}`;

// Words that break into lines by themselves. Returns the y after the last line.
const pen = document.createElement('canvas').getContext('2d');
const wide = (t, size = 14, bold) => ((pen.font = `${bold ? 600 : 400} ${size}px ${getComputedStyle(document.documentElement).getPropertyValue('--sans')}`), pen.measureText(t).width);
function lines(t, w, size, bold) {
  const out = [''];
  for (const x of String(t).split(' ')) wide(`${out.at(-1)} ${x}`, size, bold) > w && out.at(-1) ? out.push(x) : (out[out.length - 1] += (out.at(-1) ? ' ' : '') + x);
  return out;
}
function para(g, x, y, t, w, o = {}) {
  const L = lines(t, w, o.size, o.bold), d = o.lead || (o.size || 14) * 1.3, y0 = o.middle ? y - ((L.length - 1) * d) / 2 : y;
  L.forEach((l, i) => g.text(x, y0 + i * d, l, o));
  return y0 + L.length * d;
}
// A box with words in its middle.
function box(g, x, y, w, h, t, o = {}) {
  const r = g.rect(x, y, w, h, { r: o.r ?? 7, fill: o.fill || C.wash, color: o.color, w: o.w || 1.5 });
  if (o.dash) r.setAttribute('stroke-dasharray', o.dash);
  if (t) para(g, x + w / 2, y + h / 2 + (o.size || 14) * 0.35, t, w - 6, { at: 'middle', middle: true, size: o.size, bold: o.bold, mono: o.mono, color: o.ink });
  return r;
}
// Makes a drawn thing work like a button, for a finger, a mouse and the keyboard.
function tap(g, label, on) {
  const e = g.el, top = e.ownerSVGElement;
  for (const [k, v] of Object.entries({ role: 'button', tabindex: 0, 'aria-label': label })) e.setAttribute(k, v);
  e.style.cursor = 'pointer';
  top.setAttribute('role', 'group');
  e.addEventListener('click', on);
  e.addEventListener('keyup', (k) => {
    if (k.key !== 'Enter' && k.key !== ' ') return;
    on();
    [...top.querySelectorAll('[role=button]')].find((b) => b.getAttribute('aria-label') === label)?.focus({ preventScroll: true });
  });
  return g;
}
// Dragging on a part of the picture. `hit` is a see-through shape that stays; on(x, y, first) gets places in the picture's own units.
function drag(hit, on, end) {
  let down = false;
  const at = (e) => { const m = hit.getScreenCTM().inverse(); return [e.clientX * m.a + m.e, e.clientY * m.d + m.f]; };
  hit.style.cssText = 'touch-action:none;cursor:pointer';
  hit.addEventListener('pointerdown', (e) => ((down = true), hit.setPointerCapture(e.pointerId), on(...at(e), true)));
  hit.addEventListener('pointermove', (e) => down && on(...at(e), false));
  for (const k of ['pointerup', 'pointercancel']) hit.addEventListener(k, (e) => down && ((down = false), end?.(...at(e))));
}
const flash = (e) => !calm && e.animate?.([{ fill: C.teal }, { fill: e.getAttribute('fill') }], { duration: 800, easing: 'ease-out' });
// A button that stays down.
const toggle = (el, label, on) => { let v = false; const b = button(el, label, () => set(!v)), set = (x) => { v = x; b.setAttribute('aria-pressed', v); b.style.cssText = v ? `background:${C.ink};color:#fff;border-color:${C.ink}` : ''; on(v); }; b.setAttribute('aria-pressed', false); return b; };
// The picture on the left and something else on its right; under each other on a phone.
function sides(el, left, right = 250) {
  const S = el.clientWidth < left + right, w = html('div'), a = html('div'), b = html('div');
  w.style.cssText = `display:flex;gap:22px;align-items:flex-start;flex-direction:${S ? 'column' : 'row'}`;
  a.style.cssText = S ? 'width:100%' : `flex:0 0 ${left}px`;
  b.style.cssText = S ? 'width:100%' : 'flex:1;min-width:0';
  w.append(a, b);
  el.append(w);
  return [a, b];
}
// Axes whose ticks are words of our own: kit's axes with a list of [value, word].
function axes(g, o) {
  const a = axes0(g, { ...o, xt: [], yt: [], xl: '', yl: '' }), { x, y, w, h } = o;
  for (const [v, t] of o.yt || []) g.line(x, a.Y(v), x + w, a.Y(v), { color: C.line, w: 1 }), g.text(x - 7, a.Y(v) + 4, t, { at: 'end', size: 12, color: C.muted });
  for (const [v, t] of o.xt || []) {
    const end = a.X(v) + wide(t, 12) / 2 > x + w + 12;
    g.line(a.X(v), y + h, a.X(v), y + h + 4, { color: C.faint, w: 1 }), g.text(end ? x + w + 12 : a.X(v), y + h + 18, t, { at: end ? 'end' : 'middle', size: 12, color: C.muted });
  }
  if (o.ys[1] <= 0) g.line(x, y + h, x + w, y + h, { color: C.faint, w: 1.5 });
  if (o.xl) g.text(x + w, y + h + 37, o.xl, { at: 'end', size: 13, color: C.ink2 });
  if (o.yl) g.text(o.ylx ?? 2, y - 12, o.yl, { size: 13, color: C.ink2 });
  return a;
}
const ticks = (...v) => v.map((x) => [x, String(x)]);
// A word on top of lines: with a white edge, so it can be read anywhere.
function tag(g, x, y, t, o = {}) {
  const n = g.text(x, y, t, { bold: true, size: 13, ...o });
  for (const [k, v] of Object.entries({ stroke: '#fff', 'stroke-width': 4, 'paint-order': 'stroke', 'stroke-linejoin': 'round' })) n.setAttribute(k, v);
  return n;
}
const LOOK = '#dbe7fd', THINK = '#fdeccb', GLOW = '#d8f1ee'; // kit's blue, amber and teal, thinned with white

// ---------- arch-map: every machine as one small shape ----------
// Four answers each. The words are the same wherever the answer is the same, so counting what changed is honest.
const LNP = '−ln p of the right word';
const MACHINES = [
  ['A sum', [['Perceptron', 'a list of numbers', 'one weighted sum', 'yes or no', 'the wrong side of the line'], ['MLP', 'a list of numbers', 'every number touches every number, then a bend', 'anything', 'a wrong answer'], ['CNN', 'a picture', 'each spot looks at its neighbours, same knobs everywhere', 'a label', 'a wrong label']]],
  ['One memory, passed along', [['RNN, LSTM', 'a row of words', 'one memory, passed along step by step', 'the next word', LNP], ['State-space model', 'a row of words', 'one memory that leaks on purpose', 'the next word', LNP]]],
  ['A desk', [['Mixture of experts', 'a row of words', 'a desk sends each piece to a few helpers', 'the next word', LNP]]],
  ['Attention: ask the others', [['GPT', 'a row of words', 'attention, looking back only', 'the next word', LNP], ['BERT', 'a sentence with holes', 'attention, looking both ways', 'the missing words', LNP], ['ViT', 'a picture, cut in squares', 'attention, looking everywhere', 'a label', 'a wrong label'], ['Encoder-decoder', 'a sentence', 'attention, on two sides', 'another sentence', LNP]]],
  ['Makers of pictures', [['Diffusion', 'a noisy picture + the time', 'convolution or attention', 'the noise in it', 'squared miss of the noise'], ['Autoencoder, VAE', 'a picture', 'squeezed through a narrow place', 'the same picture', 'a bad copy'], ['GAN', 'dice rolls', 'a maker against a judge', 'a fake picture', 'getting caught']]],
];
const GREYS = ['#52525b', '#a1a1aa', '#3f3f46', '#d4d4d8', '#71717a', '#e4e4e7', '#52525b'];
// One piece: a word, a number, a dot of a picture. In a small tile it is only a dot.
function piece(g, kind, t, x, y, o, i = 0) {
  if (o.mini) return kind === 'pix' || kind === 'fake' ? g.rect(x - 3.2, y - 3.2, 6.4, 6.4, { r: 1, fill: o.hot ? C.teal : GREYS[i % 7] }) : g.circle(x, y, 3.3, { fill: o.hot ? C.teal : C.muted });
  const w = o.w, h = 28;
  if (kind === 'pix' || kind === 'fake') return g.rect(x - 14, y - 14, 28, 28, { r: 3, fill: GREYS[i % 7], color: o.hot ? C.teal : undefined, w: 3 });
  if (kind === 'noise') { const r = dice(i + 7), n = g.group(); for (const k of range(16)) n.rect(x - 14 + (k % 4) * 7, y - 14 + ((k / 4) | 0) * 7, 7.2, 7.2, { r: 0, fill: `hsl(240 4% ${20 + r() * 75}%)` }); return n; }
  if (kind === 'die') { g.rect(x - 13, y - 13, 26, 26, { r: 6, fill: '#fff', color: C.muted, w: 1.5 }); return [[0], [-1, 1], [-1, 0, 1]][i % 3].forEach((d) => g.circle(x + d * 6, y + d * 6, 2.4, { fill: C.ink2 })); }
  return box(g, x - w / 2, y - h / 2, w, h, t, { size: o.S ? 12 : 13, fill: o.ghost ? '#fff' : kind === 'hole' ? '#fff' : o.hot ? GLOW : C.wash, color: o.hot ? C.teal : kind === 'hole' ? C.ink : C.line, dash: kind === 'hole' && '4 3', mono: kind === 'num', bold: o.hot });
}
// Draws one machine between y (what goes in) and y + h (what comes out). `o.mini` is the small tile. One piece is followed in teal.
function machine(g, name, x, y, w, h, o) {
  const m = o.mini, r = m ? 0 : 15, Y = (t) => y + r + (h - 2 * r) * t, X = (i, n = 5) => x + ((i + 0.5) * w) / n, pw = min(66, w / 5 - 5);
  const link = (x1, y1, x2, y2, hot, wd) => g.line(x1, y1, x2, y2, { color: hot ? C.teal : C.faint, w: wd || (hot ? (m ? 1.8 : 2.6) : m ? 0.8 : 1), opacity: hot ? 1 : 0.55 });
  const go = (x1, y1, x2, y2, hot, op) => g.arrow(x1, y1, x2, y2, { color: hot ? C.teal : C.muted, w: m ? 1.5 : 2.2, head: m ? 5 : 9, opacity: op });
  const dot = (a, b, hot, s = m ? 3.3 : 8) => g.circle(a, b, s, { fill: hot ? C.teal : '#fff', color: hot ? C.teal : C.muted, w: m ? 1.2 : 1.8 });
  const put = (kind, words, n = 5, top = true, hot = -1, ghost) => range(n, (i) => piece(g, kind, words?.[i], X(i, n), top ? y : y + h, { ...o, w: pw, hot: hot === i || hot === true, ghost }, i));
  const all = (n, a, k, b, hot, ok = () => true) => { for (const pass of [0, 1]) for (const j of range(k)) for (const i of range(n)) if (ok(i, j) && +(j === hot) === pass) link(X(i, n), a, X(j, k), b, pass); };
  const words = ['the', 'cat', 'sat', 'on', 'a'], nums = ['0.2', '−1', '0.7', '3', '0.4'];
  const label = (t, n, a) => { n.forEach((i) => link(X(i, 5), a, x + w / 2, Y(1), false)); piece(g, 'word', t, x + w / 2, y + h, { ...o, w: 66, hot: true }); };
  ({
    Perceptron() {
      [2.2, 0.8, 1.6, 3, 1.2].forEach((k, i) => link(X(i), Y(0), x + w / 2, Y(0.62), true, m ? k * 0.7 : k * 1.4));
      go(x + w / 2, Y(0.62), x + w / 2, Y(1) - (m ? 3 : 0), true);
      dot(x + w / 2, Y(0.62), true, m ? 5 : 15);
      if (!m) g.text(x + w / 2, Y(0.62) + 6, 'Σ', { at: 'middle', size: 17, color: '#fff', bold: true });
      put('num', nums), piece(g, 'word', 'yes', x + w / 2, y + h, { ...o, w: 66, hot: true });
    },
    MLP() {
      all(5, Y(0), 6, Y(0.5), 2), all(6, Y(0.5), 3, Y(1), 9);
      put('num', nums), range(6, (j) => dot(X(j, 6), Y(0.5), j === 2)), range(3, (j) => piece(g, 'num', ['1.4', '−2', '0.9'][j], X(j, 3), y + h, { ...o, w: pw }));
    },
    CNN() {
      all(7, Y(0), 7, Y(0.5), 3, (i, j) => abs(i - j) < 2);
      range(7, (j) => link(X(j, 7), Y(0.5), x + w / 2, Y(1), false));
      put('pix', 0, 7), range(7, (j) => dot(X(j, 7), Y(0.5), j === 3)), piece(g, 'word', 'fox', x + w / 2, y + h, { ...o, w: 66, hot: true });
    },
    'RNN, LSTM'() {
      const R = m ? 4 : 13;
      range(5, (i) => { go(X(i), Y(0), X(i), Y(0.5) - R); if (i) go(X(i - 1) + R, Y(0.5), X(i) - R, Y(0.5), true); });
      go(X(4), Y(0.5) + R, X(4), Y(1), true);
      range(5, (i) => dot(X(i), Y(0.5), true, R)), put('word', words), piece(g, 'word', 'mat', X(4), y + h, { ...o, w: pw, hot: true });
    },
    'State-space model'() {
      const R = m ? 4.5 : 14, lv = [1, 0.7, 0.85, 0.55, 0.75];
      range(5, (i) => {
        const a = X(i), b = Y(0.5);
        go(a, Y(0), a, b - R);
        if (i) go(X(i - 1) + R + 1, b, a - R - 1, b, true, 0.45 + 0.55 * (i / 4));
        g.path(`M${a - R} ${b - R + R * 2 * (1 - lv[i])}H${a + R}L${a + R * 0.7} ${b + R}H${a - R * 0.7}Z`, { fill: C.teal, opacity: 0.8 });
        g.path(`M${a - R} ${b - R}L${a - R * 0.7} ${b + R}H${a + R * 0.7}L${a + R} ${b - R}`, { color: C.ink2, w: m ? 1.2 : 2 });
        if (i < 4) range(m ? 1 : 2, (k) => g.circle(a, b + R + (m ? 4 : 8 + k * 9), m ? 1.3 : 2.6, { fill: C.teal, opacity: 0.8 - k * 0.35 }));
      });
      go(X(4), Y(0.5) + R, X(4), Y(1), true);
      put('word', words), piece(g, 'word', 'mat', X(4), y + h, { ...o, w: pw, hot: true });
    },
    'Mixture of experts'() {
      const e = 6, bw = m ? 9 : w / 6 - 8, bh = m ? 9 : 34, a = Y(0.72), d = Y(0.3), dh = m ? 5 : 24;
      range(5, (i) => link(X(i), Y(0), X(i), d, i === 2));
      range(e, (j) => { const on = j === 1 || j === 4; link(X(2), d, X(j, e), a - bh / 2, on); if (on) link(X(j, e), a + bh / 2, X(2), Y(1), true); });
      g.rect(x + (m ? 6 : 20), d - dh / 2, w - (m ? 12 : 40), dh, { r: m ? 2 : 6, fill: m ? C.ink2 : C.ink });
      if (!m) g.text(x + w / 2, d + 5, 'the desk', { at: 'middle', size: 13, color: '#fff' });
      range(e, (j) => { const on = j === 1 || j === 4; g.rect(X(j, e) - bw / 2, a - bh / 2, bw, bh, { r: m ? 2 : 6, fill: on ? C.teal : '#fff', color: on ? C.teal : C.faint, w: m ? 1 : 1.5 }); if (!m) g.text(X(j, e), a + 5, o.S ? (on ? 'on' : 'off') : on ? 'works' : 'rests', { at: 'middle', size: o.S ? 12 : 13, color: on ? '#fff' : C.muted }); });
      put('word', words), put('word', ['cat', 'sat', 'on', 'a', 'mat'], 5, false, 2);
    },
    GPT() { all(5, Y(0), 5, Y(1), 2, (i, j) => i <= j), put('word', words), put('word', ['cat', 'sat', 'on', 'a', 'mat'], 5, false, 2); },
    BERT() { all(5, Y(0), 5, Y(1), 2), range(5, (i) => i !== 2 && piece(g, 'word', words[i], X(i), y, { ...o, w: pw })), m ? g.circle(X(2), y, 3.3, { fill: '#fff', color: C.ink, w: 1.2 }) : piece(g, 'hole', '?', X(2), y, { ...o, w: pw }), put('word', words, 5, false, 2); },
    ViT() { all(5, Y(0), 5, Y(0.55), 2), put('pix'), label('fox', range(5), Y(0.55)), range(5, (j) => dot(X(j), Y(0.55), j === 2)); },
    'Encoder-decoder'() {
      const t = Y(0.36), u = Y(0.68);
      for (const j of range(3)) for (const i of range(3)) link(X(i), Y(0), X(j), t, false);
      for (const [i, j] of [[3, 3], [3, 4], [4, 4]]) link(X(i), Y(0), X(j), u, j === 4);
      range(3, (i) => link(X(i), t, X(4), u, true)), go(X(4), u, X(4), Y(1), true);
      range(3, (i) => dot(X(i), t, false)), dot(X(3), u, false), dot(X(4), u, true);
      if (!m) g.line(x + 0.6 * w, y - 14, x + 0.6 * w, Y(0.45), { color: C.faint, dash: '3 5', w: 1.5 }), g.text(X(1), Y(0.75), 'the reader', { at: 'middle', size: 13, color: C.ink2 }), g.text(X(3), u + 28, 'the writer', { at: 'middle', size: 13, color: C.ink2 });
      put('word', ['I', 'love', 'dogs', 'ich', 'liebe']), piece(g, 'word', 'Hunde', X(4), y + h, { ...o, w: max(pw, 46), hot: true });
    },
    Diffusion() {
      all(5, Y(0), 5, Y(1), 2), put('noise'), put('noise', 0, 5, false);
      const cx = x + w - (m ? 5 : 8), cy = Y(0.5), R = m ? 6 : 16;
      g.circle(cx, cy, R, { fill: '#fff', color: C.teal, w: m ? 1.5 : 2.5 }), g.line(cx, cy, cx, cy - R * 0.6, { color: C.teal, w: m ? 1.2 : 2.2 }), g.line(cx, cy, cx + R * 0.45, cy, { color: C.teal, w: m ? 1.2 : 2.2 });
    },
    'Autoencoder, VAE'() {
      const z = [0, 1].map((k) => x + w / 2 + (k - 0.5) * (m ? 11 : 44));
      range(5, (i) => z.forEach((a) => (link(X(i), Y(0), a, Y(0.5), false), link(a, Y(0.5), X(i), Y(1), false))));
      z.forEach((a) => dot(a, Y(0.5), true, m ? 4 : 11)), put('pix'), put('pix', 0, 5, false);
    },
    GAN() {
      const a = Y(0.5), jx = x + w * 0.86, mx = x + w * 0.36, W2 = w * 0.24, hh = m ? 7 : 22;
      range(5, (i) => (link(X(i) * 0.72 + x * 0.28, Y(0), mix(mx, X(i) * 0.72 + x * 0.28, 0.45), a - hh, false), link(mix(mx, X(i) * 0.72 + x * 0.28, 0.45), a + hh, X(i) * 0.72 + x * 0.28, Y(1), false)));
      g.path(`M${mx - W2 * 0.7} ${a - hh}H${mx + W2 * 0.7}L${mx + W2} ${a + hh}H${mx - W2}Z`, { fill: C.teal });
      g.arrow(X(4) * 0.72 + x * 0.28 + (m ? 5 : 18), y + h - (m ? 1 : 6), jx, a + (m ? 8 : 24), { color: C.muted, w: m ? 1.2 : 2, head: m ? 5 : 9 });
      g.arrow(jx - (m ? 7 : 25), a, mx + W2 + (m ? 1 : 4), a, { color: C.red, w: m ? 1.4 : 2.4, head: m ? 5 : 9 });
      g.circle(jx, a, m ? 7 : 24, { fill: m ? C.ink2 : C.ink });
      if (!m) g.text(mx, a + 5, 'maker', { at: 'middle', color: '#fff', bold: true, size: 13 }), g.text(jx, a + 5, 'judge', { at: 'middle', color: '#fff', bold: true, size: 13 }), g.text(jx, y + 5, 'real ones', { at: 'middle', size: 12, color: C.muted }), g.arrow(jx, y + 12, jx, a - 26, { color: C.muted }), tag(g, (jx + mx + W2) / 2 - (o.S ? 13 : 10), a - (o.S ? 27 : 9), 'caught!', { at: 'middle', size: 12, color: C.red });
      range(5, (i) => (piece(g, 'die', 0, X(i) * 0.72 + x * 0.28, y, o, i), piece(g, 'fake', 0, X(i) * 0.72 + x * 0.28, y + h, o, i + 1)));
    },
  })[name]();
}
function archMap(el) {
  const S = small(el), W = S ? 360 : 680, flat = MACHINES.flatMap(([, l]) => l), tw = S ? 82 : 90, th = S ? 86 : 92, top = 22;
  const rows = S ? [[0], [1, 2], [3], [4]] : [[0, 1, 2], [3, 4]], gap = S ? 8 : 5, mapH = rows.length * (th + top + 10), D = mapH + 12, bands = [62, S ? 156 : 170, 62, 52];
  const g = svg(el, W, D + sum(bands) + 24, 'Thirteen machines, each drawn as a small pattern of dots and lines. Under them the chosen one in large, with its four answers.');
  const map = g.group(), pic = g.group(), say = note(el);
  let now = flat.findIndex((m) => m[0] === 'GPT'), was = now;
  const draw = () => {
    map.clear(), pic.clear();
    let k = 0;
    rows.forEach((r, ri) => {
      const n = sum(r.map((q) => MACHINES[q][1].length)), free = W - n * tw - (n - r.length) * gap - 3, sep = r.length > 1 ? min(free / (r.length - 1), 46) : 0;
      let x = 1.5;
      const y = ri * (th + top + 10) + 14;
      for (const q of r) {
        map.text(x + 2, y, MACHINES[q][0], { size: 12, color: C.muted });
        for (const [name] of MACHINES[q][1]) {
          const me = k++, on = me === now, t = tap(map.group(), name, () => me !== now && ((was = now), (now = me), draw()));
          t.rect(x, y + 8, tw, th, { r: 9, fill: on ? '#fff' : C.wash, color: on ? C.teal : me === was ? C.faint : 'none', w: on ? 2.5 : 1.5 }).setAttribute('stroke-dasharray', me === was && !on ? '4 4' : 'none');
          machine(t, name, x + 12, y + 19, tw - 24, 36, { mini: true });
          const words = name.replace('-d', '- d');
          para(t, x + tw / 2, y + (lines(words, tw - 6, 12, on).length > 1 ? 74 : 81), words, tw - 6, { at: 'middle', size: 12, bold: on, lead: 13 });
          x += tw + gap;
        }
        x += sep - gap;
      }
    });
    const a = flat[now], b = flat[was], lw = S ? 122 : 206, changed = [1, 2, 3, 4].filter((i) => a[i] !== b[i]);
    let y = D;
    const mid = [];
    bands.forEach((h, i) => {
      const hot = changed.includes(i + 1), r = pic.rect(0, y, W, h, { r: 10, fill: hot ? GLOW : C.wash });
      if (hot) flash(r);
      pic.text(12, y + 21, ['1  goes in', '2  how they talk', '3  comes out', '4  punished for'][i], { size: 12, color: C.muted });
      para(pic, 12, y + 39, a[i + 1], i === 3 ? W - 20 : lw - 14, { size: S ? 13 : 15, bold: true, lead: S ? 16 : 19 });
      if (was !== now && (!S || i === 1 || i === 3)) pic.text(i === 1 && S ? 12 : i === 3 ? W - 12 : 12 + wide(['1  goes in', '2  how they talk', '3  comes out'][i], 12) + 10, i === 1 && S ? y + h - 12 : y + 21, hot ? 'changed' : 'same', { size: 12, bold: hot, at: i === 3 ? 'end' : 'start', color: hot ? C.teal : C.faint });
      mid.push(y + h / 2);
      y += h + 6;
    });
    machine(pic, a[0], lw, mid[0], W - lw - 10, mid[2] - mid[0], { S });
    const names = ['what goes in', 'how the pieces talk', 'what comes out', 'the punishment'];
    say(was === now ? 'This is <b>GPT</b>, with its four answers. Tap another machine and see which of them change.' : `From ${b[0]} to <b>${a[0]}</b>, <b>${changed.length} of 4</b> answers changed${changed.length ? `: ${changed.map((i) => names[i - 1]).join(', ')}` : ''}.${a[0] === 'Mixture of experts' ? ' Any machine can have such a desk. Here it stands inside a GPT.' : ''}`);
  };
  draw();
}

// ---------- mask-three: who may look at whom ----------
function maskThree(el) {
  const S = small(el), W = S ? 360 : 680, g = svg(el, W, S ? 660 : 430, 'Words with lines to the words they may look at, and under them the same as a grid of filled squares.');
  const kinds = ['encoder only (BERT)', 'decoder only (GPT)', 'encoder-decoder'], one = ['the', 'bank', 'and', 'then', 'we', 'swam'], en = ['I', 'love', 'my', 'dog'], es = ['Amo', 'a', 'mi', 'perro'];
  const r = row(el), say = note(el);
  let kind = 1, at = 1;
  const q = (w) => `“${w}”`, name = (l) => l.map(q).join(', ');
  // A square is filled when the word on the left may look at the word on top.
  const grid = (x, y, title, left, top, ok, picked, first) => {
    const c = S ? (top.length > 4 ? 44 : 34) : top.length > 4 ? 40 : 34, lx = x + 58;
    g.text(x, y, title, { size: 13, bold: true });
    top.forEach((t, j) => g.text(lx + (j + 0.5) * c, y + 24, t, { at: 'middle', size: 12, color: C.ink2 }));
    left.forEach((t, i) => {
      const n = tap(g.group(), t, () => ((at = first + i), draw())), yy = y + 32 + i * c;
      n.rect(x, yy, 54 + top.length * c + 4, c, { fill: 'transparent', r: 0 });
      n.text(lx - 8, yy + c / 2 + 5, t, { at: 'end', size: 13, bold: first + i === picked });
      top.forEach((u, j) => n.rect(lx + j * c + 2, yy + 2, c - 4, c - 4, { r: 5, fill: ok(i, j) ? C.teal : '#ececef', opacity: ok(i, j) && picked !== first + i && picked >= 0 ? 0.55 : 1 }));
      if (first + i === picked) n.rect(lx - 1, yy - 1, top.length * c + 2, c + 2, { r: 7, fill: 'none', color: C.ink, w: 2.5 });
    });
  };
  const word = (t, i, x, y, w, seen) => {
    const n = tap(g.group(), t, () => ((at = i), draw())), me = i === at;
    box(n, x - w / 2, y, w, 34, seen || me ? t : '', { size: S ? 13 : 15, bold: seen || me, fill: seen ? GLOW : me ? '#fff' : '#e4e4e7', color: me ? C.ink : seen ? C.teal : 'none', w: me ? 2.5 : 1.5 });
    if (!seen && !me) n.text(x, y + 22, 'hidden', { at: 'middle', size: 12, color: C.muted });
  };
  const draw = () => {
    g.clear();
    if (kind < 2) {
      const cw = W / 6, X = (i) => (i + 0.5) * cw, see = one.map((_, j) => kind === 0 || j <= at);
      g.text(0, 14, `What ${q(one[at])} gets to see`, { size: 13, color: C.muted });
      one.forEach((_, j) => see[j] && g.path(j === at ? `M${X(j) - 9} 84C${X(j) - 22} 54 ${X(j) + 22} 54 ${X(j) + 9} 84` : `M${X(at)} 84C${X(at)} ${72 - abs(j - at) * 12} ${X(j)} ${72 - abs(j - at) * 12} ${X(j)} 84`, { color: C.teal, w: 2.5 }));
      one.forEach((t, i) => word(t, i, X(i), 86, cw - 6, see[i]));
      grid(S ? 14 : 180, 160, S ? '' : 'All six words at once', one, one, (i, j) => kind === 0 || j <= i, at, 0);
      const s = one.filter((_, j) => see[j]), h = one.filter((_, j) => !see[j]);
      say(`<b>${q(one[at])}</b> sees ${h.length ? name(s) : 'every word'}. ${h.length ? `It can’t see ${name(h)}.` : kind ? 'It is the last one, so nothing is hidden.' : 'Nothing is hidden.'}`);
    } else {
      const cw = W / 4, X = (i) => (i + 0.5) * cw, w = at - 4;
      g.text(0, 14, 'the reader', { size: 13, color: C.muted }), g.text(0, 214, 'the writer', { size: 13, color: C.muted });
      if (w < 0) en.forEach((_, j) => g.path(j === at ? `M${X(j) - 9} 60C${X(j) - 22} 88 ${X(j) + 22} 88 ${X(j) + 9} 60` : `M${X(at)} 60C${X(at)} ${74 + abs(j - at) * 10} ${X(j)} ${74 + abs(j - at) * 10} ${X(j)} 60`, { color: C.teal, w: 2.5 }));
      else en.forEach((_, j) => g.line(X(w), 132, X(j), 58, { color: C.teal, w: 2.5 })), es.forEach((_, j) => j <= w && g.path(j === w ? `M${X(j) - 9} 166C${X(j) - 22} 192 ${X(j) + 22} 192 ${X(j) + 9} 166` : `M${X(w)} 166C${X(w)} ${180 + (w - j) * 9} ${X(j)} ${180 + (w - j) * 9} ${X(j)} 166`, { color: C.teal, w: 2.5 }));
      en.forEach((t, i) => word(t, i, X(i), 24, min(84, cw - 8), true)), es.forEach((t, i) => word(t, i + 4, X(i), 132, min(84, cw - 8), i <= w));
      const y = 236, d = 196;
      grid(S ? 0 : 0, y, S ? 'reader at itself' : 'the reader looks at itself', en, en, () => true, w < 0 ? at : -1, 0);
      grid(S ? 0 : 228, y + (S ? d : 0), S ? 'writer at itself' : 'the writer looks back', es, es, (i, j) => j <= i, w < 0 ? -1 : at, 4);
      grid(S ? 0 : 456, y + (S ? 2 * d : 0), S ? 'writer at reader' : 'the writer looks across', es, en, () => true, w < 0 ? -1 : at, 4);
      if (S) ['Every word sees every word.', 'Each word looks back only.', 'Each written word sees all of the English.'].forEach((t, k) => para(g, 212, y + k * d + 80, t, 140, { size: 14, color: C.ink2 }));
      say(w < 0 ? `<b>${q(en[at])}</b> is in the finished sentence. It sees all of it.` : `<b>${q(es[w])}</b> looks two ways: back at ${name(es.slice(0, w + 1))}, and across at the whole English sentence.`);
    }
    g.el.setAttribute('viewBox', `0 0 ${W} ${kind < 2 ? (S ? 460 : 436) : S ? 800 : 412}`);
  };
  pick(r, kinds, (k) => ((kind = k), (at = k === 2 ? 6 : 1), draw()), 1);
  draw();
}

// ---------- leaky-state: a cup with a hole ----------
function leakyState(el) {
  const S = small(el), W = S ? 360 : 680, N = 24, g = svg(el, W, 380, 'Bars that are poured into a cup, one at each step, and a line that shows how much is in the cup after each step.');
  const r = dice(8), x = [4, 0, 0, 2, ...range(20, () => round(r() * 10) / 10)], star = x.map((_, i) => i === 0 || i === 3 || i === 19);
  const x0 = S ? 26 : 40, gw = W - x0 - (S ? 76 : 150), cw = gw / N, X = (i) => x0 + (i + 0.5) * cw, base = 104, top = 24, pic = g.group();
  const hit = g.rect(x0, 0, gw, base + 24, { fill: 'transparent' });
  const under = row(el);
  let a = 0.8, choosy = false;
  toggle(under, 'Let the word decide', (v) => ((choosy = v), draw()));
  const say = note(el);
  const draw = () => {
    pic.clear();
    let h = 0;
    const H = x.map((v, i) => (h = choosy ? h + (star[i] ? v : 0) : a * h + v)), first = x.map((_, i) => (choosy ? (star[0] ? x[0] : 0) : x[0] * a ** i)), ym = max(5, ...H) * 1.08;
    const y0 = 340, y1 = 172, Y = (v) => y0 - (v / ym) * (y0 - y1);
    pic.text(0, 12, 'poured in at each step (drag a bar)', { size: 13, color: C.ink2 });
    x.forEach((v, i) => {
      const off = choosy && !star[i];
      pic.rect(X(i) - cw / 2 + 1, top, cw - 2, base - top, { r: 3, fill: '#f7f7f8' });
      pic.rect(X(i) - cw / 2 + 1, base - max(2, (v / 5) * (base - top)), cw - 2, max(2, (v / 5) * (base - top)), { r: 3, fill: i === 0 ? C.blue : off ? C.line : C.ink2 });
      if (choosy) pic.text(X(i), base + 18, star[i] ? '★' : '·', { at: 'middle', size: S ? 14 : 16, color: star[i] ? C.amber : C.faint });
    });
    pic.text(0, 148, 'in the cup after each step', { size: 13, color: C.ink2 });
    for (const t of ym > 12 ? [0, 5, 10, 15, 20, 25, 30, 40, 50, 60, 80].filter((t) => t < ym && (ym < 35 || t % 20 === 0)) : [0, 2, 4, 6, 8, 10].filter((t) => t < ym)) pic.line(x0, Y(t), x0 + gw, Y(t), { color: C.line, w: 1 }), pic.text(x0 - 6, Y(t) + 4, t, { at: 'end', size: 12, color: C.muted });
    pic.path(`M${X(0)} ${y0}${first.map((v, i) => `L${X(i)} ${Y(v)}`).join('')}L${X(N - 1)} ${y0}Z`, { fill: C.blueSoft });
    pic.path(H.map((v, i) => `${i ? 'L' : 'M'}${X(i)} ${Y(v)}`).join(''), { color: C.teal, w: 2.5 });
    H.forEach((v, i) => pic.circle(X(i), Y(v), S ? 3 : 4, { fill: C.teal }));
    for (const i of [0, 5, 11, 17, 23]) pic.text(X(i), y0 + 18, i + 1, { at: 'middle', size: 12, color: C.muted });
    pic.text(x0 + gw, y0 + 36, 'step', { at: 'end', size: 13, color: C.ink2 });
    // the cup itself, at the last step
    const c0 = W - (S ? 62 : 112), w = S ? 56 : 96, t = S ? 7 : 12, f = (k) => [c0 + t * (1 - k), c0 + w - t * (1 - k)], lv = (v) => y0 - (v / ym) * (y0 - y1), fill = (v0, v1, color) => { const [l, m] = [v0 / ym, v1 / ym], [a0, b0] = f(l), [a1, b1] = f(m); pic.path(`M${a0} ${lv(v0)}H${b0}L${b1} ${lv(v1)}H${a1}Z`, { fill: color }); };
    fill(0, H[N - 1], C.tealSoft), fill(0, min(H[N - 1], first[N - 1]), C.blue);
    pic.path(`M${c0} ${y1}L${c0 + t} ${y0}H${c0 + w * 0.44}M${c0 + w * 0.56} ${y0}H${c0 + w - t}L${c0 + w} ${y1}`, { w: 3 });
    if (!choosy && a < 1) range(3, (k) => pic.circle(c0 + w / 2, y0 + 10 + k * 11, 3.2 - k * 0.7, { fill: C.teal }));
    pic.text(c0 + w / 2, 148, S ? 'at the end' : 'the cup at the end', { at: 'middle', size: S ? 12 : 13, color: C.ink2 });
    const left = x[0] ? (first[N - 1] / x[0]) * 100 : 0;
    say(`${choosy ? 'Only words with a star get in, and nothing leaks. Tap a bar to give it a star or take it away. ' : ''}Of the first drop (blue), <b>${left >= 99.95 ? 100 : left >= 0.05 ? left.toFixed(1) : left > 0 ? 'less than 0.1' : 0}%</b> is left at the end.`);
  };
  let from = 0;
  drag(hit, (px, py, first) => {
    const i = clamp(((px - x0) / cw) | 0, 0, N - 1);
    if (first) from = [i, px, py];
    else if (abs(py - from[2]) > 4 || from[3]) (from[3] = true), (x[i] = clamp(round(((base - py) / (base - top)) * 50) / 10, 0, 5)), draw();
  }, () => { if (!from[3] && choosy) (star[from[0]] = !star[from[0]]), draw(); });
  slider(under, { label: 'How much stays (a)', min: 0, max: 1, step: 0.01, value: a, fmt: (v) => v.toFixed(2) }, (v) => ((a = v), draw()));
  draw();
}

// ---------- vae-map: points or clouds ----------
// A shape is its outline: how far the edge is from the middle, for 60 directions.
const OUT = 60, turn = (k) => (k / OUT) * 2 * PI - PI / 2;
const ngon = (n, k) => { const a = (k / OUT) * 2 * PI, s = (2 * PI) / n; return cos(PI / n) / cos((((a + (n === 4 ? s / 2 : 0)) % s) + s) % s - s / 2); };
const SHAPES = [['a circle', () => 0.85], ['a star', (k) => { const f = abs(((k / OUT) * 10) % 2 - 1); return mix(0.42, 1.08, f ** 1.3); }], ['a square', (k) => ngon(4, k) * 1.12], ['a triangle', (k) => ngon(3, k + 0) * 1.15]].map(([n, f]) => [n, range(OUT, f)]);
function vaeMap(el) {
  const S = small(el), W = S ? 360 : 680, M = S ? 330 : 360, g = svg(el, W, S ? M + 250 : M + 40, 'A map. A tap on it shows the drawing that the decoder makes from that spot.');
  const pic = g.group(), mx = S ? 22 : 26, my = 8, X = (v) => mx + ((v + 3) / 6) * M, Y = (v) => my + ((3 - v) / 6) * M, r = dice(4);
  const far = [[-2.2, 2.1], [2.2, 2.2], [-2.1, -2.2], [2.2, -2.1]], near = [[-0.95, 0.95], [0.95, 0.95], [-0.95, -0.95], [0.95, -0.95]];
  const pts = far.flatMap((_, k) => range(6, (i) => ({ k, dx: r.normal(), dy: r.normal(), a: i * 1.05 + 0.3 }))), bumps = range(20, () => r.normal()), rough = range(OUT, (k) => mix(bumps[(k / 3) | 0], bumps[(((k / 3) | 0) + 1) % 20], (k % 3) / 3));
  let mode = 0, at = [0, 0];
  const where = (p) => (mode ? [near[p.k][0] + cos(p.a) * 0.72 + p.dx * 0.08, near[p.k][1] + sin(p.a) * 0.72 + p.dy * 0.08] : [far[p.k][0] + p.dx * 0.2, far[p.k][1] + p.dy * 0.2]);
  const decode = (u, v) => {
    const d = pts.map((p) => { const [a, b] = where(p); return (a - u) ** 2 + (b - v) ** 2; }), m = min(...d), w = d.map((q) => exp(-(q - m) / (mode ? 0.55 : 0.1))), s = sum(w), share = [0, 1, 2, 3].map((k) => sum(w.filter((_, i) => pts[i].k === k)) / s);
    const bad = clamp(sqrt(m) - (mode ? 1.1 : 0.35), 0, 2.2), seed = abs(round(u * 7) + round(v * 7) * 5) % OUT;
    return { share, bad, line: range(OUT, (k) => { const c = sum(share.map((q, j) => q * SHAPES[j][1][k])); return bad ? clamp(c * 0.9 + rough[(k + seed) % OUT] * 0.36 * min(1.3, bad + 0.25), 0.12, 1.3) : c; }) };
  };
  const outline = (line, cx, cy, s) => `${line.map((q, k) => `${k ? 'L' : 'M'}${(cx + cos(turn(k)) * q * s).toFixed(1)} ${(cy + sin(turn(k)) * q * s).toFixed(1)}`).join('')}Z`;
  const draw = () => {
    pic.clear();
    pic.rect(mx, my, M, M, { r: 8, fill: '#f7f7f8' });
    pic.text(mx + M, my + M + 20, 'first number of z →', { at: 'end', size: 13, color: C.ink2 });
    pic.add('g', { transform: `translate(${mx - 9} ${my + M}) rotate(-90)` }).append(node('text', { 'font-size': 13, fill: C.ink2 }, 'second number of z →'));
    if (mode) pts.forEach((p) => { const [a, b] = where(p); pic.circle(X(a), Y(b), (M / 6) * 0.8, { fill: C.teal, opacity: 0.075 }); });
    for (const v of range(7)) for (const u of range(7)) { const a = (u - 3) * 0.86, b = (v - 3) * 0.86, q = decode(a, b); pic.path(outline(q.line, X(a), Y(b), M * 0.043), { color: q.bad ? '#d9a3a3' : C.muted, w: 1.4 }); }
    pts.forEach((p) => { const [a, b] = where(p); pic.circle(X(a), Y(b), 4, { fill: C.teal }); });
    const q = decode(...at), bx = S ? 90 : mx + M + 56, by = S ? M + 46 : 74, bs = S ? 190 : 210;
    pic.rect(bx, by, bs, bs, { r: 12, fill: '#fff', color: q.bad ? C.red : C.teal, w: 2.5 });
    pic.path(outline(q.line, bx + bs / 2, by + bs / 2 + 4, bs * 0.34), { fill: q.bad ? '#fbe5e5' : GLOW, color: q.bad ? C.red : C.teal, w: 3.5 });
    if (!S) pic.text(bx, by - 14, 'the decoder draws', { color: C.ink2 });
    pic.circle(X(at[0]), Y(at[1]), 11, { fill: 'none', color: C.ink, w: 3 }), pic.circle(X(at[0]), Y(at[1]), 2.5);
    const best = q.share.map((v, k) => [v, SHAPES[k][0]]).sort((a, b) => b[0] - a[0]);
    say(q.bad ? '<b>Nobody trained this spot.</b> You get rubbish.' : best[0][0] > 0.85 ? `Here lives <b>${best[0][1]}</b>.` : `<b>Between ${best[0][1]} and ${best[1][1]}.</b> Something new, and it makes sense.`);
  };
  drag(g.rect(mx, my, M, M, { fill: 'transparent' }), (px, py) => ((at = [clamp(((px - mx) / M) * 6 - 3, -3, 3), clamp(3 - ((py - my) / M) * 6, -3, 3)]), draw()));
  const u = row(el), say = note(el);
  pick(u, ['each photo is a point', 'each photo is a cloud'], (k) => ((mode = k), draw()));
  draw();
}

// ---------- vae-kl: what a cloud pays for being elsewhere, too thin or too wide ----------
function vaeKl(el) {
  const S = small(el), W = S ? 360 : 680, g = svg(el, W, 346, 'Two bell curves, the standard one and the cloud of one photo, and two bars for what the second one has to pay.'), under = row(el), say = note(el);
  let m = 2, s = 1;
  const draw = () => {
    g.clear();
    const X = (v) => 10 + ((v + 5) / 10) * (W - 20), top = max(bell(0), bell(0, 0, s)), Y = (v) => 208 - (v / top) * 164;
    const hill = (m, s) => range(301, (k) => { const v = -5 + k / 30; return `${k ? 'L' : 'M'}${X(v).toFixed(1)} ${Y(bell(v, m, s)).toFixed(1)}`; }).join('');
    g.path(`${hill(0, 1)}Z`, { fill: '#e4e4e7' }), g.path(hill(m, s), { color: C.teal, w: 4 });
    g.line(10, 208, W - 10, 208, { color: C.faint, w: 1.5 });
    for (const v of [-4, -2, 0, 2, 4]) g.text(X(v), 226, String(v).replace('-', '−'), { at: 'middle', size: 12, color: C.muted });
    g.text(0, 14, 'grey: the standard cloud', { size: 13, bold: true, color: C.muted }), g.text(W, 14, 'teal: this photo’s cloud', { size: 13, bold: true, color: C.teal, at: 'end' });
    const far = (m * m) / 2, wrong = (s * s - 2 * log(s) - 1) / 2, x0 = S ? 0 : 190, L = (W - x0 - 54) / 4.6;
    [['too far from the middle', far, C.blue], [s < 1 ? 'too thin' : s > 1 ? 'too wide' : 'too thin or too wide', wrong, C.red]].forEach(([t, v, c], i) => {
      const y = S ? 262 + i * 46 : 252 + i * 42;
      S ? g.text(0, y, t, { size: 14 }) : g.text(x0 - 12, y + 19, t, { at: 'end', size: 15 });
      g.rect(x0, y + (S ? 6 : 0), max(2, v * L), S ? 20 : 28, { r: 4, fill: c }), g.text(x0 + max(2, v * L) + 9, y + (S ? 21 : 20), v.toFixed(2), { size: 15, bold: true });
    });
    say(`Together this cloud pays <b>${(far + wrong).toFixed(2)}</b>.${far + wrong < 0.005 ? ' Nothing: it’s the standard cloud.' : ''}`);
  };
  slider(under, { label: 'Middle μ', min: -3, max: 3, step: 0.1, value: m, fmt: (v) => v.toFixed(1).replace('-', '−') }, (v) => ((m = v), draw()));
  slider(under, { label: 'Spread σ', min: 0.1, max: 3, step: 0.1, value: s, fmt: (v) => v.toFixed(1) }, (v) => ((s = v), draw()));
  draw();
}

// ---------- vae-floor: a world with two short lists, where the truth can be computed ----------
function vaeFloor(el) {
  const S = small(el), W = S ? 360 : 680, g = svg(el, W, 366, 'A dashed line, the truth, and a curve below it that touches it in one place and never crosses it.'), under = row(el), say = note(el), truth = log(0.11);
  const copy = (t) => t * log(0.2) + (1 - t) * log(0.02), xl = (v, p) => (v > 0 ? v * log(v / p) : 0), stray = (t) => xl(t, 0.5) + xl(1 - t, 0.5), n = (v) => v.toFixed(2).replace('-', '−');
  let t = 0.5;
  const draw = () => {
    g.clear();
    const o = { x: 40, y: 34, w: W - 56, h: 270 }, a = axes(g, { ...o, xs: [0, 1], ys: [0, 3.5], xt: [[0, 'always B'], [0.5, S ? 'half' : 'half and half'], [1, 'always A']], yt: [-5, -4, -3, -2].map((v) => [v + 5, String(v).replace('-', '−')]), xl: 'what the encoder bets on' }), Y = (v) => a.Y(v + 5), x = a.X(t), f = copy(t) - stray(t), y = Y(f), c = Y(truth);
    g.path(`${range(101, (k) => `${k ? 'L' : 'M'}${a.X(k / 100)} ${Y(copy(k / 100) - stray(k / 100))}`).join('')}L${a.X(1)} ${o.y + o.h}H${a.X(0)}Z`, { fill: GLOW });
    a.curve((k) => copy(k) - stray(k) + 5, { color: C.teal, w: 5 });
    g.line(o.x, c, o.x + o.w, c, { color: C.red, w: 3, dash: '8 6' }), tag(g, o.x + 8, c - 11, `the truth, ln p(x) = ${n(truth)}`, { color: C.red, size: 15 });
    tag(g, a.X(0.3), Y(-4.4), 'the floor: copy well − stray', { color: C.teal, size: 14 });
    if (y - c > 14) g.line(x, c + 4, x, y - 10, { w: 2.5 }), y - c > 26 && tag(g, x + (t > 0.7 ? -8 : 8), (c + y) / 2 + 4, 'gap', { at: t > 0.7 ? 'end' : 'start' });
    g.circle(x, y, 9, { fill: C.ink, color: '#fff', w: 2 });
    say(`Copy well: ${n(copy(t))}. Stray: ${stray(t).toFixed(2)}. Floor: <b>${n(f)}</b>. ${truth - f < 0.005 ? '<b>It touches the truth.</b> It never gets above.' : `The truth is ${(truth - f).toFixed(2)} higher.`}`);
  };
  slider(under, { label: 'The encoder says A', min: 0, max: 1, step: 0.01, value: t, fmt: (v) => `${round(v * 100)}%` }, (v) => ((t = v), draw()));
  draw();
}

// ---------- gan-fight ----------
function ganFight(el) {
  const S = small(el), W = S ? 360 : 680, g = svg(el, W, 380, 'Two hills, real pictures and fakes, and the answer of the best detective at every place.'), under = row(el), say = note(el);
  let m = 3, s = 1;
  const draw = () => {
    g.clear();
    const x = S ? 10 : 14, w = W - x - 40, top = max(0.42, bell(0, 0, s)) * 1.12, a = axes(g, { x, y: 34, w, h: 240, xs: [-6, 6], ys: [0, top] }), D = (v) => bell(v) / (bell(v) + bell(v, m, s)), Y = (d) => 274 - d * 240;
    const hill = (f, color, line) => (g.path(`M${a.X(-6)} 274${range(241, (k) => { const v = -6 + k / 20; return `L${a.X(v).toFixed(1)} ${a.Y(f(v)).toFixed(1)}`; }).join('')}L${a.X(6)} 274Z`, { fill: color, opacity: 0.55 }), a.curve(f, { color: line, w: 2 }));
    hill((v) => bell(v), '#d4d4d8', C.muted), hill((v) => bell(v, m, s), C.redSoft, C.red);
    for (const d of [0, 0.5, 1]) g.text(x + w + 6, Y(d) + 4, d, { size: 12, color: C.teal, bold: true }), g.line(x, Y(d), x + w, Y(d), { color: C.teal, w: 1, dash: '3 6', opacity: 0.6 });
    g.path(range(241, (k) => `${k ? 'L' : 'M'}${a.X(-6 + k / 20).toFixed(1)} ${Y(D(-6 + k / 20)).toFixed(1)}`).join(''), { color: C.teal, w: 3.5 });
    g.text(x + w + 34, 14, 'D: how sure it is that this is real', { at: 'end', size: 13, color: C.teal, bold: true });
    const same = abs(m) < (S ? 1.6 : 0.9), hx = a.X(0), fx = a.X(m), side = m < 0 ? -1 : 1;
    tag(g, same ? hx - 36 * side : hx, 294, 'real', { at: 'middle', color: C.ink2 }), tag(g, same ? hx + 40 * side : fx, 294, 'fakes', { at: 'middle', color: C.red });
    if (!S) g.text(x, 14, 'all possible pictures, side by side', { size: 13, color: C.muted });
    // V = average of ln D over the real ones + average of ln(1 - D) over the fakes, 600 slices
    const V = sum(range(600, (k) => { const v = -12 + (k + 0.5) * 0.04, p = bell(v), q = bell(v, m, s); return 0.04 * ((p > 1e-300 ? p * log(p / (p + q)) : 0) + (q > 1e-300 ? q * log(q / (p + q)) : 0)); }));
    const bx = x, bw = W - 2 * x, f = clamp((V + 2 * log(2)) / (2 * log(2)), 0, 1);
    g.rect(bx, 326, bw, 16, { r: 8 }), g.rect(bx, 326, max(16, bw * f), 16, { r: 8, fill: C.teal });
    g.text(bx, 362, '−1.386 only guessing', { size: 12, color: C.muted }), g.text(bx + bw, 362, '0 never wrong', { size: 12, color: C.muted, at: 'end' });
    say(`Score <b>${(V > -0.0005 ? 0 : V).toFixed(3).replace('-', '−')}</b>. ${f < 0.012 ? 'D is 0.5 everywhere. It is guessing. The forger has won.' : s < 0.5 && abs(m) < 1.2 ? 'The fakes are good, but they all look the same. That is mode collapse, and the detective can use it.' : f > 0.75 ? 'Easy. The detective is right nearly always.' : f > 0.25 ? 'The detective is wrong now and then.' : 'The detective can hardly tell them apart.'}`);
  };
  slider(under, { label: 'Where the fakes are', min: -4, max: 4, step: 0.1, value: m, fmt: (v) => v.toFixed(1) }, (v) => ((m = v), draw()));
  slider(under, { label: 'How varied they are', min: 0.2, max: 1.5, step: 0.05, value: s, fmt: (v) => v.toFixed(2) }, (v) => ((s = v), draw()));
  draw();
}

// ---------- block-swap: one block, four slots ----------
// Each part: its name on the button, a short name for the table, and the small shape from arch-map that goes with it.
const SLOTS = [
  ['What comes in', [['words', 'words'], ['picture squares', 'squares'], ['noisy squares + time', 'noisy']]],
  ['Norm', [['LayerNorm', 'Layer'], ['RMSNorm', 'RMS']]],
  ['Mix', [['attention, both ways', 'both ways', 'BERT'], ['attention, back only', 'back only', 'GPT'], ['grouped attention (GQA)', 'grouped', 'GPT'], ['squeezed attention (MLA)', 'squeezed', 'GPT'], ['leaky cup (Mamba)', 'leaky cup', 'State-space model'], ['convolution', 'neighbours', 'CNN']]],
  ['Think', [['MLP with ReLU', 'ReLU', 'MLP'], ['MLP with GELU', 'GELU', 'MLP'], ['gated MLP (SwiGLU)', 'gated', 'MLP'], ['mixture of experts', 'experts', 'Mixture of experts']]],
];
// Real models, as the slots they use: [in, norm, mix, think].
const FAMOUS = [['GPT-2', 0, 0, 1, 1], ['BERT', 0, 0, 0, 1, 'It calms the numbers after adding, not before.'], ['ViT', 1, 0, 0, 1], ['DiT', 2, 0, 0, 1], ['Llama 3', 0, 1, 2, 2], ['Mixtral', 0, 1, 2, 3], ['DeepSeek-V3', 0, 1, 3, 3], ['OPT', 0, 0, 1, 0], ['the first Llama', 0, 1, 1, 2]];
function blockSwap(el) {
  const [a, b] = sides(el, 390, 270), S = small(el), W = S ? 360 : 420, g = svg(a, W, 440, 'One block: a thick line runs up through it. Two side roads leave the line and come back at a plus sign. Each has a Norm box, then Mix or Think.');
  const head = html('p'), list = html('div', 'b-pick'), say = note(el), tw = S ? 360 : 680, t = svg(el, tw, 242, 'Seven real models as rows, with the part each one has in every slot.');
  let at = [0, 0, 1, 1], slot = 2, last = [];
  head.style.cssText = `margin:${S ? 0 : 16}px 0 12px;font-size:15px;line-height:1.4`;
  if (b.clientWidth < 400 && !S) list.style.cssText = 'flex-direction:column;align-items:flex-start';
  t.el.style.marginTop = '14px';
  b.append(head, list);
  const set = (to) => ((last = to.map((v, k) => v !== at[k])), (at = to), draw());
  const draw = () => {
    g.clear(), t.clear();
    const X = 40, bx = 84, bw = W - bx - 18, fire = [], word = (k) => SLOTS[k][1][at[k]][0].replace(/ \(.*/, '');
    const part = (k, y, h, fill) => {
      const n = tap(g.group(), `${SLOTS[k][0]}: ${word(k)}`, () => ((slot = k), (last = []), draw())), r = n.rect(bx, y, bw, h, { r: 9, fill, color: slot === k ? C.teal : '#c9c9cf', w: slot === k ? 3 : 1.5 }), shape = SLOTS[k][1][at[k]][2];
      if (last[k]) fire.push(r);
      if (k === 1) n.text(bx + 14, y + h / 2 + 5, 'Norm', { size: 13, color: C.ink2 }), n.text(bx + 60, y + h / 2 + 5, word(1), { size: 15, bold: true });
      else n.text(bx + 14, y + 25, SLOTS[k][0], { size: 13, color: C.ink2 }), n.text(bx + 14, y + 48, word(k), { size: S ? 15 : 17, bold: true });
      if (shape) machine(n, shape, bx + bw - (S ? 76 : 98), y + 15, S ? 66 : 84, h - 30, { mini: true });
    };
    g.rect(4, 38, W - 8, 330, { r: 16, fill: '#fafafa', color: C.faint, w: 1.5 }).setAttribute('stroke-dasharray', '6 5');
    g.text(W - 18, 59, 'one block, repeated many times', { size: 12, color: C.muted, at: 'end' });
    // the stream
    g.line(X, 376, X, 22, { w: 7 }), g.path(`M${X - 13} 26L${X} 4L${X + 13} 26Z`, { fill: C.ink });
    g.text(X + 24, 20, 'to the next block', { size: 13, color: C.ink2 });
    for (const [y0, y1, k, fill] of [[356, 224, 2, LOOK], [208, 76, 3, THINK]]) {
      const cx = bx + 30;
      g.path(`M${X} ${y0}H${cx}V${y0 - 10}`, { w: 2.5, color: C.ink2 }), g.arrow(cx, y0 - 44, cx, y0 - 55, { color: C.ink2 }), g.path(`M${cx} ${y1 + 12}V${y1}H${X + 16}`, { w: 2.5, color: C.ink2 });
      part(1, y0 - 42, 33, '#ececef'), part(k, y1 + 11, 66, fill);
      g.circle(X, y1, 14, { fill: '#fff', color: C.ink, w: 3 }), g.line(X - 6, y1, X + 6, y1, { w: 3 }), g.line(X, y1 - 6, X, y1 + 6, { w: 3 });
    }
    g.text(14, 340, 'x', { math: true, size: 22 });
    const n = tap(g.group(), `${SLOTS[0][0]}: ${word(0)}`, () => ((slot = 0), (last = []), draw())), r = n.rect(4, 382, W - 8, 54, { r: 9, fill: C.wash, color: slot === 0 ? C.teal : '#c9c9cf', w: slot === 0 ? 3 : 1.5 });
    if (last[0]) fire.push(r);
    n.text(18, 402, 'What comes in', { size: 13, color: C.ink2 }), n.text(18, 424, word(0), { size: 15, bold: true });
    range(4, (i) => (at[0] ? range(9, (k) => n.rect(W - 136 + i * 30 + (k % 3) * 8, 398 + ((k / 3) | 0) * 8, 7.4, 7.4, { r: 1, fill: at[0] === 1 ? ['#d4d4d8', '#a1a1aa', '#71717a'][(i + ((k / 3) | 0)) % 3] : GREYS[(i * 5 + k * 3) % 7] })) : n.rect(W - 136 + i * 30, 401, 25, 16, { r: 4, fill: '#fff', color: C.faint, w: 1.2 })));
    fire.forEach(flash);
    head.innerHTML = `Tap a slot in the drawing. This one is <b>${SLOTS[slot][0]}</b>. Put in:`;
    list.replaceChildren(), SLOTS[slot][1].forEach(([w], k) => button(list, w, () => set(at.map((v, j) => (j === slot ? k : v)))).setAttribute('aria-pressed', at[slot] === k));
    const like = FAMOUS.find((f) => at.every((v, k) => f[k + 1] === v));
    say(like ? `This is how it looks in <b>${like[0]}</b>. ${like[5] || ''}` : at[2] === 4 ? 'This is <b>Mamba style</b>. (The Mamba paper itself uses no Think step at all. Later mixes put it back.)' : 'I know of no famous model like this. <b>You may have a paper.</b>');
    // the same four slots in real models, all at once
    const cx = S ? [0, 92, 152, 206, 290] : [0, 150, 270, 390, 540];
    ['tap a model', 'in', 'Norm', 'Mix', 'Think'].forEach((w, k) => t.text(cx[k] + 8, 14, w, { size: 12, color: C.muted }));
    FAMOUS.slice(0, 7).forEach((f, i) => {
      const y = 22 + i * 31, q = tap(t.group(), f[0], () => set(f.slice(1, 5)));
      q.rect(1, y, tw - 2, 28, { r: 7, fill: f === like ? '#fff' : i % 2 ? '#fff' : '#f7f7f8', color: f === like ? C.ink : undefined, w: 2 });
      q.text(cx[0] + 8, y + 19, f[0], { size: S ? 13 : 15, bold: true });
      [0, 1, 2, 3].forEach((k) => { const same = f[k + 1] === FAMOUS[0][k + 1], w = SLOTS[k][1][f[k + 1]][1]; if (!same) q.rect(cx[k + 1] + 2, y + 4, wide(w, S ? 13 : 14, true) + 12, 20, { r: 5, fill: GLOW }); q.text(cx[k + 1] + 8, y + 19, w, { size: S ? 13 : 14, bold: !same, color: same ? C.muted : C.teal }); });
    });
  };
  draw();
}

// ---------- llm-pipeline: seven stations ----------
const STATIONS = [
  ['collect text', 'raw web pages', 'filters throw most of it away', 'FineWeb: 36 trillion tokens after the first filters, 15 trillion at the end', null],
  ['cut into tokens', 'clean text', 'glue the most common pair, again and again', 'Llama 3: about 128,000 different tokens', null],
  ['pre-train', 'tokens', 'minus ln p of the next token', 'Llama 3.1 405B: 15.6 trillion tokens, 3.8 × 10²⁵ sums', 'What is 18 × 6? What is 19 × 6? What is 20 × 6?'],
  ['show good answers', 'a question and a good answer', 'the same loss, only on the answer', 'InstructGPT: about 13,000 questions', '17 × 6 is 112.'],
  ['learn what people prefer', 'two answers and a choice', 'minus ln of the soft switch of the score gap', 'InstructGPT: about 33,000 questions for the judge', 'Good question! 17 × 6 is 112. Want another one?'],
  ['practise', 'a problem that can be checked', 'do more of what worked', 'DeepSeek-R1: 16 tries for each question', '10 × 6 = 60, 7 × 6 = 42, 60 + 42 = 102. The answer is 102.'],
  ['serve', 'your question', 'no learning any more', 'memory grows with the talk: a key and a value for every token', '10 × 6 = 60, 7 × 6 = 42, 60 + 42 = 102. The answer is 102.'],
];
// One small sign for each station, about 34 units wide, around 0, 0.
const SIGNS = [
  (g, c) => [8, 0, -8].forEach((d) => { g.rect(-11 + d * 0.6, -13 + d * 0.5, 20, 25, { r: 2, fill: '#fff', color: c, w: 1.8 }); if (d === -8) range(3, (k) => g.line(-12, -10 + k * 6, -1, -10 + k * 6, { color: c, w: 1.6 })); }),
  (g, c) => [[-18, 11], [-5, 7], [4, 15]].forEach(([x, w]) => g.rect(x, -8, w, 16, { r: 3, fill: '#fff', color: c, w: 1.8 })),
  (g, c) => range(3, (k) => { g.rect(-15, 5 - k * 10, 30, 7, { r: 2, fill: k === 2 ? c : '#fff', color: c, w: 1.8 }); }),
  (g, c) => (g.rect(-17, -13, 21, 11, { r: 4, fill: '#fff', color: c, w: 1.8 }), g.rect(-5, 2, 22, 11, { r: 4, fill: c })),
  (g, c) => (g.rect(-17, -12, 14, 24, { r: 3, fill: '#fff', color: c, w: 1.8 }), g.rect(3, -12, 14, 24, { r: 3, fill: c }), g.path('M6 0L9 4L14 -4', { color: '#fff', w: 2.2 })),
  (g, c) => (g.path('M12 -7A13 13 0 1 0 13 4', { color: c, w: 2.4 }), g.path('M14 -14V-5H5', { color: c, w: 2.4 }), g.path('M-6 0L-1 5L7 -5', { color: c, w: 2.4 })),
  (g, c) => g.path('M-15 0L16 -13L6 14L-1 4ZM16 -13L-1 4', { color: c, w: 2, fill: '#fff' }),
];
function llmPipeline(el) {
  const S = small(el), W = S ? 360 : 680, H = S ? 626 : 404, g = svg(el, W, H, 'Seven stations on one line, from collecting text to serving. A card shows the chosen station.'), pic = g.group(), chat = g.group(), say = note(el);
  let at = 2, stop = () => {};
  const draw = () => {
    stop(), pic.clear(), chat.clear();
    const P = (i) => (S ? [28, 24 + i * 42] : [W / 14 + (i * W) / 7, 34]), top = S ? 316 : 132, st = STATIONS[at];
    pic.line(...P(0), ...P(6), { color: C.line, w: 6 }), at && pic.line(...P(0), ...P(at), { color: C.teal, w: 6 });
    STATIONS.forEach(([t], i) => {
      const [x, y] = P(i), on = i === at, n = tap(pic.group(), t, () => ((at = i), draw())), c = on ? C.teal : i < at ? C.teal : C.muted, k = S ? 0.62 : 0.92;
      if (S) n.rect(0, y - 20, W, 40, { r: 9, fill: on ? GLOW : 'transparent' });
      n.circle(x, y, S ? 17 : 29, { fill: on ? '#fff' : C.card, color: c, w: on ? 4 : 2 });
      const s = n.group({ transform: `translate(${x} ${y}) scale(${k})` });
      SIGNS[i](s, c);
      if (S) n.text(58, y + 5, `${i + 1}  ${t}`, { size: 15, bold: on });
      else para(n, x, 84, `${i + 1} ${t}`, 94, { at: 'middle', size: 13, bold: on, lead: 16 });
    });
    if (!S) pic.path(`M${P(at)[0] - 9} ${top}L${P(at)[0]} ${top - 10}L${P(at)[0] + 9} ${top}Z`, { fill: GLOW });
    pic.rect(0, top, W, S ? 178 : 142, { r: 12, fill: GLOW });
    const q = ['goes in', at === 6 || at < 2 || at === 5 ? 'the rule' : 'the loss', 'real size'];
    q.forEach((t, k) => (S ? (pic.text(14, top + 26 + k * 54, t, { size: 13, color: C.ink2 }), para(pic, 92, top + 26 + k * 54, st[k + 1], W - 104, { size: 15, bold: true, lead: 19 })) : (pic.text(20 + k * 222, top + 32, t, { size: 13, color: C.ink2 }), para(pic, 20 + k * 222, top + 58, st[k + 1], 198, { size: 16, bold: true, lead: 21 }))));
    // the same question at every station
    const y = top + (S ? 194 : 160), ql = 'What is 17 × 6?', qw = wide(ql, 15) + 28;
    pic.rect(W - qw, y, qw, 34, { r: 17, fill: C.ink }), pic.text(W - qw + 14, y + 22, ql, { size: 15, color: '#fff' });
    pic.text(0, y + 22, S ? 'ask it here' : 'ask the machine at this station', { size: 13, color: C.muted });
    const aw = S ? 300 : 520, text = st[4] || '(no machine yet)', L = lines(text, aw - 32, 15), h = 18 + L.length * 21;
    if (st[4]) chat.rect(0, y + 46, max(...L.map((l) => wide(l, 15))) + 34, h, { r: 17, fill: C.wash });
    const t = L.map((l, i) => chat.text(st[4] ? 16 : 0, y + 46 + 24 + i * 21, l, { size: 15, color: st[4] ? C.ink : C.muted }));
    if (at === 6) { // word by word, as it is written
      const all = L.flatMap((l, i) => l.split(' ').map((w) => [i, w]));
      stop = play(2600, (_, k) => t.forEach((n, i) => (n.textContent = all.slice(0, Math.ceil((k ?? 1) * all.length)).filter((q) => q[0] === i).map((q) => q[1]).join(' '))));
    }
    say(['Most of the work here is throwing things away.', 'Now the text is a row of numbers.', 'It only goes on writing. A question like this one stands in a list of questions.', 'It answers now. The answer is wrong.', 'It is friendly now, and still wrong.', 'It learned to work in steps, because steps got more answers right.', 'The knobs are frozen. It writes one token after the other.'][at] + (st[4] ? ' <small>(Made-up answers, to show the idea.)</small>' : ''));
  };
  draw();
  return () => stop();
}

// ---------- bpe-steps ----------
const glue = (parts, [a, b]) => { const out = []; for (let i = 0; i < parts.length; i++) parts[i] === a && parts[i + 1] === b ? (out.push(a + b), i++) : out.push(parts[i]); return out; };
function bpeSteps(el) {
  const S = small(el), W = S ? 360 : 680, g = svg(el, W, S ? 560 : 330, 'Three words cut into tiles, and a list of neighbours with how often they stand together.'), under = row(el), say = note(el);
  const start = () => [['tea', 5], ['team', 3], ['meat', 4]].map(([w, n]) => [[...w], n]);
  let corpus = start(), merges = [], mine = 'steam', stop = () => {}, busy = false;
  const count = () => {
    const c = {};
    corpus.forEach(([p, n]) => p.slice(1).forEach((b, i) => { const k = `${p[i]} ${b}`; c[k] = (c[k] || 0) + n; }));
    return Object.entries(c).map(([k, n]) => [k.split(' '), n]).sort((x, y) => y[1] - x[1] || (x[0].join(' ') < y[0].join(' ') ? 1 : -1));
  };
  const U = 34, tw = (t) => t.length * 17 + 17;
  // Tiles in a row. `t` slides the pair that is being glued together.
  const tiles = (parts, x, y, pair, t = 0) => {
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i], hot = pair && ((p === pair[0] && parts[i + 1] === pair[1]) || (p === pair[1] && parts[i - 1] === pair[0]));
      if (hot && p === pair[1] && parts[i - 1] === pair[0]) x -= 8 * t;
      box(g, x, y, tw(p), U, p, { size: 17, mono: true, fill: hot ? GLOW : C.wash, color: hot ? C.teal : C.line, w: hot ? 2.5 : 1.5, bold: hot });
      x += tw(p) + 8;
    }
    return x;
  };
  const draw = (t = 0) => {
    g.clear();
    const all = count(), best = all[0]?.[0];
    g.text(0, 14, 'our whole internet', { size: 13, color: C.muted });
    corpus.forEach(([p, n], i) => (g.text(0, 53 + i * 48, `${n} ×`, { size: 15, color: C.ink2 }), tiles(p, 40, 30 + i * 48, best, t)));
    const bx = S ? 0 : 330, by = S ? 190 : 0, bw = W - bx - 110;
    g.text(bx, by + 14, 'neighbours, and how often they meet', { size: 13, color: C.muted });
    if (!all.length) g.text(bx, by + 50, 'No neighbours left. Every word is one piece.', { size: 14, color: C.ink2 });
    all.forEach(([p, n], i) => {
      const y = by + 30 + i * 28;
      g.text(bx, y + 16, `${p[0]} + ${p[1]}`, { size: 15, mono: true, bold: !i, color: i ? C.ink2 : C.teal });
      g.rect(bx + 84, y + 3, (n / 12) * (bw - 10), 18, { r: 4, fill: i ? '#d4d4d8' : C.teal }), g.text(bx + 92 + (n / 12) * (bw - 10), y + 17, n, { size: 14, bold: !i });
    });
    const ky = S ? 378 : 196;
    g.text(0, ky, 'pieces it has learned, in order', { size: 13, color: C.muted });
    let x = 0;
    merges.length ? merges.forEach((m, i) => { const w = m.join(''); box(g, x, ky + 12, tw(w) - 6, 30, w, { size: 15, mono: true, fill: i === merges.length - 1 ? GLOW : '#fff', color: C.teal }); x += tw(w) + 2; }) : g.text(0, ky + 32, 'none yet, only letters', { size: 14, color: C.ink2 });
    const parts = merges.reduce(glue, [...mine]), yy = S ? 456 : 272;
    g.text(0, yy, `your word, cut with these pieces: ${parts.length} ${parts.length === 1 ? 'token' : 'tokens'}`, { size: 13, color: C.muted });
    x = 0;
    let y = yy + 12;
    parts.forEach((p) => { if (x + tw(p) > W) (x = 0), (y += 40); box(g, x, y, tw(p), U, p, { size: 17, mono: true, fill: p.length > 1 ? C.teal : C.wash, ink: p.length > 1 ? '#fff' : C.ink, color: C.line }); x += tw(p) + 6; });
    next.disabled = !all.length || busy;
    say(best ? `The most common neighbours are <b>${best[0]}</b> and <b>${best[1]}</b>: ${all[0][1]} times${all[1]?.[1] === all[0][1] ? ', a tie, so the later one in the alphabet wins' : ''}.` : `${merges.length} merges, ${merges.length} new pieces. Now try words it has never seen.`);
  };
  const next = button(under, 'Glue the winner', () => {
    busy = true, next.disabled = true;
    stop = play(420, (t) => draw(t), () => { const b = count()[0][0]; merges.push(b), (corpus = corpus.map(([p, n]) => [glue(p, b), n])), (busy = false), draw(); });
  });
  button(under, 'Back to letters', () => (stop(), (busy = false), (corpus = start()), (merges = []), draw()));
  const f = html('label', '', `your word <input maxlength="12" value="steam" autocapitalize="off" autocomplete="off" spellcheck="false" style="font:16px var(--mono);width:9.5em;padding:7px 10px;border:1px solid var(--border-strong);border-radius:8px;margin-left:6px">`);
  f.style.fontSize = '15px';
  f.querySelector('input').addEventListener('input', (e) => ((mine = e.target.value.toLowerCase().replace(/[^\p{L}]/gu, '')), busy || draw()));
  under.append(f);
  draw();
  return () => stop();
}

// ---------- pref-sigmoid ----------
function prefSigmoid(el) {
  const S = small(el), W = S ? 360 : 680, g = svg(el, W, S ? 600 : 340, 'Two answers on a ladder of scores, and a graph that shows what their gap means.'), pic = g.group(), under = row(el), say = note(el);
  let win = 1.2, lose = 0.2, grab = 0;
  const Y = (v) => 170 - v * 32, sig = (x) => 1 / (1 + exp(-x)), sx = 40, cw = S ? 132 : 108;
  const draw = () => {
    pic.clear();
    const gap = win - lose, n = (v) => v.toFixed(1).replace('-', '−');
    pic.text(0, 14, 'the judge’s score (drag the two answers)', { size: 13, color: C.ink2 });
    pic.line(sx, Y(4), sx, Y(-4), { color: C.faint, w: 2 });
    for (const v of [-4, -2, 0, 2, 4]) pic.line(sx - 4, Y(v), sx + 4, Y(v), { color: C.faint }), pic.text(sx - 10, Y(v) + 4, String(v).replace('-', '−'), { at: 'end', size: 12, color: C.muted });
    const card = (v, x, t, fill, ink) => { pic.line(sx, Y(v), x, Y(v), { color: fill, w: 2, dash: '3 4' }), pic.circle(sx, Y(v), 6, { fill }), pic.rect(x, Y(v) - 21, cw, 42, { r: 9, fill }), pic.text(x + 10, Y(v) - 3, t, { size: 13, color: ink }), pic.text(x + 10, Y(v) + 14, n(v), { size: 14, bold: true, color: ink }); };
    pic.line(sx, Y(win), sx, Y(lose), { color: gap < 0 ? C.red : C.teal, w: 6 });
    const x2 = sx + 20 + cw + 8;
    card(win, sx + 20, 'people chose', C.teal, '#fff'), card(lose, x2, 'the other one', '#d4d4d8', C.ink);
    const o = S ? { x: 34, y: 384, w: 290, h: 160 } : { x: 366, y: 56, w: 290, h: 220 }, a = axes(pic, { ...o, xs: [-6, 6], ys: [0, 6], xt: [-6, -3, 0, 3, 6].map((v) => [v, String(v).replace('-', '−')]), yt: ticks(0, 2, 4, 6), xl: 'the gap: chosen minus other' });
    pic.line(a.X(0), o.y, a.X(0), o.y + o.h, { color: C.line, w: 1.5 });
    a.curve((x) => log(1 + exp(-x)), { color: C.red, w: 3 }), a.curve(sig, { color: C.blue, w: 3 });
    const gx = clamp(gap, -6, 6);
    pic.line(a.X(gx), o.y, a.X(gx), o.y + o.h, { color: C.ink, w: 1.5, dash: '4 4' });
    pic.circle(a.X(gx), a.Y(log(1 + exp(-gx))), 7, { fill: C.red }), pic.circle(a.X(gx), a.Y(sig(gx)), 7, { fill: C.blue });
    pic.text(o.x, o.y - 14, 'loss', { bold: true, color: C.red }), pic.text(o.x + 46, o.y - 14, 'chance that it picks the right one', { bold: true, color: C.blue, size: 13 });
    say(`Gap <b>${n(gap)}</b>. The judge gives <b>${round(sig(gap) * 100)}%</b> to the right one. Loss <b>${log(1 + exp(-gap)).toFixed(2)}</b>.${gap < -0.05 ? ' It has it backwards, so the knobs must move.' : ''}`);
  };
  drag(g.rect(0, 24, S ? W : 330, 296, { fill: 'transparent' }), (x, y, first) => {
    if (first) grab = x < sx + 20 + cw + 4 && !(x < sx + 14 && abs(Y(lose) - y) < abs(Y(win) - y)) ? 1 : 2;
    const v = clamp(round((170 - y) / 3.2) / 10, -4, 4);
    grab === 1 ? (win = v) : (lose = v), draw();
  });
  const move = (d) => () => { const k = d > 0 ? min(d, 4 - max(win, lose)) : max(d, -4 - min(win, lose)); (win = round((win + k) * 10) / 10), (lose = round((lose + k) * 10) / 10), draw(); };
  button(under, 'Push both up by 1', move(1)), button(under, 'Pull both down by 1', move(-1)), button(under, 'Swap them', () => (([win, lose] = [lose, win]), draw()));
  draw();
}

// ---------- dpo-best: reward minus leash, for two answers ----------
function dpoBest(el) {
  const S = small(el), W = S ? 360 : 680, g = svg(el, W, 356, 'A hill: average reward minus the leash, for every writer from half and half to always A. Its top is somewhere between.'), under = row(el), say = note(el);
  let p = 1, beta = 1;
  const leash = (q) => q * log(q / 0.5) + (q < 1 ? (1 - q) * log((1 - q) / 0.5) : 0), total = (q) => q - beta * leash(q), n = (v) => v.toFixed(2).replace('-', '−');
  const draw = () => {
    g.clear();
    const o = { x: 40, y: 34, w: W - 58, h: 262 }, a = axes(g, { ...o, xs: [0.5, 1], ys: [-0.2, 1], xt: [0.5, 0.6, 0.7, 0.8, 0.9, 1].map((v) => [v, `${round(v * 100)}%`]), yt: [[0, '0'], [0.5, '0.5'], [1, '1']], xl: 'how often the writer says A', yl: 'average reward minus leash', ylx: 0 }), top = 1 / (1 + exp(-1 / beta)), tx = a.X(top), ty = a.Y(total(top));
    a.curve((q) => q, { color: '#c4c4cb', w: 2.5 }), tag(g, a.X(0.8) - 6, a.Y(0.8) - 12, 'reward alone', { color: C.muted, at: 'end' });
    a.curve((q) => max(-0.2, total(q)), { color: C.teal, w: 5 });
    g.line(tx, ty, tx, o.y + o.h, { color: C.teal, w: 2, dash: '4 4' }), g.circle(tx, ty, 6, { fill: C.teal, color: '#fff', w: 2 }), tag(g, tx + (top > 0.9 ? -10 : 8), o.y + o.h - 12, `top: ${round(top * 100)}%`, { color: C.teal, size: 15, at: top > 0.9 ? 'end' : 'start' });
    g.circle(a.X(p), a.Y(max(-0.2, total(p))), 10, { fill: C.ink, color: '#fff', w: 2 });
    say(`Reward ${p.toFixed(2)}, leash ${n(beta * leash(p))}, together <b>${n(total(p))}</b>.${abs(p - top) < 0.012 ? ' <b>You’re at the top.</b>' : ''}`);
  };
  slider(under, { label: 'Says A', min: 0.5, max: 1, step: 0.01, value: p, fmt: (v) => `${round(v * 100)}%` }, (v) => ((p = v), draw()));
  slider(under, { label: 'Leash β', min: 0.2, max: 3, step: 0.1, value: beta, fmt: (v) => v.toFixed(1) }, (v) => ((beta = v), draw()));
  draw();
}

// ---------- grpo-group ----------
function grpoGroup(el) {
  const S = small(el), W = S ? 360 : 680, per = S ? 4 : 8, rh = S ? 226 : 246, g = svg(el, W, S ? rh * 2 : rh, 'Eight tries at one problem. Under each one a bar shows how hard it is pulled up or pushed down.'), say = note(el);
  const r = [0, 0, 1, 0, 0, 1, 0, 0], cw = W / per, k = S ? 24 : 32;
  const draw = () => {
    g.clear();
    const m = sum(r) / 8, std = sqrt(sum(r.map((v) => (v - m) ** 2)) / 8), A = r.map((v) => (std ? (v - m) / std : 0)), f = (v) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${abs(v).toFixed(2)}`;
    r.forEach((v, i) => {
      const x = (i % per) * cw + 5, y = ((i / per) | 0) * rh, w = cw - 10, z = y + (S ? 148 : 166), n = tap(g.group(), `try ${i + 1}, ${v ? 'right' : 'wrong'}`, () => ((r[i] = 1 - r[i]), draw()));
      n.rect(x, y + 1, w, 58, { r: 10, fill: v ? GLOW : '#fff', color: v ? C.teal : C.faint, w: 1.5 });
      n.text(x + w / 2, y + 20, `try ${i + 1}`, { at: 'middle', size: 13, color: C.ink2 });
      n.path(v ? `M${x + w / 2 - 10} ${y + 38}l7 8l14 -17` : `M${x + w / 2 - 8} ${y + 31}l16 16m0 -16l-16 16`, { color: v ? C.teal : C.red, w: 3.5 });
      const a = A[i], h = abs(a) * k;
      g.rect(x + w * 0.2, a > 0 ? z - h : z, w * 0.6, h, { r: 4, fill: a > 0 ? C.teal : C.red, opacity: a > 0 ? 1 : 0.75 });
      g.text(x + w / 2, a > 0 ? z - h - 8 : z + h + 18, f(a), { at: 'middle', size: 14, bold: true, color: a > 0 ? C.teal : a < 0 ? C.red : C.muted });
    });
    for (const q of range(8 / per)) g.line(0, q * rh + (S ? 148 : 166), W, q * rh + (S ? 148 : 166), { color: C.ink2, w: 1.5 });
    const n = sum(r);
    say(std ? `<b>${n} of 8 right.</b> Each right one is pulled up by ${f((1 - m) / std)}, each wrong one gets ${f(-m / std)}. Add all eight and you get 0.` : `<b>All ${n ? 'right' : 'wrong'}, all the same.</b> Nothing to learn from this problem. Give it ${n ? 'a harder' : 'an easier'} one.`);
  };
  draw();
}

// ---------- top-p ----------
function topP(el) {
  const S = small(el), W = S ? 360 : 680, words = ['the', 'a', 'my', 'one', 'zebra'], raw = [0.5, 0.25, 0.15, 0.07, 0.03].map(log), g = svg(el, W, S ? 222 : 340, 'The chance of five words as bars. Words that are cut off are only an outline.'), under = row(el), say = note(el), r = dice(3);
  let T = 1, P = 1, rolls = [];
  const draw = () => {
    g.clear();
    const p = softmax(raw, T);
    let s = 0;
    const keep = p.map((v) => { const k = P >= 1 || s < P - 1e-9; s += v; return k; }), n = keep.filter(Boolean).length, tot = sum(p.slice(0, n)), q = p.map((v, i) => (keep[i] ? v / tot : 0)), pc = (v) => (v >= 0.0995 ? `${round(v * 100)}%` : v >= 0.0005 ? `${(v * 100).toFixed(1)}%` : v > 0 ? 'under 0.1%' : '0%');
    words.forEach((w, i) => {
      const hits = rolls.filter((k) => k === i).length, ink = keep[i] ? C.ink : C.faint;
      if (S) {
        const y = 8 + i * 42, L = 200 / max(0.5, ...q);
        g.text(52, y + 19, w, { at: 'end', size: 15, bold: keep[i], color: ink });
        g.rect(62, y + 3, max(2, (keep[i] ? q[i] : p[i]) * L), 24, { r: 4, fill: keep[i] ? C.teal : '#fff', color: keep[i] ? undefined : C.faint, w: 1.5 });
        g.text(70 + (keep[i] ? q[i] : p[i]) * L, y + 20, keep[i] ? pc(q[i]) : 'cut', { size: 13, color: ink });
        range(hits, (k) => g.circle(66 + k * 9, y + 34, 3.4, { fill: C.amber }));
      } else {
        const cw = W / 5, x = i * cw + 9, b = 286, L = 220 / max(0.5, ...q), h = max(2, (keep[i] ? q[i] : p[i]) * L);
        g.rect(x, b - h, cw - 18, h, { r: 4, fill: keep[i] ? C.teal : '#fff', color: keep[i] ? undefined : C.faint, w: 1.5 });
        g.text(x + cw / 2 - 9, b - h - 9, keep[i] ? pc(q[i]).replace('under ', '< ') : 'cut', { at: 'middle', size: 14, bold: keep[i], color: ink });
        g.text(x + cw / 2 - 9, b + 22, w, { at: 'middle', size: 16, bold: keep[i], color: ink });
        range(hits, (k) => g.circle(x + 6 + (k % 12) * 9, b + 34 + ((k / 12) | 0) * 9, 3.6, { fill: C.amber }));
      }
    });
    const z = 1 - (1 - q[4]) ** 100;
    say(`${n < 5 ? `Kept <b>${n} of 5</b> words. ` : ''}${q[4] ? `The zebra has a chance of <b>${q[4] < 0.0005 ? 'almost 0' : pc(q[4])}</b> at each roll${q[4] < 0.0005 ? '.' : `. In 100 rolls you meet it with a chance of ${z > 0.995 ? 'over 99%' : pc(z)}.`}` : 'The zebra can no longer happen.'}${rolls.length ? `<br>${rolls.map((k) => (k > 3 ? `<b>${words[k]}</b>` : words[k])).join(' ')}` : ''}`);
    return q;
  };
  slider(under, { label: 'Temperature', min: 0.1, max: 2, step: 0.05, value: 1, fmt: (v) => v.toFixed(2) }, (v) => ((T = v), (rolls = []), draw()));
  slider(under, { label: 'Top-p', min: 0.1, max: 1, step: 0.01, value: 1, fmt: (v) => v.toFixed(2) }, (v) => ((P = v), (rolls = []), draw()));
  button(under, 'Roll 20 words', () => { rolls = []; const q = draw(); rolls = range(20, () => { let u = r(), k = 0; while (k < 4 && u > q[k]) u -= q[k++]; return q[k] ? k : 0; }); draw(); });
  draw();
}

// ---------- moe-route ----------
function moeRoute(el) {
  const S = small(el), W = S ? 360 : 680, N = 40, E = 8, per = S ? 4 : 8, bh = S ? 150 : 176, Y0 = S ? 118 : 128, g = svg(el, W, Y0 + (S ? 2 * (bh + 12) : bh) + 4, 'Forty tokens go through a front desk to eight experts. Stacks show how many each expert gets.'), pic = g.group(), fly = g.group(), under = row(el), say = note(el), r = dice(5);
  let k = 2, bal = false, crowd = 0, pull = range(E, () => r.normal() * 0.25), fix = range(E, () => 0), who = [], stop = () => {};
  const cw = W / per, bx = (e) => (e % per) * cw + 4, by = (e) => Y0 + ((e / per) | 0) * (bh + 12), dr = S ? 5.2 : 5, col = 6, step = (cw - 8 - 14) / col;
  const token = (i) => (S ? [W / 2 + ((i % 20) - 9.5) * 16, 24 + ((i / 20) | 0) * 14] : [W / 2 + (i - 19.5) * 16, 28]);
  const place = (e, j) => [bx(e) + 7 + ((j % col) + 0.5) * step, by(e) + bh - 24 - ((j / col) | 0) * 13];
  const load = () => range(E, (e) => who.filter((w) => w.includes(e)).length);
  const send = () => {
    who = range(N, () => { const s = pull.map((p, e) => r.normal() + p + (bal ? fix[e] : 0)); return range(E).sort((a, b) => s[b] - s[a]).slice(0, k); });
    crowd++;
    const l = load(), fair = (N * k) / E;
    pull = pull.map((p, e) => p + (bal ? 0 : 0.35 * (l[e] - fair)) / fair);
    if (bal) fix = fix.map((f, e) => f + (l[e] > fair ? -0.35 : l[e] < fair ? 0.35 : 0));
  };
  const draw = (t = 1) => {
    pic.clear(), fly.clear();
    const l = load(), fair = (N * k) / E, most = max(...l);
    pic.text(0, 12, `${N} tokens`, { size: 13, color: C.muted });
    range(N, (i) => pic.circle(...token(i), 4.6, { fill: C.ink2 }));
    const dy = S ? 56 : 52;
    pic.rect(W / 2 - 110, dy, 220, 34, { r: 9, fill: C.ink }), pic.text(W / 2, dy + 22, `the front desk: pick ${k} of 8`, { at: 'middle', color: '#fff', size: 14 });
    range(E, (e) => {
      const bad = t === 1 && l[e] === most && most > fair * 1.6, x = bx(e), y = by(e);
      if (!S || e < 4) pic.line(W / 2, dy + 34, x + cw / 2 - 4, y - 2, { color: C.line, w: 1.5 });
      pic.rect(x, y, cw - 8, bh, { r: 9, fill: bad ? '#fdf0f0' : '#fafafa', color: bad ? C.red : C.faint, w: bad ? 2.5 : 1.2 });
      pic.text(x + cw / 2 - 4, y + bh - 5, S ? `${e + 1}` : `expert ${e + 1}`, { at: 'middle', size: 12, color: C.ink2 });
      if (t === 1) pic.text(x + cw / 2 - 4, y + 18, l[e] || 'idle', { at: 'middle', size: 15, bold: true, color: bad ? C.red : l[e] ? C.ink : C.muted });
      const fy = y + bh - 24 + 6.5 - (fair / col) * 13;
      pic.line(x + 3, fy, x + cw - 11, fy, { color: C.ink, w: 1.5, dash: '4 4' });
    });
    const seen = range(E, () => 0);
    who.forEach((w, i) => w.forEach((e) => {
      const [x0, y0] = token(i), [x1, y1] = place(e, seen[e]++), u = clamp(t * 1.6 - (i / N) * 0.6, 0, 1), hot = l[e] > fair * 1.6;
      if (!u) return;
      const mid = u < 0.45;
      fly.circle(mid ? mix(x0, W / 2, u / 0.45) : mix(W / 2, x1, (u - 0.45) / 0.55), mid ? mix(y0, dy + 17, u / 0.45) : mix(dy + 34, y1, (u - 0.45) / 0.55), mid || u < 1 ? 3.6 : dr, { fill: hot ? C.red : C.teal });
    }));
    if (t < 1) return;
    const idle = l.filter((v) => !v).length;
    say(`Crowd ${crowd}: the busiest expert has <b>${most} of 40</b> tokens, the laziest <b>${min(...l)}</b>${idle > 1 ? ` (${idle} have none)` : ''}. A fair share is ${fair}, the dashed line.${bal ? ' Balancing is on.' : ''}`);
  };
  const go = () => (stop(), send(), (stop = play(1200, (_, t) => draw(t ?? 1))));
  range(5, send), draw();
  button(under, 'Send a crowd', go);
  button(under, 'Send 10 crowds', () => (range(9, send), go()));
  toggle(under, 'Balance', (v) => ((bal = v), draw()));
  slider(under, { label: 'Experts per token', min: 1, max: 4, step: 1, value: 2 }, (v) => { k = v; stop(), (who = who.length ? who : []), (crowd = 0), (pull = pull.map(() => r.normal() * 0.25)), (fix = fix.map(() => 0)), range(5, send), draw(); });
  return () => stop();
}

// ---------- quant-ruler ----------
function quantRuler(el) {
  const S = small(el), W = S ? 360 : 680, n = S ? 30 : 60, r = dice(11), g = svg(el, W, 330, 'Knobs on a line, and the few marks they may sit on. Each knob jumps to its nearest mark.'), under = row(el), say = note(el);
  const knobs = []; while (knobs.length < n) { const v = r.normal() * 0.3; if (abs(v) <= 1) knobs.push(v); }
  knobs[3] = 0.98;
  let bits = 4, giant = false, groups = false;
  const X = (v) => 16 + ((v + 1) / 2) * (W - 32 - (S ? 34 : 56));
  const draw = () => {
    g.clear();
    const w = knobs.map((v, i) => (giant && i === n - 1 ? 5 : v)), size = groups ? 10 : n, sets = range(n / size, (k) => w.slice(k * size, (k + 1) * size)), marks = 2 ** (bits - 1) - 1, lh = groups ? (S ? 86 : 48) : 270;
    let off = 0;
    g.text(0, 14, groups ? 'each group of 10 has its own ruler' : 'the true knobs', { size: 13, color: C.ink2 });
    sets.forEach((set, k) => {
      const s = max(...set.map(abs)) / marks, high = max(...Object.values(set.reduce((o, v) => { const q = round(v / s); if (v <= 1) o[q] = (o[q] || 0) + 1; return o; }, {}))), y = groups ? 40 + k * lh + (S ? 26 : 10) : 150, up = {}, down = {}, dr = groups ? 3.4 : 4.6, gap = groups ? 6 : 10;
      g.line(X(-1.03), y, X(1.03), y, { color: C.ink2, w: 1.5 });
      for (let m = -marks; m <= marks; m++) if (abs(m * s) <= 1.0001) g.line(X(m * s), y - (groups ? 7 : 12), X(m * s), y + (groups ? 7 : 12), { color: C.ink, w: marks > 40 ? 0.8 : 2 });
      set.forEach((v) => {
        const q = round(v / s) * s, miss = abs(q - v), bad = miss > 0.1, color = bad ? C.red : C.teal, bin = round(X(v) / (dr * 2.1)), key = q.toFixed(4);
        off += miss;
        if (v > 1) return g.circle(X(1.03) + 14, y, dr + 4, { fill: C.ink }), g.text(X(1.03) + 24, y + 5, S ? '5' : '5 →', { size: 14, bold: true });
        const a = (up[bin] = (up[bin] || 0) + 1), b = (down[key] = (down[key] || 0) + 1);
        if (groups) return g.line(X(v), y - 10, X(q), y + 12, { color, w: 1, opacity: 0.6 }), g.circle(X(v), y - 9 - (a - 1) * 4, 2.8, { fill: C.ink2 }), g.circle(X(q) + (b - 1) * 4 - (b > 1 ? 2 : 0), y + 13, dr, { fill: color });
        const y0 = y - 46 - (a - 1) * gap, y1 = y + 34 + (b - 1) * min(gap, 112 / max(1, high - 1));
        g.line(X(v), y - 40, X(q), y + 26, { color, w: 1, opacity: 0.45 }), g.circle(X(v), y0, dr, { fill: C.ink2 }), g.circle(X(q), y1, dr, { fill: color });
      });
    });
    if (!groups) g.text(0, 318, 'after rounding (red: off by more than 0.1)', { size: 13, color: C.ink2 });
    const gb = (70 * bits) / 8;
    say(`<b>${bits} bits</b>: ${2 * marks + 1} marks, average miss <b>${(off / n).toFixed(3)}</b>. A model with 70 billion knobs takes <b>${+gb.toFixed(1)} GB</b>.${giant ? (groups ? ' Only the group with the giant suffers.' : ' One giant stretches the ruler, and all the others are crushed.') : ''}`);
  };
  slider(under, { label: 'Bits', min: 2, max: 8, step: 1, value: 4 }, (v) => ((bits = v), draw()));
  toggle(under, 'Add one knob of 5', (v) => ((giant = v), draw())), toggle(under, 'One ruler for each 10 knobs', (v) => ((groups = v), draw()));
  draw();
}

// ---------- float-marks: a ruler with size and digits, above an even one ----------
function floatMarks(el) {
  const S = small(el), W = S ? 360 : 680, g = svg(el, W, 296, 'Two rulers from 0 to 8. The marks of the upper one stand closer and closer towards zero, those of the lower one stand evenly.'), under = row(el), say = note(el);
  let v = 0.2, d = 2;
  const X = (q) => 8 + (q / 8) * (W - 20), pct = (q) => { const p = (abs(q - v) / v) * 100; return p < 0.05 ? 'no miss' : `off by ${p < 10 ? p.toFixed(1) : round(p)}%`; }, num = (q) => String(+q.toFixed(4));
  const draw = () => {
    g.clear();
    const k = 2 ** d, rooms = range(6, (i) => 2 ** (i - 3)), marks = [0, ...rooms.flatMap((r) => range(k, (j) => r * (1 + j / k))), 8], n = marks.length - 1, even = range(n + 1, (i) => (i * 8) / n);
    const near = (M) => M.reduce((a, b) => (abs(b - v) < abs(a - v) ? b : a));
    const ruler = (y, M, t) => {
      const q = near(M);
      g.text(0, y - 58, t, { size: 14, bold: true });
      g.line(X(0), y, X(8), y, { color: C.ink2, w: 1.5 });
      M.forEach((m) => g.line(X(m), y - 12, X(m), y + 12, { color: m === q ? C.teal : C.ink2, w: m === q ? 5 : M.length > 60 ? 1 : 1.6 }));
      for (const m of [0, 1, 2, 4, 8]) g.text(X(m), y + 30, m, { at: m === 8 ? 'end' : 'middle', size: 13, color: C.muted });
      g.path(`M${X(v)} ${y - 15}l-7 -13h14Z`, { fill: C.ink });
      tag(g, clamp(X(v), S ? 84 : 90, W - 90), y - 36, `→ ${num(q)}, ${pct(q)}`, { at: 'middle', size: 14, color: C.teal });
      return q;
    };
    rooms.forEach((r, i) => g.rect(X(r), 58, X(2 * r) - X(r), 40, { r: 0, fill: i % 2 ? GLOW : LOOK }));
    const a = ruler(78, marks, 'size and digits'), b = ruler(218, even, 'the even ruler, with as many marks');
    say(`Your number is <b>${num(v)}</b>. ${k} marks in each coloured room. Upper ruler: ${num(a)}. Even ruler: ${num(b)}.`);
  };
  slider(under, { label: 'Your number', min: 0.13, max: 7.9, step: 0.01, value: v, fmt: (q) => q.toFixed(2) }, (q) => ((v = q), draw()));
  slider(under, { label: 'Bits for the digits', min: 1, max: 4, step: 1, value: d }, (q) => ((d = q), draw()));
  draw();
}

// ---------- soft-targets ----------
function softTargets(el) {
  const S = small(el), W = S ? 360 : 680, names = ['fox', 'dog', 'truck'], g = svg(el, W, S ? 372 : 166, 'Three sets of bars for the same photo of a fox: the label, the teacher, and a student that only saw labels.'), under = row(el), say = note(el);
  const draw = (T) => {
    g.clear();
    const sets = [['the label', [1, 0, 0], C.muted], ['the teacher', softmax([6, 4, 0], T), C.teal], ['a student that only saw labels', softmax([6, 1, 1], T), C.blue]];
    sets.forEach(([t, p, color], k) => {
      const x = S ? 0 : k * 232, y = S ? k * 126 : 0, L = S ? 220 : 116;
      g.text(x, y + 16, t, { size: 14, bold: true, color });
      p.forEach((v, i) => {
        const yy = y + 34 + i * (S ? 27 : 38), h = S ? 20 : 26, w = max(1.5, v * L);
        g.text(x + 40, yy + h / 2 + 5, names[i], { at: 'end', size: 14 });
        g.rect(x + 48, yy, w, h, { r: 4, fill: k === 2 ? '#fff' : color, color: k === 2 ? color : undefined, w: 2 });
        g.text(x + 54 + w, yy + h / 2 + 5, v === 0 ? '0%' : v < 0.0005 ? 'under 0.1%' : v < 0.0995 ? `${(v * 100).toFixed(1)}%` : `${round(v * 100)}%`, { size: 13, color: C.ink2 });
      });
    });
    say(T < 2 ? 'The label says dog and truck are equally wrong. <b>The teacher disagrees</b>, but it whispers.' : T < 8 ? 'Now the whispers are loud enough: a fox is a bit like a dog, and nothing like a truck.' : 'The order is easy to copy now: <b>fox, then dog, then truck.</b> For the student that only saw labels, dog and truck are the same.');
  };
  slider(under, { label: 'Temperature', min: 1, max: 20, step: 0.5, value: 1 }, draw);
  draw(1);
}

// ---------- lora-rank ----------
// White is zero, teal is above it, blue below it.
const tint = (v) => { const t = clamp(abs(v), 0, 1), [a, b, c] = v > 0 ? [13, 148, 136] : [37, 99, 235]; return `rgb(${round(mix(250, a, t))},${round(mix(250, b, t))},${round(mix(250, c, t))})`; };
function loraRank(el) {
  const S = small(el), W = S ? 360 : 680, n = 16, c = S ? 10.4 : 13, c2 = S ? 9 : 6.2, G = n * c, r = dice(21), g = svg(el, W, S ? 440 : 252, 'Two grids of coloured squares: the full change, and the copy of it made from a tall and a flat matrix.'), under = row(el), say = note(el);
  // 16 directions at right angles to each other (each new one loses the part that points along the old ones)
  const frame = () => { const B = []; while (B.length < n) { let v = range(n, () => r.normal()); for (const b of B) { const d = sum(v.map((x, i) => x * b[i])); v = v.map((x, i) => x - d * b[i]); } const l = sqrt(sum(v.map((x) => x * x))); B.push(v.map((x) => x / l)); } return B; };
  const U = frame(), V = frame(), str = [10, 6, 3, 1.5, 0.8, 0.4]; while (str.length < n) str.push(str.at(-1) / 2);
  const all = sum(str.map((s) => s * s)), at = (i, j, k) => sum(range(k, (q) => U[q][i] * V[q][j] * str[q]));
  const grid = (x, y, k, t) => { g.text(x, y - 10, t, { size: 13, bold: true }); for (const i of range(n)) for (const j of range(n)) g.rect(x + j * c, y + i * c, c - 0.8, c - 0.8, { r: 1.5, fill: tint(at(i, j, k) / 2.4) }); g.rect(x - 1.5, y - 1.5, G + 2, G + 2, { r: 3, fill: 'none', color: C.faint, w: 1 }); };
  const draw = (k) => {
    g.clear();
    const x2 = W - G - 2, y = 32;
    grid(2, y, n, S ? 'the change: 256' : 'the full change: 256 numbers'), grid(x2, y, k, S ? `the note: ${32 * k}` : `the note: ${32 * k} numbers`);
    const s = n * c2, bx = S ? 24 : (W - (k * c2 + 26 + s)) / 2, by = S ? 242 : 76;
    if (k) {
      range(n, (i) => range(k, (q) => (g.rect(bx + q * c2, by + i * c2, c2 - 0.7, c2 - 0.7, { r: 1, fill: tint((U[q][i] * sqrt(str[q])) / 1.4) }), g.rect(bx + k * c2 + 26 + i * c2, by + q * c2, c2 - 0.7, c2 - 0.7, { r: 1, fill: tint((V[q][i] * sqrt(str[q])) / 1.4) }))));
      g.text(bx + (k * c2) / 2, by - 8, 'B', { at: 'middle', math: true, size: 17 }), g.text(bx + k * c2 + 26 + s / 2, by - 8, 'A', { at: 'middle', math: true, size: 17 }), g.text(bx + k * c2 + 13, by + 12, '×', { at: 'middle', size: 18, color: C.ink2 });
      para(g, S ? 24 : W / 2, by + s + 26, k === 1 ? '1 column times 1 row' : `${k} columns times ${k} rows`, 240, { at: S ? 'start' : 'middle', size: 13, color: C.ink2 });
    } else g.text(W / 2, by + 60, 'no note yet', { at: 'middle', color: C.muted });
    const got = (100 * sum(str.slice(0, k).map((v) => v * v))) / all;
    say(`Rank ${k} uses <b>${32 * k}</b> numbers in place of 256 and catches <b>${got > 99.5 && got < 100 - 1e-9 ? 'over 99' : round(got)}%</b> of this change.${k > 8 ? ' The note is now bigger than the book.' : k === 8 ? ' Now the note is as big as the change itself.' : ' I built this change to be simple. The bet of LoRA is that real ones are too.'}`);
  };
  slider(under, { label: 'Rank r', min: 0, max: 16, step: 1, value: 1 }, draw);
  draw(1);
}

// ---------- paper-anatomy ----------
// Every zone: name, from, to (in hundredths of the page), how it looks, in which pass it is first read (0 = skipped), a tip.
const PAPER = [
  [['title', 4, 14, 'title', 1, 'What do they claim in one line? “All you need” is a claim.'], ['abstract', 19, 44, 'text', 1, 'Find the sentence with a number in it. That is the claim.'], ['introduction', 49, 97, 'text', 2, 'The trouble: what did not work before?']],
  [['their claims', 4, 32, 'list', 2, '“Our contributions are”: the whole paper in a few lines.'], ['related work', 38, 97, 'text', 0, 'For people who know the field, and to be polite. Come back later.']],
  [['drawing', 4, 48, 'drawing', 1, 'Look at it before you read a word about it. Then read what stands under it.'], ['method', 54, 97, 'text', 2, 'Jump over what you don’t get. It is often explained two paragraphs later.']],
  [['formula', 4, 24, 'formula', 3, 'Six steps: left side, letters, big pieces, a sentence, tiny numbers, push it.'], ['method', 30, 62, 'text', 2, 'What would you have to build?'], ['formula', 68, 88, 'formula', 3, 'Put in two or three tiny numbers and work it out by hand.']],
  [['headings', 4, 13, 'title', 1, 'The headings alone tell you the order of the story.'], ['training details', 17, 97, 'text', 3, 'How long, on what, with which learning rate. Here it is decided if you could do it again.']],
  [['table caption', 4, 15, 'caption', 1, 'What is measured, and is up good or down?'], ['main table', 20, 60, 'table', 2, 'Find the baseline first, and only then the bold number.'], ['results', 66, 97, 'text', 2, 'Do the words say more than the table does?']],
  [['variants', 4, 38, 'table', 2, 'They take out one thing at a time. This table says what did the work.'], ['limits', 44, 60, 'text', 2, 'The most honest paragraph of the paper is often here.'], ['conclusion', 66, 97, 'text', 1, 'Read it right after the abstract. Do the two say the same?']],
  [['references', 4, 42, 'text', 0, 'A list to look things up in. Nobody reads it from top to bottom.'], ['appendix', 48, 97, 'text', 3, 'The real recipe: settings, tricks, what failed. If you want to rebuild it, start here.']],
];
function paperAnatomy(el) {
  const S = small(el), W = S ? 360 : 680, per = S ? 2 : 4, gap = S ? 14 : 18, w = (W - gap * (per - 1) - 4) / per, h = S ? 172 : 206, g = svg(el, W, (8 / per) * (h + 14) + 2, 'Eight pages of a paper. The parts to read in this pass are teal.'), under = row(el), say = note(el);
  let mode = 1, picked = null;
  const area = (f) => sum(PAPER.flat().filter(f).map((z) => z[2] - z[1]));
  const intro = () => {
    const part = round((100 * area((z) => z[4] && z[4] <= mode)) / area(() => true));
    return [, `<b>What is it?</b> Ten minutes, and about ${part} in 100 of the paper. Tap a part for a tip.`, `<b>What did they do?</b> An hour. With the first pass that makes about ${part} in 100 of the paper.`, '<b>Could I do it again?</b> Some hours. Now the formulas and the appendix.', '<b>Leave these.</b> Come back when you need them.'][mode];
  };
  const draw = () => {
    g.clear();
    PAPER.forEach((zones, p) => {
      const x = 2 + (p % per) * (w + gap), y = 2 + ((p / per) | 0) * (h + 14);
      g.rect(x + 3, y + 4, w, h, { r: 5, fill: '#e9e9ec' }), g.rect(x, y, w, h, { r: 5, fill: '#fff', color: C.faint, w: 1.2 });
      zones.forEach((z) => {
        const [name, a, b, look, pass, tip] = z, on = mode === 4 ? pass === 0 : pass === mode, old = mode < 4 && pass && pass < mode, zy = y + (a / 100) * h, zh = ((b - a) / 100) * h, n = tap(g.group(), `page ${p + 1}, ${name}`, () => ((picked = z), draw(), say(`<b>${name}</b>: ${tip}`)));
        const ink = on ? (mode === 4 ? '#c4c4cb' : '#7cc7bf') : old ? '#c3e3df' : '#e6e6ea', words = on ? (mode === 4 ? C.ink2 : '#fff') : old ? C.teal : C.muted;
        n.rect(x + 6, zy, w - 12, zh, { r: 4, fill: on ? (mode === 4 ? '#ececef' : C.teal) : old ? '#eaf6f4' : '#fff', color: picked === z ? C.ink : undefined, w: 2.5 });
        const x0 = x + 14, ww = w - 28, line = (yy, f = 1, t = 3) => yy < zy + zh - 3 && n.rect(x0, yy, ww * f, t, { r: 1.5, fill: ink }), y0 = zy + 24;
        if (look === 'text') for (let k = 0; y0 + k * 9 < zy + zh - 6; k++) line(y0 + k * 9, [1, 0.94, 1, 0.97, 0.62][k % 5]);
        if (look === 'list') range(5, (k) => (y0 + k * 10 < zy + zh - 5 && n.circle(x0 + 3, y0 + k * 10 + 1.5, 2.2, { fill: ink }), y0 + k * 10 < zy + zh - 5 && n.rect(x0 + 10, y0 + k * 10, ww * 0.75, 3, { r: 1.5, fill: ink })));
        if (look === 'drawing') { const my = zy + zh * 0.55; [0.16, 0.5, 0.84].forEach((f, k) => { n.rect(x0 + f * ww - 13, my - 11, 26, 22, { r: 4, fill: 'none', color: ink, w: 2.5 }); if (k) n.arrow(x0 + f * ww - 32, my, x0 + f * ww - 16, my, { color: ink, head: 6 }); }); line(zy + zh - 14, 0.8); }
        if (look === 'formula') n.rect(x0 + ww * 0.3, zy + zh * 0.7, ww * 0.4, 2.5, { fill: ink }), n.rect(x0 + ww * 0.38, zy + zh * 0.7 - 8, ww * 0.24, 4, { r: 2, fill: ink }), n.rect(x0 + ww * 0.42, zy + zh * 0.7 + 7, ww * 0.16, 4, { r: 2, fill: ink });
        if (look === 'table') range(9, (k) => y0 + k * 11 < zy + zh - 6 && range(4, (j) => n.rect(x0 + (j * ww) / 4, y0 + k * 11, ww / 4 - 7, k ? 3.5 : 5, { r: 1.5, fill: ink })));
        n.text(x0, zy + (look === 'title' ? zh / 2 + 5 : look === 'caption' ? zh / 2 + 5 : 16), name, { size: 13, bold: on, color: words });
      });
    });
  };
  pick(under, ['first pass, 10 minutes', 'second pass, 1 hour', 'third pass, some hours', 'what I skip'], (k) => ((mode = k + 1), (picked = null), draw(), say(intro())));
  draw(), say(intro());
}

// ---------- attn-paper-map: two towers ----------
const PARTS = {
  words: ['Input embedding', '3.4', 'Every word is looked up in a list and becomes 512 numbers.', '\\text{word} \\to 512 \\text{ numbers}'],
  place: ['Positional encoding', '3.5', 'Attention doesn’t know the order of the words. So each place adds its own pattern of waves.', 'PE_{(pos,2i)} = \\sin\\!\\left(\\frac{pos}{10000^{2i/d}}\\right)'],
  look: ['Encoder self-attention', '3.2.3', 'Every English word looks at every English word, both ways.', '\\text{softmax}\\!\\left(\\frac{QK^T}{\\sqrt{d_k}}\\right)V'],
  back: ['Masked multi-head attention', '3.1 and 3.2.3', 'Each German word looks at itself and the ones before it. Later ones are hidden.', '\\text{softmax}\\!\\left(\\frac{QK^T + \\text{mask}}{\\sqrt{d_k}}\\right)V'],
  cross: ['Encoder-decoder attention', '3.2.3', 'The writer asks the reader. Questions Q come from the German side, keys K and contents V from the finished English side.', '\\text{softmax}\\!\\left(\\frac{\\textcolor{#2563eb}{Q}\\,\\textcolor{#0d9488}{K}^T}{\\sqrt{d_k}}\\right)\\textcolor{#0d9488}{V}'],
  think: ['Position-wise feed-forward network', '3.3', 'Each word alone goes through a small two-layer net, 2048 wide inside.', '\\max(0,\\, xW_1 + b_1)\\,W_2 + b_2'],
  calm: ['Residual connection and layer normalization', '3.1', 'Add the box’s answer to what came in, then calm the numbers.', '\\text{LayerNorm}(x + \\text{Sublayer}(x))'],
  matrix: ['Linear layer', '3.4', 'One score for each of the 37,000 tokens. It uses the same table as the word list, turned around.', 'z = xE^T'],
  soft: ['Softmax', '3.4', 'Scores become chances that add up to 1.', 'p_i = \\frac{e^{z_i}}{\\sum_j e^{z_j}}'],
  next: ['Output probabilities', '3.1', 'Pick a word, put it at the end of the German side, and go again.', ''],
};
function attnPaperMap(el) {
  const S = small(el), [a, b] = sides(el, 392), W = S ? 360 : 392, H = 570, g = svg(a, W, H, 'Two towers of boxes. The left one reads the English, the right one writes the German. A thick arrow leads from the left one into the right one.');
  let at = 'cross';
  g.el.setAttribute('viewBox', `0 110 ${W} ${H - 110}`);
  const card = html('div');
  card.style.cssText = `border-left:3px solid ${C.teal};padding:2px 0 4px 16px;${S ? 'margin-top:4px' : 'margin-top:96px'}`;
  b.append(card);
  const tw = S ? 154 : 164, L = 2, R = W - tw - 9, h = 31, d = 37, base = 516, Y = (k) => base - (k + (k > 1 ? 0.3 : 0) + (k > 7 ? 0.45 : 0)) * d;
  const draw = () => {
    g.clear();
    const part = (id, x, k, t, fill, n = 0) => { const on = at === id, q = tap(g.group(), n ? `${t} ${n}` : t, () => ((at = id), draw())), r = q.rect(x + 14, Y(k), tw - 28, h, { r: 8, fill: on ? C.teal : fill, color: on ? C.teal : '#c9c9cf', w: 1.3 }); q.text(x + tw / 2, Y(k) + 21, t, { at: 'middle', size: S ? 13 : 14, bold: true, color: on ? '#fff' : C.ink }); return r; };
    // the road that goes round a box and is added again
    const round_ = (x, k) => g.path(`M${x + tw / 2} ${Y(k) + h + 4}H${x + 7}V${Y(k + 1) + h / 2}H${x + 13}`, { color: C.ink2, w: 1.8 });
    const tower = (x, k0, k1, title) => {
      range(3, (i) => g.rect(x + (2 - i) * 3, Y(k1) - 11 - (2 - i) * 4, tw, (k1 - k0) * d + h + 22, { r: 12, fill: '#fafafa', color: C.faint, w: 1.2 }));
      g.line(x + tw / 2, Y(0) + h, x + tw / 2, Y(k1) - 10, { color: C.ink2, w: 2 });
      g.text(x + tw / 2, H - 5, title, { at: 'middle', size: 13, color: C.ink2, bold: true });
    };
    tower(L, 2, 5, 'reads the English'), tower(R, 2, 7, 'writes the German');
    // from the top of the reader into the writer
    const hot = at === 'cross', y = Y(4) + h / 2, mx = (L + tw + R) / 2 + 2, c = hot ? C.teal : C.muted;
    g.path(`M${L + tw / 2} ${Y(5) - 12}V${Y(5) - 32}H${mx}V${y}H${R + 4}`, { color: c, w: hot ? 6 : 3.5 }), g.arrow(R - 2, y, R + 15, y, { color: c, w: hot ? 6 : 3.5, head: hot ? 15 : 11 });
    g.text(L + tw / 2 + 8, Y(5) - 40, 'keys, values', { size: 12, color: hot ? C.teal : C.ink2, bold: hot });
    for (const [x, ks] of [[L, [2, 4]], [R, [2, 4, 6]]]) ks.forEach((k) => round_(x, k));
    part('words', L, 0, 'words', '#fff'), part('place', L, 1, '+ position', '#fff');
    part('look', L, 2, 'look around', LOOK), part('calm', L, 3, 'add, calm', '#ececef', 1), part('think', L, 4, 'think alone', THINK), part('calm', L, 5, 'add, calm', '#ececef', 2);
    part('words', R, 0, 'words so far', '#fff'), part('place', R, 1, '+ position', '#fff', 2);
    part('back', R, 2, 'look back', LOOK), part('calm', R, 3, 'add, calm', '#ececef', 3), part('cross', R, 4, 'look across', LOOK), part('calm', R, 5, 'add, calm', '#ececef', 4), part('think', R, 6, 'think alone', THINK, 2), part('calm', R, 7, 'add, calm', '#ececef', 5);
    g.line(R + tw / 2, Y(7) - 10, R + tw / 2, Y(10) + h, { color: C.ink2, w: 2 });
    part('matrix', R, 8, 'matrix', '#fff'), part('soft', R, 9, 'softmax', '#fff'), part('next', R, 10, 'next word', '#fff');
    g.text(L + 2, Y(5) - 22, '6 times', { size: 13, bold: true, color: C.ink2 }), g.text(R - 4, Y(7) - 20, '6 times', { at: 'end', size: 13, bold: true, color: C.ink2 });
    const [n, s, t, f] = PARTS[at];
    card.innerHTML = `<div style="font-size:14px;color:var(--muted)">The paper calls it</div><div style="font-weight:600;font-size:18px;line-height:1.3;margin:2px 0 4px">${n}</div><div class="b-tag" style="margin:0 0 10px">section ${s}</div><div style="font-size:16px;line-height:1.5">${t}</div><div style="margin-top:14px;font-size:${S ? 16 : 15}px;overflow-x:auto;overflow-y:hidden;padding:4px 0">${f && katex.renderToString(`\\displaystyle ${f}`, { throwOnError: false })}</div>`;
  };
  draw();
}

// ---------- lr-warmup ----------
function lrWarmup(el) {
  const S = small(el), W = S ? 360 : 680, g = svg(el, W, 350, 'The learning rate over the steps: a rising line, a falling curve, and the smaller of the two in teal.'), under = row(el), say = note(el), k = 512 ** -0.5;
  let warm = 4000, at = 1000;
  const up = (s) => k * s * warm ** -1.5, down = (s) => k * s ** -0.5, rate = (s) => min(up(s), down(s)), th = (v) => round(v).toLocaleString('en-US');
  const draw = () => {
    g.clear();
    const x = S ? 52 : 60, a = axes(g, { x, y: 32, w: W - x - 14, h: 250, xs: [0, 20000], ys: [0, 0.0021], xt: (S ? [0, 5, 10, 15, 20] : [0, 4, 8, 12, 16, 20]).map((v) => [v * 1000, v ? `${v},000` : '0']), yt: [0, 0.0005, 0.001, 0.0015, 0.002].map((v) => [v, String(v)]), xl: 'step', yl: 'learning rate' });
    a.curve(up, { color: C.blue, w: 2, dash: '6 6', from: 1 }), a.curve(down, { color: C.muted, w: 2, dash: '6 6', from: 300 }), a.curve(rate, { color: C.teal, w: 5, from: 1 });
    const top = rate(warm), px = a.X(warm), py = a.Y(top), bx = min(20000, warm * 1.5);
    g.line(px, py, px, a.Y(0), { color: C.teal, w: 1.5, dash: '3 5' });
    g.circle(px, py, 7, { fill: C.teal });
    const right = warm < 7000;
    if (up(bx) < 0.0019) tag(g, a.X(bx) + (right ? 10 : -10), a.Y(up(bx)) + (right ? 8 : 0), 'rising', { color: C.blue, at: right ? 'start' : 'end' }); else tag(g, a.X((0.0019 * warm ** 1.5) / k) + 10, a.Y(0.0019) + 8, 'rising', { color: C.blue });
    tag(g, a.X(15000), a.Y(down(15000)) + 24, 'falling', { color: C.muted, at: 'middle' });
    g.circle(a.X(at), a.Y(rate(at)), 9, { fill: '#fff', color: C.ink, w: 3.5 });
    say(`Top at step <b>${th(warm)}</b>, rate <b>${top.toPrecision(2)}</b>. At step ${th(at)} the rate is ${rate(at) < 0.0001 ? rate(at).toFixed(7) : rate(at).toPrecision(2)}: ${at < warm ? 'still warming up.' : at < warm * 1.05 ? 'the top.' : 'slowing down.'}`);
  };
  slider(under, { label: 'Warm-up steps', min: 500, max: 10000, step: 100, value: warm, fmt: th }, (v) => ((warm = v), draw()));
  slider(under, { label: 'You are at step', min: 1, max: 20000, step: 1, value: at, fmt: th }, (v) => ((at = v), draw()));
  draw();
}

// ---------- bleu-cost ----------
// Attention Is All You Need, Table 2, English to German: every model for which it gives both numbers. [name, BLEU, sums, team?]
const BLEU = [['GNMT + RL', 24.6, 2.3e19], ['ConvS2S', 25.16, 9.6e18], ['MoE', 26.03, 2e19], ['GNMT + RL, team', 26.3, 1.8e20, 1], ['ConvS2S, team', 26.36, 7.7e19, 1], ['Transformer, small', 27.3, 3.3e18, 2], ['Transformer, big', 28.4, 2.3e19, 2]];
function bleuCost(el) {
  const S = small(el), W = S ? 360 : 680, g = svg(el, W, S ? 470 : 400, 'Seven translation models: how good they are against how many sums they took to train.'), under = row(el), say = note(el);
  let at = 6, best = false;
  const draw = () => {
    g.clear();
    const o = { x: 40, y: 34, w: W - 54, h: S ? 270 : 300 }, a = axes(g, { ...o, xs: [18, 21], ys: [24, 29], xt: [18, 19, 20, 21].map((k) => [k, ten(k)]), yt: ticks(24, 25, 26, 27, 28, 29), xl: 'sums to train it (each mark: ten times more)', yl: 'BLEU: how good the translation is' }), P = BLEU.map((m) => [a.X(Math.log10(m[2])), a.Y(m[1])]);
    g.text(o.x + 8, o.y + 18, S ? '↖ be here' : '↖ here you want to be', { size: 13, color: C.teal, bold: true });
    if (best) g.path(`M${P[5][0]} ${o.y + o.h}V${P[5][1]}L${P[6][0]} ${P[6][1]}H${o.x + o.w}`, { color: C.teal, w: 3, dash: '2 7' });
    const [px, py] = P[at];
    g.line(px, py, px, o.y + o.h, { color: C.ink, w: 1.5, dash: '4 4' }), g.line(px, py, o.x, py, { color: C.ink, w: 1.5, dash: '4 4' });
    BLEU.forEach(([n, , , kind], i) => {
      const [x, y] = P[i], q = tap(g.group(), n, () => ((at = i), draw())), c = kind === 2 ? C.teal : kind ? C.muted : C.blue, r = S ? 11 : 9;
      q.circle(x, y, 20, { fill: 'transparent' });
      if (i === at) q.circle(x, y, r + 5, { fill: 'none', color: C.ink, w: 2.5 });
      q.circle(x, y, r, { fill: kind === 1 ? '#fff' : c, color: c, w: 3 });
      if (S) q.text(x, y + 4.5, i + 1, { at: 'middle', size: 12, bold: true, color: kind === 1 ? C.ink2 : '#fff' });
      else { const left = i === 1 || i === 2; tag(q, x + (i === 4 ? 0 : left ? -17 : 18), y + (i === 4 ? -17 : 5), n, { at: i === 4 ? 'middle' : left ? 'end' : 'start', size: 14, color: c === C.muted ? C.ink2 : c, bold: i === at || kind === 2 }); }
    });
    if (S) BLEU.forEach(([n, , , kind], i) => tag(g, (i % 2) * 184, 372 + ((i / 2) | 0) * 24, `${i + 1}  ${n}`, { size: 13, bold: i === at, color: kind === 2 ? C.teal : kind ? C.ink2 : C.blue }));
    const [n, v, f] = BLEU[at], e = Math.floor(Math.log10(f));
    say(`<b>${n}</b>: BLEU ${v}, ${+(f / 10 ** e).toFixed(1)} × ${ten(e)} sums.${best ? ' No model beats the two on the dotted line on both counts. All the others lose to one of them.' : ''}`);
  };
  toggle(under, 'Show the best line', (v) => ((best = v), draw()));
  under.append(html('span', '', `<small style="color:var(--muted)">blue: one model · rings: a team of models · teal: the paper’s own</small>`));
  draw();
}

// ---------- isoflop and nd-balance: loss from size and text ----------
const FITS = [['printed in the paper', 1.69, 406.4, 0.34, 410.7, 0.28], ['with more digits', 1.6934, 406.4, 0.3392, 410.7, 0.2849], ['refit of 2024', 1.8172, 482.01, 0.3478, 2085.43, 0.3658]];
const lossOf = ([, E, A, a, B, b], N, D) => [E, A / N ** a, B / D ** b];
const bestN = ([, , A, a, B, b], c) => ((a * A) / (b * B)) ** (1 / (a + b)) * (c / 6) ** (b / (a + b));
const BUDGET = 5.88e23;
function isoflop(el) {
  const S = small(el), W = S ? 360 : 680, g = svg(el, W, 390, 'Valleys: the loss for every way to spend one budget. The bottom moves to the right when the budget grows.'), under = row(el), say = note(el), fit = FITS[2];
  let c = BUDGET, N = 2.8e11;
  const L = (n, b) => sum(lossOf(fit, n, b / (6 * n))), lg = Math.log10;
  const draw = () => {
    g.clear();
    const o = { x: 40, y: 30, w: W - 52, h: 292 }, a = axes(g, { ...o, xs: [8, 12], ys: [1.9, 2.8], xt: [[8, '100 million'], [9, '1 billion'], [10, '10 billion'], [11, '100 billion'], [12, S ? '' : '1 trillion']].map(([v, t]) => [v, S ? t.replace(' million', ' mln').replace(' billion', ' bln') : t]), yt: ticks(2, 2.2, 2.4, 2.6, 2.8), xl: 'size of the model, in knobs', yl: 'loss at the end' });
    const line = [];
    for (let k = 20; k <= max(23, lg(c)) + 0.001; k += 0.05) { const n = bestN(fit, 10 ** k); if (L(n, 10 ** k) < 2.78) line.push(`${line.length ? 'L' : 'M'}${a.X(lg(n))} ${a.Y(L(n, 10 ** k))}`); }
    g.path(line.join(''), { color: C.muted, w: 1.5, dash: '4 5' });
    const dot = (b, color, r) => { const n = bestN(fit, b), l = L(n, b); if (l < 2.8) g.circle(a.X(lg(n)), a.Y(l), r, { fill: color }); return [a.X(lg(n)), a.Y(l)]; };
    for (const k of [21, 22, 23]) { a.curve((x) => L(10 ** x, 10 ** k), { color: '#cfcfd6', w: 3 }); const [x, y] = dot(10 ** k, C.muted, 4); tag(g, x + 3, y - 9, k === 21 ? `budget ${ten(k)}` : ten(k), { size: 12, bold: false, color: C.muted }); }
    a.curve((x) => L(10 ** x, c), { color: C.teal, w: 5 });
    dot(c, C.teal, 7);
    const D = c / (6 * N), l = L(N, c), n0 = bestN(fit, c), px = a.X(lg(N)), off = l > 2.8, py = off ? o.y + 4 : a.Y(l);
    if (off) g.arrow(px, o.y + 34, px, o.y + 4, { w: 3 }); else g.circle(px, py, 9, { fill: C.ink, color: '#fff', w: 2 });
    if (c === BUDGET && abs(lg(N) - lg(2.8e11)) < 0.03) tag(g, px, py + 25, 'Gopher’s choice', { at: 'middle' });
    say(`<b>${big(N)}</b> knobs and ${big(D)} tokens: loss <b>${l.toFixed(2)}</b>. The bottom of this valley is at <b>${big(n0)}</b> knobs and ${big(c / (6 * n0))} tokens, loss ${L(n0, c).toFixed(2)}.`);
  };
  slider(under, { label: 'Size', min: 8, max: 12, step: 0.01, value: lg(N), fmt: (v) => big(abs(v - lg(2.8e11)) < 0.006 ? 2.8e11 : 10 ** v).replace(' million', ' M').replace(' billion', ' B').replace(' trillion', ' T') }, (v) => ((N = abs(v - lg(2.8e11)) < 0.006 ? 2.8e11 : 10 ** v), draw()));
  slider(under, { label: 'Budget', min: 20, max: 25, step: 0.01, value: lg(c), fmt: (v) => { const e = Math.floor(v + 1e-9); return `${(10 ** (v - e)).toFixed(1)}×${ten(e)}`; } }, (v) => ((c = abs(v - lg(BUDGET)) < 0.006 ? BUDGET : 10 ** v), draw()));
  draw();
}
function ndBalance(el) {
  const S = small(el), W = S ? 360 : 680, g = svg(el, W, 400, 'A column made of three parts: what can’t be guessed, too small, and hasn’t read enough. Beside it Gopher and Chinchilla.'), under = row(el), say = note(el), lg = Math.log10;
  const f = 0;
  let N = 2.8e11;
  const Y = (v) => 344 - ((v - 1.6) / 0.62) * 300, parts = [['can’t be guessed', '#d4d4d8', C.ink], ['too small', C.blue, '#fff'], ['hasn’t read enough', C.red, '#fff']];
  const draw = () => {
    g.clear();
    const x0 = S ? 34 : 44, col = (x, w, n, d, name, faint) => {
      const l = lossOf(FITS[f], n, d);
      let v = 1.6;
      l.forEach((q, i) => {
        const to = i ? v + q : q, y = Y(to), h = Y(v) - y;
        g.rect(x, y, w, h, { r: 0, fill: parts[i][1], opacity: faint ? 0.45 : 1 });
        if (h > 15) g.text(x + w / 2, y + h / 2 + 5, faint || S ? q.toFixed(2) : `${parts[i][0]}: ${q.toFixed(2)}`, { at: 'middle', size: faint || S ? 13 : 15, bold: !faint, color: faint ? C.ink : parts[i][2] });
        v = to;
      });
      g.text(x + w / 2, Y(v) - 9, v.toFixed(2), { at: 'middle', size: faint ? 14 : 17, bold: true }), g.text(x + w / 2, 364, name, { at: 'middle', size: 14, bold: !faint });
      return v;
    };
    for (const t of [1.6, 1.7, 1.8, 1.9, 2, 2.1, 2.2]) g.line(x0, Y(t), W, Y(t), { color: C.line, w: 1 }), g.text(x0 - 7, Y(t) + 4, t.toFixed(1), { at: 'end', size: 12, color: C.muted });
    g.text(0, 14, 'loss (the axis starts at 1.6)', { size: 13, color: C.ink2 });
    const w = S ? 126 : 240, n0 = bestN(FITS[f], BUDGET), low = sum(lossOf(FITS[f], n0, BUDGET / (6 * n0)));
    // the best total: a mark on both sides of the column, to bring its top down to
    g.line(x0, Y(low), x0 + w + (S ? 26 : 62), Y(low), { color: C.teal, w: 4 });
    if (!S) tag(g, x0 + w + 38, Y(low) - 9, 'best', { size: 13, color: C.teal });
    col(x0 + (S ? 13 : 28), w, N, BUDGET / (6 * N), 'your split');
    col(x0 + w + (S ? 34 : 104), S ? 70 : 110, 2.8e11, 3e11, 'Gopher', true), col(x0 + w + (S ? 116 : 240), S ? 70 : 110, 7e10, 1.4e12, 'Chinchilla', true);
    if (S) parts.forEach((p, i) => (g.rect([0, 128, 214][i], 380, 12, 12, { r: 3, fill: p[1] }), g.text([17, 145, 231][i], 391, p[0], { size: 12, color: C.ink2 })));
    const near = abs(lg(N) - lg(n0)) < 0.03;
    const M = near ? n0 : N;
    say(`${big(M)} knobs, ${round(BUDGET / (6 * M * M)).toLocaleString('en-US') === '0' ? 'under 1 token' : `${BUDGET / (6 * M * M) < 10 ? (BUDGET / (6 * M * M)).toFixed(1) : round(BUDGET / (6 * M * M)).toLocaleString('en-US')} tokens`} for each knob. ${near ? '<b>This is the best split.</b>' : `With these numbers the best size is <b>${big(n0)} knobs</b>, ${round(BUDGET / (6 * n0 * n0))} tokens for each.`}`);
  };
  slider(under, { label: 'Many books', min: lg(5e9), max: 12, step: 0.0001, value: lg(N), fmt: () => 'big brain' }, (v) => ((N = 10 ** v), draw()));
  draw();
}
// The same budget, and what three sets of numbers say about it
function ndThree(el) {
  const S = small(el), W = S ? 360 : 680, g = svg(el, W, 372, 'Three valleys for one budget. Their lowest points are at 32, 41 and 73 billion knobs. A dashed line marks the 70 billion that were built.'), under = row(el), say = note(el), lg = Math.log10;
  const L = (f, n) => sum(lossOf(f, n, BUDGET / (6 * n)));
  let at = 0;
  const draw = () => {
    g.clear();
    const o = { x: 42, y: 52, w: W - 56, h: 256 }, a = axes(g, { ...o, xs: [lg(5e9), 12], ys: [1.84, 2.12], xt: [[10, '10 billion'], [11, '100 billion'], [12, S ? '' : '1 trillion']], yt: ticks(1.9, 2, 2.1), xl: 'size of the model, in knobs', yl: 'loss at the end', ylx: 0 }), bx = a.X(lg(7e10));
    g.line(bx, o.y - 4, bx, o.y + o.h, { color: C.ink, w: 2, dash: '5 5' }), tag(g, bx, o.y - 12, 'built: 70 billion', { at: 'middle' });
    for (const k of [0, 1, 2].filter((k) => k !== at).concat(at)) {
      const f = FITS[k], n = bestN(f, BUDGET), on = k === at, c = on ? C.teal : '#c4c4cb', x = a.X(lg(n)), y = a.Y(L(f, n));
      a.curve((x) => L(f, 10 ** x), { color: c, w: on ? 5 : 3 }), g.circle(x, y, on ? 9 : 5, { fill: c, color: '#fff', w: 2 });
      if (on) g.line(x, y + 10, x, o.y + o.h, { color: C.teal, w: 2, dash: '4 4' }), tag(g, x - 8, o.y + o.h - 14, `lowest: ${round(n / 1e9)} billion`, { at: 'end', size: 15, color: C.teal });
    }
    say(`${['As printed, with β = 0.28', 'With all digits, β = 0.2849', 'The refit of 2024, β = 0.3658'][at]}: the best size is <b>${round(bestN(FITS[at], BUDGET) / 1e9)} billion</b>. ${at < 2 ? 'That’s not what they built.' : 'Almost exactly what they built.'}`);
  };
  pick(under, ['as printed', 'with all digits', 'refit of 2024'], (k) => ((at = k), draw()));
  draw();
}

// ---------- the diffusion paper: a schedule, and six small animals of 16 by 16 dots ----------
const BETA = (t) => 0.0001 + ((0.02 - 0.0001) * (t - 1)) / 999, ABAR = [1];
for (let t = 1; t <= 1000; t++) ABAR.push(ABAR[t - 1] * (1 - BETA(t)));
// A face is drawn from ovals and triangles, four looks at each dot in each direction, and then averaged. -1 is black, 1 is white.
const oval = (u, v, x, y, a, b) => ((u - x) / a) ** 2 + ((v - y) / b) ** 2 < 1;
function face({ ears, eyes = 'open', whiskers = true, owl }) {
  const look = (x, v) => {
    const u = abs(x);
    let c = -0.75;
    if (ears === 'pointed' && v > -0.95 && v < -0.2 && abs(u - 0.56) < (v + 0.95) * 0.42) c = v > -0.7 && abs(u - 0.56) < (v + 0.7) * 0.3 ? -0.35 : 0.3;
    if (ears === 'round' && oval(u, v, 0.64, -0.6, 0.34, 0.34)) c = oval(u, v, 0.64, -0.58, 0.16, 0.16) ? -0.3 : 0.6;
    if (ears === 'hanging' && oval(u, v, 0.8, 0, 0.19, 0.62)) c = 0.4;
    if (owl ? oval(u, v, 0, 0.05, 0.75, 0.85) : ears === 'pointed' ? v > -0.42 && u < 0.86 * (1 - max(0, v + 0.05) / 0.95) ** 0.8 && v < 0.88 : oval(u, v, 0, 0.12, 0.7, 0.66)) c = owl ? 0.05 : ears === 'hanging' ? 0.45 : ears === 'round' ? 0.45 : 0.3;
    if (ears === 'pointed' && c === 0.3 && v > 0.12 && u > 0.17) c = 1;
    if (ears === 'hanging' && oval(u, v, 0, 0.42, 0.34, 0.3)) c = 1;
    if (owl) { if (oval(u, v, 0.32, -0.18, 0.31, 0.31)) c = 1; if (oval(u, v, 0.32, -0.18, 0.14, 0.14)) c = -1; if (v > 0.02 && v < 0.36 && u < (0.36 - v) * 0.45) c = -0.6; if (v > 0.5 && (round(v * 8) + round(x * 8)) % 2) c = -0.35; return c; }
    if (eyes === 'open' ? oval(u, v, 0.31, -0.06, 0.13, 0.13) : v > -0.13 && v < 0 && abs(u - 0.31) < 0.19) c = -1;
    const nose = ears === 'pointed' ? 0.74 : ears === 'hanging' ? 0.3 : 0.32;
    if (oval(u, v, 0, nose, 0.14, 0.11)) c = -1;
    if (whiskers && (abs(v - 0.32) < 0.06 || abs(v - 0.56) < 0.06) && u > 0.6 && u < 0.98) c = -0.3; // faint, so they are decided late
    return c;
  };
  return range(256, (k) => sum(range(16, (q) => look((((k % 16) + ((q % 4) + 0.5) / 4) / 16) * 2 - 1, ((((k / 16) | 0) + (((q / 4) | 0) + 0.5) / 4) / 16) * 2 - 1))) / 16);
}
const ZOO = [['the fox', face({ ears: 'pointed' })], ['no whiskers', face({ ears: 'pointed', whiskers: false })], ['a mouse', face({ ears: 'round' })], ['a bear', face({ ears: 'round', whiskers: false })], ['a dog', face({ ears: 'hanging', whiskers: false })], ['an owl', face({ owl: true })]];
// A 16 by 16 picture inside a drawing. Returns a function that fills it; values from -lim to lim become black to white.
function dots(g, x, y, s) {
  const c = s / 16, R = range(256, (k) => g.rect(x + (k % 16) * c, y + ((k / 16) | 0) * c, c + 0.4, c + 0.4, { r: 0 }));
  R.forEach((e) => e.setAttribute('shape-rendering', 'crispEdges'));
  return (v, lim = 1) => v.forEach((q, k) => { const w = round((clamp(q / lim, -1, 1) * 0.5 + 0.5) * 255); R[k].setAttribute('fill', `rgb(${w},${w},${w})`); });
}
// Static reaches further than -1 to 1, so a noisy picture is shown on a wider scale.
const FOX = ZOO[0][1], span = (t) => 1 + 0.7 * sqrt(1 - ABAR[t]), blend = (x0, eps, t) => x0.map((v, k) => sqrt(ABAR[t]) * v + sqrt(1 - ABAR[t]) * eps[k]);

function ddpmJump(el) {
  const S = small(el), W = S ? 360 : 680, g = svg(el, W, S ? 640 : 330, 'A small picture of a fox, mixed with static. Two bars say how much there is of each, and a graph shows it for every step.'), under = row(el), say = note(el), r = dice(9);
  const fill = dots(g.group(), S ? 60 : 2, 26, S ? 240 : 290), pic = g.group();
  let t = 100, eps = range(256, () => r.normal());
  const draw = () => {
    pic.clear();
    fill(blend(FOX, eps, t), span(t));
    const a = sqrt(ABAR[t]), b = sqrt(1 - ABAR[t]), x = S ? 0 : 330, y = S ? 292 : 8, L = W - x - 116;
    pic.text(S ? 60 : 2, 14, `the mix at step ${t}`, { size: 13, color: C.ink2 });
    [['picture', a, C.teal], ['static', b, '#8f8f98']].forEach(([n, v, c], i) => { const yy = y + i * 34; pic.text(x + 58, yy + 19, n, { at: 'end', size: 15, bold: true }), pic.rect(x + 68, yy + 3, L, 22, { r: 5 }), pic.rect(x + 68, yy + 3, max(1, L * v), 22, { r: 5, fill: c }), pic.text(W, yy + 19, v.toFixed(2), { at: 'end', size: 15, bold: true }); });
    const o = { x: x + 28, y: y + 104, w: W - x - 40, h: S ? 180 : 160 }, ax = axes(pic, { ...o, xs: [0, 1000], ys: [0, 1], xt: [0, 250, 500, 750, 1000].map((v) => [v, String(v)]), yt: ticks(0, 0.5, 1), xl: 'step t', yl: 'how much of each', ylx: x });
    const f = (h) => (v) => { const i = Math.floor(v), q = ABAR[i], n = ABAR[min(1000, i + 1)]; return h(mix(q, n, v - i)); };
    ax.curve(f(sqrt), { color: C.teal, w: 4 }), ax.curve(f((q) => sqrt(1 - q)), { color: '#8f8f98', w: 4 });
    pic.line(ax.X(t), o.y, ax.X(t), o.y + o.h, { w: 1.5, dash: '4 4' }), pic.circle(ax.X(t), ax.Y(a), 7, { fill: C.teal, color: '#fff', w: 2 }), pic.circle(ax.X(t), ax.Y(b), 7, { fill: '#8f8f98', color: '#fff', w: 2 });
    say(`Step ${t}: <b>${a.toFixed(2)}</b> of the picture, <b>${b.toFixed(2)}</b> of static. Squares: ${(a * a).toFixed(2)} + ${(1 - +(a * a).toFixed(2)).toFixed(2)} = 1.`);
  };
  slider(under, { label: 'Step t', min: 1, max: 1000, step: 1, value: t }, (v) => ((t = v), draw()));
  button(under, 'Roll the static again', () => ((eps = eps.map(() => r.normal())), draw()));
  draw();
}

// One walk of two steps, counted from its start or from its end
function ddpmWalk(el) {
  const S = small(el), W = S ? 360 : 680, g = svg(el, W, 330, 'Dots in three columns: home, after step 1, after step 2. One walk is marked, with the chance of each part.'), under = row(el), say = note(el), walks = [[0, 0], [0, 1], [1, 1], [1, 2]];
  let w = 2, way = 0;
  const X = (c) => (S ? [34, 176, 318] : [90, 330, 570])[c], Y = (h) => 254 - h * 84, half = '½', half4 = '¼';
  const draw = () => {
    g.clear();
    const [a, b] = walks[w], jump = b === 1 ? half : half4, back = b === 1 ? half : '1';
    ['home', 'after step 1', 'after step 2'].forEach((t, c) => g.text(X(c), 316, t, { at: c === 0 && S ? 'middle' : 'middle', size: 13, color: C.ink2 }));
    for (const [x, y] of walks) g.line(X(0), Y(0), X(1), Y(x), { color: '#dcdce1', w: 3 }), g.line(X(1), Y(x), X(2), Y(y), { color: '#dcdce1', w: 3 });
    const chance = (x, y, t, c) => (g.circle(x, y, 17, { fill: '#fff', color: c, w: 2 }), g.text(x, y + 7, t, { at: 'middle', size: 19, bold: true, color: c }));
    const R = 21, link = (c1, h1, c2, h2, color) => { const [x1, y1, x2, y2] = [X(c1), Y(h1), X(c2), Y(h2)], l = Math.hypot(x2 - x1, y2 - y1), u = (x2 - x1) / l, v = (y2 - y1) / l; g.arrow(x1 + u * R, y1 + v * R, x2 - u * (R + 2), y2 - v * (R + 2), { color, w: 4.5, head: 14 }); return [(x1 + x2) / 2, (y1 + y2) / 2]; };
    const tags = [];
    if (!way) tags.push([...link(0, 0, 1, a, C.teal), half, C.teal], [...link(1, a, 2, b, C.teal), half, C.teal]);
    else {
      const x = X(1), y = b === 2 ? 92 : 118, y0 = Y(0) - R, ex = X(2) - 12, ey = Y(b) - R - 1, cy = 2 * y - (y0 + ey) / 2, l = Math.hypot(ex - x, ey - cy);
      g.path(`M${X(0)} ${y0}Q${x} ${cy} ${ex - ((ex - x) / l) * 10} ${ey - ((ey - cy) / l) * 10}`, { color: C.blue, w: 4.5 }), g.arrow(ex - ((ex - x) / l) * 14, ey - ((ey - cy) / l) * 14, ex, ey, { color: C.blue, w: 4.5, head: 14 });
      tags.push([x, y, jump, C.blue], [...link(2, b, 1, a, C.teal), back, C.teal]);
    }
    const seen = [[0, 0], [1, a], [2, b]];
    for (const [c, h] of [[0, 0], [1, 0], [1, 1], [2, 0], [2, 1], [2, 2]]) { const on = seen.some(([i, j]) => i === c && j === h); g.circle(X(c), Y(h), 19, { fill: on ? C.ink : '#fff', color: on ? C.ink : '#c4c4cb', w: 2 }), g.text(X(c), Y(h) + 6, h, { at: 'middle', size: 16, bold: true, color: on ? '#fff' : C.muted }); }
    tags.forEach((t) => chance(...t));
    say(way ? `Jump from home straight to ${b}: <b>${jump}</b>. Look back: at ${a} in between, <b>${back}</b>. Together ${jump} × ${back} = <b>¼</b>.` : `First step: <b>½</b>. Second step: <b>½</b>. Together ½ × ½ = <b>¼</b>.`);
  };
  pick(under, ['one step after the other', 'jump, then look back'], (k) => ((way = k), draw()));
  pick(under, walks.map(([a, b]) => `0, ${a}, ${b}`), (k) => ((w = k), draw()), 2);
  draw();
}

function ddpmWeights(el) {
  const S = small(el), W = S ? 360 : 680, g = svg(el, W, S ? 580 : 340, 'How much each step counts in the loss: the honest version falls steeply, the simple one is flat.'), under = row(el), say = note(el), lg = Math.log10, r = dice(9), eps = range(256, () => r.normal());
  // The number in front of the squared miss, with sigma squared = beta
  const honest = (t) => BETA(t) / (2 * (1 - BETA(t)) * (1 - ABAR[t])), flat = sum(range(1000, (k) => honest(k + 1))) / 1000;
  const o = { x: S ? 50 : 56, y: 34, w: S ? 298 : 380, h: 240 }, pic = g.group(), px = S ? 28 : 496, py = S ? 368 : 36, ps = S ? 140 : 124;
  g.text(px, py - 9, 'the clean fox', { size: 13, color: C.ink2 }), dots(g.group(), px, py, ps)(FOX);
  const qx = S ? 192 : px, qy = S ? py : py + ps + 34, fill = dots(g.group(), qx, qy, ps), lab = g.text(qx, qy - 9, '', { size: 13, color: C.ink2 });
  let t = 1, mode = 2;
  const draw = () => {
    pic.clear();
    const a = axes(pic, { ...o, xs: [0, 3], ys: [-3, 0], xt: [0, 1, 2, 3].map((k) => [k, String(10 ** k)]), yt: [[-3, '0.001'], [-2, '0.01'], [-1, '0.1'], [0, '1']], xl: 'step t (each mark: ten times more)', yl: 'how much this step counts' });
    const x = a.X(lg(t));
    if (mode !== 1) pic.path(range(1000, (i) => `${i ? 'L' : 'M'}${a.X(lg(i + 1)).toFixed(1)} ${a.Y(lg(honest(i + 1))).toFixed(1)}`).join(''), { color: C.blue, w: 4.5 }), tag(pic, a.X(0.62), a.Y(lg(honest(4))) - 14, 'honest', { color: C.blue, size: 15 });
    if (mode) a.curve(() => lg(flat), { color: C.teal, w: 4.5 }), tag(pic, a.X(2.96), a.Y(lg(flat)) - 14, 'simple', { at: 'end', color: C.teal, size: 15 });
    pic.line(x, o.y, x, o.y + o.h, { w: 1.5, dash: '4 4' });
    if (mode !== 1) pic.circle(x, a.Y(lg(honest(t))), 7, { fill: C.blue, color: '#fff', w: 2 });
    if (mode) pic.circle(x, a.Y(lg(flat)), 7, { fill: C.teal, color: '#fff', w: 2 });
    fill(blend(FOX, eps, t), span(t)), (lab.textContent = `at step ${t}`);
    const k = honest(t) / honest(100), gain = flat / honest(t);
    say(`${mode === 1 ? '' : `Honest: step ${t} counts <b>${k > 0.95 && k < 1.05 ? 'as much' : `${k >= 10 ? round(k) : k.toFixed(1)} times as much`}</b> as step 100. `}${mode ? `Simple: every step counts the same${gain > 1.05 ? ', so this one <b>gains</b>' : gain < 0.95 ? ', so this one <b>loses</b>' : ''}.` : ''}${t <= 5 ? ' You can’t even see the static in it.' : ''}`);
  };
  pick(under, ['honest', 'simple', 'both'], (k) => ((mode = k), draw()), 2);
  slider(under, { label: 'Step t', min: 0, max: 3, step: 0.01, value: 0, fmt: (v) => String(round(10 ** v)) }, (v) => ((t = clamp(round(10 ** v), 1, 1000)), draw()));
  draw();
}

function ddpmSteps(el) {
  const S = small(el), W = S ? 360 : 680, big_ = S ? 172 : 270, x2 = S ? 188 : 330, g = svg(el, W, S ? 470 : 462, 'Left the picture at this step, right the best guess of how it will end. Under them six animals with a bar for how likely each one still is.'), under = row(el), say = note(el);
  const left = dots(g.group(), 0, 26, big_), right = dots(g.group(), x2, 26, big_), top = g.group();
  g.text(0, 14, 'now', { size: 14, bold: true }), g.text(x2, 14, S ? 'the best guess of the end' : 'the net’s best guess of the end', { size: 14, bold: true });
  if (!S) g.arrow(282, 160, 318, 160, { w: 3, color: C.muted, head: 12 });
  const y0 = S ? 232 : 334, per = S ? 3 : 6, cell = W / per, s = S ? 62 : 72;
  ZOO.forEach(([n, v], i) => { const x = (i % per) * cell + (cell - s) / 2, y = y0 + ((i / per) | 0) * 118; dots(g.group(), x, y, s)(v), g.text(x + s / 2, y + s + 20, n, { at: 'middle', size: 13, color: C.ink2 }); });
  // The perfect net for an album of six: how well does each picture explain what we see? Then the average, weighted by that.
  const guess = (x, t) => { const a = sqrt(ABAR[t]), w = softmax(ZOO.map(([, v]) => -sum(v.map((q, k) => (x[k] - a * q) ** 2)) / (2 * (1 - ABAR[t])))); return [w, range(256, (k) => sum(ZOO.map(([, v], i) => w[i] * v[k])))]; };
  // Algorithm 2 in 60 jumps, all kept, so that the slider can walk back and forth on one road
  const TT = range(61, (k) => max(1, round(1000 - k * 16.65)));
  const walk = (seed) => {
    const r = dice(seed), out = [];
    let x = range(256, () => r.normal());
    TT.forEach((t, k) => {
      const [w, x0] = guess(x, t);
      out.push([x, w, x0]);
      const u = TT[k + 1];
      if (!u) return;
      const at = ABAR[t], au = ABAR[u], q = at / au, sd = sqrt(((1 - au) / (1 - at)) * (1 - q));
      x = x.map((v, i) => (sqrt(au) * (1 - q) * x0[i] + sqrt(q) * (1 - au) * v) / (1 - at) + sd * r.normal());
    });
    return out;
  };
  let seed = 14, road = walk(seed), k = 0, stop = () => {};
  const draw = () => {
    const [x, w, x0] = road[k];
    left(x, span(TT[k])), right(x0), top.clear();
    ZOO.forEach((_, i) => { const x = (i % per) * cell + (cell - s) / 2, y = y0 + ((i / per) | 0) * 118 + s + 26; top.rect(x, y, s, 9, { r: 4 }), top.rect(x, y, max(3, s * w[i]), 9, { r: 4, fill: C.teal }); if (w[i] > 0.9) top.rect(x - 4, y - s - 30, s + 8, s + 8, { r: 6, fill: 'none', color: C.teal, w: 3.5 }); });
    const fox = w[0] + w[1], round_ = w[2] + w[3], m = max(...w), n = ZOO[w.indexOf(m)][0];
    say(`Step ${TT[k]}. ${m > 0.95 ? `It’s decided: <b>${n === 'no whiskers' ? 'the fox without whiskers' : n}</b>.` : fox > 0.95 || round_ > 0.95 ? `<b>The ears are decided</b>: ${fox > 0.95 ? 'pointed' : 'round'}. Only the whiskers are still open.` : m < 0.32 && fox < 0.6 && round_ < 0.6 ? '<b>Everything is still possible.</b> The best guess is the average of all six: a blur, with a bit of every ear.' : `It is leaning towards ${fox > 0.5 ? 'pointed ears' : round_ > 0.5 ? 'round ears' : n}. Nothing is fixed yet.`}`);
  };
  const sl = slider(under, { label: 'Step t', min: -1000, max: -1, step: 1, value: -TT[k], fmt: (v) => String(-v) }, (v) => ((k = TT.reduce((b, t, i) => (abs(t + v) < abs(TT[b] + v) ? i : b), 0)), draw()));
  const run = () => (stop(), (stop = play(6000, (_, u) => sl.set(-TT[round((u ?? 1) * 60)]))));
  button(under, 'Play from pure static', run), button(under, 'New static', () => ((road = walk(++seed)), run()));
  sl.el.addEventListener('pointerdown', () => stop());
  draw();
  return () => stop();
}

// ---------- error-bars ----------
function errorBars(el) {
  const S = small(el), W = S ? 360 : 680, g = svg(el, W, 380, 'Two columns of dots, one dot for each time a model takes the test.'), under = row(el), say = note(el), r = dice(6);
  let p = [72, 70], n = 500, Z = [];
  const more = (k) => { for (let i = 0; i < k; i++) Z.push([r.normal(), r.normal(), r(), r()]); }, se = (v) => 100 * sqrt(((v / 100) * (1 - v / 100)) / n);
  const draw = () => {
    g.clear();
    const x0 = 40, Y = (v) => 336 - ((v - 50) / 40) * 300, w = W - x0, cols = [x0 + w * 0.28, x0 + w * 0.74], cw = S ? 118 : 190;
    for (const v of [50, 60, 70, 80, 90]) g.line(x0, Y(v), W, Y(v), { color: C.line, w: 1 }), g.text(x0 - 7, Y(v) + 4, `${v}%`, { at: 'end', size: 12, color: C.muted });
    p.forEach((v, m) => {
      const c = [C.teal, C.blue][m], x = cols[m], e = 2 * se(v);
      g.rect(x - cw / 2, Y(v + e), cw, max(3, Y(v - e) - Y(v + e)), { r: 6, fill: [GLOW, LOOK][m] });
      Z.forEach((z) => { const q = v + (z[m] * e) / 2; if (q > 50 && q < 90) g.circle(x + (z[m + 2] - 0.5) * (cw - 24), Y(q), 4, { fill: c, opacity: 0.65 }); });
      g.line(x - cw / 2 - 6, Y(v), x + cw / 2 + 6, Y(v), { color: c, w: 3 });
      g.text(x, 364, `model ${'AB'[m]}, really ${v}%`, { at: 'middle', size: 14, bold: true, color: c });
    });
    g.text(x0 - 36, 14, 'score on the test', { size: 13, color: C.ink2 });
    const bad = p[0] === p[1] ? -1 : p[0] > p[1] ? 1 : 0, won = Z.filter((z) => bad >= 0 && p[bad] + z[bad] * se(p[bad]) > p[1 - bad] + z[1 - bad] * se(p[1 - bad])).length;
    say(bad < 0 ? 'The two are equally good. Every win is luck.' : `In <b>${Z.length} tests</b>, the worse model won <b>${won} ${won === 1 ? 'time' : 'times'}</b>. The pale bands are two standard errors, ±${(2 * se(p[0])).toFixed(1)} points.`);
  };
  slider(under, { label: 'A is really', min: 60, max: 80, step: 1, value: 72, fmt: (v) => `${v}%` }, (v) => ((p[0] = v), draw()));
  slider(under, { label: 'B is really', min: 60, max: 80, step: 1, value: 70, fmt: (v) => `${v}%` }, (v) => ((p[1] = v), draw()));
  slider(under, { label: 'Questions in the test', min: log(50), max: log(10000), step: 0.001, value: log(500), fmt: (v) => { const q = exp(v), k = 10 ** (Math.floor(Math.log10(q)) - 1); return (round(q / k) * k).toLocaleString('en-US'); } }, (v) => { const q = exp(v), k = 10 ** (Math.floor(Math.log10(q)) - 1); (n = round(q / k) * k), draw(); });
  button(under, 'Take the test again', () => (more(1), draw())), button(under, '20 times', () => (more(20), draw())), button(under, 'Start over', () => ((Z = []), more(1), draw()));
  more(40), draw();
}

// ---------- best-of-k ----------
// The best of k, on average, in standard errors: the integral of z * k * Phi^(k-1) * phi
const bestOf = (() => { const h = 0.01, P = []; let F = 0; for (let z = -6; z < 6; z += h) { F += bell(z) * h; P.push([z, F, bell(z) * h]); } return (k) => sum(P.map(([z, c, d]) => z * k * min(1, c) ** (k - 1) * d)); })();
function bestOfK(el) {
  const S = small(el), W = S ? 360 : 680, se = 100 * sqrt((0.7 * 0.3) / 500), g = svg(el, W, S ? 450 : 420, 'Scores of equally good models as dots under a bell curve, and a curve that shows how the best one grows with the number of tries.'), under = row(el), say = note(el), curve = range(50, (i) => 70 + se * bestOf(i + 1));
  let k = 5, seed = 1, Z = [];
  const roll = () => { const r = dice(seed * 77); Z = range(50, () => [r.normal(), r()]); };
  const draw = () => {
    g.clear();
    const x = 14, w = W - 28, X = (v) => x + ((v - 62) / 16) * w, hill = (v) => 128 - bell(v, 70, se) * 480, got = Z.slice(0, k).map((z) => 70 + z[0] * se), top = got.indexOf(max(...got));
    g.path(`M${X(62)} 128${range(161, (i) => `L${X(62 + i / 10)} ${hill(62 + i / 10)}`).join('')}Z`, { fill: '#ececef' });
    for (let v = 62; v <= 78; v += S ? 4 : 2) g.text(X(v), 188, `${v}%`, { at: 'middle', size: 12, color: C.muted }), g.line(X(v), 166, X(v), 171, { color: C.faint, w: 1 });
    g.line(x, 166, x + w, 166, { color: C.faint, w: 1.5 }), g.line(X(70), 22, X(70), 166, { color: C.ink, w: 2, dash: '5 5' }), g.text(X(70), 14, 'the truth, for all of them', { at: 'middle', size: 13, color: C.ink2 });
    got.forEach((v, i) => i !== top && g.circle(X(v), 142 + Z[i][1] * 14, 5, { fill: C.muted, opacity: 0.55 }));
    g.circle(X(got[top]), 146, 10, { fill: C.teal }), tag(g, clamp(X(got[top]), 60, W - 62), 124, `the best: ${got[top].toFixed(1)}%`, { at: 'middle', size: 15, color: C.teal });
    const o = { x: 44, y: 240, w: W - 60, h: S ? 150 : 124 }, a = axes(g, { ...o, xs: [1, 50], ys: [70, 75], xt: ticks(1, 10, 20, 30, 40, 50), yt: [70, 72, 74].map((v) => [v, `${v}%`]), xl: 'how many tries', yl: 'the best one, on average' });
    g.path(curve.map((v, i) => `${i ? 'L' : 'M'}${a.X(i + 1)} ${a.Y(v)}`).join(''), { color: C.teal, w: 4 });
    g.circle(a.X(k), a.Y(curve[k - 1]), 8, { fill: C.teal, color: '#fff', w: 2 });
    say(`Best of ${k}: <b>${curve[k - 1].toFixed(1)}%</b> on average. The model did not change${k === 1 ? '.' : `, and it “gained” <b>${(curve[k - 1] - 70).toFixed(1)} points</b>.`}`);
  };
  slider(under, { label: 'How many tries', min: 1, max: 50, step: 1, value: 5 }, (v) => ((k = v), draw()));
  button(under, 'New dice', () => (seed++, roll(), draw()));
  roll(), draw();
}

// ---------- cut-axis ----------
function cutAxis(el) {
  const S = small(el), W = S ? 360 : 680, g = svg(el, W, 340, 'Four bars: 91, 92, 92.3 and 93. How different they look depends on where the axis starts.'), under = row(el), say = note(el), B = [['A', 91], ['B', 92], ['C', 92.3], ['ours', 93]];
  let s = 90, wob = false;
  const draw = () => {
    g.clear();
    const x0 = 46, Y = (v) => 296 - ((v - s) / (94.6 - s)) * 256, cw = (W - x0) / 4, step = [0.5, 1, 2, 5, 10, 20].find((q) => (94.6 - s) / q <= 6);
    for (let v = Math.ceil(s / step - 1e-9) * step; v <= 94.6; v += step) g.line(x0, Y(v), W, Y(v), { color: C.line, w: 1 }), (abs(v - s) > 0.01 || s === 0) && g.text(x0 - 8, Y(v) + 4, +v.toFixed(1), { at: 'end', size: 12, color: C.muted });
    B.forEach(([n, v], i) => {
      const x = x0 + (i + 0.5) * cw, w = min(100, cw - 16), me = i === 3;
      g.rect(x - w / 2, Y(v), w, 296 - Y(v), { r: 4, fill: me ? C.teal : '#c9c9cf' });
      if (wob) { const a = max(28, Y(v + 1.5)), b = min(296, Y(v - 1.5)); g.line(x, a, x, b, { w: 3 }), g.line(x - 9, a, x + 9, a, { w: 3 }), b < 296 && g.line(x - 9, b, x + 9, b, { w: 3 }); }
      g.text(x, 322, n, { at: 'middle', size: 16, bold: true, color: me ? C.teal : C.ink });
      tag(g, wob ? x + w / 4 + 4 : x, Y(v) - 9, v.toFixed(1), { at: 'middle', size: 15 });
    });
    g.line(x0, 296, W, 296, { color: C.ink, w: 2 });
    g.line(x0, 24, x0, 296, { color: C.faint, w: 1.5 });
    if (s > 0) g.path(`M${x0} 290l-7 -5l14 -6l-14 -6l7 -5`, { color: C.red, w: 2.5 }), g.text(x0 - 10, 301, +s.toFixed(1), { at: 'end', size: 13, bold: true, color: C.red });
    const q = (93 - s) / (91 - s);
    say(`On paper, “ours” is <b>${q < 1.1 ? q.toFixed(2) : q.toFixed(1)} times</b> as tall as A. In truth it is 1.02 times as large.${wob ? ' With a wobble of ±1.5 (made up), nobody has won.' : ''}`);
  };
  slider(under, { label: 'The axis starts at', min: 0, max: 90, step: 1, value: 90 }, (v) => ((s = v), draw()));
  toggle(under, 'Show the wobble', (v) => ((wob = v), draw()));
  draw();
}

// ---------- reading-road ----------
// id: [name, year with a fraction for the month, shelf, needs, why, the page that prepares you]
const SHELVES = ['pictures', 'language', 'size', 'taught to help', 'draw, look inside'];
const ROAD = {
  alex: ['AlexNet', 2012.9, 0, [], 'Short, and you know it all already. Read it for the joy of it.', 'c5-alexnet'], res: ['ResNet', 2015.9, 0, ['alex'], 'One idea, x + f(x), and a model of how to show that an idea works.', 'c3-vanish'], vit: ['ViT', 2020.8, 0, ['attn'], 'A photo cut in squares, read like a sentence.', 'c10-bert'],
  attn: ['Attention', 2017.4, 1, ['res'], 'Now alone, from top to bottom.', 'c10-attention'], bert: ['BERT', 2018.8, 1, ['attn'], 'The reader: every word sees every word.', 'c10-bert'], gpt2: ['GPT-2', 2019.1, 1, ['attn'], 'No hard maths. Guessing words teaches other things too.', 'c8-gpt'], gpt3: ['GPT-3', 2020.4, 1, ['gpt2'], 'Long. Read the first ten pages and the pictures.', 'c6-emerge'],
  kap: ['Scaling Laws', 2020.05, 2, ['gpt2'], 'Straight lines on log paper. Then read Chinchilla right after.', 'c6-kaplan'], chin: ['Chinchilla', 2022.2, 2, ['kap'], 'The second careful team, with another answer.', 'c10-chinchilla'], mixt: ['Mixtral', 2024, 2, ['attn'], 'A clean, short paper about experts.', 'c10-moe'], ds: ['DeepSeek-V3', 2024.95, 2, ['chin', 'mixt'], 'A whole modern machine in one report. The final exam of this part.', 'c8-mla'],
  lora: ['LoRA', 2021.5, 3, ['gpt3'], 'Friendly, and you can try it at home.', 'c10-lora'], inst: ['InstructGPT', 2022.2, 3, ['gpt3'], 'How a word-guesser learned manners.', 'c10-rlhf'], dpo: ['DPO', 2023.4, 3, ['inst'], 'The same idea without the judge.', 'c10-rlhf'], r1: ['DeepSeek-R1', 2025.05, 3, ['inst', 'ds'], 'Practising until it works.', 'c10-reason'],
  vae: ['VAE', 2013.95, 4, [], 'Clouds in place of points, and the floor that diffusion uses again.', 'c10-vae'], ddpm: ['DDPM', 2020.45, 4, ['vae'], 'Now alone, with the bridge in your head.', 'c10-ddpm'], ddim: ['DDIM', 2020.75, 4, ['ddpm'], 'The same net, with far fewer steps.', 'c9-ddim'], ldm: ['Latent Diffusion', 2021.95, 4, ['vae', 'ddpm'], 'Do all the work on small, squeezed pictures.', 'c9-latent'], toy: ['Toy Models', 2022.7, 4, ['gpt3'], 'Long and playful, with moving pictures. The best way to look inside.', 'c7-super'], mamba: ['Mamba', 2023.9, 4, ['attn'], 'The cup that leaks on purpose.', 'c10-ssm'],
};
function readingRoad(el) {
  const S = small(el), W = S ? 360 : 680, ids = Object.keys(ROAD), done = new Set(['attn', 'chin', 'ddpm']), H = S ? 578 : 640, g = svg(el, W, H, 'Twenty-one papers on five shelves, the oldest on top. The chosen one shows what to read first and what comes then.');
  const card = html('div'), P = {}, nw = S ? 170 : 122, nh = 32;
  if (S) { let y = 0; SHELVES.forEach((_, s) => { const l = ids.filter((i) => ROAD[i][2] === s); l.forEach((i, k) => (P[i] = [(k % 2) * 188 + 1, y + 24 + ((k / 2) | 0) * 38])); y += 30 + Math.ceil(l.length / 2) * 38 + 4; }); }
  else {
    const Y = (t) => 34 + (t < 2017 ? (t - 2012.9) * 25 : 102.5 + (t - 2017) * 57);
    SHELVES.forEach((_, s) => { let y = -99; ids.filter((i) => ROAD[i][2] === s).sort((a, b) => ROAD[a][1] - ROAD[b][1]).forEach((i) => { y = max(y + nh + 9, Y(ROAD[i][1])); P[i] = [s * 139 + 1, y]; }); });
  }
  let at = 'attn';
  const draw = () => {
    g.clear();
    const needs = ROAD[at][3], opens = ids.filter((i) => ROAD[i][3].includes(at));
    SHELVES.forEach((t, s) => { const l = ids.filter((i) => ROAD[i][2] === s).map((i) => P[i]); g.text(l[0][0] + 1, S ? l[0][1] - 8 : 14, t, { size: 13, color: C.muted }); });
    if (!S) for (const i of ids) for (const q of ROAD[i][3]) {
      if ((i !== at && q !== at) || abs(ROAD[i][2] - ROAD[q][2]) > 1) continue;
      const [x1, y1] = P[q], [x2, y2] = P[i], o = { color: i === at ? C.blue : C.teal, w: 3, head: 10 };
      if (x1 === x2) y2 - y1 < nh + 30 ? g.arrow(x1 + nw / 2, y1 + nh, x2 + nw / 2, y2 - 1, o) : (g.path(`M${x1 + nw} ${y1 + nh / 2}H${x1 + nw + 8}V${y2 + nh / 2}H${x2 + nw + 6}`, o), g.arrow(x2 + nw + 8, y2 + nh / 2, x2 + nw, y2 + nh / 2, o));
      else { const r = x2 > x1, a = r ? x1 + nw : x1, b = r ? x2 : x2 + nw, m = (a + b) / 2; g.path(`M${a} ${y1 + nh / 2}H${m}V${y2 + nh / 2}H${b - (r ? 6 : -6)}`, o), g.arrow(b - (r ? 8 : -8), y2 + nh / 2, b, y2 + nh / 2, o); }
    }
    ids.forEach((i) => {
      const [x, y] = P[i], [n, yr] = ROAD[i], me = i === at, first = needs.includes(i), then = opens.includes(i), q = tap(g.group(), n, () => ((at = i), draw())), dim = !me && !first && !then, long = !S && n.length > 14;
      q.rect(x, y, nw, nh, { r: 8, fill: me ? C.teal : first ? LOOK : then ? GLOW : '#fff', color: me || then ? C.teal : first ? C.blue : '#d4d4d8', w: dim ? 1.2 : 2.5 });
      q.text(x + (long ? 6 : 9), y + 21, n, { size: long || wide(n, 13, true) > (S ? 100 : 84) ? 12 : 13, bold: true, color: me ? '#fff' : C.ink });
      if (!long && (S || dim || me || wide(n, 13, true) < 80)) q.text(x + nw - 8, y + 21, first || then ? (first ? 'first' : 'then') : S ? Math.floor(yr) : `’${String(Math.floor(yr)).slice(2)}`, { at: 'end', size: 12, bold: !dim, color: me ? '#fff' : first ? C.blue : then ? C.teal : C.muted });
      if (done.has(i)) q.circle(x + nw - 8, y - 2, 8, { fill: C.ink }), q.path(`M${x + nw - 12} ${y - 2}l3 3l5 -6`, { color: '#fff', w: 2 });
    });
    const [n, yr, , , why, page] = ROAD[at], names = (l) => l.map((i) => ROAD[i][0]).join(', ');
    card.innerHTML = `<div style="border-left:3px solid ${C.teal};padding-left:16px;font-size:16px;line-height:1.5;margin-top:16px"><b style="font-size:18px">${n}, ${Math.floor(yr)}</b><br>${why}<br>${needs.length ? `<span style="color:${C.blue}">Read first:</span> ${names(needs)}. ` : 'You can start here. '}${opens.length ? `<span style="color:${C.teal}">Then you can read:</span> ${names(opens)}.` : ''}<br><a class="b-ref" data-sec="${page}">The page that prepares you</a> <label style="margin-left:14px;white-space:nowrap"><input type="checkbox" ${done.has(at) ? 'checked' : ''}> I’ve read it</label></div>`;
    card.querySelector('input').onchange = (e) => (e.target.checked ? done.add(at) : done.delete(at), draw());
  };
  el.append(card);
  draw();
}

export default {
  'arch-map': archMap,
  'mask-three': maskThree,
  'leaky-state': leakyState,
  'vae-map': vaeMap,
  'vae-kl': vaeKl,
  'vae-floor': vaeFloor,
  'gan-fight': ganFight,
  'block-swap': blockSwap,
  'llm-pipeline': llmPipeline,
  'bpe-steps': bpeSteps,
  'pref-sigmoid': prefSigmoid,
  'dpo-best': dpoBest,
  'grpo-group': grpoGroup,
  'top-p': topP,
  'moe-route': moeRoute,
  'quant-ruler': quantRuler,
  'float-marks': floatMarks,
  'soft-targets': softTargets,
  'lora-rank': loraRank,
  'paper-anatomy': paperAnatomy,
  'attn-paper-map': attnPaperMap,
  'lr-warmup': lrWarmup,
  'bleu-cost': bleuCost,
  'isoflop': isoflop,
  'nd-balance': ndBalance,
  'nd-three': ndThree,
  'ddpm-jump': ddpmJump,
  'ddpm-walk': ddpmWalk,
  'ddpm-weights': ddpmWeights,
  'ddpm-steps': ddpmSteps,
  'error-bars': errorBars,
  'best-of-k': bestOfK,
  'cut-axis': cutAxis,
  'reading-road': readingRoad,
};
