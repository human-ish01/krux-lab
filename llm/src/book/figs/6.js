// The pictures of chapter 6. Every number is worked out here from the formula the page gives, or is a published one the page names.
import { C } from '../kit.js';

const lg = Math.log10, { min, max, round, abs, sqrt, exp, log, PI } = Math;
const clamp = (v, a, b) => min(b, max(a, v));
const sup = (k) => String(k).replace(/./g, (c) => (c === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]));
const ten = (v) => `10${sup(round(lg(v)))}`;
const sci = (v) => { let k = Math.floor(lg(v)), m = v / 10 ** k; if (m >= 9.95) (m = 1), k++; return `${m.toFixed(1).replace('.0', '')} × 10${sup(k)}`; };
const comma = (v) => round(v).toLocaleString('en-US');
// 2.8e11 -> "280 billion"
const big = (v) => {
  const [u, n] = [[1e12, 'trillion'], [1e9, 'billion'], [1e6, 'million'], [1e3, 'thousand']].find(([u]) => v >= u * 0.9995) || [1, ''], x = v / u;
  return `${x >= 1000 ? comma(+x.toPrecision(2)) : x >= 100 ? round(x) : +x.toPrecision(2)} ${n}`.trim();
};
const deci = (v, n = 2) => v.toFixed(n).replace('-', '−');
// Words that stay readable when a line runs behind them.
const halo = (n) => (n.setAttribute('stroke', C.card), n.setAttribute('stroke-width', 5), n.setAttribute('stroke-linejoin', 'round'), n.setAttribute('paint-order', 'stroke'), n);
// Where is f smallest between a and b, looking at every factor alike?
function lowest(f, a, b, n = 1500) {
  let x = a;
  for (let k = 0, best = Infinity; k <= n; k++) { const v = a * (b / a) ** (k / n), q = f(v); if (q < best) (best = q), (x = v); }
  return x;
}
// A graph where each axis can be stretched (logx, logy). Values go in and come out as they are.
function graph(kit, g, o) {
  // Counted from the corner of the paper, so that both axes meet there.
  const on = (log, [lo]) => (log ? [(v) => lg(v / lo), (u) => lo * 10 ** u] : [(v) => v - lo, (u) => u + lo]), [fx, bx] = on(o.logx, o.xs), [fy, by] = on(o.logy, o.ys);
  const xs = o.xs.map(fx), ys = o.ys.map(fy), { x, y, w, h } = o, a = kit.axes(g, { x, y, w, h, xs, ys, xl: o.xl, yl: o.yl });
  const X = (v) => a.X(fx(v)), Y = (v) => a.Y(fy(v)), floor = y + h;
  for (const t of o.yt || []) g.line(x, Y(t), x + w, Y(t), { color: C.line, w: 1 }), g.text(x - 8, Y(t) + 4, (o.yf || String)(t), { at: 'end', size: o.yf === ten ? 14 : 12, color: C.muted });
  for (const t of o.xt || []) g.line(X(t), floor - 3, X(t), floor + 3, { color: C.faint, w: 1 }), g.text(X(t), floor + 18, (o.xf || String)(t), { at: 'middle', size: o.xf === ten ? 14 : 12, color: C.muted });
  const curve = (f, c = {}) => a.curve((u) => fy(f(bx(u))), { ...c, from: c.from != null ? fx(c.from) : undefined, to: c.to != null ? fx(c.to) : undefined });
  return { X, Y, curve, x, y, w, h, right: x + w, floor, ix: (p) => bx(xs[0] + ((p - x) / w) * (xs[1] - xs[0])), iy: (p) => by(ys[0] + ((floor - p) / h) * (ys[1] - ys[0])) };
}
// The book hears every key first: arrows turn the page. It leaves things marked "contenteditable" alone, so the handles
// carry that mark, and their keys are heard here, on the window.
const KEYS = new WeakMap();
addEventListener('keydown', (e) => {
  const d = { ArrowLeft: [-6, 0], ArrowRight: [6, 0], ArrowUp: [0, -6], ArrowDown: [0, 6] }[e.key], f = KEYS.get(document.activeElement);
  if (d && f) e.preventDefault(), f(...d);
}, true);
// Something to drag, with a finger, a mouse or the arrow keys. `flat` leaves up and down to the page, so a phone can still scroll.
function handle(s, label, on, flat) {
  const c = s.circle(0, 0, 24, { fill: 'transparent' }), svg = c.ownerSVGElement;
  for (const [k, v] of Object.entries({ tabindex: 0, role: 'slider', 'aria-label': label, 'aria-valuenow': 0 })) c.setAttribute(k, v);
  c.style.cssText = `cursor:grab;touch-action:${flat ? 'pan-y' : 'none'}`;
  const at = (e) => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); on(p.x, p.y); };
  c.addEventListener('pointerdown', (e) => (c.setPointerCapture(e.pointerId), e.preventDefault(), c.focus({ focusVisible: false }), at(e)));
  c.addEventListener('pointermove', (e) => c.hasPointerCapture(e.pointerId) && at(e));
  c.setAttribute('contenteditable', 'false');
  KEYS.set(c, (dx, dy) => on(+c.getAttribute('cx') + dx, +c.getAttribute('cy') + dy));
  return (x, y, words) => { c.setAttribute('cx', x); c.setAttribute('cy', y); c.setAttribute('aria-valuetext', words); };
}
// A dot that asks to be dragged.
const grip = (g, x, y, color = C.teal) => (g.circle(x, y, 15, { fill: color, opacity: 0.18 }), g.circle(x, y, 8, { fill: color, color: C.card, w: 2 }));

// The 2022 formula (Hoffmann and others), and the 2024 refit (Besiroglu and others).
const exact = (v) => v.toFixed(abs(v * 8 - round(v * 8)) < 1e-6 ? 3 : 2).replace(/(\.\d\d)0$/, '$1');
const F22 = { E: 1.69, size: (N) => 406.4 / N ** 0.34, read: (D) => 410.7 / D ** 0.28 };
const loss22 = (N, D) => F22.E + F22.size(N) + F22.read(D);
const loss24 = (N, D) => 1.8172 + 482.01 / N ** 0.3478 + 2085.43 / D ** 0.3658;
const PFDAY = 8.64e19;

