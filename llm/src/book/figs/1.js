// The pictures of chapter 1. First the parts that many of them share, then one function for each picture, in the order of the text.
import { C, axes, button, dice, html, note, pick, play, row, shade, slider, small, svg } from '../kit.js';

// ---------- words and numbers ----------
const n = (v, d = 2) => { const r = +(+v).toFixed(d); return r < 0 ? `−${-r}` : `${Math.abs(r)}`; };
const fixed = (v, d = 2) => n(v, d) === '0' ? (0).toFixed(d) : v.toFixed(d).replace('-', '−');
const plus = (v, d) => (+(+v).toFixed(d ?? 2) > 0 ? '+' : '') + n(v, d);
const chain = (vs, d) => vs.map((v, i) => (!i ? n(v, d) : `${v < 0 ? '−' : '+'} ${n(Math.abs(v), d)}`)).join(' ');
const comma = (v) => Math.round(v).toLocaleString('en-US');
const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const SUB = ['', '₁', '₂', '₃', '₄'];

// ---------- things to tap ----------
// A redraw throws the old shapes away, so the new one with the same key gets the keyboard back.
function press(g, key, label, on) {
  const e = g.el;
  for (const [k, v] of Object.entries({ role: 'button', tabindex: 0, 'aria-label': label, 'data-k': key, style: 'cursor:pointer' })) e.setAttribute(k, v);
  const go = () => {
    const root = e.ownerSVGElement, had = e.matches(':focus-visible');
    on();
    if (had) root.querySelector(`[data-k="${key}"]`)?.focus({ preventScroll: true });
  };
  e.addEventListener('click', go);
  e.addEventListener('keydown', (ev) => [' ', 'Enter'].includes(ev.key) && (ev.preventDefault(), ev.stopPropagation(), go()));
}

// ---------- small shapes ----------
// No button of a row is pressed any more, because the reader changed something by hand.
const loose = (p) => p.el.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', false));
const tick = (g, x, y, s, color = C.teal, w = 2.5) => g.path(`M${x - s} ${y}L${x - s * 0.25} ${y + s * 0.75}L${x + s} ${y - s * 0.75}`, { color, w });
const cross = (g, x, y, s, color = C.red, w = 2.5) => g.path(`M${x - s} ${y - s}L${x + s} ${y + s}M${x + s} ${y - s}L${x - s} ${y + s}`, { color, w });
// A corner of the map: a teal disc with a tick wants a yes, a white one with a cross wants a no. A red ring: the machine gets it wrong.
function spot(g, x, y, yes, o = {}) {
  const r = o.r || 11;
  if (o.wrong) g.circle(x, y, r + 5, { fill: 'none', color: C.red, w: 3 });
  g.circle(x, y, r, { fill: yes ? C.teal : '#fff', color: yes ? '#fff' : C.muted, w: 2 });
  yes ? tick(g, x, y, r * 0.45, '#fff', r * 0.2) : cross(g, x, y, r * 0.32, C.ink2, r * 0.18);
}
// A picture made of switches: on is teal, off is pale.
function pixels(g, x, y, size, cols, v, o = {}) {
  const c = size / cols, gap = o.gap ?? Math.max(2, c * 0.05);
  v.forEach((q, i) => {
    const X = x + (i % cols) * c, Y = y + Math.floor(i / cols) * c, p = g.group({}), s = o.cell?.(q, i) || {};
    p.rect(X + gap / 2, Y + gap / 2, c - gap, c - gap, { fill: s.fill || (q > 0 ? C.teal : C.line), r: Math.min(8, c * 0.12) });
    if (s.text != null) p.text(X + c / 2, Y + c / 2 + (s.size || 14) * 0.36, s.text, { at: 'middle', size: s.size || 14, bold: true, color: s.color || C.ink });
    s.more?.(p, X, Y, c);
    if (o.tap) press(p, `px${i}`, `Pixel ${i + 1}, ${q > 0 ? 'on' : 'off'}`, () => o.tap(i));
  });
}
// A straight number line with the yes side washed teal. Returns the place of a value.
function ruler(g, x, y, w, lim, o = {}) {
  const X = (v) => x + ((clamp(v, -lim, lim) + lim) / (2 * lim)) * w, h = o.h || 26;
  g.rect(X(0), y - h / 2, w / 2, h, { fill: C.tealSoft, opacity: 0.4, r: 4 });
  g.rect(x, y - h / 2, w / 2, h, { fill: C.wash, r: 4 });
  g.line(X(0), y - h / 2 - 3, X(0), y + h / 2 + 3, { color: C.ink2, w: 1.5 });
  for (const t of o.ticks || [-lim, 0, lim]) g.text(X(t), y + h / 2 + 17, n(t), { at: 'middle', size: 12, color: C.muted });
  return X;
}
// The round meter of the board: straight up is zero, right is yes.
function meter(g, x, y, r, z, max, o = {}) {
  const P = (v, q) => { const a = (clamp(v / max, -1, 1) * 75 * Math.PI) / 180; return [x + Math.sin(a) * q, y - Math.cos(a) * q]; };
  const arc = (a, b, color) => { const [x1, y1] = P(a, r), [x2, y2] = P(b, r); g.path(`M${x1} ${y1}A${r} ${r} 0 0 1 ${x2} ${y2}`, { color, w: r * 0.13 }); };
  arc(-max, 0, o.no || C.line);
  arc(0, max, o.yes || C.tealSoft);
  g.line(...P(0, r * 0.86), ...P(0, r * 1.14), { color: C.ink2, w: 2 });
  if (o.words !== false) [[-1, 'no', C.muted], [1, 'yes', C.teal]].forEach(([k, t, color]) => g.text(x + k * r * 0.97, y - r * 0.26 + 22, t, { at: 'middle', size: 14, bold: true, color }));
  if (o.ghost != null) g.line(x, y, ...P(o.ghost, r * 0.95), { color: C.faint, w: 2, dash: '4 5' });
  if (z == null) return;
  g.line(x, y, ...P(z, r * 0.98), { w: 3.5 });
  g.circle(x, y, r * 0.08);
}
// A knob: the mark on its rim points straight up at zero.
function knob(g, x, y, r, v, max, o = {}) {
  const a = (clamp(v / max, -1, 1) * 140 * Math.PI) / 180;
  g.circle(x, y, r, { fill: o.fill || '#fff', color: o.color || C.ink2, w: o.w || 2 });
  g.line(x + Math.sin(a) * r * 0.72, y - Math.cos(a) * r * 0.72, x + Math.sin(a) * r, y - Math.cos(a) * r, { color: o.color || C.ink, w: 3.5 });
  if (o.text !== '') g.text(x, y + 5, o.text ?? n(v), { at: 'middle', size: o.size || 15, bold: true });
}

// ---------- the square map of two switches ----------
const CORNERS = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
// Keeps the part of a shape where a x1 + b x2 + c is above zero.
function keep(poly, [a, b, c]) {
  const f = ([x, y]) => a * x + b * y + c, out = [];
  poly.forEach((p, i) => {
    const q = poly[(i + 1) % poly.length], u = f(p), v = f(q);
    if (u >= 0) out.push(p);
    if (u * v < 0) out.push([p[0] + ((q[0] - p[0]) * u) / (u - v), p[1] + ((q[1] - p[1]) * u) / (u - v)]);
  });
  return out;
}
function plane(g, x, y, s, lim, o = {}) {
  const X = (v) => x + ((v + lim) / (2 * lim)) * s, Y = (v) => y + s - ((v + lim) / (2 * lim)) * s, box = [[-lim, -lim], [lim, -lim], [lim, lim], [-lim, lim]];
  g.rect(x, y, s, s, { fill: '#fff', r: 0 });
  const back = g.group({});
  g.line(X(0), y, X(0), y + s, { color: C.line, w: 1 });
  g.line(x, Y(0), x + s, Y(0), { color: C.line, w: 1 });
  g.rect(x, y, s, s, { fill: 'none', color: o.color || C.faint, w: 1, r: 0 });
  return {
    X, Y,
    // The places where every one of the given needles is above zero.
    area(needles, fill = C.tealSoft, opacity = 0.5) {
      if (needles.some((w) => !w.some(Boolean))) return; // all knobs at zero: no side is yes
      const p = needles.reduce(keep, box);
      if (p.length > 2) back.path(`M${p.map(([a, b]) => `${X(a).toFixed(1)} ${Y(b).toFixed(1)}`).join('L')}Z`, { fill, opacity });
    },
    // The places where the needle is exactly zero. Returns its two ends, or nothing when the line misses the map.
    cut([a, b, c], q = {}) {
      const f = ([u, v]) => a * u + b * v + c, ends = [];
      if (!a && !b) return;
      box.forEach((p, i) => { const r = box[(i + 1) % 4], u = f(p), v = f(r); if ((u < 0) !== (v < 0)) ends.push([p[0] + ((r[0] - p[0]) * u) / (u - v), p[1] + ((r[1] - p[1]) * u) / (u - v)]); });
      if (ends.length < 2) return;
      const [p, r] = ends;
      if (q.halo) (q.on || g).line(X(p[0]), Y(p[1]), X(r[0]), Y(r[1]), { color: '#fff', w: (q.w || 3) + 3 });
      (q.on || g).line(X(p[0]), Y(p[1]), X(r[0]), Y(r[1]), { w: 3, ...q });
      return ends;
    },
  };
}

// ---------- the four tiny pictures ----------
const ROOF = [1, 1, -1, -1], WALL = [1, -1, 1, -1], RIGHT = [-1, 1, -1, 1], FLOOR = [-1, -1, 1, 1];
const NAMES = [['roof', ROOF], ['wall', WALL], ['right wall', RIGHT], ['floor', FLOOR]];
const named = (x) => NAMES.find(([, v]) => v.every((q, i) => q === x[i]))?.[0];
const letter = (t) => [...t.replace(/\s/g, '')].map((c) => (c === 'X' ? 1 : -1));
const sigmoid = (z) => 1 / (1 + Math.exp(-z));

// Sixteen dots in four rows, with something written in each and a ring where the reader should look.
function dots16(g, x, y, p, v, o = {}) {
  v.forEach((q, i) => {
    const X = x + (i % 4 + 0.5) * p, Y = y + (Math.floor(i / 4) + 0.5) * p, s = o.cell?.(q, i) || {}, k = g.group({});
    k.circle(X, Y, p * 0.4, { fill: s.fill || (q > 0 ? C.ink : C.wash) });
    if (s.text != null) k.text(X, Y + 5, s.text, { at: 'middle', size: s.size || 14, bold: s.bold, color: s.color || (q > 0 ? '#fff' : C.ink2) });
    if (o.ring?.includes(i)) k.circle(X, Y, p * 0.4 + 3, { fill: 'none', color: C.amber, w: 3 });
    if (o.tap) press(k, `d${i}`, `Dot ${i + 1}, ${q > 0 ? 'on' : 'off'}`, () => o.tap(i));
  });
}

