// The pictures of part 0: maths from nothing.
import katex from 'katex';

const TEAL = '#0d9488', BLUE = '#2563eb', RED = '#dc2626';
const T = (s, c = TEAL) => `\\textcolor{${c}}{${s}}`;
// A number for the eye: a real minus sign, and no "minus zero".
const num = (v, d = 0) => (Math.abs(v) < 0.5 / 10 ** d ? 0 : v).toFixed(d).replace('-', '−');
const list = (a, d = 0) => `[${a.map((v) => num(v, d)).join(', ')}]`;
const big = (v) => Math.round(v).toLocaleString('en-US');
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const mix = (a, b, k) => a + (b - a) * k;

// A formula in its own line above or below the picture.
function formula(el, size = 24) {
  const d = document.createElement('div');
  d.style.cssText = `font-size:${size}px;text-align:center;padding:4px 0 10px;line-height:1.3`;
  el.append(d);
  return (s) => {
    d.innerHTML = katex.renderToString(`\\displaystyle ${s}`, { strict: false });
    // The root sign is an SVG too. It must not get the size that the book gives to pictures.
    d.querySelectorAll('svg').forEach((n) => (n.style.cssText = 'height:inherit;max-width:none'));
  };
}
// Words with a white edge, so they can stand on top of lines.
function tag(g, x, y, t, o = {}) {
  const n = g.text(x, y, t, o);
  n.setAttribute('style', 'paint-order:stroke;stroke:#fff;stroke-width:5px;stroke-linejoin:round');
  return n;
}
// Words made of parts: 'plain' or ['part', { color, bold, up, down }].
function rich(g, x, y, parts, o = {}) {
  const n = tag(g, x, y, '', o), size = o.size || 14;
  let at = 0;
  for (const p of parts) {
    const [t, q = {}] = Array.isArray(p) ? p : [p], dy = q.up ? -size * 0.36 : q.down ? size * 0.24 : 0, s = document.createElementNS('http://www.w3.org/2000/svg', 'tspan');
    s.textContent = t;
    s.setAttribute('dy', dy - at);
    if (q.color) s.setAttribute('fill', q.color);
    if (q.bold) s.setAttribute('font-weight', 600);
    if (q.up || q.down) s.setAttribute('font-size', size * 0.74);
    n.append(s);
    at = dy;
  }
  return n;
}
// Handles you can drag with a finger or move with the arrow keys. Call the returned function in every redraw.
function grab(g) {
  const root = g.el, hs = {};
  let held = null;
  const at = (e) => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(root.getScreenCTM().inverse()); return [p.x, p.y]; };
  root.addEventListener('pointerdown', (e) => {
    const n = e.target.closest('[data-h]');
    if (!n) return;
    held = n.dataset.h;
    root.setPointerCapture(e.pointerId);
    e.preventDefault();
  });
  root.addEventListener('pointermove', (e) => held && hs[held].to(...at(e)));
  for (const t of ['pointerup', 'pointercancel']) root.addEventListener(t, () => (held = null));
  root.addEventListener('keydown', (e) => {
    const h = e.target.dataset?.h, d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
    if (!h || !d) return;
    e.preventDefault();
    hs[h].key(...d);
    root.querySelector(`[data-h="${h}"]`)?.focus();
  });
  return (name, x, y, label, to, key) => {
    hs[name] = { to, key };
    g.add('circle', { cx: x, cy: y, r: 20, fill: '#0d9488', 'fill-opacity': 0.14, 'data-h': name, tabindex: 0, role: 'button', 'aria-label': `${label}. Drag it, or use the arrow keys.`, style: 'cursor:grab;touch-action:none' });
  };
}

