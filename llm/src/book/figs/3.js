// The pictures of chapter 3. The model in the drinks machine and every slope in here are worked out live.
import { C, axes, button, dice, html, node, note, pick, play, row, slider, small, svg } from '../kit.js';

// ------------------------------------------------------------------ shared by all of them
// A drawing 680 units wide on a computer and 340 on a phone, each with its own height.
function stage(el, hWide, hPhone, label) {
  const S = small(el), W = S ? 340 : 680, H = S ? hPhone : hWide, g = svg(el, W, H, label);
  g.el.style.touchAction = 'pan-y';
  return { S, W, H, g };
}
const fix = (v, d = 2) => { const t = Math.abs(v).toFixed(d); return (v < 0 && +t !== 0 ? '−' : '') + t; };
const signed = (v, d = 2) => (+Math.abs(v).toFixed(d) === 0 ? (0).toFixed(d) : (v > 0 ? '+' : '') + fix(v, d));
const br = (v, d = 2) => (v < 0 && +v.toFixed(d) !== 0 ? `(${fix(v, d)})` : fix(v, d));
const plain = (v, d = 3) => String(+v.toFixed(d)).replace('-', '−');
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const comma = (v) => Math.round(v).toLocaleString('en-US');
const cap = (t) => t[0].toUpperCase() + t.slice(1);
const sum = (a) => a.reduce((p, q) => p + q, 0);
const mix = (a, b, k) => a + (b - a) * k;
const bend = (z) => 1 / (1 + Math.exp(-z));
function softmax(z, T = 1) {
  const top = Math.max(...z), e = z.map((v) => Math.exp((v - top) / T)), s = sum(e);
  return e.map((v) => v / s);
}
// 0.00012 and 12,000,000 in words a person can feel.
function big(n) {
  for (const [v, w] of [[1e12, 'trillion'], [1e9, 'billion'], [1e6, 'million']]) if (n >= v * 0.9995) return `${+(n / v).toPrecision(3)} ${w}`;
  return n >= 100 ? comma(n) : String(+n.toPrecision(2));
}
function tiny(v) {
  const a = Math.abs(v);
  if (a >= 1000) return big(v);
  if (a >= 0.001 || a === 0) return fix(v, a >= 100 ? 0 : a >= 10 ? 1 : a >= 0.1 || a === 0 ? 2 : a >= 0.01 ? 3 : 4);
  return a < 1e-12 ? 'as good as 0' : fix(v, Math.min(14, 1 - Math.floor(Math.log10(a)) - 1));
}
function time(s) {
  const f = (v, w) => `${v >= 10 ? comma(v) : +v.toPrecision(2)} ${w}${+v.toPrecision(2) === 1 ? '' : 's'}`;
  if (s < 1e-9) return 'under a billionth of a second';
  for (const [k, w] of [[1e-6, 'billionth'], [1e-3, 'millionth'], [1, 'thousandth']]) if (s < k) return `${f((s / k) * 1000, w)} of a second`;
  for (const [to, by, w] of [[60, 1, 'second'], [3600, 60, 'minute'], [86400, 3600, 'hour'], [31557600, 86400, 'day']]) if (s < to) return f(s / by, w);
  return f(s / 31557600, 'year');
}
// Text with *letters* in the maths type, _1 below the line and ^2 above it.
function words(g, x, y, t, o = {}) {
  const n = g.text(x, y, '', o), size = o.size || 14;
  let down = 0;
  for (const m of t.matchAll(/\*([^*]+)\*|_(\S)|\^(\S)|([^*_^]+)/g)) {
    const to = m[2] ? size * 0.26 : m[3] ? -size * 0.36 : 0, s = node('tspan', { dy: to - down || null });
    if (m[1]) s.setAttribute('font-family', 'KaTeX_Math, Georgia, serif'), s.setAttribute('font-style', 'italic'), s.setAttribute('font-size', size * 1.12);
    if (m[2] || m[3]) s.setAttribute('font-size', Math.max(11.5, size * 0.74));
    s.textContent = m[1] || m[2] || m[3] || m[4];
    down = to;
    n.append(s);
  }
  n.setAttribute('xml:space', 'preserve');
  return o.halo ? halo(n) : n;
}
// A white edge, so that a word can stand on a line.
function halo(n) {
  for (const [k, v] of Object.entries({ stroke: '#fff', 'stroke-width': 6, 'stroke-linejoin': 'round', 'paint-order': 'stroke' })) n.setAttribute(k, v);
  return n;
}
// Part of the drawing that can be pressed, also with the keyboard.
function tap(g, key, label, on) {
  const n = g.group({ role: 'button', tabindex: 0, 'aria-label': label, 'data-key': key, style: 'cursor:pointer' });
  n.el.addEventListener('click', on);
  n.el.addEventListener('keydown', (e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), on()));
  return n;
}
// Draws again from nothing, and gives the keyboard its place back.
function repaint(g, f) {
  const key = g.el.contains(document.activeElement) ? document.activeElement.dataset.key : null;
  g.clear();
  f();
  if (key) g.el.querySelector(`[data-key="${key}"]`)?.focus({ preventScroll: true });
}
let masks = 0;
// A group that shows only what lies inside a box.
function window_(g, x, y, w, h) {
  const id = `c3-clip-${masks++}`;
  g.add('clipPath', { id }, node('rect', { x, y, width: w, height: h }));
  return g.group({ 'clip-path': `url(#${id})` });
}
const tick = (g, x, y, ok) => (ok ? g.path(`M${x - 6} ${y}l4.5 5 8.5 -10`, { color: C.teal, w: 3 }) : g.path(`M${x - 5} ${y - 5}l10 10m0 -10l-10 10`, { color: C.red, w: 3 }));
// Pushes places apart until each has its room, for words that would otherwise lie on each other.
function apart(list, room, lo, hi) {
  const s = [...list].sort((a, b) => a.at - b.at);
  s.forEach((q, i) => (q.at = Math.max(q.at, i ? s[i - 1].at + room : lo)));
  for (let i = s.length - 1; i >= 0; i--) s[i].at = Math.min(s[i].at, i === s.length - 1 ? hi : s[i + 1].at - room);
}
const CITY = [{ name: 'Madrid', c: C.blue, x: -3.7 }, { name: 'Paris', c: C.teal, x: 2.35 }, { name: 'Berlin', c: C.amber, x: 13.4 }];

// The drinks machine of the page "Twelve knobs". k is all 12 knobs in one list, the third of each three is a bias.
const DRINKS = [1, -1, 1, 0.5, 0.5, -0.5, 1, 2, 0, -1, 1, 0];
function drinks(k) {
  const x = [1, 2], z = [0, 1].map((i) => k[3 * i] * x[0] + k[3 * i + 1] * x[1] + k[3 * i + 2]), a = z.map(bend);
  const s = [2, 3].map((i) => k[3 * i] * a[0] + k[3 * i + 1] * a[1] + k[3 * i + 2]), p = softmax(s), end = [p[0], p[1] - 1];
  const back = [0, 1].map((i) => k[6 + i] * end[0] + k[9 + i] * end[1]), bends = a.map((v) => v * (1 - v)), mid = back.map((v, i) => v * bends[i]);
  const slopes = [...mid.flatMap((d) => [d * x[0], d * x[1], d]), ...end.flatMap((d) => [d * a[0], d * a[1], d])];
  return { x, z, a, s, p, L: -Math.log(p[1]), end, back, bends, mid, slopes };
}

