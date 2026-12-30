// The pictures of chapter 4. Sheets of paper are cut into their real flat pieces with exact geometry, nothing is sampled.
import { C, axes, button, dice, html, node, note, pick, play, row, slider, small, svg } from '../kit.js';

// ---------------------------------------------------------------- words and numbers
const r2 = (v, d = 1) => { const t = Math.abs(v).toFixed(d); return (v < 0 && +t !== 0 ? '−' : '') + t; };
const short = (v, d = 2) => r2(+v.toFixed(d), (String(+Math.abs(v).toFixed(d)).split('.')[1] || '').length);
const big = (v) => Math.round(v).toLocaleString('en-US');
const X1 = '<i>x</i><sub>1</sub>', X2 = '<i>x</i><sub>2</sub>';
// "2x1 − x2" for people: no "1x", no "+ −".
const sum = (parts) => parts.filter(([k]) => Math.abs(k) > 1e-9).map(([k, name], i) => `${k < 0 ? (i ? ' − ' : '−') : i ? ' + ' : ''}${Math.abs(Math.abs(k) - 1) < 1e-9 && name ? '' : short(Math.abs(k))}${name}`).join('') || '0';
// Text with maths in it: "h_1" gets a low 1, "W^T" a high T, single letters lean. "(B)" style words stay upright.
function maths(g, x, y, str, o = {}) {
  const t = g.text(x, y, '', { size: 16, ...o });
  let back = 0;
  const put = (s, at, dy = 0) => { const n = node('tspan', { ...at, dy: dy + back || null }); n.textContent = s; back = -dy; t.append(n); };
  for (const [, low, high, letter, rest] of str.matchAll(/_(.)|\^(.)|([A-Za-z])(?![a-z])|([^_^]+?(?=[_^]|(?<![a-z])[A-Za-z](?![a-z])|$))/g)) {
    if (low) put(low, { 'font-size': '72%' }, 4);
    else if (high) put(high, { 'font-size': '72%' }, -6);
    else if (letter) put(letter, { 'font-family': 'KaTeX_Math, Georgia, serif', 'font-style': 'italic', 'font-size': '112%' });
    else put(rest, {});
  }
  return t;
}
const sigmoid = (z) => 1 / (1 + Math.exp(-z));
const mix = (a, b, t) => { const h = (c, k) => parseInt(c.slice(1 + 2 * k, 3 + 2 * k), 16), k = Math.max(0, Math.min(1, t)); return `rgb(${[0, 1, 2].map((i) => Math.round(h(a, i) + (h(b, i) - h(a, i)) * k)).join(',')})`; };