export default {
  'how-decode': (el, kit) => {
    const { button, C, html, note, row, small } = kit, S = small(el);
    const P = [
      ['\\theta^*', 'theta star', 'The best settings'],
      ['\\arg\\min_{\\theta}', 'arg min over theta', 'are those with the smallest'],
      ['\\frac{1}{N}', 'one over N', 'average,'],
      ['\\sum_{i=1}^{N}', 'the sum, for i from 1 to N', 'taken over all <i>N</i> examples,'],
      ['L', 'L of', 'of the mistake between'],
      ['f_\\theta(x_i)', 'f theta of x i', 'what the machine says for example <i>i</i>'],
      ['y_i', 'y i', 'and the right answer for example <i>i</i>.'],
    ];
    const top = html('div'), words = html('div');
    top.style.cssText = `display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:${S ? '8px 3px' : '5px'};font-size:${S ? 22 : 28}px;padding:4px 0 ${S ? 18 : 26}px`;
    words.style.cssText = `font-size:${S ? 18 : 21}px;line-height:1.95;text-align:center;text-wrap:balance`;
    const tex = (s) => katex.renderToString(`\\displaystyle ${s}`, { strict: false });
    const sign = (s, after) => { const n = html('span', '', tex(s)); n.style.cssText = `padding:0 ${after || 2}px 0 2px`; return n; };
    const keys = P.map(([t, say], k) => {
      const b = html('button', '', tex(t));
      b.type = 'button';
      b.setAttribute('aria-label', say);
      b.style.cssText = `border:0;cursor:pointer;font:inherit;padding:${S ? '8px 5px' : '10px 8px'};border-radius:9px;transition:background .2s,color .2s`;
      b.onclick = () => go(k);
      return b;
    });
    const says = P.map(([, , w], k) => {
      const s = html('span', '', w);
      s.style.cssText = 'cursor:pointer;padding:3px 7px;border-radius:8px;-webkit-box-decoration-break:clone;box-decoration-break:clone;transition:background .2s,color .2s';
      s.onclick = () => go(k);
      return s;
    });
    const br = html('span');
    br.style.cssText = S ? 'flex-basis:100%' : 'width:6px';
    top.append(keys[0], sign('='), keys[1], br, keys[2], keys[3], keys[4], sign('\\big('), keys[5], sign(',', 4), keys[6], sign('\\big)'));
    says.forEach((s) => words.append(s, ' '));
    el.append(top, words);
    const under = row(el), say = note(el);
    let at = 5;
    const go = (k) => {
      at = (k + P.length) % P.length;
      const paint = (n, on, idle) => (n.style.background = on ? C.teal : idle, n.style.color = on ? '#fff' : C.ink);
      keys.forEach((b, j) => paint(b, j === at, C.wash));
      says.forEach((s, j) => paint(s, j === at, C.card));
      say(`Piece ${at + 1} of 7. Out loud: <b>“${P[at][1]}”</b>.`);
    };
    button(under, 'Before', () => go(at - 1));
    button(under, 'Next', () => go(at + 1));
    go(5);
  },

  'letter-marks': (el, kit) => {
    const { C, note, pick, row, slider, small, svg } = kit, S = small(el), W = S ? 360 : 680, H = S ? 430 : 276;
    const g = svg(el, W, H, 'A big letter x with a mark on it, and four people of different heights. The mark tells which person or what kind of number.');
    const tall = [160, 172, 168, 180], mean = tall.reduce((a, b) => a + b) / 4, under = row(el), seat = row(el), say = note(el);
    let kind = 0, i = 3;
    const cx = S ? 180 : 130, base = S ? 112 : 165, ground = H - 34, X = (k) => (S ? 62 : 330) + k * (S ? 80 : 92), up = (cm) => cm * 1.1;
    const person = (x, cm, o) => {
      const h = up(cm), r = 13;
      g.circle(x, ground - h + r, r, o);
      g.rect(x - 19, ground - h + 2 * r + 4, 38, h - 2 * r - 4, { ...o, r: 12 });
    };
    const draw = () => {
      g.clear();
      g.text(cx - 38, base, 'x', { size: 130, math: true });
      const m = { color: C.teal, w: 6 };
      if (kind === 0) g.text(cx + 40, base + 24, String(i), { size: 54, color: C.teal, bold: true });
      if (kind === 1) g.line(cx - 32, base - 78, cx + 34, base - 78, m);
      if (kind === 2) g.path(`M${cx - 28} ${base - 70}L${cx + 2} ${base - 94}L${cx + 32} ${base - 70}`, m);
      if (kind === 3) g.path(`M${cx + 56} ${base - 92}L${cx + 46} ${base - 62}`, { ...m, w: 7 });
      if (kind === 4) for (const a of [90, 162, 234, 306, 18]) g.line(cx + 54, base - 72, cx + 54 + 15 * Math.cos((a * Math.PI) / 180), base - 72 - 15 * Math.sin((a * Math.PI) / 180), m);
      g.line(X(0) - 40, ground, X(3) + 40, ground, { color: C.faint });
      const lit = [i - 1, -1, 1, 0, 3][kind];
      tall.forEach((cm, k) => {
        const now = kind === 3 && k === 0 ? 170 : cm;
        person(X(k), now, { fill: k === lit ? C.teal : '#d4d4d8' });
        g.text(X(k), ground + 22, `seat ${k + 1}`, { at: 'middle', size: 13, color: C.muted });
        g.text(X(k), ground - 14, String(now), { at: 'middle', size: 14, bold: true, color: k === lit ? '#fff' : C.ink2 });
      });
      if (kind === 1) {
        const y = ground - up(mean);
        g.line(X(0) - 38, y, X(3) + 38, y, { color: C.teal, w: 3, dash: '7 6' });
        tag(g, X(3) + 38, y - 24, `the average, ${mean}`, { at: 'end', color: C.teal, bold: true });
      }
      if (kind === 2) {
        const h = up(188), y = ground - h;
        g.rect(X(1) - 24, y, 48, h, { fill: 'none', color: C.teal, w: 2.5, r: 14 }).setAttribute('stroke-dasharray', '6 5');
        tag(g, X(1), y - 9, 'a guess: 188', { at: 'middle', color: C.teal, bold: true });
      }
      if (kind === 3) {
        g.line(X(0) - 30, ground - up(160), X(0) + 30, ground - up(160), { color: C.ink, w: 2, dash: '4 5' });
        tag(g, X(0), ground - up(170) - 9, 'was 160', { at: 'middle', bold: true });
      }
      if (kind === 4) tag(g, X(3), ground - up(180) - 9, 'the best one', { at: 'middle', color: C.teal, bold: true });
      seat.style.display = kind ? 'none' : '';
      say([
        `“x ${['one', 'two', 'three', 'four'][i - 1]}”: the height of the person in seat ${i}. It is <b>${tall[i - 1]}</b>.`,
        `“x bar”: the average of all of them. <b>${mean}</b>.`,
        '“x hat”: a guess. Somebody guessed 188 for seat 2, and the truth is 172. Off by 16.',
        '“x prime”: the same person a year later. It was 160, now it is <b>170</b>.',
        '“x star”: the best one, if tall is what we want. <b>180</b>.',
      ][kind]);
    };
    const s = (t) => `<span style="font-size:17px">${katex.renderToString(t)}</span>`;
    pick(under, ['x_i', '\\bar{x}', '\\hat{x}', "x'", 'x^*'].map(s), (k) => ((kind = k), draw()));
    slider(seat, { label: 'Seat i', min: 1, max: 4, step: 1, value: 3 }, (v) => ((i = v), draw()));
    draw();
  },

  'fn-graph': (el, kit) => {
    const { axes, C, note, pick, row, slider, small, svg } = kit, S = small(el), W = S ? 360 : 680, H = S ? 370 : 430;
    const g = svg(el, W, H, 'A graph. A dashed line goes up from the number put in to the curve, then left to the number that comes out.'), under = row(el), more = row(el), say = note(el);
    const M = [(x) => x / 2, (x) => x + 3, (x) => (x * x) / 10];
    let m = 0, x = 4;
    const draw = () => {
      g.clear();
      const f = M[m], y = f(x), a = axes(g, { x: S ? 44 : 110, y: 34, w: S ? 296 : 480, h: H - 94, xs: [0, 10], ys: [0, 10], xt: [0, 2, 4, 6, 8, 10], yt: [2, 4, 6, 8, 10], xl: 'what goes in, x', yl: 'what comes out' });
      a.curve(f, { color: C.ink, w: 3 });
      for (const q of [0, 1, 2, 3, 5, 7]) g.circle(a.X(q), a.Y(f(q)), 4.5, { fill: C.card, color: C.ink, w: 2 });
      const o = { color: C.teal, w: 2.5, dash: '6 6' };
      if (y > 0.35) g.arrow(a.X(x), a.Y(0), a.X(x), a.Y(y) + 7, o);
      if (x > 0.35) g.arrow(a.X(x) - 7, a.Y(y), a.X(0) + 2, a.Y(y), o);
      g.circle(a.X(x), a.Y(y), 7, { fill: C.teal });
      g.circle(a.X(x), a.Y(0), 5, { fill: C.teal });
      tag(g, a.X(x) + 10, a.Y(0) - 9, `in: ${num(x, 1)}`, { color: C.teal, bold: true, size: 15 });
      tag(g, a.X(0) + 10, a.Y(y) - (y < 1 && x < 2.5 ? 32 : 10), `out: ${num(y, 2)}`, { color: C.teal, bold: true, size: 15 });
      say(`Put in ${num(x, 1)}. Out comes <b>${num(y, 2)}</b>.`);
    };
    pick(under, ['Halve it', 'Wrap it: add 3', 'Times itself, then a tenth'], (k) => ((m = k), draw()));
    slider(more, { label: 'Put in x', min: 0, max: 7, step: 0.1, value: 4, fmt: (v) => v.toFixed(1) }, (v) => ((x = v), draw()));
    draw();
  },

  'fn-chain': (el, kit) => {
    const { button, C, note, play, row, slider, small, svg } = kit, S = small(el), W = S ? 360 : 680, H = S ? 470 : 170;
    const top = formula(el, S ? 24 : 28), g = svg(el, W, H, 'Two machines in a row. A price goes through the first machine, then through the second.'), under = row(el), say = note(el);
    const M = { h: { name: 'halve', does: 'divide by 2', f: (x) => x / 2, c: C.teal, soft: '#d7f0ed' }, w: { name: 'wrap', does: 'add 3', f: (x) => x + 3, c: C.blue, soft: '#e0eafe' } };
    let first = 'h', price = 10, stop;
    const spot = (k) => (S ? [180, 135 + k * 200] : [190 + k * 300, 85]), dot = (k) => (S ? [180, 36 + k * 200] : [44 + k * 296, 85]);
    const draw = (k = 1) => {
      const second = first === 'h' ? 'w' : 'h', v = [price, M[first].f(price), M[second].f(M[first].f(price))];
      g.clear();
      for (let j = 0; j < 2; j++) {
        const [ax, ay] = dot(j), [bx, by] = spot(j), [cx, cy] = dot(j + 1);
        if (S) g.arrow(ax, ay + 32, bx, by - 42, { color: C.muted }), g.arrow(bx, by + 40, cx, cy - 32, { color: C.muted });
        else g.arrow(ax + 34, ay, bx - 72, by, { color: C.muted }), g.arrow(bx + 70, by, cx - 34, cy, { color: C.muted });
      }
      [first, second].forEach((n, j) => {
        const m = M[n], [x1, y1] = spot(1 - j), [x2, y2] = spot(j), bow = Math.sin(Math.PI * k) * (j ? -1 : 1), x = mix(x1, x2, k) + (S ? bow * 80 : 0), y = mix(y1, y2, k) + (S ? 0 : bow * 42);
        g.rect(x - 68, y - 38, 136, 76, { fill: m.soft, color: m.c, w: 2.5, r: 12 });
        rich(g, x, y - 3, [m.name], { at: 'middle', size: 20, bold: true, color: m.c }).removeAttribute('style');
        g.text(x, y + 20, m.does, { at: 'middle', size: 14, color: C.ink2 });
      });
      v.forEach((q, j) => {
        const [x, y] = dot(j), last = j === 2;
        g.circle(x, y, 30, { fill: last ? C.ink : C.card, color: C.ink, w: 2 });
        g.text(x, y + 7, k < 1 && j ? '…' : String(q), { at: 'middle', size: 19, bold: true, color: last ? '#fff' : C.ink });
      });
      if (!S) g.text(44, 142, 'price', { at: 'middle', size: 13, color: C.muted }), g.text(636, 142, 'you pay', { at: 'middle', size: 13, color: C.muted });
      else g.text(224, 41, 'price', { size: 14, color: C.muted }), g.text(224, 441, 'you pay', { size: 14, color: C.muted });
      const [a, b] = [M[second].c, M[first].c];
      top(`${T(second, a)}${T('(', a)}${T(`${first}(${price})`, b)}${T(')', a)} = ${v[2]}`);
      say(`Halve first: <b>${price / 2 + 3}</b>. Wrap first: <b>${(price + 3) / 2}</b>.`);
    };
    slider(under, { label: 'Price', min: 0, max: 20, step: 1, value: 10 }, (v) => (stop?.(), (price = v), draw()));
    button(under, 'Swap the machines', () => (stop?.(), (first = first === 'h' ? 'w' : 'h'), (stop = play(700, (k) => draw(k)))));
    draw();
    return () => stop?.();
  },

  'line-taxi': (el, kit) => {
    const { axes, C, note, row, slider, small, svg } = kit, S = small(el), W = S ? 360 : 680, H = S ? 370 : 410;
    const g = svg(el, W, H, 'Two receipts as dots and a line that can be tilted and lifted until it passes through both.'), under = row(el), say = note(el), R = [[2, 7], [5, 13]];
    let m = 1, b = 3;
    const draw = () => {
      g.clear();
      const f = (x) => m * x + b, a = axes(g, { x: 44, y: 34, w: W - (S ? 60 : 80), h: H - 94, xs: [0, 10], ys: [0, 30], xt: [0, 2, 4, 6, 8, 10], yt: [5, 10, 15, 20, 25, 30], xl: 'kilometres', yl: 'dollars' });
      const gaps = R.map(([x, y]) => y - f(x)), done = gaps.every((q) => Math.abs(q) < 0.01);
      a.curve(f, { color: C.teal, w: 3.5 });
      if (f(7) < 29 && f(6) > 0.5 && f(7) > 0.5 && Math.abs(m) > 0.25) {
        const y = a.Y(f(6)), o = { color: C.muted, w: 2 }, lower = m > 0 ? 18 : -8;
        g.line(a.X(6), y, a.X(7), y, o);
        g.line(a.X(7), y, a.X(7), a.Y(f(7)), o);
        tag(g, a.X(6.5), y + lower, '1', { at: 'middle', size: 13, color: C.ink2 });
        tag(g, a.X(7) + 7, (y + a.Y(f(7))) / 2 + 5, `${num(m, 1)} ${m > 0 ? 'up' : 'down'}`, { size: 13, color: C.ink2 });
      }
      R.forEach(([x, y], k) => {
        const q = clamp(f(x), 0, 30);
        if (Math.abs(gaps[k]) > 0.01) {
          g.line(a.X(x), a.Y(y), a.X(x), a.Y(q), { color: C.red, dash: '5 5', w: 2.5 });
          tag(g, a.X(x) + (gaps[k] > 0 ? -8 : 8), (a.Y(y) + a.Y(q)) / 2 + 5, `${S ? '' : 'off by '}${num(Math.abs(gaps[k]), 1)}`, { color: C.red, size: 13, bold: true, at: gaps[k] > 0 ? 'end' : 'start' });
        }
        g.circle(a.X(x), a.Y(y), 8);
        tag(g, a.X(x) - 4, a.Y(y) + (gaps[k] < 0 ? 27 : -15), `receipt ${k + 1}`, { at: 'middle', bold: true });
      });
      g.circle(a.X(0), a.Y(b), 6, { fill: C.card, color: C.teal, w: 3 });
      if (done) {
        g.circle(a.X(10), a.Y(23), 8, { fill: C.teal });
        tag(g, a.X(10) - 2, a.Y(23) - 16, '10 km: 23 dollars', { at: 'end', color: C.teal, bold: true });
      }
      say(done ? 'It goes through both. So 10 kilometres will cost <b>23 dollars</b>.' : `The line misses the receipts by <b>${num(Math.abs(gaps[0]), 1)}</b> and <b>${num(Math.abs(gaps[1]), 1)}</b> dollars.`);
    };
    slider(under, { label: 'Per kilometre, m', min: -1, max: 4, step: 0.1, value: 1, fmt: (v) => num(v, 1) }, (v) => ((m = v), draw()));
    slider(under, { label: 'To sit down, b', min: 0, max: 12, step: 0.5, value: 3, fmt: (v) => num(v, 1) }, (v) => ((b = v), draw()));
    draw();
  },

  'sum-loop': (el, kit) => {
    const { button, C, note, pick, row, small, svg } = kit, S = small(el), W = S ? 360 : 680, H = 218;
    const top = formula(el, S ? 26 : 30), g = svg(el, W, H, 'Four prices in a row. One after the other they are added to a total.'), under = row(el), more = row(el), say = note(el), x = [4, 2, 5, 3];
    const K = [{ t: 'x_{@}', f: (v) => v, max: 16, w: (v) => `${v}` }, { t: '2x_{@}', f: (v) => 2 * v, max: 32, w: (v) => `2 × ${v}` }, { t: 'x_{@}^2', f: (v) => v * v, max: 60, w: (v) => `${v} × ${v}` }];
    let k = 0, n = 1;
    const draw = () => {
      g.clear();
      const { t, f, max, w } = K[k], got = x.slice(0, n).map(f), sum = got.reduce((a, b) => a + b, 0), cw = S ? 74 : 92, gap = S ? 12 : 26, x0 = (W - 4 * cw - 3 * gap) / 2, on = n - 1;
      top(`\\sum_{${T('i')}=1}^{4} ${t.replace('@', T('i'))} ${n < 4 ? '' : `\\;=\\; ${sum}`}`);
      x.forEach((v, j) => {
        const X = x0 + j * (cw + gap), lit = j === on;
        g.rect(X, 8, cw, 58, { fill: lit ? C.teal : j < on ? '#d7f0ed' : C.wash, r: 10 });
        g.text(X + cw / 2, 45, w(v), { at: 'middle', size: k ? 18 : 24, bold: true, color: lit ? '#fff' : C.ink });
        g.text(X + cw / 2, 87, `seat ${j + 1}`, { at: 'middle', size: 13, color: lit ? C.teal : C.muted, bold: lit });
      });
      const L = S ? 14 : 60, wide = W - 2 * L, u = wide / max;
      g.text(L, 128, 'total so far', { size: 13, color: C.muted });
      g.rect(L, 138, wide, 40, { fill: C.wash, r: 6 });
      let at = 0;
      got.forEach((v, j) => {
        g.rect(L + at * u + 1, 138, v * u - 2, 40, { fill: j === on ? C.teal : C.tealSoft, r: 4 });
        g.text(L + (at + v / 2) * u, 164, String(v), { at: 'middle', size: 15, bold: true, color: j === on ? '#fff' : C.ink });
        at += v;
      });
      g.text(Math.max(L + at * u, L + 8), 204, String(sum), { at: at ? 'end' : 'middle', size: 20, bold: true });
      const term = f(x[on]);
      next.disabled = n > 3;
      say(n ? `<b>i is ${n}.</b> Look up seat ${n}: it is ${x[on]}. ${k === 1 ? `Twice that is ${term}. ` : k ? `Times itself is ${term}. ` : ''}Total so far: <b>${sum}</b>.${n > 3 ? ' That was the last seat. Stop.' : ''}` : 'Nothing is added yet. Press Next.');
    };
    const next = button(under, 'Next', () => ((n = Math.min(4, n + 1)), draw()));
    button(under, 'Start again', () => ((n = 0), draw()));
    pick(more, ['Add x<sub>i</sub>', 'Add 2 × x<sub>i</sub>', 'Add x<sub>i</sub> squared'].map((t) => `<span>${t}</span>`), (j) => ((k = j), draw()));
    draw();
  },

  'power-share': (el, kit) => {
    const { C, note, pick, row, slider, small, svg } = kit, S = small(el), W = S ? 360 : 680, H = 330;
    const g = svg(el, W, H, 'One bar for each hour. Each bar is twice as high as the one before it.'), under = row(el), more = row(el), say = note(el), ALIVE = 8.3e9;
    let base = 2, n = 5;
    const like = (v) => (v >= ALIVE ? 'more than everybody alive' : v > 1e9 ? 'more than a billion people' : v > 5e7 ? 'a large country' : v > 5e6 ? 'a very big city' : v > 6e5 ? 'a big city' : v > 3e4 ? 'a town' : v > 700 ? 'a small village' : v > 100 ? 'a big wedding' : v > 20 ? 'a school class' : v > 1 ? 'a few friends' : 'only you');
    const draw = () => {
      g.clear();
      const top = base ** n, L = 14, wide = W - 2 * L, step = Math.min(wide / (n + 1), 70), x0 = L + (wide - step * (n + 1)) / 2, floor = H - 46, tall = floor - 44, Y = (v) => floor - (v / top) * tall;
      g.line(L, floor, W - L, floor, { color: C.faint });
      for (let k = 0; k <= n; k++) {
        const h = (base ** k / top) * tall, x = x0 + k * step, last = k === n;
        g.rect(x + step * 0.12, floor - h, step * 0.76, h, { fill: last ? C.teal : '#b4b4bd', r: Math.min(5, h / 2) });
        if (step > 34 ? true : last || (k % 5 === 0 && n - k > (S ? 3 : 1))) g.text(x + step / 2, floor + 19, String(k), { at: 'middle', size: 13, color: last ? C.teal : C.muted, bold: last });
      }
      g.text(W / 2, H - 6, 'hours', { at: 'middle', size: 13, color: C.muted });
      if (top >= ALIVE) {
        g.line(L, Y(ALIVE), W - L, Y(ALIVE), { color: C.red, dash: '7 6' });
        tag(g, L, Y(ALIVE) + 22, 'everybody alive, about 8.3 billion', { color: C.red, bold: true });
      }
      const mid = x0 + (n + 0.5) * step, half = big(top).length * 5.8;
      tag(g, Math.min(mid, W - L - half), floor - tall - 14, big(top), { at: 'middle', size: 20, bold: true, color: C.teal });
      say(`After ${n} ${n === 1 ? 'hour' : 'hours'}: ${base}<sup>${n}</sup> = <b>${big(top)}</b>. That's ${like(top)}.`);
    };
    const hours = slider(under, { label: 'Hours', min: 0, max: 33, step: 1, value: 5 }, (v) => ((n = v), draw()));
    pick(more, ['Everybody sends it to 1', 'Everybody sends it to 2'], (k) => {
      base = 2 + k;
      hours.el.querySelector('input').max = k ? 21 : 33;
      hours.set(Math.min(n, k ? 21 : 33));
    });
    draw();
  },

  'power-e': (el, kit) => {
    const { axes, C, note, row, slider, small, svg } = kit, S = small(el), W = S ? 360 : 680, H = S ? 340 : 370, N = [1, 2, 3, 4, 6, 12, 26, 52, 365];
    const g = svg(el, W, H, 'Money growing over one year in steps. With more steps the staircase comes close to a smooth curve that ends at 2.718.'), under = row(el), say = note(el);
    const draw = (n) => {
      g.clear();
      const a = axes(g, { x: 44, y: 34, w: W - (S ? 122 : 150), h: H - 94, xs: [0, 1], ys: [1, 3], yt: [1, 1.5, 2, 2.5, 3], yl: 'dollars' });
      ['start', 'after 6 months', '1 year'].forEach((t, k) => g.text(a.X(k / 2), H - 40, t, { at: 'middle', size: 13, color: C.muted }));
      g.line(a.X(0), a.Y(Math.E), W - 74, a.Y(Math.E), { color: C.ink, dash: '6 6', w: 1.5 });
      tag(g, a.X(0) + 10, a.Y(Math.E) - 9, 'the ceiling: e = 2.718…', { bold: true });
      a.curve(Math.exp, { color: C.faint, w: 6, opacity: 0.45 });
      let d = `M${a.X(0)} ${a.Y(1)}`, m = 1;
      for (let k = 1; k <= n; k++) (d += `H${a.X(k / n)}`), (m *= 1 + 1 / n), (d += `V${a.Y(m)}`);
      g.path(d, { color: C.teal, w: 3 });
      g.circle(a.X(1), a.Y(m), 7, { fill: C.teal });
      tag(g, a.X(1) + 13, a.Y(m) + (n > 12 ? 14 : 5), m.toFixed(3), { bold: true, size: 17, color: C.teal });
      say(`Paid ${n === 1 ? 'once' : n === 2 ? 'twice' : `${n} times`} a year: you end with <b>${m.toFixed(3)}</b> dollars. Below the ceiling by ${(Math.E - m).toFixed(3)}.`);
    };
    slider(under, { label: 'Pieces', min: 0, max: N.length - 1, step: 1, value: 1, fmt: (k) => N[k] }, (k) => draw(N[k]));
    draw(2);
  },

  'log-steps': (el, kit) => {
    const { C, note, pick, row, slider, small, svg } = kit, S = small(el), W = S ? 360 : 680, H = 340, L = S ? 30 : 44, wide = W - 2 * L;
    const g = svg(el, W, H, 'Two rulers from small to ten billion. On the ordinary one everything small is squeezed into the left end. On the log one each step is ten times more.'), under = row(el), more = row(el), say = note(el);
    const known = [[30, ['a school', 'class', '30']], [5e4, ['a football', 'stadium', '50,000']], [1e7, ['a big', 'city', '10 million']], [8.3e9, ['people', 'alive', '8.3 billion']]];
    const B = [{ name: '10', b: 10, tick: 1 }, { name: '2', b: 2, tick: 3 }, { name: 'e', b: Math.E, tick: 2 }];
    const short = (p) => ['1', '10', '100', '1,000', '10,000', '100,000', '1 million', '10 million', '100 million', '1 billion', '10 billion'][p];
    let v = 3, k = 0;
    const draw = () => {
      g.clear();
      const val = 10 ** v, X1 = (q) => L + (q / 1e10) * wide, X2 = (q) => L + (Math.log10(q) / 10) * wide, y1 = 62, y2 = 216, { b, tick } = B[k], lg = Math.log(val) / Math.log(b);
      const bar = (y) => g.line(L, y, L + wide, y, { w: 3, color: C.ink });
      // the ordinary ruler
      g.text(L - (S ? 12 : 0), 18, 'An ordinary ruler', { bold: true });
      bar(y1);
      for (const q of S ? [0, 5, 10] : [0, 2, 4, 6, 8, 10]) g.line(X1(q * 1e9), y1, X1(q * 1e9), y1 + 9, { color: C.ink }), g.text(X1(q * 1e9), y1 + 26, q ? `${q} billion` : '0', { at: 'middle', size: 12, color: C.muted });
      for (const [q] of known) g.circle(X1(q), y1, 6, { fill: C.card, color: C.ink, w: 2.5 });
      tag(g, X1(0) + 14, y1 - 14, 'class, stadium, city', { size: 13, color: C.ink2 });
      tag(g, X1(8.3e9), y1 - 14, S ? 'all people' : 'people alive', { size: 13, color: C.ink2, at: 'middle' });
      // the log ruler
      g.text(L - (S ? 12 : 0), y2 - 86, 'A log ruler: each mark is “times ten”', { bold: true });
      bar(y2);
      g.line(X2(val), y2, X2(val), y2 + 70, { color: C.teal, w: 3 });
      for (let p = 0; p <= 10; p++) {
        const x = X2(10 ** p);
        g.line(x, y2, x, y2 + 9, { color: C.ink });
        if (p % 2 === 0 || (!S && p < 4)) short(p).split(S || p === 10 ? ' ' : '|').forEach((t, j) => tag(g, x, y2 + 26 + j * 14, t, { at: 'middle', size: 12, color: C.muted }));
      }
      for (const [q, w] of known) {
        w.forEach((t, j) => tag(g, Math.min(X2(q), W - 36), y2 - 46 + j * 15, t, { at: 'middle', size: 12.5, color: C.ink2, bold: j === 2 }));
        g.circle(X2(q), y2, 6, { fill: C.card, color: C.ink, w: 2.5 });
      }
      // the log itself, counted along the bottom
      const y3 = y2 + 70, whole = Math.abs(lg - Math.round(lg)) < 0.004, shown = num(lg, whole ? 0 : 2);
      g.line(L, y3, L + wide, y3, { w: 1.5, color: C.tealSoft });
      const most = 10 * Math.log(10) / Math.log(b);
      for (let q = 0; q <= most + 0.01; q += tick) {
        const x = L + (q / most) * wide;
        g.line(x, y3, x, y3 + 6, { color: C.teal, w: 1.5 });
        if (Math.abs(x - X2(val)) > (whole ? 15 : 27)) g.text(x, y3 + 21, String(q), { at: 'middle', size: 12, color: C.teal });
      }
      g.text(L - (S ? 12 : 0), y3 + 42, `log base ${B[k].name}: how many times ${B[k].name}?`, { size: 13, color: C.teal, bold: true });
      g.circle(X2(val), y3, 5, { fill: C.teal });
      g.circle(X2(val), y2, 8, { fill: C.teal });
      g.circle(X1(val), y1, 8, { fill: C.teal });
      tag(g, X2(val), y3 + 22, shown, { at: 'middle', size: 16, bold: true, color: C.teal });
      const nice = val < 1e4 ? big(val) : big(Number(val.toPrecision(3)));
      say(`The number is <b>${nice}</b>. From 1 that's ${shown} steps of “times ${B[k].name}”. ${k === 2 ? 'ln' : `log<sub>${B[k].name}</sub>`}(${nice}) ${whole ? '=' : '≈'} <b>${shown}</b>.`);
    };
    slider(under, { label: 'The number', min: 0, max: 9, step: 0.01, value: 3, fmt: () => '' }, (q) => ((v = q), draw()));
    pick(more, ['Base 10', 'Base 2', 'Base e'], (q) => ((k = q), draw()));
    draw();
  },

  'log-curve': (el, kit) => {
    const { axes, C, note, row, slider, small, svg } = kit, S = small(el), W = S ? 360 : 680, H = S ? 390 : 400;
    const g = svg(el, W, H, 'The curve of the natural log. It crosses zero at 1, and it falls steeply towards the left, where the number comes close to 0.'), under = row(el), say = note(el);
    const draw = (v) => {
      g.clear();
      const a = axes(g, { x: 44, y: 34, w: W - (S ? 60 : 80), h: H - 94, xs: [0, 3], ys: [-5, 2], xt: [0, 1, 2, 3], yt: [-4, -2, 0, 2], fmt: num, xl: 'the number x', yl: 'ln x' }), y = Math.log(v), col = y < 0 ? C.red : C.teal, by = a.Y(-4.55);
      g.el.prepend(g.rect(a.X(0), a.Y(2), a.X(1) - a.X(0), a.Y(-5) - a.Y(2), { fill: C.amberSoft, opacity: 0.45, r: 0 }));
      g.text(a.X(0.5), a.Y(1.5), 'chances:', { at: 'middle', size: 14, bold: true, color: '#92580a' }), g.text(a.X(0.5), a.Y(1.5) + 17, '0 to 1', { at: 'middle', size: 14, color: '#92580a' });
      a.curve(Math.log, { color: C.ink, w: 3, from: 0.0068 });
      if (Math.abs(y) > 0.03) g.line(a.X(v), a.Y(0), a.X(v), a.Y(y), { color: col, w: 5 });
      g.circle(a.X(v), a.Y(y), 8, { fill: col });
      tag(g, a.X(v) + 14, v > 2.1 ? a.Y(y) - 15 : Math.min(a.Y(y) + (y < 0 ? 10 : 24), by), `ln x = ${num(y, 2)}`, { bold: true, size: 17, color: col, at: v > 2.1 ? 'end' : 'start' });
      if (v < 0.35 || v > 1.4) tag(g, a.X(1) + 8, a.Y(0) + 19, 'ln 1 = 0', { size: 13, color: C.ink2 });
      g.circle(a.X(1), a.Y(0), 4);
      say(`ln(${num(v, 2)}) = <b>${num(y, 2)}</b>. ${y < -0.004 ? `Put a minus in front, and it's ${num(-y, 2)}.` : y < 0.004 ? 'You multiply zero times to get to 1.' : 'Above 1, the log is above zero.'}`);
    };
    slider(under, { label: 'The number x', min: 0.01, max: 3, step: 0.01, value: 0.1, fmt: (v) => num(v, 2) }, draw);
    draw(0.1);
  },

  'vec-square': (el, kit) => {
    const { C, note, row, slider, small, svg } = kit, S = small(el), W = S ? 360 : 680, H = S ? 660 : 400;
    const g = svg(el, W, H, 'A big square with a triangle in each corner. A tilted square is left in the middle.'), under = row(el), say = note(el);
    let a = 3, b = 4;
    const draw = () => {
      g.clear();
      const n = (v) => String(+v.toFixed(2)), L = S ? 300 : 310, x = S ? 34 : 40, y = 34, u = L / (a + b), A = a * u, area = a * a + b * b, c = Math.sqrt(area);
      g.path(`M${x + A} ${y}L${x + L} ${y + A}L${x + L - A} ${y + L}L${x} ${y + L - A}Z`, { fill: C.teal });
      for (const t of [[x, y, x + A, y, x, y + L - A], [x + L, y, x + L, y + A, x + A, y], [x + L, y + L, x + L - A, y + L, x + L, y + A], [x, y + L, x, y + L - A, x + L - A, y + L]]) g.path(`M${t[0]} ${t[1]}L${t[2]} ${t[3]}L${t[4]} ${t[5]}Z`, { fill: '#dcdce1', color: '#fff', w: 2 });
      g.path(`M${x} ${y}h${L}v${L}h${-L}Z`, { color: C.ink, w: 2 });
      const o = { at: 'middle', size: 15, bold: true };
      g.text(x + A / 2, y - 10, n(a), o), g.text(x + A + (L - A) / 2, y - 10, n(b), o);
      g.text(x - 16, y + (L - A) / 2 + 5, n(b), o), g.text(x - 16, y + L - A / 2 + 5, n(a), o);
      g.text(x + L / 2, y + L / 2 + 2, n(area), { ...o, size: 34, color: '#fff' });
      g.text(x + L / 2, y + L / 2 + 24, 'left in the middle', { at: 'middle', size: 13, color: '#fff' });
      // one slanted side is the way the bird flies
      const mx = x + (L - A) / 2, my = y + L - A / 2;
      g.line(x, y + L - A, x + L - A, y + L, { color: C.amber, w: 6 });
      g.text(mx + (A / L) * 34, my - ((L - A) / L) * 34 + 5, n(c), { ...o, size: 18, color: '#fff' });
      const X = S ? 34 : 400, w = S ? 292 : 256, Y = S ? 378 : 62, line = (k, t, v, q = {}) => (g.text(X, Y + k * 32, t, { size: 15, color: q.color || C.ink2, bold: q.bold }), g.text(X + w, Y + k * 32, v, { size: 17, mono: true, at: 'end', bold: q.bold, color: q.color }));
      line(0, `big square, ${n(a + b)} × ${n(a + b)}`, n((a + b) ** 2));
      line(1, `4 triangles, each ${n((a * b) / 2)}`, `− ${n(2 * a * b)}`);
      g.line(X, Y + 44, X + w, Y + 44, { color: C.ink, w: 1.5 });
      line(2.15, 'left in the middle', n(area), { color: C.teal, bold: true });
      // the same area as two small squares, one on each side of the triangle, at the scale of the big picture where there is room
      const q = Math.min(u, (S ? 118 : 150) / Math.max(a, b), 226 / (a + b)), sy = Y + (S ? 100 : 118), sq = (at, v) => (g.rect(at, sy, v * q, v * q, { fill: C.tealSoft, color: C.teal, w: 2, r: 0 }), g.text(at + (v * q) / 2, sy + (v * q) / 2 + 6, n(v * v), { at: 'middle', size: v * q > 40 ? 17 : 13, bold: true }), g.text(at + (v * q) / 2, sy + v * q + 18, `${n(v)} × ${n(v)}`, { at: 'middle', size: 13, color: C.ink2 }));
      sq(X, a), g.text(X + a * q + 16, sy + 28, '+', { at: 'middle', size: 20, bold: true }), sq(X + a * q + 32, b);
      g.text(X, sy + Math.max(a, b) * q + 48, `two small squares: ${n(a * a)} + ${n(b * b)} = ${n(area)}`, { size: 15, bold: true, color: C.teal });
      say(`Which number times itself is ${n(area)}? The bird flies along the orange side: ${Number.isInteger(c) ? '' : 'about '}<b>${n(c)}</b>.`);
    };
    slider(under, { label: 'East, a', min: 1, max: 6, step: 0.5, value: 3 }, (v) => ((a = v), draw()));
    slider(under, { label: 'North, b', min: 1, max: 6, step: 0.5, value: 4 }, (v) => ((b = v), draw()));
    draw();
  },

  'vec-add': (el, kit) => {
    const { C, note, pick, row, small, svg } = kit, S = small(el), W = S ? 360 : 680, H = S ? 368 : 430;
    const g = svg(el, W, H, 'A street grid with three arrows. The third arrow goes from the start to the end in one go.'), hold = grab(g), under = row(el), say = note(el);
    const u = S ? 27.5 : 32, cx = W / 2, cy = H / 2 + 4, X = (v) => cx + v * u, Y = (v) => cy - v * u, snap = (x, y) => [clamp(Math.round((x - cx) / u), -6, 6), clamp(Math.round((cy - y) / u), -6, 6)];
    // p is the tip of a, q the place where the walk ends. Both ways of drawing use the same two places.
    let p = [3, 4], q = [1, 5], way = 0;
    const name = (a, b, t, color, side) => {
      const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = (dy / l) * side, ny = (-dx / l) * side, half = t.length * 3.9, r = half * Math.abs(nx) + 8 * Math.abs(ny) + 9;
      tag(g, clamp(X(mx) + nx * r, half + 4, W - half - 4), clamp(Y(my) - ny * r + 5, 14, H - 6), t, { at: 'middle', bold: true, color });
    };
    const draw = () => {
      g.clear();
      for (let k = -6; k <= 6; k++) g.line(X(k), Y(-6), X(k), Y(6), { color: C.line, w: k ? 1 : 2 }), g.line(X(-6), Y(k), X(6), Y(k), { color: C.line, w: k ? 1 : 2 });
      tag(g, X(6), Y(0) - 7, 'east', { size: 12, color: C.muted, at: 'end' });
      tag(g, X(0), Y(6) - 5, 'north', { size: 12, color: C.muted, at: 'middle' });
      const o = [0, 0], d = [q[0] - p[0], q[1] - p[1]], go = (a, b, color, w) => (a[0] !== b[0] || a[1] !== b[1]) && g.arrow(X(a[0]), Y(a[1]), X(b[0]), Y(b[1]), { color, w, head: 14 }), turn = p[0] * q[1] - p[1] * q[0] < 0 ? -1 : 1;
      const third = way ? [p, q] : [o, q], second = way ? [o, q] : [p, q];
      go(o, p, C.ink, 3.5), go(...second, C.blue, 3.5), go(...third, C.teal, 5);
      g.circle(X(0), Y(0), 6);
      const v = way ? d : q, b = way ? q : d;
      if (p[0] || p[1]) name(o, p, `a ${list(p)}`, C.ink, turn);
      if (b[0] || b[1]) name(...second, `b ${list(b)}`, C.blue, way ? -turn : turn);
      if (v[0] || v[1]) name(...third, `${way ? 'b − a' : 'a + b'} ${list(v)}`, C.teal, way ? turn : -turn);
      const near = (p[0] || p[1] || q[0] || q[1]) && p[1] <= 0 && q[1] <= 0 || (!way && p[0] >= 0 && q[0] < 0 && q[1] < 0);
      tag(g, X(0) - 10, Y(0) + (near ? -10 : 20), 'home', { at: 'end', size: 13, color: C.ink2 });
      const inside = (z) => z.map((k) => clamp(k, -6, 6));
      hold('q', X(q[0]), Y(q[1]), 'Tip of the blue arrow', (x, y) => ((q = snap(x, y)), draw()), (x, y) => ((q = inside([q[0] + x, q[1] + y])), draw()));
      const both = (z) => { const m = z.map((k, j) => clamp(k, Math.max(-6, -6 + (way ? 0 : -d[j])), Math.min(6, 6 - (way ? 0 : d[j])))); if (!way) q = [m[0] + d[0], m[1] + d[1]]; p = m; draw(); };
      hold('p', X(p[0]), Y(p[1]), 'Tip of the black arrow', (x, y) => both(snap(x, y)), (x, y) => both([p[0] + x, p[1] + y]));
      const seat = (k, s) => `${num(way ? b[k] : p[k])} ${s} ${(way ? p[k] : b[k]) < 0 ? `(${num(way ? p[k] : b[k])})` : num(way ? p[k] : b[k])} = <b>${num(v[k])}</b>`, len = Math.hypot(...v);
      say(`East: ${seat(0, way ? '−' : '+')}. North: ${seat(1, way ? '−' : '+')}. The teal arrow is ${num(len, Number.isInteger(len) ? 0 : 2)} long.`);
    };
    pick(under, ['a + b: walk, then walk again', 'b − a: from a to b'], (k) => ((way = k), draw()));
    draw();
  },

  'dot-shadow': (el, kit) => {
    const { C, note, row, slider, small, svg } = kit, S = small(el), W = S ? 360 : 680, H = S ? 330 : 380, u = S ? 28 : 33, cx = W / 2, cy = H / 2;
    const g = svg(el, W, H, 'Two arrows from one point. The blue one throws a shadow on the line of the black one.'), hold = grab(g), under = row(el), say = note(el);
    let b = [3, 4], turn = 0;
    const spin = ([x, y], t = turn) => { const r = (t * Math.PI) / 180; return [x * Math.cos(r) - y * Math.sin(r), x * Math.sin(r) + y * Math.cos(r)]; }, P = (v) => { const [x, y] = spin(v); return [cx + x * u, cy - y * u]; };
    const put = (v) => {
      let q = v.map((k) => Math.round(k * 2) / 2);
      const l = Math.hypot(...q);
      if (l > 5) q = q.map((k) => Math.trunc((k * 10) / l) / 2);
      if (Math.hypot(...q) >= 1) b = q;
      draw();
    };
    const draw = () => {
      g.clear();
      const nx = Math.floor(cx / u), ny = Math.floor(cy / u), A = [5, 0], s = b[0], col = s < 0 ? C.red : C.teal, ang = Math.abs((Math.atan2(b[1], b[0]) * 180) / Math.PI), side = b[1] < 0 ? 1 : -1;
      for (let k = -nx; k <= nx; k++) g.line(cx + k * u, cy - ny * u, cx + k * u, cy + ny * u, { color: C.line, w: 1 });
      for (let k = -ny; k <= ny; k++) g.line(cx - nx * u, cy + k * u, cx + nx * u, cy + k * u, { color: C.line, w: 1 });
      g.line(...P([-5.4, 0]), ...P([5.4, 0]), { color: C.faint, w: 1.5, dash: '4 6' });
      const [[x1, y1], [x2, y2]] = [P([0, 0]), P([s, 0])];
      g.add('line', { x1, y1, x2, y2, stroke: s < 0 ? C.redSoft : C.tealSoft, 'stroke-width': 18 });
      if (Math.abs(b[1]) > 0.1) g.line(...P(b), ...P([s, 0]), { color: C.muted, dash: '5 5' });
      if (ang > 4) {
        let d = '';
        for (let k = 0; k <= 30; k++) { const t = ((ang * k) / 30) * (b[1] < 0 ? -1 : 1); d += `${k ? 'L' : 'M'}${P(spin([0.9, 0], t)).join(' ')}`; }
        g.path(d, { color: C.amber, w: 2 });
        const [x, y] = P(spin([1.55, 0], (ang / 2) * (b[1] < 0 ? -1 : 1)));
        tag(g, x, y + 5, `${Math.round(ang)}°`, { at: 'middle', size: 13, color: C.amber, bold: true });
      }
      g.arrow(...P([0, 0]), ...P(A), { w: 3.5, head: 14 });
      g.arrow(...P([0, 0]), ...P(b), { w: 3.5, head: 14, color: C.blue });
      const put1 = (v, t, o) => { const [x, y] = P(v), h = t.length * 3.8; tag(g, clamp(x, h + 4, W - h - 4), clamp(y + 5, 14, H - 6), t, { at: 'middle', bold: true, ...o }); };
      const l = Math.hypot(...b), whole = (v) => list(spin(v), turn % 360 || v.some((k) => k % 1) ? 1 : 0);
      put1([4.9, side * 1.05], `a ${whole(A)}`, { size: 15 });
      put1(b[0] > 0 && Math.abs(b[1]) < 0.3 ? [b[0], -side * 0.95] : [b[0] * (1 + 0.85 / l), b[1] * (1 + 0.85 / l)], `b ${whole(b)}`, { size: 15, color: C.blue });
      put1([Math.min(s / 2, 1.8), side * (0.75 + 0.95 * Math.abs(Math.sin((turn * Math.PI) / 180)))], s ? `shadow ${num(s, 1)}` : 'no shadow', { color: col });
      hold('b', ...P(b), 'Tip of the blue arrow', (x, y) => put(spin([(x - cx) / u, (cy - y) / u], -turn)), (x, y) => put([b[0] + x / 2, b[1] + y / 2]));
      const a2 = spin(A), b2 = spin(b), dp = turn % 360 ? 2 : 1, par = (v) => (v < -0.004 ? `(${num(v, dp)})` : num(v, dp));
      say(`Seat by seat: ${par(a2[0])} × ${par(b2[0])} + ${par(a2[1])} × ${par(b2[1])} = <b>${num(5 * s, 1)}</b><br>Length of a times shadow: 5 × ${s < 0 ? `(${num(s, 1)})` : num(s, 1)} = <b>${num(5 * s, 1)}</b>`);
    };
    slider(under, { label: 'Turn both arrows', min: 0, max: 360, step: 1, value: 0, fmt: (v) => `${v}°` }, (v) => ((turn = v), draw()));
    draw();
  },

  'dot-cos': (el, kit) => {
    const { button, C, note, row, slider, small, svg } = kit, S = small(el), W = S ? 360 : 680, H = S ? 226 : 316, R = S ? 140 : 230, cx = W / 2, cy = H - 48;
    const g = svg(el, W, H, 'An arrow of length 1 turning in half a circle, and the shadow it throws on the ground.'), under = row(el), more = row(el), say = note(el);
    const draw = (deg) => {
      g.clear();
      const t = (deg * Math.PI) / 180, c = Math.cos(t), x = cx + R * c, y = cy - R * Math.sin(t), col = c < -0.004 ? C.red : C.teal, o = { at: 'middle', bold: true, size: 15 }, sixty = deg === 60, flat = Math.abs(c) < 0.004;
      g.path(`M${cx - R} ${cy}A${R} ${R} 0 0 1 ${cx + R} ${cy}`, { color: C.line, w: 2 });
      if (sixty) g.path(`M${cx} ${cy}L${cx + R} ${cy}L${x} ${y}Z`, { fill: C.wash, color: C.faint, w: 3 });
      g.line(cx - R - 12, cy, cx + R + 12, cy, { color: C.faint });
      for (const [q, w] of [[-1, '−1'], [0, '0'], [1, '1']]) g.line(cx + q * R, cy - 4, cx + q * R, cy + 4, { color: C.faint }), g.text(cx + q * R, cy + 24, w, { at: 'middle', size: 13, color: C.muted });
      if (!flat) g.line(cx, cy, x, cy, { color: col, w: 11 });
      if (deg > 3 && deg < 177) g.line(x, y, x, cy, { color: C.muted, dash: '5 5' });
      g.arrow(cx, cy, x, y, { color: C.blue, w: 4, head: 14 });
      if (sixty) tag(g, cx + R * 0.75 + 18, cy - R * 0.433, '1', { ...o, color: C.muted });
      const side = c < 0 ? 1 : -1;
      if (deg > 12 && deg < 168) tag(g, cx + (R / 2) * c + side * 17 * Math.sin(t), cy - (R / 2) * Math.sin(t) - 8, '1', { ...o, color: C.blue });
      if (deg > 14) { const r = 34, m = t / 2; g.path(`M${cx + r} ${cy}A${r} ${r} 0 0 0 ${cx + r * Math.cos(t)} ${cy - r * Math.sin(t)}`, { color: C.amber, w: 2 }); tag(g, cx + 56 * Math.cos(m), cy - 56 * Math.sin(m) + 4, `${deg}°`, { at: 'middle', size: 14, bold: true, color: '#92580a' }); }
      g.text(clamp(flat ? cx : (cx + x) / 2, 62, W - 62), cy + 41, flat ? 'no shadow: 0' : `shadow ${num(c, 2)}`, { ...o, color: col });
      say(`An arrow of length 1, at ${deg} degrees. Its shadow is <b>${num(c, 2)}</b>. That's cos ${deg}°.${sixty ? ' Exactly half of the ground side.' : ''}`);
    };
    const s = slider(under, { label: 'Angle', min: 0, max: 180, step: 1, value: 60, fmt: (v) => `${v}°` }, draw);
    for (const v of [0, 60, 90, 120, 180]) button(more, `${v}°`, () => s.set(v));
    draw(60);
  },

  'matrix-mul': (el, kit) => {
    const { button, C, dice, matrix, note, row, small, svg } = kit, S = small(el), W = S ? 360 : 680, H = S ? 372 : 238;
    const g = svg(el, W, H, 'A table of orders times a table of prices gives a table of bills. One row meets one column.'), under = row(el), say = note(el), P = [[1, 2], [2, 1], [4, 3]], food = ['tea', 'samosa', 'cake'], who = ['Asha', 'Ben'], r = dice(5);
    let X = [[2, 1, 0], [1, 0, 2]], at = 0;
    const draw = () => {
      g.clear();
      const i = at >> 1, j = at % 2, A = X.map((q) => [0, 1].map((c) => q.reduce((t, v, k) => t + v * P[k][c], 0))), cw = S ? 46 : 52, ch = 42, size = 18, soft = '#d7f0ed', blue = '#e0eafe';
      const x1 = S ? 50 : 50, y1 = S ? 60 : 62, x2 = S ? 212 : 266, y2 = S ? 39 : 41, x3 = S ? 128 : 530, y3 = S ? 252 : 62;
      const head = (x, y, w, c, t, lit, color) => g.text(x + (c + 0.5) * w, y - 9, t, { at: 'middle', size: 13, color: lit ? color : C.muted, bold: lit });
      food.forEach((t, k) => head(x1, y1, cw, k, t));
      ['café P', 'café Q'].forEach((t, k) => (head(x2, y2, cw + 4, k, t, k === j, C.blue), head(x3, y3, cw + 4, k, t, k === j, C.blue)));
      who.forEach((t, k) => { for (const [x, y] of [[x1, y1], [x3, y3]]) g.text(x - 8, y + (k + 0.5) * ch + 5, t, { at: 'end', size: 14, color: k === i ? C.teal : C.muted, bold: k === i }); });
      matrix(g, x1, y1, X, { cw, ch, size, on: (a) => (a === i ? { fill: soft, color: C.teal, bold: true } : {}) });
      matrix(g, x2, y2, P, { cw: cw + 4, ch, size, on: (a, b) => (b === j ? { fill: blue, color: C.blue, bold: true } : {}) });
      matrix(g, x3, y3, A, { cw: cw + 4, ch, size, on: (a, b) => (a === i && b === j ? { fill: C.ink, color: '#fff', bold: true } : { fill: C.wash }) });
      if (!S) food.forEach((t, k) => g.text(x2 + 2 * (cw + 4) + 7, y2 + (k + 0.5) * ch + 5, t, { size: 12, color: C.muted }));
      A.flat().forEach((v, k) => {
        const hit = g.rect(x3 + (k % 2) * (cw + 4), y3 + (k >> 1) * ch, cw + 4, ch, { fill: 'transparent' });
        hit.style.cursor = 'pointer';
        hit.onclick = () => ((at = k), draw());
      });
      g.text(S ? 56 : 456, y3 + ch + 6, '=', { at: 'middle', size: 22, color: C.muted });
      const shape = (x, y, parts) => rich(g, x, y, parts, { at: 'middle', size: 13, mono: true, color: C.muted }), m = { color: '#92580a', bold: true }, low = S ? y2 + 3 * ch + 22 : y2 + 3 * ch + 24;
      shape(x1 + 1.5 * cw, low, ['2 × ', ['3', m]]), shape(x2 + cw + 4, low, [['3', m], ' × 2']), shape(x3 + cw + 4, S ? y3 + 2 * ch + 22 : low, ['2 × 2']);
      const a = x1 + 1.5 * cw + 16, b = x2 + cw - 12;
      g.path(`M${a} ${low + 7}V${low + 13}H${b}V${low + 7}`, { color: '#d97706', w: 1.5 });
      g.text((a + b) / 2, low + 29, 'must match', { at: 'middle', size: 12, color: '#92580a' });
      const c = (v, k) => `<b style="color:${k}">${v}</b>`;
      say(`${who[i]} at café ${'PQ'[j]}: ${food.map((f, k) => `${c(X[i][k], TEAL)} × ${c(P[k][j], BLUE)}`).join(' + ')} = <b>${A[i][j]}</b>`);
    };
    button(under, 'Next number', () => ((at = (at + 1) % 4), draw()));
    button(under, 'New orders', () => ((X = X.map((q) => q.map(() => Math.floor(r() * 4)))), draw()));
    draw();
  },

  'matrix-move': (el, kit) => {
    const { button, C, matrix, note, play, row, slider, small, svg } = kit, S = small(el), W = S ? 360 : 680, H = S ? 430 : 400;
    const g = svg(el, W, H, 'A grid, and the same grid after a matrix has moved it. A letter F shows if it was turned or flipped.'), acts = row(el), knobs = row(el), say = note(el);
    const u = S ? 44 : 62, cx = S ? 180 : 420, cy = S ? 270 : 200, box = [S ? 14 : 200, S ? 110 : 10, S ? 332 : 460, S ? 316 : 380];
    let M = [0, -1, 1, 0], stop;
    const F = [[0.4, 0.3], [0.4, 1.9], [1.5, 1.9], [1.5, 1.5], [0.8, 1.5], [0.8, 1.25], [1.25, 1.25], [1.25, 0.85], [0.8, 0.85], [0.8, 0.3]].map(([x, y]) => [0.38 + x * 0.85, 0.3 + y * 0.85]);
    const clip = g.add('clipPath', { id: 'mm-box' });
    clip.append(kit.node('rect', { x: box[0], y: box[1], width: box[2], height: box[3], rx: 8 }));
    const pic = g.group({ 'clip-path': 'url(#mm-box)' }), top = g.group();
    const draw = () => {
      pic.clear(), top.clear();
      const [a, b, c, d] = M, go = ([x, y]) => [cx + (a * x + b * y) * u, cy - (c * x + d * y) * u], raw = ([x, y]) => [cx + x * u, cy - y * u], shape = (f) => `M${F.map((p) => f(p).map((v) => v.toFixed(1)).join(' ')).join('L')}Z`;
      pic.rect(...box, { fill: '#fafafa', r: 8 });
      for (let k = -7; k <= 7; k++) for (const [p, q] of [[[k, -7], [k, 7]], [[-7, k], [7, k]]]) pic.line(...raw(p), ...raw(q), { color: C.line, w: 1 });
      for (let k = -8; k <= 8; k++) for (const [p, q] of [[[k, -8], [k, 8]], [[-8, k], [8, k]]]) pic.line(...go(p), ...go(q), { color: C.blueSoft, w: k ? 1.5 : 3 });
      pic.path(shape(raw), { fill: '#d4d4d8', opacity: 0.8 });
      pic.path(shape(go), { fill: C.teal, color: C.teal, w: 2, opacity: 0.9 });
      for (const p of [[1, 0], [0, 1]]) if (Math.hypot(go(p)[0] - raw(p)[0], go(p)[1] - raw(p)[1]) > 24) pic.arrow(cx, cy, ...raw(p), { color: C.muted, w: 2, dash: '4 4', head: 9 });
      const e = go([1, 0]), n = go([0, 1]), o = [cx, cy], far = (p) => Math.hypot(p[0] - cx, p[1] - cy) > 6;
      if (far(e)) pic.arrow(...o, ...e, { color: C.amber, w: 4, head: 12 });
      if (far(n)) pic.arrow(...o, ...n, { color: C.blue, w: 4, head: 12 });
      pic.circle(cx, cy, 4);
      const lab = (p, t, color, q) => { const l = Math.hypot(p[0] - cx, p[1] - cy) || 1; tag(pic, p[0] + ((p[0] - cx) / l) * 40, p[1] + ((p[1] - cy) / l) * 15 + 5 + q, t, { at: 'middle', bold: true, color, size: 13 }); }, close = Math.hypot(e[0] - n[0], e[1] - n[1]) < 46 ? (e[1] < n[1] ? -9 : 9) : 0;
      if (far(e)) lab(e, 'new east', '#92580a', close);
      if (far(n)) lab(n, 'new north', C.blue, -close);
      const cw = S ? 58 : 62, mx = S ? 34 : 34, my = S ? 30 : 60;
      matrix(top, mx, my, [[a, b], [c, d]], { cw, ch: S ? 32 : 40, size: 17, fmt: (v) => num(v, 1), on: (i, j) => ({ color: j ? C.blue : '#92580a', bold: true, fill: j ? '#e0eafe' : '#fdeccc' }) });
      top.text(mx + cw / 2, my - 10, 'east', { at: 'middle', size: 13, color: '#92580a' }), top.text(mx + cw * 1.5, my - 10, 'north', { at: 'middle', size: 13, color: C.blue });
      const [lx, ly] = S ? [186, 50] : [34, 190];
      top.rect(lx, ly - 11, 14, 14, { fill: '#d4d4d8', r: 3 }), top.text(lx + 22, ly + 1, 'before', { size: 14, color: C.ink2 });
      top.rect(lx, ly + 15, 14, 14, { fill: C.teal, r: 3 }), top.text(lx + 22, ly + 27, 'after', { size: 14, color: C.ink2 });
      const flat = Math.abs(a * d - b * c) < 0.005;
      say(`First column, where east goes: <b>${list([a, c], 1)}</b>. Second column, where north goes: <b>${list([b, d], 1)}</b>.${flat ? ' Everything is squashed onto one line, and nothing can undo that.' : ''}`);
    };
    const bars = [];
    const set = (to) => {
      stop?.();
      const from = [...M];
      stop = play(700, (k) => { M = from.map((v, j) => mix(v, to[j], k)); draw(); }, () => bars.forEach((b, j) => ((b.el.querySelector('input').value = to[j]), (b.el.querySelector('output').textContent = num(to[j], 1)))));
    };
    for (const [t, m] of [['Do nothing', [1, 0, 0, 1]], ['Quarter turn', [0, -1, 1, 0]], ['Half turn', [-1, 0, 0, -1]], ['Stretch', [2, 0, 0, 1]], ['Lean', [1, 1, 0, 1]], ['Flip', [-1, 0, 0, 1]], ['Squash flat', [1, 1, 0.5, 0.5]]]) button(acts, t, () => set(m));
    ['a, top left', 'b, top right', 'c, bottom left', 'd, bottom right'].forEach((label, j) => bars.push(slider(knobs, { label, min: -2, max: 2, step: 0.1, value: M[j], fmt: (v) => num(v, 1) }, (v) => (stop?.(), (M = M.map((q, k) => (k === j ? v : q))), draw()))));
    draw();
    return () => stop?.();
  },

  'deriv-speed': (el, kit) => {
    const { axes, C, note, row, slider, small, svg } = kit, S = small(el), W = S ? 360 : 680, H = S ? 460 : 480;
    const g = svg(el, W, H, 'The way of the scooter as a curve, a line through two moments, and below it the average speed closing in on 6.'), under = row(el), say = note(el), f = (t) => t * t, seen = [];
    // The slider moves in powers of ten and jumps over zero.
    const step = (s) => (s < 0 ? -1 : 1) * 10 ** (-3 * (1 - Math.abs(s)));
    const draw = (h) => {
      g.clear();
      const a = axes(g, { x: 44, y: 34, w: W - (S ? 60 : 80), h: S ? 250 : 270, xs: [0, 5], ys: [0, 25], xt: [0, 1, 2, 3, 4, 5], yt: [5, 10, 15, 20, 25], xl: 'seconds', yl: 'metres' }), t = 3 + h, v = (f(t) - 9) / h;
      a.curve(f, { w: 3 });
      a.curve((x) => 9 + v * (x - 3), { color: C.teal, w: 2.5 });
      if (Math.abs(h) > 0.3) {
        const o = { color: C.muted, dash: '5 5' };
        g.line(a.X(3), a.Y(9), a.X(t), a.Y(9), o), g.line(a.X(t), a.Y(9), a.X(t), a.Y(f(t)), o);
        tag(g, a.X(3 + h / 2), a.Y(9) + (h > 0 ? 19 : -9), 'time', { at: 'middle', size: 13, color: C.ink2 });
        tag(g, a.X(t) + (h > 0 ? 8 : -8), a.Y((9 + f(t)) / 2) + 5, 'metres', { size: 13, color: C.ink2, at: h > 0 ? 'start' : 'end' });
      }
      g.circle(a.X(t), a.Y(f(t)), 7, { fill: C.teal });
      g.circle(a.X(3), a.Y(9), 7);
      tag(g, a.X(3) + (h > 0 ? -12 : 14), a.Y(9) + (h > 0 ? -8 : 20), '3 seconds', { at: h > 0 ? 'end' : 'start', bold: true });
      const L = S ? 22 : 44, w = W - 2 * L, y = H - 48, X = (q) => L + ((q - 4.8) / 2.4) * w;
      g.text(L, y - 44, 'average speed', { size: 14, bold: true });
      g.line(L, y, L + w, y, { w: 2.5 });
      for (const q of [5, 5.5, 6, 6.5, 7]) g.line(X(q), y - 5, X(q), y + 5, { w: 2 }), g.text(X(q), y + 26, String(q), { at: 'middle', size: 14, bold: q === 6, color: q === 6 ? C.ink : C.muted });
      if (!seen.some((q) => Math.abs(q - v) < 0.02)) seen.push(v);
      for (const q of seen) g.line(X(q), y - 13, X(q), y - 3, { color: C.tealSoft, w: 2.5 });
      g.circle(X(v), y, 9, { fill: C.teal });
      tag(g, clamp(X(v), L + 24, W - 30), y - 17, v.toFixed(3), { at: 'middle', bold: true, size: 16, color: C.teal });
      const n = (q) => +q.toFixed(3);
      say(`From ${h > 0 ? 3 : n(t)} to ${h > 0 ? n(t) : 3} seconds: ${n(Math.abs(f(t) - 9))} metres in ${n(Math.abs(h))} ${Math.abs(h) > 0.9995 ? 'second' : 'seconds'}. Speed <b>${v.toFixed(3)}</b>.`);
    };
    slider(under, { label: 'Stretch h', min: -1, max: 1, step: 0.01, value: 1, fmt: (s) => `${s < 0 ? '−' : '+'}${Math.abs(step(s)).toFixed(3)} s` }, (s) => draw(step(s)));
    draw(1);
  },

  'deriv-square': (el, kit) => {
    const { C, note, row, slider, small, svg } = kit, S = small(el), W = S ? 360 : 680, H = S ? 500 : 340;
    const g = svg(el, W, H, 'A square of side t that grows by h. The new part is two strips and one small corner.'), under = row(el), say = note(el);
    const draw = (h) => {
      g.clear();
      const u = S ? 68 : 70, x = S ? 44 : 50, y = 30 + u, L = 3 * u, d = h * u, o = { at: 'middle', size: 15, bold: true };
      g.rect(x, y, L, L, { fill: '#dcdce1', r: 0 });
      g.rect(x, y - d, L, d, { fill: C.teal, r: 0 }), g.rect(x + L, y, d, L, { fill: C.teal, r: 0 }), g.rect(x + L, y - d, d, d, { fill: C.red, r: 0 });
      g.text(x + L / 2, y + L / 2 + 6, 't × t', { ...o, size: 20 });
      if (h > 0.34) g.text(x + L / 2, y - d / 2 + 5, 't × h', { ...o, color: '#fff' }), g.text(x + L + d / 2, y + L / 2 + 5, h > 0.7 ? 't × h' : '', { ...o, color: '#fff' });
      if (h <= 0.34) tag(g, x + L / 2, y - d - 9, 't × h', { ...o, color: C.teal });
      if (h <= 0.7) tag(g, x + L + d + 8, y + L / 2 + 5, 't × h', { ...o, color: C.teal, at: 'start' });
      if (h > 0.7) g.text(x + L + d / 2, y - d / 2 + 5, 'h × h', { ...o, color: '#fff' });
      else tag(g, x + L + d + 8, y - d - 4, 'h × h', { ...o, color: C.red, at: 'start' });
      g.text(x + L / 2, y + L + 22, 't = 3', { ...o, color: C.ink2 });
      if (h > 0.15) g.text(x + L + d / 2, y + L + 22, 'h', { ...o, color: C.ink2 });
      const X = S ? 30 : 372, w = S ? 300 : 280, Y = S ? 362 : 88, k = w / 7;
      g.text(X, Y, 'New area', { bold: true });
      rich(g, X, Y + 25, [['2 strips', { color: C.teal, bold: true }], ` ${(6 * h).toFixed(2)}   +   `, ['corner', { color: C.red, bold: true }], ` ${+(h * h).toFixed(4)}`], { size: 15 });
      g.text(X, Y + 66, 'Divided by h', { bold: true });
      g.rect(X, Y + 78, 6 * k, 36, { fill: C.teal, r: 0 }), g.rect(X + 6 * k, Y + 78, h * k, 36, { fill: C.red, r: 0 });
      g.text(X + 3 * k, Y + 102, '2t = 6', { ...o, size: 17, color: '#fff' });
      tag(g, X + (6 + h) * k, Y + 134, `+ h = ${h.toFixed(2)}`, { at: 'end', size: 14, bold: true, color: C.red });
      say(`h = ${h.toFixed(2)}: the strips are ${(6 * h).toFixed(2)}, the corner is ${+(h * h).toFixed(4)}. Divided by h: <b>${(6 + h).toFixed(2)}</b>.`);
    };
    slider(under, { label: 'h', min: 0.01, max: 1, step: 0.01, value: 1, fmt: (v) => v.toFixed(2) }, draw);
    draw(1);
  },

  'power-cube': (el, kit) => {
    const { C, note, row, slider, small, svg } = kit, S = small(el), W = S ? 360 : 680, H = S ? 580 : 360;
    const g = svg(el, W, H, 'A cube that has grown a little on three sides. The new ice is three plates, three rods and one small corner.'), under = row(el), say = note(el), t = 2, plates = 3 * t * t;
    const draw = (h) => {
      g.clear();
      const k = S ? 54 : 57, cx = 180, cy = S ? 176 : 182, G = t + h, P = (x, y, z) => `${(cx + (x - y) * 0.866 * k).toFixed(1)} ${(cy + ((x + y) / 2 - z) * k).toFixed(1)}`;
      const cut = [[0, t], [t, G]], shade = [[C.teal, C.blue, C.red], ['#0b7a70', '#1d4fd0', '#b91c1c'], ['#2aa89c', '#4b7df0', '#e24a4a']];
      // three faces that can be seen; on each the old length and the new bit, both ways
      [(a, b) => P(a, b, G), (a, b) => P(G, a, b), (a, b) => P(a, G, b)].forEach((at, f) => cut.forEach(([a0, a1], i) => cut.forEach(([b0, b1], j) => g.path(`M${at(a0, b0)}L${at(a1, b0)}L${at(a1, b1)}L${at(a0, b1)}Z`, { fill: shade[f][i + j], color: '#fff', w: h > 0.12 ? 1.5 : 0.4 }))));
      const [mx, my] = P(t / 2, t / 2, G).split(' ').map(Number);
      g.text(mx, my + 6, 't × t', { at: 'middle', size: 17, bold: true, color: '#fff' });
      const X = S ? 30 : 372, w = S ? 300 : 280, Y = S ? 368 : 70, n = (v) => v.toFixed(h < 0.1 ? 4 : 2);
      g.text(X, Y, 'New ice', { bold: true });
      [['3 plates, t × t × h', plates * h, C.teal], ['3 rods, t × h × h', 3 * t * h * h, C.blue], ['1 corner, h × h × h', h ** 3, C.red]].forEach(([s, v, c], j) => (g.text(X, Y + 28 + j * 26, s, { size: 15, bold: true, color: c }), g.text(X + w, Y + 28 + j * 26, h < 0.1 && j === 2 ? v.toFixed(6) : n(v), { size: 15, mono: true, at: 'end', color: c })));
      const rods = 3 * t * h, u = w / (plates + 3 * t + 1), y = Y + 132;
      g.text(X, y - 12, 'Divided by h', { bold: true });
      g.rect(X, y, plates * u, 36, { fill: C.teal, r: 0 }), g.rect(X + plates * u, y, rods * u, 36, { fill: C.blue, r: 0 }), g.rect(X + (plates + rods) * u, y, h * h * u, 36, { fill: C.red, r: 0 });
      g.text(X + (plates / 2) * u, y + 24, `3 × t × t = ${plates}`, { at: 'middle', size: 16, bold: true, color: '#fff' });
      tag(g, X + w, y + 58, `+ ${(rods + h * h).toFixed(2)}`, { at: 'end', bold: true, color: C.blue });
      say(`t = ${t}, h = ${h.toFixed(2)}. Divided by h, the new ice is <b>${(plates + rods + h * h).toFixed(2)}</b>. It closes in on ${plates}: 3 plates, each ${t} × ${t}.`);
    };
    slider(under, { label: 'h', min: 0.01, max: 1, step: 0.01, value: 1, fmt: (v) => v.toFixed(2) }, draw);
    draw(1);
  },

  'rules-product': (el, kit) => {
    const { button, C, note, row, slider, small, svg } = kit, S = small(el), W = S ? 360 : 680, H = S ? 420 : 330;
    const g = svg(el, W, H, 'A rectangle that grows on two sides: a strip on the side, a strip on top and a small corner.'), under = row(el), more = row(el), say = note(el);
    let a = 0.5, b = 0.5;
    const n = (v) => String(+v.toFixed(6));
    const draw = (before) => {
      g.clear();
      const u = S ? 56 : 66, x = S ? 46 : 56, y = 26 + u, w = 4 * u, h = 3 * u, da = a * u, db = b * u, o = { at: 'middle', size: 15, bold: true };
      g.rect(x, y, w, h, { fill: '#dcdce1', r: 0 });
      g.rect(x + w, y, Math.max(1, da), h, { fill: C.teal, r: 0 }), g.rect(x, y - Math.max(1, db), w, Math.max(1, db), { fill: C.blue, r: 0 }), g.rect(x + w, y - db, da, db, { fill: C.red, r: 0 });
      g.text(x + w / 2, y + h / 2 + 6, 'f × g = 12', { ...o, size: 19 });
      if (b > 0.36) g.text(x + w / 2, y - db / 2 + 5, 'f × b', { ...o, color: '#fff' });
      else tag(g, x + w / 2, y - db - 8, 'f × b', { ...o, color: C.blue });
      if (a > 0.75) g.text(x + w + da / 2, y + h / 2 + 5, 'a × g', { ...o, color: '#fff' });
      else tag(g, x + w + da + 7, y + h / 2 + 5, 'a × g', { ...o, color: C.teal, at: 'start' });
      if (a > 0.75 && b > 0.36) g.text(x + w + da / 2, y - db / 2 + 5, 'a × b', { ...o, color: '#fff' });
      else if (a > 0.75) tag(g, x + w + da / 2, y - db - 8, 'a × b', { ...o, color: C.red });
      else tag(g, x + w + da + 7, y - db / 2 + 1, 'a × b', { ...o, color: C.red, at: 'start' });
      g.text(x + w / 2, y + h + 21, 'f = 4', { ...o, color: C.ink2 }), g.text(x - 8, y + h / 2 + 5, 'g = 3', { ...o, at: 'end', color: C.ink2, size: S ? 13 : 15 });
      const X = S ? 46 : 420, R = S ? 326 : 650, Y = S ? 302 : 118;
      [['side strip', 3 * a, C.teal], ['top strip', 4 * b, C.blue], ['corner', a * b, C.red], ['all the new area', 3 * a + 4 * b + a * b, C.ink]].forEach(([t, v, color], k) => {
        const Q = Y + k * 28 + (k === 3 ? 10 : 0);
        if (k === 3) g.line(X, Q - 21, R, Q - 21, { w: 1.5 });
        g.text(X, Q, t, { size: 15, bold: true, color }), g.text(R, Q, n(v), { at: 'end', size: 16, mono: true, color });
      });
      say(before ? `Both are 10 times smaller now. The strips: 10 times smaller. The corner: <b>100 times</b> smaller, from ${n(before)} to ${n(a * b)}.` : `The corner is <b>${n(a * b)}</b>, and the two strips are ${n(3 * a + 4 * b)}. Make both sides grow less, and see which goes first.`);
      less.disabled = a < 0.05 || b < 0.05;
    };
    const f = (v) => n(v), A = slider(under, { label: 'Width grows, a', min: 0.005, max: 1, step: 0.005, value: 0.5, fmt: f }, (v) => ((a = v), draw())), B = slider(under, { label: 'Height grows, b', min: 0.005, max: 1, step: 0.005, value: 0.5, fmt: f }, (v) => ((b = v), draw()));
    const less = button(more, 'Make both 10 times smaller', () => { const was = a * b, to = [a / 10, b / 10]; A.set(to[0]), B.set(to[1]); draw(was); });
    draw();
  },

  'rules-chain': (el, kit) => {
    const { button, C, html, note, pick, play, row, slider, small, svg } = kit, S = small(el), W = S ? 360 : 680, H = S ? 390 : 340;
    const g = svg(el, W, H, 'Pedals drive a wheel, and the wheel drives you along the road.'), under = row(el), a = row(el), b = row(el), say = note(el);
    let turns = 0.5, p = 3, m = 2, stop;
    const wheel = (x, y, r, t, spokes, color) => {
      const at = (k, q) => { const z = 2 * Math.PI * (t + k / spokes); return [x + q * Math.sin(z), y - q * Math.cos(z)]; };
      g.circle(x, y, r, { fill: C.card, color: C.ink, w: 5 });
      for (let k = spokes - 1; k >= 0; k--) g.line(x, y, ...at(k, r - 4), { color: k ? '#d4d4d8' : color, w: k ? 1.5 : 5 });
      g.circle(...at(0, r), 7, { fill: color });
      g.circle(x, y, 6);
    };
    const draw = () => {
      g.clear();
      const w = turns * p, d = w * m, [x1, y1, x2, y2] = S ? [62, 76, 272, 76] : [150, 98, 470, 98], yr = S ? 310 : 278, L = S ? 24 : 40, X = (v) => L + (v / 24) * (W - 2 * L), o = { at: 'middle', size: 15 };
      wheel(x1, y1, S ? 42 : 52, turns, 4, C.teal), wheel(x2, y2, S ? 56 : 66, w, 12, C.blue);
      const low = y1 + (S ? 84 : 92);
      rich(g, x1, low, ['pedals x: ', [`${num(turns, 2)}`, { bold: true, color: C.teal }]], o), rich(g, x2, low, ['wheel u: ', [`${num(w, 2)}`, { bold: true, color: C.blue }]], o);
      if (S) {
        g.arrow(118, 76, 204, 76, { color: C.muted, w: 2.5 }), g.text(160, 65, `× ${p}`, { ...o, size: 19, bold: true });
        g.arrow(272, 176, 272, 236, { color: C.muted, w: 2.5 }), g.text(284, 212, `× ${m}`, { size: 19, bold: true });
      } else {
        g.arrow(232, y1, 378, y1, { color: C.muted, w: 2.5 }), g.text(305, y1 - 12, `× ${p}`, { ...o, size: 22, bold: true });
        g.arrow(570, y1, 570, 222, { color: C.muted, w: 2.5 }), g.text(584, 168, `× ${m}`, { size: 22, bold: true });
      }
      g.line(L, yr, W - L, yr, { color: C.ink, w: 5 });
      g.line(X(0), yr, X(d), yr, { color: C.amber, w: 9 });
      for (let k = 0; k <= 24; k += S ? 6 : 4) g.line(X(k), yr + 8, X(k), yr + 14, { color: C.faint }), g.text(X(k), yr + 30, String(k), { at: 'middle', size: 13, color: C.muted });
      // you, on the bicycle
      const c = X(d), z = yr - 14;
      for (const q of [-13, 13]) g.circle(c + q, z, 9, { fill: 'none', color: C.ink, w: 2.5 });
      g.path(`M${c - 13} ${z}L${c - 3} ${z - 14}H${c + 9}L${c + 13} ${z}M${c + 9} ${z - 14}L${c + 7} ${z - 20}`, { w: 2.5 });
      g.circle(c + 1, z - 33, 5.5, { fill: C.amber }), g.path(`M${c - 3} ${z - 15}L${c} ${z - 26}L${c + 7} ${z - 19}`, { color: C.amber, w: 4 });
      rich(g, S ? W / 2 : W / 2, yr + 52, ['metres on the road y: ', [num(d, 1), { bold: true, color: '#92580a' }]], o);
      say(`One turn of the pedals: ${p} × ${m} = <b>${p * m} metres</b>. The speeds multiply.`);
    };
    const t = slider(under, { label: 'Turn the pedals', min: 0, max: 2, step: 0.01, value: 0.5, fmt: (v) => v.toFixed(2) }, (v) => ((turns = v), draw()));
    button(under, 'One full turn', () => { stop?.(); stop = play(2400, (k) => t.set(+k.toFixed(3))); });
    a.append(html('span', '', 'Wheel turns per pedal turn')), b.append(html('span', '', 'Metres per wheel turn'));
    for (const r of [a, b]) r.style.fontSize = '15px';
    pick(a, ['1', '2', '3', '4'], (k) => ((p = k + 1), draw()), 2);
    pick(b, ['1', '2', '3'], (k) => ((m = k + 1), draw()), 1);
    draw();
    return () => stop?.();
  },

  'rules-exp': (el, kit) => {
    const { axes, C, note, row, slider, small, svg } = kit, S = small(el), W = S ? 360 : 680, H = S ? 360 : 410;
    const g = svg(el, W, H, 'A growing curve with a line that touches it. Two bars compare how high the curve is and how steep it is.'), under = row(el), say = note(el);
    let b = 2, x = 1;
    const draw = () => {
      g.clear();
      const f = (t) => b ** t, y = f(x), k = Math.log(b), s = y * k, a = axes(g, { x: 36, y: 34, w: S ? 210 : 420, h: H - 94, xs: [-2, 2.2], ys: [0, 10], xt: [-2, -1, 0, 1, 2], yt: [2, 4, 6, 8, 10], fmt: num, xl: 'x' });
      a.curve(f, { w: 3 });
      a.curve((t) => y + s * (t - x), { color: C.teal, w: 2.5 });
      const bx = S ? 262 : 510, bw = S ? 34 : 52, gap = S ? 16 : 28, even = Math.abs(k - 1) < 0.004;
      g.line(a.X(x), a.Y(y), bx + bw, a.Y(y), { color: C.faint, dash: '4 6', w: 1.5 });
      g.circle(a.X(x), a.Y(y), 8);
      [['height', y, C.ink], ['slope', s, C.teal]].forEach(([t, v, c], j) => {
        const X = bx + j * (bw + gap);
        g.rect(X, a.Y(v), bw, a.Y(0) - a.Y(v), { fill: c, r: 3 });
        tag(g, X + bw / 2, a.Y(v) - 9, v.toFixed(2), { at: 'middle', bold: true, size: S ? 14 : 17, color: c });
        g.text(X + bw / 2, a.Y(0) + 18, t, { at: 'middle', size: 13, color: c, bold: true });
      });
      g.line(bx - 8, a.Y(0), bx + 2 * bw + gap + 8, a.Y(0), { color: C.faint, w: 1.5 });
      say(even ? 'Base e, 2.718: <b>the slope is the height</b>, everywhere. Move x and see.' : `Base ${b.toFixed(2)}: the slope is <b>${k.toFixed(2)}</b> times the height, everywhere.`);
    };
    const B = slider(under, { label: 'Base b', min: 1.5, max: 3.5, step: 0.01, value: 2, fmt: (v) => (Math.abs(v - Math.E) < 0.016 ? 'e' : v.toFixed(2)) }, (v) => ((b = Math.abs(v - Math.E) < 0.016 ? Math.E : v), draw()));
    slider(under, { label: 'x', min: -2, max: 1.6, step: 0.05, value: 1, fmt: (v) => num(v, 2) }, (v) => ((x = v), draw()));
    kit.button(under, 'Jump to e', () => B.set(2.72));
    draw();
  },

  'partial-garden': (el, kit) => {
    const { C, note, row, slider, small, svg } = kit, S = small(el), W = S ? 360 : 680, H = S ? 480 : 410;
    const g = svg(el, W, H, 'A garden from above. A strip along the right wall and a strip along the top wall show what each push would gain.'), under = row(el), say = note(el);
    let x = 3, y = 5;
    const draw = () => {
      g.clear();
      const u = S ? 36 : 46, L = S ? 66 : 80, B = S ? 316 : 360, w = x * u, h = y * u, t = 0.4 * u, o = { at: 'middle', bold: true, size: 15 };
      g.rect(L, B - h, w, h, { fill: '#e3efe0', r: 0 });
      for (let i = 0.5; i < x; i++) for (let j = 0.5; j < y; j++) g.path(`M${L + i * u - 4} ${B - j * u - 3}l4 6l4 -6`, { color: '#a8c9a0', w: 2 });
      g.rect(L + w + 3, B - h, t, h, { fill: C.teal, r: 2 }), g.rect(L, B - h - t - 3, w, t, { fill: C.blue, r: 2 });
      g.path(`M${L} ${B - h}h${w}v${h}h${-w}Z`, { w: 3 });
      g.text(L + w / 2, B + 22, `width x = ${num(x, 1)}`, o);
      g.text(L - 10, B - h / 2 - 4, 'length', { ...o, at: 'end' }), g.text(L - 10, B - h / 2 + 15, `y = ${num(y, 1)}`, { ...o, at: 'end' });
      const X = S ? 20 : 470, Y = S ? 372 : 130, k = S ? 28 : 22;
      [['push the right wall', y, C.teal], ['push the top wall', x, C.blue]].forEach(([q, v, c], j) => {
        const Q = Y + j * (S ? 54 : 92);
        g.text(X, Q, q, { size: 14, bold: true, color: c }), g.rect(X, Q + 9, v * k, S ? 20 : 26, { fill: c, r: 3 }), g.text(X + v * k + 8, Q + (S ? 25 : 28), `+${num(v, 1)}`, { size: 16, bold: true, color: c });
      });
      if (!S) g.text(X, Y - 36, 'Area gained for each metre', { size: 13, color: C.muted });
      const even = Math.abs(x - y) < 0.01;
      say(`Wider gains <b>${num(y, 1)}</b> for each metre, longer gains <b>${num(x, 1)}</b>. ${even ? "It's a square. Both are the same." : `Push the ${y > x ? 'right' : 'top'} wall.`}`);
    };
    slider(under, { label: 'Width x', min: 1, max: 7, step: 0.1, value: 3, fmt: (v) => v.toFixed(1) }, (v) => ((x = v), draw()));
    slider(under, { label: 'Length y', min: 1, max: 7, step: 0.1, value: 5, fmt: (v) => v.toFixed(1) }, (v) => ((y = v), draw()));
    draw();
  },

  'gradient-map': (el, kit) => {
    const { axes, C, note, pick, row, small, svg } = kit, S = small(el), W = S ? 360 : 680, H = S ? 380 : 460;
    const g = svg(el, W, H, 'A map with lines of equal height. An arrow at a point crosses the lines at a right angle and points uphill.'), hold = grab(g), under = row(el), say = note(el);
    let p = [3, 5], m = 0;
    const M = [{ up: ([x, y]) => [y, x], lv: [2, 4, 6, 9, 12, 15, 20, 25, 30], lo: 1, hi: 5 }, { up: ([x, y]) => [2 * (x - 3), 2 * (y - 3)], lv: [0.5, 1, 2, 3, 4.5, 6, 8, 10, 12.5, 15], lo: 1, hi: 5 }];
    const draw = () => {
      g.clear();
      const side = S ? 296 : 380, a = axes(g, { x: S ? 40 : 150, y: 30, w: side, h: side, xs: [0, 6], ys: [0, 6], xt: [0, 1, 2, 3, 4, 5, 6], yt: [1, 2, 3, 4, 5, 6], xl: m ? 'x' : 'width x', yl: m ? 'y' : 'length y' }), { up, lv, lo, hi } = M[m], u = side / 6;
      lv.forEach((v, k) => {
        const q = Math.round(212 - (k / lv.length) * 120), color = `rgb(${q},${q},${q + 6})`;
        if (m) {
          const r = Math.sqrt(v);
          let d = '', on = false;
          for (let j = 0; j <= 180; j++) { const X = 3 + r * Math.cos((j * Math.PI) / 90), Y = 3 + r * Math.sin((j * Math.PI) / 90), ok = X >= 0 && X <= 6 && Y >= 0 && Y <= 6; if (ok) d += `${on ? 'L' : 'M'}${a.X(X)} ${a.Y(Y)}`; on = ok; }
          g.path(d, { color, w: 2 });
          if (k % 3 === 1) tag(g, a.X(3 - r * 0.707), a.Y(3 - r * 0.707) + 4, String(v), { at: 'middle', size: 12, color: C.muted });
        } else {
          a.curve((x) => v / x, { color, w: 2, from: Math.max(v / 6, 0.05), to: 6 });
          if (k % 2 === 0) { const x = Math.max(v / 5.75, 5.4 - k * 0.02); tag(g, a.X(x), a.Y(v / x) + 4, String(v), { at: 'middle', size: 12, color: C.muted }); }
        }
      });
      const G = up(p), len = Math.hypot(...G), [x, y] = [a.X(p[0]), a.Y(p[1])], k = 0.2 * u, tip = [x + G[0] * k, y - G[1] * k];
      if (len > 0.05) {
        g.line(x, y, tip[0], y, { color: C.teal, dash: '4 4', w: 1.5 }), g.line(tip[0], y, ...tip, { color: C.teal, dash: '4 4', w: 1.5 });
        g.arrow(x, y, x - G[0] * k, y + G[1] * k, { color: C.red, w: 2.5, dash: '6 5', head: 11 });
        g.arrow(x, y, ...tip, { color: C.teal, w: 4, head: 13 });
        const away = (q, s) => [clamp(q[0] + (s * G[0] / len) * 16, a.X(0) + 24, a.X(6) - 14), clamp(q[1] - (s * G[1] / len) * 16 + 5, a.Y(6) + 10, a.Y(0) - 6)];
        tag(g, ...away(tip, 1), 'up', { at: 'middle', bold: true, color: C.teal }), tag(g, ...away([x - G[0] * k, y + G[1] * k], -1), 'down', { at: 'middle', bold: true, color: C.red });
      }
      g.circle(x, y, 7);
      const go = (q) => ((p = q.map((v) => clamp(Math.round(v * 10) / 10, lo, hi))), draw());
      hold('p', x, y, 'The point on the map', (X, Y) => go([((X - a.X(0)) / side) * 6, ((a.Y(0) - Y) / side) * 6]), (dx, dy) => go([p[0] + dx / 10, p[1] + dy / 10]));
      say(len < 0.05 ? 'Flat. The gradient is <b>[0, 0]</b>. No way is up.' : `At x = ${num(p[0], 1)}, y = ${num(p[1], 1)} the gradient is <b>${list(G, 1)}</b>. Its length, ${num(len, 1)}, says how steep it is.`);
    };
    pick(under, ['The garden: x times y', 'A bowl'], (k) => ((m = k), (p = k ? [4.5, 4] : [3, 5]), draw()));
    draw();
  },

  'integral-slices': (el, kit) => {
    const { axes, C, note, pick, row, slider, small, svg } = kit, S = small(el), W = S ? 360 : 680, H = S ? 360 : 400, N = [3, 6, 10, 15, 30, 60, 150];
    const g = svg(el, W, H, 'The speed as a line, and bars that fill the shape under it. With more bars the sum comes close to 9.'), under = row(el), more = row(el), say = note(el);
    const V = [(t) => 2 * t, (t) => 2 * t * (3 - t)];
    let k = 0, n = 3;
    const draw = () => {
      g.clear();
      const f = V[k], d = 3 / n, a = axes(g, { x: 40, y: 34, w: W - (S ? 56 : 76), h: H - 94, xs: [0, 3], ys: [0, 7], xt: [0, 1, 2, 3], yt: [2, 4, 6], xl: 'seconds', yl: 'metres per second' }), w = a.X(d) - a.X(0), edge = n > 40 ? 0 : 1;
      let low = 0, high = 0, mid = 0;
      for (let j = 0; j < n; j++) {
        const lo = f(j * d), hi = f((j + 1) * d), m = f((j + 0.5) * d), h = k ? m : lo, x = a.X(j * d), o = { r: 0, color: '#fff', w: edge };
        low += lo * d, high += hi * d, mid += m * d;
        g.rect(x, a.Y(h), w, a.Y(0) - a.Y(h), { fill: C.tealSoft, ...o });
        if (!k) g.rect(x, a.Y(hi), w, a.Y(lo) - a.Y(hi), { fill: C.redSoft, ...o });
        if (n < (S ? 5 : 7) && h > 0.6) g.text(x + w / 2, (a.Y(h) + a.Y(0)) / 2 + 5, `${num(h * d, 1)} m`, { at: 'middle', bold: true, size: S ? 14 : 16, color: '#0f5f58' });
      }
      a.curve(f, { w: 3.5 });
      if (k) tag(g, a.X(1.5), a.Y(4.5) - 14, 'speeding up, then braking', { at: 'middle', bold: true });
      else tag(g, a.X(0.95), a.Y(2.6), 'speed = 2t', { at: 'end', bold: true });
      say(k ? `${n} bars, each as high as the speed in its middle: <b>${num(mid, 2)}</b> metres. The truth is 9.` : `Teal alone is too little: <b>${num(low, 2)}</b> metres. With the red caps it's too much: <b>${num(high, 2)}</b>. The truth is 9.`);
    };
    slider(under, { label: 'Slices', min: 0, max: N.length - 1, step: 1, value: 0, fmt: (q) => N[q] }, (q) => ((n = N[q]), draw()));
    pick(more, ['The scooter: 2t', 'A ride with braking'], (q) => ((k = q), draw()));
    draw();
  },

  'chance-days': (el, kit) => {
    const { C, html, note, pick, row, small, svg } = kit, S = small(el), W = S ? 360 : 680, H = S ? 474 : 400;
    const g = svg(el, W, H, 'A hundred days as squares. Some were cloudy, some had rain, some had both.'), a = row(el), b = row(el), say = note(el);
    // cloudy and rain, cloudy and dry, clear and rain, clear and dry
    const days = [[27, 1, 1], [18, 1, 0], [3, 0, 1], [52, 0, 0]].flatMap(([n, cloud, rain]) => Array.from({ length: n }, () => ({ cloud, rain })));
    const K = [{ t: 'nothing', ok: () => true }, { t: "it's cloudy", s: 'cloudy', ok: (d) => d.cloud }, { t: "it's clear", s: 'clear', ok: (d) => !d.cloud }, { t: 'it rained', s: 'rain', ok: (d) => d.rain }], Q = [{ s: 'rain', ok: (d) => d.rain }, { s: 'cloudy', ok: (d) => d.cloud }];
    let know = 1, ask = 0;
    const cloud = (h, x, y, z, color) => h.path(`M${x - 7 * z} ${y + 4 * z}a${4 * z} ${4 * z} 0 0 1 ${1 * z} ${-7.6 * z}a${5.4 * z} ${5.4 * z} 0 0 1 ${10 * z} ${-0.6 * z}a${4.2 * z} ${4.2 * z} 0 0 1 ${2 * z} ${8.2 * z}Z`, { fill: color });
    const drop = (h, x, y, z) => h.path(`M${x} ${y - 6 * z}C${x + 5 * z} ${y} ${x + 4 * z} ${y + 5 * z} ${x} ${y + 5 * z}S${x - 5 * z} ${y} ${x} ${y - 6 * z}Z`, { fill: C.blue });
    const draw = () => {
      g.clear();
      const u = S ? 33 : 37, x0 = S ? 15 : 14, y0 = 14, left = days.filter(K[know].ok), both = left.filter(Q[ask].ok);
      days.forEach((d, k) => {
        const x = x0 + (k % 10) * u, y = y0 + Math.floor(k / 10) * u, inn = K[know].ok(d), hit = inn && Q[ask].ok(d), h = g.group({ opacity: inn ? 1 : 0.13 });
        h.rect(x + 2, y + 2, u - 4, u - 4, { fill: d.cloud ? '#d9dce3' : '#fff6dc', r: 5, color: hit ? C.teal : 'none', w: 3.5 });
        if (d.cloud) cloud(h, x + u / 2 + 1, y + (d.rain ? u * 0.36 : u / 2), S ? 0.95 : 1.1, '#71717a');
        else if (!d.rain) h.circle(x + u / 2, y + u / 2, 4.5, { fill: '#eab308' });
        if (d.rain) drop(h, x + u / 2, y + u * (d.cloud ? 0.72 : 0.5), S ? 0.85 : 1);
      });
      const X = S ? 22 : 420, Y = S ? 372 : 46, val = both.length / left.length;
      [[(x, y) => cloud(g, x, y, 1.1, '#71717a'), 'cloudy'], [(x, y) => g.circle(x, y, 5, { fill: '#eab308' }), 'clear'], [(x, y) => drop(g, x, y, 1), 'rain']].forEach(([f, t], j) => { const x = X + j * (S ? 108 : 84); f(x + 6, Y - 4); g.text(x + 20, Y + 1, t, { size: 14, color: C.ink2 }); });
      const y = Y + (S ? 44 : 100), z = S ? 21 : 26;
      const frac = X + (S ? 26 : 34);
      g.text(frac, y, String(both.length), { size: z * 1.3, bold: true, at: 'middle', color: C.teal });
      g.line(frac - 28, y + 10, frac + 28, y + 10, { w: 2.5 });
      g.text(frac, y + 14 + z * 1.15, String(left.length), { size: z * 1.3, bold: true, at: 'middle' });
      g.text(frac + 42, y + 17, `= ${val.toFixed(2)}`, { size: z * 1.3, bold: true });
      const words = S ? [frac + 150, y + 4, y + 26] : [X, y + 92, y + 116];
      g.text(words[0], words[1], `${both.length} with a teal border,`, { size: 14, color: C.teal, bold: true }), g.text(words[0], words[2], `out of the ${left.length} not faded`, { size: 14, color: C.ink2 });
      const same = (know === 1 && ask === 1) || (know === 3 && ask === 0);
      say(`P(${Q[ask].s}${know ? ` | ${K[know].s}` : ''}) = <b>${val.toFixed(2)}</b>${same ? '. You know that already.' : know === 2 && ask === 1 ? '. You know that already: it was clear.' : `. In words: ${both.length} of ${left.length}.`}`);
    };
    a.append(html('span', '', 'You know:')), b.append(html('span', '', 'You ask:'));
    for (const r of [a, b]) r.style.fontSize = '15px';
    pick(a, K.map((k) => k.t), (k) => ((know = k), draw()), 1);
    pick(b, ['rain?', 'cloudy?'], (k) => ((ask = k), draw()), 0);
    draw();
  },

  'expect-fair': (el, kit) => {
    const { axes, button, C, dice, note, row, small, svg } = kit, S = small(el), W = S ? 360 : 680, H = S ? 390 : 420;
    const g = svg(el, W, H, 'The average win so far, drawn as a line. It jumps at first and then settles near 2 dollars.'), under = row(el), say = note(el);
    let seed = 9, r, rolls, mean;
    const throwIt = (n) => { for (let k = 0; k < n && rolls.length < 2000; k++) { const v = 1 + Math.floor(r() * 6), last = mean.length ? mean[mean.length - 1] * mean.length : 0; rolls.push(v); mean.push((last + (v === 6 ? 12 : 0)) / rolls.length); } };
    const fresh = (n) => { r = dice(seed); rolls = []; mean = []; throwIt(n); };
    const face = (x, y, z, v) => {
      g.rect(x, y, z, z, { fill: v === 6 ? C.teal : C.card, color: v === 6 ? C.teal : C.faint, w: 1.5, r: 5 });
      const p = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] }[v];
      for (const k of p) g.circle(x + z * (0.26 + 0.24 * (k % 3)), y + z * (0.26 + 0.24 * Math.floor(k / 3)), z * 0.085, { fill: v === 6 ? '#fff' : C.ink });
    };
    const draw = () => {
      g.clear();
      const n = rolls.length, z = 27, last = rolls.slice(-(S ? 8 : 14)), wins = rolls.filter((v) => v === 6).length;
      g.text(12, 24, 'last goes', { size: 13, color: C.muted });
      last.forEach((v, k) => face((S ? 76 : 84) + k * (z + 6), 6, z, v));
      const most = Math.max(50, n), a = axes(g, { x: 38, y: 76, w: W - (S ? 54 : 74), h: H - 136, xs: [0, most], ys: [0, Math.max(...mean, 0) > 6 ? 12 : 6], xt: most % 2 ? [0, most] : [0, most / 2, most], yt: Math.max(...mean, 0) > 6 ? [2, 4, 6, 8, 10, 12] : [1, 2, 3, 4, 5, 6], fmt: (v) => big(v), xl: 'goes', yl: 'average win so far, dollars' });
      g.line(a.X(0), a.Y(3), a.X(most), a.Y(3), { color: C.red, dash: '3 6', w: 2 });
      g.line(a.X(0), a.Y(2), a.X(most), a.Y(2), { color: C.ink, dash: '9 6', w: 2 });
      if (n) g.path(`M${mean.map((v, k) => `${a.X(k + 1).toFixed(1)} ${a.Y(v).toFixed(1)}`).join('L')}`, { color: C.teal, w: 2.5 }), g.circle(a.X(n), a.Y(mean[n - 1]), 6, { fill: C.teal });
      tag(g, a.X(most) - 2, a.Y(3) - 9, 'one go costs 3', { at: 'end', size: 13, bold: true, color: C.red });
      tag(g, a.X(most) - 2, a.Y(2) + 34, 'expected value 2', { at: 'end', size: 13, bold: true });
      const net = wins * 12 - n * 3;
      say(n ? `After ${big(n)} ${n === 1 ? 'go' : 'goes'} and ${wins} ${wins === 1 ? 'six' : 'sixes'}: average win <b>${mean[n - 1].toFixed(2)}</b>. You are ${net < 0 ? 'down' : 'up'} <b>${big(Math.abs(net))} dollars</b>.${n >= 2000 ? ' Enough for tonight.' : ''}` : 'Nobody has played yet. Throw the die.');
      plays.forEach((b) => (b.disabled = n >= 2000));
    };
    const plays = [1, 10, 100].map((n) => button(under, `Play ${n}`, () => (throwIt(n), draw())));
    button(under, 'Start again', () => (seed++, fresh(0), draw()));
    fresh(10);
    draw();
  },

  'expect-spread': (el, kit) => {
    const { C, note, pick, row, slider, small, svg } = kit, S = small(el), W = S ? 360 : 680, u = S ? 15.4 : 24, H = S ? 340 : 420;
    const g = svg(el, W, H, 'Twelve buses as dots on a line of minutes. A band shows how far they usually are from the average.'), under = row(el), more = row(el), say = note(el);
    // How far each bus is from the average, as a part of the largest distance. They always add up to zero.
    const mixed = [0.15, 0.3, 0.45, 0.6, 0.8, 1].flatMap((v) => [-v, v]), ends = mixed.map(Math.sign);
    let set = mixed, wide = 0.65, chosen = 11;
    const draw = () => {
      g.clear();
      const L = (W - 20 * u) / 2, X = (m) => L + m * u, base = S ? 142 : 156, r = S ? 7 : 9, at = set.map((v) => 10 + v * 10 * wide), sd = Math.sqrt(at.reduce((a, v) => a + (v - 10) ** 2, 0) / 12), n1 = (v) => num(v, 1);
      g.rect(X(10 - sd), 34, 2 * sd * u, base - 34, { fill: '#d7f0ed', r: 4 });
      g.line(X(10 - sd), 26, X(10 + sd), 26, { color: C.teal, w: 2.5 });
      for (const q of [-sd, sd]) g.line(X(10 + q), 21, X(10 + q), 31, { color: C.teal, w: 2.5 });
      const c = at[chosen], side = Math.abs(c - 10) * u;
      g.rect(Math.min(X(c), X(10)), base, side, side, { fill: C.amberSoft, color: C.amber, w: 1.5, r: 0 });
      g.line(X(0), base, X(20), base, { w: 2.5 });
      g.line(X(10), 34, X(10), base + 8, { w: 2.5 });
      const put = [];
      at.map((v, k) => [X(v), k]).sort((a, b) => a[0] - b[0]).forEach(([x, k]) => {
        let lev = 0;
        while (put.some(([p, q]) => q === lev && Math.abs(p - x) < 2 * r + 1)) lev++;
        put.push([x, lev]);
        const d = g.circle(x, base - r - 3 - lev * (2 * r + 1), r, { fill: k === chosen ? C.amber : C.ink });
        d.style.cursor = 'pointer';
        d.onclick = () => ((chosen = k), draw());
      });
      tag(g, X(10), 16, `usually within ${n1(sd)} of the average`, { at: 'middle', size: 13, bold: true, color: C.teal });
      const box = Math.min(X(c), X(10)) + side / 2, inside = side > 74, sq = (c - 10) ** 2;
      if (inside) g.text(box, base + side / 2 - 2, `${n1(Math.abs(c - 10))} × ${n1(Math.abs(c - 10))}`, { at: 'middle', size: 14, color: '#92580a' }), g.text(box, base + side / 2 + 19, `= ${n1(sq)}`, { at: 'middle', size: 17, bold: true, color: '#92580a' });
      else tag(g, X(10) + (c > 10 ? side + 10 : -side - 10), base + (S ? 42 : 44), `squared: ${n1(sq)}`, { at: c > 10 ? 'start' : 'end', size: 14, bold: true, color: '#92580a' });
      for (const q of [0, 5, 10, 15, 20]) if (q === 10 || (X(q) < Math.min(X(c), X(10)) - 12 || X(q) > Math.max(X(c), X(10)) + 12)) tag(g, X(q) + (q === 10 ? (c > 10 ? -14 : 14) : 0), base + 21, String(q), { at: 'middle', size: 13, color: q === 10 ? C.ink : C.muted, bold: q === 10 });
      tag(g, c > 10 ? X(0) - 4 : X(20) + 4, base + 44, 'minutes you wait', { at: c > 10 ? 'start' : 'end', size: 13, color: C.muted });
      say(`Average <b>10.0</b>. Variance, the average of all twelve squares: <b>${n1(sd * sd)}</b>. Its root, σ: <b>${n1(sd)}</b> minutes.`);
    };
    const s = slider(under, { label: 'Outermost bus', min: 0.1, max: 1, step: 0.01, value: 0.65, fmt: (v) => `${(v * 10).toFixed(1)} min off` }, (v) => ((wide = v), draw()));
    pick(more, ['Mixed buses', 'Bus A', 'Bus B'], (k) => ((set = k ? ends : mixed), s.set([0.65, 0.1, 1][k])));
    draw();
  },

  'normal-drop': (el, kit) => {
    const { button, C, dice, note, play, row, slider, small, svg } = kit, S = small(el), W = S ? 360 : 680, H = S ? 430 : 470, r = dice(8);
    const g = svg(el, W, H, 'Balls fall through rows of nails and pile up in boxes. The heap has the shape of a bell.'), under = row(el), more = row(el), say = note(el);
    let rows = 10, box, n, stop;
    const drop = () => { let k = 0; const way = []; for (let j = 0; j < rows; j++) { const right = r() < 0.5 ? 0 : 1; k += right; way.push(right); } return [k, way]; };
    const fill = (m) => { for (let k = 0; k < m; k++) box[drop()[0]]++; n += m; };
    const empty = () => ((box = Array(rows + 1).fill(0)), (n = 0));
    const draw = (ball) => {
      g.clear();
      const dx = Math.min((W - 20) / (rows + 1), S ? 30 : 46), top = 26, dy = (S ? 176 : 196) / rows, cx = W / 2, floor = H - 46, tall = S ? 176 : 196, X = (k) => cx + (k - rows / 2) * dx, sd = Math.sqrt(rows) / 2;
      const bell = (x) => (n / (sd * Math.sqrt(2 * Math.PI))) * Math.exp(-((x - rows / 2) ** 2) / (2 * sd * sd)), most = Math.max(...box, bell(rows / 2), 1), Y = (v) => floor - (v / most) * (tall - 22);
      for (let j = 0; j < rows; j++) for (let k = 0; k <= j; k++) g.circle(cx + (k - j / 2) * dx, top + j * dy, 3, { fill: C.faint });
      for (let k = 0; k <= rows + 1; k++) g.line(X(k - 0.5), floor, X(k - 0.5), floor - 14, { color: C.faint, w: 1.5 });
      box.forEach((v, k) => {
        g.rect(X(k) - dx * 0.42, Y(v), dx * 0.84, floor - Y(v), { fill: C.teal, r: Math.min(3, (floor - Y(v)) / 2) });
        if (v && (dx > 27 || k === Math.round(rows / 2))) floor - Y(v) > 24 ? g.text(X(k), floor - 9, big(v), { at: 'middle', size: 12, bold: true, color: '#fff' }) : tag(g, X(k), Math.min(Y(v), Y(bell(k))) - 9, big(v), { at: 'middle', size: 12, bold: true, color: C.teal });
        if (dx > 24 || k % 2 === 0) g.text(X(k), floor + 18, String(k), { at: 'middle', size: 12, color: C.muted });
      });
      g.line(X(-0.5), floor, X(rows + 0.5), floor, { w: 2 });
      g.text(W / 2, floor + 38, 'how many times it bounced right', { at: 'middle', size: 13, color: C.muted });
      if (n > 20) {
        let d = '';
        for (let k = 0; k <= 120; k++) { const q = -0.5 + (k / 120) * (rows + 1); d += `${k ? 'L' : 'M'}${X(q).toFixed(1)} ${Y(bell(q)).toFixed(1)}`; }
        g.path(d, { w: 2.5, dash: '7 5' });
      }
      if (ball) {
        // Which nail the ball is at, and how far it is on its way to the next one.
        const [way, t] = ball, j = Math.min(rows, Math.floor(t * (rows + 1))), part = t * (rows + 1) - j, k = way.slice(0, j).reduce((a, b) => a + b, 0), next = k + (way[j] || 0);
        const x0 = cx + (k - j / 2) * dx, x1 = j < rows ? cx + (next - (j + 1) / 2) * dx : x0, y0 = top + j * dy - 9, y1 = j < rows ? y0 + dy : floor - 12;
        g.circle(mix(x0, x1, part), mix(y0, y1, part * part) - Math.sin(Math.PI * part) * 5, 7, { fill: C.amber });
      }
      const high = box.indexOf(Math.max(...box));
      say(n ? `${big(n)} ${n === 1 ? 'ball' : 'balls'}. Fullest box: number ${high}, with <b>${big(box[high])}</b>. Far left: <b>${box[0]}</b>. Far right: <b>${box[rows]}</b>.` : ball ? 'At every nail: left or right, half and half.' : 'All the boxes are empty. Drop a ball.');
    };
    // A ball that is still in the air lands at once when something else is pressed.
    let landing;
    const land = () => { stop?.(); stop = null; landing?.(); landing = null; };
    button(under, 'Drop 1', () => {
      land();
      const [k, way] = drop();
      landing = () => (box[k]++, n++);
      stop = play(rows * 170, (_, t = 1) => draw([way, Math.min(t, 0.9999)]), () => (land(), draw()));
    });
    for (const m of [100, 1000]) button(under, `Drop ${big(m)}`, () => (land(), fill(m), draw()));
    button(under, 'Empty it', () => (land(), empty(), draw()));
    slider(more, { label: 'Rows of nails', min: 4, max: 16, step: 1, value: 10 }, (v) => { land(); const m = n; rows = v; empty(); fill(m); draw(); });
    empty();
    fill(300);
    draw();
    return () => stop?.();
  },

  'normal-build': (el, kit) => {
    const { axes, C, note, pick, play, row, slider, small, svg } = kit, S = small(el), W = S ? 360 : 680, H = S ? 330 : 360;
    const steps = row(el), top = formula(el, S ? 24 : 30), g = svg(el, W, H, 'A bell curve that is built one step at a time.'), under = row(el), bands = row(el), say = note(el);
    let k = 1, mu = 3, sd = 2, band = 0, stop, from = null, t = 1;
    Object.assign(el.children[1].style, { display: 'grid', placeContent: 'center', minHeight: S ? '100px' : '116px', pointerEvents: 'none' }); // KaTeX's tall unseen boxes must not cover the buttons; so that nothing jumps between the steps
    const area = (q) => { let s = 0; for (let j = 0; j < 400; j++) { const z = -q + ((j + 0.5) / 400) * 2 * q; s += (Math.exp(-(z * z) / 2) / Math.sqrt(2 * Math.PI)) * ((2 * q) / 400); } return s; };
    const F = [
      T('-\\frac{x^2}{2}'), `${T('e')}^{-\\frac{x^2}{2}}`, `e^{-\\frac{(x - ${T('\\mu')})^2}{2}}`, `e^{-\\frac{(x - \\mu)^2}{2${T('\\sigma^2')}}}`, `${T('\\frac{1}{\\sigma\\sqrt{2\\pi}}')}\\, e^{-\\frac{(x - \\mu)^2}{2\\sigma^2}}`,
    ];
    const curveAt = (j) => { const m = j > 1 ? mu : 0, s = j > 2 ? sd : 1, h = j > 3 ? 1 / (s * Math.sqrt(2 * Math.PI)) : 1; return (x) => (j ? h * Math.exp(-((x - m) ** 2) / (2 * s * s)) : (-x * x) / 2); };
    const draw = () => {
      g.clear();
      const low = k === 0, a = axes(g, { x: 38, y: 34, w: W - (S ? 52 : 70), h: H - 94, xs: [-8, 12], ys: low ? [-8, 0] : [0, 1.05], xt: [-8, -4, 0, 4, 8, 12], yt: low ? [-8, -6, -4, -2, 0] : [0.25, 0.5, 0.75, 1], fmt: (v) => num(v, v % 1 ? 2 : 0), xl: 'x' });
      const f = curveAt(k), shape = (lo, hi, fill) => { let d = `M${a.X(lo)} ${a.Y(0)}`; for (let j = 0; j <= 200; j++) { const x = lo + ((hi - lo) * j) / 200; d += `L${a.X(x).toFixed(1)} ${a.Y(f(x)).toFixed(1)}`; } g.path(`${d}L${a.X(hi)} ${a.Y(0)}Z`, { fill }); };
      if (k === 4) shape(-8, 12, band ? '#e4f3f1' : '#c5e6e2');
      if (k === 4 && band) shape(Math.max(-8, mu - band * sd), Math.min(12, mu + band * sd), C.tealSoft);
      if (from !== null && from > 0 && k > 1 && !band) a.curve(curveAt(k - 1), { color: C.faint, w: 2, dash: '5 6' });
      const old = from !== null && from > 0 && k > 0 ? curveAt(from) : f;
      a.curve((x) => mix(old(x), f(x), t), { color: C.teal, w: 4 });
      if (k > 1) {
        const y = f(mu);
        g.line(a.X(mu), a.Y(0), a.X(mu), a.Y(y), { color: C.ink, dash: '5 5', w: 1.5 });
        tag(g, a.X(mu), a.Y(y) - 12, 'μ', { at: 'middle', size: 18, bold: true });
      }
      if (k > 2) {
        const y = f(mu + sd), end = mu + sd;
        g.arrow(a.X(mu) + 1, a.Y(y), a.X(end), a.Y(y), { color: C.ink, w: 2, head: 8 });
        tag(g, a.X((mu + end) / 2), a.Y(y) + (k > 3 ? 19 : 20), 'σ', { at: 'middle', size: 17, bold: true });
      }
      if (k === 4) tag(g, a.X(mu > 3.5 ? -7.6 : 11.8), a.Y(0.96), band ? `${band}σ each way: ${(area(band) * 100).toFixed(band > 2 ? 1 : 0)} out of 100` : 'teal area = 1', { at: mu > 3.5 ? 'start' : 'end', bold: true, color: C.teal, size: S ? 14 : 16 });
      top(F[k]);
      say(['x squared, with a minus, halved: highest at 0, and it falls the same way on both sides. But it falls for ever.', 'Put that up on the e. Now it is a <b>hump</b>: 1 at the top, and it sinks towards 0 and never goes below.', 'Write x − μ for x. The hump <b>moves</b>, so that its top is over μ.', 'Count the distance in steps of σ. A big σ makes it <b>wide</b>, a small one makes it thin.', `Divide by its area, ${num(sd * Math.sqrt(2 * Math.PI), 2)}. The shape stays, and now <b>all the chances add up to 1</b>.`][k]);
      m.el.style.display = k > 1 ? '' : 'none', s.el.style.display = k > 2 ? '' : 'none', bands.style.display = k > 3 ? '' : 'none';
    };
    pick(steps, ['1 fall', '2 hump', '3 move', '4 stretch', '5 area 1'], (j) => { stop?.(); from = k; k = j; stop = play(600, (q) => ((t = q), draw())); }, 1);
    const go = (f) => (v) => (stop?.(), (t = 1), f(v), draw());
    const m = slider(under, { label: 'Middle μ', min: -1, max: 5, step: 0.1, value: 3, fmt: (v) => num(v, 1) }, go((v) => (mu = v))), s = slider(under, { label: 'Spread σ', min: 0.5, max: 2.5, step: 0.1, value: 2, fmt: (v) => v.toFixed(1) }, go((v) => (sd = v)));
    pick(bands, ['All of it', 'Within 1σ', 'Within 2σ', 'Within 3σ'], go((j) => (band = j)));
    draw();
    return () => stop?.();
  },

  'sets-argmax': (el, kit) => {
    const { axes, C, note, pick, row, small, svg } = kit, S = small(el), W = S ? 360 : 680, H = S ? 350 : 380;
    const g = svg(el, W, H, 'Three bars with stars for three restaurants. The height of the tallest is the max, its name is the arg max.'), hold = grab(g), under = row(el), say = note(el);
    const names = ["Anna's", 'the Lotus', 'the Harbour'], v = [4.1, 4.8, 3.9];
    let worst = 0;
    const draw = () => {
      g.clear();
      const L = S ? 30 : 60, a = axes(g, { x: L, y: 52, w: W - L - (S ? 10 : 40), h: H - 126, xs: [0, 3], ys: [0, 5], yt: [1, 2, 3, 4, 5], yl: 'stars' }), best = (worst ? Math.min : Math.max)(...v), at = v.indexOf(best), level = v.filter((q) => q === best).length > 1, bw = S ? 62 : 96, word = worst ? 'min' : 'max';
      v.forEach((q, k) => {
        const x = a.X(k + 0.5), lit = k === at;
        g.rect(x - bw / 2, a.Y(q), bw, a.Y(0) - a.Y(q), { fill: lit ? C.teal : '#d4d4d8', r: 4 });
        // On a low bar the number stands above; there the word "min" already says it for the winner.
        if (q > 1 || !lit) g.text(x, a.Y(q) + (q > 1 ? 34 : -28), q.toFixed(1), { at: 'middle', size: 18, bold: true, color: lit ? '#fff' : C.ink });
        const y = a.Y(0) + 25;
        if (lit) g.rect(x - (S ? 53 : 60), y - 19, S ? 106 : 120, 48, { fill: 'none', color: C.teal, w: 3, r: 24 });
        g.text(x, y, String(k + 1), { at: 'middle', size: 14, bold: true, color: lit ? C.teal : C.muted });
        g.text(x, y + 18, names[k], { at: 'middle', size: 15, bold: lit });
      });
      g.line(a.X(0), a.Y(best), a.X(3), a.Y(best), { color: C.teal, dash: '7 6', w: 2.5 });
      tag(g, a.X(at + 0.5), a.Y(best) - 27, `${word} = ${best.toFixed(1)}`, { at: 'middle', bold: true, size: 17, color: C.teal });
      v.forEach((q, k) => {
        const set = (n) => ((v[k] = clamp(Math.round(n * 10) / 10, 0.2, 5)), draw());
        hold(`b${k}`, a.X(k + 0.5), a.Y(q), `Stars for ${names[k]}, ${q}`, (_, y) => set(((a.Y(0) - y) / (a.Y(0) - a.Y(5))) * 5), (dx, dy) => set(q + (dx + dy) / 10));
      });
      say(`${worst ? 'Lowest' : 'Highest'} mark: ${word} = <b>${best.toFixed(1)}</b>. Who has it: arg ${word} = <b>${at + 1}</b>, ${names[at]}.${level ? ` Two are level, so arg ${word} may name either.` : ''}`);
    };
    pick(under, ['The best: max', 'The worst: min'], (k) => ((worst = k), draw()));
    draw();
  },

  'sets-grow': (el, kit) => {
    const { axes, button, C, note, row, slider, small, svg } = kit, S = small(el), W = S ? 360 : 680, H = S ? 590 : 350;
    const g = svg(el, W, H, 'Guests in a ring, each pair joined by a line, and two curves that show how fast two kinds of work grow.'), under = row(el), say = note(el);
    const K = [{ t: 'hello to each', o: 'O(n)', f: (n) => n, c: C.ink }, { t: 'shake hands', o: 'O(n²)', f: (n) => (n * (n - 1)) / 2, c: C.teal }];
    const draw = (n) => {
      g.clear();
      const cx = S ? 180 : 148, cy = S ? 122 : 158, R = S ? 100 : 122, m = Math.min(n, 24), P = Array.from({ length: m }, (_, k) => [cx + R * Math.sin((2 * Math.PI * k) / m), cy - R * Math.cos((2 * Math.PI * k) / m)]);
      let d = '';
      for (let i = 0; i < m; i++) for (let j = 0; j < i; j++) d += `M${P[i].map((v) => v.toFixed(1)).join(' ')}L${P[j].map((v) => v.toFixed(1)).join(' ')}`;
      g.path(d, { color: C.teal, w: m > 14 ? 0.7 : 1.4, opacity: 0.75 });
      for (const p of P) g.circle(...p, m > 14 ? 6 : 8);
      g.text(cx, cy + R + 32, n > 24 ? `only 24 of the ${n} guests are drawn` : `${n} guests, ${big(K[1].f(n))} ${n > 2 ? 'handshakes' : 'handshake'}`, { at: 'middle', size: 14, color: C.ink2, bold: n <= 24 });
      const a = axes(g, { x: S ? 50 : 350, y: S ? 312 : 40, w: S ? 296 : 316, h: S ? 200 : 236, xs: [0, 100], ys: [0, 5000], xt: [0, 50, 100], yt: [1000, 2000, 3000, 4000, 5000], fmt: big, xl: 'guests n', yl: 'steps of work' });
      const far = n > 50, X = a.X(n);
      g.line(X, a.Y(0), X, a.Y(K[1].f(n)), { color: C.faint, dash: '4 5', w: 1.5 });
      K.forEach(({ f, c }) => (a.curve(f, { color: c, w: 3, from: 1 }), g.circle(X, a.Y(f(n)), 6, { fill: c })));
      // The two numbers, in the empty corner of the graph.
      K.slice().reverse().forEach(({ t, o, f, c }, k) => {
        const y = a.Y(5000) + 20 + k * 38, x = a.X(3);
        tag(g, x, y, `${t}, ${o}`, { size: 13, color: c }), tag(g, x, y + 17, big(f(n)), { size: 16, bold: true, color: c });
      });
      ten.disabled = n >= 100;
      say(`${n} guests: ${big(K[1].f(n))} ${n > 2 ? 'handshakes' : 'handshake'}. ${n * 10 <= 100 ? `Ten times the guests, ${n * 10}: <b>${big(K[1].f(n * 10))}</b> handshakes.` : far ? 'Twice the guests is four times the handshakes.' : `Twice the guests, ${2 * n}: <b>${big(K[1].f(2 * n))}</b>.`}`);
    };
    const s = slider(under, { label: 'Guests', min: 2, max: 100, step: 1, value: 10 }, draw), ten = button(under, 'Ten times more', () => s.set(Math.min(100, s.get() * 10)));
    draw(10);
  },

  'greek-cards': (el, kit) => {
    const { button, C, dice, html, note, row, small } = kit, S = small(el);
    const G = [['\\alpha', 'AL-fa', 'the size of a step while learning; how much of each in a mix'], ['\\beta', 'BAY-ta', 'how much to remember, or how much noise to add'], ['\\gamma', 'GAM-ma', 'how much the future counts'], ['\\delta\\;\\Delta', 'DEL-ta', 'a small change or error; the big one is “a change in”'], ['\\epsilon', 'EP-si-lon', 'something tiny, or random noise'], ['\\eta', 'AY-ta', 'the size of a step, the same job as alpha'], ['\\theta', 'THAY-ta', 'all the knobs of the model'], ['\\lambda', 'LAM-da', 'how big a fine is: how much a second wish counts'], ['\\mu', 'mew', 'the average'], ['\\xi', 'k-SIGH', 'a random thing'], ['\\pi\\;\\Pi', 'pie', '3.14159, or a plan for what to do; the big one is “multiply all”'], ['\\rho', 'row', 'how closely two things go up and down together'], ['\\sigma\\;\\Sigma', 'SIG-ma', 'the spread, or a curve that squeezes any number between 0 and 1; the big one is “add all”'], ['\\tau', 'taw', 'temperature (how daring a chatbot may be), or a moment in time'], ['\\phi\\;\\psi', 'fie, sigh', 'the knobs of a second model'], ['\\omega', 'oh-MAY-ga', 'a weight, or a speed of turning']];
    const tex = (s) => katex.renderToString(s, { strict: false }), card = html('button'), under = row(el), dots = html('div'), say = note(el);
    let deck, known, turned;
    card.type = 'button';
    card.style.cssText = `display:grid;place-content:center;justify-items:center;gap:10px;width:min(100%,430px);height:${S ? 230 : 250}px;margin:4px auto 0;padding:14px 22px;border:1.5px solid ${C.line};border-radius:18px;cursor:pointer;font:inherit;text-align:center;box-shadow:0 2px 0 #e4e4e7,0 14px 34px rgba(0,0,0,.07);transition:background .2s`;
    under.style.justifyContent = 'center';
    dots.style.cssText = `display:grid;grid-template-columns:repeat(${S ? 8 : 16},1fr);gap:5px;margin-top:18px`;
    const shuffle = () => { const r = dice(7), rest = G.map((_, k) => k).filter((k) => k !== 6); for (let k = rest.length - 1; k > 0; k--) { const j = Math.floor(r() * (k + 1)); [rest[k], rest[j]] = [rest[j], rest[k]]; } deck = [6, ...rest]; known = new Set(); turned = false; };
    const draw = () => {
      const k = deck[0], done = !deck.length, big = S ? 76 : 88;
      card.style.background = turned || done ? '#eef8f7' : C.card;
      card.innerHTML = done ? '<span style="font-size:23px;line-height:1.35;font-weight:600">All sixteen.</span><span style="font-size:18px">Now nothing in a formula is nameless.</span>' : `<span style="font-size:${turned ? 46 : big}px;line-height:1.15">${tex(G[k][0])}</span>${turned ? `<span style="font-size:29px;font-weight:600;color:${C.teal}">${G[k][1]}</span><span style="font-size:17px;line-height:1.4;color:${C.ink2}">${G[k][2]}</span>` : ''}`;
      card.setAttribute('aria-label', done ? 'All known' : turned ? `${G[k][1]}. ${G[k][2]}` : 'A Greek letter. Press to turn the card.');
      turn.style.display = turned || done ? 'none' : '', yes.style.display = no.style.display = turned ? '' : 'none', again.style.display = done ? '' : 'none';
      dots.innerHTML = G.map(([t], j) => { const ok = known.has(j), now = j === k; return `<span style="display:grid;place-items:center;height:${S ? 44 : 46}px;font-size:16px;border-radius:9px;border:2px solid ${ok ? C.teal : now ? C.ink : C.line};color:${ok ? C.teal : C.muted}"><span style="line-height:1">${tex(t)}</span>${ok ? '<span style="font-size:12px;line-height:1;font-weight:700">✓</span>' : ''}</span>`; }).join('');
      say(done ? '' : turned ? `Did you have it? ${known.size} of 16 known.` : `Say its name out loud. ${known.size} of 16 known.`);
    };
    const flip = () => deck.length && ((turned = !turned), draw());
    card.onclick = flip;
    const turn = button(under, 'Turn it', flip);
    const yes = button(under, 'I knew it', () => (known.add(deck.shift()), (turned = false), draw()));
    const no = button(under, 'Again', () => { const k = deck.shift(); deck.splice(3, 0, k); turned = false; draw(); });
    const again = button(under, 'Start again', () => (shuffle(), draw()));
    under.before(card), say(''), el.insertBefore(dots, el.lastChild);
    shuffle();
    draw();
  },
};