export default {
  // ---------------------------------------------------------------- why one knob at a time fails
  'cost-race': (el) => {
    const { S, W, g } = stage(el, 262, 268, 'Two bars that show how long one step of learning takes: nudging every knob, and one walk back');
    const under = row(el), say = note(el), x0 = S ? 4 : 8, w = W - 2 * x0, X = (s) => x0 + ((clamp(Math.log10(s), -13, 11) + 13) / 24) * w;
    const short = (s) => time(s).replace('of a second', 'of a sec').replace('under a billionth', '< 1 billionth');
    const marks = S ? [[1e-6, 'a millionth'], [1, '1 second'], [1e6, '12 days']] : [[1e-9, 'a billionth'], [1e-6, 'a millionth'], [1e-3, 'a thousandth'], [1, '1 second'], [1e3, '17 minutes'], [1e6, '12 days'], [1e9, '32 years']];
    const draw = (e) => {
      const n = Math.abs(e - Math.log10(5771)) < 0.03 ? 5771 : 10 ** e, slow = (2 * n * n) / 1e15, fast = (6 * n) / 1e15, a = X(fast), b = X(slow);
      g.clear();
      for (const [s, t] of marks) {
        g.line(X(s), 30, X(s), 216, { color: C.line, w: 1.5 });
        g.text(X(s), 234, t, { at: 'middle', size: 12, color: C.muted });
        if (s < 1) g.text(X(s), 249, 'of a second', { at: 'middle', size: 12, color: C.muted });
      }
      g.rect(x0, 38, b - x0, 38, { fill: C.red });
      g.rect(x0, 142, a - x0, 38, { fill: C.teal });
      halo(g.text(x0, 24, 'Nudge every knob', { size: 15 }));
      halo(g.text(W - x0, 24, S ? short(slow) : time(slow), { at: 'end', size: S ? 16 : 21, bold: true, color: C.red }));
      halo(g.text(x0, 128, S ? 'One walk back' : 'One trip in, one walk back', { size: 15 }));
      halo(g.text(W - x0, 128, S ? short(fast) : time(fast), { at: 'end', size: S ? 16 : 21, bold: true, color: C.teal }));
      if (b - a > 26) g.arrow((a + b) / 2, 161, a + 5, 161, { color: C.ink2 }), g.arrow((a + b) / 2, 161, b - 2, 161, { color: C.ink2 });
      const t = `${big(n / 3)} times`, half = t.length * 4;
      halo(g.text(clamp((a + b) / 2, half + 8, W - half - 8), 200, t, { at: 'middle', size: 15, bold: true }));
      say(`<b>${big(n)} knobs.</b> Nudging takes ${time(slow)}. Walking back takes ${time(fast)}. Every grey line is ${S ? 'a million' : '1,000'} times longer than the one before it.`);
    };
    const s = slider(under, { label: 'Knobs', min: 2, max: 12, value: Math.log10(1.2e9), fmt: (e) => big(10 ** e) }, draw), r = row(el);
    for (const [t, n] of [['Tiny, 5,771', 5771], ['Small, 1.2 billion', 1.2e9], ['Big, 405 billion', 4.05e11]]) button(r, t, () => s.set(Math.log10(n)));
    el.append(el.querySelector('.b-note'));
    draw(Math.log10(1.2e9));
  },

  // ---------------------------------------------------------------- the chain rule
  'chain-boxes': (el) => {
    const { S, W, g } = stage(el, 330, 600, 'x goes into a first box and becomes y, y goes into a second box and becomes z');
    const under = row(el), say = note(el), f1 = (x) => 3 * x + 1, f2 = (y) => y * y, B = S ? 128 : 150;
    // A box with the graph of what it does, where you stand on it, and the slope there.
    const box = (x, y, f, slope, at, xs, ys, name) => {
      g.rect(x, y, B, B, { fill: C.wash, r: 12 });
      const q = window_(g, x, y, B, B), X = (v) => x + 14 + ((v - xs[0]) / (xs[1] - xs[0])) * (B - 28), Y = (v) => y + B - 14 - ((v - ys[0]) / (ys[1] - ys[0])) * (B - 28);
      q.line(X(xs[0]), Y(0), X(xs[1]), Y(0), { color: C.faint, w: 1 });
      q.line(X(0), Y(ys[0]), X(0), Y(ys[1]), { color: C.faint, w: 1 });
      let d = '';
      for (let k = 0; k <= 80; k++) { const v = mix(...xs, k / 80); d += `${k ? 'L' : 'M'}${X(v)} ${Y(f(v))}`; }
      q.path(d, { w: 3 });
      const dx = X(at + 1) - X(at), dy = Y(slope) - Y(0), r = 40 / Math.hypot(dx, dy);
      q.line(X(at) - dx * r, Y(f(at)) - dy * r, X(at) + dx * r, Y(f(at)) + dy * r, { color: C.teal, w: 4 });
      q.circle(X(at), Y(f(at)), 6);
      return name;
    };
    const ball = (x, y, l, v) => (g.circle(x, y, 30, { fill: '#fff', color: C.ink, w: 2 }), words(g, x, y - 7, `*${l}*`, { at: 'middle', size: 15, color: C.muted }), g.text(x, y + 14, plain(v, 2), { at: 'middle', size: 17, bold: true }));
    const draw = (x) => {
      const y = f1(x), z = f2(y), s = 2 * y, all = 3 * s, nudge = (f2(f1(x + 0.01)) - z) / 0.01;
      g.clear();
      if (S) {
        const cx = 90;
        ball(cx, 34, 'x', x), ball(cx, 254, 'y', y), ball(cx, 474, 'z', z);
        [[64, 84], [214, 222], [284, 304], [434, 442]].forEach(([a, b]) => g.arrow(cx, a, cx, b, { head: 8 }));
        box(26, 86, f1, 3, x, [-2.2, 2.2], [-6, 8]), box(26, 306, f2, s, y, [-6, 8], [-2, 50]);
        words(g, 172, 138, '*y* = 3*x* + 1', { size: 17 }), g.text(172, 168, 'slope 3', { size: 18, bold: true, color: C.teal });
        words(g, 172, 358, '*z* = *y*^2', { size: 17 }), words(g, 172, 388, `slope 2*y* = ${plain(s, 1)}`, { size: 18, bold: true, color: C.teal });
        g.text(170, 546, `3 × ${s < 0 ? `(${plain(s, 1)})` : plain(s, 1)} = ${plain(all, 1)}`, { at: 'middle', size: 26, bold: true, color: C.teal });
        g.text(170, 576, `check: a nudge of 0.01 says ${fix(nudge)}`, { at: 'middle', size: 14, color: C.muted });
      } else {
        const cy = 105;
        ball(38, cy, 'x', x), ball(340, cy, 'y', y), ball(642, cy, 'z', z);
        [[70, 112], [266, 308], [372, 412], [566, 610]].forEach(([a, b]) => g.arrow(a, cy, b, cy));
        box(114, 30, f1, 3, x, [-2.2, 2.2], [-6, 8]), box(414, 30, f2, s, y, [-6, 8], [-2, 50]);
        words(g, 189, 20, '*y* = 3*x* + 1', { size: 17, at: 'middle' }), words(g, 489, 20, '*z* = *y*^2', { size: 17, at: 'middle' });
        g.text(189, 210, 'slope 3', { size: 19, bold: true, color: C.teal, at: 'middle' }), words(g, 489, 210, `slope 2*y* = ${plain(s, 1)}`, { size: 19, bold: true, color: C.teal, at: 'middle' });
        g.path('M189 222V240H322', { color: C.tealSoft }), g.path('M489 222V240H358', { color: C.tealSoft }), g.text(340, 246, '×', { size: 20, bold: true, color: C.teal, at: 'middle' });
        g.text(340, 286, `3 × ${s < 0 ? `(${plain(s, 1)})` : plain(s, 1)} = ${plain(all, 1)}`, { at: 'middle', size: 30, bold: true, color: C.teal });
        g.text(340, 316, `check: a nudge of 0.01 says ${fix(nudge)}`, { at: 'middle', size: 15, color: C.muted });
      }
      say(Math.abs(y) < 0.25 ? 'The second box is almost flat here. So the first box hardly matters, whatever its slope is.' : `Box one always has slope 3. Box two has slope ${plain(s, 1)} <b>here</b>, because we stand at y = ${plain(y, 1)}.`);
    };
    slider(under, { label: 'Move <i>x</i>', min: -2, max: 2, step: 0.1, value: 1, fmt: (v) => plain(v, 1) }, draw);
    draw(1);
  },

  // ---------------------------------------------------------------- one neuron, three rides
  'taxi-line': (el) => {
    const { S, W, g } = stage(el, 380, 340, 'Three taxi rides as dots, distance against price, and the line of the neuron'), RIDES = [[2, 8], [1, 5], [4, 14]];
    const a = axes(g, { x: 34, y: 32, w: W - 52, h: S ? 250 : 288, xs: [0, 5], ys: [0, 18], xt: [1, 2, 3, 4, 5], yt: [5, 10, 15], xl: 'kilometres', yl: 'price' });
    const top = window_(g, 34, 24, W - 52, S ? 258 : 296), lay = g.group();
    let w, b, n, old, kind = 0, alpha = 0.05, stop = () => {}, timer;
    const halt = () => (stop(), clearInterval(timer), (timer = null), (run.textContent = 'Run'));
    const paint = (w1, b1, i, old) => {
      const [x, y] = RIDES[i], q = w1 * x + b1, Y = (v) => a.Y(clamp(v, -0.4, 18.6)), far = (v) => clamp(v, -1e4, 1e4);
      top.clear(), lay.clear();
      if (old) top.line(a.X(0), a.Y(far(old.b)), a.X(5), a.Y(far(old.w * 5 + old.b)), { color: C.tealSoft, w: 2.5, dash: '2 7' });
      top.line(a.X(0), a.Y(far(b1)), a.X(5), a.Y(far(w1 * 5 + b1)), { color: C.teal, w: 4 });
      if (Math.abs(q - y) > 0.15) {
        lay.line(a.X(x), Y(q), a.X(x), a.Y(y), { color: C.red, w: 3, dash: '3 7' });
        // Beside the dot, on the side where the line is not.
        const right = q > y ? !S || x < 4 : S && x === 1;
        halo(lay.text(a.X(x) + (right ? 15 : -15), a.Y(y) + 5, `miss ${fix(q - y, Math.abs(q - y) > 99 ? 0 : 1)}`, { size: 15, bold: true, color: C.red, at: right ? 'start' : 'end' }));
      }
      RIDES.forEach(([p, r], j) => lay.circle(a.X(p), a.Y(r), j === i ? 9 : 7, { fill: j === i ? C.ink : C.faint }));
      if (q > -0.4 && q < 18.6) lay.circle(a.X(x), a.Y(q), 6, { fill: '#fff', color: C.teal, w: 3 });
    };
    const loss = (q, y) => (kind ? Math.abs(q - y) : (q - y) ** 2), N = (v) => (Math.abs(v) > 1e5 ? `${v < 0 ? '−' : ''}${big(Math.abs(v))}` : fix(v, Math.abs(v) > 100 ? 0 : 2));
    const rest = () => (halt(), (w = 1), (b = 0), (n = 0), (old = null), paint(w, b, 0), say(`The line is <b>${fix(w)} × km + ${fix(b)}</b>. For 2 km it guesses 2, but the ride cost 8. Loss: ${fix(loss(2, 8), 0)}.`));
    const step = (glide) => {
      const i = n % 3, [x, y] = RIDES[i], q = w * x + b, slope = kind ? Math.sign(q - y) : 2 * (q - y);
      old = { w, b }, (w -= alpha * slope * x), (b -= alpha * slope), n++;
      const from = old, q1 = w * x + b, near = Math.abs(w - 3) < 0.05 && Math.abs(b - 2) < 0.05, lost = Math.abs(w) > 15;
      stop();
      if (glide) stop = play(450, (k) => paint(mix(from.w, w, k), mix(from.b, b, k), i, from));
      else paint(w, b, i, from);
      say(lost ? `<b>Step ${n}. The step is too big.</b> Each time the line jumps over the dot and lands further away: w = ${N(w)}.` : `Step ${n}, the ride of ${x} km. Guess: ${N(q)}, after the turn ${N(q1)}. Loss: ${N(loss(q, y))}, now <b>${N(loss(q1, y))}</b>. Knobs: w = ${N(w)}, b = ${N(b)}.${near ? ' <b>There it is: 3 per km, and 2 to sit down.</b>' : ''}`);
      return lost;
    };
    const r = row(el);
    button(r, 'Step', () => (halt(), Math.abs(w) > 1e6 || step(true)));
    const run = button(r, 'Run', () => {
      if (timer) return halt();
      halt(), (run.textContent = 'Stop');
      timer = setInterval(() => (step(false) && Math.abs(w) > 1000) || n % 300 === 0 ? halt() : 0, 80);
    });
    button(r, 'Start again', () => rest());
    const r2 = row(el);
    pick(r2, ['squared miss', 'plain miss'], (k) => ((kind = k), rest()));
    slider(r2, { label: 'Step size', min: 0.01, max: 0.2, step: 0.01, value: 0.05, fmt: (v) => v.toFixed(2) }, (v) => (alpha = v));
    const say = note(el);
    rest();
    return halt;
  },

  // ---------------------------------------------------------------- borders are where lines cross
  'three-lines': (el) => {
    const { S, W, g } = stage(el, 430, 420, 'Three lines over the map, one for each city. The highest line decides what the model says.');
    const x0 = S ? 26 : 34, w = W - x0 - (S ? 46 : 62), h = S ? 262 : 280, y0 = 30, DASH = [null, '13 7', '2 7'];
    const a = axes(g, { x: x0, y: y0, w, h, xs: [-10, 20], ys: [-12, 16], yt: [-10, 0, 10], fmt: (v) => fix(v, 0) });
    const top = window_(g, x0, y0, w, h), lay = g.group();
    const BEFORE = [[1, 0], [0, 0], [-1, 0]], AFTER = [[-1.93, 0.18], [0.53, 2.91], [1.4, -3.09]];
    let K = BEFORE.map((k) => [...k]), who = 0, stop = () => {};
    const best = (x) => { const z = K.map(([w, b]) => w * x + b); return z.indexOf(Math.max(...z)); };
    const draw = () => {
      top.clear(), lay.clear();
      const parts = [], step = 0.05, gy = y0 + h + 34;
      for (let x = -10; x < 20; x += step) { const k = best(x + step / 2); parts.at(-1)?.k === k ? (parts.at(-1).b = x + step) : parts.push({ k, a: x, b: x + step }); }
      K.forEach(([m, b], k) => top.line(a.X(-10), a.Y(-10 * m + b), a.X(20), a.Y(20 * m + b), { color: CITY[k].c, w: 2.5, dash: DASH[k], opacity: 0.55 }));
      parts.forEach((p) => { const [m, b] = K[p.k]; top.line(a.X(p.a), a.Y(m * p.a + b), a.X(p.b), a.Y(m * p.b + b), { color: CITY[p.k].c, w: 6 }); });
      parts.slice(1).forEach((p) => {
        const [m, b] = K[p.k], y = clamp(a.Y(m * p.a + b), y0, y0 + h);
        lay.line(a.X(p.a), y, a.X(p.a), gy, { color: C.ink2, w: 1.5, dash: '3 5' });
        halo(lay.text(a.X(p.a), y0 + h + 18, fix(p.a, 1), { at: 'middle', size: 13, color: C.ink2 }));
      });
      // The name goes where the line leaves the picture: on the right, above or below.
      const at = { right: [], up: [], down: [] };
      K.forEach(([m, b], k) => { const z = 20 * m + b; z > 16 ? at.up.push({ k, at: a.X((16 - b) / m) }) : z < -12 ? at.down.push({ k, at: a.X((-12 - b) / m) }) : at.right.push({ k, at: a.Y(z) + 5 }); });
      apart(at.right, 18, y0 + 8, y0 + h), apart(at.up, 54, x0 + 24, x0 + w), apart(at.down, 54, x0 + 24, x0 + w);
      for (const [side, list] of Object.entries(at)) for (const q of list) halo(side === 'right' ? lay.text(x0 + w + 5, q.at, CITY[q.k].name, { size: 14, bold: true, color: CITY[q.k].c }) : lay.text(q.at, side === 'up' ? y0 - 8 : y0 + h - 8, CITY[q.k].name, { at: side === 'up' ? 'middle' : 'end', size: 14, bold: true, color: CITY[q.k].c }));
      parts.forEach((p) => {
        const u = a.X(p.a), v = a.X(p.b);
        lay.rect(u, gy, v - u, 30, { fill: CITY[p.k].c, r: 0 });
        if (v - u > 58) lay.text((u + v) / 2, gy + 20, v - u > 118 ? `it says ${CITY[p.k].name}` : CITY[p.k].name, { at: 'middle', size: 14, bold: true, color: '#fff', opacity: 0.9 });
      });
      CITY.forEach((c, k) => {
        const x = a.X(c.x), ok = best(c.x) === k;
        lay.path(`M${x} ${gy + 26}l-7 13h14z`, { fill: C.ink });
        lay.text(x, gy + 54, c.name, { at: 'middle', size: 14, bold: true });
        tick(lay, x, gy + 68, ok);
      });
      const miss = CITY.filter((c, k) => best(c.x) !== k).map((c) => `In ${c.name} it says <b>${CITY[best(c.x)].name}</b>.`);
      say(miss.length ? miss.join(' ') : '<b>All three are right.</b> And nobody drew a border: they are the places where two lines cross.');
    };
    const r = row(el), say = note(el), r2 = row(el);
    pick(r, CITY.map((c) => `${c.name}'s line`), (k) => ((who = k), show()));
    const tilt = slider(r2, { label: 'Tilt <i>w</i>', min: -3, max: 3, step: 0.01, value: 1, fmt: (v) => fix(v) }, (v) => (stop(), (K[who][0] = v), draw())), high = slider(r2, { label: 'Height <i>b</i>', min: -6, max: 6, step: 0.01, value: 0, fmt: (v) => fix(v) }, (v) => (stop(), (K[who][1] = v), draw()));
    const show = () => { const [m, b] = K[who]; tilt.set(m), high.set(b); };
    const go = (to) => (stop(), (stop = play(1100, (k, t) => { const from = go.from; K = from.map((q, i) => q.map((v, j) => mix(v, to[i][j], k))), draw(); }, show)));
    const r3 = row(el);
    button(r3, 'Before learning', () => ((go.from = K), go(BEFORE))), button(r3, 'After learning', () => ((go.from = K), go(AFTER)));
    el.append(r2, r3, el.querySelector('.b-note'));
    draw();
    return () => stop();
  },

  // ---------------------------------------------------------------- scores become bets
  'softmax-bars': (el) => {
    const { S, W, g } = stage(el, 470, 520, 'Scores, e to the score, and the bets, for the words milk, sugar and sand'), NAMES = ['milk', 'sugar', 'sand'];
    const cx = S ? [62, 170, 278] : [240, 390, 540], bw = S ? 62 : 84, z = [2, 1, -1];
    let T = 1, plus = 0;
    const power = (v) => { if (v < 1e4) return v < 0.001 ? '≈ 0' : v < 10 ? v.toFixed(2) : v < 100 ? v.toFixed(1) : comma(v); const e = Math.floor(Math.log10(v)); return `10^${e}`; };
    const rows = S ? [[52, 122], [222, 96], [366, 92]] : [[34, 122], [196, 104], [342, 84]];
    const draw = () => {
      const s = z.map((v) => v + plus), e = s.map((v) => Math.exp(v / T)), p = softmax(s, T), top = p.indexOf(Math.max(...p)), col = (i) => (i === top ? C.teal : C.faint);
      g.clear();
      cx.forEach((x, i) => g.text(x, 16, NAMES[i], { at: 'middle', size: 16, bold: true }));
      const heads = [['The score', plus ? 'plus 3, for every word' : 'may be below zero'], T === 1 ? ['*e* to the score', 'always above zero'] : [`*e* to the score ÷ ${plain(T, 2)}`, 'always above zero'], ['The bet', 'its share of the total']];
      rows.forEach(([y, h], r) => {
        if (S) words(g, 6, y - 14, heads[r][0], { size: 14, bold: true }), g.text(W - 6, y - 14, heads[r][1], { size: 13, color: C.muted, at: 'end' });
        else words(g, 8, y + h / 2, heads[r][0], { size: 15, bold: true }), g.text(8, y + h / 2 + 20, heads[r][1], { size: 13, color: C.muted });
      });
      const [y1, h1] = rows[0], u = (h1 - 34) / 13, zero = y1 + 17 + 9 * u, line = (y) => g.line(cx[0] - bw / 2 - 12, y, cx[2] + bw / 2 + 12, y, { color: C.faint, w: 1.5 });
      s.forEach((v, i) => (g.rect(cx[i] - bw / 2, v > 0 ? zero - v * u : zero, bw, Math.abs(v) * u, { fill: col(i), r: 4 }), g.text(cx[i], v >= 0 ? zero - v * u - 6 : zero - v * u + 16, fix(v, 1), { at: 'middle', size: 15, bold: true })));
      line(zero);
      const [y2, h2] = rows[1], most = Math.max(...e);
      e.forEach((v, i) => {
        const h = (v / most) * (h2 - 20), t = power(v);
        g.rect(cx[i] - bw / 2, y2 + h2 - h, bw, h, { fill: col(i), r: 4 });
        // A number with a power needs its little digits lifted one by one.
        const [m, up] = t.split('^');
        words(g, cx[i], y2 + h2 - h - 6, up ? m + [...up].map((d) => `^${d}`).join('') : t, { at: 'middle', size: 15, bold: true });
      });
      line(y2 + h2);
      const [y3, h3] = rows[2];
      p.forEach((v, i) => (g.rect(cx[i] - bw / 2, y3 + h3 - v * (h3 - 20), bw, v * (h3 - 20), { fill: col(i), r: 4 }), g.text(cx[i], y3 + h3 - v * (h3 - 20) - 6, v.toFixed(v < 0.01 ? 3 : 2), { at: 'middle', size: 15, bold: true })));
      line(y3 + h3);
      const sx = cx[0] - bw / 2 - 12, sw = cx[2] + bw / 2 + 12 - sx, sy = y3 + h3 + 14;
      let at = sx;
      p.forEach((v, i) => { const w = v * sw; g.rect(at, sy, w - 1.5, 26, { fill: [C.teal, C.blue, C.amber][i], r: 2 }); if (w > 46) g.text(at + w / 2, sy + 18, NAMES[i], { at: 'middle', size: 13, bold: true, color: '#fff' }); at += w; });
      if (S) g.text(W / 2, sy + 42, 'together they always fill one whole', { at: 'middle', size: 13, color: C.muted });
      else g.text(8, sy + 18, 'Together: always 1', { size: 13, color: C.muted });
      say(plus ? '<b>Every score went up by 3.</b> The middle row grew. The bets did not move at all.' : T < 0.95 ? '<b>Cold.</b> The gaps grow, and the winner takes almost everything.' : T > 1.05 ? '<b>Warm.</b> The gaps shrink, and even the weakest word gets a chance.' : `${cap(NAMES[top])} is on top with ${p[top].toFixed(2)}. The three bets make 1 together.`);
    };
    const r = row(el), say = note(el);
    NAMES.forEach((n, i) => slider(r, { label: n, min: -4, max: 6, step: 0.1, value: z[i], fmt: (v) => fix(v, 1) }, (v) => ((z[i] = v), draw())));
    slider(r, { label: 'temperature', min: -1, max: 1, step: 0.01, value: 0, fmt: (v) => plain(10 ** v, 2) }, (v) => ((T = +(10 ** v).toFixed(2)), draw()));
    const r2 = row(el), b = button(r2, 'Add 3 to every score', () => ((plus = 3 - plus), (b.textContent = plus ? 'Take the 3 away' : 'Add 3 to every score'), draw()));
    el.append(r2, el.querySelector('.b-note'));
    draw();
  },

  // ---------------------------------------------------------------- guess minus truth
  'blame-bars': (el) => {
    const { S, W, g } = stage(el, 400, 400, 'The bets on three words, the truth, and the blame as an arrow between them'), NAMES = ['milk', 'sugar', 'sand'];
    const cx = S ? [40, 145, 250] : [130, 320, 510], bw = S ? 44 : 76, y0 = 62, h = 220, Y = (v) => y0 + h * (1 - v), z = [2, 1, -1];
    let right = 1;
    const draw = () => {
      const p = softmax(z), blame = p.map((v, i) => v - (i === right)), L = -Math.log(p[right]);
      g.clear();
      g.line(4, Y(0), W - 4, Y(0), { color: C.faint, w: 1.5 });
      p.forEach((v, i) => {
        const x = cx[i], y = i === right ? 1 : 0, d = blame[i], ax = x + bw / 2 + (S ? 11 : 20), c = d > 0 ? C.red : C.teal;
        g.rect(x - bw / 2, Y(v), bw, Y(0) - Y(v), { fill: C.line, r: 4 });
        const inside = i === right && v > 0.85, t = g.text(x, Y(v) + (inside ? 24 : -8), v.toFixed(3), { at: 'middle', size: 15, color: C.ink2 });
        inside || halo(t);
        g.line(x - bw / 2 - 8, Y(y), x + bw / 2 + 8, Y(y), { w: 5 });
        g.text(x, y ? Y(1) - 12 : Y(0) + 40, y ? 'truth: 1' : 'truth: 0', { at: 'middle', size: 13, color: C.ink2 });
        if (Math.abs(d) > 0.045) g.arrow(ax, Y(v), ax, Y(y) + (d > 0 ? -4 : 4), { color: c, w: 5, head: 15 });
        halo(g.text(ax + (S ? -2 : 14), clamp(Y((v + y) / 2) + 5, 30, Y(0) - 10), signed(d, S ? 2 : 3), { size: S ? 14 : 18, bold: true, color: c, at: 'start' })).setAttribute('dx', S ? 8 : 0);
        g.text(x, Y(0) + 22, NAMES[i], { at: 'middle', size: 16, bold: true });
        if (Math.abs(d) > 0.12) halo(g.text(ax + (S ? 6 : 14), clamp(Y((v + y) / 2) + 5, 30, Y(0) - 10) + 18, `${S ? '' : 'push '}${d > 0 ? 'down' : 'up'}`, { size: 13, color: c }));
      });
      const ly = 372, lx = S ? 88 : 120, lw = W - lx - 60;
      g.text(4, ly, 'The loss', { size: 15, bold: true });
      g.rect(lx, ly - 16, lw, 22, { fill: C.wash, r: 4 }), g.rect(lx, ly - 16, (Math.min(L, 10) / 10) * lw, 22, { fill: C.ink2, r: 4 });
      g.text(W - 6, ly, fix(L), { at: 'end', size: 17, bold: true });
      const most = blame.map(Math.abs).indexOf(Math.max(...blame.map(Math.abs)));
      say(L < 0.02 ? '<b>Almost no blame.</b> So there is almost nothing to learn.' : `Blame: ${NAMES.map((n, i) => `${n} ${signed(blame[i], 3)}`).join(', ')}. Together: 0. ${right === most ? `<b>${cap(NAMES[right])}</b> was too quiet.` : `<b>${cap(NAMES[most])}</b> was too loud.`}`);
    };
    const r0 = row(el), r = row(el), say = note(el);
    r0.append(html('span', '', 'The right word was'));
    pick(r0, NAMES, (k) => ((right = k), draw()), 1);
    NAMES.forEach((n, i) => slider(r, { label: n, min: -4, max: 6, step: 0.1, value: z[i], fmt: (v) => fix(v, 1) }, (v) => ((z[i] = v), draw())));
    draw();
  },

  // ---------------------------------------------------------------- one formula, read twice
  'two-readings': (el) => {
    const { S, W, g } = stage(el, 350, 280, 'Two graphs of the same formula z = w x + b, first against x, then against w');
    const v = { x: 2.35, w: 0.8, b: 0 }, gw = S ? 142 : 290, h = S ? 190 : 240, y0 = S ? 46 : 52;
    const one = (x0, xs, at, slope, c, l, t, other) => {
      const X = (q) => x0 + ((q - xs[0]) / (xs[1] - xs[0])) * gw, Y = (q) => y0 + h / 2 - (q / 11) * (h / 2), z = v.w * v.x + v.b;
      g.rect(x0, y0, gw, h, { fill: l === 'x' ? '#e8effe' : '#e0f3f0', r: 10 });
      words(g, x0 + gw / 2, y0 - 26, t, { at: 'middle', size: S ? 14 : 17, bold: true, color: c });
      words(g, x0 + gw / 2, y0 - 8, other, { at: 'middle', size: 13, color: C.muted });
      const q = window_(g, x0, y0, gw, h);
      q.line(x0, Y(0), x0 + gw, Y(0), { color: C.faint, w: 1.2 }), q.line(X(0), y0, X(0), y0 + h, { color: C.faint, w: 1.2 });
      const f = (u) => z + slope * (u - at), run = (xs[1] - xs[0]) * 0.2, to = at + run > xs[1] ? at - run : at + run;
      q.line(X(xs[0]), Y(f(xs[0])), X(xs[1]), Y(f(xs[1])), { color: c, w: 4 });
      if (Math.abs(slope * run) > 0.4) q.path(`M${X(at)} ${Y(z)}H${X(to)}V${Y(f(to))}`, { color: C.ink2, w: 1.8, dash: '4 4' });
      words(g, x0 + gw - 8, y0 + h - 8, `*${l}* →`, { at: 'end', size: 15, color: C.muted });
      words(g, x0 + gw / 2, y0 + h + 26, `slope = *${l === 'x' ? 'w' : 'x'}* = ${plain(slope, 2)}`, { at: 'middle', size: S ? 16 : 20, bold: true, color: c });
      return [X(at), Y(z), z];
    };
    const draw = () => {
      g.clear();
      const x2 = W - gw - 9, [ax, ay, z] = one(9, [-5, 5], v.x, v.w, C.blue, 'x', 'The place moves', '*w* stands still'), [bx, by] = one(x2, [-2, 2], v.w, v.x, C.teal, 'w', 'The weight moves', '*x* stands still');
      if (Math.abs(z) <= 10) {
        g.line(ax, ay, bx, by, { color: C.ink, w: 1.5, dash: '3 6' });
        g.circle(ax, ay, 8), g.circle(bx, by, 8);
        halo(words(g, W / 2, ay - 9, `*z* = ${fix(z)}`, { at: 'middle', size: S ? 13 : 15, bold: true }));
      }
      say(Math.abs(v.x) < 0.05 ? '<b>Nothing came in,</b> so the right line is flat. This knob did nothing.' : Math.abs(z) > 10 ? 'The score left the picture. The slopes are still the same two numbers.' : `On the right the line is ${Math.abs(v.x) > 3 ? '<b>steep</b>, because a large number came in. This knob has a lot of say.' : Math.abs(v.x) < 1 ? '<b>nearly flat</b>, because only a small number came in. This knob has little say.' : 'as steep as the number that came in. Make <i>x</i> larger, and the knob gets more say.'}`);
    };
    const r = row(el), say = note(el);
    slider(r, { label: 'the place <i>x</i>', min: -5, max: 5, step: 0.05, value: v.x, fmt: (q) => fix(q) }, (q) => ((v.x = q), draw()));
    slider(r, { label: 'the weight <i>w</i>', min: -2, max: 2, step: 0.05, value: v.w, fmt: (q) => fix(q) }, (q) => ((v.w = q), draw()));
    slider(r, { label: 'the bias <i>b</i>', min: -3, max: 3, step: 0.1, value: v.b, fmt: (q) => fix(q, 1) }, (q) => ((v.b = q), draw()));
    draw();
  },

  // ---------------------------------------------------------------- twelve knobs, there and back
  'small-net': (el) => {
    const { S, W, g } = stage(el, 376, 640, 'A small network: two numbers in, two neurons in the middle, two scores, two bets, one loss');
    const w = S ? 58 : 62, h = 68, at = S
      ? { x: [[80, 38], [260, 38]], z: [[51, 210], [231, 210]], a: [[109, 210], [289, 210]], s: [[80, 400], [260, 400]], p: [[80, 500], [260, 500]], L: [170, 598] }
      : { x: [[36, 76], [36, 266]], z: [[206, 76], [206, 266]], a: [[268, 76], [268, 266]], s: [[446, 76], [446, 266]], p: [[554, 76], [554, 266]], L: [642, 171] };
    const T = [
      [], ['z0', 'A00', 'A10'], ['z1', 'A01', 'A11'], ['a0'], ['a1'], ['s0', 'B00', 'B10'], ['s1', 'B01', 'B11'], ['p0', 'p1'], ['L'],
      ['s0', 's1'], ['B00', 'B10', 's0'], ['B01', 'B11', 's1'], ['a0', 'B00', 'B01'], ['a1', 'B10', 'B11'], ['z0', 'a0'], ['z1', 'a1'], ['A00', 'A10', 'z0'], ['A01', 'A11', 'z1'], [],
    ];
    let i = 0;
    const text = (n) => {
      const k = DRINKS, m = drinks(k), f = (v) => fix(v, 3), q = (v) => plain(v), t = drinks(k.map((v, j) => v - 0.1 * m.slopes[j]));
      const add = (o, a) => `${q(k[o])} × ${plain(a[0])} + ${k[o + 1] < 0 ? `(${q(k[o + 1])})` : q(k[o + 1])} × ${plain(a[1])}`, bias = (v) => (v ? ` ${v < 0 ? '−' : '+'} ${q(Math.abs(v))}` : '');
      return [
        'Two numbers go in: 1 cup, 2 hours awake. The small numbers are the weights. Each stands near the start of its own line. Press Next.',
        `Middle 1 adds up: ${add(0, m.x)}${bias(k[2])} = <b>${plain(m.z[0])}</b>`, `Middle 2 adds up: ${add(3, m.x)}${bias(k[5])} = <b>${plain(m.z[1])}</b>`,
        `Middle 1 bends it: σ(${plain(m.z[0])}) = <b>${f(m.a[0])}</b>`, `Middle 2 bends it: σ(${plain(m.z[1])}) = <b>${f(m.a[1])}</b>`,
        `The score of tea: ${add(6, m.a)} = <b>${f(m.s[0])}</b>`, `The score of coffee: ${add(9, m.a)} = <b>${f(m.s[1])}</b>`,
        `Softmax turns the scores into bets: tea <b>${f(m.p[0])}</b>, coffee <b>${f(m.p[1])}</b>`, `You wanted coffee. The loss: −ln ${fix(m.p[1], 4)} = <b>${f(m.L)}</b>. Now turn round.`,
        `Guess minus truth. Tea: ${f(m.p[0])} − 0 = <b>${signed(m.end[0], 3)}</b>. Coffee: ${f(m.p[1])} − 1 = <b>${signed(m.end[1], 3)}</b>`,
        `Slopes into tea: what came in × blame. ${f(m.a[0])} × ${f(m.end[0])} = <b>${f(m.slopes[6])}</b> and ${f(m.a[1])} × ${f(m.end[0])} = <b>${f(m.slopes[7])}</b>. Its bias: ${f(m.end[0])}`,
        `Slopes into coffee: <b>${f(m.slopes[9])}</b> and <b>${f(m.slopes[10])}</b>. Its bias: ${f(m.end[1])}. Six knobs done.`,
        `Middle 1 spoke to both, so add both roads: ${q(k[6])} × ${fix(m.end[0], 4)} + ${br(k[9], 0)} × ${br(m.end[1], 4)} = <b>${f(m.back[0])}</b>`, `Middle 2, the same way: ${q(k[7])} × ${fix(m.end[0], 4)} + ${q(k[10])} × ${br(m.end[1], 4)} = <b>${f(m.back[1])}</b>`,
        `Back through the bend of middle 1, slope ${plain(m.bends[0])}: ${f(m.back[0])} × ${plain(m.bends[0])} = <b>${f(m.mid[0])}</b>`, `Back through the bend of middle 2, slope ${plain(m.bends[1])}: ${f(m.back[1])} × ${plain(m.bends[1])} = <b>${f(m.mid[1])}</b>`,
        `Slopes into middle 1: 1 × ${f(m.mid[0])} = <b>${f(m.slopes[0])}</b> and 2 × ${f(m.mid[0])} = <b>${f(m.slopes[1])}</b>. Its bias: ${f(m.slopes[2])}`, `Slopes into middle 2: <b>${f(m.slopes[3])}</b> and <b>${f(m.slopes[4])}</b>. Its bias: ${f(m.slopes[5])}. All twelve are found.`,
        `All twelve knobs turned by a tenth of their slope. The loss was ${f(m.L)}. Now it is <b>${f(t.L)}</b>.`,
      ][n];
    };
    const draw = () => {
      const old = drinks(DRINKS), end = i === 18, k = end ? DRINKS.map((v, j) => v - 0.1 * old.slopes[j]) : DRINKS, m = drinks(k), red = i > 8 && !end, hot = new Set(T[i]), c = red ? C.red : C.teal, back = (n) => red && i >= n;
      g.clear();
      const edge = (from, to, id, weight, slope) => {
        const [x1, y1] = S ? [from[0], from[1] + h / 2] : [from[0] + w / 2, from[1]], [x2, y2] = S ? [to[0], to[1] - h / 2] : [to[0] - w / 2, to[1]], on = hot.has(id), cross = S && id[1] !== id[2], P = (t) => [mix(x1, x2, t), mix(y1, y2, t) + 5];
        g.line(x1, y1, x2, y2, { color: on ? c : C.line, w: on ? 4 : 2 });
        return () => {
          const [ax, ay] = P(cross ? 0.35 : S ? 0.17 : 0.25), [bx, by] = P(cross ? 0.65 : S ? 0.83 : 0.66);
          halo(g.text(ax, ay, end ? fix(weight) : plain(weight), { at: 'middle', size: 14, bold: on && !red, color: on && !red ? C.teal : C.ink2 }));
          if (slope != null) halo(g.text(bx, by, fix(slope, 3), { at: 'middle', size: 13.5, bold: true, color: C.red }));
        };
      };
      const labels = [];
      for (const a of [0, 1]) for (const b of [0, 1]) labels.push(edge(at.x[a], at.z[b], `A${a}${b}`, k[3 * b + a], back(16 + b) ? m.slopes[3 * b + a] : null), edge(at.a[a], at.s[b], `B${a}${b}`, k[6 + 3 * b + a], back(10 + b) ? m.slopes[6 + 3 * b + a] : null));
      at.s.forEach((q, j) => (S ? g.line(q[0], q[1] + h / 2, at.p[j][0], at.p[j][1] - h / 2, { color: C.line }) : g.line(q[0] + 40, q[1], at.p[j][0] - w / 2, at.p[j][1], { color: C.line })));
      at.p.forEach((q) => (S ? g.line(q[0], q[1] + h / 2, at.L[0], at.L[1] - h / 2, { color: C.line }) : g.line(q[0] + w / 2 - 2, q[1] + (q[1] < 171 ? h / 2 : -h / 2), at.L[0], at.L[1] + (q[1] < 171 ? -h / 2 : h / 2), { color: C.line })));
      labels.forEach((f) => f());
      const cell = ([x, y], id, name, val, blame, cw = w) => {
        g.rect(x - cw / 2, y - h / 2, cw, h, { fill: '#fff', color: hot.has(id) ? c : C.faint, w: hot.has(id) ? 3.5 : 1.5, r: 9 });
        words(g, x, y - 17, name, { at: 'middle', size: 13, color: C.muted });
        if (val != null) g.text(x, y + 5, val, { at: 'middle', size: 16, bold: true });
        if (blame != null) g.text(x, y + 26, signed(blame, 3), { at: 'middle', size: 13.5, bold: true, color: C.red });
      };
      ['cups', 'hours'].forEach((n, j) => cell(at.x[j], '', n, m.x[j]));
      for (const j of [0, 1]) {
        const show = (n) => end || i >= n;
        cell(at.z[j], `z${j}`, `*z*_${j + 1}`, show(1 + j) ? plain(m.z[j]) : null, back(14 + j) ? m.mid[j] : null), cell(at.a[j], `a${j}`, `*a*_${j + 1}`, show(3 + j) ? fix(m.a[j], 3) : null, back(12 + j) ? m.back[j] : null);
        cell(at.s[j], `s${j}`, ['tea', 'coffee'][j], show(5 + j) ? fix(m.s[j], 3) : null, back(9) ? m.end[j] : null, S ? 72 : 80), cell(at.p[j], `p${j}`, `*p*_${j + 1}`, show(7) ? fix(m.p[j], 3) : null, null);
        const [x, y] = at.z[j];
        g.text(x - w / 2, y + h / 2 + 17, `bias ${end ? fix(k[3 * j + 2]) : plain(k[3 * j + 2])}`, { size: 12.5, color: C.ink2 });
        if (back(16 + j)) g.text(x - w / 2, y + h / 2 + 33, fix(m.slopes[3 * j + 2], 3), { size: 13, bold: true, color: C.red });
        if (!S) g.text(x + w / 2, y - h / 2 - 12, `middle ${j + 1}`, { at: 'middle', size: 14, bold: true });
      }
      cell(at.L, 'L', 'loss', end || i >= 8 ? fix(m.L, 3) : null, null);
      if (!S) ['goes in', '', 'scores', 'bets'].forEach((t, j) => t && g.text([36, 0, 446, 554][j], 30, t, { at: 'middle', size: 14, bold: true }));
      if (!S) g.text(340, 360, i === 0 ? '' : end ? 'one trip in, one walk back, one turn' : red ? '← the walk back' : 'the trip in →', { at: 'middle', size: 16, bold: true, color: c });
      say(text(i)), (next.disabled = end), (prev.disabled = !i), (next.textContent = end ? 'Done' : i === 17 ? 'Turn all twelve' : 'Next');
      count.textContent = `${i} of 18`;
    };
    const r = row(el), say = note(el), next = button(r, 'Next', () => (i++, draw())), prev = button(r, 'Back', () => (i--, draw()));
    button(r, 'Start again', () => ((i = 0), draw()));
    const count = html('span');
    count.style.cssText = 'font-size:15px;color:var(--muted)';
    r.append(count);
    draw();
  },

  // ---------------------------------------------------------------- blame, layer by layer
  'walk-back': (el) => {
    const { S, W, g } = stage(el, 400, 390, 'A network of four layers. Blame is handed back from the right to the left.'), N = [2, 3, 3, 2], r0 = S ? 16 : 22;
    // Weights made up once with the same dice, one table for each gap between two layers: K[l][to][from].
    const roll = dice(11), K = [0, 1, 2].map((l) => Array.from({ length: N[l + 1] }, () => Array.from({ length: N[l] }, () => Math.round((roll() * 3.4 - 1.7) * 10) / 10 || 0.4)));
    const act = [[1, 0.5]], D = [];
    K.forEach((t, l) => { const z = t.map((r) => sum(r.map((v, i) => v * act[l][i]))); act.push(l === 2 ? softmax(z) : z.map(bend)); });
    D[3] = act[3].map((p, i) => p - (i === 1));
    for (const l of [2, 1]) D[l] = act[l].map((a, k) => sum(D[l + 1].map((d, j) => d * K[l][j][k])) * a * (1 - a));
    const X = (l) => (S ? 26 + l * 96 : 60 + l * 187), Y = (l, i) => (S ? 190 : 200) + (i - (N[l] - 1) / 2) * (S ? 108 : 112);
    let done = 3, sel = null, stop = () => {};
    const draw = (move = null) => repaint(g, () => {
      ['goes in', 'layer 1', 'layer 2', 'the end'].forEach((t, l) => g.text(clamp(X(l), 24, W - 24), 16, t, { at: 'middle', size: 13, color: C.muted }));
      const top = [];
      K.forEach((t, l) => t.forEach((r, j) => r.forEach((v, i) => {
        const on = sel && sel[0] === l && sel[1] === i, o = { color: on ? C.red : C.faint, w: 0.7 + Math.abs(v) * (on ? 2.4 : 1.5), dash: on && v < 0 ? '5 6' : null, opacity: on ? 1 : sel ? 0.3 : 0.7 };
        g.line(X(l), Y(l, i), X(l + 1), Y(l + 1, j), o);
        if (on) top.push(() => halo(g.text(mix(X(l), X(l + 1), 0.58), mix(Y(l, i), Y(l + 1, j), 0.58) + 5, fix(v, 1), { at: 'middle', size: 14, bold: true })));
        if (move && move.l === l) top.push(() => g.circle(mix(X(l + 1), X(l), move.k), mix(Y(l + 1, j), Y(l, i), move.k), 4, { fill: C.red }));
      })));
      top.forEach((f) => f());
      N.forEach((n, l) => { for (let i = 0; i < n; i++) {
        const known = l >= done && l > 0, d = known ? D[l][i] : 0, me = sel && sel[0] === l && sel[1] === i, x = X(l), y = Y(l, i);
        const q = tap(g, `${l}-${i}`, `neuron ${i + 1} of ${['the input', 'layer 1', 'layer 2', 'the last layer'][l]}`, () => open(l, i));
        q.circle(x, y, r0 + 8, { fill: 'transparent' });
        q.circle(x, y, r0, { fill: me ? C.red : known ? '#fff' : C.wash, color: known ? C.red : C.faint, w: known ? 1.5 + Math.min(9, Math.abs(d) * (l === 3 ? 9 : 26)) : 1.5 });
        if (known) halo(q.text(clamp(x, 24, W - 24), y + r0 + 20, signed(d, 3), { at: 'middle', size: 13, bold: true, color: C.red }));
        else if (!l) q.text(x, y + 5, plain(act[0][i]), { at: 'middle', size: S ? 12 : 14 });
      } });
    });
    const open = (l, i) => {
      sel = null;
      if (l === 0) say('These are the numbers that came in. They are not neurons, so nobody blames them.');
      else if (l < done) say('Not yet. Ask the layer to the right of it first.');
      else if (l === 3) (sel = [3, i]), say(`The end. Guess minus truth: ${fix(act[3][i], 3)} − ${i === 1 ? 1 : 0} = <b>${signed(D[3][i], 3)}</b>`);
      else {
        sel = [l, i];
        const a = act[l][i], b = a * (1 - a), s = D[l + 1].map((d, j) => `${br(K[l][j][i], 1)} × ${br(d, 3)}`).join(' + ');
        say(`It spoke to ${N[l + 1]}. Each blame, times the weight on the line: ${s} = ${fix(D[l][i] / b, 3)}. Times its own bend ${fix(b, 3)} makes <b>${signed(D[l][i], 3)}</b>.`);
      }
      draw();
    };
    const r = row(el), go = button(r, 'Walk back one layer', () => {
      stop(), (sel = null), (go.disabled = true);
      say('Every neuron on the right sends its blame along all its lines.');
      stop = play(1100, (k) => draw({ l: done - 1, k }), () => ((done -= 1), (go.disabled = done === 1), open(done, 0)));
    });
    const reset = () => (stop(), (done = 3), (sel = null), (go.disabled = false), draw(), say('The thicker a line, the larger its weight. So far only the end knows its blame: guess minus truth.'));
    button(r, 'Start again', reset);
    const say = note(el);
    // It opens with one step back done, so that the idea is there before anything is pressed.
    (done = 2), open(2, 0);
    return () => stop();
  },

  // ---------------------------------------------------------------- which edges must fit
  'shapes-back': (el) => {
    const { S, W, g } = stage(el, 330, 270, 'Tables of small squares that show which shapes fit together'), u = S ? 19 : 34, cy = S ? 128 : 146;
    let mode = 0, nin = 4, nout = 3, sel = null, stop = () => {};
    const SAY = {
      W: ['The weights. One row for each neuron that listens, one column for each number it hears.'], a: ['What came in: one number from each neuron of the layer before.'], b: ['The biases. One for each neuron that listens.'], z: ['What each listener added up. One number for each row of W.'],
      T: ['The same weights, tipped over. A row is now everything <b>one speaker</b> said. The teal row was the first column of W.'], d: ['The blame of the listeners, one number for each.'], q: ['Each speaker\'s own bend. Place by place: first with first, second with second.'], s: ['The blame of the speakers. One number for each number that came in.'],
      G: ['One slope for each knob, so it has the shape of W. It has to, or we could not subtract it.'], t: ['What came in, laid on its side.'],
    };
    const F = () => [
      { t: ['z', [nout, 1], '*z*'], ops: ['=', '', '+'], list: [['W', [nout, nin], '*W*'], ['a', [nin, 1], '*a*'], ['b', [nout, 1], '*b*']], say: 'Forward. One teal row of W meets the whole list <i>a</i>, and out comes one score.' },
      { t: ['s', [nin, 1], 'blame'], ops: ['=', '', '⊙'], list: [['T', [nin, nout], '*W* tipped'], ['d', [nout, 1], '*δ*'], ['q', [nin, 1], 'bend']], say: 'Back. W is tipped over, so its first <b>column</b> is now a <b>row</b>: everyone that the first speaker talked to.' },
      { t: ['G', [nout, nin], 'slopes of *W*'], ops: ['=', ''], list: [['d', [nout, 1], '*δ*'], ['t', [1, nin], '*a* on its side']], say: 'The slopes. Every blame times every number that came in. The table has the same shape as W.' },
    ][mode];
    const grid = (key, x, [r, c], hi) => {
      const q = tap(g, key, SAY[key][0].replace(/<.+?>/g, ''), () => ((sel = key), draw())), y = cy - (r * u) / 2;
      if (sel === key) q.rect(x - 5, y - 5, c * u + 10, r * u + 10, { fill: C.tealSoft, r: 7, opacity: 0.6 });
      for (let i = 0; i < r; i++) for (let j = 0; j < c; j++) q.rect(x + j * u + 1.5, y + i * u + 1.5, u - 3, u - 3, { r: S ? 3 : 5, fill: hi(i, j) ? C.teal : '#d9dce1' });
    };
    const draw = () => repaint(g, () => {
      const f = F(), all = [f.t, ...f.list], gap = S ? 24 : 50, wide = sum(all.map((q) => q[1][1] * u)) + gap * f.ops.length, HI = { W: (i) => !i, T: (i) => !i, a: () => true, d: (i) => mode === 1 || !i, z: (i) => !i, s: (i) => !i, q: (i) => !i, b: (i) => !i, G: (i) => !i, t: () => true };
      let x = (W - wide) / 2;
      const mid = [], base = cy + 3 * u + (S ? 22 : 30);
      all.forEach(([key, sh, name], i) => {
        const cw = sh[1] * u, cx = x + cw / 2, narrow = sh[1] < 3 && name.length > 5;
        grid(key, x, sh, HI[key]);
        words(g, cx, cy - (sh[0] * u) / 2 - 12, narrow && S ? name.replace(' tipped', '') : name, { at: 'middle', size: S ? 14 : 17, bold: true });
        const inner = i === 1 ? 1 : i === 2 ? 0 : -1, off = S ? 11 : 15;
        [0, 1].forEach((k) => g.text(cx + (k ? off : -off), base, sh[k], { at: 'middle', size: S ? 14 : 17, bold: true, color: k === inner ? C.amber : C.ink2 }));
        g.text(cx, base, '×', { at: 'middle', size: 13, color: C.muted });
        if (inner >= 0) mid.push(cx + (inner ? off : -off));
        if (f.ops[i] != null) g.text(x + cw + gap / 2, cy + 7, f.ops[i], { at: 'middle', size: S ? 18 : 24 });
        x += cw + gap;
      });
      g.path(`M${mid[0]} ${base + 8}V${base + 18}H${mid[1]}V${base + 8}`, { color: C.amber, w: 2 });
      g.text((mid[0] + mid[1]) / 2, base + 36, 'must match', { at: 'middle', size: 14, bold: true, color: C.amber });
      say(sel ? SAY[sel][0] : f.say);
    });
    // Every square of W walks from (row, column) to (column, row).
    const tip = () => { stop(); stop = play(1500, (k) => {
      g.clear();
      words(g, W / 2, 26, k < 0.5 ? '*W*' : '*W* tipped over', { at: 'middle', size: 18, bold: true });
      for (let i = 0; i < nout; i++) for (let j = 0; j < nin; j++) g.rect(W / 2 + mix(j - nin / 2, i - nout / 2, k) * u + 1.5, cy + mix(i - nout / 2, j - nin / 2, k) * u + 1.5, u - 3, u - 3, { r: 5, fill: j ? '#d9dce1' : C.teal });
      say('W tips over its corner. Its first column becomes the first row.');
    }, draw); };
    const r = row(el), r2 = row(el), say = note(el);
    pick(r, ['The way in', 'The way back', 'The slopes'], (k) => (stop(), (mode = k), (sel = null), k === 1 ? tip() : draw()));
    slider(r2, { label: 'numbers in', min: 1, max: 6, step: 1, value: 4 }, (v) => (stop(), (nin = v), draw()));
    slider(r2, { label: 'numbers out', min: 1, max: 6, step: 1, value: 3 }, (v) => (stop(), (nout = v), draw()));
    draw();
    return () => stop();
  },

  // ---------------------------------------------------------------- two people, one row each
  'batch-rows': (el) => {
    const { S, W, g } = stage(el, 250, 250, 'Tables with one row for each person at the drinks machine'), WHO = ['you', 'your friend'], DRINK = ['tea', 'coffee'];
    // A: what the middle said, D: the blame, W: the last layer, tea's row first. One row per person in A and D.
    const X = [[1, 2], [2, 1]], A = X.map((x) => [0, 1].map((i) => bend(DRINKS[3 * i] * x[0] + DRINKS[3 * i + 1] * x[1] + DRINKS[3 * i + 2])));
    const w = [[DRINKS[6], DRINKS[7]], [DRINKS[9], DRINKS[10]]], tipped = [0, 1].map((i) => w.map((r) => r[i])), times = (P, Q) => P.map((r) => Q[0].map((_, j) => sum(r.map((v, i) => v * Q[i][j]))));
    const Z = times(A, tipped), D = Z.map((z, n) => softmax(z).map((p, j) => p - (j === 1 - n))), back = times(D, w), MID = S ? ['mid 1', 'mid 2'] : ['middle 1', 'middle 2'];
    let mode = 0, who = 0, knob = 0;
    const cw = S ? 46 : 78, ch = S ? 44 : 50, y = 92, x0 = S ? 52 : 126;
    // One table. lit(i, j) says which places glow, heads stand over the columns.
    const table = (x, M, lit, name, heads, d) => {
      words(g, x + cw, 24, name, { at: 'middle', size: S ? 14 : 17, bold: true });
      heads.forEach((h, j) => g.text(x + (j + 0.5) * cw, y - 14, h, { at: 'middle', size: 12.5, color: C.ink2 }));
      M.forEach((r, i) => r.forEach((v, j) => { const on = lit(i, j); g.rect(x + j * cw + 2, y + i * ch + 2, cw - 4, ch - 4, { fill: on ? C.teal : C.wash }), g.text(x + (j + 0.5) * cw, y + (i + 0.5) * ch + 6, d ? fix(v, d) : plain(v), { at: 'middle', size: S ? 14 : 18, bold: true, color: on ? '#fff' : C.ink }); }));
      return x + 2 * cw;
    };
    const op = (x, gap, t) => g.text(x + gap / 2, y + ch + 7, t, { at: 'middle', size: 20 });
    const draw = () => {
      g.clear();
      const people = (hot) => WHO.forEach((n, i) => (S && i ? (g.text(0, y + 1.5 * ch, 'your', { size: 13, bold: hot(i) }), g.text(0, y + 1.5 * ch + 15, 'friend', { size: 13, bold: hot(i) })) : g.text(0, y + (i + 0.5) * ch + 6, n, { size: S ? 13 : 16, bold: hot(i), color: hot(i) ? C.teal : C.ink2 })));
      if (mode < 2) {
        const gap = S ? 5 : 43, row = (i) => i === who, dig = S ? 2 : 3;
        people(row);
        const a = mode ? table(x0, D, row, S ? 'blame, *Δ*' : 'the blame, *Δ*', DRINK, dig) : table(x0, A, row, S ? 'said, *A*' : 'what the middle said, *A*', MID, dig);
        S || op(a, gap, '×');
        const c = mode ? table(a + gap, w, () => false, '*W*', MID, 0) : table(a + gap, tipped, () => false, S ? '*W* tipped' : '*W* tipped over', DRINK, 0);
        S || op(c, gap, '=');
        mode ? table(c + gap, back, row, S ? 'goes back' : 'what goes back', MID, 2) : table(c + gap, Z, row, S ? 'scores, *Z*' : 'the scores, *Z*', DRINK, dig);
        const L = (mode ? D : A)[who], R = mode ? w : tipped, one = (j) => `${br(L[0], 3)} × ${br(R[0][j], 0)} + ${br(L[1], 3)} × ${br(R[1][j], 0)} = <b>${fix((mode ? back : Z)[who][j], mode ? 2 : 3)}</b>`;
        say(`<b>${cap(WHO[who])}.</b> ${mode ? 'Back to middle 1' : 'Tea'}: ${one(0)}. ${mode ? 'Back to middle 2' : 'Coffee'}: ${one(1)}. The other person's row plays no part.`);
      } else {
        const j = knob >> 1, i = knob & 1, gap = S ? 34 : 110, part = [0, 1].map((n) => D[n][j] * A[n][i]);
        people(() => false);
        const cx = S ? 58 : x0 + 40, a = table(cx, D, (_, c) => c === j, S ? 'blame, *Δ*' : 'the blame, *Δ*', DRINK, S ? 2 : 3);
        g.text(a + gap / 2, y + ch + 5, 'and', { at: 'middle', size: 15, color: C.ink2 }), table(a + gap, A, (_, c) => c === i, S ? 'said, *A*' : 'what the middle said, *A*', MID, S ? 2 : 3);
        g.text(W / 2, y + 2 * ch + 38, S ? 'down two columns, person by person' : 'Go down the two teal columns together, one person at a time', { at: 'middle', size: 14, color: C.ink2 });
        say(`<b>From middle ${i + 1} to ${DRINK[j]}.</b> You: ${fix(D[0][j], 3)} × ${fix(A[0][i], 3)} = ${fix(part[0], 3)}. Your friend: ${fix(D[1][j], 3)} × ${fix(A[1][i], 3)} = ${fix(part[1], 3)}. Added, and shared by two: <b>${fix(sum(part) / 2, 3)}</b>.`);
      }
      r1.style.display = mode < 2 ? '' : 'none', r2.style.display = mode < 2 ? 'none' : '';
    };
    const r = row(el), r1 = row(el), r2 = row(el), say = note(el);
    pick(r, ['The trip in', 'The way back', 'One slope'], (q) => ((mode = q), draw()));
    pick(r1, ['You', 'Your friend'], (q) => ((who = q), draw()));
    pick(r2, ['middle 1 to tea', 'middle 2 to tea', 'middle 1 to coffee', 'middle 2 to coffee'], (q) => ((knob = q), draw()));
    draw();
  },

  // ---------------------------------------------------------------- what must be kept
  'memory-tape': (el) => {
    const { S, W, g } = stage(el, 400, 390, 'Nine layers, a shelf above them, and a graph of how full the shelf is'), n = 9, COL = [C.blue, C.red, C.teal], NAME = ['answer', 'learn', 'bookmarks'];
    const upto = (k, from = 0) => Array.from({ length: Math.max(0, k - from + 1) }, (_, i) => from + i);
    // Every moment of each way of doing it: where we are, what lies on the shelf, how many layers were run so far.
    const make = [
      () => [...upto(8).map((i) => ({ i, d: 1, keep: i ? [i - 1, i] : [i], run: i + 1, t: 'Each layer needs only the notes of the one before it. The older ones go away.' })), { keep: [8], run: 9, t: '<b>Answered.</b> There were never more than 2 blocks on the shelf.' }],
      () => [...upto(8).map((i) => ({ i, d: 1, keep: upto(i), run: i + 1, t: 'On the way in, everything stays. The walk back will ask for it.' })), ...upto(8).reverse().map((i) => ({ i, d: -1, keep: upto(i), run: 9, t: 'On the way back, each layer uses its notes. Only then can they go.' })), { keep: [], run: 9, t: '<b>Learned.</b> At the turning point all 9 blocks were on the shelf.' }],
      () => {
        const f = upto(8).map((i) => ({ i, d: 1, mark: [0, 3, 6].filter((m) => m <= i), keep: i % 3 ? [i] : [], run: i + 1, t: 'Keep a bookmark at every third layer. Forget the rest.' }));
        let run = 9;
        for (const m of [6, 3, 0]) {
          const mark = [0, 3, 6].filter((q) => q <= m);
          for (let i = m; i < m + 3; i++) f.push({ i, d: 1, mark, keep: upto(i, m), run: ++run, t: 'Forgotten. So start at the bookmark and run these three again.' });
          for (let i = m + 2; i >= m; i--) f.push({ i, d: -1, mark, keep: upto(i, m), run, t: 'Now their notes are here, and the walk back can use them.' });
        }
        return [...f, { keep: [], mark: [], run, t: '<b>Learned, with 6 blocks and not 9.</b> The price: every layer ran forward twice.' }];
      },
    ].map((f) => f()), size = (f) => f.keep.length + (f.mark?.length || 0), most = make.map((m) => Math.max(...m.map(size)));
    // It opens at the fullest moment of learning, with the other two runs in grey.
    let mode = 1, at = 8, timer;
    const seen = [true, true, true], sx = S ? 6 : 14, sw = (W - 2 * sx) / n, bw = sw - (S ? 6 : 12);
    const draw = () => {
      const m = make[mode], f = m[at], c = COL[mode];
      g.clear();
      g.text(sx, 18, 'The shelf', { size: 15, bold: true });
      g.text(W - sx, 18, `${size(f)} kept now`, { at: 'end', size: 17, bold: true, color: c });
      g.rect(sx - 2, 90, W - 2 * sx + 4, 6, { fill: C.ink2, r: 2 });
      for (let i = 0; i < n; i++) {
        const x = sx + i * sw + (sw - bw) / 2, on = f.i === i;
        if (f.mark?.includes(i)) g.path(`M${x} 32H${x + bw}V58l${-bw / 2} -8l${-bw / 2} 8Z`, { fill: C.amber });
        if (f.keep.includes(i)) g.rect(x, 62, bw, 27, { fill: on && f.d < 0 ? C.ink : c, r: 4 });
        g.rect(x, 116, bw, 42, { fill: on ? C.ink : '#fff', color: on ? C.ink : C.faint, w: 1.5, r: 7 });
        g.text(x + bw / 2, 143, i + 1, { at: 'middle', size: 16, bold: on, color: on ? '#fff' : C.ink2 });
        if (on) g.arrow(x + bw / 2 - f.d * 15, 173, x + bw / 2 + f.d * 17, 173, { w: 3 });
      }
      g.text(sx, 196, 'nine layers', { size: 13, color: C.muted });
      const x0 = sx + 22, y0 = 238, h = 118, w = W - x0 - (S ? 98 : 96), X = (t) => x0 + (t / 27) * w, Y = (v) => y0 + h - (v / 9) * h;
      g.text(sx, 224, 'blocks on the shelf', { size: 13, color: C.ink2 });
      [0, 3, 6, 9].forEach((v) => (g.line(x0, Y(v), x0 + w, Y(v), { color: C.line, w: 1 }), g.text(x0 - 7, Y(v) + 4, v, { at: 'end', size: 12, color: C.muted })));
      g.text(x0 + w, y0 + h + 22, 'time', { at: 'end', size: 13, color: C.ink2 });
      make.forEach((q, k) => {
        if (!seen[k] && k !== mode) return;
        const last = k === mode ? at : q.length - 1, d = q.slice(0, last + 1).map((e, t) => `${t ? 'L' : 'M'}${X(t).toFixed(1)} ${Y(size(e)).toFixed(1)}`).join('');
        g.path(d, { color: k === mode ? COL[k] : C.faint, w: k === mode ? 4 : 2.5 });
        g.text(x0 + w + 8, [Y(2), Y(9), Y(6)][k] + 5, `${NAME[k]}: ${most[k]}`, { size: 13, bold: k === mode, color: k === mode ? COL[k] : C.muted });
      });
      g.circle(X(at), Y(size(f)), 6, { fill: c });
      say(`${f.t} <span style="color:${C.muted}">Layers run forward so far: ${f.run}.</span>`);
    };
    const run = (k) => { clearInterval(timer), (seen[mode] = true), (mode = k), (at = 0), draw(); timer = setInterval(() => (at < make[mode].length - 1 ? (at++, draw()) : clearInterval(timer), (seen[mode] = seen[mode] || at === make[mode].length - 1)), 380); };
    const r = row(el), say = note(el);
    pick(r, ['Answer', 'Learn', 'Learn, with bookmarks'], run, 1);
    draw(), say('<b>Learning, at the turning point.</b> All nine blocks are on the shelf, because the walk back needs every one. Answering never needs more than 2.');
    return () => clearInterval(timer);
  },

  // ---------------------------------------------------------------- any calculation is a map
  'graph-walk': (el) => {
    const { S, g } = stage(el, 370, 560, 'Five numbers joined by arrows: d is a times b, e is d plus a, L is d times e'), w = S ? 96 : 104, h = 80;
    const at = S ? { a: [54, 46], b: [284, 46], d: [230, 200], e: [54, 350], L: [170, 510] } : { a: [60, 70], b: [60, 300], d: [262, 230], e: [448, 70], L: [614, 230] };
    const v = { a: 2, b: 3 };
    let i = 0;
    const draw = () => {
      const { a, b } = v, d = a * b, e = d + a, L = d * e, B = i - 3, p = plain, q = (x) => (x < 0 ? `(${p(x)})` : p(x));
      const val = { a, b, d: i > 0 ? d : null, e: i > 1 ? e : null, L: i > 2 ? L : null };
      const blame = { L: B > 0 ? 1 : null, e: B > 1 ? d : null, d: B > 2 ? e + d : B > 1 ? e : null, a: B > 3 ? d + (e + d) * b : B > 2 ? d : null, b: B > 3 ? (e + d) * a : null }, wait = { d: B === 2, a: B === 3 };
      // Each arrow: from, to, its own slope, and the moment it is used on the way in and on the way back.
      const E = [['a', 'd', b, 1, 4], ['b', 'd', a, 1, 4], ['d', 'e', 1, 2, 3], ['a', 'e', 1, 2, 3], ['d', 'L', e, 3, 2], ['e', 'L', d, 3, 2]], marks = [];
      g.clear();
      for (const [f, t, s, fwd, bk] of E) {
        const [x1, y1] = at[f], [x2, y2] = at[t], dx = x2 - x1, dy = y2 - y1, cut = (gx, gy) => Math.min(1, Math.min(dx ? (w / 2 + gx) / Math.abs(dx) : 9, dy ? (h / 2 + gy) / Math.abs(dy) : 9)), k = cut(4, 4), on = B > 0 ? B === bk : i === fwd, c = on ? (B > 0 ? C.red : C.teal) : C.faint;
        g.arrow(x1 + dx * k, y1 + dy * k, x2 - dx * k, y2 - dy * k, { color: c, w: on ? 4 : 2, head: on ? 14 : 10 });
        if (B >= bk) marks.push(() => halo(g.text(x1 + dx * 0.5, y1 + dy * 0.5 + 5, `×${q(s)}`, { at: 'middle', size: on ? 16 : 14, bold: on, color: on ? C.red : C.muted })));
      }
      marks.forEach((f) => f());
      for (const [n, name] of Object.entries({ a: '*a*', b: '*b*', d: '*d* = *a* × *b*', e: '*e* = *d* + *a*', L: '*L* = *d* × *e*' })) {
        const [x, y] = at[n], now = B > 0 ? { 1: 'L', 2: 'de', 3: 'da', 4: 'ab' }[B]?.includes(n) : { 1: 'd', 2: 'e', 3: 'L' }[i] === n;
        g.rect(x - w / 2, y - h / 2, w, h, { fill: '#fff', color: now ? (B > 0 ? C.red : C.teal) : C.faint, w: now ? 3.5 : 1.5, r: 10 });
        words(g, x, y - 20, name, { at: 'middle', size: 14, color: C.muted });
        g.text(x, y + 5, val[n] == null ? '?' : p(val[n]), { at: 'middle', size: 20, bold: true, color: val[n] == null ? C.faint : C.ink });
        if (blame[n] != null) g.text(x, y + 28, `${p(blame[n])}${wait[n] ? ' so far' : ''}`, { at: 'middle', size: 15, bold: !wait[n], color: C.red, opacity: wait[n] ? 0.75 : 1 });
      }
      say([
        'Two numbers to start with. An arrow goes from each number to those made from it. Press Forward.',
        `<i>d</i> = ${p(a)} × ${q(b)} = <b>${p(d)}</b>`, `<i>e</i> = ${p(d)} + ${q(a)} = <b>${p(e)}</b>. Look: <i>a</i> is used a second time.`, `<i>L</i> = ${p(d)} × ${q(e)} = <b>${p(L)}</b>. That is the end. Now go back.`,
        'Start at the end. If <i>L</i> goes up by 1, <i>L</i> goes up by 1. So its slope is <b>1</b>.',
        `A times hands each one the <b>other</b> number. <i>e</i> gets 1 × ${q(d)} = <b>${p(d)}</b>. <i>d</i> gets 1 × ${q(e)} = <b>${p(e)}</b>, but it still waits for its second arrow.`,
        `A plus hands the blame on unchanged. <i>d</i> gets ${p(d)} more: ${p(e)} + ${q(d)} = <b>${p(e + d)}</b>. Now it is complete. <i>a</i> has ${p(d)} so far.`,
        `<i>d</i> passes on ${p(e + d)}. <i>a</i> gets ${q(e + d)} × ${q(b)} more: ${p(d)} + ${q((e + d) * b)} = <b>${p(blame.a ?? 0)}</b>. <i>b</i> gets ${q(e + d)} × ${q(a)} = <b>${p(blame.b ?? 0)}</b>.`,
      ][i]);
      (fw.disabled = i >= 3), (bk.disabled = i < 3 || i === 7);
    };
    const r = row(el), fw = button(r, 'Forward', () => (i++, draw())), bk = button(r, 'Back', () => (i++, draw()));
    button(r, 'Start again', () => ((i = 0), draw()));
    const say = note(el), r2 = row(el);
    for (const n of ['a', 'b']) slider(r2, { label: `<i>${n}</i>`, min: -3, max: 5, step: 1, value: v[n], fmt: (x) => plain(x) }, (x) => ((v[n] = x), draw()));
    draw();
  },

  // ---------------------------------------------------------------- the list of everything that was made
  'made-list': (el) => {
    const { S, W, g } = stage(el, 270, 440, 'Five cards in the order they were made, one for each number, each with its value, where it came from, and its blame');
    const CODE = ['a = Num(2)', 'b = Num(3)', 'd = a * b', 'e = d + a', 'L = d * e'], N = ['a', 'b', 'd', 'e', 'L'], V = [2, 3, 6, 8, 48], FROM = [[], [], [[0, V[1]], [1, V[0]]], [[2, 1], [0, 1]], [[2, V[3]], [3, V[2]]]];
    let i = 1;
    const draw = () => {
      const back = i - 5, turn = back > 0 ? 5 - back : -1, B = [0, 0, 0, 0, back > 0 ? 1 : 0], did = [], got = new Set();
      for (let n = 4; n >= Math.max(0, turn) && back > 0; n--) for (const [p, s] of FROM[n]) { const was = B[p]; B[p] += s * B[n]; if (n === turn) got.add(p), did.push(`<i>${N[p]}</i> gets ${s} × ${B[n]}${was ? ` more: ${was} + ${s * B[n]}` : ''} = <b>${B[p]}</b>`); }
      g.clear();
      const c = back > 0 ? C.red : C.teal, cw = S ? W : 124, gap = S ? 0 : 15;
      if (S) g.text(0, 16, back > 0 ? '↑ read from the end' : '↓ in the order made', { size: 14, bold: true, color: c });
      else if (back > 0) g.arrow(W - 4, 16, 250, 16, { color: c, w: 3 }), g.text(0, 21, 'now read it from the end', { size: 15, bold: true, color: c });
      else g.arrow(230, 16, W - 4, 16, { color: c, w: 3 }), g.text(0, 21, 'in the order they are made', { size: 15, bold: true, color: c });
      N.forEach((n, k) => {
        const x = S ? 0 : k * (cw + gap), y = S ? 30 + k * 82 : 42, on = back > 0 ? k === turn : k === i - 1, there = k < i, h = S ? 74 : 212;
        g.rect(x + 2, y, cw - 4, h, { fill: there ? '#fff' : C.wash, color: on ? c : there ? C.faint : C.line, w: on ? 4 : 1.5, r: 12 });
        if (!there) return;
        const from = FROM[k].map(([p, s]) => `*${N[p]}*, slope ${s}`), bx = S ? W - 16 : x + cw / 2, red = got.has(k) || (on && back > 0);
        words(g, S ? 34 : x + cw / 2, y + (S ? 32 : 30), `*${n}*`, { at: 'middle', size: 20 }), g.text(S ? 34 : x + cw / 2, y + (S ? 60 : 64), V[k], { at: 'middle', size: S ? 20 : 26, bold: true });
        g.text(S ? 80 : x + cw / 2, y + (S ? 24 : 96), 'came from', { at: S ? 'start' : 'middle', size: 13, color: C.muted });
        (from.length ? from : ['nowhere']).forEach((t, q) => words(g, S ? 80 : x + cw / 2, y + (S ? 44 : 118) + q * 19, t, { at: S ? 'start' : 'middle', size: 14 }));
        g.text(bx, y + (S ? 24 : 166), 'blame', { at: S ? 'end' : 'middle', size: 13, color: C.muted }), g.text(bx, y + (S ? 54 : 194), B[k], { at: S ? 'end' : 'middle', size: 22, bold: true, color: red ? C.red : B[k] ? C.ink : C.faint });
      });
      say(back > 0 ? `${turn === 4 ? 'Start at the end: the blame of <i>L</i> is 1. ' : `The turn of <i>${N[turn]}</i>, with blame ${B[turn]}. `}${did.length ? `${did.join('. ')}.` : 'It came from nowhere, so there is nobody to pass it to.'}${turn === 0 ? ' <b>Done: 48 and 28.</b>' : ''}` : `<code>${CODE[i - 1]}</code> puts <b>${N[i - 1]}</b> on the list.${i === 5 ? ' That was the last one. Now press Next to walk back.' : ''}`);
      (next.disabled = i === 10), (prev.disabled = i === 1);
    };
    const r = row(el), say = note(el), next = button(r, 'Next', () => (i++, draw())), prev = button(r, 'Back', () => (i--, draw()));
    button(r, 'Start again', () => ((i = 1), draw()));
    draw();
  },

  // ---------------------------------------------------------------- found, lost, found again
  'found-again': (el) => {
    const { S, W, g } = stage(el, 330, 470, 'A timeline from 1960 to 1986 with nine people and teams who found the same idea'), LANE = ['flight paths', 'rounding', 'networks', 'in Nature'], COL = [C.amber, C.blue, C.ink2, C.teal];
    const P = [
      [1960, 'Kelley', 0, 'What is the best path for a flight?', 'He sent small effects backwards through the flight, from the end to the start.', 'end', -9, 4],
      [1961, 'Bryson', 0, 'What is the best path for a flight?', 'The same walk back, one step of the flight at a time.', 'middle', 0, -14],
      [1962, 'Dreyfus', 0, 'Can it be made simpler?', 'He showed that the chain rule is all you need for it.', 'start', 9, 4],
      [1970, 'Linnainmaa', 1, 'Which of a million roundings made my result wrong?', 'The general method, for any calculation. Not a word about networks.', 'start', 13, 5],
      [1974, 'Werbos', 2, 'How could a network learn?', 'He found his own version. The thesis used it to predict politics. Hardly anyone read it.', 'middle', 0, -15],
      [1982, 'Rumelhart', 2, 'How can the neurons in the middle learn?', 'He found it again, in San Diego.', 'end', -13, 5],
      [1985, 'Parker', 2, 'How can the neurons in the middle learn?', 'Found it once more, on his own.', 'start', 13, -7],
      [1985, 'LeCun', 2, 'How can the neurons in the middle learn?', 'Found it once more, on his own, in the same year.', 'start', 13, 17],
      [1986, 'Rumelhart, Hinton, Williams', 3, 'What does the middle learn, if you let it?', 'Four pages in <i>Nature</i>. They showed that the middle makes up its own ideas. This time it stuck.', 'end', -17, 5],
    ];
    let k = 3;
    const x0 = 118, X = (y) => x0 + 34 + ((y - 1960) / 28) * (W - x0 - 80), ly = [64, 122, 194, 262];
    const draw = () => repaint(g, () => {
      if (S) {
        g.line(66, 14, 66, 456, { color: C.line, w: 4 });
        P.forEach(([y, n, l], i) => {
          const cy = 26 + i * 52, on = i === k, q = tap(g, i, `${y} ${n}`, () => go(i));
          q.rect(0, cy - 24, W, 48, { fill: on ? C.wash : 'transparent', r: 10 });
          q.text(48, cy + 5, y, { at: 'end', size: 15, bold: true }), q.circle(66, cy, on ? 11 : 8, { fill: COL[l], color: '#fff', w: 2 });
          q.text(86, cy - 2, n, { size: 15, bold: on }), q.text(86, cy + 15, l === 3 ? 'networks, in Nature' : LANE[l], { size: 12.5, color: C.muted });
        });
      } else {
        g.rect(X(1974), 34, X(1980) - X(1974), 252, { fill: C.wash, r: 0 }), g.text(X(1977), 24, 'money for AI dries up', { at: 'middle', size: 13, color: C.muted });
        LANE.forEach((t, l) => (g.line(x0, ly[l], W - 6, ly[l], { color: C.line, w: 2 }), g.text(4, ly[l] + 5, t, { size: 15, bold: true, color: COL[l] })));
        [1960, 1965, 1970, 1975, 1980, 1985].forEach((y) => (g.line(X(y), 292, X(y), 298, { color: C.faint }), g.text(X(y), 316, y, { at: 'middle', size: 13, color: C.muted })));
        P.forEach(([y, n, l, , , anchor, dx, dy], i) => {
          const cy = ly[l] + (n === 'Parker' ? -12 : n === 'LeCun' ? 12 : 0), on = i === k, q = tap(g, i, `${y} ${n}`, () => go(i)), r = l === 3 ? 12 : 7;
          q.circle(X(y), cy, r + 9, { fill: 'transparent' });
          if (on) q.circle(X(y), cy, r + 5, { fill: '#fff', color: COL[l], w: 3 });
          q.circle(X(y), cy, r, { fill: COL[l], color: '#fff', w: on ? 0 : 1.5 });
          halo(q.text(X(y) + dx * (on ? 1.3 : 1), ly[l] + dy, n, { at: anchor, size: 14, bold: on || l === 3 })).setAttribute('stroke-width', 4);
        });
      }
      const [y, n, , ask, did] = P[k];
      say(`<b>${y}, ${n}.</b> The question: <i>${ask}</i><br>${did}`);
    });
    const go = (i) => ((k = clamp(i, 0, P.length - 1)), (early.disabled = k === 0), (late.disabled = k === P.length - 1), draw());
    const say = note(el), r = row(el), early = button(r, '← Earlier', () => go(k - 1)), late = button(r, 'Later →', () => go(k + 1));
    draw();
  },

  // ---------------------------------------------------------------- a small number, many times
  fade: (el) => {
    const { S, W, g } = stage(el, 324, 304, 'One bar for each layer. The bar is as high as the blame that arrives there.'), x0 = S ? 74 : 98, w = W - x0 - 6, y0 = 52, h = S ? 220 : 240, Y = (v) => y0 + h * (1 - (clamp(Math.log10(v), -10, 10) + 10) / 20);
    let gain = 0.25, M = 12;
    const draw = () => {
      g.clear();
      g.rect(x0, Y(100), w, Y(0.01) - Y(100), { fill: '#e6f4f2', r: 0 });
      for (const [v, t] of [[1e9, 'a billion'], [1e6, 'a million'], [1e3, 'a thousand'], [1, '1'], [1e-3, 'a thousandth'], [1e-6, 'a millionth'], [1e-9, 'a billionth']]) g.line(x0, Y(v), W - 6, Y(v), { color: v === 1 ? C.ink2 : C.line, w: v === 1 ? 2 : 1 }), g.text(x0 - 6, Y(v) + 4, t.replace('a thousandth', S ? 'thousandth' : 'a thousandth'), { at: 'end', size: v === 1 ? 14 : 12, bold: v === 1, color: v === 1 ? C.ink : C.muted });
      const sw = w / M, first = gain ** (M - 1);
      for (let i = 0; i < M; i++) { const v = gain ** (M - 1 - i), y = Math.min(Y(v), y0 + h - 3); g.rect(x0 + i * sw + sw * 0.12, y, sw * 0.76, y0 + h - y, { fill: v > 100 || v < 0.01 ? C.red : C.teal, r: Math.min(4, sw / 4) }); }
      g.arrow(W - 10, 22, x0 + 4, 22, { color: C.ink2, w: 2.5 }), halo(g.text(x0 + w / 2, 27, 'blame walks back', { at: 'middle', size: 14, color: C.ink2 }));
      g.text(x0, y0 + h + 22, S ? 'first layer' : 'the first layer', { size: 14, bold: true }), g.text(W - 6, y0 + h + 22, S ? `last, number ${M}` : `the last layer, number ${M}`, { at: 'end', size: 14 });
      const bad = first > 100 ? 'too loud' : first < 0.01 ? 'too quiet' : '';
      if (bad) {
        // Above the tallest bar it would cover, or on a white label when there is no room.
        const near = gain ** (M - 1 - Math.min(M - 1, Math.floor(100 / sw))), y = clamp(Y(Math.max(first, near)) - 14, y0 + 24, y0 + h - 14);
        g.rect(x0 + 4, y - 18, 86, 25, { fill: '#fff', r: 5 }), g.text(x0 + 47, y, bad, { at: 'middle', size: 18, bold: true, color: C.red });
      }
      say(`The last layer hears 1. The first layer hears <b>${first >= 1e15 ? `about ${Math.round(first / 10 ** Math.floor(Math.log10(first)))} with ${Math.floor(Math.log10(first))} zeros behind it` : tiny(first)}</b>. ${bad === 'too quiet' ? 'It is as if nobody had told it anything.' : bad ? 'One step, and its knobs fly off.' : gain === 1 ? 'Every layer hears the same.' : 'It can still learn from that.'}`);
    };
    const r = row(el), r2 = row(el), say = note(el), s = slider(r, { label: 'gain of one layer', min: 0.25, max: 2, step: 0.01, value: gain, fmt: (v) => v.toFixed(2) }, (v) => ((gain = v), draw()));
    slider(r, { label: 'layers', min: 2, max: 60, step: 1, value: M }, (v) => ((M = v), draw()));
    for (const [t, v] of [['Soft switch at its best, 0.25', 0.25], ['Exactly right, 1', 1], ['A bit too much, 1.2', 1.2]]) button(r2, t, () => s.set(v));
    draw();
  },

  // ---------------------------------------------------------------- how big is a sum of random voices
  'coin-voices': (el) => {
    const { S, W, g } = stage(el, 300, 290, 'Three hundred dots, each one the sum of many voices with a random plus or minus'), M = 300, roll = dice(7), flips = Array.from({ length: M }, () => Array.from({ length: 100 }, () => (roll() < 0.5 ? -1 : 1)));
    const E = 24, X = (v) => W / 2 + (v / E) * (W / 2 - 8), base = S ? 216 : 226, bins = S ? 49 : 97, r = S ? 2.6 : 3.4;
    let n = 25, w = 1;
    const draw = () => {
      const s = flips.map((f) => w * sum(f.slice(0, n))), size = w * Math.sqrt(n), pile = {}, near = Math.abs(size - 1) < 0.12;
      g.clear();
      g.rect(X(-1), 26, X(1) - X(-1), base - 26, { fill: C.tealSoft, r: 0, opacity: 0.6 });
      g.text(W / 2, 16, S ? 'size 1, as it came in' : 'the size that came in: 1', { at: 'middle', size: 14, bold: true, color: C.teal });
      // Dots that land in the same place are stacked. A tall stack is pressed together so that it fits.
      const at = s.map((v) => Math.round((clamp(v, -E, E) / E) * (bins >> 1))), most = Math.max(...Object.values(at.reduce((o, k) => ((o[k] = (o[k] || 0) + 1), o), {}))), up = Math.min(r * 2, (base - 34) / most);
      at.forEach((k) => { const h = (pile[k] = (pile[k] || 0) + 1); g.circle(X((k / (bins >> 1)) * E), base - r - (h - 1) * up, r, { fill: near ? C.teal : C.ink2, opacity: 0.75 }); });
      g.line(4, base, W - 4, base, { color: C.faint, w: 1.5 });
      for (const v of S ? [-20, -10, 0, 10, 20] : [-20, -15, -10, -5, 0, 5, 10, 15, 20]) g.text(X(v), base + 18, fix(v, 0), { at: 'middle', size: 12.5, color: C.muted });
      const c = near ? C.teal : C.red, y = base + 36;
      g.line(X(-size), y, X(size), y, { color: c, w: 5 }), g.text(W / 2, y + 25, `typical size of a sum: ${fix(size)}`, { at: 'middle', size: 16, bold: true, color: c });
      say(near ? `<b>It fits.</b> ${n} ${n > 1 ? 'voices' : 'voice'}, each weight ${fix(w)}: what went in at size 1 comes out at size 1.` : w > 0.995 ? `${n} voices of size 1. The root of ${n} is ${plain(Math.sqrt(n), 1)}, and that's how big the sums typically are.` : `Each weight is ${fix(w)}. So the sums have size ${fix(w)} × ${plain(Math.sqrt(n), 1)} = ${fix(size)}. ${size > 1 ? 'Still too loud.' : 'Too quiet now.'}`);
    };
    const q = row(el), q2 = row(el), say = note(el);
    slider(q, { label: 'voices', min: 1, max: 100, step: 1, value: n }, (v) => ((n = v), draw()));
    const s = slider(q, { label: 'size of a weight', min: 0.01, max: 1, step: 0.01, value: w, fmt: (v) => fix(v) }, (v) => ((w = v), draw()));
    button(q2, 'Weights of 1', () => s.set(1)), button(q2, 'Weights of 1 / √voices', () => s.set(+(1 / Math.sqrt(n)).toFixed(2)));
    draw();
  },

  // ---------------------------------------------------------------- the size of the numbers, layer after layer
  'keep-size': (el) => {
    const { S, W, g } = stage(el, 440, 430, 'For five of thirty layers, how the numbers in it are spread between minus one and one'), n = 60, SHOW = [1, 5, 10, 20, 30], r0 = dice(4);
    const input = Float64Array.from({ length: n }, () => r0.normal()), rolls = Array.from({ length: 30 }, () => Float64Array.from({ length: n * n }, () => r0.normal() / Math.sqrt(n)));
    let scale = 0.6, norm = false;
    const run = () => {
      let a = input;
      return rolls.map((R) => {
        const z = new Float64Array(n);
        for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) z[i] += scale * R[i * n + j] * a[j];
        if (norm) { const m = sum([...z]) / n, s = Math.sqrt(sum([...z].map((v) => (v - m) ** 2)) / n) + 1e-5; for (let i = 0; i < n; i++) z[i] = (z[i] - m) / s; }
        return (a = z.map(Math.tanh));
      });
    };
    const x0 = S ? 62 : 84, w = S ? 176 : 400, rh = S ? 78 : 80, X = (v) => x0 + ((v + 1) / 2) * w;
    const draw = () => {
      const all = run();
      let state = [];
      g.clear();
      SHOW.forEach((l, k) => {
        const a = [...all[l - 1]], size = Math.sqrt(sum(a.map((v) => v * v)) / n), base = 18 + (k + 1) * rh - 14, bins = Array(21).fill(0);
        a.forEach((v) => bins[Math.min(20, Math.floor(((v + 1) / 2) * 21))]++);
        const bad = size < 0.1 ? 'crushed to zero' : size > 0.8 ? 'pushed flat' : '', c = bad ? C.red : C.teal, most = Math.max(...bins);
        g.text(0, base - 16, 'layer', { size: 13, color: C.muted }), g.text(S ? 34 : 38, base - 16, l, { size: 17, bold: true });
        g.line(x0, base, x0 + w, base, { color: C.faint, w: 1.5 });
        bins.forEach((b, i) => b && g.rect(x0 + (i * w) / 21 + 1, base - (b / most) * (rh - 26), w / 21 - 2, (b / most) * (rh - 26), { fill: c, r: 2 }));
        g.text(x0 + w + 14, base - 26, size < 0.001 ? (S && size < 1e-6 ? '≈ 0' : tiny(size)) : fix(size, size < 0.1 ? 3 : 2), { size: S ? 15 : 18, bold: true, color: c });
        g.text(x0 + w + 14, base - 8, bad ? (S ? { c: 'crushed', p: 'pushed flat' }[bad[0]] : bad) : S ? 'fine' : 'a good size', { size: 13, color: C.ink2 });
        state.push(bad);
      });
      g.text(x0 + w + 14, 14, S ? 'typical size' : 'typical size', { size: 13, color: C.muted });
      [-1, 0, 1].forEach((v) => g.text(X(v), 18 + 5 * rh + 6, fix(v, 0), { at: 'middle', size: 13, color: C.muted }));
      const end = state[4];
      say(norm ? '<b>With the layer norm, every layer looks alike,</b> whatever start you choose.' : end[0] === 'c' ? 'Every layer makes the numbers smaller. <b>At the bottom all neurons say the same: nothing.</b>' : end ? 'The numbers are pushed against −1 and 1. <b>There the bend is flat, and a flat bend has no slope.</b>' : scale < 1.1 ? 'It survives, but each layer still makes the numbers a little smaller. <b>Try a bit more than 1.</b>' : '<b>This start survives.</b> It is a little more than 1, because the bend itself makes numbers smaller at each layer.');
    };
    const r = row(el), r2 = row(el), say = note(el);
    pick(r2, ['No repair', 'Layer norm before each bend'], (k) => ((norm = !!k), draw()));
    slider(r, { label: 'size of the start', min: 0.2, max: 4, step: 0.05, value: scale, fmt: (v) => v.toFixed(2) }, (v) => ((scale = v), draw()));
    draw();
  },

  // ---------------------------------------------------------------- a road past every block
  'skip-road': (el) => {
    const { S, W, g } = stage(el, 420, 400, 'A row of blocks with a straight road above them, and the blame that each block hears'), x0 = S ? 70 : 92, w = W - x0 - 12, y0 = 178, h = 190;
    let N = 10, f = 0.1, road = true, stop = () => {};
    const LO = -10, HI = 8, Y = (v) => y0 + h * (1 - (clamp(Math.log10(Math.abs(v) || 1e-99), LO, HI) - LO) / (HI - LO));
    const hears = (i, r = road) => (r ? 1 + f : f) ** (N - i);
    const draw = (k = 1) => {
      const sw = w / N, ry = 34, by = 82, bh = 36, c = (i) => x0 + (i - 0.5) * sw, front = W - 12 - k * (w - sw * 0.5), thin = Math.max(1.5, Math.min(3, sw / 8)), bw = sw * 0.56;
      g.clear();
      if (road) g.line(x0 - 6, ry, W - 6, ry, { color: C.teal, w: 7 });
      else g.line(x0 - 6, by + bh / 2, W - 6, by + bh / 2, { color: C.faint, w: 3 });
      words(g, 0, ry + 5, road ? (S ? 'road' : 'the road') : '', { size: 14, bold: true, color: C.teal }), g.text(0, by + bh / 2 + 5, 'blocks', { size: 14, bold: true });
      for (let i = 1; i <= N; i++) {
        const x = c(i), l = x - sw * 0.4, r = x + sw * 0.4;
        if (road) g.path(`M${l} ${ry}V${by + bh / 2}H${x}`, { color: C.faint, w: thin }), g.path(`M${x} ${by + bh / 2}H${r}V${ry}`, { color: C.faint, w: thin });
        g.rect(x - bw / 2, by, bw, bh, { fill: C.wash, color: C.ink2, w: thin * 0.8, r: Math.min(7, bw / 4) });
        if (bw > 22) words(g, x, by + bh / 2 + 5, '*F*', { at: 'middle', size: 15 });
        if (road && sw > 26) g.circle(r, ry, 8, { fill: '#fff', color: C.teal, w: 2 }), g.text(r, ry + 5, '+', { at: 'middle', size: 14, bold: true, color: C.teal });
      }
      g.text(S ? 0 : x0, 156, S ? 'Blame heard' : 'The blame that each block hears', { size: 14, bold: true }), g.text(W - 6, 156, road ? 'dark dots: without the road' : 'dark dots: with the road', { at: 'end', size: S ? 12 : 13, color: C.ink2 });
      for (const [v, t] of [[1e6, 'a million'], [1, '1'], [1e-3, 'thousandth'], [1e-6, 'a millionth'], [1e-9, 'a billionth']]) g.line(x0, Y(v), W - 6, Y(v), { color: v === 1 ? C.ink2 : C.line, w: v === 1 ? 2 : 1 }), g.text(x0 - 7, Y(v) + 4, t, { at: 'end', size: v === 1 ? 14 : 12, bold: v === 1, color: v === 1 ? C.ink : C.muted });
      const dots = [];
      for (let i = 1; i <= N; i++) {
        const v = hears(i), o = hears(i, !road), x = c(i) - sw * 0.36, bar = (q) => Math.min(Y(q), y0 + h - 2);
        if (c(i) >= front - 1) g.rect(x, bar(v), sw * 0.72, y0 + h - bar(v), { fill: Math.abs(v) < 0.01 || Math.abs(v) > 100 ? C.red : C.teal, r: Math.min(4, sw / 5) });
        dots.push([c(i), bar(o)]);
      }
      g.path(dots.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(''), { color: C.ink, w: 1.5 });
      dots.forEach(([x, y]) => g.circle(x, y, clamp(sw / 6, 2.5, 5.5), { fill: C.ink, color: '#fff', w: 1.2 }));
      if (k < 1) {
        const i = clamp(Math.round((front - x0) / sw + 0.5), 1, N), r = clamp(9 + 2 * Math.log10(Math.abs(hears(i)) || 1e-9), 2.5, 16);
        g.circle(front, road ? ry : by + bh / 2, r, { fill: C.red, color: '#fff', w: 2 });
      }
      g.text(x0, y0 + h + 22, 'first block', { size: 14, bold: true }), g.text(W - 6, y0 + h + 22, `last, number ${N}`, { at: 'end', size: 14 });
      const a = hears(1), b = hears(1, !road);
      say(road ? `The first block hears <b>${tiny(a)}</b>. Without the road it would hear ${f === 0 ? 'nothing' : tiny(b)}.` : `<b>The road is closed.</b> The first block hears ${f === 0 ? 'nothing' : tiny(a)}. With the road it would hear ${tiny(b)}.`);
    };
    const send = () => (stop(), (stop = play(1800, (_, k) => draw(k ?? 1))));
    const r = row(el), r2 = row(el), say = note(el);
    pick(r, ['With the straight road', 'Without it'], (k) => ((road = !k), send())), button(r, 'Send the blame back', send);
    slider(r2, { label: 'blocks', min: 2, max: 40, step: 1, value: N }, (v) => (stop(), (N = v), draw()));
    slider(r2, { label: 'slope inside a block', min: -0.5, max: 0.5, step: 0.01, value: f, fmt: (v) => fix(v) }, (v) => (stop(), (f = Math.abs(v) < 0.005 ? 0 : v), draw()));
    draw();
    return () => stop();
  },

  // ---------------------------------------------------------------- a line can only cross once
  'one-crossing': (el) => {
    const { S, W, g } = stage(el, 400, 380, 'Two heights along a straight walk. The higher one decides which country the model says.'), x0 = 14, w = W - 28, y0 = 26, h = S ? 210 : 236;
    const K = { n: [0, 0], b: [0.5, -1.5] }, PINS = [[2, 'N'], [5, 'B'], [8, 'N']], X = (t) => x0 + (t / 10) * w, Y = (v) => y0 + h / 2 - (v / 5) * (h / 2);
    let fold = false, k = 1.5, timer, best = 0, tries = 0;
    const nl = (t) => (fold ? 0 : K.n[0] * t + K.n[1]), be = (t) => (fold ? 3 - Math.abs(t - 5) * k : K.b[0] * t + K.b[1]), says = (t) => (be(t) > nl(t) ? 'B' : 'N'), right = () => PINS.filter(([t, q]) => says(t) === q).length;
    const draw = () => {
      g.clear();
      g.rect(x0, y0, w, h, { fill: C.wash, r: 8 });
      const q = window_(g, x0, y0, w, h), curve = (f) => (fold ? [0, 5, 10] : [0, 10]).map((t, i) => `${i ? 'L' : 'M'}${X(t)} ${Y(f(t))}`).join('');
      q.line(x0, Y(0), x0 + w, Y(0), { color: C.faint, w: 1 });
      for (const [t] of PINS) q.line(X(t), y0, X(t), y0 + h, { color: C.faint, w: 1.5, dash: '2 6' });
      q.path(curve(nl), { color: C.blue, w: 5 }), q.path(curve(be), { color: C.amber, w: 5, dash: '14 9' });
      // Each name stands at the left, on its own line, pushed apart when the two lines meet there.
      const names = [{ t: 'Netherlands', c: C.blue, at: clamp(Y(nl(0.3)) - 10, y0 + 16, y0 + h - 8) }, { t: 'Belgium', c: C.amber, at: clamp(Y(be(0.3)) - 10, y0 + 16, y0 + h - 8) }];
      apart(names, 20, y0 + 16, y0 + h - 8);
      names.forEach((m) => { const n = halo(g.text(x0 + 8, m.at, m.t, { size: 15, bold: true, color: m.c })); n.setAttribute('stroke', C.wash); });
      const gy = y0 + h + 10, step = 0.05;
      for (let t = 0, a = 0; t < 10; t += step) if (t + step >= 10 - 1e-9 || says(t + step * 1.5) !== says(t + step / 2)) { const n = says(t + step / 2) === 'N', u = X(a), v = X(Math.min(10, t + step)); g.rect(u, gy, v - u, 34, { fill: n ? C.blue : C.amber, r: 0 }); if (v - u > 26) g.text((u + v) / 2, gy + 23, v - u > 112 ? (n ? 'Netherlands' : 'Belgium') : n ? 'N' : 'B', { at: 'middle', size: 15, bold: true, color: '#fff' }); a = t + step; }
      g.text(x0, 15, 'height', { size: 13, color: C.muted }), g.text(W - x0, 15, 'the higher line wins', { at: 'end', size: 13, color: C.muted });
      for (const [t, truth] of PINS) g.path(`M${X(t)} ${gy + 30}l-7 13h14z`, { fill: C.ink }), g.text(X(t), gy + 60, S ? { N: 'Dutch', B: 'Belgian' }[truth] : { N: 'really Dutch', B: 'really Belgian' }[truth], { at: 'middle', size: 14, bold: true }), tick(g, X(t), gy + 76, says(t) === truth);
      if (S) g.text(x0, gy + 104, 'the walk →', { size: 13, color: C.muted }); else g.text(W - x0, gy + 112, 'how far you have walked →', { at: 'end', size: 13, color: C.muted });
    };
    const tell = () => { const n = right(); say(fold ? (n === 3 ? '<b>One fold, and all three are right.</b> That is chapter 4.' : `${n} of 3. Make the fold sharper.`) : `<b>${n} of 3.</b> ${n === 3 ? '' : 'Two straight lines cross once at most. You need two changes: into Belgium, and out again.'}`); };
    const halt = () => (clearInterval(timer), (timer = null));
    const r = row(el), r2 = row(el), r3 = row(el), say = note(el), show = (d) => ((d.style.display = fold ? 'none' : ''), (r3.style.display = fold ? '' : 'none'));
    const p = pick(r, ['Two straight lines', 'With one fold'], (q) => (halt(), (fold = !!q), show(r2), draw(), tell()));
    const S4 = [['Netherlands, tilt', 'n', 0, 1.5], ['its height', 'n', 1, 4], ['Belgium, tilt', 'b', 0, 1.5], ['its height', 'b', 1, 4]].map(([label, c, i, m]) => slider(r2, { label, min: -m, max: m, step: 0.05, value: K[c][i], fmt: (v) => fix(v) }, (v) => ((K[c][i] = v), draw(), timer || tell())));
    button(r2, 'Let the computer try', () => {
      halt(), (best = 0), (tries = 0);
      const roll = dice(1), any = (m) => (roll() * 2 - 1) * m, top = { score: -1 };
      timer = setInterval(() => {
        for (let i = 0; i < 400; i++, tries++) { K.n = [any(1.5), any(4)], K.b = [any(1.5), any(4)]; const s = right(); best = Math.max(best, s); if (s > top.score) Object.assign(top, { score: s, n: K.n, b: K.b }); }
        const end = tries >= 20000;
        if (end) (K.n = top.n), (K.b = top.b), halt(), S4.forEach((s, i) => s.set([K.n, K.b][i >> 1][i % 2]));
        draw(), say(`${comma(tries)} random tries. <b>Best so far: ${best} of 3.</b>${end ? ' It will never be 3.' : ''}`);
      }, 70);
    });
    slider(r3, { label: 'how sharp the fold is', min: 0, max: 2.5, step: 0.05, value: k, fmt: (v) => v.toFixed(2) }, (v) => ((k = v), draw(), tell()));
    show(r2), draw(), tell();
    return halt;
  },

  // ---------------------------------------------------------------- a map of texts
  islands: (el) => {
    const { S, W, H, g } = stage(el, 420, 390, 'An invented map. Dots lie on four islands, and each island has dots of several cities.'), roll = dice(9), mh = H - 28;
    const ISLE = [
      { n: 'football', c: [0.2, 0.26], t: 'My cousin plays for the youth team of Real …', at: [[0, 0], [0.05, 0.1], [-0.06, 0.1]], count: [17, 5, 2] }, { n: 'treaties', c: [0.73, 0.25], t: 'They signed the peace papers at the Treaty of …', at: [[0.02, 0.1], [-0.1, -0.02], [0.1, -0.05]], count: [8, 8, 8] },
      { n: 'births', c: [0.3, 0.76], t: 'The king was born in the palace in …', at: [[-0.1, 0.02], [0.03, -0.08], [0.07, 0.09]], count: [8, 8, 8] }, { n: 'going home', c: [0.8, 0.75], t: 'After ten years abroad she came back to …', at: [[0.09, 0.04], [-0.01, -0.08], [-0.09, 0.07]], count: [8, 8, 8] },
    ], AFTER = [[0.2, 0.3], [0.52, 0.76], [0.82, 0.28]], dots = [];
    ISLE.forEach((s, i) => s.count.forEach((m, c) => { for (let j = 0; j < m; j++) dots.push({ c, i, a: [s.c[0] + s.at[c][0] + roll.normal() * 0.022, s.c[1] + s.at[c][1] + roll.normal() * 0.032], b: [AFTER[c][0] + roll.normal() * 0.05, AFTER[c][1] + roll.normal() * 0.06] }); }));
    let who = 0, k = 0, turn = 20, shift = -0.12, isle = null, stop = () => {};
    const place = (d) => [mix(d.a[0], d.b[0], k) * W, mix(d.a[1], d.b[1], k) * mh], side = ([x, y]) => { const a = (turn * Math.PI) / 180; return (x - W / 2) * Math.cos(a) + (y - mh / 2) * Math.sin(a) < shift * W; };
    const draw = () => repaint(g, () => {
      const a = (turn * Math.PI) / 180, q = window_(g, 0, 0, W, mh), cx = W / 2 + Math.cos(a) * shift * W, cy = mh / 2 + Math.sin(a) * shift * W, ux = -Math.sin(a) * 900, uy = Math.cos(a) * 900, bx = -Math.cos(a) * 900, by = -Math.sin(a) * 900;
      q.rect(0, 0, W, mh, { fill: C.wash, r: 0 });
      q.path(`M${cx + ux} ${cy + uy}L${cx - ux} ${cy - uy}l${bx} ${by}L${cx + ux + bx} ${cy + uy + by}Z`, { fill: ['#dbe6fd', '#d3eeea', '#fcebcb'][who] });
      q.line(cx + ux, cy + uy, cx - ux, cy - uy, { w: 3 });
      ISLE.forEach((s, i) => {
        const t = tap(g, `isle${i}`, s.n, () => ((isle = isle === i ? null : i), draw()));
        if (k < 0.02) t.add('ellipse', { cx: s.c[0] * W, cy: (s.c[1] + 0.02) * mh, rx: W * (S ? 0.19 : 0.17), ry: mh * 0.205, fill: isle === i ? '#ffffffcc' : 'transparent', stroke: C.faint, 'stroke-width': isle === i ? 2.5 : 1.2, 'stroke-dasharray': '3 5' }), halo(t.text(s.c[0] * W, (s.c[1] - 0.19) * mh, s.n, { at: 'middle', size: 14, bold: true }));
      });
      const top = g.group({ 'pointer-events': 'none' });
      for (const d of [...dots].sort((p, r) => (p.c === who) - (r.c === who))) {
        const [x, y] = place(d), on = d.c === who, r = on ? (S ? 5.5 : 7) : S ? 4.5 : 5.5, o = { fill: CITY[d.c].c, opacity: on ? 1 : 0.38, color: '#fff', w: 1 };
        d.c === 0 ? top.circle(x, y, r, o) : d.c === 1 ? top.path(`M${x} ${y - r * 1.2}l${r * 1.15} ${r * 2.1}h${-r * 2.3}Z`, o) : top.rect(x - r, y - r, 2 * r, 2 * r, { ...o, r: 1 });
      }
      g.text(0, H - 6, 'a drawing, not a measurement', { size: 13, color: C.muted });
      const mine = dots.filter((d) => d.c === who), got = mine.filter((d) => side(place(d))).length, other = dots.filter((d) => d.c !== who && side(place(d))).length, n = CITY[who].name;
      say(isle != null && k < 0.02 ? `<b>${cap(ISLE[isle].n)}.</b> “${ISLE[isle].t}”` : `The coloured side holds <b>${got} of ${mine.length}</b> ${n} dots${other ? `, and <b>${other}</b> dots of the others.` : ', and no others.'}${got === mine.length && !other ? ' <b>One straight cut is enough now.</b>' : ''}`);
    });
    // A cut that works once every city has its own island: found by trying turns and shifts.
    const solve = () => { let best = [-1e9]; const keep = [turn, shift]; for (let t = -180; t < 180; t += 6) for (let s = -0.45; s < 0.46; s += 0.03) { (turn = t), (shift = s); let v = 0, close = 9; for (const d of dots) { const p = [d.b[0] * W, d.b[1] * mh], a = (t * Math.PI) / 180, m = (p[0] - W / 2) * Math.cos(a) + (p[1] - mh / 2) * Math.sin(a) - s * W; v += m < 0 === (d.c === who) ? 1 : -1; close = Math.min(close, Math.abs(m) / W); } if (v + close * 9 > best[0]) best = [v + close * 9, t, s]; } [turn, shift] = keep; return best; };
    const r = row(el), r2 = row(el), r3 = row(el), say = note(el);
    pick(r, ['● Madrid', '▲ Paris', '■ Berlin'], (q) => ((who = q), (isle = null), k > 0.98 ? cut() : draw()));
    const s1 = slider(r2, { label: 'turn the cut', min: -180, max: 180, step: 1, value: turn, fmt: (v) => `${fix(v, 0)}°` }, (v) => ((turn = v), (isle = null), draw())), s2 = slider(r2, { label: 'move the cut', min: -0.5, max: 0.5, step: 0.01, value: shift, fmt: (v) => fix(v) }, (v) => ((shift = v), (isle = null), draw()));
    const cut = () => { const [, t, s] = solve(); s1.set(t), s2.set(s); };
    const b = button(r3, 'After the last layer', () => { stop(), (isle = null); const from = k, to = k < 0.5 ? 1 : 0; b.textContent = to ? 'Before the last layers' : 'After the last layer'; stop = play(1600, (t) => ((k = mix(from, to, t)), draw()), () => to && cut()); });
    draw();
    return () => stop();
  },

  // ---------------------------------------------------------------- the whole loop
  'one-loop': (el) => {
    const { S, W, g } = stage(el, 420, 400, 'Four cards in a ring: guess, how wrong, walk back, turn. In the middle the loss over the rounds.');
    const cw = S ? 154 : 208, ch = S ? 84 : 104, xs = [0, W - cw], ys = S ? [2, 130] : [4, 312], at = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([i, j]) => [xs[i] + (S ? 0 : 1), ys[j]]);
    let K, hist, alpha = 0.1, sel = 0, lit = -1, timer;
    const f = (v) => fix(v, 3), TITLE = ['Guess', 'How wrong?', 'Walk back', 'Turn'];
    const draw = () => repaint(g, () => {
      const m = drinks(K), live = [`coffee: ${f(m.p[1])}`, `loss: ${f(m.L)}`, `blame: ${signed(m.end[1], 3)}`, '12 knobs'], ar = { color: C.faint, w: 3, head: 12 };
      const [mx, my] = [cw / 2, ys[0] + ch + 6];
      g.arrow(cw + 8, ys[0] + ch / 2, W - cw - 8, ys[0] + ch / 2, ar), g.arrow(W - mx, my, W - mx, ys[1] - 6, ar), g.arrow(W - cw - 8, ys[1] + ch / 2, cw + 8, ys[1] + ch / 2, ar), g.arrow(mx, ys[1] - 6, mx, my, ar);
      at.forEach(([x, y], i) => {
        const on = i === (lit >= 0 ? lit : sel), q = tap(g, i, TITLE[i], () => ((sel = i), draw()));
        q.rect(x, y, cw - 1, ch, { fill: on ? C.teal : '#fff', color: on ? C.teal : C.faint, w: 1.5, r: 14 });
        q.circle(x + 24, y + (S ? 26 : 32), 12, { fill: on ? '#fff' : C.wash }), q.text(x + 24, y + (S ? 31 : 37), i + 1, { at: 'middle', size: 14, bold: true, color: on ? C.teal : C.ink2 });
        q.text(x + 44, y + (S ? 32 : 38), TITLE[i], { size: S ? 16 : 19, bold: true, color: on ? '#fff' : C.ink });
        q.text(x + 16, y + ch - (S ? 18 : 24), live[i], { size: S ? 15 : 17, color: on ? '#fff' : C.ink2 });
      });
      const x0 = S ? 34 : 160, w = S ? W - 44 : W - 320, y0 = S ? 256 : 148, h = S ? 112 : 112, n = Math.max(10, hist.length - 1), top = Math.max(2, ...hist), X = (i) => x0 + (i / n) * w, Y = (v) => y0 + h * (1 - v / top);
      for (const v of top > 2.5 ? [0, Math.round(top)] : [0, 1, 2]) g.line(x0, Y(v), x0 + w, Y(v), { color: C.line, w: 1 }), g.text(x0 - 7, Y(v) + 4, v, { at: 'end', size: 12, color: C.muted });
      g.path(hist.map((v, i) => `${i ? 'L' : 'M'}${X(i)} ${Y(v)}`).join(''), { color: C.teal, w: 3.5 }), g.circle(X(hist.length - 1), Y(m.L), 6, { fill: C.teal });
      g.text(x0 + 4, y0 - 10, 'the loss', { size: 14, bold: true }), g.text(x0 + w, y0 + h + 20, `round ${hist.length - 1}`, { at: 'end', size: 14, color: C.ink2 });
      const i = lit >= 0 ? lit : sel, s = m.slopes[7];
      say([
        `<b>z = W a + b,</b> then the bend, then softmax. It says tea ${f(m.p[0])}, coffee <b>${f(m.p[1])}</b>.`, `<b>L = −ln p</b> of the right one. −ln ${fix(m.p[1], 4)} = <b>${f(m.L)}</b>.`,
        `<b>δ = p − y</b> at the end: ${signed(m.end[0], 3)} and ${signed(m.end[1], 3)}. One layer back, <b>W tipped over × δ, times the bend</b>: ${signed(m.mid[0], 3)} and ${signed(m.mid[1], 3)}.`,
        `<b>w ← w − α × slope,</b> for all twelve. For example, middle 2 to tea: ${f(K[7])} − ${plain(alpha, 2)} × ${br(s, 3)} = <b>${f(K[7] - alpha * s)}</b>.`,
      ][i]);
    });
    const halt = () => (clearInterval(timer), (lit = -1)), learn = () => ((K = K.map((v, i) => v - alpha * drinks(K).slopes[i])), hist.push(drinks(K).L));
    const reset = () => (halt(), (K = [...DRINKS]), (hist = [drinks(K).L]), (sel = 0), draw());
    const r = row(el), r2 = row(el), say = note(el);
    button(r, 'One round', () => { halt(), (lit = 0), draw(); timer = setInterval(() => { if (lit === 3) learn(), halt(), (sel = 1); else lit++; draw(); }, 850); });
    button(r, '50 rounds', () => { halt(), (sel = 1); let n = 0; timer = setInterval(() => { learn(), draw(); if (++n === 50) halt(); }, 45); });
    button(r, 'Start again', reset);
    slider(r2, { label: 'step size <i>α</i>', min: 0.05, max: 1, step: 0.05, value: 0.1, fmt: (v) => v.toFixed(2) }, (v) => ((alpha = v), draw()));
    reset();
    return halt;
  },
};