export default {
  'c6-family': (el, kit) => {
    const { button, note, row, slider, small, svg } = kit, S = small(el), W = S ? 360 : 680, H = S ? 340 : 390;
    const s = svg(el, W, H, 'Seven falling curves, one for each size of model: loss against computing. Together they rest on one edge.'), g = s.group();
    const sizes = [1e8, 3e8, 1e9, 3e9, 1e10, 3e10, 1e11], at = (N) => (c) => loss22(N, c / (6 * N)), best = (c) => lowest((N) => at(N)(c), 1e6, 1e13, 300);
    const edge = []; for (let u = 18; u <= 24.001; u += 0.1) edge.push([10 ** u, at(best(10 ** u))(10 ** u)]);
    const under = row(el), say = note(el);
    let k = 2, show = false;
    const draw = () => {
      g.clear();
      const a = graph(kit, g, { x: S ? 28 : 46, y: 34, w: W - (S ? 40 : 64), h: H - 84, xs: [1e18, 1e24], ys: [1.8, 5], logx: 1, logy: 1, xt: (S ? [18, 20, 22, 24] : [18, 19, 20, 21, 22, 23, 24]).map((u) => 10 ** u), xf: ten, yt: [2, 3, 4, 5], xl: 'sums spent (each step: ten times more)', yl: 'loss (lower is better)' });
      let top = () => {};
      const N = sizes[k], f = at(N), end = f(1e24), drop = f(1e23) - end;
      if (show) {
        const pts = edge.filter(([, L]) => L <= 5), line = pts.map(([c, L], i) => `${i ? 'L' : 'M'}${a.X(c)} ${a.Y(L)}`).join('');
        g.path(`${line}V${a.floor}H${a.X(pts[0][0])}Z`, { fill: C.wash });
        top = () => g.path(line, { color: C.ink, w: 3, dash: '7 6' });
        g.text(a.X(S ? 2e18 : 1.5e19), a.Y(S ? 2.06 : 2.12), S ? 'the edge: empty below' : 'the edge: nobody gets below', { size: S ? 13 : 15, color: C.ink2, bold: true });
      }
      sizes.forEach((n, i) => i !== k && a.curve(at(n), { color: '#c9c9d0', w: 2 }));
      a.curve(f, { color: C.teal, w: 4.5 }), top();
      if (show) {
        const c = lowest((c) => f(c) - at(best(c))(c), 1e18, 1e24, 240);
        g.circle(a.X(c), a.Y(f(c)), 7, { fill: C.teal, color: C.card, w: 2 });
      }
      g.circle(a.X(1e24), a.Y(end), 6, { fill: C.teal });
      g.text(a.right, a.y + (S ? 26 : 34), `${big(N)} knobs`, { at: 'end', size: S ? 19 : 26, bold: true, color: C.teal });
      g.text(a.right, a.y + (S ? 46 : 58), `ends at loss ${deci(end)}`, { at: 'end', size: S ? 14 : 16, color: C.ink2 });
      g.text(a.right, a.y + (S ? 64 : 78), 'grey: the other six sizes', { at: 'end', size: S ? 12 : 13, color: C.muted });
      say(`<b>${big(N)} knobs.</b> ${drop < 0.03 ? 'Fast at first. Now it is stuck: more computing hardly helps.' : drop < 0.06 ? 'It is slowing down. A bigger model has gone past it.' : drop < 0.1 ? 'Still falling, a little slower now.' : 'A slow start, but it is still falling at the right end.'}`);
    };
    slider(under, { label: 'Size of the model', min: 0, max: 6, step: 1, value: k, fmt: (v) => big(sizes[v]) }, (v) => ((k = v), draw()));
    const b = button(under, 'Show the edge', () => ((show = !show), (b.textContent = show ? 'Hide the edge' : 'Show the edge'), draw()));
    draw();
  },

  'c6-two-grades': (el, kit) => {
    const { note, row, slider, small, svg } = kit, S = small(el), W = S ? 360 : 680, H = S ? 330 : 370;
    const g = svg(el, W, H, 'Two grades for a bet. The distance is a straight line that never passes 1. The surprise shoots up when the bet gets near zero.');
    const under = row(el), say = note(el);
    const draw = (p) => {
      g.clear();
      const a = graph(kit, g, { x: S ? 24 : 40, y: 40, w: W - (S ? 38 : 64), h: H - 92, xs: [0, 1], ys: [0, 5], xt: [0, 0.25, 0.5, 0.75, 1], yt: [0, 1, 2, 3, 4, 5], xl: 'the bet on the word that came, p', yl: 'the grade (lower is better)' });
      const up = -log(p), out = up > 5, X = a.X(p), Y = a.Y(min(up, 5));
      g.line(X, out ? a.y : Y, X, a.floor, { color: C.faint, w: 1.5 });
      a.curve((x) => 1 - x, { color: C.blue, w: 3, dash: '8 7' });
      a.curve((x) => -log(x), { color: C.teal, w: 3.5, from: 0.0067 });
      if (out) g.arrow(X, a.Y(4.2), X, a.y - 3, { color: C.teal, w: 3, head: 12 });
      else g.circle(X, Y, 8, { fill: C.teal, color: C.card, w: 2 });
      g.circle(X, a.Y(1 - p), 8, { fill: C.blue, color: C.card, w: 2 });
      const x = a.X(S ? 0.36 : 0.45), n = a.right, line = (y, name, v, c, dash) => {
        g.line(x, y - 6, x + 26, y - 6, { color: c, w: 3.5, dash });
        g.text(x + 36, y, name, { size: S ? 14 : 16, color: C.ink2 });
        g.text(n, y + 3, v, { at: 'end', size: S ? 24 : 32, bold: true, color: c });
      };
      line(a.Y(3.7), 'surprise', deci(up), C.teal);
      line(a.Y(2.75), 'distance', deci(1 - p, p < 0.01 ? 3 : 2), C.blue, '6 5');
      say(`Bet <b>${p < 0.01 ? p.toFixed(3) : p.toFixed(2)}</b>. Distance: ${deci(1 - p, p < 0.01 ? 3 : 2)}. Surprise: ${deci(up)}.${out ? ' Off the top of the paper.' : ''}`);
    };
    // The left half of the slider goes in factors, so that tiny bets can be reached.
    const p = (t) => (t < 0.5 ? 10 ** (-3 + 4 * t) : 0.1 + (t - 0.5) * 1.8);
    slider(under, { label: 'The bet', min: 0, max: 1, step: 0.002, value: 0.722, fmt: (t) => p(t).toFixed(p(t) < 0.01 ? 3 : 2) }, (t) => draw(p(t)));
    draw(0.5);
  },

  'c6-questions': (el, kit) => {
    const { button, dice, note, pick, play, row, small, svg } = kit, S = small(el), W = S ? 360 : 680, H = S ? 346 : 368;
    const g = svg(el, W, H, 'A tree of yes and no questions that ends at the words fish, melon, hat and phone.'), top = 30, u = S ? 25 : 28, gap = 8;
    const cols = S ? [2, 69, 136] : [10, 140, 270], bw = S ? 60 : 96, lx = S ? 234 : 420, lw = S ? 94 : 190, names = ['fish', 'melon', 'hat', 'phone'];
    // A tree: its shares, its questions [text, column, beside which leaf], and for each word the way to it.
    const T = [
      { n: [4, 2, 1, 1], q: [['fish?', 0, 0], ['melon?', 1, 1], ['hat?', 2, 2]], e: [[0, 'fish', 'yes'], [0, 1, 'no'], [1, 'melon', 'yes'], [1, 2, 'no'], [2, 'hat', 'yes'], [2, 'phone', 'no']], way: [[0], [1, 2], [1, 3, 4], [1, 3, 5]], best: 1.75 },
      { n: [2, 2, 2, 2], q: [['fish or melon?', 0, 1.5], ['fish?', 1, 0], ['hat?', 1, 2]], e: [[0, 1, 'yes'], [0, 2, 'no'], [1, 'fish', 'yes'], [1, 'melon', 'no'], [2, 'hat', 'yes'], [2, 'phone', 'no']], way: [[0, 2], [0, 3], [1, 4], [1, 5]], best: 2 },
    ];
    const btns = row(el), under = row(el), say = note(el), r = dice(10);
    let t = T[0], rounds = 0, sum = 0, last = null, stop = () => {};
    const draw = () => {
      g.clear();
      let y = top;
      const leaf = t.n.map((n) => { const h = n * u, b = { y, h, cy: y + h / 2 }; y += h + gap; return b; });
      const cy = (k) => (Number.isInteger(k) ? leaf[k].cy : (leaf[1].cy + leaf[2].cy) / 2), lit = last ? t.way[last.w] : [];
      const edge = ([a, b, word], on) => {
        const q = t.q[a], to = names.indexOf(b), y1 = cy(q[2]), y2 = to >= 0 ? leaf[to].cy : cy(t.q[b][2]), x1 = cols[q[1]], x2 = (to >= 0 ? lx : cols[t.q[b][1]]) - 2, c = on ? C.teal : C.faint, o = { color: c, w: on ? 4 : 2 };
        if (abs(y1 - y2) < 1) g.path(`M${x1 + bw} ${y1}H${x2}`, o), halo(g.text(x1 + bw + (S ? 6 : 8), y1 - 7, word, { size: 13, color: on ? C.teal : C.muted, bold: on }));
        else {
          const x = x1 + bw / 2, d = y2 > y1 ? 1 : -1, half = S && q[0].length > 8 ? 20 : 15;
          g.path(`M${x} ${y1 + d * half}V${y2}H${x2}`, o);
          halo(g.text(x - 6, y1 + d * half + d * 16 + (d < 0 ? 8 : 2), word, { at: 'end', size: 13, color: on ? C.teal : C.muted, bold: on }));
        }
      };
      t.e.forEach((e, i) => lit.includes(i) || edge(e)), t.e.forEach((e, i) => lit.includes(i) && edge(e, true));
      t.q.forEach(([w, c, k], i) => {
        const two = S && w.length > 8, on = last && t.e.some((e, j) => e[0] === i && lit.includes(j)), h = two ? 40 : 30;
        g.rect(cols[c], cy(k) - h / 2, bw + (!S && w.length > 8 ? 14 : 0), h, { fill: C.card, color: on ? C.teal : C.ink, w: on ? 3 : 1.5, r: 9 });
        if (two) g.text(cols[c] + bw / 2, cy(k) - 3, 'fish or', { at: 'middle', size: 13 }), g.text(cols[c] + bw / 2, cy(k) + 13, 'melon?', { at: 'middle', size: 13 });
        else g.text(cols[c] + bw / 2 + (!S && w.length > 8 ? 7 : 0), cy(k) + 5, w, { at: 'middle', size: 14, bold: true });
      });
      g.text(W - 2, 16, 'questions', { at: 'end', size: 12, color: C.muted });
      g.text(lx, 16, S ? 'friends' : 'what the eight friends said', { size: 12, color: C.muted });
      leaf.forEach((b, i) => {
        const on = last?.w === i, n = t.n[i], q = t.way[i].length;
        g.rect(lx, b.y, lw, b.h, { fill: on ? '#d6efec' : C.wash, color: on ? C.teal : null, w: 2.5, r: 8 });
        g.text(lx + 10, b.cy + 5, names[i], { size: S ? 14 : 16, bold: true });
        for (let k = 0; k < n; k++) g.circle(lx + lw - 14 - (k % 2) * 16, b.cy + (n > 2 ? (k > 1 ? 9 : -9) : 0), 5.5, { fill: on && last.f === k ? C.teal : C.faint });
        g.text(W - (S ? 12 : 24), b.cy + 6, q, { at: 'middle', size: S ? 17 : 20, bold: true, color: on ? C.teal : C.ink2 });
      });
      const sy = H - 46, x0 = S ? 20 : 60, sw = W - 2 * x0, X = (v) => x0 + ((v - 1) / 2) * sw;
      g.line(x0, sy, x0 + sw, sy, { color: C.faint });
      for (const v of [1, 2, 3]) if (abs(v - t.best) > 0.01) g.line(X(v), sy - 4, X(v), sy + 4, { color: C.faint }), g.text(X(v), sy + 20, v, { at: 'middle', size: 13, color: C.muted });
      g.line(X(t.best), sy - 10, X(t.best), sy + 10, { color: C.ink, w: 3 });
      g.text(X(t.best), sy + 26, t.best, { at: 'middle', size: 14, bold: true });
      g.text(x0 + sw, H - 2, 'average number of questions', { at: 'end', size: 12, color: C.muted });
      if (rounds) g.circle(X(sum / rounds), sy, 8, { fill: C.teal, color: C.card, w: 2 });
    };
    const ask = () => { let k = Math.floor(r() * 8), w = 0; while (k >= t.n[w]) k -= t.n[w++]; last = { w, f: k }; rounds++; sum += t.way[w].length; };
    const tell = () => say(rounds ? `${rounds === 1 || last ? `The friend said <b>${names[last.w]}</b>: ${t.way[last.w].length} question${t.way[last.w].length > 1 ? 's' : ''}. ` : ''}Rounds: ${rounds}. Average: <b>${deci(sum / rounds)}</b> questions.` : 'Each grey dot is one friend. Play a round: one friend is picked in secret.');
    button(btns, 'Play one round', () => (stop(), ask(), draw(), tell()));
    button(btns, 'Play 200', () => {
      stop();
      const from = rounds;
      stop = play(1800, (k) => { while (rounds < from + round(200 * k)) ask(); if (last) draw(), tell(); });
    });
    pick(under, ['Friends 4, 2, 1, 1', 'Friends 2, 2, 2, 2'], (k) => (stop(), (t = T[k]), (rounds = sum = 0), (last = null), draw(), tell()));
    draw(), tell();
    return () => stop();
  },

  'c6-kl-bars': (el, kit) => {
    const { button, note, row, small, svg } = kit, S = small(el), W = S ? 360 : 680, H = S ? 384 : 410;
    const s = svg(el, W, H, 'Four words. Grey bars show the true chances, teal bars show the bets of the machine. Below, the cost: a grey floor and a red extra.'), g = s.group();
    const under = row(el), say = note(el), truth = [1 / 2, 1 / 4, 1 / 8, 1 / 8], names = ['fish', 'melon', 'hat', 'phone'], base = S ? 226 : 246, tall = base - 36, low = 0.02;
    const bar = S ? 30 : 46, cx = (i) => (W / 4) * (i + 0.5), Y = (v) => base - v * tall * 1.02;
    let q = [0.25, 0.25, 0.25, 0.25];
    const set = (i, v) => {
      v = clamp(v, low, 1 - 3 * low);
      const o = [0, 1, 2, 3].filter((j) => j !== i), n = q.slice(), sum = o.reduce((a, j) => a + q[j] - low, 0) || 1e-9;
      n[i] = v; // the other three share what is left, in the proportions they had
      for (const j of o) n[j] = low + ((q[j] - low + 1e-6) / (sum + 3e-6)) * (1 - v - 3 * low);
      q = n, draw();
    };
    const hold = names.map((n, i) => handle(s, `the bet on ${n}`, (x, y) => set(i, (base - y) / (tall * 1.02))));
    const draw = () => {
      g.clear();
      const say2 = (x, y, c, t) => (g.rect(x, y - 11, 13, 13, { fill: c, r: 3 }), g.text(x + 19, y, t, { size: 13, color: C.ink2 }));
      say2(4, 16, C.faint, 'the true chance'), say2(S ? 136 : 160, 16, C.teal, S ? 'its bet: drag it' : "the machine's bet: drag it up or down");
      g.line(0, base, W, base, { color: C.faint, w: 1.5 });
      names.forEach((n, i) => {
        const x = cx(i);
        g.rect(x - bar - 2, Y(truth[i]), bar, base - Y(truth[i]), { fill: C.faint, r: 4 });
        g.rect(x + 2, Y(q[i]), bar, base - Y(q[i]), { fill: C.teal, r: 4 });
        g.text(x - bar / 2 - 2, Y(truth[i]) - 7, ['½', '¼', '⅛', '⅛'][i], { at: 'middle', size: 15, color: C.muted });
        g.circle(x + 2 + bar / 2, Y(q[i]), 9, { fill: C.card, color: C.teal, w: 3 });
        g.text(x + 2 + bar / 2, Y(q[i]) - 15, exact(q[i]), { at: 'middle', size: 13, bold: true, color: C.teal });
        g.text(x, base + 20, n, { at: 'middle', size: 15, bold: true });
        hold[i](x + 2 + bar / 2, Y(q[i]), q[i].toFixed(2));
      });
      const pay = -truth.reduce((a, p, i) => a + p * Math.log2(q[i]), 0), extra = max(0, pay - 1.75), y = base + (S ? 78 : 84), h = 34, k = (W - 4) / 5;
      g.text(0, y - 13, `You pay ${exact(pay)} bits for each word`, { size: S ? 16 : 18, bold: true });
      g.rect(0, y, 1.75 * k + (extra * k > 4 ? 6 : 0), h, { fill: C.faint, r: 6 });
      if (extra * k > 0.8) g.rect(1.75 * k, y, extra * k, h, { fill: C.red, r: extra * k > 12 ? 5 : 1 });
      g.line(1.75 * k, y - 6, 1.75 * k, y + h + 6, { color: C.ink, w: 2 });
      g.text(1.75 * k - 8, y + 22, S ? 'floor 1.75' : 'the floor: 1.75', { at: 'end', size: 14, bold: true });
      g.text(1.75 * k + 8, y + h + 20, extra < 0.005 ? 'no extra: the bets are the truth' : `extra (KL): ${exact(extra)}`, { size: 15, bold: true, color: extra < 0.005 ? C.teal : C.red });
      say(`You pay <b>${exact(pay)}</b> bits = 1.75 + <b>${exact(extra)}</b>`);
    };
    const go = (v) => () => ((q = v.slice()), draw());
    button(under, 'All equal', go([1 / 4, 1 / 4, 1 / 4, 1 / 4])), button(under, 'Loves phones', go([1 / 8, 1 / 8, 1 / 4, 1 / 2])), button(under, 'Copy the truth', go(truth));
    draw();
  },

  'c6-stretch': (el, kit) => {
    const { note, pick, row, slider, small, svg } = kit, S = small(el), W = S ? 360 : 680, H = S ? 340 : 390, g = svg(el, W, H, 'Five dots of a rule, on paper that can be stretched from ordinary to log-log.');
    const top = row(el), under = row(el), say = note(el), xs = [1, 10, 100, 1000, 10000], yt = [4, 3, 2, 1, 0.5, 0.2, 0.1];
    let t = 0, b = -0.2, kind = 0;
    const rules = [(x) => 3 * x ** b, (x) => 3 - 0.00025 * x, (x) => 3 * 2 ** (-x / 2000)];
    const draw = () => {
      g.clear();
      const x0 = S ? 32 : 46, y0 = 34, w = W - x0 - (S ? 22 : 30), h = H - 90, f = rules[kind], mix = (a, b) => a + (b - a) * t;
      const X = (x) => x0 + w * mix(x / 1e4, lg(x) / 4), Y = (y) => y0 + h * (1 - mix(y / 4, (lg(y) + 1.1) / (lg(4) + 1.1)));
      let right = Infinity;
      for (const v of xs.slice().reverse()) { // from the right, and only where there is room for the number
        g.line(X(v), y0, X(v), y0 + h, { color: C.line, w: 1 });
        if (right - X(v) > (v > 99 ? 48 : 34)) g.text(X(v), y0 + h + 18, comma(v), { at: 'middle', size: 12, color: C.muted }), (right = X(v));
      }
      let above = -Infinity;
      for (const v of t < 0.3 ? [4, 3, 2, 1] : yt) { g.line(x0, Y(v), x0 + w, Y(v), { color: C.line, w: 1 }); if (Y(v) - above > 15) g.text(x0 - 8, Y(v) + 4, v, { at: 'end', size: 12, color: C.muted }), (above = Y(v)); }
      g.path(`M${x0} ${y0}V${y0 + h}H${x0 + w}`, { color: C.faint, w: 1.5 });
      g.text(4, 16, 'y', { size: 14, math: true }), g.text(x0 + w, y0 + h + 40, t > 0.98 ? 'x, stretched: each step is ten times more' : 'x', { at: 'end', size: 13, color: C.ink2 });
      const P = xs.map((x) => [X(x), Y(f(x))]);
      g.line(...P[0], ...P[4], { color: C.amber, w: 2, dash: '3 7' }); // a ruler from the first dot to the last
      let d = ''; for (let k = 0; k <= 300; k++) { const u = 10 ** (4 * k / 300); d += `${k ? 'L' : 'M'}${X(u).toFixed(1)} ${Y(f(u)).toFixed(1)}`; }
      g.path(d, { color: C.ink, w: 3 });
      P.forEach(([x, y]) => g.circle(x, y, 7, { fill: C.teal, color: C.card, w: 2 }));
      if (t > 0.98 && !kind) {
        const [x1, y1] = P[1], [x2, y2] = P[2], yy = y1 + 0;
        g.path(`M${x1 + 9} ${yy}H${x2}V${y2 - 9}`, { color: C.teal, w: 2.5 });
        g.text((x1 + x2) / 2 + 4, yy - 8, '1 step right', { at: 'middle', size: 13, color: C.teal, bold: true });
        g.text(x2 + 8, (yy + y2) / 2 + 2, `${deci(-b)} down`, { size: 13, color: C.teal, bold: true });
      }
      const off = max(...P.map(([x, y]) => abs(y - (P[0][1] + ((x - P[0][0]) / (P[4][0] - P[0][0])) * (P[4][1] - P[0][1])))));
      halo(g.text(x0 + w, 16, off < 1 ? 'on the ruler: straight' : 'the ruler is straight, the dots are not', { at: 'end', size: S ? 13 : 15, bold: true, color: off < 1 ? C.teal : C.amber }));
      say(t < 0.02 ? (kind === 1 ? 'Ordinary paper. This rule is straight here already.' : 'Ordinary paper: four of the five dots hide in one corner.') : t < 0.98 ? 'Stretching...' : [`Stretched: a straight line. Its slope is the power, <b>${deci(b)}</b>.`, 'Stretched: it bends down. Taking away the same amount is not a power law.', 'Stretched: it bends down hard. Halving again and again is not a power law.'][kind]);
    };
    pick(top, ['Power law', 'Falls by the same amount', 'Halves again and again'], (k) => ((kind = k), (pow.el.style.visibility = k ? 'hidden' : ''), draw()));
    slider(under, { label: 'Stretch', min: 0, max: 1, step: 0.01, value: 0, fmt: (v) => (v < 0.01 ? 'none' : v > 0.99 ? 'full' : v.toFixed(2)) }, (v) => ((t = v), draw()));
    const pow = slider(under, { label: 'Power b', min: -0.35, max: -0.05, step: 0.01, value: b, fmt: (v) => deci(v) }, (v) => ((b = v), draw()));
    draw();
  },

  'c6-three-laws': (el, kit) => {
    const { button, html, note, play, small, svg } = kit, S = small(el), W = S ? 360 : 220, H = S ? 200 : 262, stops = [];
    const grid = html('div'); grid.style.cssText = `display:grid;gap:${S ? 22 : 12}px;grid-template-columns:${S ? '1fr' : 'repeat(3,1fr)'}`; el.append(grid);
    const say = note(el, 'Three things you can turn up. Each line falls by its own share for every factor of ten.');
    [
      { name: 'reading', unit: 'tokens read', a: 0.095, f: (D) => (5.4e13 / D) ** 0.095, xs: [2e7, 2.3e10], xt: [1e8, 1e9, 1e10], xf: ten },
      { name: 'knobs', unit: 'number of knobs', a: 0.076, f: (N) => (8.8e13 / N) ** 0.076, xs: [1e5, 1.5e9], xt: [1e5, 1e6, 1e7, 1e8, 1e9], xf: ten },
      { name: 'computing', unit: 'petaflop-days', a: 0.05, f: (c) => (3.1e8 / c) ** 0.05, xs: [1e-3, 10], xt: [1e-3, 1e-2, 0.1, 1, 10], xf: String },
    ].forEach((law, i) => {
      const box = html('div'); grid.append(box);
      const g = svg(box, W, H, `Loss against ${law.unit}: a straight falling line on log-log paper.`), start = law.xt[i ? 1 : 0];
      let from = null, x = start, stop = () => {};
      const draw = () => {
        g.clear();
        const a = graph(kit, g, { x: 24, y: S ? 34 : 44, w: W - 44, h: H - (S ? 82 : 96), xs: law.xs, ys: [1.8, 5], logx: 1, logy: 1, xt: law.xt, xf: law.xf, yt: [2, 3, 4, 5], xl: law.unit });
        g.text(0, 18, law.name, { size: 18, bold: true });
        g.text(W - 4, 18, `slope ${deci(-law.a, 3)}`, { at: 'end', size: 13, color: C.muted });
        a.curve(law.f, { color: C.ink, w: 3 });
        const X = a.X(x), Y = a.Y(law.f(x));
        if (from) {
          const X0 = a.X(from), Y0 = a.Y(law.f(from));
          g.circle(X0, Y0, 5, { fill: C.card, color: C.teal, w: 2.5 });
          g.path(`M${X0 + 7} ${Y0}H${X}V${Y - 9}`, { color: C.teal, w: 2.5 });
          halo(g.text(min(X + 8, W - 4), Y0 - 9, `× ${deci(10 ** -law.a)}`, { at: X > W - 60 ? 'end' : 'middle', size: 17, bold: true, color: C.teal }));
        }
        g.circle(X, Y, 8, { fill: C.teal, color: C.card, w: 2 });
        halo(g.text(from ? X - 6 : X + 8, from ? Y + 24 : Y - 12, `loss ${deci(law.f(x))}`, { at: from ? 'end' : 'start', size: 14, bold: true }));
      };
      const last = () => x * 10 > law.xs[1] * 1.001;
      const b = button(box, `${law.name[0].toUpperCase() + law.name.slice(1)} × 10`, () => {
        stop();
        if (last()) return (x = start), (from = null), (b.textContent = b.dataset.t), draw(), say(`${law.name[0].toUpperCase() + law.name.slice(1)}: back at the start.`);
        const a = x; from = a;
        stop = play(500, (k) => ((x = a * 10 ** k), draw()), () => { draw(); b.textContent = last() ? 'Start again' : b.dataset.t; });
        say(`Ten times more ${law.name}: <b>${deci(10 ** -law.a)}</b> of the loss is left. (${deci(law.f(a))} became ${deci(law.f(a * 10))}.)`);
      });
      b.dataset.t = b.textContent, (b.style.marginTop = '6px');
      stops.push(() => stop()), draw();
    });
    const src = html('p', '', 'Lines: the published fits of Kaplan and others, 2020. Loss in nats per token.'); src.style.cssText = `font-size:13px;color:${C.muted};margin:10px 0 0`; el.append(src);
    return () => stops.forEach((f) => f());
  },

  'c6-count-sums': (el, kit) => {
    const { button, note, pick, play, row, small, svg } = kit, S = small(el), W = S ? 360 : 680, H = S ? 430 : 300, g = svg(el, W, H, 'A small layer of a network, and lamps that count every multiplication and addition on the way forward and back.');
    const btns = row(el), under = row(el), say = note(el), sizes = [[3, 2], [4, 4], [6, 8]];
    let [a, b] = sizes[0], step = 1, k = 1, stop = () => {}; // step 1: forward, 2: blame back, 3: slopes. k: how much of the last one is done
    const rows = [['forward', C.teal], ['blame back', C.red], ['slope of each knob', C.blue]];
    const draw = () => {
      g.clear();
      const n = a * b, w = S ? 330 : 260, h = S ? 150 : 240, x0 = S ? 26 : 34, y0 = S ? 32 : 36, x1 = x0 + w - 40, sp = (m) => (i) => y0 + h * ((i + 0.5) / m), yi = sp(a), yo = sp(b), r = n > 20 ? 8 : 12;
      const lit = (s, i) => step > s || (step === s && i < round(k * n));
      g.text(x0, 16, 'in', { at: 'middle', size: 13, color: C.muted }), g.text(x1, 16, 'out', { at: 'middle', size: 13, color: C.muted });
      for (let j = 0, i = 0; j < b; j++) for (let m = 0; m < a; m++, i++) {
        const c = step >= 2 && lit(2, step === 2 ? n - 1 - i : 0) ? C.red : lit(1, i) ? C.teal : '#d4d4d8', back = c === C.red;
        g.line(x0 + r, yi(m), x1 - r, yo(j), { color: c, w: c === '#d4d4d8' ? 2 : n > 20 ? 2 : 3.5, opacity: back && step === 3 ? 0.35 : 1 });
      }
      if (step === 3) for (let j = 0, i = 0; j < b; j++) for (let m = 0; m < a; m++, i++) if (lit(3, i)) { // the tags stand where the lines have spread out
        const t = n > 20 ? 0.16 + 0.085 * j : 0.24 + 0.13 * j, q = n > 20 ? 6 : 11;
        g.rect(x0 + (x1 - x0) * t - q / 2, yi(m) + (yo(j) - yi(m)) * t - q / 2, q, q, { fill: C.blue, r: 2, color: C.card, w: 1 });
      }
      for (let m = 0; m < a; m++) g.circle(x0, yi(m), r, { fill: C.ink });
      for (let j = 0; j < b; j++) g.circle(x1, yo(j), r, { fill: C.ink });
      if (step === 1 || step === 2) step === 1 ? g.arrow(x0 + 20, y0 + h + 4, x1 - 20, y0 + h + 4, { color: C.teal, w: 3 }) : g.arrow(x1 - 20, y0 + h + 4, x0 + 20, y0 + h + 4, { color: C.red, w: 3 });
      // The lamps: for each job one row of multiplications and one of additions.
      const X = S ? 0 : 340, wid = W - X, top = S ? 208 : 26, rh = S ? 72 : 84, room = wid - 104, per = n > 20 ? n / 2 : n, d = min(26, room / per);
      rows.forEach(([name, c], s) => {
        const y = top + s * rh, done = (i) => lit(s + 1, i);
        g.text(X, y + 4, name, { size: 15, bold: true, color: step > s ? c : C.muted });
        for (const [q, sign] of [[0, '×'], [1, '+']]) {
          const yy = y + 21 + q * 23;
          g.text(X, yy + 5, sign, { size: 16, color: C.muted });
          for (let i = 0; i < n; i++) g.circle(X + 24 + (i % per) * d + d / 2 - 4, yy + (n > 20 ? (i < per ? -4.5 : 4.5) : 0), min(9, d * 0.38), { fill: done(i) ? c : '#e4e4e7' });
        }
        if (step > s + 1 || (step === s + 1 && k === 1)) g.text(W, y + 37, '2', { at: 'end', size: 28, bold: true, color: c }), g.text(W, y + 53, 'per knob', { at: 'end', size: 12, color: C.muted });
      });
      const sums = 2 * n * max(0, step - 1) + (step ? 2 * round(k * n) : 0);
      say(step ? `Sums so far: <b>${sums}</b>. Knobs: ${n}.${k === 1 ? ` Per knob: <b>${sums / n}</b>.${step === 1 ? ' Now press Back.' : ''}` : ''}` : `${n} lines, ${n} knobs. No sums yet. Press Forward.`);
    };
    const run = (s, then) => { step = s; stop = play(1300, (e, t) => ((k = t ?? 1), draw()), () => ((k = 1), draw(), then?.())); };
    const lock = () => (back.disabled = step < 1);
    const fwd = button(btns, 'Forward', () => (stop(), run(1), lock())), back = button(btns, 'Back', () => (stop(), run(2, () => run(3))));
    pick(under, sizes.map(([p, q]) => `${p} in, ${q} out`), (i) => (stop(), ([a, b] = sizes[i]), (step = 1), (k = 1), draw(), lock()));
    draw(), lock();
    return () => stop();
  },

  'c6-envelope': (el, kit) => {
    const { button, note, pick, play, row, small, svg } = kit, S = small(el), W = S ? 360 : 680, H = S ? 570 : 340;
    const s = svg(el, W, H, 'Left: for one amount of money, loss against size is a valley. Right: the lowest points for each amount of money lie on a straight line.'), g = s.group();
    const top = row(el), under = row(el), say = note(el), money = [25, 100, 400, 1600, 6400], f = (N, c) => 1 + 1 / N + (4 * N) / c, got = new Set([25]);
    let c = 100, N = 1, stop = () => {};
    const L = { x: S ? 34 : 38, y: 36, w: S ? 310 : 300, h: S ? 190 : 240 }, R = { x: S ? 40 : 400, y: S ? 322 : 36, w: S ? 304 : 262, h: S ? 190 : 240 };
    let a;
    const top3 = () => min(100, (2 + sqrt(4 - 16 / c)) * (c / 8)); // no further than where the curve leaves the paper
    const hold = handle(s, 'the size of the model', (x) => (stop(), (N = clamp(a.ix(x), 1, top3())), draw()), true);
    const draw = () => {
      const best = sqrt(c) / 2, hit = f(N, c) - 1 <= (4 / sqrt(c)) * 1.02;
      if (hit) got.add(c);
      g.clear();
      a = graph(kit, g, { ...L, xs: [0.8, 110], ys: [1, 3], logx: 1, xt: [1, 10, 100], yt: [1, 1.5, 2, 2.5, 3], xl: 'knobs N', yl: `loss, when you spend ${comma(c)}` });
      a.curve((n) => 1 + 1 / n, { color: C.blue, w: 2, dash: '2 6' }), a.curve((n) => 1 + (4 * n) / c, { color: C.red, w: 2, dash: '7 6' });
      a.curve((n) => f(n, c), { color: C.ink, w: 3.5 });
      for (const [x, t, c, dash] of [[0, 'too small', C.blue, '2 6'], [120, 'read too little', C.red, '7 6']]) g.line(a.x + x, a.floor + 54, a.x + x + 24, a.floor + 54, { color: c, w: 2.5, dash }), g.text(a.x + x + 31, a.floor + 58, t, { size: 13, color: c, bold: true });
      const X = a.X(N), Y = a.Y(min(3, f(N, c)));
      grip(g, X, Y, C.teal), hold(X, Y, `N ${N.toFixed(1)}, loss ${f(N, c).toFixed(2)}`);
      g.text(a.right, 24, deci(f(N, c)), { at: 'end', size: 22, bold: true, color: hit ? C.teal : C.ink });
      const b = graph(kit, g, { ...R, xs: [16, 1e4], ys: [0.035, 1.1], logx: 1, logy: 1, xt: S ? [25, 100, 400, 1600, 6400] : money, xf: comma, yt: [0.05, 0.1, 0.2, 0.4, 0.8], xl: 'money C, stretched', yl: 'the edge: lowest loss above the floor' });
      if (got.size > 2) b.curve((m) => 4 / sqrt(m), { color: C.teal, w: 2.5, dash: '7 6' }), halo(g.text(b.X(150), b.Y(0.62), 'straight: slope −½', { size: 15, bold: true, color: C.teal }));
      for (const m of money) got.has(m) ? g.circle(b.X(m), b.Y(4 / sqrt(m)), 8, { fill: C.teal, color: C.card, w: 2 }) : g.circle(b.X(m), b.Y(4 / sqrt(m)), 7, { fill: C.card, color: C.line, w: 2 });
      say(`N = ${N < 10 ? +N.toFixed(1) : round(N)}, so it reads ${+(c / N).toPrecision(2)}. Loss <b>${deci(f(N, c))}</b>. ${hit ? (got.size === 5 ? 'All five found. Four times the money, half of what is left.' : 'The bottom. That is one dot of the edge. Now other money.') : N < best ? 'Too small. Make it bigger.' : 'Too big, no money left for reading.'}`);
    };
    pick(top, money.map((m) => `Spend ${comma(m)}`), (k) => (stop(), (c = money[k]), (N = 1), draw()), 1);
    button(under, 'Find the bottom', () => { stop(); const from = N, to = sqrt(c) / 2; stop = play(900, (k) => ((N = from * (to / from) ** k), draw())); });
    draw();
    return () => stop();
  },

  'c6-valleys': (el, kit) => {
    const { note, row, slider, small, svg } = kit, S = small(el), W = S ? 360 : 680, H = S ? 430 : 450, g = svg(el, W, H, 'Five valleys, one for each bill. Their lowest points move to bigger models and more reading by equal steps.');
    const under = row(el), say = note(el), bills = [1e20, 1e21, 1e22, 1e23, 1e24], tint = ['#b9e3de', '#8ecfc8', '#5cb8ae', '#2a9d92', '#0b6e66'], f = (c) => (N) => loss24(N, c / (6 * N));
    const best = bills.map((c) => lowest(f(c), 1e7, 1e13, 4000));
    const draw = (k) => {
      g.clear();
      const a = graph(kit, g, { x: S ? 38 : 46, y: 36, w: W - (S ? 54 : 70), h: H - (S ? 180 : 184), xs: [1e8, 1e12], ys: [1.95, 3.3], logx: 1, xt: [1e8, 1e9, 1e10, 1e11, 1e12], xf: (v) => ({ 8: '100 million', 9: '1 billion', 10: '10 billion', 11: '100 billion', 12: '1 trillion' })[round(lg(v))].replace(S ? ' million' : /$^/, ' M').replace(S ? ' billion' : /$^/, ' B').replace(S ? ' trillion' : /$^/, ' T'), yt: [2, 2.25, 2.5, 2.75, 3, 3.25], yl: 'loss' });
      g.text(a.right, a.y - 14, S ? 'one curve = one bill' : 'one curve = one bill, spent at different sizes', { at: 'end', size: 13, color: C.muted });
      const y2 = a.floor + (S ? 74 : 80), xd = (D) => a.X(D / 20); // the reading ruler is set so that 20 tokens per knob is straight down
      const down = (i, o) => { // from the valley to its reading, with a gap for the numbers of the axis
        const N = best[i], x = a.X(N), e = xd(bills[i] / (6 * N));
        g.line(x, a.Y(f(bills[i])(N)), x, a.floor, o), g.line(x + (e - x) * 0.3, a.floor + 26, e, y2, o);
      };
      best.forEach((N, i) => i !== k && down(i, { color: C.line, w: 1.5 }));
      down(k, { color: C.teal, w: 2, dash: '5 5' });
      bills.forEach((c, i) => i !== k && a.curve(f(c), { color: tint[i], w: 2 }));
      a.curve(f(bills[k]), { color: C.teal, w: 4.5 });
      best.forEach((N, i) => i !== k && g.circle(a.X(N), a.Y(f(bills[i])(N)), 5, { fill: C.card, color: tint[i], w: 2.5 }));
      g.circle(a.X(best[k]), a.Y(f(bills[k])(best[k])), 8, { fill: C.teal, color: C.card, w: 2 });
      halo(g.text(a.right, a.floor + 36, 'knobs', { at: 'end', size: 13, bold: true, color: C.ink2 }));
      g.line(a.x, y2, a.right, y2, { color: C.faint, w: 1.5 });
      halo(g.text(a.right, y2 + 42, 'tokens read', { at: 'end', size: 13, bold: true, color: C.ink2 }));
      for (const D of [1e10, 1e11, 1e12, 1e13]) g.line(xd(D), y2 - 3, xd(D), y2 + 3, { color: C.faint, w: 1 }), g.text(xd(D), y2 + 24, { 10: '10 billion', 11: '100 billion', 12: '1 trillion', 13: '10 trillion' }[round(lg(D))].replace(S ? ' billion' : /$^/, ' B').replace(S ? ' trillion' : /$^/, ' T'), { at: 'middle', size: 12, color: C.muted });
      best.forEach((N, i) => g.circle(xd(bills[i] / (6 * N)), y2, i === k ? 8 : 5, { fill: i === k ? C.teal : C.card, color: i === k ? C.card : tint[i], w: 2.5 }));
      const N = best[k], D = bills[k] / (6 * N);
      g.text(a.x, H - 6, k ? `Bill × 10: knobs × ${deci(N / best[k - 1], 1)}, reading × ${deci(D / (bills[k - 1] / (6 * best[k - 1])), 1)}` : 'Move the bill up: both dots step right together', { size: S ? 14 : 16, bold: true, color: C.teal });
      say(`A bill of ${sci(bills[k]).replace('1 × ', '')} sums. Best: <b>${big(N)} knobs</b>, reads <b>${big(D)} tokens</b>. That is ${round(D / N)} per knob.`);
    };
    slider(under, { label: 'The bill', min: 0, max: 4, step: 1, value: 2, fmt: (v) => `${ten(bills[v])} sums` }, draw);
    const src = kit.html('p', '', 'Drawn from a formula refitted to those runs in 2024 (Besiroglu and others).'); src.style.cssText = `font-size:13px;color:${C.muted};margin:10px 0 0 !important`; el.append(src);
    draw(2);
  },

  'c6-parts': (el, kit) => {
    const { button, note, row, small, svg } = kit, S = small(el), W = S ? 360 : 680, H = S ? 380 : 380, g = svg(el, W, H, 'The loss as a stack of three blocks: the floor, too small, and read too little.');
    const one = row(el), two = row(el), say = note(el);
    let N = 280e9, D = 300e9, was = null;
    const draw = () => {
      g.clear();
      const L = loss22(N, D), hi = [2.4, 3, 4, 5.2].find((t) => t >= max(L, was ? loss22(was[0], was[1]) : 0) + 0.02), x0 = S ? 30 : 46, y0 = S ? 78 : 30, h = H - y0 - 34, Y = (v) => y0 + h * (1 - (v - 1.6) / (hi - 1.6)), bw = S ? 78 : 120;
      for (let v = 1.6; v <= hi + 0.001; v += hi > 3 ? 0.4 : 0.2) g.line(x0, Y(v), S ? W : 505, Y(v), { color: C.line, w: 1 }), g.text(x0 - 6, Y(v) + 4, v.toFixed(1), { at: 'end', size: 12, color: C.muted });
      const stack = (x, n, d, pale) => {
        const e = 1.69, a = e + F22.size(n), b = a + F22.read(d), o = { r: 2, opacity: pale ? 0.32 : 1 };
        g.rect(x, Y(e), bw, y0 + h - Y(e), { ...o, fill: C.faint }), g.rect(x, Y(a), bw, Y(e) - Y(a), { ...o, fill: C.blue }), g.rect(x, Y(b), bw, Y(a) - Y(b), { ...o, fill: C.red });
        const z = y0 + h - 9; // the floor block is cut: it goes on down to zero
        g.path(`M${x - 4} ${z}l${(bw + 8) / 6} -5l${(bw + 8) / 6} 10l${(bw + 8) / 6} -10l${(bw + 8) / 6} 10l${(bw + 8) / 6} -10l${(bw + 8) / 6} 5`, { color: C.card, w: 4 });
        return [e, a, b];
      };
      const xa = x0 + (S ? 8 : 22), xb = was ? xa + bw + (S ? 12 : 26) : xa + (S ? 30 : 60);
      if (was) stack(xa, was[0], was[1], true), g.text(xa + bw / 2, H - 14, 'before', { at: 'middle', size: 13, color: C.muted });
      const [e, a, b] = stack(xb, N, D);
      g.text(xb + bw / 2, H - 14, 'now', { at: 'middle', size: 13, bold: true });
      const lx = xb + bw + 12, ys = [min(y0 + h - 24, (Y(e) + y0 + h) / 2 - 4), (Y(a) + Y(e)) / 2 + 5, (Y(b) + Y(a)) / 2 + 5], step = S ? 40 : 24;
      ys[0] = max(ys[0], ys[1] + step * 0.8), (ys[2] = min(ys[2], ys[1] - step));
      if (ys[0] > y0 + h - 4) { const d = ys[0] - (y0 + h - 4); ys[0] -= d; ys[1] = min(ys[1], ys[0] - step * 0.8); ys[2] = min(ys[2], ys[1] - step); }
      [['floor', '1.69', C.ink2], ['too small', F22.size(N).toFixed(3), C.blue], ['read too little', F22.read(D).toFixed(3), C.red]].forEach(([t, v, c], i) => {
        if (S && i) halo(g.text(lx, ys[i] - 8, t, { size: 13, color: c })), halo(g.text(lx, ys[i] + 9, v, { size: 16, bold: true, color: c }));
        else halo(g.text(lx, ys[i], `${t}  ${v}`, { size: S ? 14 : 16, bold: true, color: c }));
      });
      const bill = (6 * N * D) / PFDAY, bt = bill > 1e6 ? big(bill) : bill < 10 ? String(+bill.toPrecision(2)) : comma(+bill.toPrecision(3));
      if (S) g.text(0, 24, `loss ${L.toFixed(3)}`, { size: 24, bold: true }), g.text(0, 48, `${big(N)} knobs, read ${big(D)}`, { size: 13, color: C.ink2 }), g.text(W, 18, 'bill', { at: 'end', size: 12, color: C.muted }), g.text(W, 34, bt, { at: 'end', size: 15, bold: true });
      else {
        const x = 540, put = (y, t, v, z = 20) => (g.text(x, y, t, { size: 13, color: C.muted }), g.text(x, y + z + 4, v, { size: z, bold: true }));
        put(48, 'loss', L.toFixed(3), 32), put(124, 'knobs', big(N), 19), put(186, 'tokens read', big(D), 19), put(248, 'the bill', bt, 19), g.text(x, 290, 'petaflop-days', { size: 13, color: C.muted });
      }
    };
    const go = (n, d, name) => () => {
      const L0 = loss22(N, D), b0 = N * D;
      was = [N, D], (N = clamp(n(N), 1e8, 1e13)), (D = clamp(d(D), 1e9, 1e15));
      const gain = L0 - loss22(N, D), r = (N * D) / b0;
      const step = name.length > 10, whole = [2, 0.5].some((v) => abs(r / v - 1) < 0.01);
      draw(), say(step && !whole ? 'That is as far as this picture goes.' : was[0] === N && was[1] === D ? `This is ${name}. Nothing changed.` : `<b>${name}</b>: ${abs(gain).toFixed(3)} ${gain > 0 ? 'better' : 'worse'}. ${r > 1.99 && r < 2.01 ? 'Twice the bill.' : r > 0.49 && r < 0.51 ? 'Half the bill.' : `The bill: × ${+r.toPrecision(2)}.`}`);
    };
    const same = (v) => v, X2 = (v) => v * 2, H2 = (v) => v / 2;
    button(one, 'Knobs × 2', go(X2, same, 'Twice the knobs')), button(one, 'Knobs ÷ 2', go(H2, same, 'Half the knobs')), button(one, 'Reading × 2', go(same, X2, 'Twice the reading')), button(one, 'Reading ÷ 2', go(same, H2, 'Half the reading'));
    for (const [n, a, b] of [['Gopher', 280e9, 300e9], ['Chinchilla', 70e9, 1.4e12], ['GPT-3', 175e9, 300e9]]) button(two, n, go(() => a, () => b, n));
    draw(), say('This is Gopher. The red block is almost five times as tall as the blue one. So what would you double?');
  },

  'c6-find-floor': (el, kit) => {
    const { note, row, slider, small, svg } = kit, S = small(el), W = S ? 360 : 680, H = S ? 340 : 380, g = svg(el, W, H, 'Seven dots on log-log paper. When the right floor is taken away, they lie on a straight line.');
    const under = row(el), say = note(el), xs = [0, 1, 2, 3, 4, 5, 6].map((k) => 10 ** k), L = (x) => 2 + 0.8 * x ** -0.25;
    const draw = (F) => {
      g.clear();
      const a = graph(kit, g, { x: S ? 38 : 52, y: 34, w: W - (S ? 56 : 80), h: H - 86, xs: [0.7, 1.5e6], ys: [0.015, 4], logx: 1, logy: 1, xt: S ? [1, 100, 1e4, 1e6] : xs, xf: (v) => (v >= 1e6 ? '1 million' : comma(v)), yt: [0.03, 0.1, 0.3, 1, 3], xl: 'computing', yl: 'loss minus your floor' });
      const y0 = L(1) - F, m = lg((L(10) - F) / y0), line = (x) => y0 * x ** m;
      a.curve(line, { color: C.amber, w: 2.5, dash: '3 7' });
      const good = abs(F - 2) < 0.0051, pts = xs.map((x) => [a.X(x), L(x) - F > 0.0155 ? a.Y(L(x) - F) : null]);
      g.path(pts.filter((p) => p[1] != null).map((p, i) => `${i ? 'L' : 'M'}${p[0]} ${p[1]}`).join(''), { color: good ? C.teal : C.ink, w: 3 });
      pts.forEach(([x, y]) => (y != null ? g.circle(x, y, 7, { fill: good ? C.teal : C.ink, color: C.card, w: 2 }) : g.path(`M${x - 8} ${a.floor - 14}h16l-8 13z`, { fill: C.red })));
      if (!good && F < 2) { const y = a.Y(line(1e6)); halo(g.text(a.right, clamp(y + 24, 0, a.floor - 8), 'the ruler', { at: 'end', size: 13, bold: true, color: C.amber })); }
      g.text(a.x + 14, a.floor - 14, good ? 'straight: this is the floor' : F < 2 ? 'leaves the ruler: floor too low' : 'dives: floor too high', { size: S ? 15 : 18, bold: true, color: good ? C.teal : C.red });
      say(good ? `Floor <b>${F.toFixed(2)}</b>: all seven on one line. Slope ${deci(-0.25)}. This is the real floor.` : F < 2 ? `Floor <b>${F.toFixed(2)}</b>: the dots flatten out and leave the ruler. The real floor is higher.` : `Floor <b>${F.toFixed(2)}</b>: the dots dive under the ruler. You took away too much.${pts.some((p) => p[1] == null) ? ' The red marks have fallen off the paper.' : ''}`);
    };
    slider(under, { label: 'The floor you subtract', min: 0, max: 2.03, step: 0.01, value: 1.5, fmt: (v) => v.toFixed(2) }, draw);
    const src = kit.html('p', '', 'Made-up numbers.'); src.style.cssText = `font-size:13px;color:${C.muted};margin:10px 0 0`; el.append(src);
    draw(1.5);
  },

  'c6-two-dots': (el, kit) => {
    const { note, pick, row, small, svg } = kit, S = small(el), W = S ? 360 : 680, H = S ? 270 : 350, s = svg(el, W, H, 'A square map. Each place on it is a picture made of two grey dots, drawn beside it.'), g = s.group();
    const under = row(el), say = note(el), box = S ? 178 : 270, o = { x: S ? 26 : 50, y: 34, w: box, h: box, xs: [0, 1], ys: [0, 1] };
    let rule = 0, p = [0.2, 0.9], a;
    const hold = handle(s, 'the picture, as a point', (x, y) => {
      p = [clamp(a.ix(x), 0, 1), clamp(a.iy(y), 0, 1)], draw();
    });
    const draw = () => {
      if (rule) { let best = 9, at = 0; for (let k = 0; k <= 1000; k++) { const x = k / 1000, d = (x - p[0]) ** 2 + (x * x - p[1]) ** 2; if (d < best) (best = d), (at = x); } p = [at, at * at]; }
      g.clear();
      g.rect(o.x, o.y, box, box, { fill: C.wash, r: 0 });
      a = graph(kit, g, { ...o, xt: [0, 0.5, 1], yt: [0, 0.5, 1], yl: 'second dot', xl: 'first dot' });
      if (rule) {
        a.curve((x) => x * x, { color: C.teal, w: 4 });
        for (const x of [0.15, 0.32, 0.5, 0.66, 0.8, 0.92]) g.circle(a.X(x), a.Y(x * x), 4, { fill: C.card, color: C.teal, w: 2 });
      }
      const X = a.X(p[0]), Y = a.Y(p[1]);
      g.line(X, Y, X, a.floor, { color: C.muted, w: 1.5, dash: '4 5' }), g.line(a.x, Y, X, Y, { color: C.muted, w: 1.5, dash: '4 5' });
      grip(g, X, Y), hold(X, Y, `${p[0].toFixed(2)}, ${p[1].toFixed(2)}`);
      const q = S ? 62 : 120, x0 = S ? 228 : 400, y0 = S ? 78 : 96, grey = (v) => { const t = round(255 * (1 - v)); return `rgb(${t},${t},${t})`; };
      g.text(x0, y0 - 14, 'the picture', { size: S ? 14 : 16, bold: true });
      [0, 1].forEach((k) => {
        g.rect(x0 + k * q, y0, q, q, { fill: grey(p[k]), color: C.ink, w: 2, r: 0 });
        g.text(x0 + (k + 0.5) * q, y0 + q + (S ? 20 : 26), p[k].toFixed(2), { at: 'middle', size: S ? 15 : 18, mono: true });
      });
      if (!S) g.text(x0, y0 + q + 58, '0 is white, 1 is black', { size: 13, color: C.muted });
      else g.text(x0, y0 + q + 44, '0 white, 1 black', { size: 12, color: C.muted });
      say(rule ? 'Two numbers, <b>one</b> free choice. All the pictures of this world lie on one bent line.' : 'Two numbers, <b>two</b> free choices. Every place in the square is a picture.');
    };
    pick(under, ['Any picture', 'Only: second = first × first'], (k) => ((rule = k), draw()));
    draw();
  },

  'c6-clock': (el, kit) => {
    const { button, dice, note, row, slider, small, svg } = kit, S = small(el), n = 32, W = S ? 360 : 680, q = S ? 172 : 212, H = S ? 440 : 262, g = svg(el, W, H, 'A photo of a clock made of 1,024 dots, the dots that changed, and a ring on which every such photo has its place.');
    const under = row(el), say = note(el), r = dice(9);
    // The photo: a bright face with a dark hand. Each dot is one number from 0 (dark) to 1 (light).
    const photo = (hand, light) => Array.from({ length: n * n }, (_, i) => {
      const x = ((i % n) + 0.5) / n * 2 - 1, y = (Math.floor(i / n) + 0.5) / n * 2 - 1, soft = (d, w) => clamp(0.5 - d / w, 0, 1), t = (hand * PI) / 180, ux = Math.sin(t), uy = -Math.cos(t);
      const along = clamp(x * ux + y * uy, 0, 0.66), far = Math.hypot(x - along * ux, y - along * uy);
      return light * (0.12 + 0.86 * soft(Math.hypot(x, y) - 0.86, 0.1) - 0.86 * soft(far - 0.08, 0.08));
    });
    let hand = 60, light = 0.8, noise = null, now = photo(hand, light), ref = photo(30, light);
    const cell = q / n, px = (x, y) => now.map((_, i) => g.rect(x + (i % n) * cell, y + Math.floor(i / n) * cell, cell, cell, { r: 0, fill: C.card }));
    const x2 = S ? 188 : 234, y0 = 24, mx = S ? 180 : 574, my = S ? 334 : y0 + q / 2, R = S ? 84 : 92;
    g.text(0, 14, 'the photo', { size: 14, bold: true }), g.text(x2, 14, 'dots that changed', { size: 14, bold: true, color: C.red });
    const A = px(0, y0), B = px(x2, y0);
    g.rect(0, y0, q, q, { fill: 'none', color: C.faint, w: 1, r: 0 }), g.rect(x2, y0, q, q, { fill: 'none', color: C.faint, w: 1, r: 0 });
    S ? g.text(0, 222, 'all clock photos', { size: 14, bold: true }) : g.text(468, 14, 'where every clock photo lives', { size: 14, bold: true });
    g.circle(mx, my, R, { fill: C.tealSoft, opacity: 0.55 }), g.circle(mx, my, R * 0.3, { fill: C.card });
    g.text(mx, my + 5, 'dark', { at: 'middle', size: 12, color: C.muted });
    g.text(S ? 0 : 574, S ? 246 : 256, S ? 'around: hand' : 'around: hand, outwards: light', { at: S ? 'start' : 'middle', size: 13, color: C.muted }), S && g.text(0, 264, 'outwards: light', { size: 13, color: C.muted });
    g.el.setAttribute('shape-rendering', 'geometricPrecision'), [...A, ...B].forEach((n) => n.setAttribute('shape-rendering', 'crispEdges'));
    const m = g.group();
    const draw = () => {
      now = noise || photo(hand, light);
      let c = 0;
      now.forEach((v, i) => {
        const t = round(255 * clamp(v, 0, 1)), ch = abs(v - ref[i]) > 0.01;
        c += ch, A[i].setAttribute('fill', `rgb(${t},${t},${t})`), B[i].setAttribute('fill', ch ? C.red : C.wash);
      });
      m.clear();
      const t = (hand * PI) / 180, X = noise ? mx + (S ? -128 : -88) : mx + R * light * Math.sin(t), Y = noise ? my + (S ? 60 : 98) : my - R * light * Math.cos(t);
      if (!noise) m.line(mx + R * 0.3 * Math.sin(t), my - R * 0.3 * Math.cos(t), X, Y, { color: C.teal, w: 2 });
      m.circle(X, Y, 9, { fill: noise ? C.red : C.teal, color: C.card, w: 2 });
      if (noise) m.text(S ? 4 : X + 14, Y + (S ? 26 : 5), S ? 'not on the ring' : 'not on the ring: no clock', { size: 13, bold: true, color: C.red });
      say(noise ? '1,024 dots with random greys. Somewhere in the big room, but <b>not a clock</b>.' : `1,024 numbers. You turned <b>1</b> thing. Dots that changed: <b>${comma(c)}</b>.`);
    };
    const turn = (label, o, put) => {
      const sl = slider(under, { label, ...o }, (v) => ((noise = null), put(v), draw())), i = sl.el.querySelector('input');
      i.addEventListener('pointerdown', () => (ref = now)); // count from where this turn began
      i.addEventListener('focus', () => (ref = now));
    };
    turn('Hand', { min: 0, max: 360, step: 1, value: hand, fmt: (v) => `${v}°` }, (v) => (hand = v));
    turn('Light', { min: 0.3, max: 1, step: 0.01, value: light, fmt: (v) => v.toFixed(2) }, (v) => (light = v));
    button(under, 'Random dots', () => ((ref = noise ? ref : now), (noise = now.map(() => r())), draw()));
    draw();
  },

  'c6-gap-d': (el, kit) => {
    const { note, row, slider, small, svg } = kit, S = small(el), W = S ? 360 : 680, H = S ? 430 : 440, g = svg(el, W, H, 'The gap between examples against the number of examples, one line for each number of directions. More directions, flatter line.');
    const under = row(el), say = note(el), ds = [1, 2, 4, 10, 100];
    let d = 2, D = 1e3;
    const draw = () => {
      g.clear();
      const s = D ** (-1 / d), x0 = S ? 4 : 46, w = W - x0 - (S ? 4 : 60), y = 46, X = x0 + w * s, size = s < 0.99e-6 ? 'under 0.000001' : s < 0.01 ? s.toFixed(Math.ceil(-lg(s) - 1e-9)) : s.toFixed(2);
      // The edge of the sheet, with a stop at every gap.
      g.text(x0, 18, S ? 'one side of the sheet, a stop at each line' : 'one side of the sheet, with a stop at every line', { size: 13, color: C.ink2 });
      g.rect(x0, y - 14, w, 28, { fill: C.wash, r: 0 });
      if (w * s > 3) for (let k = 0; k * s <= 1.0001; k++) g.line(x0 + w * s * k, y - 14, x0 + w * s * k, y + 14, { color: C.ink2, w: w * s > 12 ? 2 : 1 });
      else g.rect(x0, y - 14, w, 28, { fill: C.ink2, r: 0 });
      g.rect(x0, y - 6, max(2.5, w * s), 12, { fill: C.red, r: 0 });
      g.text(min(X + 4, x0 + w - 78), y + 32, `gap ${size}`, { size: 15, bold: true, color: C.red });
      if (w * s <= 3) g.text(x0 + w, y + 32, 'too fine to see', { at: 'end', size: 13, color: C.muted });
      const a = graph(kit, g, { x: S ? 46 : 46, y: 118, w: W - (S ? 116 : 130), h: H - 170, xs: [100, 1e13], ys: [1e-4, 1], logx: 1, logy: 1, xt: S ? [1e4, 1e8, 1e12] : [100, 1e4, 1e6, 1e8, 1e10, 1e12], xf: big, yt: [1e-4, 1e-3, 0.01, 0.1, 1], xl: 'examples D', yl: 'the gap' });
      const line = (d, on) => {
        const e = min(1e13, 1e4 ** d), low = e < 1e13;
        a.curve((x) => x ** (-1 / d), { color: on ? C.teal : '#c9c9d0', w: on ? 4.5 : 2 });
        const t = halo(g.text(low ? a.X(e) + 8 : a.right + (on ? 13 : 6), low ? a.floor - 8 : a.Y(1e13 ** (-1 / d)) + (d === 42 ? 9 : d >= 80 ? 2 : 5), on ? `d = ${d}` : d, { size: on ? 15 : 13, bold: on, color: on ? C.teal : C.muted }));
        return t;
      };
      for (const k of ds) if (k !== d && !(k >= 10 && abs(lg(k / d)) < 0.32 && d > 7) && !(abs(k - d) < 2 && k > 3)) line(k); else if (k !== d) a.curve((x) => x ** (-1 / k), { color: '#c9c9d0', w: 2 });
      line(d, true);
      g.text(a.right + 54, a.y - 12, 'directions', { at: 'end', size: 13, color: C.muted });
      if (s >= 1e-4) g.line(a.X(D), a.Y(s), a.X(D), a.floor, { color: C.teal, w: 1.5, dash: '4 5' }), g.circle(a.X(D), a.Y(s), 8, { fill: C.teal, color: C.card, w: 2 });
      else g.path(`M${a.X(D) - 8} ${a.floor - 12}h16l-8 12z`, { fill: C.teal });
      say(`${big(D)} examples, ${d} direction${d > 1 ? 's' : ''}: the gap is <b>${size}</b> of the sheet. Ten times more examples would leave ${deci(10 ** (-1 / d))} of it.`);
    };
    slider(under, { label: 'Directions d', min: 0, max: 2, step: 0.01, value: lg(2), fmt: (v) => String(round(10 ** v)) }, (v) => ((d = round(10 ** v)), draw()));
    slider(under, { label: 'Examples D', min: 2, max: 13, step: 0.1, value: 3, fmt: (v) => big(10 ** v) }, (v) => ((D = 10 ** v), draw()));
    draw();
  },

  'c6-stroke': (el, kit) => {
    const { button, note, play, row, slider, small, svg } = kit, S = small(el), W = S ? 360 : 680, H = S ? 580 : 380, g = svg(el, W, H, 'A curved hill with a straight stroke between two stops. A red piece shows how far the stroke is off in the middle.');
    const under = row(el), say = note(el), seen = [];
    let s = 1, stop = () => {};
    const draw = () => {
      g.clear();
      const a = graph(kit, g, { x: S ? 24 : 34, y: 34, w: S ? 320 : 380, h: S ? 270 : 294, xs: [0, 3], ys: [0, 7.5], xt: [0, 1, 2, 3], yt: [0, 2, 4, 6], yl: 'height' });
      const f = (x) => x * x, l = 1.5 - s / 2, r = 1.5 + s / 2, mid = (f(l) + f(r)) / 2, e = mid - 2.25;
      const scene = (c, w) => { // the same drawing, plain and under the magnifier
        c.line(a.X(1.5), a.Y(mid), a.X(1.5), a.Y(2.25), { color: C.red, w: 5 * w });
        c.line(a.X(l), a.Y(f(l)), a.X(r), a.Y(f(r)), { color: C.teal, w: 3 * w });
      };
      a.curve(f, { color: C.ink, w: 3 }), scene(g, 1);
      for (const x of [l, r]) g.line(a.X(x), a.Y(f(x)), a.X(x), a.floor, { color: C.faint, w: 1.5, dash: '4 5' }), g.circle(a.X(x), a.Y(f(x)), 7, { fill: C.teal, color: C.card, w: 2 });
      const yb = a.floor - 12;
      if (s > 0.3) g.arrow(a.X(1.5), yb, a.X(l) + 2, yb, { color: C.muted, w: 1.5, head: 7 }), g.arrow(a.X(1.5), yb, a.X(r) - 2, yb, { color: C.muted, w: 1.5, head: 7 });
      halo(g.text(a.X(1.5), yb - 9, `gap ${s.toFixed(2)}`, { at: 'middle', size: 14, bold: true, color: C.ink2 }));
      // A round magnifier, ten times, over the middle of the gap.
      const R = S ? 62 : 74, cx = a.X(S ? 0.68 : 0.68), cy = a.Y(5.2), z = 10, id = `lens${round(cx)}`, defs = g.add('clipPath', { id }), mx = a.X(1.5), my = a.Y((mid + 2.25) / 2);
      defs.append(kit.node('circle', { cx, cy, r: R }));
      g.line(cx + R * 0.7, cy + R * 0.7, mx - 6, my - 6, { color: C.faint, w: 1.5 });
      if (s < 0.75) g.circle(mx, my, R / z, { fill: 'none', color: C.ink2, w: 1.5 });
      g.circle(cx, cy, R, { fill: C.card, color: C.ink2, w: 2 });
      if (s < 0.75) {
        const inner = g.group({ 'clip-path': `url(#${id})` }).group({ transform: `translate(${cx} ${cy}) scale(${z}) translate(${-mx} ${-my})` });
        let d = ''; for (let k = -40; k <= 40; k++) { const x = 1.5 + k * 0.004; d += `${k > -40 ? 'L' : 'M'}${a.X(x).toFixed(3)} ${a.Y(f(x)).toFixed(3)}`; }
        inner.path(d, { color: C.ink, w: 0.3 }), scene(inner, 0.1);
        halo(g.text(cx, cy - R - 7, '10 times bigger', { at: 'middle', size: 12, color: C.muted }));
      } else g.text(cx, cy - 6, 'mistake', { at: 'middle', size: 14, color: C.red }), g.text(cx, cy + 20, e.toFixed(2), { at: 'middle', size: 26, bold: true, color: C.red });
      if (s < 0.75) halo(g.text(cx, cy + R + 22, `mistake ${e.toFixed(e < 0.1 ? 4 : 3)}`, { at: 'middle', size: 15, bold: true, color: C.red }));
      const b = graph(kit, g, { x: S ? 50 : 476, y: S ? 372 : 34, w: S ? 280 : 178, h: S ? 150 : 294, xs: [0.18, 2.3], ys: [0.0045, 1.4], logx: 1, logy: 1, xt: [0.25, 0.5, 1, 2], yt: [0.01, 0.0625, 0.25, 1], xl: 'gap, stretched', yl: 'mistake, stretched' });
      b.curve((x) => x * x / 4, { color: C.line, w: 2 });
      for (const v of seen) g.circle(b.X(v), b.Y(v * v / 4), 3.5, { fill: C.redSoft });
      if (s <= 1.001) g.path(`M${b.X(s * 2)} ${b.Y(s * s)}V${b.Y(e)}H${b.X(s) + 9}`, { color: C.muted, w: 1.5, dash: '4 4' }), g.circle(b.X(s * 2), b.Y(s * s), 5, { fill: C.card, color: C.red, w: 2 }), halo(g.text(b.X(s * 2) + 6, (b.Y(e) + b.Y(s * s)) / 2 + 5, '÷ 4', { size: 14, bold: true, color: C.red })), halo(g.text((b.X(s) + b.X(2 * s)) / 2 + 4, b.Y(e) + 18, '÷ 2', { at: 'middle', size: 13, color: C.ink2 }));
      g.circle(b.X(s), b.Y(e), 8, { fill: C.red, color: C.card, w: 2 });
      say(`Gap ${s.toFixed(2)}, mistake <b>${e.toFixed(e < 0.1 ? 4 : 3)}</b>. Half the gap would give ${(e / 4).toFixed(4)}, a quarter of it.`);
    };
    const put = (v, trail = true) => { s = v; if (trail && !seen.some((x) => abs(lg(x / v)) < 0.02)) seen.push(v); draw(); };
    const t = slider(under, { label: 'Gap', min: lg(0.2), max: lg(2), step: 0.001, value: 0, fmt: (v) => (10 ** v).toFixed(2) }, (v) => put(10 ** v, !moving));
    let moving = false;
    button(under, 'Halve the gap', () => { stop(); const from = s, to = s / 2 < 0.199 ? 2 : s / 2; moving = true; stop = play(700, (k) => t.set(lg(from * (to / from) ** k)), () => { moving = false; put(to); }); });
    put(1);
    return () => stop();
  },

  'c6-dims-plot': (el, kit) => {
    const { note, small, svg } = kit, S = small(el), W = S ? 360 : 680, H = S ? 400 : 460, s = svg(el, W, H, 'Steepness of the line against directions counted in the data. A dashed line marks the least steepness the theory allows. Language lies above it.'), g = s.group();
    const say = note(el);
    let p = [30, 0.4], a, moved = false;
    const hold = handle(s, 'your own data', (x, y) => ((moved = true), (p = [clamp(a.ix(x), 2, 200), clamp(a.iy(y), 0.02, 2)]), draw()));
    const draw = () => {
      g.clear();
      a = graph(kit, g, { x: S ? 38 : 50, y: 36, w: W - (S ? 52 : 74), h: H - 88, xs: [2, 200], ys: [0.02, 2], logx: 1, logy: 1, xt: [2, 5, 10, 20, 50, 100, 200], yt: [0.02, 0.05, 0.1, 0.2, 0.5, 1, 2], xl: 'free directions counted in the data', yl: 'steepness of the measured line (up = steeper)' });
      const least = (d) => 4 / d, X = a.X, Y = a.Y, t = (x, y, w, o) => halo(g.text(X(x), Y(y), w, { size: 13, ...o }));
      g.path(`M${X(2)} ${Y(2)}L${X(200)} ${Y(0.02)}H${X(2)}Z`, { fill: C.redSoft, opacity: 0.35 });
      g.line(X(2), Y(2), X(19), Y(least(19)), { color: C.teal, w: 16, opacity: 0.35 });
      g.line(X(2), Y(2), X(200), Y(0.02), { color: C.ink, w: 2.5, dash: '7 7' });
      g.text(X(2.3), Y(0.026), 'too flat: the theory is dead', { size: S ? 14 : 17, bold: true, color: C.red });
      g.text(X(195), Y(1.55), S ? 'allowed' : 'steep enough: allowed', { at: 'end', size: S ? 14 : 17, bold: true, color: C.teal });
      t(S ? 2.3 : 2.4, S ? 0.27 : 0.33, S ? 'teacher and' : 'teacher and student:', { bold: true }), t(S ? 2.3 : 2.4, S ? 0.205 : 0.265, S ? 'student: a hit' : 'right on the line', { bold: true });
      g.line(X(90), Y(0.095), X(100), Y(0.095), { color: C.blue, w: 13 });
      halo(g.text(X(95), Y(0.095) - 14, 'language 0.095', { at: 'middle', size: 14, bold: true, color: C.blue }));
      g.arrow(X(95), Y(0.042) - 3, X(95), Y(0.095) + 9, { color: C.blue, w: 1.5, head: 7 });
      halo(g.text(X(88), Y(0.036), S ? 'promise 0.04' : 'promised: 0.04', { at: 'end', size: 13, color: C.ink2 }));
      const ok = p[1] >= least(p[0]) * 0.999, c = ok ? C.teal : C.red, x = X(p[0]), y = Y(p[1]);
      g.circle(x, y, 16, { fill: c, opacity: 0.18 }), g.circle(x, y, 8, { fill: C.card, color: c, w: 3.5 }), hold(x, y, `${round(p[0])} directions, steepness ${p[1].toFixed(2)}`);
      if (!moved) halo(g.text(x + 21, y + 5, 'drag me', { size: 13, bold: true, color: c }));
      say(`Your data: ${round(p[0])} directions. The theory promises at least 4 ÷ ${round(p[0])} = <b>${least(round(p[0])).toFixed(2)}</b>. Your line has <b>${p[1].toFixed(2)}</b>. ${ok ? 'It survives.' : 'The theory is dead.'}`);
    };
    draw();
  },

  'c6-jump': (el, kit) => {
    const { note, pick, row, slider, small, svg } = kit, S = small(el), W = S ? 360 : 680, H = S ? 350 : 400, g = svg(el, W, H, 'Score against size of the model. One part right climbs smoothly. The whole answer right stays near zero and then jumps.');
    const top = row(el), under = row(el), say = note(el), p = (n) => exp(-1.2 * n ** -0.35), xs = [0, 1, 2, 3, 4, 5, 6].map((u) => 10 ** u);
    let k = 20, whole = 0;
    const draw = () => {
      g.clear();
      const a = graph(kit, g, { x: S ? 37 : 46, y: 36, w: W - (S ? 57 : 80), h: H - 88, xs: [0.8, 1.3e6], ys: [0, 1], logx: 1, xt: S ? [1, 100, 1e4, 1e6] : xs, xf: (v) => (v === 1e6 ? '1 million' : comma(v)), yt: [0, 0.25, 0.5, 0.75, 1], xl: 'size of the model (each step: ten times more)', yl: 'score' });
      const f = (n) => p(n) ** k, dots = (h, c, r) => xs.forEach((n) => g.circle(a.X(n), a.Y(h(n)), r, { fill: c, color: C.card, w: 2 }));
      const jump = !whole && k > 2, when = (v) => (1.2 * k / -log(v)) ** (1 / 0.35), x1 = max(a.x, a.X(when(0.05))), x2 = min(a.right, a.X(when(0.5)));
      if (jump && x2 - x1 > 8) {
        g.rect(x1, a.y, x2 - x1, a.h, { fill: C.amberSoft, opacity: 0.45, r: 0 });
        halo(g.text(min((x1 + x2) / 2, a.right - 80), a.Y(0.045), 'the “jump”', { size: S ? 14 : 16, bold: true, color: C.amber }));
      }
      a.curve(p, { color: C.blue, w: whole ? 4 : 2.5, dash: whole ? null : '8 7' }), dots(p, C.blue, whole ? 7 : 4.5);
      if (!whole) a.curve(f, { color: C.teal, w: 4.5 }), dots(f, C.teal, 7);
      halo(g.text(a.X(0.9) + 4, a.Y(S ? 0.78 : 0.7), 'one part right', { size: S ? 14 : 16, bold: true, color: C.blue }));
      if (!whole) k > 1 && halo(g.text(k > 11 ? a.X(1.2) : a.right, k > 11 ? a.Y(max(0.06, f(8) + 0.06)) : a.Y(0.28), k === 1 ? '' : `all ${k} parts right`, { at: k > 11 ? 'start' : 'end', size: S ? 14 : 16, bold: true, color: C.teal }));
      const bad = xs.filter((n) => f(n) < 0.05), l = bad.at(-1);
      say(whole ? 'Graded part by part: <b>a smooth climb</b>. Nothing sudden happens anywhere.' : k === 1 ? 'One part is the whole answer. The two grades are the same.' : bad.length ? `${k} parts. The first ${bad.length > 1 ? `${bad.length} models look` : 'model looks'} hopeless. Yet ${bad.length > 1 ? 'the last of them' : 'it'} already got single parts right <b>${round(100 * p(l))} times out of 100</b>.` : `${k} parts. Short answer, no jump yet. Make it longer.`);
    };
    pick(top, ['Grade the whole answer', 'Grade each part'], (v) => ((whole = v), (sl.el.style.visibility = v ? 'hidden' : ''), draw()));
    const sl = slider(under, { label: 'Parts in the answer', min: 1, max: 40, step: 1, value: k }, (v) => ((k = v), draw()));
    const src = kit.html('p', '', 'Made-up models: a smooth power law for the loss, turned into bets.'); src.style.cssText = `font-size:13px;color:${C.muted};margin:10px 0 0`; el.append(src);
    draw();
  },

  'c6-limits': (el, kit) => {
    const { note, row, slider, small, svg } = kit, S = small(el), W = S ? 360 : 680, H = S ? 370 : 420, g = svg(el, W, H, 'Tokens of reading a balanced model needs, against its bill. The line runs into the shelf of all public human text.');
    const under = row(el), say = note(el);
    let c = 3.1e23, q = 20;
    const draw = () => {
      g.clear();
      const a = graph(kit, g, { x: S ? 42 : 54, y: 36, w: W - (S ? 58 : 80), h: H - 90, xs: [1e22, 1e29], ys: [1e11, 1e16], logx: 1, logy: 1, xt: (S ? [22, 24, 26, 28] : [22, 23, 24, 25, 26, 27, 28, 29]).map((u) => 10 ** u), xf: ten, yt: [1e11, 1e12, 1e13, 1e14, 1e15, 1e16].slice(S ? 1 : 0), yf: ten, xl: 'the bill: sums for training', yl: 'tokens to read' });
      const f = (c) => sqrt((q * c) / 6), D = f(c), N = D / q, full = (6 * 3e14 ** 2) / q;
      g.rect(a.x, a.Y(1e15), a.w, a.Y(1e14) - a.Y(1e15), { fill: C.amberSoft, opacity: 0.5, r: 0 });
      g.line(a.x, a.Y(3e14), a.right, a.Y(3e14), { color: C.amber, w: 2.5 });
      g.text(a.x + 8, a.Y(1e15) - 9, S ? 'all public human text' : 'all public human text: about 300 trillion tokens', { size: S ? 14 : 15, bold: true, color: C.amber });
      [[3.1e23, 'GPT-3', ''], [2e25, 'GPT-4', 'estimate'], [9e26, 'GPT-6 Astra', 'estimate']].forEach(([v, n, e]) => {
        g.line(a.X(v), a.Y(v < 1e24 ? 4e13 : 4e13), a.X(v), a.floor, { color: '#c9c9d0', w: 1.5, dash: '3 5' });
        halo(g.text(a.X(v) + 5, a.floor - 24, n, { size: 13, bold: true, color: C.ink2 })), e && halo(g.text(a.X(v) + 5, a.floor - 9, e, { size: 12, color: C.muted }));
      });
      a.curve(f, { color: C.teal, w: 4 });
      if (full < 1e29 && full > 1e22) g.circle(a.X(full), a.Y(3e14), 7, { fill: C.card, color: C.amber, w: 3 });
      g.line(a.X(c), a.Y(D), a.X(c), a.floor, { color: C.teal, w: 1.5, dash: '5 5' }), g.circle(a.X(c), a.Y(D), 9, { fill: C.teal, color: C.card, w: 2 });
      const share = D / 3e14;
      say(`${sci(c)} sums: <b>${big(N)} knobs</b>, <b>${big(D)} tokens</b>. ${share > 1.02 ? `That is ${share < 10 ? deci(share, 1) : round(share)} times all public human text.` : share > 0.97 ? 'That is all public human text, once.' : share > 0.1 ? `${deci(share, 1)} of all public human text.` : `Human text would last for ${comma(+(1 / share).toPrecision(2))} such readings.`}`);
    };
    slider(under, { label: 'The bill', min: 22, max: 29, step: 0.01, value: lg(c), fmt: (v) => sci(10 ** v) }, (v) => ((c = 10 ** v), draw()));
    slider(under, { label: 'Tokens per knob', min: lg(5), max: lg(2000), step: 0.01, value: lg(20), fmt: (v) => comma(+(10 ** v).toPrecision(2)) }, (v) => ((q = +(10 ** v).toPrecision(2)), draw()));
    draw();
  },

  'c6-honest-line': (el, kit) => {
    const { button, dice, note, row, slider, small, svg } = kit, S = small(el), W = S ? 360 : 680, H = S ? 350 : 400, g = svg(el, W, H, 'Five measured dots, and many straight lines that fit them about equally well. Far from the dots the lines spread out like a fan.');
    const under = row(el), L = (x) => 1.5 + 2.4 * x ** -0.12, r = dice(12), five = [0, 1, 2, 3, 4], luck = Array.from({ length: 41 }, () => five.map(() => r.normal()));
    let reach = 2, noise = 3, truth = false;
    const draw = () => {
      g.clear();
      const a = graph(kit, g, { x: S ? 28 : 42, y: 36, w: W - (S ? 44 : 70), h: H - 90, xs: [0.7, 1e10], ys: [0.6, 4.5], logx: 1, logy: 1, xt: S ? [1, 1e4, 1e7, 1e10] : [1, 100, 1e4, 1e6, 1e8, 1e10], xf: (v) => (v < 1e4 ? v : ten(v)), yt: [1, 1.5, 2, 3, 4], xl: 'computing, stretched', yl: 'loss, stretched' });
      const xs = five.map((k) => (reach * k) / 4), runs = luck.map((e) => xs.map((x, k) => lg(L(10 ** x) * (1 + (noise / 100) * e[k])))), mx = reach / 2;
      const lines = runs.map((ys) => { const my = ys.reduce((s, y) => s + y, 0) / 5, b = ys.reduce((s, y, k) => s + (xs[k] - mx) * (y - my), 0) / xs.reduce((s, x) => s + (x - mx) ** 2, 0); return (x) => 10 ** (my + b * (lg(x) - mx)); });
      g.rect(a.x, a.y, a.X(10 ** reach) - a.x, a.h, { fill: C.wash, r: 0 });
      const mid = (a.x + a.X(10 ** reach)) / 2;
      g.text(mid, a.floor - 12, 'measured', { at: 'middle', size: 13, bold: true, color: C.ink2 }), g.text((a.X(10 ** reach) + a.right) / 2, a.floor - 12, 'only a line', { at: 'middle', size: 13, bold: true, color: C.ink2 });
      const cut = g.group(); // the lines may leave the paper at the bottom
      for (const f of lines.slice(1)) { const y0 = a.Y(f(0.7)), y1 = a.Y(f(1e10)), t = min(1, (a.floor - y0) / (y1 - y0)); cut.line(a.x, y0, a.x + a.w * t, y0 + (y1 - y0) * t, { color: C.teal, w: 1.5, opacity: 0.35 }); }
      if (truth) a.curve(L, { color: C.ink, w: 3, dash: '7 6' }), g.circle(a.right, a.Y(L(1e10)), 7, { fill: C.ink }), halo(g.text(a.right - 4, a.Y(L(1e10)) - (S ? 30 : 18), 'the truth bends', { at: 'end', size: 14, bold: true }));
      runs[0].forEach((y, k) => g.circle(a.X(10 ** xs[k]), a.Y(10 ** y), 7, { fill: C.teal, color: C.card, w: 2 }));
      const ends = lines.slice(1).map((f) => f(1e10)), lo = min(...ends), hi = max(...ends);
      say(`At 10 billion, the lines say between <b>${deci(lo)}</b> and <b>${deci(hi)}</b>.${truth ? ` The truth: <b>${deci(L(1e10))}</b>. ${hi < L(1e10) ? 'Every line is too low: none of them knows about the floor.' : ''}` : noise < 0.05 ? ' No noise, no fan. Does that make them right? Show the truth.' : ''}`);
    };
    slider(under, { label: 'The dots reach', min: 2, max: 7, step: 1, value: reach, fmt: (v) => `× ${v < 6 ? comma(10 ** v) : `${10 ** (v - 6)} million`}` }, (v) => ((reach = v), draw()));
    slider(under, { label: 'Noise', min: 0, max: 3, step: 0.1, value: noise, fmt: (v) => `${v.toFixed(1)}%` }, (v) => ((noise = v), draw()));
    const b = button(row(el), 'Show the truth', () => ((truth = !truth), (b.textContent = truth ? 'Hide the truth' : 'Show the truth'), draw()));
    const say = note(el);
    const src = kit.html('p', '', 'Made-up numbers. Each thin line is fitted to the same dots, measured again with other luck.'); src.style.cssText = `font-size:13px;color:${C.muted};margin:10px 0 0`; el.append(src);
    draw();
  },

  'c6-calculator': (el, kit) => {
    const { button, note, row, slider, small, svg } = kit, S = small(el), W = S ? 360 : 680, H = S ? 440 : 400, g = svg(el, W, H, 'A calculator: the bill, the tokens per knob, the loss in three parts, and the perplexity of a model.');
    const btns = row(el), under = row(el), say = note(el);
    let N = 70e9, D = 1.4e12;
    const draw = () => {
      g.clear();
      const c = 6 * N * D, pf = c / PFDAY, days = c / 3e17 / 86400, q = D / N, a = F22.size(N), b = F22.read(D), L = loss22(N, D);
      const time = days >= 730 ? `${comma(+(days / 365).toPrecision(2))} years` : days >= 1 ? `${days < 10 ? days.toFixed(1) : comma(days)} days` : days * 24 >= 1 ? `${(days * 24).toFixed(1)} hours` : days * 1440 >= 1 ? `${round(days * 1440)} minutes` : `${+(days * 86400).toPrecision(1)} seconds`;
      const short = (v) => (v >= 1e6 ? big(v) : v >= 10 ? comma(+v.toPrecision(3)) : +v.toPrecision(2)), col = S ? 180 : 240, z = S ? 17 : 23;
      [['computing, 6ND', `${sci(c)}`, 'sums'], ['which is', `${short(pf)}`, 'petaflop-days'], ['10,000 V100 cards need', time, 'at full speed']].forEach(([t, v, u], i) => {
        const x = S ? (i === 2 ? 0 : i * col) : i * col, y = S && i === 2 ? 84 : 14;
        g.text(x, y, t, { size: 13, color: C.muted });
        if (S && i === 2) g.text(170, y, time, { size: z, bold: true });
        else g.text(x, y + z + 5, v, { size: z, bold: true }), g.text(x, y + z + 23, u, { size: 13, color: C.ink2 });
      });
      g.line(0, S ? 102 : 82, W, S ? 102 : 82, { color: C.line, w: 1 });
      // Tokens per knob, on a ruler of factors.
      const y1 = S ? 164 : 144, x0 = 12, w = W - 24, X = (v) => x0 + (w * (lg(clamp(v, 0.1, 1e4)) + 1)) / 5, zone = q < 10 ? 0 : q <= 40 ? 1 : 2, cs = [C.red, C.teal, C.blue];
      g.text(0, y1 - 30, 'tokens per knob', { size: 13, color: C.muted }), g.text(S ? 104 : 112, y1 - 29, `${q >= 10 ? comma(+q.toPrecision(3)) : +q.toPrecision(2)}`, { size: 19, bold: true, color: cs[zone] });
      [[0.1, 10], [10, 40], [40, 1e4]].forEach(([p, r], i) => g.rect(X(p), y1 - 9, X(r) - X(p), 18, { fill: [C.redSoft, C.tealSoft, C.blueSoft][i], r: 0, opacity: i === zone ? 1 : 0.45 }));
      for (const v of [0.1, 1, 10, 100, 1000, 10000]) g.text(X(v), y1 + 25, comma(v) === '0' ? '0.1' : comma(v), { at: v < 1 ? 'start' : v > 5000 ? 'end' : 'middle', size: 12, color: C.muted });
      g.line(X(20), y1 - 14, X(20), y1 + 14, { color: C.teal, w: 3 }), g.circle(X(q), y1, 9, { fill: cs[zone], color: C.card, w: 2.5 });
      g.text(W, y1 - 29, ['under-read', 'balanced', 'read far past 20'][zone], { at: 'end', size: S ? 14 : 16, bold: true, color: cs[zone] });
      // The loss, in its three parts.
      const y2 = S ? 258 : 238, k = W / 4.8, bar = S ? 36 : 42;
      g.text(0, y2 - 14, 'loss', { size: 13, color: C.muted }), g.text(34, y2 - 13, L.toFixed(2), { size: 21, bold: true });
      g.rect(0, y2, 1.69 * k, bar, { fill: C.faint, r: 0 }), g.rect(1.69 * k, y2, a * k, bar, { fill: C.blue, r: 0 }), g.rect((1.69 + a) * k, y2, b * k, bar, { fill: C.red, r: 0 });
      g.text(8, y2 + bar / 2 + 5, 'floor 1.69', { size: 14, bold: true });
      const ly = y2 + bar + 20;
      g.rect(0, ly - 11, 12, 12, { fill: C.blue, r: 2 }), g.text(18, ly, `too small ${a.toFixed(2)}`, { size: 14, color: C.blue, bold: true }), g.rect(S ? 146 : 170, ly - 11, 12, 12, { fill: C.red, r: 2 }), g.text(S ? 164 : 188, ly, `read too little ${b.toFixed(2)}`, { size: 14, color: C.red, bold: true });
      // Perplexity, as that many equally good words.
      const pp = exp(L), y3 = S ? 364 : 344, per = S ? 24 : 40, d = W / per, count = Math.ceil(pp - 1e-9);
      g.text(0, y3, 'perplexity', { size: 13, color: C.muted }), g.text(S ? 72 : 74, y3 + 1, pp.toFixed(1), { size: 21, bold: true, color: C.teal }), g.text(S ? 130 : 134, y3, S ? 'words it hesitates between' : 'as if it had to choose between this many equal words', { size: 13, color: C.ink2 });
      const rowsN = Math.ceil(count / per), e = min(d, 17, (H - y3 - 14) / rowsN);
      for (let i = 0; i < count; i++) g.circle(e / 2 + (i % per) * min(d, 17), y3 + 12 + e / 2 + Math.floor(i / per) * e, e * 0.38, { fill: C.teal, opacity: i + 1 > pp ? max(0.12, pp - i) : 1 });
      say(b > 2 * a ? 'The red part is the bigger one. <b>Let it read more.</b>' : a > 2 * b ? 'The blue part is the bigger one. <b>More knobs would help.</b>' : 'Blue and red are within a factor of two. <b>The money is fairly well shared.</b>');
    };
    const n = slider(under, { label: 'Knobs N', min: 7, max: 13, step: 0.001, value: lg(N), fmt: (v) => big(10 ** v) }, (v) => ((N = 10 ** v), draw()));
    const d = slider(under, { label: 'Reading D', min: 9, max: 15, step: 0.001, value: lg(D), fmt: (v) => big(10 ** v) }, (v) => ((D = 10 ** v), draw()));
    for (const [t, p, q] of [['GPT-3', 175e9, 300e9], ['Gopher', 280e9, 300e9], ['Chinchilla', 70e9, 1.4e12], ['Llama 3 8B', 8e9, 15e12]]) button(btns, t, () => (n.set(lg(p)), d.set(lg(q))));
    const src = kit.html('p', '', 'The loss comes from the formula of 2022, a rough guide.'); src.style.cssText = `font-size:13px;color:${C.muted};margin:10px 0 0`; el.append(src);
    draw();
  },

  'c6-perplexity': (el, kit) => {
    const { button, note, row, slider, small, svg } = kit, S = small(el), W = S ? 360 : 680, col = S ? 5 : 10, H = S ? 410 : 262, g = svg(el, W, H, 'Fifty words. As many are lit as the model hesitates between.');
    const words = 'fish melon hat phone soap rice shoes bread lamp cup tea eggs book salt rope chair milk comb belt fork plum soup ring sock map kite drum pear bowl coat nuts vase bell corn mug leek brush figs dish knife glue jam seeds toy tray lime beans scarf honey nails'.split(' ');
    const btns = row(el), under = row(el), say = note(el);
    const draw = (L) => {
      g.clear();
      const n = exp(L), w = W / col, h = S ? 34 : 40, top = 62;
      g.text(0, 34, n.toFixed(1), { size: 34, bold: true, color: C.teal });
      g.text(n >= 9.95 ? 78 : 60, 32, 'equally good words', { size: S ? 15 : 18, color: C.ink2 });
      words.forEach((t, i) => {
        const on = clamp(n - i, 0, 1), x = (i % col) * w, y = top + Math.floor(i / col) * h;
        g.rect(x + 2, y + 2, w - 4, h - 6, { fill: C.wash, r: 8 });
        if (on > 0.02) g.rect(x + 2, y + 2, (w - 4) * on, h - 6, { fill: C.tealSoft, r: min(8, (w - 4) * on / 2) });
        g.text(x + w / 2, y + h / 2 + 4, t, { at: 'middle', size: 14, bold: on > 0.5, color: on > 0.02 ? C.ink : C.faint });
      });
      say(`Loss ${L.toFixed(2)} nats = ${(L / log(2)).toFixed(2)} bits. Undo the log: <b>${n.toFixed(1)}</b> words, from either one.`);
    };
    const sl = slider(under, { label: 'The loss, in nats', min: 0, max: 3.91, step: 0.001, value: log(4), fmt: (v) => v.toFixed(2) }, draw);
    for (const [t, v] of [['Four equal words', log(4)], ['Market sentence', 1.75 * log(2)], ['DeepMind’s floor', 1.69], ['Loss 3', 3]]) button(btns, t, () => sl.set(v));
    draw(log(4));
  },

  'c6-cards-days': (el, kit) => {
    const { note, pick, row, slider, small, svg } = kit, S = small(el), W = S ? 360 : 680, H = S ? 340 : 380, g = svg(el, W, H, 'A block: its width is the number of cards, its height the number of days. Its area is the job of training GPT-3.');
    const top = row(el), under = row(el), say = note(el), work = (3640 * 8.64e19) / (3e13 * 86400); // card-days
    let cards = 10000, slow = 1;
    const draw = () => {
      g.clear();
      const a = graph(kit, g, { x: S ? 34 : 46, y: 36, w: W - (S ? 62 : 70), h: H - 88, xs: [0, 20000], ys: [0, 110], xt: S ? [0, 10000, 20000] : [0, 5000, 10000, 15000, 20000], xf: comma, yt: [0, 20, 40, 60, 80, 100], xl: 'cards', yl: 'days' });
      const d = work / cards, X = a.X(cards), Y = a.Y(d);
      if (slow > 1) g.rect(a.x, a.Y(d * slow), X - a.x, Y - a.Y(d * slow), { fill: C.redSoft, opacity: 0.6, r: 0 });
      g.rect(a.x, Y, X - a.x, a.floor - Y, { fill: C.tealSoft, color: C.teal, w: 2.5, r: 0 });
      a.curve((c) => (slow * work) / c, { color: C.faint, w: 2, dash: '4 6', from: 200 });
      g.circle(X, a.Y(d * slow), 7, { fill: slow > 1 ? C.red : C.teal, color: C.card, w: 2 });
      const mid = (a.x + X) / 2;
      if (slow > 1) halo(g.text(mid, (Y + a.Y(d * slow)) / 2 + 5, 'waiting', { at: 'middle', size: 14, bold: true, color: C.red }));
      g.text(mid, (Y + a.floor) / 2 + 5, 'the job', { at: 'middle', size: a.floor - Y < 22 ? 12 : 15, bold: true });
      g.text(a.right, 58, `${round(d * slow)} days`, { at: 'end', size: S ? 26 : 34, bold: true, color: slow > 1 ? C.red : C.teal }), g.text(a.right, 80, `with ${comma(cards)} cards`, { at: 'end', size: S ? 14 : 16, color: C.ink2 });
      say(slow > 1 ? `The cards work one third of the time. The job hasn't grown, but it now takes <b>${round(d * slow)} days</b> and not ${round(d)}.` : `${comma(cards)} cards × ${d.toFixed(1)} days: the same job as always, 3,640 petaflop-days.`);
    };
    pick(top, ['Cards at full speed', 'Working a third of the time'], (k) => ((slow = k ? 3 : 1), draw()));
    slider(under, { label: 'Cards', min: 3500, max: 20000, step: 500, value: cards, fmt: comma }, (v) => ((cards = v), draw()));
    draw();
  },

  'c6-cow': (el, kit) => {
    const { button, dice, note, row, slider, small, svg } = kit, S = small(el), W = S ? 360 : 680, H = S ? 480 : 330, g = svg(el, W, H, 'Guesses of the weight of a cow and their average, and a falling straight line for the squared mistake.');
    const under = row(el), say = note(el), r = dice(5), sizes = [1, 4, 16, 64, 256, 1024], seen = new Set([1]);
    // Measured, not only stated: 300 crowds of each size.
    const test = dice(8), found = sizes.map((n) => { let s = 0; for (let k = 0; k < 300; k++) { let m = 0; for (let i = 0; i < n; i++) m += 120 * test.normal(); s += (m / n) ** 2; } return s / 300; });
    let k = 1, crowd;
    const ask = () => (crowd = Array.from({ length: sizes[k] }, () => clamp(600 + 120 * r.normal(), 210, 990)));
    const draw = () => {
      g.clear();
      const n = sizes[k], x0 = 14, w = S ? 332 : 360, h = S ? 150 : 200, y0 = 48, X = (v) => x0 + ((v - 200) / 800) * w, floor = y0 + h, avg = crowd.reduce((a, b) => a + b, 0) / n;
      seen.add(k);
      g.text(0, 14, `${comma(n)} ${n > 1 ? 'friends guess' : 'friend guesses'} the cow`, { size: 15, bold: true });
      g.line(x0, floor, x0 + w, floor, { color: C.faint, w: 1.5 });
      for (const v of [200, 400, 600, 800, 1000]) g.text(clamp(X(v), 14, 356), floor + 18, v, { at: 'middle', size: 12, color: C.muted });
      g.text(x0 + w, floor + 36, 'guess in kg', { at: 'end', size: 13, color: C.ink2 });
      const bins = {}, R = n > 300 ? 1.7 : n > 100 ? 2.6 : n > 30 ? 3.6 : 5;
      for (const v of crowd) { const b = round((X(v) - x0) / (2 * R)), j = (bins[b] = (bins[b] || 0) + 1); g.circle(x0 + b * 2 * R, floor - 2 * R * j + R - 1, R * 0.85, { fill: C.faint }); }
      g.line(X(600), y0 - 6, X(600), floor, { color: C.ink, w: 2 }), halo(g.text(X(600) + (avg < 600 ? 7 : -7), y0 - 8, 'the cow: 600', { at: avg < 600 ? 'start' : 'end', size: 13, bold: true }));
      g.line(X(avg), y0 + 14, X(avg), floor, { color: C.red, w: 3 }), halo(g.text(X(avg) + (avg < 600 ? -7 : 7), y0 + 24, `average ${round(avg)}`, { at: avg < 600 ? 'end' : 'start', size: 13, bold: true, color: C.red }));
      const b = graph(kit, g, { x: S ? 62 : 460, y: S ? 284 : 48, w: S ? 280 : 200, h: S ? 140 : 200, xs: [0.8, 1400], ys: [8, 25000], logx: 1, logy: 1, xt: [1, 10, 100, 1000], yt: [10, 100, 1000, 10000], xl: 'friends, stretched', yl: 'squared mistake, stretched' });
      b.curve((x) => 14400 / x, { color: C.line, w: 2 });
      sizes.forEach((m, i) => seen.has(i) && g.circle(b.X(m), b.Y(found[i]), i === k ? 8 : 5, { fill: i === k ? C.red : C.card, color: i === k ? C.card : C.red, w: 2 }));
      if (seen.size > 3) halo(g.text(b.right, b.y + 16, 'straight: slope −1', { at: 'end', size: 13, bold: true, color: C.red }));
      say(`This crowd is off by ${abs(avg - 600) < 9.5 ? abs(avg - 600).toFixed(1) : round(abs(avg - 600))} kg. ${n > 1 ? `Crowds of ${comma(n)} are` : 'One friend alone is'} typically off by <b>${+(120 / sqrt(n)).toPrecision(3)} kg</b>. Squared: ${comma(14400 / n)}.`);
    };
    const sl = slider(under, { label: 'Friends', min: 0, max: 5, step: 1, value: k, fmt: (v) => comma(sizes[v]) }, (v) => ((k = v), ask(), draw()));
    button(under, 'Ask other friends', () => (ask(), draw()));
    ask(), draw();
    const src = kit.html('p', '', 'A made-up cow. The red dots are measured with 300 crowds of each size.'); src.style.cssText = `font-size:13px;color:${C.muted};margin:10px 0 0`; el.append(src);
  },

  'c6-stairs': (el, kit) => {
    const { button, note, play, row, small, svg } = kit, S = small(el), W = S ? 360 : 680, H = S ? 430 : 300, g = svg(el, W, H, 'Left: the cost of each step, ten times higher than the one before. Right: the loss that is left, falling by the same small share.');
    const under = row(el), say = note(el), most = 5, gain = 10 ** -0.05;
    let n = 2, stop = () => {};
    const draw = (e = 1) => {
      g.clear();
      const h = S ? 140 : 210, w = S ? 344 : 310, bar = w / most, y0 = 40, top = 10 ** (n - 2 + e); // the tallest one always fills the height
      const panel = (x, y, title, value, words, color, now) => {
        g.text(x, y - 22, title, { size: S ? 14 : 16, bold: true });
        g.line(x, y + h, x + w, y + h, { color: C.faint, w: 1.5 });
        for (let k = 0; k < n; k++) {
          const last = k === n - 1, v = clamp(value(k), 0, 1) * (last && now ? e : 1);
          g.rect(x + k * bar + 5, y + h - max(1.5, v * (h - 16)), bar - 10, max(1.5, v * (h - 16)), { fill: last ? color[0] : color[1], r: 3 });
          g.text(x + (k + 0.5) * bar, y + h + 18, words(k), { at: 'middle', size: 13, bold: last, color: last ? color[0] : C.ink2 });
        }
      };
      panel(4, y0, 'what the step costs', (k) => 10 ** k / top, (k) => `× ${comma(10 ** k)}`, [C.red, C.redSoft]);
      panel(S ? 4 : 362, S ? y0 + h + 72 : y0, 'what is left of the loss', (k) => gain ** k, (k) => (gain ** k).toFixed(2), [C.teal, C.tealSoft], true);
    };
    const tell = () => say(n === 2 ? 'Ten times the money. 0.89 of the loss is left.' : `Step ${n - 1}: <b>${comma(10 ** (n - 1))} times</b> the first price. The loss went from ${(gain ** (n - 2)).toFixed(2)} to <b>${(gain ** (n - 1)).toFixed(2)}</b>.${n === most ? ' Look for the first red bars.' : ''}`);
    const b = button(under, 'Climb one step', () => {
      stop();
      if (n === most) return (n = 2), draw(), tell(), (b.textContent = 'Climb one step');
      n++, tell(), (b.textContent = n === most ? 'Start again' : 'Climb one step'), (stop = play(900, (e) => draw(e)));
    });
    const src = kit.html('p', '', 'The gain per step is the slope of 2020, −0.05. The first price and the first loss count as 1.'); src.style.cssText = `font-size:13px;color:${C.muted};margin:10px 0 0`; el.append(src);
    draw(), tell();
    return () => stop();
  },

  'c6-four-papers': (el, kit) => {
    const { small, svg } = kit, S = small(el), W = S ? 360 : 680, H = S ? 520 : 590, g = svg(el, W, H, 'One power law on four kinds of paper: straight only when both axes are stretched.');
    const f = (x) => 4 * x ** -0.2, xs = [0, 1, 2, 3, 4, 5, 6].map((k) => 10 ** k), w = S ? 124 : 252, h = S ? 158 : 196;
    [[0, 0, 'both ordinary', 'a cliff, then a plain'], [1, 0, 'bottom stretched', 'falls slower and slower'], [0, 1, 'side stretched', 'still a cliff'], [1, 1, 'both stretched', 'straight']].forEach(([logx, logy, name, look], i) => {
      const x = (i % 2) * (W / 2) + (S ? 34 : 44), y = Math.floor(i / 2) * (H / 2) + 52, good = i === 3, c = good ? C.teal : C.ink;
      g.text(x - (S ? 26 : 30), y - 34, name, { size: S ? 14 : 17, bold: true, color: c }), g.text(x - (S ? 26 : 30), y - 16, look, { size: 13, color: good ? C.teal : C.ink2 });
      const a = graph(kit, g, { x, y, w, h, xs: logx ? [0.7, 1.4e6] : [0, 1.03e6], ys: logy ? [0.2, 4.6] : [0, 4.4], logx, logy, xt: logx ? [1, 1e3, 1e6] : [0, 1e6], xf: (v) => (v === 1e6 ? '1 million' : comma(v)), yt: logy ? [0.25, 0.5, 1, 2, 4] : [0, 1, 2, 3, 4] });
      if (logx) a.curve(f, { color: c, w: 3, from: 1, to: 1e6 });
      else { let d = ''; for (let k = 0; k <= 240; k++) { const u = 10 ** (k / 40); d += `${k ? 'L' : 'M'}${a.X(u).toFixed(1)} ${a.Y(f(u)).toFixed(1)}`; } g.path(d, { color: c, w: 3 }); }
      for (const u of xs) g.circle(a.X(u), a.Y(f(u)), S ? 4.5 : 5.5, { fill: c, color: C.card, w: 1.5 });
    });
  },

  'c6-word-table': (el, kit) => {
    const { note, row, slider, small, svg } = kit, S = small(el), W = S ? 360 : 680, H = S ? 250 : 240, g = svg(el, W, H, 'All the knobs of a language model as one bar: the word table and the rest.');
    const under = row(el), say = note(el), sizes = [[2, 64], [2, 128], [4, 256], [8, 512], [12, 768], [48, 1600]];
    const draw = (k) => {
      g.clear();
      const [layers, w] = sizes[k], table = 50257 * w, rest = 12 * layers * w * w, all = table + rest, cut = (W * table) / all, y = 44, h = 62;
      g.text(0, 16, 'all knobs of this model', { size: 14, color: C.ink2 });
      g.rect(0, y - 14, W, h, { fill: C.teal, r: 0 }), g.rect(0, y - 14, cut, h, { fill: C.amber, r: 0 });
      g.rect(0, y + h + 4, 13, 13, { fill: C.amber, r: 3 }), g.text(20, y + h + 15, `word table: ${big(table)}`, { size: 14, bold: true, color: C.amber });
      const x2 = S ? 0 : 340, y2 = y + h + (S ? 28 : 4);
      g.rect(x2, y2, 13, 13, { fill: C.teal, r: 3 }), g.text(x2 + 20, y2 + 11, `all other knobs: ${big(rest)}`, { size: 14, bold: true, color: C.teal });
      const yb = S ? 188 : 176;
      [['counted in 2022', all, 0], ['counted in 2020', rest, W / 2]].forEach(([t, v, x]) => (g.text(x, yb, t, { size: 13, color: C.muted }), g.text(x, yb + 30, big(v), { size: S ? 21 : 28, bold: true })));
      const share = (100 * table) / all;
      say(`The table is <b>${share > 10 ? round(share) : share.toFixed(0)} out of 100</b> knobs. ${share > 60 ? 'The count of 2020 misses most of this model.' : share > 12 ? 'The two counts still differ a lot.' : 'Now the two counts nearly agree.'}`);
    };
    slider(under, { label: 'Size of the model', min: 0, max: 5, step: 1, value: 0, fmt: (v) => ['tiny', 'very small', 'small', 'medium', 'large', 'very large'][v] }, draw);
    const src = kit.html('p', '', 'Sized with the usual shape of a GPT and 50,257 tokens; other small parts are left out.'); src.style.cssText = `font-size:13px;color:${C.muted};margin:10px 0 0`; el.append(src);
    draw(0);
  },
};