export default {
  'first-t': (el) => {
    const g = svg(el, 360, 224, 'Sixteen dots in four rows, numbered 1 to 16. The dark ones make a T.'), under = row(el), say = note(el), T = letter('XXX. .X.. .X.. .X..');
    let x = [...T];
    const draw = () => {
      g.clear();
      dots16(g, 72, 4, 54, x, { cell: (v, i) => ({ text: i + 1 }), tap: (i) => ((x[i] *= -1), draw()) });
      const on = x.flatMap((v, i) => (v > 0 ? [i + 1] : []));
      say(on.length ? `Dots that are on: <b>${on.join(', ')}</b>.` : 'No dot is on.');
    };
    button(under, 'Back to the T', () => ((x = [...T]), draw()));
    draw();
  },

  'rules-break': (el) => {
    const S = small(el), W = S ? 360 : 680, g = svg(el, W, S ? 440 : 276, 'A picture of sixteen dots and a rule that says which dots must be on.');
    const shapes = { 'The first T': 'XXX. .X.. .X.. .X..', 'Moved right': '.XXX ..X. ..X. ..X.', 'One dot missing': 'XXX. .X.. .X.. ....', 'A thick T': 'XXXX .XX. .XX. .XX.' }, rule = [1, 2, 3, 6, 10, 14], keys = Object.keys(shapes);
    const under = row(el), say = note(el);
    const draw = (k) => {
      g.clear();
      const x = letter(shapes[keys[k]]), ok = x.map((v, i) => (v > 0) === rule.includes(i + 1)), bad = ok.filter((v) => !v).length;
      const p = S ? 50 : 60, gx = S ? 80 : 18, gy = S ? 6 : 18, r = p * 0.4;
      x.forEach((v, i) => {
        const cx = gx + (i % 4 + 0.5) * p, cy = gy + (Math.floor(i / 4) + 0.5) * p;
        g.circle(cx, cy, r, { fill: v > 0 ? C.ink : C.wash });
        g.text(cx, cy + 4, i + 1, { at: 'middle', size: 12, color: v > 0 ? '#fff' : C.muted });
        if (!ok[i]) g.circle(cx, cy, r + 2, { fill: 'none', color: C.red, w: 3 });
      });
      const list = (t, ns, y) => {
        const x0 = S ? 14 : 322;
        g.text(x0 - 4, y, t, { size: 14, color: C.ink2 });
        ns.forEach((q, i) => {
          const X = x0 + 10 + i * 34, no = !ok[q - 1];
          if (no) g.circle(X, y + 27, 15, { fill: C.redSoft, opacity: 0.6 }), cross(g, X + 11, y + 15, 3.5);
          g.text(X, y + 32, q, { at: 'middle', size: 16, mono: true, bold: no, color: no ? C.red : C.ink });
        });
      };
      const y = S ? 236 : 46;
      list('These must be on', rule, y);
      list('These must be off', x.map((_, i) => i + 1).filter((q) => !rule.includes(q)), y + 72);
      const vy = S ? 420 : 226, vx = S ? 34 : 344;
      g.circle(vx, vy - 8, 17, { fill: bad ? C.red : C.teal });
      bad ? cross(g, vx, vy - 8, 6, '#fff', 3) : tick(g, vx, vy - 8, 7, '#fff', 3);
      g.text(vx + 30, vy, bad ? 'The rule says: not a T' : 'The rule says: T', { size: S ? 22 : 25, bold: true, color: bad ? C.red : C.teal });
      say(bad ? `<b>${bad} of the 16 checks</b> failed. You can still read it.` : 'All 16 checks pass.');
    };
    pick(under, keys, draw);
    draw(0);
  },

  'bits-row': (el) => {
    const S = small(el), W = S ? 360 : 680, g = svg(el, W, S ? 196 : 216, 'Eight switches in a row, each worth twice the one to its right.');
    const under = row(el), say = note(el, 'Eight switches: every whole number from 0 to 255.'), worth = [128, 64, 32, 16, 8, 4, 2, 1];
    let on = [];
    const set = (v) => ((on = worth.map((w) => !!(v & w))), draw());
    const draw = () => {
      g.clear();
      const p = S ? 43 : 80, x0 = (W - 8 * p) / 2, w = S ? 28 : 38, h = S ? 58 : 70;
      worth.forEach((v, i) => {
        const x = x0 + (i + 0.5) * p, t = g.group({}), up = on[i];
        t.rect(x - p / 2, 4, p, h + 72, { fill: 'transparent' });
        t.text(x, 22, v, { at: 'middle', size: S ? 15 : 18, bold: up, color: up ? C.teal : C.muted });
        t.rect(x - w / 2, 34, w, h, { fill: up ? C.teal : C.line, r: w / 2 });
        t.circle(x, up ? 34 + w / 2 : 34 + h - w / 2, w / 2 - 4, { fill: '#fff' });
        t.text(x, h + 62, up ? 1 : 0, { at: 'middle', size: S ? 20 : 24, mono: true, bold: up, color: up ? C.teal : C.muted });
        press(t, `s${v}`, `Switch worth ${v}, ${up ? 'up' : 'down'}`, () => ((on[i] = !on[i]), draw()));
      });
      const parts = worth.filter((_, i) => on[i]), sum = parts.reduce((a, b) => a + b, 0), y = S ? 176 : 196;
      const t = parts.length > 1 ? `${parts.join(' + ')} = ` : '';
      const line = g.text(W / 2, y, t, { at: 'middle', size: S ? (parts.length > 6 ? 14 : 18) : 22, color: C.ink2 });
      line.append(Object.assign(document.createElementNS('http://www.w3.org/2000/svg', 'tspan'), { textContent: sum }));
      line.lastChild.setAttribute('font-weight', 700);
      line.lastChild.setAttribute('fill', C.ink);
      line.lastChild.setAttribute('font-size', S ? 24 : 32);
    };
    button(under, 'Show 22', () => set(22));
    button(under, 'Show 13', () => set(13));
    button(under, 'All up', () => set(255));
    set(22);
  },

  'picture-list': (el) => {
    const S = small(el), W = S ? 360 : 680, g = svg(el, W, S ? 206 : 262, 'Four pixels, and the same four as a list of numbers.');
    const under = row(el), say = note(el), where = ['top left', 'top right', 'bottom left', 'bottom right'], keys = ['Roof', 'Wall', 'Floor', 'Right wall'];
    let x = [...ROOF], last = -1;
    const draw = () => {
      g.clear();
      const s = S ? 160 : 224, gx = S ? 4 : 60, gy = S ? 24 : 20, c = s / 2;
      pixels(g, gx, gy, s, 2, x, { gap: 6, tap: (i) => ((x[i] *= -1), (last = i), loose(which), draw()), cell: (v, i) => ({ more: (p, X, Y) => {
        p.text(X + 14, Y + 26, 'x', { math: true, size: 18, color: v > 0 ? '#fff' : C.ink2 });
        p.text(X + 24, Y + 31, i + 1, { size: 12, color: v > 0 ? '#fff' : C.ink2 });
      } }) });
      const at = (i) => [gx + c * (i % 2 + 0.5), gy + c * (Math.floor(i / 2) + 0.55)], way = g.group({ 'pointer-events': 'none' });
      for (let i = 0; i < 3; i++) {
        const [a, b] = at(i), [p, q] = at(i + 1), l = Math.hypot(p - a, q - b), k = 14 / l;
        way.arrow(a + (p - a) * k, b + (q - b) * k, p - (p - a) * k, q - (q - b) * k, { color: C.amber, w: 2.5 });
      }
      for (let i = 0; i < 4; i++) way.circle(...at(i), 5, { fill: C.amber });
      const lx = S ? 296 : 510, h = S ? 40 : 50, y0 = gy + (s - 4 * h) / 2;
      x.forEach((v, i) => {
        const y = y0 + i * h;
        g.text(lx - 16, y + h / 2 + 5, where[i], { at: 'end', size: S ? 14 : 16, color: C.ink2 });
        g.rect(lx, y + 4, S ? 48 : 60, h - 8, { fill: v > 0 ? C.tealSoft : C.wash, color: i === last ? C.amber : 'none', w: 3 });
        g.text(lx + (S ? 24 : 30), y + h / 2 + 6, n(v), { at: 'middle', size: 18, mono: true, bold: true });
      });
      const bx = lx - 8, w = S ? 64 : 76, e = y0 + 4 * h;
      g.path(`M${bx + 7} ${y0 - 2}H${bx}V${e + 2}H${bx + 7}M${bx + w - 7} ${y0 - 2}H${bx + w}V${e + 2}H${bx + w - 7}`, { w: 2 });
      const name = named(x);
      say(`<b>x = [${x.map((v) => n(v)).join(', ')}]</b>. ${name ? `This is the ${name}.` : 'This one has no name.'}`);
    };
    const which = pick(under, keys, (k) => ((x = [...[ROOF, WALL, FLOOR, RIGHT][k]]), (last = -1), draw()));
    draw();
  },

  'machine-sum': (el) => {
    const S = small(el), W = S ? 360 : 680, g = svg(el, W, S ? 404 : 312, 'A tiny picture, and five pushes laid end to end on a number line.');
    const under = row(el), knobs = row(el), say = note(el);
    let x = [...ROOF], w = [2, 3, -4, 1, -1], busy = true;
    const draw = () => {
      if (busy) return;
      g.clear();
      const push = [...x, 1].map((v, i) => v * w[i]), z = push.reduce((a, b) => a + b, 0), run = [0];
      push.forEach((p) => run.push(run.at(-1) + p));
      const lim = Math.max(...run.map(Math.abs)) > 14 ? 25 : 14, ps = S ? 104 : 144;
      const px = S ? 14 : 4, py = S ? 8 : 70;
      pixels(g, px, py, ps, 2, x, { gap: 5, tap: (i) => ((x[i] *= -1), draw()), cell: (v, i) => ({ text: `x${SUB[i + 1]}`, size: S ? 14 : 16, color: v > 0 ? '#fff' : C.ink2 }) });
      g.text(px + ps / 2, py + ps + 20, named(x) || 'tap a pixel', { at: 'middle', size: 14, color: C.ink2 });
      if (S) {
        g.text(160, 62, `z = ${n(z)}`, { size: 30, bold: true });
        g.text(160, 90, z > 0 ? 'It says yes' : z < 0 ? 'It says no' : 'It has no idea', { size: 17, bold: true, color: z > 0 ? C.teal : z < 0 ? C.red : C.muted });
      }
      const lx = S ? 4 : 184, bx = S ? 128 : 356, bw = W - bx - (S ? 8 : 14), y0 = S ? 172 : 50, h = 36, X = (v) => bx + ((v + lim) / (2 * lim)) * bw;
      g.rect(X(0), y0 - 24, bw / 2, 5 * h + 32, { fill: C.tealSoft, opacity: 0.35, r: 4 });
      g.rect(bx, y0 - 24, bw / 2, 5 * h + 32, { fill: C.wash, opacity: 0.8, r: 4 });
      g.text(X(0) + 10, y0 - 7, 'yes', { size: 13, color: C.teal, bold: true });
      g.text(X(0) - 10, y0 - 7, 'no', { size: 13, color: C.muted, bold: true, at: 'end' });
      push.forEach((p, i) => {
        const y = y0 + i * h, a = X(run[i]), b = X(run[i + 1]), c = p < 0 ? C.red : C.teal, d = Math.sign(p) * Math.min(9, Math.abs(b - a));
        g.text(lx, y + 21, i < 4 ? `w${SUB[i + 1]}x${SUB[i + 1]}` : 'b', { size: 14, color: C.muted });
        g.text(bx - 12, y + 21, i < 4 ? `${n(w[i])} × ${n(x[i])} = ${plus(p)}` : plus(p), { at: 'end', size: S ? 13 : 15, mono: !S, bold: S, color: p < 0 ? C.red : p > 0 ? C.teal : C.muted });
        g.line(a, y - (i ? h - 28 : 12), a, y + 8, { color: C.muted, w: 1.5, dash: '2 4' });
        if (p) g.path(`M${a} ${y + 6}H${b - d}L${b} ${y + 16}L${b - d} ${y + 26}H${a}Z`, { fill: c });
        else g.circle(a, y + 16, 3.5, { fill: C.faint });
      });
      const y = y0 + 5 * h, zx = X(z);
      g.line(bx, y + 8, bx + bw, y + 8, { color: C.ink2, w: 1.5 });
      g.line(X(0), y0 - 24, X(0), y + 14, { color: C.ink2, w: 1.5 });
      g.line(X(run[5]), y - 8, zx, y + 8, { color: C.muted, w: 1.5, dash: '2 4' });
      g.path(`M${zx} ${y + 8}L${zx - 8} ${y + 22}H${zx + 8}Z`, { fill: C.ink });
      g.text(clamp(zx, bx + 24, bx + bw - 24), y + 42, `z = ${n(z)}`, { at: 'middle', size: 18, bold: true });
      say(`${chain(push)} = <b>${n(z)}</b>. ${z > 0 ? 'Right of zero, so it says yes.' : z < 0 ? 'Left of zero, so it says no.' : 'Exactly on zero: it has no idea.'}`);
    };
    button(under, 'Roof', () => ((x = [...ROOF]), draw()));
    button(under, 'Wall', () => ((x = [...WALL]), draw()));
    const s = w.map((v, i) => slider(knobs, { label: i < 4 ? `Knob w${SUB[i + 1]}` : 'Bias b', min: -5, max: 5, step: 1, value: v, fmt: (q) => n(q) }, (q) => ((w[i] = q), draw())));
    button(under, 'All knobs 0', () => { busy = true; s.forEach((q) => q.set(0)); busy = false; draw(); });
    busy = false;
    draw();
  },

  'neuron-drawing': (el) => {
    const S = small(el), W = S ? 360 : 680, g = svg(el, W, S ? 626 : 330, 'The board on one side and the drawing with circles on the other. The same part is lit in both.');
    const under = row(el), say = note(el), parts = ['Switches', 'Knobs', 'Bias', 'Needle', 'Yes or no'];
    const words = ['A switch is an <b>input</b>: a circle on the left, x.', 'A knob is a <b>weight</b>: the number on the line, w.', 'The bias is the <b>+ b</b> inside the big circle. It has no line, because it has no switch.', 'The needle is <b>z</b>: what comes out when everything is added up.', 'The side of the needle is the <b>last step</b>: a small box that turns z into an answer.'];
    let at = 1;
    const choose = pick(under, parts, (k) => ((at = k), draw()), 1);
    const draw = () => {
      g.clear();
      const col = (k) => (k === at ? C.teal : C.faint), txt = (k) => (k === at ? C.teal : C.muted), soft = (k) => (k === at ? '#e2f4f2' : '#fff');
      const part = (k, f) => { const q = g.group({}); f(q); press(q, `p${k}${Math.random()}`, parts[k], () => choose.set(k)); };
      const bx = S ? 20 : 6, by = 30;
      g.text(bx + 4, 18, 'The board', { size: 15, bold: true });
      g.rect(bx, by, 316, 284, { fill: '#fff', color: C.line, w: 2, r: 14 });
      const mx = bx + 158, my = by + 118;
      part(4, (q) => { q.rect(mx - 92, my - 102, 184, 104, { fill: 'transparent' }); meter(q, mx, my, 84, null, 10, { no: at === 4 ? C.ink2 : C.line, yes: at === 4 ? C.teal : C.line, words: false }); q.text(mx - 66, my + 2, 'no', { at: 'middle', size: 14, bold: at === 4, color: at === 4 ? C.ink2 : C.muted }); q.text(mx + 66, my + 2, 'yes', { at: 'middle', size: 14, bold: at === 4, color: txt(4) }); });
      part(3, (q) => { q.rect(mx - 16, my - 80, 60, 86, { fill: 'transparent' }); q.line(mx, my, mx + 34, my - 70, { color: at === 3 ? C.teal : C.ink2, w: at === 3 ? 6 : 3 }); q.circle(mx, my, 7, { fill: at === 3 ? C.teal : C.ink2 }); });
      part(0, (q) => [0, 1, 2, 3].forEach((i) => { const x = bx + 48 + (i % 2) * 44, y = by + 176 + Math.floor(i / 2) * 46, up = i < 2; q.rect(x - 11, y - 19, 22, 38, { fill: col(0), r: 11 }); q.circle(x, up ? y - 8 : y + 8, 8, { fill: '#fff' }); }));
      part(1, (q) => [0, 1, 2, 3].forEach((i) => knob(q, bx + 156 + (i % 2) * 46, by + 176 + Math.floor(i / 2) * 46, 18, [2, 3, -4, 1][i], 5, { color: col(1), fill: soft(1), text: '', w: 3 })));
      part(2, (q) => knob(q, bx + 268, by + 199, 18, -1, 5, { color: col(2), fill: soft(2), text: '', w: 3 }));
      [['switches', 70, 0], ['knobs', 179, 1], ['bias', 268, 2]].forEach(([t, x, k]) => g.text(bx + x, by + 270, t, { at: 'middle', size: 14, bold: k === at, color: txt(k) }));

      const ox = S ? -2 : 344, oy = S ? 330 : 0;
      g.text(ox + (S ? 26 : 14), oy + 18, 'The way papers draw it', { size: 15, bold: true });
      const sx = ox + 186, sy = oy + 170, iy = (i) => oy + 62 + i * 72 * (S ? 0.94 : 1);
      part(1, (q) => [0, 1, 2, 3].forEach((i) => { const y = iy(i); q.line(ox + 42, y, sx - 32, sy + (y - sy) * 0.18, { color: col(1), w: at === 1 ? 3.5 : 2 }); }));
      part(1, (q) => [0, 1, 2, 3].forEach((i) => { const y = iy(i) + (sy - iy(i)) * 0.36; q.circle(ox + 86, y, 14, { fill: '#fff' }); q.text(ox + 80, y + 5, 'w', { math: true, size: 18, color: txt(1), at: 'middle' }); q.text(ox + 87, y + 10, i + 1, { size: 12, color: txt(1) }); }));
      part(0, (q) => [0, 1, 2, 3].forEach((i) => { const y = iy(i); q.circle(ox + 28, y, 18, { fill: soft(0), color: col(0), w: at === 0 ? 3.5 : 2 }); q.text(ox + 24, y + 4, 'x', { math: true, size: 18, color: txt(0), at: 'middle' }); q.text(ox + 30, y + 9, i + 1, { size: 12, color: txt(0) }); }));
      part(2, (q) => { q.circle(sx, sy, 34, { fill: soft(2), color: at === 2 ? C.teal : C.ink2, w: at === 2 ? 3.5 : 2 }); q.text(sx - 9, sy + 6, '+', { size: 20, at: 'middle', color: at === 2 ? C.teal : C.ink2 }); q.text(sx + 10, sy + 7, 'b', { math: true, size: 22, at: 'middle', color: at === 2 ? C.teal : C.ink2 }); });
      part(3, (q) => { q.rect(sx + 36, sy - 30, 36, 44, { fill: 'transparent' }); q.arrow(sx + 38, sy, sx + 72, sy, { color: at === 3 ? C.teal : C.muted, w: at === 3 ? 3.5 : 2 }); q.text(sx + 53, sy - 12, 'z', { math: true, size: 20, at: 'middle', color: txt(3) }); });
      part(4, (q) => { q.rect(sx + 76, sy - 24, 48, 48, { fill: soft(4), color: col(4), w: at === 4 ? 3.5 : 2 }); q.path(`M${sx + 84} ${sy + 12}H${sx + 100}V${sy - 12}H${sx + 116}`, { color: at === 4 ? C.teal : C.ink2, w: 3 }); q.arrow(sx + 100, sy + 28, sx + 100, sy + 56, { color: col(4), w: 2 }); q.text(sx + 100, sy + 76, 'yes or no', { at: 'middle', size: 14, bold: at === 4, color: txt(4) }); });
      say(words[at]);
    };
    draw();
  },

  'dot-agree': (el) => {
    const S = small(el), W = S ? 360 : 680, g = svg(el, W, S ? 268 : 356, 'What the knobs hope for, what is there, and where the two agree.');
    const under = row(el), who = row(el), say = note(el), PLUS = letter('.X. XXX .X.');
    let w = [...PLUS], x = letter('XX. XXX .XX'), side = 0;
    const draw = () => {
      g.clear();
      const s = S ? 104 : 178, gap = (W - 3 * s) / 2 - (S ? 0 : 8), y = S ? 26 : 34, at = [0, 1, 2].map((i) => (S ? 0 : 8) + i * (s + gap)), agree = w.map((v, i) => v * x[i]), good = agree.filter((v) => v > 0).length, z = dot(w, x);
      [S ? 'the knobs' : 'What the knobs hope for', S ? 'the picture' : 'What is there', S ? 'agree?' : 'Do they agree?'].forEach((t, i) => g.text(at[i] + s / 2, y - 12, t, { at: 'middle', size: 14, bold: i === (side ? 0 : 1) }));
      const flip = (list) => (i) => ((list[i] *= -1), draw());
      pixels(g, at[0], y, s, 3, w, { tap: side ? flip(w) : null });
      pixels(g, at[1], y, s, 3, x, { tap: side ? null : flip(x) });
      pixels(g, at[2], y, s, 3, agree, { cell: (v) => ({ text: v > 0 ? '+1' : '−1', size: S ? 14 : 17, fill: v > 0 ? C.tealSoft : C.redSoft, color: v > 0 ? '#0b5f58' : '#991b1b' }) });
      g.text(at[0] + s + gap / 2, y + s / 2 + 7, '×', { at: 'middle', size: S ? 18 : 26, color: C.muted });
      g.text(at[1] + s + gap / 2, y + s / 2 + 7, '=', { at: 'middle', size: S ? 18 : 26, color: C.muted });
      const ty = y + s + (S ? 38 : 46);
      g.text(W / 2, ty, `${good} agree, ${9 - good} don't:  ${good} − ${9 - good} = ${n(z)}`, { at: 'middle', size: S ? 18 : 22, bold: true });
      const rx = S ? 16 : 90, X = ruler(g, rx, ty + 42, W - 2 * rx, 9, { ticks: [-9, 0, 9] });
      g.line(X(z), ty + 26, X(z), ty + 58, { w: 5 });
      say(z === 9 ? 'As big as it can get: the picture <b>is</b> what the knobs hope for.' : z === -9 ? 'As small as it can get: every pixel is the opposite.' : Math.abs(z) === 1 ? 'Close to zero. The two have hardly anything to do with each other.' : `Tap a pixel on ${side ? 'the knobs' : 'the picture'} to flip it.`);
    };
    button(under, 'Same picture', () => ((x = [...w]), draw()));
    button(under, 'Opposite', () => ((x = w.map((v) => -v)), draw()));
    button(under, 'Unrelated', () => ((w = [...PLUS]), (x = letter('XXX ..X .X.')), draw()));
    pick(who, ['Tap the picture', 'Tap the knobs'], (k) => ((side = k), draw()));
    draw();
  },

  'dot-arrows': (el) => {
    const g = svg(el, 360, 330, 'Two arrows from the same point, and the corner between them.'), under = row(el), say = note(el), A = [2, 1], jobs = [[1, 2], [-1, 2], [-2, -1]];
    const draw = (k) => {
      g.clear();
      const B = jobs[k], u = 54, X = (v) => 180 + v * u, Y = (v) => 192 - v * u, z = dot(A, B), q = 0.3 / Math.sqrt(5);
      for (let i = -3; i <= 3; i++) {
        g.line(X(i), Y(3), X(i), Y(-2), { color: i ? C.line : C.faint, w: 1.5 });
        if (i > -3) g.line(X(-3), Y(i), X(3), Y(i), { color: i ? C.line : C.faint, w: 1.5 });
      }
      if (!z) g.path(`M${X(A[0] * q)} ${Y(A[1] * q)}L${X((A[0] + B[0]) * q)} ${Y((A[1] + B[1]) * q)}L${X(B[0] * q)} ${Y(B[1] * q)}`, { color: C.ink, w: 2 });
      g.arrow(X(0), Y(0), X(A[0]), Y(A[1]), { color: C.teal, w: 5, head: 15 });
      g.arrow(X(0), Y(0), X(B[0]), Y(B[1]), { color: C.blue, w: 5, head: 15 });
      g.text(X(2), Y(1) - 12, '[2, 1]', { at: 'middle', size: 16, bold: true, color: C.teal });
      g.text(X(B[0]), Y(B[1]) + (B[1] > 0 ? -12 : 24), `[${n(B[0])}, ${n(B[1])}]`, { at: 'middle', size: 16, bold: true, color: C.blue });
      say(`2 × ${B[0] < 0 ? `(${n(B[0])})` : B[0]} + 1 × ${B[1] < 0 ? `(${n(B[1])})` : B[1]} = <b>${n(z)}</b>. ${['They lean the same way, so it is above zero.', 'A right angle, so it is zero.', 'They point opposite ways, so it is below zero.'][k]}`);
    };
    pick(under, ['Nearly the same way', 'Right angle', 'Opposite'], draw, 1);
    draw(1);
  },

  'rule-steps': (el) => {
    const S = small(el), W = S ? 360 : 680, g = svg(el, W, S ? 494 : 358, 'One picture at a time: the needle, the verdict, and the knobs that turn.');
    const under = row(el), say = note(el), jobs = [[1, -1, -1, -1], [1, 1, -1, -1]];
    let job = 0, k = 0, film = [];
    // The whole training is worked out first. Next and Back only walk through it.
    const train = () => {
      film = [];
      k = 0;
      let w = [0, 0, 0, 0], b = 0;
      const seen = [];
      for (let i = 0; i < 8; i++) {
        const [name, x] = NAMES[i % 4], y = jobs[job][i % 4], z = dot(w, x) + b, ok = z * y > 0;
        seen.push(ok);
        film.push({ i, name, x, y, z, ok, w, b, seen: [...seen] });
        if (!ok) {
          const turn = [...x.map((v) => v * y), y];
          w = w.map((v, j) => v + turn[j]);
          b += y;
          film.push({ i, name, x, y, was: z, z: dot(w, x) + b, ok, w, b, turn, seen: [...seen] });
        }
      }
    };
    const draw = () => {
      g.clear();
      const f = film[k], ps = S ? 116 : 140, px = S ? 14 : 14, py = 34;
      g.text(px, 20, f.name[0].toUpperCase() + f.name.slice(1), { size: 17, bold: true });
      pixels(g, px, py, ps, 2, f.x, { gap: 5 });
      g.text(px, py + ps + 24, `Should be ${f.y > 0 ? 'yes' : 'no'}`, { size: 15, color: C.ink2 });
      const mx = S ? 250 : 562, my = S ? 128 : 134, mr = S ? 84 : 98;
      meter(g, mx, my, mr, f.z, 6, { ghost: f.was });
      g.text(mx, my + 30, `z = ${n(f.z)}`, { at: 'middle', size: 19, bold: true });
      const vy = my + 58, label = f.turn ? 'knobs turned' : f.ok ? 'right' : 'wrong', vc = f.turn ? C.amber : f.ok ? C.teal : C.red;
      if (!f.turn) f.ok ? tick(g, mx - 34, vy - 6, 8) : cross(g, mx - 38, vy - 6, 6);
      g.text(f.turn ? mx : mx + 6, vy, label, { at: 'middle', size: 18, bold: true, color: vc });
      const kx = S ? 52 : 246, ky = S ? 260 : 76, r = S ? 26 : 32, d = S ? 98 : 118;
      const dial = (x, y, v, t, name) => {
        knob(g, x, y, r, v, 4, { color: t ? C.amber : C.ink2, w: t ? 3 : 2, size: 17 });
        g.text(x - r - 6, y - r + 8, name, { size: 13, color: C.muted, at: 'end' });
        if (t) g.text(x + r + 4, y - r + 10, plus(t), { size: 16, bold: true, color: C.amber });
      };
      f.w.forEach((v, i) => dial(kx + (i % 2) * d, ky + Math.floor(i / 2) * (r * 2 + 16), v, f.turn?.[i], `w${SUB[i + 1]}`));
      S ? dial(kx + 2 * d + 20, ky + r + 8, f.b, f.turn?.[4], 'b') : dial(kx + d / 2, ky + 2 * (r * 2 + 16), f.b, f.turn?.[4], 'b');
      const sy = S ? 414 : 298, p = S ? 43 : 60, s0 = S ? 9 : (W - 8 * p) / 2 + 8;
      g.text(S ? 9 : s0, sy - 14, 'First round', { size: 13, color: C.muted });
      g.text((S ? 9 : s0) + 4 * p + 6, sy - 14, 'Second round', { size: 13, color: C.muted });
      for (let i = 0; i < 8; i++) {
        const x = s0 + i * p + (i > 3 ? 6 : 0), on = i < f.seen.length, q = g.group({ opacity: on ? 1 : 0.35 });
        pixels(q, x, sy, 30, 2, NAMES[i % 4][1], { gap: 2 });
        if (i === f.i) g.rect(x - 4, sy - 4, 38, 38, { fill: 'none', color: C.ink, w: 2, r: 5 });
        if (on) f.seen[i] ? tick(g, x + 15, sy + 47, 6) : cross(g, x + 15, sy + 47, 5);
      }
      const side = f.y > 0 ? 'toward' : 'away from';
      say(f.turn ? `So every knob turns <b>${side}</b> its switch by 1. For the ${f.name}, the needle goes from ${n(f.was)} to ${n(f.z)}.`
        : f.ok ? `Should be ${f.y > 0 ? 'yes' : 'no'}, needle at ${n(f.z)}. Right, so touch nothing.${k === film.length - 1 && f.seen.slice(4).every((v) => v) ? ' <b>A whole round without a mistake.</b>' : ''}`
        : `Should be ${f.y > 0 ? 'yes' : 'no'}, needle at ${n(f.z)}. ${f.z ? 'Wrong side.' : 'Zero counts as wrong.'} Press Next to turn the knobs.`);
      next.disabled = k === film.length - 1;
      back.disabled = !k;
    };
    const next = button(under, 'Next', () => (k++, draw())), back = button(under, 'Back', () => (k--, draw()));
    button(under, 'Start over', () => ((k = 0), draw()));
    pick(under, ['Roof detector', 'Top left lit'], (j) => ((job = j), train(), draw()));
    train();
    draw();
  },

  'nudge-ripple': (el) => {
    const S = small(el), W = S ? 360 : 680, H = S ? 486 : 344, g = svg(el, W, H, 'Four pictures, each with its own needle. Correcting one moves them all.');
    const under = row(el), say = note(el), y = [1, -1, -1, -1];
    let w, was, change, at, stop = () => {};
    const z = (v, i) => dot(v, [...NAMES[i][1], 1]);
    const draw = (t = 1) => {
      g.clear();
      const now = NAMES.map((_, i) => z(w, i)), lim = Math.max(10, Math.ceil(Math.max(...now.map(Math.abs)) / 10) * 10), h = S ? 108 : 74;
      NAMES.forEach(([name, x], i) => {
        const top = i * h + 6, ry = S ? top + 71 : top + 36, rx = S ? 16 : 196, rw = S ? 328 : 330, ok = now[i] * y[i] > 0;
        pixels(g, S ? 8 : 6, S ? top : top + 10, S ? 34 : 50, 2, x, { gap: 3 });
        g.text(S ? 54 : 70, S ? top + 15 : top + 32, name, { size: 15, bold: true });
        g.text(S ? 54 : 70, S ? top + 33 : top + 51, `should be ${y[i] > 0 ? 'yes' : 'no'}`, { size: 13, color: C.ink2 });
        const X = (v) => rx + ((v + lim) / (2 * lim)) * rw;
        g.rect(rx, ry - 11, rw / 2, 22, { fill: y[i] < 0 ? C.tealSoft : C.wash, opacity: y[i] < 0 ? 0.45 : 1, r: 4 });
        g.rect(X(0), ry - 11, rw / 2, 22, { fill: y[i] > 0 ? C.tealSoft : C.wash, opacity: y[i] > 0 ? 0.45 : 1, r: 4 });
        g.line(X(0), ry - 16, X(0), ry + 16, { color: C.ink2, w: 1.5 });
        const a = change ? was[i] : now[i], p = a + (now[i] - a) * t, c = ok ? C.teal : C.red;
        if (change) {
          const q = X(p), s = X(a), color = i === at ? C.ink : C.muted;
          g.circle(s, ry, 6, { fill: '#fff', color: C.faint, w: 2 });
          if (Math.abs(q - s) > 24) g.line(s + Math.sign(q - s) * 8, ry, q - Math.sign(q - s) * 12, ry, { color, w: i === at ? 4 : 2.5 });
          if (t === 1) g.text((s + q) / 2, ry - 17, plus(change[i]), { at: 'middle', size: 15, bold: true, color });
        }
        g.circle(X(p), ry, 11, { fill: c });
        ok ? tick(g, X(p), ry, 5, '#fff', 2.2) : cross(g, X(p), ry, 4, '#fff', 2.2);
        g.text(X(p), ry + 27, n(now[i]), { at: 'middle', size: 14, bold: true, color: c });
        const b = g.group({}), bx = S ? 252 : 552, by = S ? top + 2 : ry - 16;
        b.rect(bx, by, S ? 100 : 118, S ? 30 : 32, { fill: '#fff', color: i === at ? C.ink : C.faint, w: i === at ? 2 : 1.2, r: 8 });
        b.text(bx + (S ? 50 : 59), by + (S ? 20 : 21), S ? 'Correct' : 'Correct this', { at: 'middle', size: 14, bold: true });
        press(b, `c${i}`, `Correct the ${name}`, () => fix(i));
      });
      const ky = H - 14;
      g.text(S ? 10 : 196, ky, `knobs  ${w.slice(0, 4).map((v) => n(v)).join('   ')}    bias  ${n(w[4])}`, { size: 15, mono: true, color: C.ink2 });
    };
    const fix = (i) => {
      stop();
      was = NAMES.map((_, j) => z(w, j));
      const right = was[i] * y[i] > 0, x = [...NAMES[i][1], 1];
      w = w.map((v, j) => v + y[i] * x[j]);
      change = NAMES.map((_, j) => z(w, j) - was[j]);
      at = i;
      stop = play(550, (t, k) => draw(k === undefined ? 1 : t === 1 ? 1 : t), () => draw(1));
      const other = [0, 1, 2, 3].filter((j) => j !== i).sort((a, b) => Math.abs(change[b]) - Math.abs(change[a]))[0];
      say(`The ${NAMES[i][0]} moved by <b>${plus(change[i])}</b>. The ${NAMES[other][0]} looks like its opposite, so it moved the other way, by ${plus(change[other])}.${right ? ' (It was right already. The rule would have left it alone.)' : ''}`);
    };
    const start = () => (stop(), (w = [1, 1, -1, -1, 1]), (change = null), (at = -1), draw(), say('The roof has been corrected once. Two of the others are wrong. Correct the wall.'));
    button(under, 'Start over', start);
    start();
    return () => stop();
  },

  'tj-share': (el) => {
    const S = small(el), W = S ? 360 : 680, g = svg(el, W, S ? 398 : 236, 'The T, the J, and the sixteen knobs of the board.'), under = row(el), say = note(el), T = letter('XXX. .X.. .X.. .X..'), J = letter('.X.. .X.. .X.. XX..');
    const differ = T.flatMap((v, i) => (v !== J[i] ? [i] : []));
    const draw = (k) => {
      g.clear();
      // The real rule with alpha = 1: toward the T, then away from the J.
      const w = T.map((v, i) => (k > 0 ? v : 0) - (k > 1 ? J[i] : 0)), p = S ? 36 : 46;
      const at = S ? [[16, 28], [200, 28], [84, 218]] : [[10, 34], [244, 34], [478, 34]], big = S ? 44 : 46;
      [['The T', T], ['The J', J]].forEach(([name, v], i) => {
        g.text(at[i][0] + 2 * p, at[i][1] - 12, name, { at: 'middle', size: 16, bold: true });
        dots16(g, ...at[i], p, v, { ring: differ });
      });
      g.text(at[2][0] + 2 * big, at[2][1] - 12, 'The knobs', { at: 'middle', size: 16, bold: true });
      dots16(g, ...at[2], big, w, { ring: differ, cell: (v) => ({ text: plus(v), size: 15, bold: !!v, fill: v > 0 ? C.tealSoft : v < 0 ? C.redSoft : C.wash, color: v > 0 ? '#0b5f58' : v < 0 ? '#991b1b' : C.muted }) });
      say(['All knobs are at 0.', 'Every knob turned toward its dot of the T. The knobs are a copy of the T.', `On the 13 shared dots the two turns cancelled. <b>Only ${w.filter(Boolean).length} knobs</b> are still turned.`][k]);
    };
    pick(under, ['Before', 'After the T', 'After T and J'], draw, 2);
    draw(2);
  },

  'test-flips': (el) => {
    const S = small(el), W = S ? 360 : 680, g = svg(el, W, S ? 420 : 330, 'A letter with smudges, the knobs of a machine, and its needle.');
    const under = row(el), which = row(el), say = note(el), L = letter('X.. X.. XXX'), SEVEN = letter('XXX ..X ..X'), flip = (x, i) => x.map((v, k) => (k === i ? -v : v)), rnd = dice(7);
    const clean = [[L, 1], [SEVEN, -1]], one = clean.flatMap(([x, y]) => x.map((_, i) => [flip(x, i), y])), two = clean.flatMap(([x, y]) => x.flatMap((_, i) => x.slice(0, i).map((_, j) => [flip(flip(x, i), j), y])));
    const train = (lessons) => {
      let w = Array(9).fill(0), b = 0, wrong = 1;
      while (wrong) { wrong = 0; for (const [x, y] of lessons) if ((dot(w, x) + b) * y <= 0) (w = w.map((v, i) => v + y * x[i])), (b += y), wrong++; }
      return { w, b, score: [one, two].map((set) => [set.filter(([x, y]) => (dot(w, x) + b) * y > 0).length, set.length]) };
    };
    const machines = [train(clean), train([...clean, ...one])];
    let m = 0, y = -1, x = [...SEVEN];
    const draw = () => {
      g.clear();
      const { w, b, score } = machines[m], z = dot(w, x) + b, base = y > 0 ? L : SEVEN, name = y > 0 ? 'L' : '7', far = z * y, big = Math.max(...w.map(Math.abs)), s = S ? 150 : 162, gy = 30, x2 = S ? 200 : 204;
      g.text(4, 18, 'The picture', { size: 15, bold: true });
      pixels(g, 4, gy, s, 3, x, { tap: (i) => ((x = flip(x, i)), draw()), cell: (v, i) => ({ more: (p, X, Y, c) => v !== base[i] && p.path(`M${X + c - 22} ${Y + 2}H${X + c - 2}V${Y + 22}Z`, { fill: C.amber }) }) });
      g.text(x2, 18, 'The knobs', { size: 15, bold: true });
      pixels(g, x2, gy, s, 3, w, { cell: (v) => ({ text: plus(v), size: 17, fill: v > 0 ? C.tealSoft : v < 0 ? C.redSoft : C.wash, color: v < 0 ? '#991b1b' : v ? '#0b5f58' : C.muted }) });
      const rx = S ? 28 : 430, rw = S ? 304 : 226, ry = S ? 250 : 92, X = (v) => rx + ((clamp(v, -12, 12) + 12) / 24) * rw;
      g.text(rx - (S ? 24 : 18), ry - 40, 'The needle', { size: 15, bold: true });
      g.rect(X(0), ry - 14, rw / 2, 28, { fill: C.blueSoft, opacity: 0.5, r: 4 });
      g.rect(rx, ry - 14, rw / 2, 28, { fill: C.wash, r: 4 });
      g.line(X(0), ry - 18, X(0), ry + 18, { color: C.ink2, w: 1.5 });
      g.text(rx - 12, ry + 6, '7', { size: 18, bold: true, at: 'middle', color: C.ink2 });
      g.text(rx + rw + 12, ry + 6, 'L', { size: 18, bold: true, at: 'middle', color: C.blue });
      const c = far > 0 ? C.teal : C.red;
      if (Math.abs(z) > 0) g.line(X(0), ry + 23, X(z), ry + 23, { color: c, w: 4 });
      g.circle(X(z), ry, 11, { fill: c });
      far > 0 ? tick(g, X(z), ry, 5, '#fff', 2.2) : cross(g, X(z), ry, 4, '#fff', 2.2);
      g.text(S ? rx + rw / 2 : rx, ry + 48, far > 0 ? `Right, with a margin of ${n(far)}` : z ? 'On the wrong side' : 'On zero. That counts as wrong', { at: S ? 'middle' : 'start', size: 15, bold: true, color: c });
      const by = S ? 344 : 236, bx = S ? 122 : 142, bw = S ? 158 : 400;
      g.text(4, by - 6, 'New pictures it gets right', { size: 15, bold: true });
      score.forEach(([a, of], i) => {
        const Y = by + 12 + i * 34;
        g.text(4, Y + 15, ['One smudge', 'Two smudges'][i], { size: 14, color: C.ink2 });
        g.rect(bx, Y, bw, 20, { fill: C.line, r: 4 });
        g.rect(bx, Y, (bw * a) / of, 20, { fill: C.teal, r: 4 });
        g.text(bx + bw + 10, Y + 16, `${a} of ${of}`, { size: 15, bold: true });
      });
      say(`${x.every((v, i) => v === base[i]) ? `A clean ${name}.` : `A smudged ${name}.`} Needle at <b>${n(z)}</b>, so it says ${z > 0 ? 'L' : z < 0 ? '7' : 'nothing'}.`);
    };
    button(under, 'Clean L', () => ((y = 1), (x = [...L]), draw()));
    button(under, 'Clean 7', () => ((y = -1), (x = [...SEVEN]), draw()));
    button(under, 'Smudge one pixel', () => ((x = flip(x, Math.floor(rnd() * 9))), draw()));
    pick(which, ['Trained on clean letters', 'Trained on smudged ones too'], (k) => ((m = k), draw()));
    draw();
  },

  'mark1-wiring': (el) => {
    const S = small(el), W = S ? 360 : 680, H = S ? 540 : 400, g = svg(el, W, H, 'Light sensors, a random set of wires, middle units, a set of wires with motor knobs, and eight answers.');
    const under = row(el), say = note(el), rnd = dice(11), SHOWN = S ? 10 : 11;
    // 512 units shared by 8 answers: these are the 64 of one answer. Each listens to 8 sensors chosen by the dice, some wires push for it and some against.
    const units = Array.from({ length: 64 }, () => Array.from({ length: 8 }, () => [Math.floor(rnd() * 400), rnd() < 0.7 ? 1 : -1]));
    const cards = [3, 11].map((c) => (i) => { const r = Math.floor(i / 20), k = i % 20; return r >= 6 && r < 14 && k >= c && k < c + 6; });
    const fires = cards.map((lit) => units.map((u) => u.reduce((s, [i, d]) => s + (lit(i) ? d : 0), 0) > 0));
    // The units to draw: about half of them awake for each card, so that both kinds are seen.
    const pickOut = [], want = ['10', '01', '00', '10', '01', '11', '00', '10', '01', '00', '10'];
    want.slice(0, SHOWN).forEach((q) => pickOut.push(units.findIndex((_, i) => !pickOut.includes(i) && `${+fires[0][i]}${+fires[1][i]}` === q)));
    let w = Array(64).fill(0), card = 0, turn = 1, before = w, stop = () => {};
    const P = (a, b) => (S ? [b, a] : [a, b]);          // on a phone the light falls from top to bottom
    const span = S ? 344 : 312, off = S ? 8 : 52, col = { units: S ? 268 : 330, out: S ? 476 : 618 };
    const uy = (i) => off + ((i + 0.5) * span) / SHOWN, oy = (i) => off + ((i + 0.5) * span) / 8;
    const pitch = S ? 6.4 : 8, sx = S ? 116 : 8, sy = S ? 34 : 118, sensor = (i) => [sx + (i % 20 + 0.5) * pitch, sy + (Math.floor(i / 20) + 0.5) * pitch];
    const answer = () => Math.sign(w.reduce((s, v, i) => s + (fires[card][i] ? v : 0), 0));
    const draw = (t = 1) => {
      g.clear();
      const lit = cards[card], on = fires[card], MY = 3;
      const inWires = g.group({}), out = g.group({});
      pickOut.forEach((u, i) => units[u].forEach(([s]) => inWires.line(...sensor(s), ...P(col.units, uy(i)), { color: on[u] && lit(s) ? C.ink2 : C.line, w: on[u] && lit(s) ? 1.6 : 1 })));
      // The other seven answers have 64 units of their own. Only the ends of their wires are drawn.
      for (let o = 0; o < 8; o++) if (o !== MY) for (const k of [-10, 0, 10]) out.line(...P(col.out - 34, oy(o) + k), ...P(col.out, oy(o)), { color: C.faint, w: 1.2 });
      pickOut.forEach((u, i) => out.line(...P(col.units, uy(i)), ...P(col.out, oy(MY)), { color: on[u] ? C.teal : C.faint, w: on[u] ? 2.4 : 1.2 }));
      g.rect(sx - 4, sy - 4, 20 * pitch + 8, 20 * pitch + 8, { fill: '#fff', color: C.faint, w: 1.5 });
      for (let i = 0; i < 400; i++) g.circle(...sensor(i), lit(i) ? pitch * 0.42 : pitch * 0.2, { fill: lit(i) ? C.ink : C.faint });
      pickOut.forEach((u, i) => {
        const [x, y] = P(col.units, uy(i)), [a, b] = P(col.out, oy(MY)), k = S ? 0.3 : 0.25, v = before[u] + (w[u] - before[u]) * t;
        g.circle(x, y, 9, { fill: on[u] ? C.ink : '#fff', color: on[u] ? C.ink : C.faint, w: 2 });
        knob(g, x + (a - x) * k, y + (b - y) * k, S ? 10 : 9, v, 3, { text: '', color: on[u] ? C.teal : C.faint, w: 2.5 });
      });
      const says = answer();
      for (let o = 0; o < 8; o++) g.circle(...P(col.out, oy(o)), o === MY ? 13 : 8, { fill: o === MY && says ? C.teal : '#fff', color: o === MY ? C.teal : C.faint, w: 2 });
      const T = (x, y, t, q = {}) => g.text(x, y, t, { size: 14, at: 'middle', ...q });
      const verdict = says ? (says > 0 ? 'left' : 'right') : '?';
      if (S) {
        T(180, 20, '400 light sensors', { bold: true });
        g.rect(0, 180, 112, 40, { fill: '#fff', opacity: 0.9 });
        T(8, 196, 'fixed at random,', { at: 'start', size: 13, color: C.muted }); T(8, 212, 'never learns', { at: 'start', size: 13, color: C.muted });
        g.rect(62, 282, 236, 20, { fill: '#fff', opacity: 0.9 }); T(180, 297, 'its own 64 middle units (10 drawn)', { bold: true, size: 13 });
        g.rect(228, 384, 132, 40, { fill: '#fff', opacity: 0.9 });
        T(352, 400, 'knobs with motors,', { at: 'end', size: 13, color: C.teal, bold: true }); T(352, 416, 'learns', { at: 'end', size: 13, color: C.teal, bold: true });
        T(180, 512, `8 answers. This one says: ${verdict}`, { bold: true });
      } else {
        T(88, 100, '400 light sensors', { bold: true }); T(330, 20, 'its own 64 middle units', { bold: true }); T(330, 38, '(11 drawn)', { size: 13, color: C.muted }); T(618, 20, '8 answers', { bold: true });
        T(206, 390, 'fixed at random, never learns', { color: C.muted }); T(474, 390, 'knobs with motors, learns', { color: C.teal, bold: true });
        g.text(638, oy(MY) + 5, verdict, { size: 16, bold: true, color: C.teal });
      }
      const y = card ? -1 : 1, ok = says === y, count = on.filter(Boolean).length;
      wrong.disabled = ok;
      say(ok ? (turn > 1 ? `Right. ${moved ? `<b>${moved} knobs turned</b>, one for each unit that was awake. The first wires didn't move.` : 'The motors stay still.'}` : '') : `${count} of its 64 units are awake. This answer says <b>${says ? verdict : 'nothing yet'}</b>, and that's wrong. Press the button.`);
    };
    let moved = 0;
    pick(under, ['Mark on the left', 'Mark on the right'], (k) => (stop(), (card = k), (moved = 0), (before = w), draw()));
    const wrong = button(under, 'Wrong answer!', () => {
      stop();
      before = w;
      moved = fires[card].filter(Boolean).length;
      turn++;
      w = w.map((v, i) => v + (fires[card][i] ? (card ? -1 : 1) : 0));
      stop = play(900, (t) => draw(t), () => draw(1));
    });
    draw();
    return () => stop();
  },

  'converge-squeeze': (el) => {
    const S = small(el), W = S ? 360 : 680, H = S ? 404 : 380, g = svg(el, W, H, 'A straight line that rises steadily and a curve that flattens. They cross.');
    const under = row(el), say = note(el), G0 = Math.SQRT1_2, R0 = Math.sqrt(5), real = [];
    let gam = G0, R = R0;
    // The real roof training, with the bias as a fifth place, measured after each correction.
    let w = [0, 0, 0, 0, 0];
    const good = [1, 1, -1, -1, -2].map((v) => v / Math.sqrt(8));
    for (let i = 0; i < 8; i++) { const x = [...NAMES[i % 4][1], 1], y = i % 4 ? -1 : 1; if (dot(w, x) * y <= 0) (w = w.map((v, j) => v + y * x[j])), real.push([Math.sqrt(dot(w, w)), dot(w, good)]); }
    const draw = () => {
      g.clear();
      const stopAt = (R / gam) ** 2, end = Math.max(20, Math.ceil((stopAt * 1.7) / 10) * 10), top = R * Math.sqrt(end) * 1.12, ty = top > 24 ? 10 : top > 12 ? 5 : 2;
      const xs = [0, end], step = end > 40 ? 20 : 5, x0 = S ? 34 : 50, y0 = S ? 106 : 74, w0 = W - x0 - 14, h = H - y0 - 52;
      const cx = x0 + (stopAt / end) * w0;
      g.rect(cx, y0, x0 + w0 - cx, h, { fill: C.redSoft, opacity: 0.4, r: 0 });
      const a = axes(g, { x: x0, y: y0, w: w0, h, xs, ys: [0, top], xt: Array.from({ length: Math.floor(end / step) }, (_, i) => (i + 1) * step), yt: Array.from({ length: Math.floor(top / ty) }, (_, i) => (i + 1) * ty), xl: 'number of corrections' });
      a.curve((m) => Math.sqrt(m) * R, { color: C.muted, w: 3.5 });
      a.curve((m) => m * gam, { color: C.teal, w: 3.5 });
      g.line(cx, y0, cx, y0 + h, { color: C.red, w: 2, dash: '5 5' });
      g.circle(cx, a.Y(stopAt * gam), 6, { fill: C.red });
      g.text((cx + x0 + w0) / 2, y0 + h - 14, 'impossible', { at: 'middle', size: 16, bold: true, color: C.red });
      const key = (y, color, t) => (g.line(6, y - 5, 28, y - 5, { color, w: 4 }), g.text(36, y, t, { size: 14 }));
      key(16, C.teal, S ? 'it must be at least this far along' : 'The arrow must be at least this far along');
      key(38, C.muted, S ? 'it can be at most this long' : 'The arrow can be at most this long');
      if (Math.abs(gam - G0) < 0.004 && Math.abs(R - R0) < 0.004) {
        real.forEach(([len, far], i) => (g.circle(a.X(i + 1), a.Y(len), 4.5), g.circle(a.X(i + 1), a.Y(far), 4.5, { fill: '#fff', color: C.teal, w: 2.5 })));
        const kx = S ? 17 : 440, ky = S ? 60 : 16;
        g.circle(kx, ky - 5, 4.5);
        g.text(kx + 19, ky, 'roof detector: its real length', { size: 14 });
        g.circle(kx, ky + 17, 4.5, { fill: '#fff', color: C.teal, w: 2.5 });
        g.text(kx + 19, ky + 22, 'how far it really got', { size: 14 });
      }
      say(`They cross at (${fixed(R)} / ${fixed(gam)})² = ${n(stopAt, 1)}. So <b>never more than ${Math.floor(stopAt + 1e-9)} corrections</b>.`);
    };
    slider(under, { label: 'Clear-cut, γ', min: 0.4, max: 1.4, step: 'any', value: G0, fmt: (v) => v.toFixed(2) }, (v) => ((gam = v), draw()));
    slider(under, { label: 'Longest example, R', min: 1.5, max: 3, step: 'any', value: R0, fmt: (v) => v.toFixed(2) }, (v) => ((R = v), draw()));
    draw();
  },

  'line-knobs': (el) => {
    const S = small(el), W = S ? 360 : 680, g = svg(el, W, S ? 428 : 402, 'A square map with one straight line. One side is yes.');
    const under = row(el), knobs = row(el), say = note(el);
    let w = [1, 2, 0.5], busy = true;
    const draw = () => {
      if (busy) return;
      g.clear();
      const s = S ? 324 : 348, x0 = S ? 18 : 6, y0 = 26, m = plane(g, x0, y0, s, 2), [a, b, c] = w, L = Math.hypot(a, b), any = L > 0;
      m.area([w]);
      for (const t of [-2, -1, 1, 2]) {
        const at = Math.abs(t) === 2 ? t * 0.95 : t;
        g.line(m.X(t), m.Y(0) - 4, m.X(t), m.Y(0) + 4, { color: C.faint, w: 1.5 });
        g.text(m.X(at), m.Y(0) + 18, n(t), { at: 'middle', size: 12, color: C.muted });
        g.line(m.X(0) - 4, m.Y(t), m.X(0) + 4, m.Y(t), { color: C.faint, w: 1.5 });
        g.text(m.X(0) - 8, m.Y(at) + 4, n(t), { at: 'end', size: 12, color: C.muted });
      }
      m.cut(w, { w: 4 });
      if (b && Math.abs(c / b) < 2) g.circle(m.X(0), m.Y(-c / b), 5, { fill: '#fff', color: C.ink, w: 2.5 });
      g.text(x0 + s / 2, y0 + s + 22, 'x₁, the first switch', { at: 'middle', size: 14, color: C.ink2 });
      g.text(x0 + s / 2, y0 - 9, 'x₂, the second switch', { at: 'middle', size: 14, color: C.ink2 });
      if (any) {
        const f = [(-c * a) / L ** 2, (-c * b) / L ** 2], u = [a / L, b / L], q = 0.13;
        if (Math.max(Math.abs(f[0]), Math.abs(f[1])) < 1.9) {
          // Half its real length, so that it stays on the map. Only the direction matters here.
          let len = L / 2;
          while (len > 0.3 && Math.max(Math.abs(f[0] + u[0] * len), Math.abs(f[1] + u[1] * len)) > 1.95) len -= 0.05;
          const P = (s, t) => `${m.X(f[0] + u[0] * s - u[1] * t)} ${m.Y(f[1] + u[1] * s + u[0] * t)}`;
          g.path(`M${P(q, 0)}L${P(q, q)}L${P(0, q)}`, { color: C.ink2, w: 1.5 });
          g.arrow(m.X(f[0]), m.Y(f[1]), m.X(f[0] + u[0] * len), m.Y(f[1] + u[1] * len), { color: C.teal, w: 4.5, head: 15 });
        }
      }
      for (const p of CORNERS) {
        const z = a * p[0] + b * p[1] + c, X = m.X(p[0]), Y = m.Y(p[1]), t = z > 0 ? C.teal : C.ink2;
        g.circle(X, Y, 9, { fill: z > 0 ? C.teal : '#fff', color: z > 0 ? '#fff' : C.ink2, w: 2.5 });
        g.rect(X - 24, Y + (p[1] > 0 ? -33 : 14), 48, 20, { fill: '#fff', opacity: 0.85, r: 5 });
        g.text(X, Y + (p[1] > 0 ? -18 : 29), n(z, 1), { at: 'middle', size: 15, bold: true, color: t });
      }
      // The words go to the two corners of the map that lie furthest into each side.
      const word = (t, sgn, color) => { const X = (a ? Math.sign(a) : 1) * sgn, Y = (b ? Math.sign(b) : 1) * sgn; if ((2 * a * X + 2 * b * Y + c) * sgn > 0) g.text(m.X(X * 1.72), m.Y(Y * 1.72) + 6, t, { at: 'middle', size: 19, bold: true, color }); };
      if (any) word('yes', 1, C.teal), word('no', -1, C.muted);
      const says = !any ? (c ? `Both weights are 0, so every place gives ${n(c)}. No line at all.` : 'Every place gives 0. No line at all.') : !b ? `The line stands upright, at x₁ = ${n(-c / a)}. Its slope can't be written as a number.` : '';
      if (S) { say(says || `Slope <b>${fixed(-a / b)}</b>, crosses the upright axis at <b>${fixed(-c / b)}</b>.`); g.text(180, 416, `z = ${n(a)}·x₁ ${b < 0 ? '−' : '+'} ${n(Math.abs(b))}·x₂ ${c < 0 ? '−' : '+'} ${n(Math.abs(c))}`, { at: 'middle', size: 18, bold: true }); return; }
      const lx = 424;
      g.text(lx, 40, 'The needle', { size: 14, color: C.muted });
      g.text(lx, 68, `z = ${n(a)}·x₁ ${b < 0 ? '−' : '+'} ${n(Math.abs(b))}·x₂ ${c < 0 ? '−' : '+'} ${n(Math.abs(c))}`, { size: 20, bold: true });
      [['Slope of the line', any && b ? fixed(-a / b) : 'none', 'set by the two weights'], ['Crosses the upright axis at', any && b ? fixed(-c / b) : 'nowhere', 'moved by the bias']].forEach(([t, v, why], i) => {
        const y = 126 + i * 98;
        g.text(lx, y, t, { size: 14, color: C.muted });
        g.text(lx, y + 32, v, { size: 28, bold: true });
        g.text(lx, y + 54, why, { size: 14, color: C.ink2 });
      });
      g.arrow(lx, 330, lx + 34, 330, { color: C.teal, w: 4, head: 12 });
      g.text(lx + 44, 335, `the knobs as an arrow, (${n(a)}, ${n(b)}),`, { size: 14 });
      g.text(lx + 44, 354, 'drawn shorter to fit', { size: 14, color: C.muted });
      say(says || (c ? 'The number at each corner is where its needle stops.' : 'The bias is 0, so the line goes through the centre.'));
    };
    const s = [['w₁', 3], ['w₂', 3], ['Bias b', 3]].map(([label, m], i) => slider(knobs, { label, min: -m, max: m, step: 0.1, value: w[i], fmt: (v) => n(v, 1) }, (v) => ((w[i] = Math.round(v * 10) / 10), draw())));
    const go = (v) => { busy = true; s.forEach((q, i) => q.set(v[i])); busy = false; draw(); };
    button(under, 'Start', () => go([1, 2, 0.5]));
    button(under, 'w₂ below zero', () => go([1, -2, 0.5]));
    button(under, 'w₂ = 0', () => go([1, 0, 0.5]));
    button(under, 'All zero', () => go([0, 0, 0]));
    busy = false;
    draw();
  },

  'xor-diagonal': (el) => {
    const S = small(el), W = S ? 360 : 680, s = S ? 336 : 372, x0 = 14, y0 = 14, root = svg(el, W, S ? 432 : 400, 'Four corners of a square and a line you can drag.');
    root.el.style.userSelect = 'none';
    const under = row(el), more = row(el), say = note(el), g = root.group({}), jobs = [[0, 1, 1, 0], [1, 1, 1, 0], [1, 0, 0, 0], [1, 1, 0, 0]], names = ['Exactly one up (XOR)', 'Any up (OR)', 'Both up (AND)', 'Only the first'];
    // A place on the edge of the map is one number from 0 to 4: one for each side, clockwise from the top left.
    const at = (t) => { t = ((t % 4) + 4) % 4; const k = Math.floor(t), f = (t - k) * 4 - 2; return [[f, 2], [2, -f], [-f, -2], [-2, f]][k]; };
    let ends = [3 + 2.8 / 4, 2 + 1.2 / 4], side = 1, job = 0, best = 0, moves = 0;
    const X = (v) => x0 + ((v + 2) / 4) * s, Y = (v) => y0 + s - ((v + 2) / 4) * s;
    const needles = () => { const [p, q] = ends.map(at), a = p[1] - q[1], b = q[0] - p[0]; return [a * side, b * side, -(a * p[0] + b * p[1]) * side]; };
    const draw = () => {
      g.clear();
      const m = plane(g, x0, y0, s, 2), w = needles(), hit = CORNERS.map(([a, b], i) => (w[0] * a + w[1] * b + w[2] > 1e-9) === !!jobs[job][i]), good = hit.filter(Boolean).length;
      best = Math.max(best, good);
      m.area([w]);
      const [p, q] = ends.map(at);
      g.line(X(p[0]), Y(p[1]), X(q[0]), Y(q[1]), { w: 4 });
      const L = Math.hypot(w[0], w[1]) || 1, mid = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
      g.arrow(X(mid[0]), Y(mid[1]), X(mid[0]) + (w[0] / L) * 34, Y(mid[1]) - (w[1] / L) * 34, { color: C.teal, w: 3.5, head: 11 });
      CORNERS.forEach(([a, b], i) => spot(g, X(a), Y(b), jobs[job][i], { r: 15, wrong: !hit[i] }));
      handles.forEach((h, i) => { const [a, b] = at(ends[i]); h.el.setAttribute('transform', `translate(${X(a)} ${Y(b)})`); });
      const tx = S ? 14 : 424;
      g.text(tx, S ? 392 : 60, `${good} of 4 right`, { size: S ? 24 : 34, bold: true, color: good === 4 ? C.teal : C.ink });
      if (S) g.text(346, 390, `best so far: ${best}`, { at: 'end', size: 15, color: C.ink2 });
      else {
        g.text(tx, 90, `best so far: ${best}`, { size: 16, color: C.ink2 });
        spot(g, tx + 12, 160, 1, { r: 11 }); g.text(tx + 34, 165, 'should be yes', { size: 15 });
        spot(g, tx + 12, 196, 0, { r: 11 }); g.text(tx + 34, 201, 'should be no', { size: 15 });
        g.circle(tx + 12, 232, 11, { fill: '#fff', color: C.red, w: 3 }); g.text(tx + 34, 237, 'on the wrong side', { size: 15 });
        g.rect(tx + 1, 257, 22, 22, { fill: C.tealSoft, opacity: 0.6 }); g.text(tx + 34, 273, 'where the machine says yes', { size: 15 });
      }
      if (S) g.text(14, 420, 'Teal side: the machine says yes. Red ring: wrong.', { size: 14, color: C.ink2 });
      say(good === 4 ? '<b>A line can do this one.</b>' : job ? 'Drag an end of the line. A line can do this one.' : moves > 2 ? 'Best so far: 3 of 4. <b>One corner is always left over.</b>' : 'Drag an end of the line. Get all four right, if you can.');
    };
    const handles = [0, 1].map((i) => {
      const h = root.group({ tabindex: 0, role: 'slider', 'aria-label': `End ${i + 1} of the line. Move it with the arrow keys.`, 'aria-valuemin': 0, 'aria-valuemax': 4, 'aria-valuenow': 0, style: 'cursor:grab;touch-action:none' });
      h.circle(0, 0, 24, { fill: 'transparent' });
      h.circle(0, 0, 11, { fill: '#fff', color: C.ink, w: 4 });
      const e = h.el, move = (ev) => {
        const p = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(root.el.getScreenCTM().inverse()), u = clamp(((p.x - x0) / s) * 4 - 2, -2, 2), v = clamp(2 - ((p.y - y0) / s) * 4, -2, 2);
        const gaps = [2 - v, 2 - u, 2 + v, 2 + u], k = gaps.indexOf(Math.min(...gaps));
        ends[i] = k + ([u, -v, -u, v][k] + 2) / 4;
        draw();
      };
      e.addEventListener('pointerdown', (ev) => (e.setPointerCapture(ev.pointerId), ev.preventDefault()));
      e.addEventListener('pointermove', (ev) => e.hasPointerCapture(ev.pointerId) && move(ev));
      e.addEventListener('pointerup', () => (moves++, draw()));
      e.addEventListener('keydown', (ev) => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[ev.key]; if (d) ev.preventDefault(), ev.stopPropagation(), (ends[i] += d * 0.05), moves++, draw(); });
      return h;
    });
    pick(under, names, (k) => ((job = k), (best = 0), (moves = 0), (side = 1), (ends = k ? [3.5, 1.5] : [3.7, 2.3]), draw()));
    button(more, 'Swap sides', () => ((side *= -1), draw()));
    draw();
  },

  'share-falls': (el) => {
    const S = small(el), W = S ? 360 : 680, g = svg(el, W, S ? 640 : 460, 'Bars that show how many of all jobs one cut can do.');
    const under = row(el), say = note(el);
    // How many jobs one cut can do, for 1 to 5 switches: known counts, published long ago.
    const can = [4, 14, 104, 1882, 94572], all = can.map((_, i) => 2 ** 2 ** (i + 1)), big = (v) => (v > 1e9 ? '4.3 billion' : comma(v));
    let shown = 2;
    const draw = (t = 1) => {
      g.clear();
      const bx = S ? 8 : 96, bw = S ? 344 : 330, h = S ? 56 : 46;
      can.forEach((c, i) => {
        const y = 6 + i * h, f = (c / all[i]) * (i === shown - 1 ? t : 1), by = S ? y + 20 : y, wait = i >= shown;
        g.text(S ? 8 : 4, S ? y + 13 : y + 20, `${i + 1} ${i ? 'switches' : 'switch'}`, { size: 14, bold: !wait, color: wait ? C.faint : C.ink });
        g.rect(bx, by, bw, S ? 20 : 28, { fill: wait ? C.wash : C.line, r: 4 });
        if (wait) return;
        g.rect(bx, by, Math.max(2, bw * f), S ? 20 : 28, { fill: C.teal, r: Math.min(4, bw * f / 2) });
        g.text(S ? 352 : bx + bw + 14, S ? y + 13 : y + 20, `${big(c)} of ${big(all[i])}${S ? '' : ' jobs'}`, { size: 15, at: S ? 'end' : 'start' });
      });
      const top = S ? 316 : 262, per = S ? 4 : 8, p = S ? 88 : 84, s = S ? 62 : 58;
      g.text(4, top, S ? 'Two switches: all 16 jobs' : 'Two switches: all 16 jobs you could ask for', { size: 15, bold: true });
      for (let k = 0; k < 16; k++) {
        const x = (S ? 8 : 8) + (k % per) * p + (p - s) / 2 - 4, y = top + 18 + Math.floor(k / per) * (S ? 74 : 86), yes = CORNERS.map((_, i) => !!((15 - k) & (8 >> i)));
        // The real rule looks for a line. If it's still wrong after 50 rounds, there isn't one.
        let w = [0, 0, 0], wrong = 1;
        for (let r = 0; r < 50 && wrong; r++) { wrong = 0; CORNERS.forEach(([a, b], i) => { const t = yes[i] ? 1 : -1; if ((w[0] * a + w[1] * b + w[2]) * t <= 0) (w = [w[0] + t * a, w[1] + t * b, w[2] + t]), wrong++; }); }
        const m = plane(g, x, y, s, 1.7, { color: wrong ? C.red : C.line });
        if (!wrong) m.area([w]), m.cut(w, { w: 2, color: C.ink2 });
        CORNERS.forEach(([a, b], i) => g.circle(m.X(a), m.Y(b), 5, { fill: yes[i] ? C.teal : '#fff', color: yes[i] ? C.teal : C.muted, w: 1.5 }));
        if (wrong) g.rect(x - 2, y - 2, s + 4, s + 4, { fill: 'none', color: C.red, w: 3, r: 4 }), cross(g, x + s / 2, y + s / 2, 8, C.red, 3.5);
      }
      const i = shown - 1, share = (can[i] / all[i]) * 100;
      say(`${shown} switches: ${big(can[i])} of ${big(all[i])} jobs. That's <b>${share > 1 ? `about ${Math.round(share)} out of 100` : 'about 2 out of 100,000'}</b>.`);
      add.disabled = shown === 5;
    };
    let stop = () => {};
    const add = button(under, 'Add a switch', () => (stop(), shown++, (stop = play(600, (t) => draw(t), () => draw(1)))));
    button(under, 'Start over', () => (stop(), (shown = 2), draw()));
    draw();
    return () => stop();
  },

  'three-lines': (el) => {
    const S = small(el), W = S ? 360 : 680, g = svg(el, W, S ? 634 : 438, 'Board A makes one cut, board B another, and board C keeps what is on the yes side of both.');
    const under = row(el), knobs = row(el), say = note(el), want = [0, 1, 1, 0];
    let A = [1, 1, 1], B = [-1, -1, 1], steps = true;
    const eq = ([a, b, c]) => `${n(a, 1)}·x₁ ${b < 0 ? '−' : '+'} ${n(Math.abs(b), 1)}·x₂ ${c < 0 ? '−' : '+'} ${n(Math.abs(c), 1)}`;
    const draw = () => {
      g.clear();
      const s = S ? 150 : 160, big = S ? 300 : 330, ax = S ? 14 : 8, bx = S ? 196 : 8, ay = 30, by = S ? 30 : 236, cx = S ? 30 : 340, cy = S ? 266 : 34;
      const wire = (x1, y1, x2, y2, t, tx, ty, color) => (g.arrow(x1, y1, x2, y2, { color, w: 3, head: 12 }), g.text(tx, ty, t, { at: 'middle', size: 14, bold: true, color }));
      const map = (name, w, x, y, color, fill) => {
        g.text(x, y - 11, name, { size: 16, bold: true, color });
        g.text(x + s, y - 11, eq(w), { size: S ? 12 : 13, at: 'end', color: C.ink2 });
        const m = plane(g, x, y, s, 2);
        m.area([w], fill, 0.6);
        m.cut(w, { color });
        CORNERS.forEach(([a, b]) => { const on = w[0] * a + w[1] * b + w[2] > 0; g.circle(m.X(a), m.Y(b), 5.5, { fill: on ? color : '#fff', color: on ? color : C.muted, w: 2 }); });
      };
      map('A', A, ax, ay, C.teal, C.tealSoft);
      map('B', B, bx, by, C.blue, C.blueSoft);
      if (S) wire(ax + s / 2, ay + s + 8, cx + 90, cy - 34, '× 1', ax + s / 2 - 4, ay + s + 34, C.teal), wire(bx + s / 2, ay + s + 8, cx + big - 90, cy - 34, '× 1', bx + s / 2 + 6, ay + s + 34, C.blue);
      else wire(ax + s + 12, ay + s / 2, cx - 14, cy + big / 2 - 40, '× 1', 262, ay + s / 2 - 2, C.teal), wire(ax + s + 12, by + s / 2, cx - 14, cy + big / 2 + 40, '× 1', 262, by + s / 2 + 12, C.blue);
      const all = A.map((v, i) => v + B[i]);
      all[2] -= 1.5;
      const answer = ([a, b]) => { const z = [A, B].map((w) => w[0] * a + w[1] * b + w[2]), h = steps ? z.map((v) => (v > 0 ? 1 : 0)) : z; return h[0] + h[1] - 1.5 > 0; };
      g.text(cx, cy - 11, 'C', { size: 18, bold: true });
      g.text(cx + big, cy - 11, steps ? 'yes only if A and B both say yes' : 'adds the bare needles, minus 1.5', { size: 14, at: 'end', color: C.ink2 });
      const m = plane(g, cx, cy, big, 2);
      m.area(steps ? [A, B] : [all], C.tealSoft, 0.9);
      if (steps) m.cut(A, { color: C.teal, w: 2.5 }), m.cut(B, { color: C.blue, w: 2.5 });
      else m.cut(A, { color: C.teal, w: 1.5, dash: '3 6' }), m.cut(B, { color: C.blue, w: 1.5, dash: '3 6' }), m.cut(all, { w: 4 });
      const hit = CORNERS.map((p, i) => answer(p) === !!want[i]), good = hit.filter(Boolean).length;
      CORNERS.forEach(([a, b], i) => spot(g, m.X(a), m.Y(b), want[i], { r: 13, wrong: !hit[i] }));
      g.text(cx + big / 2, cy + big + 28, `${good} of 4 right`, { at: 'middle', size: 20, bold: true, color: good === 4 ? C.teal : C.red });
      [[1, 'should be yes', -112], [0, 'should be no', 20]].forEach(([y, t, d]) => (spot(g, cx + big / 2 + d, cy + big + 52, y, { r: 9 }), g.text(cx + big / 2 + d + 15, cy + big + 57, t, { size: 14, color: C.ink2 })));
      const flat = Math.abs(all[0]) + Math.abs(all[1]) < 1e-9;
      say(steps ? (good === 4 ? '<b>That band is XOR.</b> Two cuts, and C keeps what lies between them.' : 'C can only keep what A and B leave it. Move the cuts back.')
        : `<b>Without the steps it's one cut again.</b> ${flat ? `Everything cancels, and C's needle is ${n(all[2])} everywhere. It says ${all[2] > 0 ? 'yes' : 'no'} to everything.` : `The three boards add up to ${eq(all)}.`}`);
    };
    pick(under, ['Steps on', 'Steps off'], (k) => ((steps = !k), draw()));
    slider(knobs, { label: "A's bias", min: -3, max: 3, step: 0.1, value: 1, fmt: (v) => n(v, 1) }, (v) => ((A[2] = v), draw()));
    slider(knobs, { label: "B's bias", min: -3, max: 3, step: 0.1, value: 1, fmt: (v) => n(v, 1) }, (v) => ((B[2] = v), draw()));
    slider(knobs, { label: "A's first knob", min: -2, max: 2, step: 0.1, value: 1, fmt: (v) => n(v, 1) }, (v) => ((A[0] = v), draw()));
    draw();
  },

  'error-valley': (el) => {
    const S = small(el), W = S ? 360 : 680, g = svg(el, W, S ? 570 : 356, 'The miss, drawn as a square, and the valley it makes when one knob turns.');
    const knobs = row(el), say = note(el);
    let w = -0.5;
    const been = new Set();
    const draw = () => {
      g.clear();
      const miss = 1 - w, E = miss * miss, u = S ? 38 : 58, nx = S ? 96 : 76, ny = S ? 194 : 282, Y = (v) => ny - (v + 1) * u;
      been.add(`${w.toFixed(1)}`);
      // Left: the needle's scale. The miss is a length, and the error is the square on it.
      g.text(4, 18, 'How far off is the needle?', { size: 15, bold: true });
      g.line(nx, Y(-1), nx, Y(3), { color: C.ink2, w: 2 });
      for (const t of [-1, 0, 2, 3]) g.line(nx - 5, Y(t), nx + 5, Y(t), { color: C.ink2, w: 2 }), Math.abs(t - w) > 0.3 && g.text(nx - 12, Y(t) + 5, n(t), { at: 'end', size: 13, color: C.muted });
      if (Math.abs(miss) > 0.04) {
        const a = Math.abs(miss) * u, top = Math.min(Y(1), Y(w));
        g.rect(nx, top, a, a, { fill: C.amberSoft, color: C.amber, w: 2, r: 0 });
        if (a > 34) g.text(nx + a / 2, top + a / 2 + 5, `E = ${n(E)}`, { at: 'middle', size: a > 60 ? 16 : 13, bold: true, color: '#7a4506' });
        g.line(nx, Y(1), nx, Y(w), { color: C.amber, w: 6 });
      }
      g.line(nx - 10, Y(1), nx + 10, Y(1), { color: C.teal, w: 4 });
      g.text(nx - 14, Y(1) + (Math.abs(w - 1) < 0.3 ? (w > 1 ? 16 : -6) : 5), 'want 1', { at: 'end', size: 14, bold: true, color: C.teal });
      g.circle(nx, Y(w), 8);
      g.text(nx - 14, Y(w) + (Math.abs(w - 1) < 0.3 ? (w > 1 ? -4 : 14) : 5), `ŷ = ${n(w)}`, { at: 'end', size: 14, bold: true });
      const x0 = S ? 38 : 330, a = axes(g, { x: x0, y: S ? 278 : 44, w: W - x0 - 16, h: S ? 230 : 256, xs: [-1, 3], ys: [0, 4.2], xt: [-1, 0, 1, 2, 3], yt: [1, 2, 3, 4], fmt: n, xl: 'the knob w₁', yl: 'the error E', yAt: -1 });
      a.curve((v) => (1 - v) ** 2, { color: C.faint, w: 2.5 });
      been.forEach((q) => g.circle(a.X(+q), a.Y((1 - q) ** 2), 3.5, { fill: C.amber }));
      const m = -2 * miss, dx = 0.42 / Math.hypot(1, m * 0.55), px = a.X(w), py = a.Y(E);
      g.line(a.X(w - dx), a.Y(E - m * dx), a.X(w + dx), a.Y(E + m * dx), { color: C.teal, w: 4 });
      g.circle(px, py, 8, { fill: C.teal });
      if (E > 0.02) g.line(px, py + 10, px, a.Y(0), { color: C.muted, w: 1.5, dash: '3 5' });
      say(`Needle at ${n(w)}, miss ${n(miss)}, error ${n(miss)} × ${miss < 0 ? `(${n(miss)})` : n(miss)} = <b>${n(E)}</b>. ${Math.abs(miss) < 0.04 ? 'The bottom: flat ground.' : `Downhill is to the ${miss > 0 ? 'right' : 'left'}.`}`);
    };
    slider(knobs, { label: 'The knob w₁', min: -1, max: 3, step: 0.1, value: w, fmt: (v) => n(v, 1) }, (v) => ((w = Math.round(v * 10) / 10), draw()));
    draw();
  },

  'error-ground': (el) => {
    const S = small(el), W = S ? 360 : 680, g = svg(el, W, S ? 510 : 262, 'The same knob, two questions. Right or wrong gives flat ground with a cliff. How far gives a valley.');
    const knobs = row(el), say = note(el);
    let w = -0.5;
    const draw = () => {
      g.clear();
      const panel = (x, y, title, f, flat) => {
        g.text(x, y + 16, title, { size: 16, bold: true });
        const pw = S ? 322 : 296, a = axes(g, { x: x + 20, y: y + 40, w: pw - 20, h: 160, xs: [-1, 3], ys: [0, 4.2], xt: [-1, 0, 1, 2, 3], yt: flat ? [1] : [1, 2, 3, 4], fmt: n, xl: 'the knob w₁' });
        const ground = (d) => g.path(`${d}V${a.Y(0)}H${a.X(-1)}Z`, { fill: C.wash });
        if (flat) ground(`M${a.X(-1)} ${a.Y(1)}H${a.X(0)}V${a.Y(0)}H${a.X(3)}`), g.path(`M${a.X(-1)} ${a.Y(1)}H${a.X(0)}V${a.Y(0)}H${a.X(3)}`, { w: 3 }), g.text(a.X(-0.5), a.Y(1) + 26, 'wrong', { at: 'middle', size: 14, color: C.ink2 }), g.text(a.X(1.8), a.Y(0) - 10, 'right', { at: 'middle', size: 14, color: C.ink2 });
        else { let d = ''; for (let i = 0; i <= 80; i++) d += `${i ? 'L' : 'M'}${a.X(-1 + i / 20).toFixed(1)} ${a.Y((2 - i / 20) ** 2).toFixed(1)}`; ground(d); g.path(d, { w: 3 }); }
        // The ball lies on the ground, and the arrow flies beside it, along the ground, downhill.
        const lean = flat ? 0 : 2 * (w - 1), sx = a.X(1) - a.X(0), sy = a.Y(0) - a.Y(1), l = Math.hypot(sx, lean * sy), nx = (-lean * sy) / l, ny = -sx / l, px = a.X(w) + nx * 11, py = a.Y(f(w)) + ny * 11;
        g.circle(px, py, 10, { fill: C.red });
        if (flat) g.text(px, py - 18, '?', { at: 'middle', size: 24, bold: true, color: C.red });
        else if (Math.abs(lean) > 0.05) { const k = -Math.sign(lean), len = 24 + 6 * Math.min(4, Math.abs(lean)), X0 = px + nx * 18, Y0 = py + ny * 18; g.arrow(X0, Y0, X0 + (k * sx * len) / l, Y0 + (Math.abs(lean) * sy * len) / l, { color: C.teal, w: 4, head: 12 }); }
      };
      panel(S ? 14 : 4, 0, 'Right or wrong?', (v) => (v > 0 ? 0 : 1), true);
      panel(S ? 14 : 366, S ? 260 : 0, 'How far?', (v) => (1 - v) ** 2, false);
      const slope = 2 * (w - 1);
      say(`Right or wrong: <b>${w > 0 ? 'right' : 'wrong'}</b>, and flat ground. A small turn changes nothing. How far: ${Math.abs(slope) < 0.05 ? 'you\'re at the bottom.' : `the slope is ${n(slope, 1)}, so downhill is to the <b>${slope < 0 ? 'right' : 'left'}</b>.`}`);
    };
    slider(knobs, { label: 'The knob w₁', min: -1, max: 3, step: 0.1, value: w, fmt: (v) => n(v, 1) }, (v) => ((w = Math.round(v * 10) / 10), draw()));
    draw();
  },

  'error-bowl': (el) => {
    const S = small(el), wrap = html('div'), side = html('div'), W = S ? el.clientWidth - 20 : 356, H = S ? 300 : 360, view = html('canvas'), ink = view.getContext('2d'), dpr = Math.min(2, devicePixelRatio);
    wrap.style.cssText = `display:flex;gap:12px;align-items:${S ? 'stretch' : 'center'};flex-direction:${S ? 'column' : 'row'}`;
    view.width = W * dpr;
    view.height = H * dpr;
    view.style.cssText = `width:${W}px;height:${H}px;cursor:grab;touch-action:pan-y;flex:none`;
    view.setAttribute('role', 'img');
    view.setAttribute('aria-label', 'A round bowl. Its height is the average error for each setting of the two knobs.');
    side.style.cssText = 'flex:1;min-width:0';
    wrap.append(view, side);
    el.append(wrap);
    const knobs = row(el), say = note(el), jobs = [1, -1, -1, -1], b = -0.5, k = [-0.5, 1], TALL = 0.3, REACH = 2.15;
    const needle = ([p, q], a, c) => a * p + c * q + b, E = (a, c) => CORNERS.reduce((s, p, i) => s + (jobs[i] - needle(p, a, c)) ** 2, 0) / 4;
    // The place (w1, w2) sits at x = w1, z = -w2, and height is the error, squeezed a little.
    const at = (a, c, up = 0) => [a - 0.5, E(a, c) * TALL + up, 0.5 - c], RINGS = 27, SPOKES = 72, top = E(0.5 + REACH, 0.5), tiles = [];
    // The bowl is a net of small tiles. Every third ring gets a white edge, all at one height, like the lines on a hiking map.
    const spotOf = (r, s) => { const q = REACH * Math.sqrt(r / RINGS), t = (s / SPOKES) * 2 * Math.PI; return at(0.5 + q * Math.cos(t), 0.5 + q * Math.sin(t)); };
    for (let r = 0; r < RINGS; r++) for (let s = 0; s < SPOKES; s++) { const p = [spotOf(r, s), spotOf(r, s + 1), spotOf(r + 1, s + 1), spotOf(r + 1, s)]; tiles.push({ p, color: shade(1 - 0.85 * Math.sqrt(p[2][1] / TALL / top)), edge: (r + 1) % 3 === 0 }); }
    let turn = 0.5, tilt = 0.76;
    const render = () => {
      // The camera walks on a ball around the bowl and looks at its middle.
      const d = 14, look = [0, 0.3, 0], back = [Math.sin(turn) * Math.cos(tilt), Math.sin(tilt), Math.cos(turn) * Math.cos(tilt)], right = [Math.cos(turn), 0, -Math.sin(turn)], up = [-Math.sin(turn) * Math.sin(tilt), Math.cos(tilt), -Math.cos(turn) * Math.sin(tilt)], f = H / 2 / Math.tan(Math.PI / 12);
      const P = (v) => { const q = v.map((c, i) => c - look[i]), z = d - dot(q, back); return [W / 2 + (f * dot(q, right)) / z, H / 2 - (f * dot(q, up)) / z, z]; };
      const path = (pts, color, w, fill) => { ink.beginPath(); pts.forEach((v, i) => { const [x, y] = P(v); i ? ink.lineTo(x, y) : ink.moveTo(x, y); }); if (fill) ink.closePath(), (ink.fillStyle = fill), ink.fill(); if (color) (ink.strokeStyle = color), (ink.lineWidth = w), ink.stroke(); };
      ink.setTransform(dpr, 0, 0, dpr, 0, 0);
      ink.clearRect(0, 0, W, H);
      ink.lineJoin = 'round';
      const rim = REACH + 0.1;
      for (let q = -2; q <= 2; q++) path([[q, 0, -rim], [q, 0, rim]], C.line, 1), path([[-rim, 0, q], [rim, 0, q]], C.line, 1);
      path([[-rim, 0, -rim], [-rim, 0, rim], [rim, 0, rim], [rim, 0, -rim], [-rim, 0, -rim], [-rim, top * TALL + 0.3, -rim]], C.muted, 1.2);
      for (const h of [4]) path([[-rim - 0.07, h * TALL, -rim], [-rim + 0.07, h * TALL, -rim]], C.muted, 1.5);
      ink.textAlign = 'center';
      ink.textBaseline = 'middle';
      for (const [t, p, big] of [['w₁', [0, 0, rim + 0.35], 1], ['w₂', [rim + 0.35, 0, 0], 1], ['error', [-rim, top * TALL + 0.55, -rim], 1], ...[4].map((h) => [String(h), [-rim - 0.22, h * TALL, -rim]]), ['−1', [-1.5, 0, rim + 0.25]], ['2', [1.5, 0, rim + 0.25]], ['−1', [rim + 0.25, 0, 1.5]], ['2', [rim + 0.25, 0, -1.5]]]) { const [X, Y] = P(p); ink.font = `${big ? '600 15' : '400 13'}px ${face}`; ink.fillStyle = big ? C.ink : C.muted; ink.fillText(t, X, Y); }
      tiles.map((t) => [t, P(t.p[0])[2] + P(t.p[2])[2]]).sort((a, c) => c[1] - a[1]).forEach(([t]) => {
        const [, u, v, w] = t.p.map(P), outside = (v[0] - u[0]) * (w[1] - u[1]) - (v[1] - u[1]) * (w[0] - u[0]) < 0, color = outside ? '#c3dedb' : t.color;
        path(t.p, color, 0.8, color);
        if (t.edge && !outside) path([t.p[3], t.p[2]], 'rgba(255,255,255,.75)', 1.2);
      });
      const [x, y, z] = P(at(...k, 0.09));
      ink.beginPath();
      ink.arc(x, y, (0.14 * f) / z, 0, 7);
      ink.fillStyle = C.red;
      ink.fill();
      ink.strokeStyle = '#fff';
      ink.lineWidth = 2;
      ink.stroke();
      const label = `height ${fixed(E(...k))}`;
      ink.font = `600 15px ${face}`;
      const lw = ink.measureText(label).width + 14, lx = clamp(x, lw / 2 + 2, W - lw / 2 - 2), ly = y - 26;
      ink.fillStyle = 'rgba(255,255,255,.92)';
      ink.fillRect(lx - lw / 2, ly - 11, lw, 22);
      ink.fillStyle = C.ink;
      ink.fillText(label, lx, ly);
    };
    const face = getComputedStyle(el).fontFamily;
    const draw = () => {
      render();
      const list = CORNERS.map((p, i) => [p, jobs[i], needle(p, ...k)]), right = list.filter(([, y, z]) => y * z > 0).length;
      side.innerHTML = `<table style="font-size:14px;margin:0;overflow:visible"><tr>${['switches', 'wanted', 'needle', 'miss'].map((t) => `<th style="padding:6px 8px 6px 0;font-weight:500;color:${C.muted}">${t}</th>`).join('')}</tr>${list.map(([p, y, z]) => `<tr>${[p.map((v) => (v > 0 ? 'up' : 'down')).join(', '), n(y), n(z), n(y - z)].map((t, i) => `<td style="padding:7px 8px 7px 0;white-space:nowrap;${i === 3 ? 'font-weight:600' : ''}">${t}</td>`).join('')}</tr>`).join('')}</table><p style="font-size:14px;margin:12px 0 0;color:${C.ink2}">Right answers: ${right} of 4</p>`;
      const e = E(...k);
      say(`Average error <b>${fixed(e)}</b>. ${e < 0.2501 ? 'This is the bottom. It never gets below 0.25.' : 'At the bottom it\'s 0.25.'}`);
    };
    let from = null;
    view.addEventListener('pointerdown', (ev) => ((from = [ev.clientX, ev.clientY]), view.setPointerCapture(ev.pointerId)));
    view.addEventListener('pointermove', (ev) => { if (!from) return; turn -= (ev.clientX - from[0]) * 0.01; tilt = clamp(tilt + (ev.clientY - from[1]) * 0.008, 0.35, 1.02); from = [ev.clientX, ev.clientY]; render(); });
    for (const t of ['pointerup', 'pointercancel']) view.addEventListener(t, () => (from = null));
    const s = ['First knob w₁', 'Second knob w₂'].map((label, i) => slider(knobs, { label, min: -1, max: 2, step: 0.1, value: k[i], fmt: (v) => n(v, 1) }, (v) => ((k[i] = v), draw())));
    button(knobs, 'Go to the bottom', () => s.forEach((q) => q.set(0.5)));
    draw();
  },

  'fog-walk': (el) => {
    const S = small(el), W = S ? 360 : 680, g = svg(el, W, S ? 444 : 372, 'The bowl from above, covered in fog except around your feet.');
    const under = row(el), say = note(el), s = S ? 330 : 340, x0 = S ? 24 : 26, X = (v) => x0 + ((v + 1.5) / 4) * s, Y = (v) => 8 + s - ((v + 1.5) / 4) * s, N = 50, SEE = 0.5;
    const E = (p) => CORNERS.reduce((t, [a, b], i) => t + ((i ? -1 : 1) - (p[0] * a + p[1] * b - 0.5)) ** 2, 0) / 4;
    const feel = (p) => [0, 1].map((i) => { const up = [...p], down = [...p]; up[i] += 0.1; down[i] -= 0.1; return (E(up) - E(down)) / 0.2; });
    let path, clear = false;
    const draw = () => {
      g.clear();
      const p = path.at(-1), slope = feel(p), c = s / N;
      g.rect(x0, 8, s, s, { fill: '#c9ccd1', r: 0 });
      const id = `lamp${Math.random().toString(36).slice(2)}`, lamp = g.add('clipPath', { id });
      lamp.innerHTML = clear ? `<rect x="${x0}" y="8" width="${s}" height="${s}"/>` : `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="${(SEE * s) / 4}"/>`;
      const ground = g.group({ 'clip-path': `url(#${id})` });
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
        const a = -1.5 + ((i + 0.5) * 4) / N, b = -1.5 + ((j + 0.5) * 4) / N, d = Math.hypot(a - p[0], b - p[1]);
        if (clear || d < SEE + 0.1) ground.rect(X(a) - c / 2, Y(b) - c / 2, c + 0.4, c + 0.4, { fill: shade(1 - 0.92 * Math.sqrt(Math.min(1, E([a, b]) / 8))), r: 0 });
      }
      if (!clear) g.text(X(1.5), Y(p[1] < 0.6 ? -1 : -0.9), 'fog', { at: 'middle', size: 22, bold: true, color: '#fff' });
      for (const t of [-1, 0, 1, 2]) g.text(X(t), s + 26, n(t), { at: 'middle', size: 12, color: C.muted }), g.text(x0 - 6, Y(t) + 4, n(t), { at: 'end', size: 12, color: C.muted });
      if (path.length > 1) g.path(`M${path.map((q) => `${X(q[0]).toFixed(1)} ${Y(q[1]).toFixed(1)}`).join('L')}`, { color: '#fff', w: 2.5 });
      path.slice(0, -1).forEach((q) => g.circle(X(q[0]), Y(q[1]), 4, { fill: '#fff', color: C.ink2, w: 1.2 }));
      // The four feet are drawn further out than 0.1, or nobody would see them.
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) g.line(X(p[0]), Y(p[1]), X(p[0]) + a * 24, Y(p[1]) - b * 24, { color: C.ink, w: 2 }), g.circle(X(p[0]) + a * 24, Y(p[1]) - b * 24, 4);
      if (clear) g.circle(X(0.5), Y(0.5), 13, { fill: 'none', color: '#fff', w: 2.5 });
      g.circle(X(p[0]), Y(p[1]), 9, { fill: C.red, color: '#fff', w: 2 });
      const word = (x, y, i) => {
        g.text(x, y, i ? 'w₂, up and down' : 'w₁, left and right', { size: 14, color: C.muted });
        const k = -0.1 * slope[i];
        g.text(x, y + 26, `slope ${n(slope[i], 1)}`, { size: 20, bold: true });
        g.text(x, y + 48, Math.abs(k) < 0.005 ? 'flat: stay' : `so turn it ${k > 0 ? 'up' : 'down'} by ${n(Math.abs(k))}`, { size: 14, color: C.teal, bold: true });
      };
      if (S) word(24, 384, 0), word(196, 384, 1);
      else g.text(410, 34, `step ${path.length - 1}`, { size: 15, color: C.ink2 }), g.text(410, 66, `error here: ${fixed(E(p))}`, { size: 20, bold: true }), word(410, 124, 0), word(410, 218, 1);
      const near = Math.hypot(p[0] - 0.5, p[1] - 0.5) < 0.1;
      say(`${S ? `Step ${path.length - 1}, error ${fixed(E(p))}. ` : ''}${clear ? 'The white ring is the bottom of the bowl. You walked there without seeing it.' : near ? 'The ground is nearly flat here. Is this the bottom? Lift the fog.' : 'You feel the ground on both sides of each knob, and that\'s all you know.'}`);
      if (clear && !near) say('The white ring is the bottom. Put the fog back, or keep stepping.');
    };
    const walk = (k) => { for (let i = 0; i < k; i++) { const p = path.at(-1), d = feel(p); path.push(p.map((v, j) => v - 0.1 * d[j])); } draw(); };
    button(under, 'Step', () => walk(1));
    button(under, 'Five steps', () => walk(5));
    const lift = button(under, 'Lift the fog', () => ((clear = !clear), (lift.textContent = clear ? 'Fog back' : 'Lift the fog'), draw()));
    button(under, 'Start over', () => ((path = [[-1, 1.5]]), (clear = false), (lift.textContent = 'Lift the fog'), draw()));
    path = [[-1, 1.5]];
    draw();
  },

  'lms-hair': (el) => {
    const S = small(el), W = S ? 360 : 680, g = svg(el, W, S ? 500 : 330, 'A square. Making its side a little shorter shaves off two strips that share a corner.');
    const knobs = row(el), say = note(el), e = 1.5;
    let h = 0.1;
    const draw = () => {
      g.clear();
      const u = S ? 168 : 176, s = e * u, x = S ? 54 : 46, y = 34, k = h * u;
      g.rect(x, y, s, s, { fill: C.tealSoft, opacity: 0.6, r: 0 });
      g.rect(x, y, s, k, { fill: C.amberSoft, r: 0 });
      g.rect(x + s - k, y, k, s, { fill: C.amberSoft, r: 0 });
      g.rect(x + s - k, y, k, k, { fill: C.amber, r: 0 });
      g.rect(x, y, s, s, { fill: 'none', color: C.ink, w: 2, r: 0 });
      g.rect(x, y + k, s - k, s - k, { fill: 'none', color: C.teal, w: 2.5, r: 0 });
      g.text(x + s / 2, y - 12, 'the old miss, 1.5', { at: 'middle', size: 14, bold: true });
      g.text(x + (s - k) / 2, y + s + 20, `the new miss, ${n(e - h)}`, { at: 'middle', size: 14, bold: true, color: C.teal });
      g.text(x + (s - k) / 2, y + k + (s - k) / 2, 'what\'s left:', { at: 'middle', size: 15 });
      g.text(x + (s - k) / 2, y + k + (s - k) / 2 + 24, 'the new error', { at: 'middle', size: 15, bold: true });
      const tx = S ? 12 : 366, ty = S ? 346 : 62, num = S ? 348 : 668, line = (i, color, t, v, bold) => { const Y = ty + i * (S ? 33 : 44); if (color) g.rect(tx, Y - 13, 16, 16, { fill: color, r: 3 }); g.text(tx + 26, Y, t, { size: S ? 14 : 15, bold }); g.text(num, Y, v, { size: S ? 15 : 17, bold: true, at: 'end' }); };
      line(0, C.amberSoft, `two strips, 2 × 1.5 × ${n(h, 3)}`, n(-2 * e * h, 4));
      line(1, C.amber, `give one corner back, ${n(h * h, 4)}`, plus(h * h, 4));
      g.line(tx, ty + (S ? 47 : 62), num, ty + (S ? 47 : 62), { color: C.line, w: 1.5 });
      line(2, null, 'the change of the error', n(-2 * e * h + h * h, 4), true);
      line(3, null, `divided by the turn, ${n(h, 3)}`, n(-2 * e + h, 3), true);
      if (!S) g.text(tx + 26, ty + 178, 'That\'s the slope. It closes in on −3.', { size: 15, color: C.teal, bold: true });
      say(`Turn by ${n(h, 3)}: the slope comes out as <b>${n(-2 * e + h, 3)}</b>. ${h > 0.05 ? 'Make the turn smaller.' : 'The corner is nearly gone. Two strips are left: −2 times the miss.'}`);
    };
    slider(knobs, { label: 'How far we turn, h', min: 0.01, max: 0.5, step: 0.01, value: h, fmt: (v) => v.toFixed(2) }, (v) => ((h = v), draw()));
    draw();
  },

  'lms-step': (el) => {
    const S = small(el), W = S ? 360 : 680, PH = 396, g = svg(el, W, S ? 2 * PH + 14 : PH, 'Two teachers with the same example. Each turns the same three knobs in its own way.');
    const under = row(el), more = row(el), say = note(el), jobs = { 'Both up': [1, -1, -1, -1], 'Any up': [1, 1, 1, -1], 'Exactly one up (XOR)': [-1, 1, 1, -1] }, keys = Object.keys(jobs);
    let job = 0, alpha = 0.1, steps = 0, P, Q;
    const needle = (w, p) => w[0] * p[0] + w[1] * p[1] + w[2], mse = (w) => CORNERS.reduce((s, p, i) => s + (jobs[keys[job]][i] - needle(w, p)) ** 2, 0) / 4;
    const reset = () => { steps = 0; P = { w: [0, 0, 0], hist: [], count: 0 }; Q = { w: [0, 0, 0], hist: [mse([0, 0, 0])] }; };
    const step = () => {
      const i = steps % 4, p = CORNERS[i], y = jobs[keys[job]][i];
      for (const [m, rule] of [[P, 0], [Q, 1]]) {
        const z = needle(m.w, p), k = rule ? alpha * (y - z) : z * y <= 0 ? y : 0;
        m.turn = [k * p[0], k * p[1], k];
        m.last = { p, y, z, k };
        m.w = m.w.map((v, j) => v + m.turn[j]);
        if (!rule && k) P.count++;
      }
      steps++;
      if (steps % 4 === 0) P.hist.push(P.count), (P.count = 0), Q.hist.push(mse(Q.w));
    };
    const big = (v) => (Math.abs(v) >= 1000 ? (v < 0 ? '−' : '') + 'huge' : n(v, Math.abs(v) >= 10 ? 1 : 2));
    const panel = (m, x, y, title, lms) => {
      const w = 316, s = 156, t = m.last, yes = jobs[keys[job]], color = lms ? C.teal : C.ink2;
      g.text(x, y + 16, title, { size: 17, bold: true, color: lms ? C.teal : C.ink });
      g.text(x + w, y + 16, lms ? 'turns by the miss' : 'turns by the answer, if wrong', { size: 13, at: 'end', color: C.ink2 });
      const map = plane(g, x, y + 32, s, 2);
      map.area([m.w]);
      map.cut(m.w);
      CORNERS.forEach((p, i) => { if (t?.p === p) g.circle(map.X(p[0]), map.Y(p[1]), 17, { fill: C.amberSoft }); spot(g, map.X(p[0]), map.Y(p[1]), yes[i] > 0, { r: 11 }); });
      ['w₁', 'w₂', 'b'].forEach((name, i) => {
        const Y = y + 68 + i * 44;
        g.text(x + s + 20, Y, name, { size: 16, color: C.muted });
        g.text(x + s + 104, Y, big(m.w[i]), { size: 19, bold: true, at: 'end' });
        if (t && Math.abs(t.k) > 0.0005) g.text(x + s + 114, Y, (m.turn[i] > 0 ? '+' : '') + big(m.turn[i]), { size: 15, color: C.amber, bold: true });
      });
      if (t && !t.k) g.text(x + s + 20, y + 186, 'no turn', { size: 15, color: C.muted });
      const ry = y + 226, X = ruler(g, x, ry, w, 3, { h: 20, ticks: [-3, -1, 0, 1, 3] });
      if (t) {
        g.line(X(t.y), ry - 15, X(t.y), ry + 15, { color: C.teal, w: 4 });
        if (lms && Math.abs(X(t.y) - X(t.z)) > 4) g.line(X(t.z), ry - 16, X(t.y), ry - 16, { color: C.amber, w: 4 });
        g.circle(X(t.z), ry, 7);
      }
      const h = lms ? m.hist : m.hist, top = lms ? Math.max(1.2, Math.min(4, Math.max(...h) * 1.1)) : 4.4, from = lms ? 0 : 1, end = Math.max(8, h.length + from - 1);
      g.text(x, y + 284, lms ? 'average squared error' : 'mistakes in each round', { size: 14, color: C.ink2 });
      const a = axes(g, { x: x + 22, y: y + 296, w: w - 26, h: 66, xs: [0, end], ys: [0, top], xt: end > 16 ? [0, 10, 20, 30, 40, 50, 60].filter((v) => v <= end) : [0, 2, 4, 6, 8, 10, 12, 14, 16].filter((v) => v <= end), yt: lms ? [1, ...(top > 2.2 ? [2, 3] : [])] : [2, 4] });
      const pts = h.map((v, i) => [a.X(i + from), a.Y(Math.min(v, top))]);
      if (pts.length > 1) g.path(`M${pts.map((q) => q.map((v) => v.toFixed(1)).join(' ')).join('L')}`, { color, w: 2.5 });
      pts.forEach((q) => g.circle(...q, 3.5, { fill: color }));
    };
    const draw = () => {
      g.clear();
      panel(P, S ? 22 : 10, 0, 'Perceptron rule', false);
      panel(Q, S ? 22 : 354, S ? PH + 14 : 0, 'LMS', true);
      if (!steps) return say(alpha > 0.667 ? '<b>Too big.</b> Every step will overshoot by more than it fixes. Press One round a few times.' : 'All knobs are at 0. Press Step to show the first corner to both.');
      const { y, z, k } = P.last, q = Q.last, miss = q.y - q.z, a = Math.abs(miss);
      say(`Should be ${y > 0 ? 'yes' : 'no'}. Perceptron: ${k ? `${z ? 'wrong side' : 'on zero'}, so a full turn` : 'right side, no turn'}. LMS: it missed by ${big(miss)}, so a ${a > 1 ? 'big' : a > 0.4 ? 'medium' : 'small'} turn.${steps === 1 ? ' Press Step.' : ''}${alpha > 0.667 ? ' <b>But the learning rate is too big. Every step overshoots by more than it fixes.</b>' : ''}`);
    };
    button(under, 'Step', () => (step(), draw()));
    button(under, 'One round', () => { do step(); while (steps % 4); draw(); });
    button(under, 'Start over', () => (reset(), draw()));
    pick(more, keys, (k) => ((job = k), reset(), draw()));
    slider(more, { label: 'LMS learning rate α', min: 0.02, max: 0.8, step: 0.01, value: 0.1, fmt: (v) => v.toFixed(2) }, (v) => ((alpha = v), draw()));
    reset();
    step();
    draw();
  },

  'overlap-race': (el) => {
    const S = small(el), W = S ? 360 : 680, H = S ? 560 : 356, g = svg(el, W, H, 'Two untidy piles of dots, and the lines of two rules.');
    const one = row(el), say = note(el);
    // The same small dice as in the program on the page, so that the dots and the counts are the same.
    let seed = 5;
    const toss = () => (seed = (seed * 16807) % 2147483647) / 2147483647, blob = () => 2.4 * (toss() + toss() + toss() - 1.5), data = Array.from({ length: 200 }, (_, i) => { const y = i % 2 ? -1 : 1; return [y + blob(), 0.5 * y + blob(), y]; });
    let P, Q;
    const wrong = (w) => data.filter(([a, b, y]) => (w[0] * a + w[1] * b + w[2]) * y <= 0).length;
    const round = () => {
      for (const [a, b, y] of data) {
        const p = P.w[0] * a + P.w[1] * b + P.w[2], q = Q.w[0] * a + Q.w[1] * b + Q.w[2];
        if (p * y <= 0) P.w = [P.w[0] + y * a, P.w[1] + y * b, P.w[2] + y];
        const e = 0.01 * (y - q);
        Q.w = [Q.w[0] + e * a, Q.w[1] + e * b, Q.w[2] + e];
      }
      P.hist.push(wrong(P.w));
      Q.hist.push(wrong(Q.w));
    };
    const reset = () => ((P = { w: [0, 0, 0], hist: [] }), (Q = { w: [0, 0, 0], hist: [] }), round());
    const piles = () => {
      const s = S ? 300 : 332, x0 = S ? 30 : 4, m = plane(g, x0, 4, s, 4.2);
      for (const [a, b, y] of data) if (Math.abs(a) < 4.1 && Math.abs(b) < 4.1) y > 0 ? g.circle(m.X(a), m.Y(b), 4.5, { fill: C.teal, opacity: 0.65 }) : g.circle(m.X(a), m.Y(b), 4, { fill: '#fff', color: C.muted, w: 1.8, opacity: 0.85 });
      m.cut(P.w, { color: C.red, w: 3.5, dash: '9 8', halo: true });
      m.cut(Q.w, { color: C.teal, w: 4.5, halo: true });
      const gx = S ? 34 : 392, gy = S ? 386 : 92, gw = S ? 306 : 270, gh = S ? 120 : 200, N = P.hist.length, end = Math.max(10, N), top = Math.max(60, ...P.hist, ...Q.hist) + 5, step = top > 80 ? 40 : 20;
      const key = (y, color, dash, t, v) => (g.line(gx - 28, y - 5, gx + 6, y - 5, { color, dash, w: 4 }), g.text(gx + 14, y, t, { size: 15 }), g.text(gx + gw, y, `${v} wrong`, { size: 16, bold: true, at: 'end', color }));
      key(S ? 330 : 22, C.red, '8 7', 'Perceptron rule', P.hist.at(-1));
      key(S ? 354 : 48, C.teal, null, 'LMS', Q.hist.at(-1));
      const a = axes(g, { x: gx, y: gy, w: gw, h: gh, xs: [0, end], ys: [0, top], xt: end > 25 ? [10, 20, 30, 40, 50, 60, 70, 80, 90, 100].filter((v) => v <= end && (end < 60 || v % 20 === 0)) : [5, 10, 15, 20, 25].filter((v) => v <= end), yt: Array.from({ length: Math.floor(top / step) }, (_, i) => (i + 1) * step), xl: 'rounds' });
      for (const [m, color, dash] of [[P, C.red, '6 5'], [Q, C.teal, null]]) {
        const pts = m.hist.map((v, i) => [a.X(i + 1), a.Y(v)]);
        if (N > 1) g.path(`M${pts.map((q) => q.map((v) => v.toFixed(1)).join(' ')).join('L')}`, { color, w: 2.5, dash });
        if (N < 40) pts.forEach((q) => g.circle(...q, 3.5, { fill: color }));
      }
      const lo = Math.min(...P.hist), hi = Math.max(...P.hist);
      say(N < 2 ? 'Teal dots should be a yes, white ones a no. No line can split them. Press Ten rounds.' : `After ${N} rounds the perceptron rule has been anywhere between ${lo} and ${hi} wrong. <b>LMS has settled at ${Q.hist.at(-1)}.</b>`);
    };
    const draw = () => (g.clear(), piles());
    button(one, 'One round', () => (round(), draw()));
    button(one, 'Ten rounds', () => { for (let i = 0; i < 10; i++) round(); draw(); });
    button(one, 'Start over', () => (reset(), draw()));
    reset();
    draw();
  },

  'overlap-hours': (el) => {
    const S = small(el), W = S ? 360 : 680, g = svg(el, W, S ? 530 : 340, 'Hours of study against passed or failed, and the best straight line through four students.');
    const under = row(el), say = note(el);
    let h = 20;
    const draw = () => {
      g.clear();
      const pts = [[3, -1], [4, 1], [5, 1], [h, 1]], mx = pts.reduce((s, p) => s + p[0], 0) / 4, my = 0.5, k = pts.reduce((s, [x, y]) => s + (x - mx) * (y - my), 0) / pts.reduce((s, [x]) => s + (x - mx) ** 2, 0), c = my - k * mx, f = (x) => k * x + c;
      const x0 = S ? 26 : 44, a = axes(g, { x: x0, y: S ? 80 : 66, w: W - x0 - 16, h: S ? 390 : 226, xs: [0, 22], ys: [-1.9, 2.2], xt: S ? [5, 10, 15, 20] : [2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22], yt: [-1, 0, 1], fmt: n, xl: 'hours of study' });
      const bottom = a.Y(-1.9), top = a.Y(2.2), zero = -c / k;
      g.rect(a.X(0), top, a.X(22) - a.X(0), a.Y(0) - top, { fill: C.tealSoft, opacity: 0.25, r: 0 });
      g.text(a.X(21.7), top + 20, 'yes, passes', { size: 14, bold: true, at: 'end', color: C.teal });
      g.text(a.X(21.7), bottom - 12, 'no, fails', { size: 14, bold: true, at: 'end', color: C.muted });
      g.line(a.X(3.5), top, a.X(3.5), bottom, { color: C.red, w: 3, dash: '8 7' });
      a.curve(f, { color: C.teal, w: 4 });
      if (zero > 0) g.circle(a.X(zero), a.Y(0), 6, { fill: '#fff', color: C.teal, w: 3 });
      const bad = f(3) > 0;
      g.line(a.X(3), a.Y(-1), a.X(3), a.Y(f(3)), { color: C.amber, w: 3 });
      if (bad) g.circle(a.X(3), a.Y(f(3)), 7, { fill: C.red });
      pts.forEach(([x, y]) => spot(g, a.X(x), a.Y(y), y > 0, { r: S ? 7 : 10, wrong: bad && x === 3 }));
      g.line(4, 13, 34, 13, { color: C.red, w: 4, dash: '8 7' });
      g.text(42, 18, 'a perfect cut, at 3.5 hours', { size: 15 });
      g.line(4, 37, 34, 37, { color: C.teal, w: 4 });
      g.text(42, 42, `LMS says yes from ${zero > 0 ? `${n(zero, 1)} hours` : '0 hours on'}`, { size: 15 });
      say(`At 3 hours the straight fit says <b>${plus(f(3))}</b>, ${bad ? 'a yes. But that student failed. The line lies flat to please the one on the far right.' : 'a no, and that\'s right.'}`);
    };
    slider(under, { label: 'The last student studied', min: 6, max: 20, step: 1, value: 20, fmt: (v) => `${v} h` }, (v) => ((h = v), draw()));
    draw();
  },

  'snap-glide': (el) => {
    const S = small(el), W = S ? 360 : 680, H = S ? 470 : 470, g = svg(el, W, H, 'Above, the output for each needle, as a step and as a smooth curve. Below, their slopes.');
    const knobs = row(el), say = note(el);
    let s = 1, z = 1;
    const draw = () => {
      g.clear();
      const f = (v) => sigmoid(v / s), d = (v) => (f(v) * (1 - f(v))) / s, x0 = S ? 34 : 52, w = W - x0 - 16, xt = [-6, -4, -2, 0, 2, 4, 6];
      const move = f(z + 0.1) - f(z), flip = z <= 0 && z + 0.1 > 0;
      const a = axes(g, { x: x0, y: 40, w, h: 160, xs: [-6, 6], ys: [0, 1.05], xt, yt: [0, 0.5, 1], fmt: n, yl: 'what it sends on' });
      g.line(a.X(-6), a.Y(0), a.X(0), a.Y(0), { color: C.red, w: 3, dash: '7 6' });
      g.line(a.X(0), a.Y(0), a.X(0), a.Y(1), { color: C.red, w: 1.5, dash: '3 6' });
      g.line(a.X(0), a.Y(1), a.X(6), a.Y(1), { color: C.red, w: 3, dash: '7 6' });
      a.curve(f, { color: C.teal, w: 4 });
      const px = a.X(z), py = a.Y(f(z)), dy = (d(z) * 160) / 1.05, dx = w / 12, L = 46 / Math.hypot(dx, dy);
      g.line(px - dx * L, py + dy * L, px + dx * L, py - dy * L, { color: C.ink, w: 2.5 });
      const b = axes(g, { x: x0, y: 276, w, h: 130, xs: [-6, 6], ys: [0, 1.1], xt, yt: [0, 0.5, 1], fmt: n, xl: 'needle z', yl: 'how steep it is there' });
      g.line(px, py, px, b.Y(Math.min(1.1, d(z))), { color: C.faint, w: 1.5, dash: '3 5' });
      g.line(b.X(-6), b.Y(0), b.X(-0.25), b.Y(0), { color: C.red, w: 3, dash: '7 6' });
      g.line(b.X(0.25), b.Y(0), b.X(6), b.Y(0), { color: C.red, w: 3, dash: '7 6' });
      b.curve(d, { color: C.teal, w: 4 });
      g.circle(px, py, 8);
      g.circle(px, b.Y(Math.min(1.08, d(z))), 8);
      g.line(W - (S ? 154 : 270), 12, W - (S ? 130 : 240), 12, { color: C.red, w: 3.5, dash: '7 6' });
      g.text(W - (S ? 124 : 232), 17, 'snap', { size: 15, bold: true, color: C.red });
      g.line(W - (S ? 66 : 130), 12, W - (S ? 44 : 100), 12, { color: C.teal, w: 4 });
      g.text(W - (S ? 38 : 92), 17, 'glide', { size: 15, bold: true, color: C.teal });
      say(`Turn the needle by 0.1, from ${n(z, 1)} to ${n(z + 0.1, 1)}. Snap: the output moves by <b>${flip ? 1 : 0}</b>. Glide: it moves by <b>${n(move, 3)}</b>.${s < 0.06 ? ' Now the glide is nearly a snap, and nearly everywhere flat.' : ''}`);
    };
    slider(knobs, { label: 'The needle z', min: -6, max: 5.9, step: 0.1, value: 1, fmt: (v) => n(v, 1) }, (v) => ((z = Math.round(v * 10) / 10), draw()));
    slider(knobs, { label: 'How soft', min: 0.02, max: 2, step: 0.01, value: 1, fmt: (v) => v.toFixed(2) + (v < 0.06 ? ', a snap' : Math.abs(v - 1) < 0.006 ? ', the sigmoid' : '') }, (v) => ((s = v), draw()));
    draw();
  },

  'xor-learn': (el) => {
    const S = small(el), W = S ? 360 : 680, g = svg(el, W, S ? 548 : 384, 'A square map coloured by the answer of a small network, and its error as it learns.');
    const under = row(el), which = row(el), scrub = row(el), say = note(el), want = [0, 1, 1, 0], LAST = 500;
    const starts = { 'Start 1': [1, 0.5, 0, -0.5, -1, 0.5, 0.5, 1, 0], 'Start 2': [0.8, 0.3, 0.1, -0.4, -0.9, 0.2, 0.5, 0.6, -0.2], 'Start 3': [0.5, -0.3, 0.2, 0.1, 0.6, -0.4, 0.3, -0.2, 0.1], 'All zero': Array(9).fill(0) }, keys = Object.keys(starts);
    const net = (k, x, y) => sigmoid(k[6] * sigmoid(k[0] * x + k[1] * y + k[2]) + k[7] * sigmoid(k[3] * x + k[4] * y + k[5]) + k[8]);
    const error = (k) => CORNERS.reduce((s, p, i) => s + (want[i] - net(k, ...p)) ** 2, 0) / 4;
    // The same training as in the program on this page: nudge each knob, feel the slope, turn them all.
    const train = (k) => { const film = [[k, error(k)]]; for (let s = 0; s < LAST; s++) { const now = error(k), slopes = k.map((v, i) => { const q = [...k]; q[i] += 0.001; return (error(q) - now) / 0.001; }); k = k.map((v, i) => v - 4 * slopes[i]); film.push([k, error(k)]); } return film; };
    const films = [];
    // What a cut says at the four corners, in words. One letter for each corner, up-up first.
    const jobOf = { 1110: 'is any switch up?', 1000: 'are both up?', '0111': 'yes, unless both are up', '0001': 'are both down?', 1100: 'is the first one up?', '0011': 'is the first one down?', 1010: 'is the second one up?', '0101': 'is the second one down?', 1111: 'yes to everything', '0000': 'no to everything', '0100': 'is only the first one up?', '0010': 'is only the second one up?', 1011: 'yes, unless only the first is up', 1101: 'yes, unless only the second is up' };
    const words = (w) => (w.every((v) => Math.abs(v) < 0.01) ? 'no idea' : jobOf[CORNERS.map(([a, b]) => (w[0] * a + w[1] * b + w[2] > 0 ? 1 : 0)).join('')]);
    const canvas = document.createElement('canvas'), N = 48, ctx = canvas.getContext('2d');
    canvas.width = canvas.height = N;
    let at = 0, step = 0, id = 0;
    const draw = () => {
      g.clear();
      const film = (films[at] ??= train(starts[keys[at]])), [k, e] = film[step], s = S ? 300 : 340, x0 = S ? 30 : 6, y0 = 6, img = ctx.createImageData(N, N);
      for (let i = 0; i < N * N; i++) {
        const v = net(k, ((i % N) + 0.5) / N * 4 - 2, 2 - ((Math.floor(i / N) + 0.5) / N) * 4), c = shade(v * 0.62).match(/\d+/g);
        for (let j = 0; j < 3; j++) img.data[i * 4 + j] = c[j];
        img.data[i * 4 + 3] = 255;
      }
      ctx.putImageData(img, 0, 0);
      const m = plane(g, x0, y0, s, 2);
      g.add('image', { x: x0, y: y0, width: s, height: s, href: canvas.toDataURL(), preserveAspectRatio: 'none' });
      const twins = [0, 1, 2].every((i) => Math.abs(k[i] - k[i + 3]) < 1e-9);
      [[k.slice(0, 3), 'A', C.ink], [k.slice(3, 6), 'B', C.blue]].forEach(([w, name, color], i) => {
        const ends = m.cut(w, { color, w: 4, halo: true });
        if (!ends || (i && twins)) return;
        // The letter sits on the line, away from the corners and from the other letter.
        const f = i ? 0.9 : 0.1, [p, q] = ends[0][0] < ends[1][0] ? ends : [ends[1], ends[0]], X = clamp(m.X(p[0] + (q[0] - p[0]) * f), x0 + 14, x0 + s - 14), Y = clamp(m.Y(p[1] + (q[1] - p[1]) * f), y0 + 14, y0 + s - 14);
        g.circle(X, Y, 12, { fill: color, color: '#fff', w: 2 });
        g.text(X, Y + 5, name, { at: 'middle', size: 15, bold: true, color: '#fff' });
      });
      CORNERS.forEach(([a, b], i) => { spot(g, m.X(a), m.Y(b), want[i], { r: 12 }); g.rect(m.X(a) - 21, m.Y(b) + 17, 42, 20, { fill: '#fff', opacity: 0.88, r: 5 }); g.text(m.X(a), m.Y(b) + 32, fixed(net(k, a, b)), { at: 'middle', size: 14, bold: true }); });
      const gx = S ? 40 : 414, gy = S ? 380 : 156, gw = S ? 304 : 250, gh = S ? 112 : 160;
      if (S) g.text(4, 336, `A: ${words(k.slice(0, 3))}`, { size: 14, bold: true }), g.text(4, 356, `B: ${words(k.slice(3, 6))}`, { size: 14, bold: true, color: C.blue });
      else [['A', k.slice(0, 3), C.ink], ['B', k.slice(3, 6), C.blue]].forEach(([t, w, color], i) => { g.circle(390, 26 + i * 50, 13, { fill: color }); g.text(390, 31 + i * 50, t, { at: 'middle', size: 15, bold: true, color: '#fff' }); g.text(414, 23 + i * 50, words(w), { size: 16, bold: true }); g.text(414, 42 + i * 50, `knobs ${w.map((v) => n(v, 1)).join(', ')}`, { size: 14, color: C.ink2 }); });
      const a = axes(g, { x: gx, y: gy, w: gw, h: gh, xs: [0, LAST], ys: [0, 0.32], xt: [0, 100, 200, 300, 400, 500], yt: [0.1, 0.2, 0.3], xl: 'steps', yl: S ? '' : 'error' });
      if (S) g.text(352, 372, 'error', { size: 13, at: 'end', color: C.ink2 });
      const path = (to, o) => to && g.path(`M${film.slice(0, to + 1).map((q, i) => (i % 4 && i !== to ? null : `${a.X(i).toFixed(1)} ${a.Y(q[1]).toFixed(1)}`)).filter(Boolean).join('L')}`, o);
      path(step, { color: C.teal, w: 3.5 });
      g.circle(a.X(step), a.Y(e), 7, { fill: C.teal });
      say(at === 3 ? `Step ${step}, error 0.25. <b>All the knobs are twins.</b> A and B get the same slopes, so they stay twins, and nothing is learned.` : `Step ${step}, error <b>${fixed(e, 3)}</b>. ${e < 0.02 ? 'The four answers are close to 0, 1, 1, 0. That\'s XOR.' : e > 0.2 ? 'The answers are all somewhere around the middle.' : 'The two cuts are moving into place.'}`);
    };
    const pause = () => (cancelAnimationFrame(id), (id = 0), (go.textContent = 'Play'));
    const run = () => { step = Math.min(LAST, step + 2); time.set(step); step < LAST ? (id = requestAnimationFrame(run)) : pause(); };
    const go = button(under, 'Play', () => { if (id) return pause(); if (step >= LAST) step = 0; go.textContent = 'Pause'; id = requestAnimationFrame(run); });
    button(under, 'Start over', () => (pause(), time.set(0)));
    pick(which, keys, (k) => (pause(), (at = k), time.set(0)));
    const time = slider(scrub, { label: 'Step', min: 0, max: LAST, step: 1, value: 0, fmt: (v) => v }, (v) => ((step = v), draw()));
    time.el.querySelector('input').addEventListener('pointerdown', pause);
    draw();
    return () => cancelAnimationFrame(id);
  },

  'count-knobs': (el) => {
    const S = small(el), W = S ? 360 : 680, g = svg(el, W, S ? 520 : 440, 'A network drawn as columns of circles with all their wires, and a count of the knobs in each layer.');
    const under = row(el), knobs = row(el), say = note(el);
    const IN = [2, 4, 16, 100, 784, 4096], HID = [0, 1, 2, 4, 8, 16, 32, 50, 64, 100, 128, 256, 512], OUT = [1, 2, 3, 4, 10, 26, 100], lists = [IN, HID, HID, OUT], names = ['Inputs', 'Hidden layer 1', 'Hidden layer 2', 'Outputs'];
    let v = [2, 2, 0, 1], lit = null, busy = true;
    const draw = () => {
      if (busy) return;
      g.clear();
      const cols = v.map((c, i) => [c, i]).filter(([c]) => c), K = cols.length, top = 50, h = S ? 210 : 226, X = (i) => (S ? 34 : 60) + (i * (W - (S ? 68 : 120))) / (K - 1);
      // At most eight circles are drawn. The number above says how many there really are.
      const ys = cols.map(([c]) => { const m = Math.min(c, 8), gap = c > 8 ? 1 : 0, p = Math.min(60, h / (m + gap)), y0 = top + (h - p * (m + gap - 1)) / 2; return Array.from({ length: m }, (_, i) => y0 + p * (i + (gap && i > 3 ? 1 : 0))); });
      for (let c = 1; c < K; c++) for (const a of ys[c - 1]) for (const b of ys[c]) g.line(X(c - 1), a, X(c), b, { color: C.faint, w: 1, opacity: 0.55 });
      if (lit && lit[0] < K && ys[lit[0]][lit[1]] != null) for (const a of ys[lit[0] - 1]) g.line(X(lit[0] - 1), a, X(lit[0]), ys[lit[0]][lit[1]], { color: C.teal, w: 3 });
      else lit = null;
      cols.forEach(([c, i], q) => {
        g.text(X(q), 20, comma(c), { at: 'middle', size: 20, bold: true });
        g.text(X(q), 38, ['in', 'hidden', 'hidden', 'out'][i], { at: 'middle', size: 13, color: C.muted });
        ys[q].forEach((y, j) => {
          const on = lit && lit[0] === q && lit[1] === j, p = g.group({}), r = S ? 10 : 11;
          p.circle(X(q), y, r, { fill: on ? C.teal : q ? '#fff' : C.line, color: on ? C.teal : q ? C.ink2 : C.faint, w: 2 });
          if (q) p.circle(X(q), y, r + 4, { fill: 'transparent' }), press(p, `n${q}-${j}`, `Neuron ${j + 1} of layer ${q}`, () => ((lit = on ? null : [q, j]), draw()));
        });
        if (c > 8) for (const d of [-5, 0, 5]) g.circle(X(q), (ys[q][3] + ys[q][4]) / 2 + d, 1.8, { fill: C.ink2 });
      });
      const layers = cols.slice(1).map(([m], i) => ({ m, n: cols[i][0], k: m * (cols[i][0] + 1) })), sum = layers.reduce((s, l) => s + l.k, 0), y0 = S ? 296 : 306;
      layers.forEach((l, i) => {
        const y = y0 + i * (S ? 50 : 34), name = `Layer ${i + 1}`, t = `${comma(l.m)} × (${comma(l.n)} + 1) = ${comma(l.k)}`;
        g.text(4, y + 14, name, { size: 14, bold: true });
        g.text(S ? 356 : 330, y + 14, t, { size: 15, at: 'end' });
        const bx = S ? 4 : 350, bw = S ? 352 : 326;
        g.rect(bx, y + (S ? 22 : 0), bw, S ? 12 : 18, { fill: C.line, r: 4 });
        g.rect(bx, y + (S ? 22 : 0), Math.max(3, (bw * l.k) / sum), S ? 12 : 18, { fill: C.teal, r: Math.min(4, (bw * l.k) / sum / 2) });
      });
      g.text(4, S ? 482 : 430, `${comma(sum)} ${sum === 1 ? 'knob' : 'knobs'}`, { size: 28, bold: true });
      const max = layers.reduce((a, l, i) => (l.k > layers[a].k ? i : a), 0);
      say(lit ? `This one has ${comma(layers[lit[0] - 1].n)} weights and a bias: <b>${comma(layers[lit[0] - 1].n + 1)} knobs</b>.` : layers.length > 1 ? `Layer ${max + 1} has the most: ${Math.round((layers[max].k / sum) * 100)} out of 100 knobs. Tap a circle to see its wires.` : 'One layer. Tap the circle to see its wires.');
    };
    const s = lists.map((L, i) => slider(knobs, { label: names[i], min: 0, max: L.length - 1, step: 1, value: L.indexOf(v[i]), fmt: (q) => (L[q] ? comma(L[q]) : 'none') }, (q) => ((v[i] = L[q]), draw())));
    const go = (w) => { busy = true; lit = null; s.forEach((q, i) => q.set(lists[i].indexOf(w[i]))); busy = false; draw(); };
    button(under, 'XOR network', () => go([2, 2, 0, 1]));
    button(under, 'Film board', () => go([16, 0, 0, 1]));
    button(under, 'Digit reader', () => go([784, 16, 0, 10]));
    busy = false;
    draw();
  },

  'practice-table': (el) => {
    const S = small(el), rule = row(el), order = row(el), wrap = html('div'), mapBox = html('div'), box = html('div'), under = row(el), say = note(el);
    rule.style.marginTop = 0;
    wrap.style.cssText = `display:flex;gap:${S ? 14 : 24}px;margin-top:16px;${S ? 'flex-direction:column;align-items:center' : 'align-items:flex-start'}`;
    mapBox.style.cssText = `flex:none;width:${S ? 210 : 214}px`;
    box.style.cssText = 'flex:1;width:100%;min-width:0';
    wrap.append(mapBox, box);
    el.insertBefore(wrap, under);
    const g = svg(mapBox, 214, 244, 'The four corners. Tap one to change its right answer.'), orders = [[[1, 1], [1, -1], [-1, 1], [-1, -1]], [[1, -1], [1, 1], [-1, 1], [-1, -1]]], END = 12;
    const yes = { '1,1': false, '1,-1': true, '-1,1': true, '-1,-1': true };
    let lms = 0, ord = 0, shown = 0, rows = [];
    const work = () => {
      let w = [0, 0, 0];
      rows = Array.from({ length: END }, (_, i) => { const p = orders[ord][i % 4], y = yes[p] ? 1 : -1, z = w[0] * p[0] + w[1] * p[1] + w[2], miss = y - z, k = lms ? 0.1 * miss : z * y <= 0 ? y : 0; w = [w[0] + k * p[0], w[1] + k * p[1], w[2] + k]; return { p, y, z, miss, ok: z * y > 0, w }; });
    };
    const verdict = () => {
      if (!shown) return 'Tap a corner to change the job. Do the first row on paper, then uncover it.';
      const seen = rows.slice(0, shown), w = seen.at(-1).w, last = seen.slice(-4);
      if (lms) return shown === END ? `After three rounds the average squared error is <b>${n(orders[0].reduce((s, p) => s + ((yes[p] ? 1 : -1) - (w[0] * p[0] + w[1] * p[1] + w[2])) ** 2, 0) / 4)}</b>.` : `The miss was ${n(seen.at(-1).miss, 3)}, so each knob turns by a tenth of that.`;
      if (shown % 4 === 0 && last.every((r) => r.ok)) return '<b>No mistakes in the last round.</b> It has learned the job.';
      if (shown % 4 === 0 && [[0, 0, 0], ...seen.slice(0, -1).filter((_, i) => i % 4 === 3).map((r) => r.w)].some((v) => v.every((q, i) => q === w[i]))) return '<b>The same knobs as at the start of a round before.</b> It\'s going in a circle.';
      return seen.at(-1).ok ? 'Right, so the knobs stay.' : 'Wrong, so every knob turns by 1.';
    };
    const draw = () => {
      g.clear();
      const w = shown ? rows[shown - 1].w : [0, 0, 0], m = plane(g, 2, 2, 210, 2);
      m.area([w]);
      m.cut(w);
      for (const p of CORNERS) { const q = g.group({}); q.circle(m.X(p[0]), m.Y(p[1]), 22, { fill: shown && String(rows[shown - 1].p) === String(p) ? C.amberSoft : 'transparent' }); spot(q, m.X(p[0]), m.Y(p[1]), yes[p], { r: 14 }); press(q, `c${p}`, `Corner ${p}, should be ${yes[p] ? 'yes' : 'no'}`, () => ((yes[p] = !yes[p]), (shown = 0), work(), draw())); }
      g.text(107, 234, 'tick: yes, cross: no', { at: 'middle', size: 14, color: C.ink2 });
      const heads = ['shown', S || lms ? 'want' : 'should be', 'needle', ...(lms ? ['miss'] : []), S || lms ? '' : 'right?', S || lms ? 'w₁, w₂, b' : 'w₁, w₂, b after'], pad = S ? '6px 5px 6px 0' : '7px 12px 7px 0', d = lms ? (S ? 2 : 3) : 0;
      const line = (r) => [`${n(r.p[0])}, ${n(r.p[1])}`, r.y > 0 ? 'yes' : 'no', n(r.z, d), ...(lms ? [n(r.miss, d)] : []), `<span style="color:${r.ok ? C.teal : C.red};font-weight:600">${r.ok ? '✓' : '✗'}${S || lms ? '' : r.ok ? ' right' : ' wrong'}</span>`, `<b>${r.w.map((v) => n(v, d)).join(', ')}</b>`];
      const until = Math.min(END, Math.max(4, Math.ceil((shown + 1) / 4) * 4));
      box.innerHTML = `<table style="margin:0;font-size:${S ? 13 : 15}px;display:table;width:100%"><tr>${heads.map((h) => `<th style="padding:${pad};font-weight:500;color:${C.muted}">${h}</th>`).join('')}</tr>${rows.slice(0, until).map((r, i) => `<tr${i && i % 4 === 0 ? ` style="border-top:2px solid ${C.faint}"` : ''}>${line(r).map((c, j) => `<td style="padding:${pad};white-space:nowrap">${i < shown || j < 2 ? c : `<span style="display:block;height:1.1em;border-radius:4px;background:${C.line}" aria-label="covered"></span>`}</td>`).join('')}</tr>`).join('')}</table>`;
      next.disabled = all.disabled = shown === END;
      say(verdict());
    };
    const next = button(under, 'Uncover next row', () => (shown++, draw())), all = button(under, 'Uncover all', () => ((shown = END), draw()));
    button(under, 'Start over', () => ((shown = 0), draw()));
    pick(rule, ['Perceptron, α = 1', 'LMS, α = 0.1'], (k) => ((lms = k), (shown = 0), work(), draw()));
    pick(order, ['Start at (1, 1)', 'Start at (1, −1)'], (k) => ((ord = k), (shown = 0), work(), draw()));
    work();
    draw();
  },

  'two-batteries': (el) => {
    const g = svg(el, 360, 300, 'Two batteries in a row and a strip under them. A finger on the strip picks up a voltage.'), knobs = row(el), say = note(el);
    let w = 0.5;
    const draw = () => {
      g.clear();
      const L = 50, M = 180, R = 310, y = 24, h = 50, fx = M - w * 122, v = w * 1.5, color = v > 0 ? C.teal : v < 0 ? C.blue : C.ink2;
      g.path(`M${L} ${y + h / 2}H22V204H58`, { color: C.teal, w: 3.5 });
      g.path(`M${R} ${y + h / 2}H338V204H302`, { color: C.blue, w: 3.5 });
      g.line(M, y + h / 2, M, 116, { color: C.ink2, w: 3 });
      // Each battery has its plus end on the left, with the small metal cap.
      for (const x of [L + 8, M + 8]) {
        g.rect(x - 8, y + 15, 10, h - 30, { fill: C.muted, r: 2 });
        g.rect(x, y, 122, h, { fill: C.wash, color: C.ink2, w: 2, r: 7 });
        g.text(x + 12, y + 32, '+', { at: 'middle', size: 20, bold: true });
        g.text(x + 61, y + 31, 'battery', { at: 'middle', size: 15 });
        g.text(x + 110, y + 32, '−', { at: 'middle', size: 20, bold: true });
      }
      g.text(32, 100, '+1.5 V', { size: 15, bold: true, color: C.teal });
      g.text(328, 100, '−1.5 V', { at: 'end', size: 15, bold: true, color: C.blue });
      g.circle(M, 116, 6);
      g.text(M, 142, '"zero"', { at: 'middle', size: 15, bold: true });
      g.text(M, 184, 'the strip inside the knob', { at: 'middle', size: 14, color: C.ink2 });
      g.rect(58, 194, 244, 20, { fill: '#e7d9c4', color: C.ink2, w: 1.5, r: 4 });
      g.path(`M${fx} 216L${fx - 10} 236H${fx + 10}Z`, { fill: C.ink });
      g.text(clamp(fx, 92, 268), 262, `the finger: ${plus(v)} V`, { at: 'middle', size: 17, bold: true, color });
      say(`Knob at ${n(w, 1)}: the finger picks up ${n(w, 1)} × 1.5 = <b>${n(v)} volts</b>.`);
    };
    // The slider moves the way the finger does, so its left end is w = +1.
    slider(knobs, { label: 'Slide the finger', min: -1, max: 1, step: 0.1, value: -w, fmt: (v) => `w = ${n(-v, 1)}` }, (v) => ((w = -Math.round(v * 10) / 10), draw()));
    draw();
  },

  'switch-pins': (el) => {
    const S = small(el), W = 360, g = svg(el, S ? W : 680, 372, 'The back of a switch with six pins, and the strip of a knob under it.');
    const under = row(el), say = note(el), dx = S ? 0 : 160;
    let up = true;
    const draw = () => {
      g.clear();
      const q = g.group({ transform: `translate(${dx} 0)` }), L = 140, R = 220, Y = [64, 128, 192], volt = (v) => (v > 0 ? '+1.5 V' : '−1.5 V'), color = (v) => (v > 0 ? C.teal : C.blue), left = up ? 1 : -1;
      q.rect(100, 34, 160, 188, { fill: C.wash, color: C.ink2, w: 2, r: 12 });
      q.text(180, 22, `the back of the switch, ${up ? 'up' : 'down'}`, { at: 'middle', size: 14, bold: true });
      // The middle pins go round to the two ends of the strip.
      q.path(`M${L} ${Y[1]}H34V304H76`, { color: color(left), w: 4 });
      q.path(`M${R} ${Y[1]}H326V304H284`, { color: color(-left), w: 4 });
      for (const [x, v] of [[L, left], [R, -left]]) q.line(x, Y[1], x, Y[up ? 0 : 2], { color: color(v), w: 12 });
      [[L, 0, 1], [R, 0, -1], [L, 2, -1], [R, 2, 1]].forEach(([x, r, v]) => {
        q.line(x, Y[r], x + (x === L ? -44 : 44), Y[r], { color: color(v), w: 2.5 });
        q.text(x + (x === L ? -48 : 48), Y[r] + 5, volt(v), { at: x === L ? 'end' : 'start', size: 14, bold: true, color: color(v) });
      });
      for (const x of [L, R]) for (const y of Y) q.circle(x, y, 10, { fill: '#fff', color: C.ink, w: 2.5 });
      const w = 0.5, fx = 180 - w * 104;
      q.rect(76, 294, 208, 20, { fill: '#e7d9c4', color: C.ink2, w: 1.5, r: 4 });
      q.path(`M${fx} 316L${fx - 9} 334H${fx + 9}Z`, { fill: C.ink });
      q.text(76, 284, volt(left), { size: 14, bold: true, color: color(left) });
      q.text(284, 284, volt(-left), { size: 14, bold: true, at: 'end', color: color(-left) });
      q.text(180, 256, 'the strip of the knob', { at: 'middle', size: 14, color: C.ink2 });
      q.text(fx, 354, `the finger: ${plus(left * w * 1.5)} V`, { at: 'middle', size: 16, bold: true, color: color(left) });
      say(up ? 'Up: the middle pins are joined to the top ones. The finger picks up <b>+0.75 volts</b>.' : 'Down: the middle pins are joined to the bottom ones. The ends have traded places, and the same finger picks up <b>−0.75 volts</b>.');
    };
    button(under, 'Flip the switch', () => ((up = !up), draw()));
    draw();
  },

  'build-circuit': (el) => {
    const S = small(el), W = S ? 360 : 680, H = S ? 584 : 448, g = svg(el, W, H, 'A circuit. Two switches and three knobs set three voltages. Their currents meet in one point and flow through a meter.');
    const under = row(el), knobs = row(el), say = note(el), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let x = [1, -1], w = [1, 0.5, 0.5], flows = [], id = 0, t0 = 0;
    const V = 1.5, R = 47;
    const draw = () => {
      g.clear();
      flows = [];
      const s = [...x, 1], volts = s.map((v, i) => v * w[i] * V), I = volts.map((v) => (v / R) * 1000), sum = I.reduce((a, b) => a + b, 0);
      const rail = S ? [38, 48] : [96, 116], sw = S ? 60 : 146, sp = S ? 36 : 52, pot = S ? 130 : 288, res = S ? 206 : 410, joint = S ? 304 : 544, rowY = (i) => (S ? 82 : 76) + i * (S ? 132 : 122), half = 38;
      const bot = rowY(2) + half, midY = (rowY(0) + rowY(2)) / 2, bx = S ? 16 : 40, wire = (d, o = {}) => g.path(d, { color: C.muted, w: 2, ...o });
      // A wire that carries current: teal toward the meter, red away from it, thicker and brighter for more. The white dots walk with it.
      const flow = (d, amp) => {
        const a = Math.abs(amp), color = a < 0.05 ? C.faint : amp > 0 ? C.teal : C.red;
        g.path(d, { color, w: 2.5 + Math.min(5, a / 9), opacity: 0.45 + Math.min(0.55, a / 40) });
        if (a < 0.05) return;
        const p = g.path(d, { color: '#fff', w: 2.6, dash: '0.1 14' });
        flows.push([p, amp]);
      };
      // The battery: two cells, and the point between them is called zero.
      const cy = midY, cell = (y) => { g.line(bx - 13, y - 5, bx + 13, y - 5, { w: 3 }); g.line(bx - 7, y + 5, bx + 7, y + 5, { w: 5 }); };
      wire(`M${bx} ${cy - 45}V${rowY(0) - half - 12}H${rail[0]}V${bot}`, { color: C.ink2 });
      wire(`M${bx} ${cy - 35}V${cy + 35}`, { color: C.ink2 });
      wire(`M${bx} ${cy + 45}V${bot + 26}H${rail[1]}V${rowY(0) - half}`, { color: C.ink2 });
      cell(cy - 40);
      cell(cy + 40);
      if (S) g.text(10, bot + 66, 'two batteries', { size: 13, color: C.ink2 });
      else for (const q of [-1, 1]) g.text(bx + 15, cy + q * 40 + (q < 0 ? -12 : 20), 'battery', { size: 12, color: C.ink2 });
      g.circle(bx, cy, 5);
      g.text(bx + (S ? 9 : 12), cy + 5, '0', { size: 15, bold: true });
      g.text(S ? 4 : 6, rowY(0) - half - 20, '+1.5 V', { size: 14, bold: true });
      g.text(S ? 10 : 22, bot + 46, '−1.5 V', { size: 14, bold: true });
      s.forEach((v, i) => {
        const y = rowY(i), a = y - half + 6, b = y + half - 6, name = i < 2 ? `Switch ${i + 1}` : 'Bias';
        wire(`M${rail[0]} ${a}H${sw}M${rail[1]} ${b}H${sw}M${sw + sp} ${a}H${pot}M${sw + sp} ${b}H${pot}`, { color: C.ink2 });
        g.circle(rail[0], a, 3.5);
        g.circle(rail[1], b, 3.5);
        if (i < 2) {
          const q = g.group({});
          q.rect(sw, y - half, sp, 2 * half, { fill: v > 0 ? '#e2f4f2' : C.wash, color: C.ink2, w: 2 });
          q.path(v > 0 ? `M${sw + 6} ${a}H${sw + sp - 6}M${sw + 6} ${b}H${sw + sp - 6}` : `M${sw + 6} ${a}L${sw + sp - 6} ${b}M${sw + 6} ${b}L${sw + sp - 6} ${a}`, { color: v > 0 ? C.teal : C.ink, w: 3 });
          press(q, `s${i}`, `${name}, ${v > 0 ? 'up' : 'down'}`, () => ((x[i] *= -1), draw()));
          g.text(sw + sp / 2, y - half - 8, S ? `${i + 1}: ${v > 0 ? 'up' : 'down'}` : `${name}: ${v > 0 ? 'up' : 'down'}`, { at: 'middle', size: 14, bold: true });
        } else wire(`M${sw} ${a}H${sw + sp}M${sw} ${b}H${sw + sp}`, { color: C.ink2 }), g.text(sw + sp / 2, y - half - 8, 'Bias', { at: 'middle', size: 14, bold: true });
        const fy = y - w[i] * (half - 6), amp = I[i], mid = y;
        flow(`M${pot + 11} ${fy}H${pot + (S ? 20 : 26)}V${mid}H${res}`, amp);
        flow(`M${res + 42} ${mid}H${joint}V${midY}`, amp);
        // The strip of the knob, with its two end voltages and the finger on it.
        g.rect(pot - 7, a, 14, b - a, { fill: '#e7d9c4', color: C.ink2, w: 1.5, r: 3 });
        g.text(pot + (S ? 0 : -14), a - 8, S ? plus(v * V) : `${plus(v * V)} V`, { at: S ? 'middle' : 'end', size: 13, color: C.muted });
        g.text(pot + (S ? 0 : -14), b + 18, S ? plus(-v * V) : `${plus(-v * V)} V`, { at: S ? 'middle' : 'end', size: 13, color: C.muted });
        g.path(`M${pot - 4} ${fy}L${pot + 13} ${fy - 8}V${fy + 8}Z`, { fill: C.ink });
        g.text(res + (S ? -6 : -14), mid - 12, `${plus(volts[i])} V`, { at: 'end', size: S ? 13 : 15, bold: true, color: amp > 0.05 ? C.teal : amp < -0.05 ? C.red : C.muted });
        g.path(`M${res} ${mid}l4 -7l7 14l7 -14l7 14l7 -14l7 14l3 -7`, { color: C.ink, w: 2.2 });
        g.text(res + 21, mid + 24, '47 kΩ', { at: 'middle', size: 13, color: C.muted });
        g.text(res + (S ? 46 : 56), mid - 12, `${plus(amp, 0)} µA`, { size: S ? 13 : 14, bold: true, color: amp > 0.05 ? C.teal : amp < -0.05 ? C.red : C.muted });
      });
      const mx = S ? 214 : 626, my = S ? 508 : midY, r = S ? 58 : 46;
      if (S) flow(`M${joint} ${midY}H${joint + 34}V${my - 18}H${mx + r + 6}`, sum), wire(`M${mx - r - 6} ${my - 18}H${bx - 14}V${midY}H${bx}`, { color: C.ink2, dash: '2 5' });
      else flow(`M${joint} ${midY}H${mx - r - 4}`, sum), wire(`M${mx} ${my + r + 4}V${H - 12}H12V${midY}H${bx}`, { color: C.ink2, dash: '2 5' });
      g.circle(joint, midY, 8);
      g.text(joint - 12, midY + 64, 'here they add', { size: 14, bold: true, at: 'end' });
      g.circle(mx, my, r + 4, { fill: '#fff', color: C.ink, w: 2.5 });
      const inner = g.group({});
      meter(inner, mx, my + r * 0.36, r * 0.94, sum, 100, { words: false });
      g.text(mx, my + r * 0.36 + 24, `${n(sum, 0)} µA`, { at: 'middle', size: S ? 18 : 15, bold: true });
      say(`(${chain(volts)}) ÷ 47,000 = <b>${n(sum, 0)} µA</b>. ${sum > 0.5 ? 'Right of zero: yes.' : sum < -0.5 ? 'Left of zero: no.' : 'On zero: no idea.'}`);
      tickOnce();
    };
    let last = 0;
    const tickOnce = () => flows.forEach(([p, amp]) => p.setAttribute('stroke-dashoffset', (-t0 * amp) % 14.1));
    const loop = (t) => { t0 += Math.min(0.05, (t - last) / 1000); last = t; tickOnce(); id = requestAnimationFrame(loop); };
    ['Knob 1', 'Knob 2', 'Bias'].forEach((label, i) => slider(knobs, { label, min: -1, max: 1, step: 0.1, value: w[i], fmt: (v) => n(v, 1) }, (v) => ((w[i] = Math.round(v * 10) / 10), draw())));
    button(under, 'Flip switch 1', () => ((x[0] *= -1), draw()));
    button(under, 'Flip switch 2', () => ((x[1] *= -1), draw()));
    draw();
    if (!still) id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  },

  'chapter-map': (el) => {
    const S = small(el), W = S ? 360 : 680, B = 46, GAP = 36, TOP = S ? 268 : 6, g = svg(el, W, TOP + 8 * B + 7 * GAP + 6, 'Eight ideas in a chain. Between them, the problem that forced the next one.');
    const steps = [
      ['Write rules', 'breaks on the next T', 'You list which dots must be on.', 'It works, until somebody writes the T one dot further to the right.'],
      ['Multiply and add', 'who sets the knobs?', 'Each input times its knob, all added up.', 'Right of zero is yes. But someone has to find good knobs.'],
      ['Learning rule, 1957', 'one line can\'t do XOR', 'If it\'s wrong, turn every knob toward its input, or away from it.', 'If a line exists, it finds one. If not, it never stops.'],
      ['Two layers', 'who\'s to blame in the middle?', 'Two cuts and a judge: that does XOR.', 'But nobody can say what A should have answered.'],
      ['How wrong? LMS, 1959', 'a step has no slope', 'Ask how far off, and learning is a walk downhill.', 'Then the blame reaches a step, and it stops there.'],
      ['Smooth step, 1986', 'will it get stuck?', 'Bend the corner. The blame gets through.', 'Now the hidden boards find their own jobs.'],
      ['Ten million of them', 'what does the land look like?', 'GPT-3 is this machine, stacked very high.', 'Two out of three of its knobs sit in multilayer perceptrons.'],
      ['Chapter 2', '', 'With layers there are dips, not one bowl.', 'So why does walking downhill work at all?'],
    ];
    const art = [
      (q, x, y) => letter('XXX. .X.. .X.. .X..').forEach((v, i) => q.circle(x - 48 + (i % 4) * 32, y - 48 + Math.floor(i / 4) * 32, 12, { fill: v > 0 ? C.ink : C.line })),
      (q, x, y) => meter(q, x, y + 40, 84, 5, 10),
      (q, x, y) => { const m = plane(q, x - 65, y - 65, 130, 2); m.area([[1, 1, -1]]); m.cut([1, 1, -1]); CORNERS.forEach(([a, b], i) => spot(q, m.X(a), m.Y(b), !i, { r: 9 })); },
      (q, x, y) => { for (const [a, b] of [[-34, C.teal], [34, C.blue]]) { q.line(x - 90, y - 34, x - 14, y + a, { color: C.faint }); q.line(x - 90, y + 34, x - 14, y + a, { color: C.faint }); q.line(x, y + a, x + 84, y, { color: b, w: 3 }); q.circle(x - 90, y + a, 9, { fill: C.line }); } q.circle(x, y - 34, 18, { fill: C.teal }); q.circle(x, y + 34, 18, { fill: C.blue }); q.circle(x + 84, y, 18); [['A', 0, -34], ['B', 0, 34], ['C', 84, 0]].forEach(([t, a, b]) => q.text(x + a, y + b + 5, t, { at: 'middle', size: 15, bold: true, color: '#fff' })); },
      (q, x, y) => { q.path(`M${x - 90} ${y - 56}Q${x} ${y + 164} ${x + 90} ${y - 56}`, { w: 3.5 }); q.arrow(x - 80, y - 8, x - 44, y + 44, { color: C.teal, w: 3 }); q.circle(x - 71, y - 14, 9, { fill: C.teal }); },
      (q, x, y) => { q.path(`M${x - 100} ${y + 50}H${x}V${y - 50}H${x + 100}`, { color: C.red, w: 2.5, dash: '7 6' }); let d = ''; for (let i = -50; i <= 50; i++) d += `${d ? 'L' : 'M'}${x + i * 2} ${(y + 50 - 100 * sigmoid(i / 8)).toFixed(1)}`; q.path(d, { color: C.teal, w: 4 }); },
      (q, x, y) => { for (let r = 0; r < 9; r++) for (let c = 0; c < 17; c++) q.circle(x - 112 + c * 14, y - 56 + r * 14, 4, { fill: r % 3 === 2 ? C.faint : C.teal }); },
      (q, x, y) => { q.path(`M${x - 110} ${y - 48}C${x - 80} ${y + 40} ${x - 60} ${y + 30} ${x - 40} ${y - 4}S${x + 4} ${y + 70} ${x + 40} ${y + 60}S${x + 80} ${y - 10} ${x + 110} ${y - 44}`, { w: 3.5 }); q.circle(x - 68, y + 9, 9, { fill: C.red }); },
    ];
    let at = 1;
    const draw = () => {
      g.clear();
      const cw = S ? 300 : 262, cx = S ? 30 : 6, px = S ? 4 : 322, pw = S ? 352 : 354, ph = 252, py = S ? 4 : clamp(TOP + at * (B + GAP) + B / 2 - ph / 2, 6, TOP + 8 * B + 7 * GAP - ph);
      if (!S) g.path(`M${px + 2} ${TOP + at * (B + GAP) + B / 2 - 12}L${px - 16} ${TOP + at * (B + GAP) + B / 2}L${px + 2} ${TOP + at * (B + GAP) + B / 2 + 12}Z`, { fill: C.wash });
      g.rect(px, py, pw, ph, { fill: C.wash, r: 12 });
      art[at](g.group({}), px + pw / 2, py + 86);
      let ty = py + 176;
      for (const [i, t] of steps[at].slice(2).entries()) {
        let line = '';
        const put = () => (g.text(px + 18, ty, line, { size: 15, bold: !i, color: i ? C.ink2 : C.ink }), (ty += 20));
        for (const word of t.split(' ')) { if ((line + word).length > (i ? 44 : 41)) put(), (line = ''); line += `${line ? ' ' : ''}${word}`; }
        put();
      }
      steps.forEach(([name, why], i) => {
        const y = TOP + i * (B + GAP), q = g.group({}), on = i === at;
        q.rect(cx, y, cw, B, { fill: on ? C.ink : '#fff', color: on ? C.ink : C.faint, w: 1.5, r: 10 });
        q.text(cx + 18, y + B / 2 + 6, name, { size: 17, bold: true, color: on ? '#fff' : C.ink });
        press(q, `b${i}`, name, () => ((at = i), draw()));
        if (why) g.arrow(cx + 28, y + B + 4, cx + 28, y + B + GAP - 3, { color: C.red, w: 2.5 }), g.text(cx + 44, y + B + GAP / 2 + 5, why, { size: 15, color: C.red });
      });
    };
    draw();
  },
};