// ---------------------------------------------------------------- flat geometry. A line or a sheet is [a, b, c]: a x + b y + c
const at = ([a, b, c], [x, y]) => a * x + b * y + c;
const less = (p, q) => p.map((v, i) => v - q[i]);
const box = (lo, hi) => [[lo, lo], [hi, lo], [hi, hi], [lo, hi]];
const clip = (poly, l) => poly.flatMap((p, i) => {
  const q = poly[(i + 1) % poly.length], a = at(l, p), b = at(l, q), out = a >= 0 ? [p] : [];
  if (a >= 0 !== b >= 0) { const t = a / (a - b); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); }
  return out;
});
const area = (p) => Math.abs(p.reduce((s, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]; return s + x * v - u * y; }, 0)) / 2;
const middle = (p) => { let A = 0, x = 0, y = 0; p.forEach(([a, b], i) => { const [c, d] = p[(i + 1) % p.length], k = a * d - c * b; A += k; x += (a + c) * k; y += (b + d) * k; }); return Math.abs(A) < 1e-12 ? p[0] : [x / A / 3, y / A / 3]; };
// The two ends of a line inside a convex shape, or null.
const chord = (l, poly) => {
  const hit = poly.flatMap((p, i) => { const q = poly[(i + 1) % poly.length], a = at(l, p), b = at(l, q); if (a >= 0 === b >= 0) return []; const t = a / (a - b); return [[p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]]; });
  return hit.length === 2 && Math.hypot(hit[0][0] - hit[1][0], hit[0][1] - hit[1][1]) > 1e-6 ? hit : null;
};
// Cut a shape along every line. Each piece remembers on which side of each line it lies.
const pieces = (lines, shape) => lines.reduce((all, l) => all.flatMap(({ poly, on }) => [[clip(poly, l), 1], [clip(poly, l.map((v) => -v)), 0]].filter(([p]) => p.length > 2 && area(p) > 1e-6).map(([p, s]) => ({ poly: p, on: [...on, s] }))), [{ poly: shape, on: [] }]);
const d = (pts, close = true) => `M${pts.map((p) => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`).join('L')}${close ? 'Z' : ''}`;

// A square map seen from above.
function board(g, { x, y, s, lo, hi, names = true }) {
  const X = (v) => x + ((v - lo) / (hi - lo)) * s, Y = (v) => y + s - ((v - lo) / (hi - lo)) * s, P = ([a, b]) => [X(a), Y(b)];
  if (names) maths(g, x + s, y + s + 18, 'east, x_1 →', { at: 'end', size: 13, color: C.muted }), maths(g, x, y - 8, '↑ north, x_2', { size: 13, color: C.muted });
  return { X, Y, P, shape: box(lo, hi), poly: (pts, o) => g.path(d(pts.map(P)), { w: 0, ...o }), line: (p, q, o) => g.line(...P(p), ...P(q), o), frame: () => g.rect(x, y, s, s, { fill: 'none', color: C.line, w: 1.5, r: 0 }) };
}
// The same map as a thing on a table, seen from the side and a little from above. Far things are painted first.
function table(g, { cx, cy, s, turn = -0.5, tip = 0.5, up = 1, mid = [0, 0] }) {
  const c = Math.cos(turn), n = Math.sin(turn), back = ([x, y]) => (x - mid[0]) * n + (y - mid[1]) * c;
  const P = ([x, y], z = 0) => [cx + s * ((x - mid[0]) * c - (y - mid[1]) * n), cy - s * (back([x, y]) * Math.sin(tip) + z * up * Math.cos(tip))];
  return {
    P, back,
    floor: (shape, o) => g.path(d(shape.map((p) => P(p))), { w: 1, color: C.line, fill: C.wash, ...o }),
    // cells: [{ poly, z: [a, b, c], fill, opacity }]
    sheet: (cells) => [...cells].sort((a, b) => back(middle(b.poly)) - back(middle(a.poly))).forEach((k) => g.path(d(k.poly.map((p) => P(p, at(k.z, p)))), { fill: k.fill, color: k.edge || '#ffffff', w: k.w || 1, opacity: k.opacity })),
    line: (a, b, z, o) => g.line(...P(a, at(z, a)), ...P(b, at(z, b)), o),
  };
}
// The book listens to every key first: arrows turn the page. It leaves things marked contenteditable alone, so the marks
// are how a picture gets its own keys.
const KEYS = new WeakMap();
addEventListener('keydown', (e) => KEYS.get(e.target)?.(e) && (e.preventDefault(), e.stopImmediatePropagation()), true);
const keys = (el, on) => (el.setAttribute('contenteditable', 'false'), KEYS.set(el, on));
// A thing on an svg that a finger, a mouse or the arrow keys can move. It must stay in the page while it moves.
function grab(el, s, on, step) {
  Object.assign(el.style, { touchAction: 'none', cursor: 'grab' });
  let held = false;
  const spot = (e) => { const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(s.getScreenCTM().inverse()); return [q.x, q.y]; };
  el.addEventListener('pointerdown', (e) => { held = true; el.setPointerCapture(e.pointerId); on(...spot(e), true); });
  el.addEventListener('pointermove', (e) => held && on(...spot(e)));
  for (const k of ['pointerup', 'pointercancel']) el.addEventListener(k, () => (held = false));
  if (!step) return;
  el.setAttribute('tabindex', 0);
  keys(el, (e) => { const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; k && step(...k); return k; });
}
const tap = (n, on, name) => {
  Object.entries({ role: 'button', tabindex: 0, 'aria-label': name }).forEach((a) => n.setAttribute(...a));
  n.style.cursor = 'pointer';
  n.addEventListener('click', on);
  // A tap draws the picture again, so the keyboard has to find its place back.
  keys(n, (e) => { if (e.key !== 'Enter' && e.key !== ' ') return false; const s = n.ownerSVGElement, all = () => [...s.querySelectorAll('[role=button]')], k = all().indexOf(n); on(); all()[k]?.focus(); return true; });
};
const halo = (t) => (Object.entries({ stroke: '#fff', 'stroke-width': 4, 'paint-order': 'stroke', 'stroke-linejoin': 'round' }).forEach((a) => t.setAttribute(...a)), t);
// The scale where every step is ten times more.
const TENS = { 0: '1', 1: '10', 2: '100', 3: 'thousand', 4: '10,000', 5: '100,000', 6: 'million', 7: '10 million', 8: '100 million', 9: 'billion', 10: '10 billion', 11: '100 billion', 12: 'trillion', 15: 'quadrillion' };

// The island of the page "Follow one spot": three folds, two scores.
const ISLAND = [[1, 1, -1], [-1, 0, 0], [0, -1, 0]];
const heights = (p) => ISLAND.map((l) => Math.max(0, at(l, p)));
// The flat pieces of h1 + h2 + h3, each with its own tilt.
const bowl = (shape) => pieces(ISLAND, shape).map(({ poly, on }) => ({ poly, on, z: ISLAND.reduce((s, l, i) => (on[i] ? s.map((v, j) => v + l[j]) : s), [0, 0, 0]) }));
const ring = (t) => [[-t, 0], [-t, 1 + t], [0, 1 + t], [1 + t, 0], [1 + t, -t], [0, -t]];

// The network of the program "A network learns an island": one row of folds, one score, one spot at a time.
const START = { 3: 4, 6: 13, 12: 5 };
function learner(F, seed) {
  const r = dice(seed), u = (a) => (r() * 2 - 1) * a, W = Array.from({ length: F }, () => [u(2), u(2)]), B = W.map(() => u(1)), V = W.map(() => u(1));
  let c = 0, n = 0;
  const up = (x) => W.map((w, i) => Math.max(0, w[0] * x[0] + w[1] * x[1] + B[i])), score = (h) => h.reduce((s, v, i) => s + v * V[i], c), land = (x) => +(x[0] ** 2 + x[1] ** 2 < 0.4);
  return {
    W, B, V, c: () => c, n: () => n,
    lesson() {
      const x = [u(1), u(1)], h = up(x), blame = 1 / (1 + Math.exp(-score(h))) - land(x);
      h.forEach((v, i) => { const back = v > 0 ? blame * V[i] * 0.05 : 0; W[i][0] -= back * x[0], W[i][1] -= back * x[1], B[i] -= back; V[i] -= 0.05 * blame * v; });
      c -= 0.05 * blame;
      n++;
    },
    right() { let k = 0; for (let i = 0; i < 40; i++) for (let j = 0; j < 40; j++) { const x = [(i + 0.5) / 20 - 1, (j + 0.5) / 20 - 1]; k += +(score(up(x)) > 0) === land(x); } return k / 16; },
  };
}

// The real town, the one the film uses: its border, its houses, and which dots of the map are Belgium (512 by 512).
let TOWN;
const town = () => (TOWN ||= Promise.all([import('../../sets/town/town.json'), import('../../sets/town/mask.png?inline')]).then(async ([t, m]) => {
  const pic = new Image();
  pic.src = m.default;
  await pic.decode();
  const c = Object.assign(document.createElement('canvas'), { width: 512, height: 512 }), q = c.getContext('2d', { willReadFrequently: true });
  q.drawImage(pic, 0, 0);
  const px = q.getImageData(0, 0, 512, 512).data;
  return { ...t.default, is: Uint8Array.from({ length: 512 * 512 }, (_, i) => +(px[i * 4] > 127)) };
}));
// A picture of 512 by 512 dots, made from a function that gives each dot its [r, g, b, a].
function dots(f) {
  const c = Object.assign(document.createElement('canvas'), { width: 512, height: 512 }), q = c.getContext('2d'), d = q.createImageData(512, 512);
  for (let i = 0; i < 512 * 512; i++) d.data.set(f(i), i * 4);
  q.putImageData(d, 0, 0);
  return c.toDataURL();
}

export default {
  'real-town': (el) => {
    const S = small(el), W = S ? 360 : 680, g = svg(el, W, S ? 480 : 440, 'The real map of Baarle. Pieces of Belgium lie scattered inside the Netherlands, and some have pieces of the Netherlands inside them.');
    const under = row(el), knobs = row(el), say = note(el), b = board(g, { ...(S ? { x: 8, y: 26, s: 344 } : { x: 6, y: 26, s: 390 }), lo: -1, hi: 1 }), [x0, y0] = b.P([-1, 1]), s = b.X(1) - x0;
    const land = g.group(), over = g.group(), lx = S ? 8 : 424;
    let on = false, turn = 20, slide = 0, t, gone = false;
    const badge = (q, x, y, n) => (q.circle(x, y, 11, { fill: C.ink, color: '#fff', w: 2 }), q.text(x, y + 5, n, { at: 'middle', size: 14, bold: true, color: '#fff' }));
    const legend = [['#8ed1ca', 'Belgium'], ['#dbe6fd', 'the Netherlands'], ['#5b5b66', 'houses']];
    legend.forEach(([c, n], i) => { const x = S ? lx + [0, 92, 232][i] : lx, y = S ? 412 : 60 + i * 28; g.rect(x, y - 12, 16, 16, { fill: c, r: 3 }), g.text(x + 23, y + 1, n, { size: 14 }); });
    [['a bit of Belgium,', 'all on its own'], ['a bit of the Netherlands', 'inside Belgium']].forEach((n, i) => { const x = lx + (S ? i * 176 : 0), y = S ? 448 : 172 + i * 62; badge(g, x + 11, y, i + 1), n.forEach((q, j) => g.text(x + 29, y - 3 + j * 18, q, { size: S ? 13 : 14 })); });
    S || g.text(lx, 400, 'The map is 2.5 km wide.', { size: 13, color: C.muted });
    const draw = () => {
      if (!t) return;
      over.clear();
      knobs.style.display = on ? '' : 'none';
      if (!on) return [[[0.05, 0.63], [0.05, 0.86]], [[0.12, -0.56], [0.36, -0.86]]].forEach(([to, p], i) => (over.line(...b.P(p), ...b.P(to), { w: 2 }), badge(over, ...b.P(p), i + 1))), halo(over.text(...b.P([-0.2, -0.72]), 'Belgium', { size: 17, bold: true, color: '#0b6f66', at: 'middle' })), halo(over.text(...b.P([-0.62, 0.72]), 'Netherlands', { size: 17, bold: true, color: '#1d4fc4', at: 'middle' })), say('Every edge between the two colours is a border. Now try to draw it with <b>one</b> straight cut.');
      const a = (turn * Math.PI) / 180, l = [Math.cos(a), Math.sin(a), -slide], says = (i) => +(at(l, [((i % 512) + 0.5) / 256 - 1, 1 - ((i >> 9) + 0.5) / 256]) > 0), cut = chord(l, b.shape);
      let right = 0;
      const wrong = dots((i) => { const ok = says(i) === t.is[i]; right += ok; return ok ? [0, 0, 0, 0] : [220, 38, 38, ((i % 512) + (i >> 9)) % 14 < 6 ? 215 : 70]; }), pct = Math.round((100 * right) / 512 ** 2);
      over.add('image', { href: wrong, x: x0, y: y0, width: s, height: s });
      if (cut) b.frame(), over.line(...b.P(cut[0]), ...b.P(cut[1]), { w: 5 });
      [['says Belgium', l, '#0b6f66'], ['says Netherlands', l.map((v) => -v), '#1d4fc4']].forEach(([n, side, color]) => { const p = clip(b.shape, side); if (p.length < 3 || area(p) < 0.5) return; const [x, y] = b.P(middle(p)); halo(over.text(Math.max(x0 + 66, Math.min(x0 + s - 66, x)), y, n, { at: 'middle', size: 15, bold: true, color })); });
      say(`${cut ? '' : 'The ruler is off the map, so there is only one answer left. '}Right on <b>${pct} of 100</b> spots. Red is wrong. ${cut ? 'Saying “Netherlands” everywhere, with no cut at all, gets 69.' : ''}`);
    };
    pick(under, ['the town', 'one straight cut'], (k) => ((on = !!k), draw()));
    slider(knobs, { label: 'turn the ruler', min: 0, max: 360, step: 5, value: turn, fmt: (v) => `${v}°` }, (v) => ((turn = v), draw()));
    slider(knobs, { label: 'slide it', min: -1.5, max: 1.5, step: 0.05, value: slide, fmt: (v) => r2(v, 2) }, (v) => ((slide = v), draw()));
    knobs.style.display = 'none';
    town().then((got) => {
      if (gone) return;
      t = got;
      land.add('image', { href: dots((i) => (t.is[i] ? [142, 209, 202, 255] : [219, 230, 253, 255])), x: x0, y: y0, width: s, height: s });
      // The file counts in tenths of a metre from the middle of the town.
      const P = (x, y) => b.P([x / t.size / 10, y / t.size / 10]), roofs = [];
      for (let j = 0; j < t.gable.length; j += 8) { const [x, y, w, h, m] = t.gable.slice(j, j + 5), c = Math.cos(m / 1000) / 2, n = Math.sin(m / 1000) / 2; roofs.push([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => P(x + u * w * c - v * h * n, y + u * w * n + v * h * c))); }
      for (const o of t.other) roofs.push(Array.from({ length: (o.length - 3) >> 1 }, (_, i) => P(o[3 + 2 * i], o[4 + 2 * i])));
      land.path(roofs.map((p) => d(p)).join(''), { fill: '#5b5b66', w: 0, opacity: 0.6 });
      const id = `town${Math.random().toString(36).slice(2)}`, hole = node('clipPath', { id }, node('rect', { x: x0, y: y0, width: s, height: s }));
      land.el.append(hole);
      land.path(t.border.map((q) => d(q.map((p) => P(...p)), false)).join(''), { color: '#0b6f66', w: 1.6 }).setAttribute('clip-path', `url(#${id})`);
      b.frame();
      g.el.append(over.el);
      draw();
    });
    return () => (gone = true);
  },

  'two-sheets': (el) => {
    const S = small(el), W = S ? 360 : 680, H = S ? 582 : 350, g = svg(el, W, H, 'Two flat sheets over a map. Where they cross, the winner changes, always along a straight line.');
    const under = row(el), say = note(el), k = { B: [2, 1, 0], N: [1, -1, 1] };
    let turn = -0.55;
    const draw = () => {
      g.clear();
      const T = table(g, { cx: S ? 180 : 185, cy: S ? 160 : 172, s: S ? 46 : 52, turn, up: 0.2 }), M = box(-2, 2), gap = less(k.B, k.N), cut = chord(gap, M), low = [0, 0, -9.6], parts = [];
      const mine = (l) => { const p = clip(M, l); return p.length > 2 && area(p) > 1e-6 ? p : null; };
      for (const [who, l, other] of [['B', gap, 'N'], ['N', gap.map((v) => -v), 'B']]) { const p = mine(l); if (p) parts.push({ who, other, poly: p }); }
      const col = { B: C.teal, N: C.blue }, pale = { B: '#d3efec', N: '#dbe6fd' };
      T.sheet(parts.map((p) => ({ poly: p.poly, z: low, fill: pale[p.who], edge: C.faint })));
      if (cut) T.line(...cut, low, { color: C.red, w: 3 }), cut.forEach((p) => g.line(...T.P(p, at(k.B, p)), ...T.P(p, low[2]), { color: C.red, w: 1.5, dash: '4 5' }));
      // On each side of the crossing one sheet is on top. The far side goes first, and in it the lower sheet.
      parts.sort((a, b) => T.back(middle(b.poly)) - T.back(middle(a.poly))).forEach((p) => [p.other, p.who].forEach((w) => T.sheet([{ poly: p.poly, z: k[w], fill: col[w], opacity: w === p.who ? 0.86 : 0.4, edge: col[w], w: 1.5 }])));
      if (cut) T.line(...cut, k.B, { color: C.red, w: 4 });
      parts.forEach((p) => { const c = middle(p.poly); if (area(p.poly) > 1.2) g.text(...T.P(c, at(k[p.who], c)), p.who, { at: 'middle', size: 20, bold: true, color: '#fff' }); });
      g.text(S ? 8 : 4, S ? 312 : 340, 'the map', { size: 13, color: C.muted });
      // From above.
      const b = board(g, { ...(S ? { x: 76, y: 350, s: 208 } : { x: 408, y: 44, s: 256 }), lo: -2, hi: 2 }), q = [1, 1], [x, y] = b.P(q);
      parts.forEach((p) => b.poly(p.poly, { fill: pale[p.who] }));
      b.frame();
      parts.forEach((p) => { const c = b.P(middle(p.poly)), near = Math.abs(c[0] - x) < 90 && c[1] - y < 38 && c[1] - y > -30; if (area(p.poly) > 1.2) g.text(near ? x - 74 : c[0], c[1] + 6, near || area(p.poly) < 5 ? p.who : p.who === 'B' ? 'Belgium' : 'Netherlands', { at: 'middle', size: 16, bold: true, color: p.who === 'B' ? '#0b6f66' : '#1d4fc4' }); });
      if (cut) b.line(...cut, { color: C.red, w: 4 });
      g.circle(x, y, 5.5, { color: '#fff', w: 2 });
      halo(g.text(x, y - 11, `${short(at(k.B, q))} against ${short(at(k.N, q))}`, { size: 13, bold: true, at: 'middle' }));
      say(Math.abs(gap[0]) + Math.abs(gap[1]) < 1e-9 ? (Math.abs(gap[2]) < 1e-9 ? 'The two sheets are the same sheet. Nobody wins anywhere.' : `Both tilt the same way, so they never cross. <b>${gap[2] > 0 ? 'Belgium' : 'The Netherlands'}</b> is ${short(Math.abs(gap[2]))} higher everywhere.`) : `Same height where <b>${sum([[gap[0], X1], [gap[1], X2]])} = ${short(-gap[2])}</b>. ${cut ? 'A straight line.' : 'That line lies outside this map.'}`);
    };
    const s = (label, who, i, r) => slider(under, { label, min: -r, max: r, step: 0.1, value: k[who][i], fmt: (v) => r2(v) }, (v) => ((k[who][i] = v), draw()));
    s('Belgium tilts east', 'B', 0, 2); s('Belgium tilts north', 'B', 1, 2); s('Belgium lift', 'B', 2, 3); s('Netherlands lift', 'N', 2, 3);
    // Pull sideways to walk round the sheets.
    let from = null;
    g.el.style.touchAction = 'pan-y';
    const go = (e) => from != null && ((turn += (e.clientX - from) * 0.006), (from = e.clientX), draw()), stop = () => (from = null);
    g.el.addEventListener('pointerdown', (e) => (from = e.clientX));
    addEventListener('pointermove', go), addEventListener('pointerup', stop), addEventListener('pointercancel', stop);
    draw();
    return () => (removeEventListener('pointermove', go), removeEventListener('pointerup', stop), removeEventListener('pointercancel', stop));
  },

  'squash-rows': (el) => {
    const S = small(el), W = S ? 360 : 680, g = svg(el, W, S ? 530 : 300, 'A network with two rows, and one single neuron that gives the same answer.');
    const under = row(el), say = note(el);
    // to, from, value, name for the slider. Row one, then row two.
    const K = [['h1', 'x1', 2], ['h1', 'x2', 1], ['h1', 0, 1], ['h2', 'x1', 1], ['h2', 'x2', -1], ['h2', 0, 3], ['y', 'h1', 3], ['y', 'h2', -2], ['y', 0, 4]], x = [1, 2];
    const html1 = (s) => `<i>${s[0]}</i>${s[1] ? `<sub>${s[1]}</sub>` : ''}`, label = (k) => (K[k][1] ? `${html1(K[k][1])} → ${html1(K[k][0])}` : `bias of ${html1(K[k][0])}`);
    let on = 0, knob;
    const sel = (k) => { on = k; knob.el.querySelector('span').innerHTML = label(k); knob.set(K[k][2]); };
    const draw = () => {
      g.clear();
      const v = K.map((k) => k[2]), h = [v[0] * x[0] + v[1] * x[1] + v[2], v[3] * x[0] + v[4] * x[1] + v[5]], y = v[6] * h[0] + v[7] * h[1] + v[8];
      const one = [v[6] * v[0] + v[7] * v[3], v[6] * v[1] + v[7] * v[4], v[6] * v[2] + v[7] * v[5] + v[8]], y1 = one[0] * x[0] + one[1] * x[1] + one[2];
      const t = S ? 78 : 72, b = S ? 208 : 212, m = (t + b) / 2, ox = S ? 34 : 38, at0 = { x1: [ox, t], x2: [ox, b], h1: [S ? 186 : 196, t], h2: [S ? 186 : 196, b], y: [S ? 322 : 330, m] };
      const cell = ([cx, cy], num, name, o = {}) => { g.circle(cx, cy, 23, { fill: '#fff', color: o.color || C.ink2, w: 2.5 }); g.text(cx, cy + 5, short(num), { at: 'middle', bold: true, size: String(short(num)).length > 4 ? 12 : 15, color: o.color }); maths(g, cx, cy - 31, name, { at: 'middle', size: 16, color: C.ink2 }); };
      const chip = (cx, cy, num, o) => { const w = 42, n = g.group(); n.rect(cx - w / 2, cy - 13, w, 26, { r: 13, fill: o.fill || '#fff', color: o.color, w: o.w || 1.5 }); n.text(cx, cy + 5, (o.plus && num >= 0 ? '+' : '') + short(num), { at: 'middle', size: 14, bold: true, color: o.ink || C.ink }); return n; };
      const knobs = [];
      K.forEach(([to, from, val], k) => {
        const [tx, ty] = at0[to], a = from && at0[from], q = a ? (from[0] === 'h' ? 0.46 : 0.33) : 0, px = a ? a[0] + (tx - a[0]) * q : tx, py = a ? a[1] + (ty - a[1]) * q : ty + 40;
        if (a) g.line(a[0] + 23, a[1], tx - 23, ty, { color: k === on ? C.blue : C.faint, w: k === on ? 3 : 1.5 });
        knobs.push([px, py, val, k, !a]);
      });
      for (const n of Object.keys(at0)) cell(at0[n], { x1: x[0], x2: x[1], h1: h[0], h2: h[1], y }[n], n.replace(/(\d)/, '_$1'));
      knobs.forEach(([px, py, val, k, plus]) => tap(chip(px, py, val, { plus, color: k === on ? C.blue : C.faint, w: k === on ? 2.5 : 1.2, fill: k === on ? '#e8effe' : '#fff' }).el, () => sel(k), 'change this knob'));
      S || g.text(ox - 24, 292, 'Tap a number to turn that knob.', { size: 13, color: C.muted });
      g.text(ox - 24, S ? 16 : 20, 'Two rows: 9 knobs', { bold: true, size: 15 });
      // The one row.
      const dx = S ? 34 : 460, dy = S ? 292 : 0, p1 = [dx, dy + t], p2 = [dx, dy + b], py = [S ? 200 : 640, dy + m];
      S ? g.text(180, 286, 'the same as', { at: 'middle', size: 14, color: C.muted }) : (g.text(396, m - 8, 'same as', { at: 'middle', size: 14, color: C.muted }), g.text(396, m + 18, '=', { at: 'middle', size: 26, color: C.muted }));
      g.text(dx - 24, dy + (S ? 18 : 20), 'One row: 3 knobs', { bold: true, size: 15, color: C.teal });
      [p1, p2].forEach((p) => g.line(p[0] + 23, p[1], py[0] - 23, py[1], { color: C.tealSoft, w: 3 }));
      cell(p1, x[0], 'x_1'), cell(p2, x[1], 'x_2'), cell(py, y1, 'y', { color: C.teal });
      [p1, p2].forEach((p, i) => chip(p[0] + (py[0] - p[0]) * 0.5, p[1] + (py[1] - p[1]) * 0.5, one[i], { color: C.teal, ink: C.teal, w: 2 }));
      chip(py[0], py[1] + 40, one[2], { plus: true, color: C.teal, ink: C.teal, w: 2 });
      const f = (a) => (a < 0 ? `(${short(a)})` : short(a)), pm = (a) => (a < 0 ? `− ${short(-a)}` : `+ ${short(a)}`);
      say(`Two rows say ${short(v[6])} × ${f(h[0])} + ${f(v[7])} × ${f(h[1])} ${pm(v[8])} = <b>${short(y)}</b>. One row says ${short(one[0])} × ${f(x[0])} + ${f(one[1])} × ${f(x[1])} ${pm(one[2])} = <b>${short(y1)}</b>.`);
    };
    knob = slider(under, { label: label(0), min: -5, max: 5, step: 1, value: 2, fmt: short }, (v) => ((K[on][2] = v), draw()));
    [X1, X2].forEach((n, i) => slider(under, { label: `input ${n}`, min: -3, max: 3, step: 1, value: x[i], fmt: short }, (v) => ((x[i] = v), draw())));
    draw();
  },

  'relu-bend': (el) => {
    const S = small(el), W = S ? 360 : 680, g = svg(el, W, 400, 'Above, the bend: flat at zero, then rising. Below, its slope: 0, then 1.'), under = row(el), say = note(el);
    const draw = (z) => {
      g.clear();
      const o = { x: 44, w: W - 64, xs: [-3, 3], xt: [-3, -2, -1, 0, 1, 2, 3], yAt: -3, fmt: short }, a = axes(g, { ...o, y: 30, h: 190, ys: [0, 3], yt: [0, 1, 2, 3] }), b = axes(g, { ...o, y: 290, h: 62, ys: [0, 1], yt: [0, 1], xl: 'z, before the bend' });
      g.text(4, 16, 'what comes out', { size: 14, bold: true }), g.text(4, 274, 'how steep it is there', { size: 14, bold: true });
      const out = Math.max(0, z), up = z > 0, X = a.X(z);
      [[a, 3], [b, 1]].forEach(([q, h]) => g.line(X, q.Y(h), X, q.Y(0), { color: C.blueSoft, w: 1.5 }));
      g.path(`M${a.X(-3)} ${a.Y(0)}H${a.X(0)}L${a.X(3)} ${a.Y(3)}`, { w: 3.5 });
      g.text(a.X(-1.6), a.Y(0) - 12, 'below zero: flat', { at: 'middle', size: 14, color: C.muted });
      g.text(a.X(1.3), a.Y(2.35), 'above zero: untouched', { at: 'end', size: 14, color: C.muted });
      const s = 0.45;
      const l = Math.max(-3, z - s), m = Math.min(3, z + s);
      if (z) g.line(a.X(l), a.Y(up ? l : 0), a.X(m), a.Y(up ? m : 0), { color: up ? C.teal : C.red, w: 9, opacity: 0.35 });
      g.circle(X, a.Y(out), 8, { fill: up ? C.teal : C.red, color: '#fff', w: 2 });
      g.line(b.X(-3), b.Y(0), b.X(0), b.Y(0), { color: C.red, w: 4 }), g.line(b.X(0), b.Y(1), b.X(3), b.Y(1), { color: C.teal, w: 4 });
      g.circle(b.X(0), b.Y(0), 5, { fill: '#fff', color: C.red, w: 2.5 }), g.circle(b.X(0), b.Y(1), 5, { fill: '#fff', color: C.teal, w: 2.5 });
      if (z) g.circle(X, b.Y(up ? 1 : 0), 8, { fill: up ? C.teal : C.red, color: '#fff', w: 2 });
      say(z ? `<i>z</i> = ${r2(z)}. Comes out: <b>${up ? r2(out) : 0}</b>. Slope ${up ? '1: the blame passes through whole.' : '0: the blame stops here.'}` : '<i>z</i> = 0. The corner. Comes out: <b>0</b>. There is no single slope here, so the program picks one.');
    };
    slider(under, { label: '<i>z</i>', min: -3, max: 3, step: 0.1, value: 1.5, fmt: r2 }, (v) => draw(Math.abs(v) < 0.05 ? 0 : v));
    draw(1.5);
  },

  'crease-knobs': (el) => {
    const S = small(el), W = S ? 360 : 680, g = svg(el, W, S ? 590 : 350, 'A map with one straight crease. One side is flat, the other rises.'), under = row(el), say = note(el), k = [1, 1, -1], M = box(-2, 2);
    const tint = (h) => mix('#dff3f0', '#2aa296', h / 6);
    const draw = () => {
      g.clear();
      const b = board(g, S ? { x: 20, y: 28, s: 320, lo: -2, hi: 2 } : { x: 6, y: 28, s: 296, lo: -2, hi: 2 }), steep = Math.hypot(k[0], k[1]), cut = steep > 1e-9 && chord(k, M), up = clip(M, k);
      b.poly(M, { fill: '#ececef' });
      for (let h = 0; h < 10; h += 0.25) { const p = clip(up, [k[0], k[1], k[2] - h]); if (p.length > 2) b.poly(p, { fill: tint(h) }); }
      [-1, 0, 1].forEach((v) => (b.line([v, -2], [v, 2], { color: '#fff', w: 1, opacity: 0.7 }), b.line([-2, v], [2, v], { color: '#fff', w: 1, opacity: 0.7 })));
      [1, 2, 3].forEach((h) => { const c = steep > 1e-9 && chord([k[0], k[1], k[2] - h], M); if (!c || [0, 1].some((j) => Math.abs(c[0][j]) > 1.95 && Math.abs(c[0][j] - c[1][j]) < 0.01)) return; b.line(...c, { color: C.teal, w: 1.2 }); const e = c[0][1] < c[1][1] ? c[0] : c[1], f = e === c[0] ? c[1] : c[0], [x, y] = b.P([e[0] + (f[0] - e[0]) * 0.13, e[1] + (f[1] - e[1]) * 0.13]); halo(g.text(x, y + 4, String(h), { at: 'middle', size: 13, color: '#0b6f66', bold: true })); });
      const flat = clip(M, k.map((v) => -v));
      if (flat.length > 2 && area(flat) > 2.2) { const [x, y] = b.P(middle(flat)); g.text(x, y + 5, 'flat: 0', { at: 'middle', size: 15, bold: true, color: C.muted }); }
      // The folded sheet from the side.
      const T = table(g, { cx: S ? 180 : 500, cy: S ? 500 : 238, s: S ? 44 : 48, turn: -0.35, up: 0.36 });
      g.text(S ? 20 : 340, S ? 392 : 20, 'the same sheet, from the side', { size: 13, color: C.muted });
      const cells = pieces(steep > 1e-9 ? [k] : [], M).map(({ poly, on }) => ({ poly, z: (steep > 1e-9 ? on[0] : k[2] > 0) ? k : [0, 0, 0] }));
      T.floor(M);
      // Cut the rising part into strips, so that its colour can follow its height.
      T.sheet(cells.flatMap((c) => (c.z !== k ? [{ ...c, fill: '#ececef', edge: C.faint }] : pieces([1, 2, 3, 4, 5, 6, 7, 8, 9].map((h) => [k[0], k[1], k[2] - h]), c.poly).map((q) => ({ ...q, z: k, fill: tint(at(k, middle(q.poly))), edge: '#0d948866' })))));
      if (cut) {
        T.line(...cut, [0, 0, 0], { color: C.red, w: 4 });
        b.line(...cut, { color: C.red, w: 4, dash: '10 8' });
        const m = [(cut[0][0] + cut[1][0]) / 2, (cut[0][1] + cut[1][1]) / 2], [x, y] = b.P(m), u = [k[0] / steep, k[1] / steep], len = 14 + steep * 34;
        g.arrow(x, y, x + u[0] * (len + 3), y - u[1] * (len + 3), { color: '#fff', w: 8, head: 17 });
        g.arrow(x, y, x + u[0] * len, y - u[1] * len, { w: 3.5, head: 13 });
      }
      b.frame();
      say(steep < 1e-9 ? 'No tilt, so no crease.' : `Crease: <b>${sum([[k[0], X1], [k[1], X2], [k[2], '']])} = 0</b>. ${cut ? `The high side climbs ${r2(steep, 2)} for every step along the arrow.` : `It lies outside this map, so all of the map is ${k[2] > 0 ? 'up' : 'flat'}.`}`);
    };
    const s = ['<i>w</i><sub>1</sub>', '<i>w</i><sub>2</sub>', '<i>b</i>'].map((label, i) => slider(under, { label, min: -2, max: 2, step: 0.1, value: k[i], fmt: r2 }, (v) => ((k[i] = Math.abs(v) < 0.02 ? 0 : v), name(), draw())));
    const twice = button(under, 'Double all three', () => { const f = Math.max(...k.map(Math.abs)) > 1.0001 ? 0.5 : 2, to = k.map((v) => v * f); s.forEach((q, i) => q.set(to[i])); });
    const name = () => (twice.textContent = Math.max(...k.map(Math.abs)) > 1.0001 ? 'Halve all three' : 'Double all three');
    draw();
  },

  'three-add': (el) => {
    const S = small(el), W = S ? 360 : 680, g = svg(el, W, S ? 560 : 370, 'Three folded lines and their sum, a tent.'), under = row(el), say = note(el), v = [1, -2, 1];
    let x = 1.5;
    const part = (i, t) => v[i] * Math.max(0, t - i), all = (t) => part(0, t) + part(1, t) + part(2, t), names = ['first', 'second', 'third'];
    const draw = () => {
      g.clear();
      const one = (o, f, extra) => { const a = axes(g, { xs: [-1, 4], ys: [-2, 3], fmt: short, ...o }), y = f(x), X = a.X(x); g.line(X, a.Y(3), X, a.Y(-2), { color: C.blueSoft, w: 2 }); extra(a); if (y <= 3 && y >= -2) g.circle(X, a.Y(y), o.big ? 7 : 5, { fill: C.blue, color: '#fff', w: 2 }); return a; };
      const corner = (a, t, y, r) => y <= 3 && y >= -2 && g.circle(a.X(t), a.Y(y), r, { fill: C.red });
      [0, 1, 2].forEach((i) => {
        const o = S ? { x: 14 + i * 116, y: 440, w: 100, h: 84 } : { x: 30, y: 26 + i * 122, w: 190, h: 84 };
        one(o, (t) => part(i, t), (a) => (a.curve((t) => part(i, t), { color: C.teal, w: 3 }), corner(a, i, 0, 5)));
        S ? (g.text(o.x, 416, names[i], { size: 14, bold: true }), g.text(o.x, 433, `times ${short(v[i])}`, { size: 13, color: C.ink2 }), g.text(o.x + 50, 546, `here: ${short(part(i, x))}`, { size: 14, color: C.blue, bold: true, at: 'middle' })) : (g.text(30, o.y - 8, `${i ? '+ ' : ''}${names[i]}, times ${short(v[i])}`, { size: 14, bold: true }), g.text(230, o.y + 48, short(part(i, x)), { size: 16, color: C.blue, bold: true }));
      });
      if (!S) g.text(292, 202, '=', { at: 'middle', size: 30, color: C.muted });
      const o = S ? { x: 34, y: 34, w: 312, h: 320 } : { x: 360, y: 34, w: 300, h: 290 };
      one({ ...o, big: 1, xt: [-1, 0, 1, 2, 3, 4], yt: [-2, -1, 0, 1, 2, 3], xl: 'x' }, all, (a) => { [0, 1, 2].forEach((i) => a.curve((t) => part(i, t), { color: C.tealSoft, w: 2 })); a.curve(all, { w: 4 }); [0, 1, 2].forEach((t) => corner(a, t, all(t), 5.5)); const y = all(x); if (y <= 3 && y >= -2) halo(g.text(a.X(x) + (x > 3.4 ? -12 : 12), a.Y(y) - 9, short(y), { size: 17, bold: true, color: C.blue, at: x > 3.4 ? 'end' : 'start' })); });
      g.text(o.x - 26, 16, 'the sum: all three added', { size: 15, bold: true });
      const p = [0, 1, 2].map((i) => short(part(i, x))), f = (t) => (t[0] === '−' ? `(${t})` : t);
      say(`At <i>x</i> = ${short(x)}: ${p[0]} + ${f(p[1])} + ${f(p[2])} = <b>${short(all(x))}</b>`);
    };
    const s = names.map((n, i) => slider(under, { label: `${n}, times`, min: -3, max: 3, step: 0.5, value: v[i], fmt: short }, (t) => ((v[i] = t), draw())));
    slider(under, { label: 'where, <i>x</i>', min: -1, max: 4, step: 0.1, value: x, fmt: (t) => short(t) }, (t) => ((x = Math.abs(t) < 0.02 ? 0 : t), draw()));
    button(under, 'Back to the tent', () => s.forEach((q, i) => q.set([1, -2, 1][i])));
    draw();
  },

  'island-walk': (el) => {
    const S = small(el), W = S ? 360 : 680, g = svg(el, W, S ? 660 : 380, 'A six-sided island on a map, a spot you can drag, and the network that decides which country it is.');
    const back = g.group(), dot = g.group(), under = row(el), say = note(el), lo = -1.5, hi = 2.5, geo = S ? { x: 16, y: 26, s: 328 } : { x: 6, y: 26, s: 312 };
    let p = [0.2, 0.3], b;
    const still = g.group();
    b = board(still, { ...geo, lo, hi });
    b.poly(b.shape, { fill: '#eaf0fd' }), b.poly(ring(0.5), { fill: '#c5e8e4', color: C.teal, w: 4 });
    ISLAND.forEach((l, i) => { const c = chord(l, b.shape); b.line(...c, { color: C.muted, w: 1.5, dash: '5 5' }); const [x, y] = b.P([[1.72, -0.72], [0, -1.3], [2.1, 0]][i]); halo(still.text(x + (i === 1 ? 6 : 0), y + (i === 2 ? -7 : 0), `fold ${i + 1}`, { size: 13, color: C.ink2, at: i === 2 ? 'middle' : 'start' })); });
    still.text(...b.P([0.55, -0.32]), 'Belgium', { size: 16, bold: true, color: '#0b6f66', at: 'middle' }), still.text(...b.P([1.5, 1.75]), 'Netherlands', { size: 16, bold: true, color: '#1d4fc4', at: 'middle' });
    b.frame();
    g.el.append(back.el, dot.el);
    const draw = () => {
      back.clear();
      const z = ISLAND.map((l) => at(l, p)), h = heights(p), r = h[0] + h[1] + h[2], sc = [1 - r, r], oy = S ? 398 : 0, ys = [oy + (S ? 40 : 76), oy + (S ? 128 : 190), oy + (S ? 216 : 304)], X = S ? [24, 172, 322] : [366, 488, 636], yi = [(ys[0] + ys[1]) / 2, (ys[1] + ys[2]) / 2], win = sc[0] > sc[1] + 1e-9 ? 0 : sc[1] > sc[0] + 1e-9 ? 1 : -1;
      const w = S ? 112 : 116, R = S ? 26 : 30;
      ISLAND.forEach((l, i) => [0, 1].forEach((j) => l[j] && back.line(X[0] + 18, yi[j], X[1] - w / 2, ys[i], { color: C.faint, w: 1.5 })));
      h.forEach((v, i) => [0, 1].forEach((j) => back.line(X[1] + w / 2, ys[i], X[2] - R, yi[j], { color: v ? C.teal : C.line, w: v ? 3 : 1.5 })));
      [0, 1].forEach((j) => { back.circle(X[0], yi[j], 20, { fill: '#fff', color: C.ink2, w: 2 }), back.text(X[0], yi[j] + 5, short(p[j]), { at: 'middle', size: 13, bold: true }), maths(back, X[0], yi[j] - 27, `x_${j + 1}`, { at: 'middle', size: 15 }); });
      h.forEach((v, i) => { back.rect(X[1] - w / 2, ys[i] - 28, w, 56, { r: 12, fill: v ? '#d3efec' : C.wash, color: v ? C.teal : C.faint, w: v ? 3 : 1.5 }); back.text(X[1], ys[i] - 7, `fold ${i + 1}: ${v ? 'up' : 'flat'}`, { at: 'middle', size: 14, bold: true, color: v ? '#0b6f66' : C.muted }); back.text(X[1], ys[i] + 15, `${short(z[i])} → ${short(v)}`, { at: 'middle', size: 15, mono: true, color: v ? C.ink : C.muted }); });
      ['Belgium', 'Netherlands'].forEach((n, j) => { const c = j ? C.blue : C.teal, y = yi[j]; if (j === win) back.circle(X[2], y, R + 6, { fill: 'none', color: c, w: 3 }); back.circle(X[2], y, R, { fill: j === win ? c : '#fff', color: c, w: 2 }), back.text(X[2], y + 6, short(sc[j]), { at: 'middle', size: 16, bold: true, color: j === win ? '#fff' : c }); halo(back.text(X[2] + (S ? 34 : 38), j ? y + R + 24 : y - R - 13, n + (j === win ? ' wins' : ''), { at: 'end', size: 14, bold: true, color: c })); });
      dot.el.setAttribute('transform', `translate(${b.P(p)})`);
      const awake = h.map((v, i) => v && i + 1).filter(Boolean), H = h.map((v) => short(v)).join(' − ');
      say(`${awake.length ? `Fold ${awake.join(' and fold ')} ${awake.length > 1 ? 'are' : 'is'} up.` : 'All three folds lie flat.'} Belgium: 1 − ${H} = ${short(sc[0])}. Netherlands: ${h.map((v) => short(v)).join(' + ')} = ${short(sc[1])}. <b>${win < 0 ? 'A draw: you stand on the border.' : win ? 'The Netherlands.' : 'Belgium.'}</b>`);
    };
    dot.circle(0, 0, 24, { fill: '#000', opacity: 0 }), dot.circle(0, 0, 9, { color: '#fff', w: 3 });
    const go = (a, c) => { const f = (v) => Math.round(Math.max(lo, Math.min(hi, v)) * 100) / 100 || 0; p = [f(a), f(c)]; draw(); };
    grab(dot.el, g.el, (x, y) => go(lo + ((x - geo.x) / geo.s) * (hi - lo), lo + ((geo.y + geo.s - y) / geo.s) * (hi - lo)), (dx, dy) => go(p[0] + dx * 0.1, p[1] + dy * 0.1));
    dot.el.setAttribute('aria-label', 'the spot, move it with the arrow keys');
    for (const q of [[0.2, 0.3], [1, 1], [0.8, 0.5]]) button(under, `(${q.join(', ')})`, () => go(...q));
    draw();
  },

  'dots-folds': (el) => {
    const S = small(el), W = S ? 360 : 680, H = 360, g = svg(el, W, H, 'A curve, and a network of folds that copies it with straight pieces.'), under = row(el), say = note(el), N = 500, o = { x: 34, y: 24, w: W - 50, h: 290, xs: [0, 1], ys: [-0.6, 1.6], xt: [0, 0.25, 0.5, 0.75, 1], yt: [0, 1], fmt: short, xl: '' };
    const F = [(x) => Math.sin(6 * x) + x, (x) => 1 / (1 + Math.exp(-40 * (x - 0.5)))], own = Array.from({ length: N + 1 }, (_, i) => 0.5 + 0.55 * Math.sin((i / N) * 9) * (1 - i / N) + 0.25 * Math.sin((i / N) * 21));
    let mode = 0, n = 4, last = null;
    const f = (x) => { if (mode < 2) return F[mode](x); const k = Math.min(N - 1, Math.floor(x * N)); return own[k] + (own[k + 1] - own[k]) * (x * N - k); };
    const pic = g.group(), pad = g.add('rect', { x: o.x, y: o.y, width: o.w, height: o.h, fill: 'transparent' });
    const draw = () => {
      pic.clear();
      const a = axes(pic, o), dots = Array.from({ length: n + 1 }, (_, k) => f(k / n)), turn = dots.slice(1).map((v, k) => (v - dots[k]) * n).map((s, k, all) => s - (all[k - 1] || 0));
      // The network itself: a lift, and one fold for each dot but the last.
      const net = (x) => turn.reduce((s, v, k) => s + v * Math.max(0, x - k / n), dots[0]);
      let worst = 0, gap = 0;
      for (let i = 0; i <= N; i++) { const e = Math.abs(net(i / N) - f(i / N)); if (e > gap) (gap = e), (worst = i / N); }
      pic.path(d(Array.from({ length: N + 1 }, (_, i) => [a.X(i / N), a.Y(f(i / N))]), false), { color: '#c9c9cf', w: 9 });
      pic.path(d(dots.map((v, k) => [a.X(k / n), a.Y(v)]), false), { color: C.teal, w: 3 });
      dots.slice(0, -1).forEach((v, k) => pic.circle(a.X(k / n), a.Y(v), n > 16 ? 4 : 6, { fill: C.teal, color: '#fff', w: 1.5 }));
      if (gap > 0.004) { const X = a.X(worst), y = [a.Y(f(worst)), a.Y(net(worst))].sort((p, q) => p - q); pic.line(X, y[0], X, y[1], { color: C.red, w: 4 }); const side = worst > 0.75 ? -1 : 1; halo(pic.text(X + 10 * side, (y[0] + y[1]) / 2 + (gap < 0.05 ? -18 : 5), `gap ${gap.toFixed(gap < 0.1 ? 3 : 2)}`, { size: 14, bold: true, color: C.red, at: side < 0 ? 'end' : 'start' })); }
      if (mode === 2) pic.text(W / 2, H - 6, 'draw your own path in here', { at: 'middle', size: 14, color: C.muted });
      else { pic.line(W / 2 - 128, H - 11, W / 2 - 100, H - 11, { color: '#c9c9cf', w: 9 }), pic.text(W / 2 - 88, H - 6, 'the path', { size: 14, color: C.ink2 }), pic.line(W / 2 + 6, H - 11, W / 2 + 34, H - 11, { color: C.teal, w: 3 }), pic.circle(W / 2 + 20, H - 11, 5, { fill: C.teal }), pic.text(W / 2 + 44, H - 6, 'the folds', { size: 14, color: C.ink2 }); }
      say(`${n} fold${n > 1 ? 's' : ''}. Biggest gap: <b>${gap < 0.0005 ? 'smaller than 0.001' : gap.toFixed(3)}</b>`);
    };
    slider(under, { label: 'folds', min: 0, max: 5, step: 1, value: 2, fmt: (v) => 2 ** v }, (v) => ((n = 2 ** v), draw()));
    pick(under, ['a wave', 'a step', 'your own'], (k) => { mode = k; pad.style.touchAction = k === 2 ? 'none' : ''; pad.style.cursor = k === 2 ? 'crosshair' : ''; draw(); });
    const pen = (e, start) => {
      if (mode !== 2 || (!start && !last)) return;
      const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(g.el.getScreenCTM().inverse()), i = Math.max(0, Math.min(N, Math.round(((q.x - o.x) / o.w) * N))), v = Math.max(-0.6, Math.min(1.6, 1.6 - ((q.y - o.y) / o.h) * 2.2)), [i0, v0] = start ? [i, v] : last;
      for (let k = Math.min(i, i0); k <= Math.max(i, i0); k++) own[k] = i === i0 ? v : v0 + ((v - v0) * (k - i0)) / (i - i0);
      last = [i, v];
      draw();
    };
    pad.addEventListener('pointerdown', (e) => (pad.setPointerCapture(e.pointerId), pen(e, true)));
    pad.addEventListener('pointermove', (e) => pen(e));
    for (const k of ['pointerup', 'pointercancel']) pad.addEventListener(k, () => (last = null));
    draw();
  },

  'roofs-hill': (el) => {
    const S = small(el), W = S ? 360 : 680, z = S ? 168 : 280, g = svg(el, W, S ? 250 : 350, 'On the left one wavy roof. On the right many of them added, turned in different directions: a hill.'), under = row(el), say = note(el), N = 96, wide = 0.28;
    // One roof: the wave whose average over all directions is the hill exp(-r² / 2 wide²).
    const K = Array.from({ length: 120 }, (_, i) => (i + 0.5) * 0.15), roof = (t) => K.reduce((h, k) => h + wide * wide * k * Math.exp((-k * k * wide * wide) / 2) * Math.cos(k * t) * 0.15, 0);
    const T = Array.from({ length: 601 }, (_, i) => roof((i - 300) / 200)), read = (t) => T[Math.round(t * 200) + 300], at2 = (n) => (x, y) => { let h = 0; for (let i = 0; i < n; i++) { const a = (Math.PI * i) / n + 0.5; h += read(x * Math.cos(a) + y * Math.sin(a)); } return h / n; };
    const paint = (h, x0) => {
      const c = Object.assign(document.createElement('canvas'), { width: N, height: N }), q = c.getContext('2d'), d = q.createImageData(N, N);
      let gap = 0;
      for (let i = 0; i < N * N; i++) { const x = ((i % N) + 0.5) / N * 2 - 1, y = 1 - (((i / N) | 0) + 0.5) / N * 2, v = h(x, y), [r, u, b] = v > 0 ? [13, 148, 136] : [220, 38, 38], k = Math.min(1, Math.abs(v)); gap = Math.max(gap, Math.abs(v - Math.exp(-(x * x + y * y) / 2 / wide ** 2))); d.data.set([255 + (r - 255) * k, 255 + (u - 255) * k, 255 + (b - 255) * k, 255], i * 4); }
      q.putImageData(d, 0, 0);
      g.add('image', { href: c.toDataURL(), x: x0, y: 34, width: z, height: z }), g.rect(x0, 34, z, z, { r: 0, fill: 'none', color: C.line, w: 1.5 });
      return gap;
    };
    const draw = (n) => {
      g.clear();
      const x1 = W - z - 6;
      g.text(6, 22, 'one roof', { size: 15, bold: true }), g.text(x1, 22, n > 1 ? `${n} roofs, added` : 'the sum so far', { size: 15, bold: true });
      paint(at2(1), 6);
      const gap = paint(at2(n), x1);
      S || halo(g.text(W / 2, 40 + z / 2, '→', { at: 'middle', size: 24, color: C.muted }));
      g.text(6, 34 + z + 26, 'green: high', { size: 13, color: C.teal, bold: true }), g.text(S ? 92 : 100, 34 + z + 26, 'red: below zero', { size: 13, color: C.red, bold: true });
      say(`${n > 1 ? `${n} directions, and each roof counts for 1/${n}` : '1 direction'}. Biggest gap to a perfect round hill: <b>${gap < 0.01 ? 'less than 0.01' : gap.toFixed(2)}</b> of its height.`);
    };
    const O = [1, 2, 3, 4, 6, 8, 16];
    slider(under, { label: 'roofs', min: 0, max: 6, step: 1, value: 3, fmt: (i) => O[i] }, (i) => draw(O[i]));
    draw(4);
  },

  'many-starts': (el) => {
    const S = small(el), W = S ? 360 : 680, per = S ? 3 : 6, z = S ? 106 : 100, step = S ? 120 : 114, H = S ? 580 : 294, g = svg(el, W, H, 'Twelve small maps. The same network learned the same island from twelve random starts, and some never found it.'), under = row(el), say = note(el), N = 40;
    let first = 1;
    const draw = () => {
      g.clear();
      const all = Array.from({ length: 12 }, (_, i) => { const l = learner(3, first + i); while (l.n() < 8000) l.lesson(); return { l, right: Math.round(l.right()) }; }), top = Math.max(...all.map((a) => a.right));
      all.forEach(({ l, right }, i) => {
        const x = 4 + (i % per) * step, y = 6 + ((i / per) | 0) * (z + 40), c = Object.assign(document.createElement('canvas'), { width: N, height: N }), q = c.getContext('2d');
        for (let r = 0; r < N; r++) for (let k = 0; k < N; k++) { const u = ((k + 0.5) / N) * 2 - 1, v = 1 - ((r + 0.5) / N) * 2; q.fillStyle = l.W.reduce((s, w, j) => s + l.V[j] * Math.max(0, w[0] * u + w[1] * v + l.B[j]), l.c()) > 0 ? '#8ed1ca' : '#eaf0fd'; q.fillRect(k, r, 1, 1); }
        g.add('image', { href: c.toDataURL(), x, y, width: z, height: z, style: 'image-rendering:pixelated' });
        g.rect(x, y, z, z, { r: 0, fill: 'none', color: right === top ? C.teal : C.line, w: right === top ? 4 : 1.5 });
        g.circle(x + z / 2, y + z / 2, (Math.sqrt(0.4) * z) / 2, { fill: 'none', color: C.ink, w: 2 });
        g.text(x + z / 2, y + z + 21, `${right} of 100`, { at: 'middle', size: 14, bold: right === top, color: right === top ? C.teal : C.ink });
      });
      const bad = all.filter((a) => a.right < 80).length;
      say(`The black ring is the true coast, green is what the network calls land. Best: <b>${top} of 100</b>. ${bad} of 12 stayed below 80. Always saying “sea” gets 69.`);
    };
    button(under, 'Twelve other starts', () => ((first += 12), draw()));
    draw();
  },

  'line-cuts': (el) => {
    const S = small(el), W = S ? 360 : 680, side = S ? 348 : 400, g = svg(el, W, S ? 356 : 408, 'A square map cut into numbered pieces by straight lines.'), pic = g.group(), pins = g.group(), under = row(el), say = note(el), sq = box(-1, 1), off = 4;
    const P = ([x, y]) => [off + ((x + 1) / 2) * side, off + ((1 - y) / 2) * side], pale = ['#cfeae7', '#fbe3bd', '#d6e2fc', '#f8d3d3', '#e4def7', '#dcefcf', '#f3e0ee', '#e6e6ea', '#fff3b8'], rnd = dice(11);
    let L = [], D = 3;
    // A line with this direction, this far from the middle. Its two handles sit just inside the map.
    const make = (a, r, t = 0.06) => { const c = chord([Math.cos(a), Math.sin(a), -r], sq); return c && c.map((p, i) => { const q = c[1 - i]; return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; }); };
    const line = ([p, q]) => [p[1] - q[1], q[0] - p[0], p[0] * q[1] - q[0] * p[1]];
    // Lines that all touch one small circle: every two cross, never three in one point.
    const best = () => {
      // Of a few ways to turn the whole star, take the one where the handles are furthest apart.
      const all = Array.from({ length: 60 }, (_, t) => Array.from({ length: D }, (_, i) => make(t / 9 + (i * Math.PI) / D + (i % 2 ? Math.PI : 0), D < 4 ? 0.24 : 0.17, i % 2 ? 0.05 : D < 5 ? 0.06 : 0.12)));
      const room = (l) => { const h = l.flat(); return Math.min(...h.flatMap((p, i) => h.slice(i + 1).map((q) => Math.hypot(p[0] - q[0], p[1] - q[1])))); };
      L = all.filter((l) => pieces(l.map(line), sq).length === (D * D + D + 2) / 2).sort((a, b) => room(b) - room(a))[0];
    };
    const draw = () => {
      pic.clear();
      const all = pieces(L.map(line), sq), used = new Map();
      all.sort((a, b) => middle(b.poly)[1] - middle(a.poly)[1]);
      all.forEach(({ poly, on }) => {
        // Not the colour of any neighbour: pieces that differ in one line only.
        const near = new Set(on.map((v, i) => used.get(on.map((w, j) => (i === j ? 1 - w : w)).join(''))));
        const start = on.reduce((s, v, i) => s + v * (i + 1), 0) % pale.length, c = [...pale.keys()].map((i) => (i + start) % pale.length).find((i) => !near.has(i));
        used.set(on.join(''), c);
        pic.path(d(poly.map(P)), { fill: pale[c] });
      });
      L.forEach((l) => { const c = chord(line(l), sq); c && pic.line(...P(c[0]), ...P(c[1]), { w: 3 }); });
      all.forEach(({ poly }, i) => { const size = Math.sqrt(area(poly)) * side / 2; const tight = L.flat().some((p) => { const [u, v] = P(p), [x, y] = P(middle(poly)); return Math.hypot(u - x, v - y) < 20; }); if (size > 27 && !tight) { const [x, y] = P(middle(poly)), s = Math.min(24, size * 0.36); pic.text(x, y + s * 0.35, i + 1, { at: 'middle', size: Math.max(12, s), bold: true, color: C.ink2 }); } });
      pic.rect(off, off, side, side, { fill: 'none', color: C.faint, w: 1.5, r: 0 });
      L.flat().forEach((p, i) => pins.el.children[i]?.setAttribute('transform', `translate(${P(p)})`));
      const most = (D * D + D + 2) / 2, n = all.length;
      if (!S) [[70, `${D}`, D > 1 ? 'folds' : 'fold', C.ink], [190, `${n}`, 'pieces', C.teal], [310, `${most}`, 'the most you can have', C.muted]].forEach(([y, a, b, color]) => (pic.text(456, y, a, { size: 52, bold: true, color }), pic.text(456, y + 26, b, { size: 16, color: C.ink2 })));
      say(`${D} fold${D > 1 ? 's' : ''}: <b>${n} pieces</b>. The most possible is ${most}.${n < most ? ' Some lines don\'t cross inside the map.' : ''}`);
    };
    const pin = () => {
      pins.clear();
      L.forEach((l) => l.forEach((p, i) => {
        const h = pins.group(), move = (x, y) => { const f = (v) => Math.max(-0.97, Math.min(0.97, v)), q = [f(x), f(y)], o = l[1 - i]; if (Math.hypot(q[0] - o[0], q[1] - o[1]) > 0.15) (l[i] = p = q), draw(); };
        h.circle(0, 0, 20, { fill: '#000', opacity: 0 }), h.circle(0, 0, 8, { fill: '#fff', color: C.ink, w: 3 });
        h.el.setAttribute('aria-label', 'end of a line, move it with the arrow keys');
        grab(h.el, g.el, (x, y) => move(((x - off) / side) * 2 - 1, 1 - ((y - off) / side) * 2), (dx, dy) => move(p[0] + dx * 0.05, p[1] + dy * 0.05));
      }));
      draw();
    };
    slider(under, { label: 'folds', min: 1, max: 8, step: 1, value: 3 }, (v) => ((D = v), best(), pin()));
    button(under, 'Throw them again', () => { L = Array.from({ length: D }, () => make(rnd() * 2 * Math.PI, rnd() * 0.75)); pin(); });
    button(under, 'Best', () => (best(), pin()));
    best(), pin();
  },

  'tent-fold': (el) => {
    const S = small(el), W = S ? 360 : 680, g = svg(el, W, S ? 390 : 400, 'A zigzag with many equal teeth, and under it the strip of paper with all the spots that lie on top of each other.'), under = row(el), say = note(el), t = (x) => 2 * Math.max(0, x) - 4 * Math.max(0, x - 0.5);
    let K = 2, x = 0.3;
    const deep = (x) => Array.from({ length: K }).reduce((v) => t(v), x);
    const draw = () => {
      g.clear();
      const n = 2 ** K, a = axes(g, { x: 34, y: 34, w: W - 52, h: S ? 220 : 240, xs: [0, 1], ys: [0, 1], xt: [0, 0.25, 0.5, 0.75, 1], yt: [0, 0.5, 1], fmt: short }), y = deep(x), Y = a.Y(y), y0 = S ? 312 : 332, h = 34;
      g.text(4, 16, 'where each spot lands after folding', { size: 14, bold: true });
      // Every spot that lands at the same height: walk the folding backwards.
      let same = [y];
      for (let k = 0; k < K; k++) same = same.flatMap((v) => [v / 2, 1 - v / 2]);
      same = [...new Set(same.map((v) => +v.toFixed(6)))];
      for (let k = 0; k < n; k++) g.rect(a.X(k / n), y0, (a.X(1) - a.X(0)) / n, h, { r: 0, fill: k % 2 ? '#c9c9cf' : '#ececef' });
      same.forEach((v) => g.line(a.X(v), Y, a.X(v), y0 + h, { color: C.tealSoft, w: K > 4 ? 1 : 1.5 }));
      g.line(a.X(0), Y, a.X(1), Y, { color: C.teal, w: 1.5, dash: '5 5' });
      g.path(d(Array.from({ length: n + 1 }, (_, k) => [a.X(k / n), a.Y(k % 2)]), false), { w: K > 4 ? 2 : 3 });
      for (let k = 1; k < n; k++) g.circle(a.X(k / n), a.Y(k % 2), K > 4 ? 2.5 : 5, { fill: C.red });
      same.forEach((v) => [Y, y0 + h / 2].forEach((q) => g.circle(a.X(v), q, K > 4 ? 3 : 5, { fill: C.teal })));
      [Y, y0 + h / 2].forEach((q) => g.circle(a.X(x), q, 8, { color: '#fff', w: 2 }));
      g.text(a.X(0), y0 + h + 22, 'the strip, unfolded again', { size: 14, color: C.ink2 });
      g.text(a.X(1), y0 + h + 22, `${n} pieces`, { size: 15, bold: true, at: 'end' });
      const other = same.filter((v) => Math.abs(v - x) > 1e-4).length;
      say(`${K} row${K > 1 ? 's' : ''}, ${2 * K} neurons: <b>${n} pieces</b>. The spot ${x.toFixed(2)} ${other ? `lies on top of ${other} other${other > 1 ? 's' : ''}` : 'lies alone, at a corner'}.`);
    };
    slider(under, { label: 'rows', min: 1, max: 6, step: 1, value: K }, (v) => ((K = v), draw()));
    slider(under, { label: 'spot', min: 0, max: 1, step: 0.01, value: x, fmt: (v) => v.toFixed(2) }, (v) => ((x = v), draw()));
    draw();
  },

  'zigzag-fold': (el) => {
    const S = small(el), W = S ? 360 : 680, g = svg(el, W, 400, 'A zigzag with four parts. One crease at some height lands on all four parts of the strip.'), under = row(el), say = note(el);
    const z = (x) => 8 - 12 * Math.max(0, x - 0.1) + 7 * Math.max(0, x - 0.6) - 10 * Math.max(0, 0.8 - x), ends = [0, 0.1, 0.6, 0.8, 1], pale = ['#7cc9c1', '#f3b95f', '#8fb0f5', '#c9c9cf'], deep = ['#0b6f66', '#a35a05', '#1d4fc4', C.ink2];
    const draw = (c) => {
      g.clear();
      const a = axes(g, { x: 34, y: 34, w: W - 52, h: 236, xs: [0, 1], ys: [0, 1], xt: ends, yt: [0, 1], fmt: short }), y0 = 322, h = 38, hit = [];
      g.text(4, 16, 'where each spot lands after row one', { size: 14, bold: true });
      ends.slice(1).forEach((e, i) => {
        const s0 = ends[i], x = s0 + ((e - s0) * (c - z(s0))) / (z(e) - z(s0));
        hit.push(x);
        g.rect(a.X(s0), y0, a.X(e) - a.X(s0), h, { r: 0, fill: pale[i] });
        g.line(a.X(s0), a.Y(z(s0)), a.X(e), a.Y(z(e)), { color: deep[i], w: 4.5 });
        g.line(a.X(x), a.Y(c), a.X(x), y0, { color: C.redSoft, w: 1.5 });
        g.line(a.X(x), y0 - 3, a.X(x), y0 + h + 3, { color: C.red, w: 4 });
      });
      g.line(a.X(0), a.Y(c), a.X(1), a.Y(c), { color: C.red, w: 2.5, dash: '8 7' });
      hit.forEach((x) => g.circle(a.X(x), a.Y(c), 6, { fill: C.red, color: '#fff', w: 2 }));
      halo(g.text(a.X(c < 0.4 ? 0.25 : 0.54), a.Y(c) - 11, 'next crease', { at: 'middle', size: 14, bold: true, color: C.red }));
      g.text(a.X(0), y0 + h + 26, 'the strip, open again: 4 parts, 4 creases', { size: 14, color: C.ink2 });
      say(`One crease at height ${c.toFixed(2)}. On the open strip it appears <b>4 times</b>: at ${hit.map((x) => x.toFixed(2)).join(', ')}.`);
    };
    slider(under, { label: 'the next crease', min: 0.1, max: 0.9, step: 0.05, value: 0.5, fmt: (v) => v.toFixed(2) }, draw);
    draw(0.5);
  },

  'napkin-fold': (el) => {
    const S = small(el), W = S ? 360 : 680, g = svg(el, W, S ? 580 : 400, 'A small folded stack with a few straight cuts, and the same napkin opened: every box carries the same cuts, mirrored.'), under = row(el), say = note(el);
    const CUTS = [[1, -0.55, -0.12], [0.5, 1, -0.78], [1, 0.9, -1.22], [-0.25, 1, -0.17]], pale = ['#bfe5e1', '#fbdba7', '#cddcfc', '#f7c1c1', '#ddd2f5', '#e4e4e8', '#d3e9bd', '#fff0a8', '#f3cfe6', '#b9d9ea', '#e9d5bf'];
    let folds = 3, cuts = 2;
    const draw = () => {
      g.clear();
      const n = folds + 1, cells = pieces(CUTS.slice(0, cuts), box(0, 1)), big = S ? { x: 30, y: 246, s: 300 } : { x: 320, y: 40, s: 340 }, one = S ? { x: 30, y: 44, s: 130 } : { x: 34, y: 100, s: 180 };
      // One box, drawn at (x, y) with side s, turned over where the napkin was folded.
      const paint = (x, y, s, fx, fy, w) => {
        const P = ([a, b]) => [x + (fx ? 1 - a : a) * s, y + (fy ? b : 1 - b) * s];
        cells.forEach((c, i) => g.path(d(c.poly.map(P)), { fill: pale[i], w: 0 }));
        CUTS.slice(0, cuts).forEach((l) => { const c = chord(l, box(0, 1)); c && g.line(...P(c[0]), ...P(c[1]), { color: C.red, w }); });
      };
      const layers = Math.min(6, n * n);
      for (let k = layers - 1; k > 0; k--) g.rect(one.x + k * 5, one.y - k * 5 + 25, one.s, one.s, { r: 0, fill: '#fff', color: C.faint, w: 1.2 });
      paint(one.x, one.y + 25, one.s, 0, 0, 3.5);
      g.rect(one.x, one.y + 25, one.s, one.s, { r: 0, fill: 'none', color: C.ink, w: 2 });
      g.text(one.x, S ? 18 : 56, 'folded', { size: 16, bold: true });
      S ? (g.text(214, 104, `${n * n} layer${n > 1 ? 's' : ''}`, { size: 20, bold: true }), g.text(214, 130, `${cells.length} pieces`, { size: 16, color: C.ink2 }), g.text(214, 150, 'in each', { size: 16, color: C.ink2 })) : (g.text(one.x, 336, `${n * n} layer${n > 1 ? 's' : ''}`, { size: 22, bold: true }), g.text(one.x, 362, `${cells.length} pieces in each`, { size: 16, color: C.ink2 }));
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) paint(big.x + (i * big.s) / n, big.y + ((n - 1 - j) * big.s) / n, big.s / n, i % 2, j % 2, n > 3 ? 1.8 : 2.5);
      for (let i = 0; i <= n; i++) { const v = (i * big.s) / n; g.line(big.x + v, big.y, big.x + v, big.y + big.s, { color: C.ink, w: i % n ? 1.6 : 2 }), g.line(big.x, big.y + v, big.x + big.s, big.y + v, { color: C.ink, w: i % n ? 1.6 : 2 }); }
      g.text(big.x, big.y - 14, 'opened', { size: 16, bold: true });
      say(`${n} × ${n} = ${n * n} layer${n > 1 ? 's' : ''}. ${cuts} cut${cuts > 1 ? 's' : ''} make${cuts > 1 ? '' : 's'} ${cells.length} pieces in the stack. Opened: ${n * n} × ${cells.length} = <b>${n * n * cells.length} pieces</b>.`);
    };
    slider(under, { label: 'folds in each direction', min: 0, max: 4, step: 1, value: folds }, (v) => ((folds = v), draw()));
    slider(under, { label: 'cuts through the stack', min: 1, max: 4, step: 1, value: cuts }, (v) => ((cuts = v), draw()));
    draw();
  },

  'piece-count': (el) => {
    const S = small(el), W = S ? 360 : 680, g = svg(el, W, S ? 330 : 290, 'Bars: how many pieces the formula allows for each way to stack the same folds.'), under = row(el), say = note(el), last = (D) => (D * D + D + 2) / 2, N = (D, K) => (Math.floor(D / 2) + 1) ** (2 * (K - 1)) * last(D);
    let T = 128, on = 4;
    const draw = () => {
      g.clear();
      const ways = [1, 2, 4, 8].filter((K) => T / K >= 6), x0 = S ? 10 : 120, w = W - x0 - 14, X = (v) => x0 + (Math.log10(v) / 16) * w, step = S ? 70 : 58, top = 20, end = top + 4 * step;
      if (!ways.includes(on)) on = ways.at(-1);
      [0, 3, 6, 9, 12, 15].forEach((e) => (g.line(X(10 ** e), 8, X(10 ** e), end, { color: C.line, w: 1 }), g.text(X(10 ** e), end + 18, S ? { 0: '1', 3: '1,000', 6: 'million', 9: 'billion', 12: 'trillion', 15: '10¹⁵' }[e] : TENS[e], { at: e ? 'middle' : 'start', size: 12, color: C.muted })));
      ways.forEach((K, i) => {
        const D = T / K, v = N(D, K), y = top + i * step, q = g.group(), by = S ? y + 20 : y, h = S ? 30 : 36, bw = X(v) - x0, me = K === on, label = `${K === 1 ? 'one row' : `${K} rows`} of ${D}`, wide = bw > big(v).length * 9.4 + 16;
        q.rect(0, y - 4, W, step - 6, { fill: '#000', opacity: 0 });
        S ? q.text(x0, y + 13, label, { size: 14, bold: me }) : q.text(x0 - 12, y + 23, label, { at: 'end', size: 15, bold: me });
        q.rect(x0, by, bw, h, { r: 5, fill: K === 1 ? C.faint : me ? C.teal : '#4aa79d', color: me ? C.ink : null, w: 2.5 });
        q.text(wide ? x0 + bw - 10 : x0 + bw + 10, by + h / 2 + 5, big(v), { at: wide ? 'end' : 'start', size: 15, bold: true, color: wide ? '#fff' : C.ink });
        tap(q.el, () => ((on = K), draw()), label);
      });
      const D = T / on;
      say(on === 1 ? `One row of ${D} folds. Nothing is laid on top of anything: only the pizza number, <b>${big(last(D))}</b>.` : `${on} rows of ${D} folds: ${Math.floor(D / 2) + 1}<sup>${2 * (on - 1)}</sup> layers × ${big(last(D))} pieces in each = <b>${big(N(D, on))}</b>`);
    };
    const all = [24, 48, 64, 128];
    slider(under, { label: 'folds to spend', min: 0, max: 3, step: 1, value: 3, fmt: (v) => all[v] }, (v) => ((T = all[v]), draw()));
    draw();
  },

  'late-crease': (el) => {
    const S = small(el), W = S ? 360 : 680, g = svg(el, W, S ? 640 : 370, 'A map with three straight dashed creases, and one red crease that goes all the way round the middle with six corners.'), under = row(el), say = note(el), M = box(-1.5, 2.5);
    const draw = (t) => {
      g.clear();
      const b = board(g, { ...(S ? { x: 16, y: 26, s: 328 } : { x: 6, y: 26, s: 316 }), lo: -1.5, hi: 2.5 }), R = ring(t), tint = (h) => mix('#dff3f0', '#2aa296', h / 4.5), old = '#f0f0f2';
      // The lowered bowl in flat pieces, cut into bands so that its colour can follow its height.
      const cells = bowl(M).flatMap((c) => pieces([0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4].map((h) => [c.z[0], c.z[1], c.z[2] - t - h]), c.poly)
        .map((q) => { const z = [c.z[0], c.z[1], c.z[2] - t], h = at(z, middle(q.poly)); return { poly: q.poly, h, z: h > 0 ? z : [0, 0, 0], fill: h > 0 ? tint(h) : old, edge: h > 0 ? '#0d948833' : old }; }));
      cells.forEach((c) => b.poly(c.poly, { fill: c.fill, color: c.edge, w: 0.6 }));
      ISLAND.forEach((l, i) => { b.line(...chord(l, M), { color: C.muted, w: 1.5, dash: '5 5' }); const [x, y] = b.P([[1.95, -1.38], [0, -1.38], [2.24, 0]][i]); halo(g.text(x + (i === 1 ? 6 : 0), y - (i === 2 ? 7 : 0), `fold ${i + 1}`, { size: 13, color: C.ink2, at: ['end', 'start', 'middle'][i] })); });
      g.path(d(R.map(b.P)), { color: C.red, w: 4.5 });
      R.forEach((p) => g.circle(...b.P(p), 5, { fill: '#fff', color: C.red, w: 2.5 }));
      g.text(...b.P([0.36, 0.22]), 'flat: 0', { at: 'middle', size: 15, bold: true, color: C.muted });
      if (t >= 0.3) R.forEach((p, i) => { const q = R[(i + 1) % 6], [x0, y0] = b.P(p), [x1, y1] = b.P(q), l = Math.hypot(x1 - x0, y1 - y0), o = 14; halo(g.text((x0 + x1) / 2 + ((y1 - y0) / l) * o, (y0 + y1) / 2 - ((x1 - x0) / l) * o + 5, i + 1, { at: 'middle', size: 14, bold: true, color: C.red })); });
      b.frame();
      const T = table(g, { cx: S ? 180 : 510, cy: S ? 556 : 246, s: S ? 50 : 50, turn: -0.35, tip: 0.68, up: 0.45, mid: [0.5, 0.5] });
      g.text(S ? 16 : 352, S ? 404 : 18, 'the same sheet, from the side', { size: 13, color: C.muted });
      T.sheet(cells.map((c) => ({ ...c, edge: c.h > 0 ? '#0d948855' : old })));
      g.path(d(R.map((p) => T.P(p))), { color: C.red, w: 4 });
      say(`One neuron in row two: max(0, <i>r</i> − ${r2(t, 2)}). It has one crease, with <b>${R.length} straight parts</b>, and it turns a corner at every old fold.`);
    };
    slider(under, { label: 'lower the bowl by', min: 0.05, max: 1, step: 0.05, value: 0.5, fmt: (v) => r2(v, 2) }, draw);
    draw(0.5);
  },

  'town-counts': (el) => {
    const S = small(el), W = S ? 360 : 680, g = svg(el, W, S ? 400 : 380, 'Three lines: the formula climbs to 13 billion, the two trained networks stay in the thousands.'), under = row(el), say = note(el);
    // The two lower lines were measured: ours by tools/folds on a grid of nine million spots, the other by Welch Labs.
    const L = [['the formula', C.muted, [1, 2, 3, 4].map((k) => 289 ** (k - 1) * 529), '7 6'], ['Welch Labs measured', C.blue, [265, 1920, 7687, 28397]], ['our network, measured', C.teal, [244, 1077, 3588, 10440]]];
    let tens = true, on = 3;
    const draw = () => {
      g.clear();
      const o = { x: S ? 84 : 92, y: 30, w: S ? 262 : 404, h: S ? 300 : 290, xs: [0.6, 4.4] }, f = (v) => (tens ? Math.log10(v) : v / 1e9), a = axes(g, { ...o, ys: tens ? [2, 11] : [0, 14], yt: tens ? [2, 3, 4, 5, 6, 7, 8, 9, 10, 11] : [0, 5, 10], fmt: (v) => (tens ? TENS[v] : v ? `${v} billion` : '0') });
      g.text(4, 14, 'flat pieces', { size: 14, bold: true });
      [1, 2, 3, 4].forEach((k, i) => { const q = g.group(), w = o.w / 3.8; q.rect(a.X(k) - w / 2, o.y, Math.min(w, W - a.X(k) + w / 2), o.h + 28, { fill: i === on ? '#0d9488' : '#000', opacity: i === on ? 0.08 : 0, r: 8 }); q.text(a.X(k), o.y + o.h + 20, `row ${k}`, { at: 'middle', size: 14, bold: i === on }); tap(q.el, () => ((on = i), draw()), `row ${k}`); });
      L.forEach(([name, color, v, dash], i) => {
        g.path(d(v.map((n, k) => [a.X(k + 1), a.Y(f(n))]), false), { color, w: 3, dash }).style.pointerEvents = 'none';
        v.forEach((n, k) => (g.circle(a.X(k + 1), a.Y(f(n)), k === on ? 7 : 5, { fill: color, color: '#fff', w: 2 }).style.pointerEvents = 'none'));
        const y = a.Y(f(v[3]));
        if (S) halo(g.text(...(i === 0 ? [a.X(3.05), tens ? a.Y(8.7) : a.Y(6)] : tens ? [a.X(4.1), i === 1 ? a.Y(5.05) : a.Y(2.25)] : [a.X(1), a.Y(1.3) - (i - 1) * 20]), name, { size: 13, bold: true, color, at: tens || !i ? 'end' : 'start' }));
        else { const q = tens ? y + [4, -14, 16][i] : y - (i ? (2 - i) * 38 + 12 : 0); g.text(o.x + o.w + 12, q, name.replace(', measured', ''), { size: 14, bold: true, color }), g.text(o.x + o.w + 12, q + 17, big(v[3]), { size: 14, color }); }
      });
      const t = (v) => (v[0] === L[0][0] ? 'the formula allows' : v[0] === L[1][0] ? 'Welch Labs counted' : 'we counted');
      say(`After row ${on + 1}: ${t(L[0])} ${big(L[0][2][on])}, ${t(L[1])} ${big(L[1][2][on])}, ${t(L[2])} <b>${big(L[2][2][on])}</b>.${tens ? '' : ' On a normal scale, the real networks lie on the floor.'}`);
    };
    pick(under, ['scale of tens', 'normal scale'], (k) => ((tens = !k), draw()));
    draw();
  },

  'island-learn': (el) => {
    const S = small(el), W = S ? 360 : 680, g = svg(el, W, S ? 530 : 350, 'A round island, and the coast a small network draws while it learns.'), under = row(el), say = note(el), M = box(-1, 1), END = 12000;
    const defs = g.add('defs', {}, node('pattern', { id: 'c4-hatch', width: 7, height: 7, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, node('rect', { width: 7, height: 7, fill: C.redSoft }), node('rect', { width: 2.5, height: 7, fill: C.red }))), pic = g.group();
    let F = 6, seed = START[6], net, past, id = 0;
    const fresh = () => { stop(); net = learner(F, seed); past = [[0, net.right()]]; draw(); };
    const draw = () => {
      pic.clear();
      const b = board(pic, { ...(S ? { x: 20, y: 26, s: 320 } : { x: 6, y: 26, s: 290 }), lo: -1, hi: 1 }), coast = [];
      b.poly(M, { fill: '#eaf0fd' });
      const lines = net.W.map((w, i) => [...w, net.B[i]]);
      // In every flat piece the score is one tilted sheet: the land is where it is above zero, exactly.
      const land = pieces(lines, M).flatMap(({ poly, on }) => { const s = lines.reduce((s, l, i) => (on[i] ? s.map((v, j) => v + net.V[i] * l[j]) : s), [0, 0, net.c()]), p = clip(poly, s), c = chord(s, poly); if (c) coast.push(c); return p.length > 2 ? [p] : []; });
      const r = Math.sqrt(0.4) * (b.X(1) - b.X(0)), circle = `M${b.X(0) - r} ${b.Y(0)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`, all = land.map((p) => d(p.map(b.P))).join('');
      pic.path(all, { fill: '#bfe5e1', color: '#bfe5e1', w: 0.8 });
      pic.add('path', { d: all + circle, fill: 'url(#c4-hatch)', 'fill-rule': 'evenodd', opacity: 0.75 });
      let gone = 0, off = 0;
      lines.forEach((l) => { const c = chord(l, M); if (c) b.line(...c, { color: C.ink2, w: 1.8, dash: '7 6' }); else M.every((p) => at(l, p) < 0) ? gone++ : off++; });
      coast.forEach((c) => b.line(...c, { color: C.teal, w: 4 }));
      pic.path(circle, { w: 1.8 });
      b.frame();
      const now = past.at(-1), o = S ? { x: 40, y: 418, w: 300, h: 76 } : { x: 350, y: 60, w: 310, h: 180 }, a = axes(pic, { ...o, xs: [0, END], ys: [40, 100], xt: [0, 4000, 8000, 12000], yt: [50, 75, 100], fmt: big, xl: S ? '' : 'lessons' });
      pic.text(o.x - 30, o.y - 18, 'spots right, out of 100', { size: 14, bold: true });
      pic.path(d(past.map(([n, v]) => [a.X(n), a.Y(Math.max(40, v))]), false), { color: C.teal, w: 3 });
      pic.circle(a.X(now[0]), a.Y(Math.max(40, now[1])), 6, { fill: C.teal, color: '#fff', w: 2 });
      if (!S) { const k = (y, fill, t, color) => (pic.rect(350, y, 24, 14, { r: 3, fill, color, w: 1.5 }), pic.text(384, y + 12, t, { size: 13, color: C.ink2 })); k(290, '#bfe5e1', 'land, says the network', C.teal), k(314, 'url(#c4-hatch)', 'wrong'), pic.circle(520, 321, 7, { fill: 'none', color: C.ink, w: 1.8 }), pic.text(534, 326, 'the true coast', { size: 13, color: C.ink2 }); }
      say(`${big(now[0])} lessons. <b>${Math.round(now[1])} of 100 spots right.</b>${gone ? ` ${gone} fold${gone > 1 ? 's' : ''} asleep.` : ''}${off ? ` ${off} fold${off > 1 ? 's have' : ' has'} no crease on this map.` : ''}`);
    };
    const go = button(under, 'Learn', () => { if (id) return stop(); if (net.n() >= END) fresh(); go.textContent = 'Pause'; id = requestAnimationFrame(tick); });
    const stop = () => { cancelAnimationFrame(id); id = 0; go.textContent = net && net.n() >= END ? 'Learn again' : 'Learn'; };
    const tick = () => { for (let k = 0; k < 60; k++) net.lesson(); past.push([net.n(), net.right()]); draw(); net.n() < END ? (id = requestAnimationFrame(tick)) : stop(); };
    button(under, 'New random start', () => ((seed = seed * 7 + 13) % 100003, (seed %= 100003), fresh()));
    pick(under, ['3 folds', '6 folds', '12 folds'], (k) => ((F = [3, 6, 12][k]), (seed = START[F]), fresh()), 1);
    fresh();
    return stop;
  },

  'dead-fold': (el) => {
    const S = small(el), W = S ? 360 : 680, g = svg(el, W, 360, 'One fold over inputs from 0 to 1. The sheet hangs below zero everywhere, so nothing comes out.'), under = row(el), say = note(el), o = { x: 40, y: 34, w: W - 56, h: S ? 290 : 300, xs: [0, 1], ys: [-1.3, 1.2], xt: [0, 0.5, 1], yt: [-1, 0, 1], fmt: short };
    let w = -1, b = -0.2, leak = 0, done = 0, halt = () => {}, rnd = dice(5), quiet = false;
    const bend = (z) => (z > 0 ? z : leak * z);
    const lesson = () => { const x = rnd(), z = w * x + b, k = (bend(z) - x) * (z > 0 ? 1 : leak); w -= 0.1 * k * x; b -= 0.1 * k; };
    const draw = () => {
      g.clear();
      g.rect(o.x, o.y + (o.h * 1.2) / 2.5, o.w, (o.h * 1.3) / 2.5, { fill: '#fdf0f0', r: 0 });
      const a = axes(g, o), sheet = (x) => w * x + b, c = -b / w, inside = c > 0 && c < 1, dead = Math.max(b, w + b) <= 0;
      g.text(4, 16, 'height', { size: 13, color: C.ink2 });
      g.text(o.x + o.w / 2, a.Y(-1.22), 'under the table', { at: 'middle', size: 13, color: C.red });
      a.curve((x) => x, { color: '#c9c9cf', w: 8 });
      a.curve(sheet, { color: C.ink2, w: 2, dash: '7 7' });
      a.curve((x) => bend(sheet(x)), { color: C.teal, w: 4.5 });
      const mark = (x, y, t, color, dy) => halo(g.text(a.X(x), a.Y(y) + dy, t, { size: 14, bold: true, color, at: 'middle' }));
      mark(0.6, 0.6, 'the truth', C.muted, -18);
      // The name of the sheet goes under it, on the side where the sheet is out of the way.
      const spot = (w < 0 ? [0.6, 0.45] : [0.35, 0.05]).find((x) => sheet(x) > -1 && sheet(x) < -0.2);
      if (spot != null) halo(g.text(a.X(spot), a.Y(sheet(spot)) + 24, 'the sheet, before the bend', { size: 14, bold: true, color: C.ink2, at: w < 0 ? 'end' : 'start' }));
      const y1 = bend(sheet(0.82)), far = Math.abs(y1 - 0.82) > 0.12;
      if (dead) mark(0.8, 0, 'what comes out: flat', C.teal, -12);
      else if (far && y1 < 1.1) mark(0.82, y1, 'what comes out', C.teal, y1 < 0.3 ? -14 : 24);
      if (inside) g.circle(a.X(c), a.Y(0), 7, { fill: C.red, color: '#fff', w: 2 }), mark(Math.max(0.09, Math.min(0.91, c)), 0, 'crease', C.red, w > 0 ? -14 : 24);
      let k = 0;
      for (let i = 0; i <= 200; i++) { const x = i / 200, z = sheet(x); k += ((bend(z) - x) * (z > 0 ? 1 : leak) * x) / 201; }
      const off = inside ? '' : 'The crease is off the map. ', near = Math.abs(w - 1) + Math.abs(b) < 0.06, size = Math.abs(k) < 0.0005 && k ? 'almost 0' : Math.abs(k).toFixed(3);
      say(`${done ? `${big(done)} lessons. ` : ''}${dead && !leak ? `${off}Blame arriving at <i>w</i>: <b>0</b>. ${done ? 'It did not move, and it never will.' : 'It will never move.'}` : near && done ? '<b>It learned it.</b> What goes in comes out: <i>w</i> is about 1, <i>b</i> about 0.' : `${off}Blame arriving at <i>w</i>: <b>${size}</b>. ${dead ? 'Small, but it moves.' : 'It can learn.'}`}`);
    };
    const reset = () => (halt(), (done = 0), (rnd = dice(5)));
    const sb = slider(under, { label: 'bias <i>b</i>', min: -1, max: 1, step: 0.01, value: b, fmt: (v) => r2(v, 2) }, (v) => { if (!quiet) reset(), (b = v), draw(); });
    const sw = slider(under, { label: 'weight <i>w</i>', min: -2, max: 2, step: 0.01, value: w, fmt: (v) => r2(v, 2) }, (v) => { if (!quiet) reset(), (w = v), draw(); });
    const show = () => ((quiet = true), sb.set(b), sw.set(w), (quiet = false), draw());
    pick(under, ['sharp bend', 'leaky bend'], (k) => (reset(), (leak = k ? 0.01 : 0), draw()));
    button(under, 'Teach it 1,000 times', () => { halt(); const from = done; halt = play(1500, (e, k = 1) => { while (done < from + Math.round(1000 * k)) lesson(), done++; show(); }); });
    button(under, 'Start again', () => (reset(), (w = -1), (b = -0.2), show()));
    draw();
    return () => halt();
  },

  'shape-boxes': (el) => {
    const S = small(el), W = S ? 360 : 680, cw = S ? 37 : 40, ch = 27, maxB = S ? 4 : 6, maxD = 4, col = { 2: C.blue, D: C.teal, B: C.ink, 1: C.muted };
    const gapY = 74, g = svg(el, W, S ? 4 * gapY + (3 * maxB + 5) * ch + 16 : 192 + 12 * ch, 'The tables of a small network drawn as boxes, each with its number of lines and columns.'), under = row(el), say = note(el), spots = [[0.2, 0.3], [1, 1], [0.8, 0.5], [-0.5, -0.5], [0, 2], [0.5, 0]];
    let B = 3, D = 3;
    const draw = () => {
      g.clear();
      const live = D === 3, X = spots.slice(0, B), Z = X.map((p) => ISLAND.map((l) => at(l, p))), H = Z.map((r) => r.map((v) => Math.max(0, v))), Q = H.map((h) => { const r = h[0] + h[1] + h[2]; return [1 - r, r]; }), size = { 2: 2, B, D, 1: 1 };
      const t = (name, r, c, num) => ({ name, r, c, num }), P = {
        X: t('X', 'B', '2', X), W1: t('W_1^T', '2', 'D', [0, 1].map((j) => ISLAND.map((l) => l[j]))), b1: t('b_1^T', '1', 'D', [ISLAND.map((l) => l[2])]), Z: t('Z', 'B', 'D', Z),
        H: t('H', 'B', 'D', H), W2: t('W_2^T', 'D', '2', [[-1, 1], [-1, 1], [-1, 1]]), b2: t('b_2^T', '1', '2', [[1, 0]]), S: t('S', 'B', '2', Q),
      };
      // One line of boxes, all standing on the same floor.
      const place = {};
      const line = (floor, parts) => {
        const gap = S ? 26 : 32, w = parts.reduce((s, p) => s + (P[p] ? size[P[p].c] * cw : gap), 0);
        let x = (W - w) / 2, prev;
        for (const p of parts) {
          if (!P[p]) { g.text(x + gap / 2, floor - ch / 2 + (p === '·' ? 7 : 6), p, { at: 'middle', size: 20, color: C.ink2 }); x += gap; continue; }
          const { name, r, c, num } = P[p], R = size[r], K = size[c], bw = K * cw, bh = R * ch, y = floor - bh, weight = /[Wb]/.test(p);
          place[p] = { x, y, bw, bh };
          g.rect(x, y, bw, bh, { r: 3, fill: weight ? '#e2f2f0' : '#f1f1f4' });
          for (let i = 1; i < K; i++) g.line(x + i * cw, y, x + i * cw, floor, { color: '#fff', w: 1.5 });
          for (let i = 1; i < R; i++) g.line(x, y + i * ch, x + bw, y + i * ch, { color: '#fff', w: 1.5 });
          if (live) num.forEach((row, i) => row.forEach((v, j) => g.text(x + (j + 0.5) * cw, y + (i + 0.5) * ch + 4.5, short(v), { at: 'middle', size: S ? 14 : 15, color: p === 'Z' && v < 0 ? C.red : C.ink })));
          g.line(x, y, x, floor, { color: col[r], w: 4 }), g.line(x, floor, x + bw, floor, { color: col[c], w: 4 });
          maths(g, x + bw / 2, y - 9, name, { at: 'middle', size: 16 });
          const l = g.text(x + bw / 2, floor + 19, '', { at: 'middle', size: 13, mono: true, bold: true });
          [[R, col[r]], ['×', C.muted], [K, col[c]]].forEach(([s, fill]) => { const n = node('tspan', { fill }); n.textContent = s; l.append(n); });
          if (prev && prev.c === r && r !== '1' && prev.p !== 'b1' && /W/.test(p)) { const a = prev.x + prev.bw / 2 + 11, b = x + bw / 2 - 11; g.path(`M${a} ${floor + 25}Q${(a + b) / 2} ${floor + 38} ${b} ${floor + 25}`, { color: col[r], w: 2 }), g.text((a + b) / 2, floor + 46, 'must match', { at: 'middle', size: 12, color: col[r] }); }
          prev = { p, c, x, bw };
          x += bw;
        }
      };
      if (S) {
        const r1 = Math.max(B, 2) * ch, r3 = Math.max(B, D) * ch, f1 = 30 + r1 + ((3 * maxB + 5) * ch - r1 - r3 - 2 * B * ch) / 2, u = f1 + gapY + B * ch + 4;
        line(f1, ['X', '·', 'W1']);
        line(u, ['+', 'b1', '=', 'Z']);
        const v = u + gapY + Math.max(B, D) * ch + 8;
        g.text(180, u + 42, 'bend: below zero becomes 0 ↓', { at: 'middle', size: 13, bold: true, color: C.red });
        line(v, ['H', '·', 'W2']);
        line(v + gapY + B * ch + 4, ['+', 'b2', '=', 'S']);
      } else {
        const r1 = Math.max(B, 2) * ch, r2 = Math.max(B, D) * ch, a = 30 + r1 + (12 * ch - r1 - r2) / 2, b = a + 104 + r2;
        line(a, ['X', '·', 'W1', '+', 'b1', '=', 'Z']);
        const z = place.Z, m = z.x + z.bw / 2;
        g.arrow(m, a + 27, m, a + 50, { color: C.red, w: 2.5 });
        g.text(m, a + 68, 'bend: below zero → 0', { at: 'middle', size: 13, bold: true, color: C.red });
        line(b, ['H', '·', 'W2', '+', 'b2', '=', 'S']);
      }
      say(`Knobs: 2×${D} + ${D} + ${D}×2 + 2 = <b>${4 * D + D + 2}</b>. Spots in one go: <b>${B}</b>.${live ? '' : ' (The numbers belong to the island, with 3 folds.)'}`);
    };
    slider(under, { label: 'spots in the batch', min: 1, max: maxB, step: 1, value: B }, (v) => ((B = v), draw()));
    slider(under, { label: 'folds in the row', min: 2, max: maxD, step: 1, value: D }, (v) => ((D = v), draw()));
    draw();
  },

  'copy-floor': (el) => {
    const S = small(el), W = S ? 360 : 680, H = S ? 400 : 352, g = svg(el, W, H, 'Two towers of 20 floors. On the left the number drifts away, on the right it stays close to 1.'), under = row(el), say = note(el), F = 20;
    let size = 0.25, seed = 9;
    const draw = () => {
      g.clear();
      const rnd = dice(seed), e = Array.from({ length: F }, () => (rnd() * 2 - 1) * size), ends = [], w = S ? 164 : 300, max = 2.5, h = 13;
      [[0, S ? ['every floor', 'builds it again'] : ['Every floor builds it again'], C.red, (x, k) => x * (1 + k)], [W - w, S ? ['keep it, add a bit', 'mistakes ÷ 10'] : ['Keep it, add a bit. Mistakes ÷ 10'], C.teal, (x, k) => x + 0.1 * k * x]].forEach(([x0, title, color, up]) => {
        const X = (v) => x0 + 4 + (Math.min(v, max) / max) * (w - 14), base = H - 30;
        title.forEach((t, i) => g.text(x0 + 4, 18 + i * 18, t, { size: 15, bold: true }));
        let x = 1;
        for (let k = 0; k < F; k++) { x = up(x, e[k]); const y = base - (k + 1) * h; g.rect(x0 + 4, y, X(x) - x0 - 4, h - 3, { r: 2, fill: color, opacity: 0.35 + (0.5 * k) / F }); if (x > max) g.path(`M${X(x) - 2} ${y}l7 ${(h - 3) / 2}l-7 ${(h - 3) / 2}Z`, { fill: color }); }
        ends.push(x);
        g.line(X(1), base - F * h - 6, X(1), base + 4, { w: 2, dash: '4 4' });
        g.text(X(1), base + 22, 'in: 1.00', { at: 'middle', size: 14, bold: true });
        g.text(x0 + 4, base - F * h - 14, `out: ${x.toFixed(2)}`, { size: S ? 22 : 26, bold: true, color });
      });
      say(size ? `Left: 1.00 became <b>${ends[0].toFixed(2)}</b>. Right: 1.00 became <b>${ends[1].toFixed(2)}</b>. The same dice for both, but on the right each mistake is ten times smaller, because there a floor may start near zero.` : 'Every knob is perfect, so both towers pass the number on. Now make the knobs a little wrong.');
    };
    slider(under, { label: 'how wrong the knobs are', min: 0, max: 0.5, step: 0.01, value: size, fmt: (v) => (v ? `±${v.toFixed(2)}` : '0') }, (v) => ((size = v), draw()));
    button(under, 'Other random knobs', () => (seed++, draw()));
    draw();
  },

  'bend-zoo': (el) => {
    const S = small(el), W = S ? 360 : 680, g = svg(el, W, 470, 'The sharp bend and a softer one, and how steep each of them is.'), under = row(el), say = note(el);
    // The bell curve, and its area up to z, added up slice by slice.
    const bell = (z) => Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI), Phi = (z) => { const n = 60, h = z / n; let s = bell(0) + bell(z); for (let i = 1; i < n; i++) s += bell(i * h) * (i % 2 ? 4 : 2); return 0.5 + (s * h) / 3; };
    const K = [
      { n: 'GELU', f: (z) => z * Phi(z), s: (z) => Phi(z) + z * bell(z) },
      { n: 'Swish', f: (z) => z * sigmoid(z), s: (z) => sigmoid(z) + z * sigmoid(z) * (1 - sigmoid(z)) },
      { n: 'leaky', f: (z) => (z > 0 ? z : 0.1 * z), s: (z) => (z > 0 ? 1 : 0.1), sharp: true },
    ], R = { n: 'ReLU', f: (z) => Math.max(0, z), s: (z) => +(z > 0), sharp: true };
    let z = -1, k = K[0];
    const draw = () => {
      g.clear();
      const o = { x: 34, w: W - 50, xs: [-4, 2], xt: [-4, -3, -2, -1, 0, 1, 2], yAt: -4, fmt: short }, a = axes(g, { ...o, y: 34, h: 216, ys: [-0.5, 1.6], yt: [0, 1] }), b = axes(g, { ...o, y: 324, h: 100, ys: [-0.25, 1.2], yt: [0, 1], xl: '' });
      g.text(4, 18, 'what comes out', { size: 14, bold: true }), g.text(4, 308, 'how steep it is there', { size: 14, bold: true });
      const X = a.X(z);
      [[a, -0.5, 1.6], [b, -0.25, 1.2]].forEach(([q, lo, hi]) => g.line(X, q.Y(lo), X, q.Y(hi), { color: C.blueSoft, w: 2 }));
      const slope = (q, c) => (q.sharp ? (b.curve(q.s, { ...c, to: -0.001 }), b.curve(q.s, { ...c, from: 0.001 })) : b.curve(q.s, c));
      for (const [q, c] of [[k, { color: C.teal, w: 5 }], [R, { color: C.ink, w: 2.5, dash: '7 6' }]]) a.curve(q.f, c), slope(q, c);
      for (const [q, color, size] of [[k, C.teal, 8], [R, C.ink, 5]]) [[a, q.f(z)], [b, q.s(z)]].forEach(([p, v]) => v <= 1.6 && g.circle(X, p.Y(v), size, { fill: color, color: '#fff', w: 2 }));
      [[k.n === 'leaky' ? 'leaky, slope 0.1 below zero' : k.n, C.teal, 5], ['ReLU', C.ink, 2.5, '7 6']].forEach(([n, color, w, dash], i) => { const y = 56 + i * 24; g.line(54, y - 5, 88, y - 5, { color, w, dash }), halo(g.text(98, y, n, { size: 15, bold: true, color })); });
      const at0 = (q) => (q.sharp && z === 0 ? 'a corner, no single slope' : `slope ${r2(q.s(z), 2)}`);
      say(`At <i>z</i> = ${r2(z)}. ReLU gives ${r2(R.f(z), 2)}, ${at0(R)}. ${k.n === 'leaky' ? 'The leaky one' : k.n} gives <b>${r2(k.f(z), 2)}</b>, <b>${at0(k)}</b>.`);
    };
    slider(under, { label: '<i>z</i>', min: -4, max: 2, step: 0.1, value: z, fmt: r2 }, (v) => ((z = Math.abs(v) < 0.05 ? 0 : v), draw()));
    pick(under, ['GELU', 'Swish', 'leaky'], (i) => ((k = K[i]), draw()));
    draw();
  },

  'gate-knob': (el) => {
    const S = small(el), W = S ? 360 : 680, g = svg(el, W, S ? 530 : 520, 'Two sheets, one of them the volume, and under them the two multiplied: a curve with no straight piece.'), under = row(el), say = note(el), swish = (v) => v * sigmoid(v);
    let x = 1, w = 2;
    const draw = () => {
      g.clear();
      const knob = (v) => swish(w * v), sound = (v) => v + 1, both = (v) => knob(v) * sound(v), half = S ? 134 : 270, x2 = S ? 210 : 390, o = { xs: [-3, 2], yAt: -3, fmt: short };
      [[S ? 28 : 34, 'the volume', `Swish(${short(w)}x)`, knob, C.blue], [x2, 'the sound', 'x + 1', sound, C.ink]].forEach(([px, n, sub, f, color]) => {
        const a = axes(g, { ...o, x: px, y: 52, w: half, h: 120, ys: [-2, 6], xt: [-3, 0, 2], yt: [0, 3, 6] });
        g.text(px - 24, 18, n, { size: 15, bold: true, color }), g.text(px - 24, 37, sub, { size: 14, color: C.ink2 });
        g.line(a.X(x), a.Y(-2), a.X(x), a.Y(6), { color: C.line, w: 2 });
        a.curve(f, { color, w: 3.5 }), g.circle(a.X(x), a.Y(f(x)), 6, { fill: color, color: '#fff', w: 2 });
        const y = f(x);
        halo(g.text(a.X(x) - 10, a.Y(y) - 10, short(y, Math.abs(y) < 0.1 ? 3 : 2), { size: 15, bold: true, color, at: a.X(x) < px + 50 ? 'start' : 'end' }));
      });
      g.text(S ? 187 : 347, 120, '×', { at: 'middle', size: 24, color: C.muted });
      const a = axes(g, { ...o, x: S ? 34 : 40, y: 244, w: W - 58, h: S ? 236 : 226, ys: [-1, 18], xt: [-3, -2, -1, 0, 1, 2], yt: [0, 5, 10, 15], xl: 'x' });
      g.text(4, 226, 'the two multiplied', { size: 15, bold: true, color: C.teal });
      g.line(a.X(x), a.Y(-1), a.X(x), a.Y(18), { color: C.line, w: 2 });
      a.curve(both, { color: C.teal, w: 5 }), g.circle(a.X(x), a.Y(both(x)), 8, { fill: C.teal, color: '#fff', w: 2 });
      halo(g.text(a.X(x) - 12, a.Y(both(x)) - 14, short(both(x)), { size: 18, bold: true, color: C.teal, at: x < -2 ? 'start' : 'end' }));
      const p = (v) => (v < 0 ? `(${short(v)})` : short(v));
      say(`At <i>x</i> = ${r2(x)}: volume ${short(knob(x), Math.abs(knob(x)) < 0.1 ? 3 : 2)} × sound ${p(sound(x))} = <b>${short(both(x))}</b>.${Math.abs(knob(x)) < 0.1 ? ' The volume is almost zero, so nearly nothing gets through.' : ''}`);
    };
    slider(under, { label: '<i>x</i>', min: -3, max: 2, step: 0.1, value: x, fmt: r2 }, (v) => ((x = Math.abs(v) < 0.05 ? 0 : v), draw()));
    slider(under, { label: 'the volume\'s weight', min: 0.5, max: 3, step: 0.5, value: w, fmt: short }, (v) => ((w = v), draw()));
    draw();
  },

  'knob-share': (el) => {
    const S = small(el), W = S ? 360 : 680, g = svg(el, W, S ? 520 : 350, 'A hundred squares for all the knobs of GPT-3. Two thirds of them are the tables of this page.'), under = row(el), say = note(el), d0 = 12288;
    const word = (50257 + 2048) * d0, fold = 2 * d0 * 4 * d0 + 5 * d0, look = 4 * d0 * d0 + 4 * d0, all = word + 96 * (fold + look), bn = (v) => (v / 1e9).toFixed(v < 1e10 ? 1 : 0);
    const draw = (floors) => {
      g.clear();
      const part = [[floors * fold, C.teal, 'tables that fold'], [floors * look, C.blue, 'attention'], [word, C.muted, 'the word list']], c = 32, x0 = S ? 20 : 8, sq = [];
      let sum = 0, k = 0;
      part.forEach(([v, color]) => { sum += v; for (; k < Math.round((sum / all) * 100); k++) sq.push(color); });
      for (let i = 0; i < 100; i++) g.rect(x0 + (i % 10) * c, 8 + Math.floor(i / 10) * c, c - 4, c - 4, { r: 5, fill: sq[i] || '#fff', color: sq[i] ? null : C.line, w: 1.5 });
      part.forEach(([v, color, n], i) => { const x = S ? 20 : 370, y = S ? 366 + i * 50 : 60 + i * 88; g.rect(x, y - 16, 22, 22, { r: 5, fill: color }), g.text(x + 34, y + 2, n, { size: S ? 16 : 18, bold: true, color }), g.text(S ? 340 : x + 34, S ? y + 2 : y + 28, `${bn(v)} billion`, { size: 16, at: S ? 'end' : 'start', color: C.ink2 }); });
      const now = floors * (fold + look) + word;
      say(`${floors} floor${floors === 1 ? '' : 's'}: ${bn(now)} billion knobs. ${floors ? `The tables that fold are <b>${Math.round((100 * floors * fold) / now)} of every 100</b>.` : 'So far there is only the list of words.'}`);
    };
    slider(under, { label: 'floors', min: 0, max: 96, step: 1, value: 96 }, draw);
    draw(96);
  },

  'dots-to-table': (el) => {
    const S = small(el), W = S ? 360 : 680, g = svg(el, W, S ? 480 : 300, 'A picture of four by four dots, and the line that the program makes of one of them.'), say = note(el);
    const N = 4, land = [[0, 0, 1, 0], [0, 1, 1, 1], [0, 1, 1, 0], [0, 0, 0, 0]], x0 = 48, y0 = 48, s = 224;
    let on = [0, 2];
    const draw = () => {
      g.clear();
      const c = s / N, [r, k] = on, v = land[r][k], east = ((k + 0.5) / N) * 2 - 1, north = 1 - ((r + 0.5) / N) * 2;
      g.text(x0, 18, 'col →', { size: 13, color: C.muted }), g.text(4, 66, 'row', { size: 13, color: C.muted }), g.text(12, 84, '↓', { size: 13, color: C.muted });
      for (let i = 0; i < N; i++) g.text(x0 + (i + 0.5) * c, 40, i, { at: 'middle', size: 14, bold: i === k, color: i === k ? C.teal : C.ink2 }), g.text(x0 - 10, y0 + (i + 0.5) * c + 5, i, { at: 'end', size: 14, bold: i === r, color: i === r ? C.teal : C.ink2 });
      land.forEach((line, i) => line.forEach((q, j) => tap(g.rect(x0 + j * c, y0 + i * c, c, c, { r: 0, fill: q ? '#fff' : '#27272a', color: C.faint, w: 1 }), () => ((on = [i, j]), (land[i][j] = 1 - q), draw()), `row ${i}, col ${j}, ${q ? 'land' : 'sea'}`)));
      g.rect(x0 + k * c + 2, y0 + r * c + 2, c - 4, c - 4, { r: 3, fill: 'none', color: C.teal, w: 5 }).style.pointerEvents = 'none';
      const x = S ? 8 : 330, y = S ? 316 : 70;
      g.text(x, y, 'the line of this dot', { size: 15, bold: true });
      [['east', `(${k} + 0.5) / 4 × 2 − 1`, r2(east, 2)], ['north', `1 − (${r} + 0.5) / 4 × 2`, r2(north, 2)], ['answer', v ? 'white, so land' : 'black, so sea', v]].forEach(([n, how, out], i) => { const q = y + 40 + i * 42; g.text(x, q, n, { size: 15, bold: true }), g.text(x + 62, q, how, { size: 14, mono: true, color: C.ink2 }), g.text(W - 12, q, out, { at: 'end', size: 18, bold: true, color: C.teal }); });
      say(`Row ${r}, col ${k}: the question is (${r2(east, 2)}, ${r2(north, 2)}), the answer is <b>${v}</b>. A picture of 4 by 4 dots makes 16 such lines.`);
    };
    draw();
  },

  'width-bars': (el) => {
    // Measured with the program printed on the pages "Train it for real" and "Press Run".
    const S = small(el), W = S ? 360 : 680, g = svg(el, W, S ? 420 : 364, 'Four networks: how many knobs each has, and how many spots each gets right.'), under = html('div'), say = note(el);
    const N = [['one row of 3', 17, 77], ['one row of 128', 642, 89], ['one row of 1,000', 5002, 93], ['four rows of 32', 3330, 96]];
    let on = 3;
    const LAZY = 69; // Belgium is 31 of 100 spots of this map
    el.insertBefore(under, el.lastChild);
    const draw = () => {
      g.clear();
      const h = S ? 98 : 84, x0 = S ? 84 : 230, w = W - x0 - 66;
      N.forEach(([n, knobs, right], i) => {
        const y = 4 + i * h, me = i === on, q = g.group(), t = S ? y + 26 : y;
        q.rect(2, y, W - 4, h - 8, { r: 10, fill: me ? '#eef8f7' : '#fff', color: me ? C.teal : C.line, w: me ? 3 : 1.5 });
        q.text(14, S ? y + 20 : y + 43, n, { size: 15, bold: true });
        [['knobs', knobs / 5002, C.faint, big(knobs)], ['right', right / 100, C.teal, `${right}%`]].forEach(([name, v, fill, val], j) => { const by = t + (S ? 6 : 14) + j * 27; q.text(x0 - 10, by + 14, name, { at: 'end', size: 13, color: C.ink2 }), q.rect(x0, by, Math.max(2, v * w), 19, { r: 4, fill }), q.text(x0 + Math.max(2, v * w) + 7, by + 15, val, { size: 14, bold: true }); });
        q.line(x0 + (LAZY / 100) * w, t + (S ? 6 : 14) + 25, x0 + (LAZY / 100) * w, t + (S ? 6 : 14) + 48, { w: 2.5, dash: '4 4' });
        const cover = q.rect(2, y, W - 4, h - 8, { fill: '#000', opacity: 0 });
        tap(cover, () => ((on = i), draw()), n);
      });
      g.line(14, 4 + 4 * h + 8, 14, 4 + 4 * h + 22, { w: 2.5, dash: '4 4' }), g.text(24, 4 + 4 * h + 20, S ? '69%: always say “Netherlands”' : '69%: what you get by always saying “Netherlands”', { size: 13, color: C.ink2 });
      const [n, knobs, right] = N[on];
      say(`${n[0].toUpperCase()}${n.slice(1)}: ${big(knobs)} knobs, <b>${right} of 100</b> new spots right.${on === 0 ? ` Only ${right - LAZY} more than always saying “Netherlands”.` : on === 2 ? ' The most knobs, and still not the best.' : on === 3 ? ' Fewer knobs than the row of 1,000, and more right.' : ''}`);
    };
    draw();
  },

  'loop-ring': (el) => {
    const S = small(el), W = S ? 360 : 680, g = svg(el, W, S ? 590 : 390, 'Five steps in a ring, with one knob in the middle that learns.'), under = row(el), say = note(el), names = ['forward', 'loss', 'zero_grad', 'backward', 'step'];
    let on, w, says, loss, pocket, path, forget = false, timer = 0;
    const START0 = () => ((on = 0), (w = 1), (says = 2), (loss = null), (pocket = null), (path = [1]));
    // One line of the program. x = 2, the truth is 6, so the right knob is 3.
    const run = [() => (says = 2 * w), () => (loss = (says - 6) ** 2), () => (pocket = 0), () => (pocket = (pocket || 0) + 2 * (says - 6) * 2), () => ((w -= 0.05 * pocket), path.push(w))];
    const next = () => { on = (on + 1) % 5; if (on === 2 && forget) on = 3; run[on](); draw(); };
    const words = () => [
      `Forward: knob times input. ${short(w)} × 2 = <b>${short(says)}</b>. The right answer is 6.`,
      `Loss: how wrong? (${short(says)} − 6)² = <b>${short(loss ?? 0)}</b>.`,
      'zero_grad: the pocket is wiped. <b>Old blame is gone.</b>',
      `Backward: the blame 2 × (${short(says)} − 6) × 2 = ${short(4 * (says - 6))} goes into the pocket.${forget && path.length > 1 ? ` The old blame is still in there. Together: <b>${short(pocket ?? 0)}</b>.` : ''}`,
      `Step: the knob moves by −0.05 × (${short(pocket ?? 0)}). Now <i>w</i> = <b>${short(w)}</b>. The right knob is 3.`,
    ][on];
    const draw = () => {
      g.clear();
      const cx = S ? 180 : 196, cy = S ? 186 : 196, R = S ? 136 : 146, r = 37, A = (i) => -Math.PI / 2 + (i * 2 * Math.PI) / 5, P = (a) => [cx + R * Math.cos(a), cy + R * Math.sin(a)];
      names.forEach((n, i) => { const e = A(i + 1) - 0.36, [x0, y0] = P(A(i) + 0.32), [x1, y1] = P(e - 0.02); g.path(`M${x0} ${y0}A${R} ${R} 0 0 1 ${x1} ${y1}`, { color: C.faint, w: 2.5 }); const [px, py] = P(e - 0.05), [qx, qy] = P(e + 0.05); g.arrow(px, py, qx, qy, { color: C.faint, w: 2.5, head: 11 }); });
      names.forEach((n, i) => {
        const [x, y] = P(A(i)), me = i === on, out = i === 2 && forget;
        if (me) g.circle(x, y, r + 5, { fill: '#fff', color: C.teal, w: 3 });
        g.circle(x, y, r, { fill: me ? C.teal : out ? '#fff' : C.wash, color: out ? C.red : me ? C.teal : C.faint, w: out ? 2 : 1.5 });
        g.text(x, y - 6, i + 1, { at: 'middle', size: 13, color: me ? '#fff' : C.muted }), g.text(x, y + 11, n, { at: 'middle', size: 13, bold: true, color: me ? '#fff' : out ? C.red : C.ink });
        if (out) g.line(x - 26, y + 26, x + 26, y - 26, { color: C.red, w: 3 });
      });
      // What this one line changed gets a ring.
      [['knob w', short(w), 4], ['knob × input 2', short(says), 0], ['loss', loss == null ? '?' : short(loss), 1], ['pocket .grad', pocket == null ? 'empty' : short(pocket), 2]].forEach(([n, v, i], k) => { const y = cy - 72 + k * 36, hot = i === on || (i === 2 && on === 3), bw = 158; g.rect(cx - bw / 2, y, bw, 31, { r: 8, fill: hot ? '#d3efec' : '#fff', color: hot ? C.teal : C.line, w: hot ? 3 : 1.5 }), g.text(cx - bw / 2 + 10, y + 21, n, { size: 13, color: C.ink2 }), g.text(cx + bw / 2 - 10, y + 21, v, { size: 14, bold: true, mono: true, at: 'end' }); });
      const o = S ? { x: 34, y: 414, w: 310, h: 130 } : { x: 430, y: 70, w: 232, h: 230 }, n = Math.max(10, path.length - 1), a = axes(g, { ...o, xs: [0, n], ys: [0, 6], yt: [0, 3, 6], xt: [0, 5, 10, 15, 20, 30, 40].filter((v) => v <= n && (n < 21 || v % 10 === 0)), xl: 'rounds' });
      g.text(o.x - 24, o.y - 20, 'the knob w after each round', { size: 14, bold: true });
      g.line(a.X(0), a.Y(3), a.X(n), a.Y(3), { w: 2, dash: '5 5' }), g.text(a.X(n) - 4, a.Y(6) + 20, 'the right knob: 3', { size: 13, at: 'end', color: C.ink2 }), g.line(a.X(n) - 146, a.Y(6) + 16, a.X(n) - 118, a.Y(6) + 16, { w: 2, dash: '5 5' });
      g.path(d(path.map((v, i) => [a.X(i), a.Y(Math.max(0, Math.min(6, v)))]), false), { color: forget ? C.red : C.teal, w: 3 });
      path.forEach((v, i) => g.circle(a.X(i), a.Y(Math.max(0, Math.min(6, v))), n > 20 ? 3 : 4.5, { fill: forget ? C.red : C.teal, color: '#fff', w: 1 }));
      say(words());
    };
    const stop = () => { clearInterval(timer); timer = 0; ten.textContent = '10 rounds'; };
    button(under, 'Next line', () => (stop(), next()));
    const ten = button(under, '10 rounds', () => { if (timer) return stop(); const goal = path.length + 10; ten.textContent = 'Pause'; timer = setInterval(() => (next(), path.length >= goal && on === 4 && stop()), 90); });
    const group = html('div', 'b-pick');
    under.append(group);
    const no = button(group, 'Forget zero_grad', () => { stop(); forget = !forget; no.setAttribute('aria-pressed', forget); START0(); draw(); });
    no.setAttribute('aria-pressed', false);
    button(under, 'Start again', () => (stop(), START0(), draw()));
    START0(), draw();
    return stop;
  },

  'chapter-map': (el) => {
    const S = small(el), W = S ? 360 : 680, g = svg(el, W, S ? 620 : 250, 'Five steps: a spot, tip, fold, one straight cut, answer. Tip and fold are repeated.'), under = row(el), say = note(el), p = [0.8, 0.5], M = box(-1.5, 2.5);
    const N = [
      ['a spot', 'x', 'A spot goes in: two numbers, how far east and how far north. In papers: the <b>input</b>, <b>x</b>.'],
      ['tip', 'W h + b', 'Every neuron tips a flat sheet and lifts it. In papers: a <b>linear layer</b>, <b>W</b><b>h</b> + <b>b</b>.'],
      ['fold', 'max(0, z)', 'What hangs under the table is pushed up to zero. In papers: the <b>activation</b>, max(0, <i>z</i>), or ReLU.'],
      ['one straight cut', 's = W h + b', 'The folded sheet meets the table. Above it: land. In papers: the scores are <b>logits</b>, the line is the <b>decision boundary</b>. The cut is straight on the folded sheet. Open the sheet again, and it has corners: that is the red ring.'],
      ['answer', 'softmax(s)', 'The higher score wins. Softmax only says how sure. In papers: the <b>prediction</b>.'],
      ['again', '× K rows', 'Tip and fold again, on what is already folded. In papers: <b>hidden layers</b>, and <i>K</i> of them is the <b>depth</b>.'],
    ], order = [0, 1, 2, 5, 3, 4];
    let on = 2;
    const sheet = (cx, cy, s, cells, map = M) => {
      const T = table(g, { cx, cy, s, turn: -0.4, tip: 0.55, up: 0.45, mid: [0.5, 0.5] }), cut = cells.flatMap((c) => [[c.z, 1], [c.z.map((v) => -v), 0]].map(([l, up]) => ({ ...c, poly: clip(c.poly, l), up })).filter((q) => q.poly.length > 2 && area(q.poly) > 1e-6)), flat = cells.filter((c) => c.z.every((v) => !v));
      T.sheet(cut.filter((c) => !c.up).map((c) => ({ ...c, fill: '#cfcfd6', edge: '#b5b5bd' })));
      T.floor(map, { opacity: flat.length ? 1 : 0.8 });
      T.sheet(cut.filter((c) => c.up).map((c) => ({ ...c, fill: c.z.some((v) => v) ? '#7cc9c1' : '#e4e4e8', edge: c.z.some((v) => v) ? C.teal : C.faint })));
      return T;
    };
    const draw = () => {
      g.clear();
      const at5 = S ? [66, 180, 294, 440, 554].map((y) => [64, y]) : [64, 190, 316, 476, 612].map((x) => [x, 128]), s = S ? 19 : 17, fold = ISLAND[0];
      // The arrows between the stations, and the way back that makes a network deep.
      for (let i = 0; i < 4; i++) S ? g.arrow(64, at5[i][1] + 46, 64, at5[i + 1][1] - 50, { color: C.faint, w: 2.5 }) : g.arrow(at5[i][0] + 52, 128, at5[i + 1][0] - 55, 128, { color: C.faint, w: 2.5 });
      const loop = g.group(), hot = on === 5, lc = hot ? C.teal : C.muted;
      S ? (loop.path(`M262 294H338V176H316`, { color: lc, w: hot ? 4 : 2.5 }), loop.arrow(320, 176, 300, 176, { color: lc, w: hot ? 4 : 2.5, head: 12 }), halo(loop.text(330, 246, 'again, × K', { at: 'end', size: 15, bold: true, color: hot ? C.teal : C.ink2 }))) : (loop.path(`M316 66V34H190V54`, { color: lc, w: hot ? 4 : 2.5 }), loop.arrow(190, 46, 190, 68, { color: lc, w: hot ? 4 : 2.5, head: 12 }), loop.text(253, 24, 'again, × K rows', { at: 'middle', size: 15, bold: true, color: hot ? C.teal : C.ink2 }));
      tap(loop.el, () => ((on = 5), draw()), 'again');
      at5.forEach(([x, y], i) => {
        const me = i === on, q = g.group(), h = S ? 45 : 52;
        q.rect(x - (S ? 58 : 50), y - h, S ? 116 : 100, 2 * h, { r: 14, fill: me ? '#eef8f7' : '#fff', color: me ? C.teal : C.line, w: me ? 3.5 : 1.5 });
        const cy = y + 2;
        if (i === 0) { const z = 62, b = board(g, { x: x - z / 2, y: y - z / 2, s: z, lo: -1.5, hi: 2.5, names: false }); b.poly(M, { fill: '#eaf0fd' }), b.frame(), g.circle(...b.P(p), 6); }
        if (i === 1) sheet(x, cy, s, [{ poly: M, z: fold.map((v) => v * 0.7) }]);
        if (i === 2) { const T = sheet(x, cy, s, pieces([fold], M).map((c) => ({ ...c, z: c.on[0] ? fold.map((v) => v * 0.7) : [0, 0, 0] }))); T.line(...chord(fold, M), [0, 0, 0], { color: C.red, w: 3 }); }
        // The real island: 1/2 minus the bowl, where it rises above the table.
        if (i === 3) { const near = box(-0.9, 1.9), T = sheet(x, y - 4, s * 1.45, bowl(near).map((c) => ({ ...c, z: [-c.z[0], -c.z[1], 0.5 - c.z[2]] })), near); g.path(d(ring(0.5).map((q) => T.P(q))), { color: C.red, w: 3 }); }
        if (i === 4) { const h = heights(p), r = h[0] + h[1] + h[2], e = [Math.exp(1 - r), Math.exp(r)], v = e.map((k) => Math.round((100 * k) / (e[0] + e[1]))); v.forEach((k, j) => { const by = y - 22 + j * 32, f = j ? C.blue : C.teal; g.text(x - 38, by, j ? 'N' : 'B', { size: 14, bold: true, color: f }), g.rect(x - 22, by - 12, k * 0.55, 15, { r: 3, fill: f }), g.text(x + 41, by, k, { at: 'end', size: 14, bold: j === 0 }); }); }
        const cover = g.rect(x - (S ? 58 : 50), y - h, S ? 290 : 100, 2 * h + (S ? 0 : 46), { fill: '#000', opacity: 0 });
        S ? (g.text(140, y - 3, N[i][0], { size: 17, bold: true, color: me ? C.teal : C.ink }), g.text(140, y + 19, N[i][1], { size: 14, mono: true, color: C.ink2 })) : (g.text(x, 206, N[i][0], { at: 'middle', size: 15, bold: true, color: me ? C.teal : C.ink }), g.text(x, 228, N[i][1], { at: 'middle', size: 13, mono: true, color: C.ink2 }));
        g.el.append(cover);
        tap(cover, () => ((on = i), draw()), N[i][0]);
      });
      if (S) g.el.append(loop.el);
      say(N[on][2]);
    };
    button(under, 'Next', () => ((on = order[(order.indexOf(on) + 1) % 6]), draw()));
    draw();
  },
};
