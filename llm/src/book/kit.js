// What every figure is drawn with, so they all look like one hand made them.
// A figure is a function (el, kit) => cleanup?  `el` is an empty box 720 px wide on a computer, narrower on a phone.

export const C = { ink: '#18181b', ink2: '#3f3f46', muted: '#71717a', faint: '#a1a1aa', line: '#e5e7eb', card: '#ffffff', wash: '#f4f4f5', teal: '#0d9488', tealSoft: '#99d5cf', blue: '#2563eb', blueSoft: '#bfd3fb', red: '#dc2626', redSoft: '#f7c1c1', amber: '#d97706', amberSoft: '#fbdba7' };
const NS = 'http://www.w3.org/2000/svg';
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

export function node(tag, at = {}, ...kids) {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(at)) v != null && e.setAttribute(k, v);
  e.append(...kids.filter((x) => x != null));
  return e;
}
export function html(tag, cls = '', inner = '') {
  const e = document.createElement(tag);
  e.className = cls;
  e.innerHTML = inner;
  return e;
}
// True on a phone. Draw the picture about 360 units wide then (680 on a computer), so that its words stay readable.
export const small = (el) => el.clientWidth < 520;
// An SVG that scales with the page. w x h are its own units; text is 14 units unless said otherwise.
export function svg(el, w, h, label) {
  const s = node('svg', { viewBox: `0 0 ${w} ${h}`, role: 'img', 'aria-label': label });
  el.append(s);
  const g = (parent = s) => ({
    el: parent,
    clear: () => parent.replaceChildren(),
    group: (at) => { const n = node('g', at); parent.append(n); return g(n); },
    add: (tag, at, ...k) => { const n = node(tag, at, ...k); parent.append(n); return n; },
    line: (x1, y1, x2, y2, o = {}) => g(parent).add('line', { x1, y1, x2, y2, stroke: o.color || C.ink, 'stroke-width': o.w || 2, 'stroke-dasharray': o.dash, 'stroke-linecap': 'round', opacity: o.opacity }),
    arrow(x1, y1, x2, y2, o = {}) {
      const a = Math.atan2(y2 - y1, x2 - x1), r = o.head || 9, c = o.color || C.ink, n = node('g', { opacity: o.opacity });
      n.append(node('line', { x1, y1, x2: x2 - Math.cos(a) * r * 0.8, y2: y2 - Math.sin(a) * r * 0.8, stroke: c, 'stroke-width': o.w || 2, 'stroke-dasharray': o.dash, 'stroke-linecap': 'round' }), node('path', { d: `M${x2} ${y2}L${x2 - r * Math.cos(a - 0.45)} ${y2 - r * Math.sin(a - 0.45)}L${x2 - r * Math.cos(a + 0.45)} ${y2 - r * Math.sin(a + 0.45)}Z`, fill: c }));
      parent.append(n);
      return n;
    },
    circle: (cx, cy, r, o = {}) => g(parent).add('circle', { cx, cy, r, fill: o.fill || C.ink, stroke: o.color, 'stroke-width': o.w, opacity: o.opacity }),
    rect: (x, y, w, h, o = {}) => g(parent).add('rect', { x, y, width: Math.max(0, w), height: Math.max(0, h), rx: o.r ?? 6, fill: o.fill || C.wash, stroke: o.color, 'stroke-width': o.w, opacity: o.opacity }),
    path: (d, o = {}) => g(parent).add('path', { d, fill: o.fill || 'none', stroke: o.color ?? (o.fill ? 'none' : C.ink), 'stroke-width': o.w || 2.5, 'stroke-dasharray': o.dash, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', opacity: o.opacity }),
    text(x, y, t, o = {}) {
      const n = node('text', { x, y, fill: o.color || C.ink, 'font-size': o.size || 14, 'font-weight': o.bold ? 600 : 400, 'text-anchor': o.at || 'start', 'font-family': o.math ? 'KaTeX_Math, Georgia, serif' : o.mono ? 'var(--mono)' : 'var(--sans)', 'font-style': o.math ? 'italic' : null });
      n.textContent = t;
      parent.append(n);
      return n;
    },
  });
  return g();
}
// Axes for a graph. Returns x() and y(), which turn values into places, and draws curves.
export function axes(g, o) {
  const { x = 50, y = 20, w = 560, h = 240, xs, ys, xl = '', yl = '', xt = [], yt = [], fmt = (v) => String(v) } = o;
  const X = (v) => x + ((v - xs[0]) / (xs[1] - xs[0])) * w, Y = (v) => y + h - ((v - ys[0]) / (ys[1] - ys[0])) * h;
  const zx = Math.min(Math.max(0, xs[0]), xs[1]), zy = Math.min(Math.max(0, ys[0]), ys[1]);
  for (const t of yt) g.line(x, Y(t), x + w, Y(t), { color: C.line, w: 1 }), g.text(x - 8, Y(t) + 4, fmt(t), { at: 'end', size: 12, color: C.muted });
  for (const t of xt) g.line(X(t), Y(zy) - 3, X(t), Y(zy) + 3, { color: C.faint, w: 1 }), g.text(X(t), y + h + 18, fmt(t), { at: 'middle', size: 12, color: C.muted });
  g.line(x, Y(zy), x + w, Y(zy), { color: C.faint, w: 1.5 });
  g.line(X(o.yAt ?? xs[0]), y, X(o.yAt ?? xs[0]), y + h, { color: C.faint, w: 1.5 });
  if (xl) g.text(x + w, y + h + 36, xl, { at: 'end', size: 13, color: C.ink2 });
  if (yl) g.text(Math.max(4, x - 40), y - 12, yl, { size: 13, color: C.ink2 });
  const curve = (f, c = {}) => {
    let d = '', on = false;
    const a = c.from ?? xs[0], b = c.to ?? xs[1];
    for (let k = 0; k <= 240; k++) {
      const v = a + ((b - a) * k) / 240, q = f(v), ok = Number.isFinite(q) && q >= ys[0] - (ys[1] - ys[0]) * 0.02 && q <= ys[1] + (ys[1] - ys[0]) * 0.02;
      if (ok) d += `${on ? 'L' : 'M'}${X(v).toFixed(1)} ${Y(q).toFixed(1)}`;
      on = ok;
    }
    return g.path(d, c);
  };
  return { X, Y, curve, zx };
}
// Controls. Each one goes in a row under the picture.
export function row(el) {
  const r = html('div', 'b-row');
  el.append(r);
  return r;
}
export function slider(el, o, on) {
  const w = html('label', 'b-slider', `<span>${o.label}</span><input type="range" min="${o.min}" max="${o.max}" step="${o.step || 'any'}" value="${o.value}"><output></output>`);
  const i = w.querySelector('input'), out = w.querySelector('output'), show = () => (out.textContent = o.fmt ? o.fmt(+i.value) : i.value);
  i.addEventListener('input', () => (show(), on(+i.value)));
  show();
  el.append(w);
  return { set: (v) => ((i.value = v), show(), on(+i.value)), get: () => +i.value, el: w };
}
export function button(el, label, on) {
  const b = html('button', 'btn-secondary', label);
  b.type = 'button';
  b.onclick = on;
  el.append(b);
  return b;
}
// One of several. Returns { set }.
export function pick(el, options, on, at = 0) {
  const w = html('div', 'b-pick'), bs = options.map((t, k) => button(w, t, () => set(k)));
  const set = (k) => (bs.forEach((b, j) => b.setAttribute('aria-pressed', j === k)), on(k));
  el.append(w);
  bs.forEach((b, j) => b.setAttribute('aria-pressed', j === at));
  return { set, el: w };
}
// A line of text under the picture that says what just changed.
export function note(el, t = '') {
  const p = html('p', 'b-note', t);
  p.setAttribute('aria-live', 'polite');
  el.append(p);
  return (x) => (p.innerHTML = x);
}
// Move from 0 to 1. Returns a function that stops it. Jumps to the end for people who asked for less motion.
export function play(ms, draw, done) {
  if (calm) return draw(1), done?.(), () => {};
  let id, t0;
  const f = (t) => {
    t0 ??= t;
    const k = Math.min(1, (t - t0) / ms);
    draw(k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2, k);
    if (k < 1) id = requestAnimationFrame(f);
    else done?.();
  };
  id = requestAnimationFrame(f);
  return () => cancelAnimationFrame(id);
}
// The same dice every time, so a figure looks the same on every visit.
export function dice(seed = 1) {
  let s = seed >>> 0 || 1;
  const r = () => ((s = (s + 0x6d2b79f5) | 0), (() => { let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; })());
  r.normal = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
  return r;
}
// A table of numbers drawn as a matrix. `on(r, c)` may return { fill, color, bold }.
export function matrix(g, x, y, M, o = {}) {
  const cw = o.cw || 46, ch = o.ch || 32, f = o.fmt || ((v) => String(v)), R = M.length, K = M[0].length, w = K * cw, h = R * ch;
  g.path(`M${x + 6} ${y}H${x}V${y + h}H${x + 6}`, { w: 2, color: o.color || C.ink });
  g.path(`M${x + w - 6} ${y}H${x + w}V${y + h}H${x + w - 6}`, { w: 2, color: o.color || C.ink });
  M.forEach((r, i) => r.forEach((v, j) => {
    const s = o.on?.(i, j, v) || {};
    if (s.fill) g.rect(x + j * cw + 3, y + i * ch + 3, cw - 6, ch - 6, { fill: s.fill, r: 5 });
    g.text(x + (j + 0.5) * cw, y + (i + 0.5) * ch + 5, f(v), { at: 'middle', size: o.size || 14, mono: true, color: s.color, bold: s.bold });
  }));
  if (o.name) g.text(x + w / 2, y - 10, o.name, { at: 'middle', size: 15, math: !o.plain, bold: o.plain });
  if (o.shape) g.text(x + w / 2, y + h + 18, o.shape, { at: 'middle', size: 12, color: C.muted, mono: true });
  return { w, h };
}
// Yellow-green-blue shade for a value between 0 and 1: for heatmaps.
export function shade(t) {
  const S = [[247, 250, 249], [153, 213, 207], [13, 148, 136], [15, 61, 62]], k = Math.max(0, Math.min(0.9999, t)) * 3, i = Math.floor(k), f = k - i;
  return `rgb(${S[i].map((a, j) => Math.round(a + (S[i + 1][j] - a) * f)).join(',')})`;
}
