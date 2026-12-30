// The pictures of chapter 8. Everything is worked out live from the formulas on the pages.
// One colour, one meaning, in the whole chapter: teal = the question or the thing to look at, blue = what is offered or kept, amber = the message.
import { axes, button, C, dice, node, note, pick, play, row, shade, slider, small, svg } from '../kit.js';

// ---------- small sums ----------
const add = (r) => r.reduce((s, x) => s + x, 0);
const dot = (a, b) => add(a.map((x, i) => x * b[i]));
const tip = (A) => A[0].map((_, j) => A.map((r) => r[j]));
const times = (A, B) => A.map((r) => tip(B).map((c) => dot(r, c)));
const softmax = (r) => { const m = Math.max(...r), e = r.map((x) => Math.exp(x - m)), t = add(e); return e.map((x) => x / t); };
const range = (n) => Array.from({ length: n }, (_, k) => k);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const pc = (x) => (x > 0 && x < 0.005 ? '<1%' : `${Math.round(x * 100)}%`);
const num = (n) => Math.round(n).toLocaleString('en-US');
const two = (x) => (Math.abs(x) < 1e-9 ? '0' : x.toFixed(2));
const words = (n) => { for (const [k, w] of [[1e15, 'million billion'], [1e12, 'trillion'], [1e9, 'billion'], [1e6, 'million']]) if (n >= k) return `${+(n / k).toPrecision(3)} ${w}`; return num(n); };

// ---------- the toy of the chapter: duck, road, tired ----------
const W = { Q: [[0, 1], [0, 0], [1, 0], [0, 1]], K: [[2, 0], [1, 2], [0, 0], [0, 0]], V: [[10, 0], [0, 10], [0, 0], [0, 0]] };
const LAST = { tired: [0, 0, 2, 0], wide: [0, 0, 0, 2] };
function head(last = 'tired') {
  const X = [[1, 0, 1, 0], [0, 1, 0, 1], LAST[last]], Q = times(X, W.Q), K = times(X, W.K), V = times(X, W.V), S = times(Q, tip(K)), P = S.map((r) => r.map((s) => s / Math.SQRT2)), A = P.map(softmax);
  return { names: ['duck', 'road', last], X, Q, K, V, S, P, A, O: times(A, V) };
}

// ---------- small drawings used again and again ----------
// A box with one or more lines of words in the middle. A line may be { t, size, color, bold }.
function box(g, x, y, w, h, lines, o = {}) {
  const b = g.group();
  b.rect(x, y, w, h, { fill: o.fill || C.card, color: o.color === undefined ? C.faint : o.color, w: o.w || 1.5, r: o.r ?? 8 });
  const L = [].concat(lines).filter((l) => l != null && l !== '').map((l) => (typeof l === 'string' ? { t: l } : l)), sizes = L.map((l) => l.size || o.size || 14), all = add(sizes) * 1.3;
  let at = y + h / 2 - all / 2;
  L.forEach((l, i) => { b.text(x + w / 2, at + sizes[i] * 1.02, l.t, { at: 'middle', size: sizes[i], bold: l.bold ?? o.bold, color: l.color || o.ink }); at += sizes[i] * 1.3; });
  return b;
}
// A letter with a small letter below or above it: 'W_Q', 'K^T'.
function sym(g, x, y, s, o = {}) {
  const [, a, k, b] = s.match(/^([^_^]+)([_^]?)(.*)$/), n = g.text(x, y, a, { math: true, size: 17, ...o });
  if (b) n.append(Object.assign(node('tspan', { dy: k === '_' ? 4 : -6, 'font-size': (o.size || 17) * 0.68, 'font-style': 'normal' }), { textContent: b }));
  return n;
}
// Something in the drawing that can be tapped, or reached with Tab and Enter. (The book listens to keydown itself, so keyup.)
function tap(g, name, on) {
  const n = g.el || g;
  for (const [k, v] of Object.entries({ role: 'button', tabindex: 0, 'aria-label': name, style: 'cursor:pointer' })) n.setAttribute(k, v);
  n.addEventListener('click', on);
  n.addEventListener('keyup', (e) => e.key === 'Enter' && on());
  return g;
}
// A row of controls that stands above its picture.
const above = (el) => { const r = row(el); r.style.margin = '0 0 16px'; return r; };
// The future: striped, so that it reads without colour.
function hatch(g, x, y, w, h, o = {}) {
  const s = o.step || 8, c = g.group();
  c.rect(x, y, w, h, { fill: '#f4f4f5', r: o.r ?? 6 });
  let d = '';
  for (let k = s; k < w + h; k += s) d += `M${x + Math.min(k, w)} ${y + Math.max(0, k - w)}L${x + Math.max(0, k - h)} ${y + Math.min(k, h)}`;
  c.path(d, { color: '#d4d4d8', w: 1.2 });
  return c;
}
const meter = (g, x, y, r, v) => { // a round gate, filled up to v
  g.circle(x, y, r, { fill: C.card });
  if (v > 0.995) g.circle(x, y, r, { fill: C.tealSoft });
  else if (v > 0.005) { const h = r - 2 * r * v, a = Math.sqrt(r * r - h * h); g.path(`M${x - a} ${y + h}A${r} ${r} 0 ${v > 0.5 ? 1 : 0} 0 ${x + a} ${y + h}Z`, { fill: C.tealSoft }); }
  g.add('circle', { cx: x, cy: y, r, fill: 'none', stroke: C.teal, 'stroke-width': 2.5 });
};
const HUE = { Q: { color: C.teal, fill: '#d5f0ec' }, K: { color: C.blue, fill: '#dfe8fd' }, V: { color: C.amber, fill: '#fdeccb' } };
// A small table as cells. An empty cell (null) belongs to the other head: pale, without a number.
function cells(g, x, y, M, cw, ch, o) {
  M.forEach((r, i) => r.forEach((v, j) => {
    const s = (v !== null && o.on?.(i, j, v)) || {};
    g.rect(x + j * cw + 1, y + i * ch + 1, cw - 2, ch - 2, { fill: v === null ? '#fafafa' : s.fill || o.fill, color: v === null ? '#d4d4d8' : o.color, w: 1.5, r: 4 });
    if (v !== null) g.text(x + (j + 0.5) * cw, y + (i + 0.5) * ch + 5, o.fmt ? o.fmt(v) : v, { at: 'middle', size: o.size || 15, bold: true, color: s.color });
  }));
  o.rows?.forEach((n, i) => g.text(x - 7, y + (i + 0.5) * ch + 5, n, { at: 'end', size: cw < 32 ? 13 : 14 }));
  const mid = x + (M[0].length * cw) / 2;
  if (o.name) g.text(mid, y - 12, o.name, { at: 'middle', size: 14, bold: true });
  if (o.shape) (o.small ? o.shape.split(', ') : [o.shape]).forEach((t, i) => g.text(mid, y + M.length * ch + 19 + i * 16, o.small && !i ? t + ',' : t, { at: 'middle', size: 12, color: C.ink2 }));
}
const go = (id, t) => `<a class="b-ref" data-sec="${id}">${t}</a>`;
const TOKENS = ['The', 'American', 'flag', 'is', 'red', ',', 'white', ',', 'and'];
const DUCK = 'The duck did not cross the road because it was too tired'.split(' ');

export default {
  'it-who': (el) => {
    const S = small(el), w = S ? 360 : 680, ctl = above(el), g = svg(el, w, S ? 420 : 330, 'The duck sentence. A line runs from the last word back to the word that it is about.'), say = note(el);
    const draw = (k) => {
      g.clear();
      const last = ['tired', 'wide'][k], who = ['duck', 'road'][k], at = {}, rows = S ? [[0, 4], [4, 8], [8, 12]] : [[0, 12]], y0 = S ? 74 : 112, gap = S ? 68 : 0, size = 17;
      const arc = g.group(), all = [...DUCK.slice(0, 11), last];
      rows.forEach(([a, b], r) => {
        const line = g.group();
        let x = 0;
        for (let i = a; i < b; i++) {
          const key = i === 8 || i === 11 || all[i] === who, t = line.text(0, y0 + r * gap, all[i], { size, bold: key, color: key ? C.ink : C.ink2 }), wide = t.getComputedTextLength() + 14;
          if (key) line.el.insertBefore(node('rect', { x, y: y0 + r * gap - 22, width: wide, height: 32, rx: 7, fill: all[i] === who ? '#e4f5f2' : C.card, stroke: all[i] === who ? C.teal : i === 11 ? C.ink : C.faint, 'stroke-width': all[i] === who ? 2.5 : 1.5 }), t);
          t.setAttribute('x', x + 7);
          at[i] = { x, w: wide, y: y0 + r * gap };
          x += wide + (S ? 2 : 1);
        }
        const dx = (w - x) / 2;
        line.el.setAttribute('transform', `translate(${dx} 0)`);
        for (let i = a; i < b; i++) at[i].x += dx;
      });
      const p = at[all.indexOf(who)], q = at[11], it = at[8], px = p.x + p.w / 2, qx = q.x + q.w / 2, label = `who can be too ${last}?`;
      if (S) {
        arc.path(`M${q.x + q.w} ${q.y - 6}C355 ${q.y - 10} 356 ${q.y - 40} 356 ${q.y - 70}V${p.y - 6}C356 ${p.y - 46} ${px} ${p.y - 58} ${px} ${p.y - 32}`, { color: C.teal, w: 3 });
        arc.path(`M${px - 6} ${p.y - 36}L${px} ${p.y - 25}L${px + 6} ${p.y - 36}Z`, { fill: C.teal });
        arc.text(px + 14, p.y - 52, label, { size: 14, color: C.teal, bold: true });
      } else {
        const t = 34;
        arc.path(`M${qx} ${q.y - 24}C${qx} ${t - 14} ${px} ${t - 14} ${px} ${p.y - 34}`, { color: C.teal, w: 3 });
        arc.path(`M${px - 6} ${p.y - 36}L${px} ${p.y - 25}L${px + 6} ${p.y - 36}Z`, { fill: C.teal });
        arc.text((px + qx) / 2, 28, label, { at: 'middle', size: 15, color: C.teal, bold: true });
      }
      g.text(it.x + it.w / 2, it.y + 32, `= the ${who}`, { at: S ? 'start' : 'middle', bold: true, color: C.teal, size: 15 }).setAttribute('x', S ? it.x : it.x + it.w / 2);
      const cy = S ? 290 : 200, cw = S ? 160 : 210, sx = S ? 14 : 120;
      [['it', [0.2, -0.5, 0.1, 0.4]], ['duck', [0.9, 0.3, -0.7, 0.6]]].forEach(([name, v], i) => {
        const x = sx + i * (cw + (S ? 12 : 20));
        g.rect(x, cy, cw, 74, { fill: C.card, color: C.faint, w: 1.5, r: 9 });
        g.text(x + 14, cy + 26, `card for “${name}”`, { size: 14, bold: true });
        v.forEach((n, j) => g.text(x + 14 + (j + 0.5) * ((cw - 28) / 4), cy + 54, String(n).replace('-', '−'), { at: 'middle', size: 13, mono: true, color: C.ink2 }));
      });
      g.text(w / 2, cy + 100, 'the same numbers in both sentences', { at: 'middle', size: 14, color: C.ink2 });
      g.text(w / 2, cy + 119, '(numbers made up)', { at: 'middle', size: 12, color: C.muted });
      say(k ? '“It” is <b>the road</b>. A road can be too wide to cross. A tired road makes no sense.' : '“It” is <b>the duck</b>. A duck can be tired. A road can’t.');
    };
    pick(ctl, ['… too tired', '… too wide'], draw);
    draw(0);
  },

  'rnn-fade': (el) => {
    const S = small(el), w = S ? 360 : 680, g = svg(el, w, 330, 'Bars that show how much the first word still counts after more and more words.'), ctl = row(el), say = note(el);
    const draw = (k) => {
      g.clear();
      const a = axes(g, { x: 34, y: 44, w: w - 52, h: 226, xs: [-0.7, 50.7], ys: [0, 2], xt: [0, 10, 20, 30, 40, 50], yt: [0, 1, 2], xl: 'words later', yl: 'how much word 1 still counts' }), bw = (a.X(1) - a.X(0)) * 0.72;
      let over = 0;
      for (let t = 0; t <= 50; t++) {
        const v = k ** t, x = a.X(t) - bw / 2, y = a.Y(Math.min(v, 2)), big = v > 2;
        if (big) over ||= t;
        g.rect(x, y, bw, a.Y(0) - y, { fill: big ? C.red : t ? C.teal : C.ink, r: Math.min(2, bw / 3) });
        if (big) g.path(`M${x} ${y - 3}L${x + bw / 2} ${y - 10}L${x + bw} ${y - 3}Z`, { fill: C.red });
      }
      const end = k ** 50, tag = k === 1 ? '1' : end >= 100 ? num(end) : end >= 0.1 ? end.toFixed(1) : end.toPrecision(1), e = a.X(50);
      if (over) g.text(a.X(50), a.Y(2) - 15, 'explodes', { at: 'end', bold: true, color: C.red, size: 15 });
      if (end < 0.01) g.text(e, a.Y(0) - 30, 'gone', { at: 'end', bold: true, size: 15 }), g.arrow(e - 14, a.Y(0) - 24, e - 4, a.Y(0) - 5, { w: 1.5, head: 7 });
      if (k === 1) g.text(a.X(25), a.Y(1) - 12, 'balanced on a needle', { at: 'middle', bold: true, size: 15 });
      say(`${k.toFixed(2)} multiplied by itself 50 times = <b>${tag}</b>. ${k === 1 ? 'Nothing fades. One hair to either side, and it does.' : over ? 'The red bars are cut off here. They go on above the picture.' : ''}`);
    };
    slider(ctl, { label: 'keep', min: 0.8, max: 1.2, step: 0.01, value: 0.9, fmt: (v) => v.toFixed(2) }, draw);
    draw(0.9);
  },

  'lstm-cell': (el) => {
    const S = small(el), w = S ? 360 : 680, h = S ? 366 : 350, g = svg(el, w, h, 'The cell as a belt. A forget gate sits on it, an input gate adds to it, and an output gate shows a part of it.'), ctl = row(el), say = note(el), v = { f: 0.9, i: 0.5, o: 0.8 };
    const p = S ? { old: [2, 50], f: 88, plus: 160, out: 262, cell: [300, 58], r: 23, y: 78 } : { old: [6, 92], f: 190, plus: 350, out: 486, cell: [578, 96], r: 29, y: 82 };
    const draw = () => {
      g.clear();
      const { y, r } = p, kept = v.f * 2, put = v.i, c = kept + put, page = v.o * Math.tanh(c), big = S ? 14 : 16;
      g.rect(p.old[0] + 20, y - 19, w - 50, 38, { fill: '#ececef', r: 0 });
      g.text(p.f, y - r - 28, 'forget gate', { at: 'middle', size: 13, bold: true });
      g.text(p.f, y - r - 12, `keeps ${pc(v.f)}`, { at: 'middle', size: 12, color: C.ink2 });
      box(g, p.old[0], y - 27, p.old[1], 54, [{ t: 'old cell', size: 12 }, { t: '2.00', size: big, bold: true }]);
      const val = (x, yy, t, o) => g.text(x, yy, t, { at: 'middle', size: big, bold: true, ...o });
      val((p.f + p.plus + (S ? 5 : 8)) / 2, y + 5, kept.toFixed(2));
      // up from below: the new thought through the input gate
      const gy = y + (S ? 100 : 92), ty = gy + (S ? 82 : 78);
      g.arrow(p.plus, gy - r, p.plus, y + 17, { color: C.ink2 });
      g.line(p.plus, ty - 22, p.plus, gy + r, { color: C.ink2 });
      g.text(p.plus - 9, gy - r - 14, `+ ${put.toFixed(2)}`, { at: 'end', size: big, bold: true });
      box(g, p.plus - (S ? 42 : 60), ty - 22, S ? 84 : 120, 48, [{ t: 'new thought', size: 12 }, { t: '1.00', size: big, bold: true }]);
      g.text(p.plus - r - 8, gy, 'input gate', { at: 'end', size: 13, bold: true });
      g.text(p.plus - r - 8, gy + 16, `lets in ${pc(v.i)}`, { at: 'end', size: 12, color: C.ink2 });
      // down: what is shown
      const sy = y + (S ? 60 : 62), oy = sy + (S ? 74 : 72), hy = oy + (S ? 60 : 56);
      g.line(p.out, y + 19, p.out, sy - 15, { color: C.ink2 });
      g.line(p.out, sy + 15, p.out, oy - r, { color: C.ink2 });
      g.arrow(p.out, oy + r, p.out, hy, { color: C.ink2 });
      box(g, p.out - 26, sy - 15, 52, 30, 'tanh', { size: 13 });
      val(p.out + 9, (sy + 15 + oy - r) / 2 + 5, Math.tanh(c).toFixed(2), { at: 'start', size: 13, color: C.ink2, bold: false });
      g.text(p.out + r + 7, oy, S ? 'output' : 'output gate', { size: 13, bold: true });
      g.text(p.out + r + 7, oy + 16, `shows ${pc(v.o)}`, { size: 12, color: C.ink2 });
      box(g, p.out - 46, hy, 92, 48, [{ t: 'the page h', size: 12 }, { t: page.toFixed(2), size: big, bold: true }]);
      g.circle(p.plus, y, 16, { fill: C.card, color: C.ink, w: 2 });
      g.path(`M${p.plus - 7} ${y}h14M${p.plus} ${y - 7}v14`, { w: 2.5 });
      box(g, p.cell[0], y - 27, p.cell[1], 54, [{ t: 'new cell', size: 12 }, { t: c.toFixed(2), size: big, bold: true, color: C.teal }], { color: C.teal, w: 2.5 });
      [[p.f, y, v.f], [p.plus, gy, v.i], [p.out, oy, v.o]].forEach(([x, yy, q]) => (meter(g, x, yy, r, q), g.text(x, yy + 5, q.toFixed(2), { at: 'middle', size: 13, bold: true })));
      say(`${v.f.toFixed(2)} × 2 + ${v.i.toFixed(2)} × 1 = <b>${c.toFixed(2)}</b> stays in the cell. ${v.o.toFixed(2)} × tanh(${c.toFixed(2)}) = <b>${page.toFixed(2)}</b> is shown.`);
    };
    for (const [k, l] of [['f', 'forget'], ['i', 'input'], ['o', 'output']]) slider(ctl, { label: l, min: 0, max: 1, step: 0.05, value: v[k], fmt: (x) => x.toFixed(2) }, (x) => ((v[k] = x), draw()));
    draw();
  },

  squeeze: (el) => {
    const S = small(el), w = S ? 360 : 680, pw = S ? 340 : 316, h = 292, g = svg(el, w, S ? h * 2 + 6 : h, 'Two ways to translate: through one page of fixed size, or looking back at every word.'), ctl = row(el), say = note(el);
    const draw = (n) => {
      g.clear();
      const pick = Math.round((n - 1) * 0.62), per = 8000 / n, tight = per < 400, at = (i) => ((i + 0.5) / n) * (pw - 24) + 12, bw = Math.min(30, ((pw - 24) / n) * 0.74);
      const panel = (dx, dy, title, sub) => { const q = g.group({ transform: `translate(${dx} ${dy})` }); q.rect(0, 0, pw, h, { fill: '#fafafa', r: 10 }); q.text(14, 26, title, { bold: true, size: 16 }); q.text(14, 45, sub, { size: 13, color: C.ink2 }); return q; };
      const a = panel(S ? 10 : 0, 0, 'Everything through one page', `${n} English words`), b = panel(S ? 10 : w - pw, S ? h + 6 : 0, 'Looking back', `${n} English words, each with its own page`);
      const m = pw / 2, px = 58, pwid = pw - 116;
      for (let i = 0; i < n; i++) {
        const c = i === pick ? C.teal : '#c9c9cf', sx = px + (i / n) * pwid, sw = pwid / n;
        a.path(`M${at(i)} 74L${sx + sw / 2} 134`, { color: i === pick ? C.teal : '#d4d4d8', w: i === pick ? 2.5 : 1.2 });
        a.rect(at(i) - bw / 2, 58, bw, 16, { fill: c, r: Math.min(4, bw / 3) });
        a.rect(sx + (n > 25 ? 0.4 : 1), 135, sw - (n > 25 ? 0.8 : 2), 30, { fill: i === pick ? C.teal : C.blueSoft, r: 0 });
      }
      a.rect(px - 2, 132, pwid + 4, 36, { fill: 'none', color: C.ink, w: 2, r: 5 });
      a.text(m, 188, `8,000 / ${n} = ${num(per)} numbers per word`, { at: 'middle', size: 15, bold: true, color: tight ? C.red : C.ink });
      a.arrow(m, 198, m, 236);
      const share = softmax(range(n).map((i) => -(((i - pick) / 1.3) ** 2) / 2 + (((i * 7) % 5) - 2) * 0.35 - (i === pick ? 0 : 1)));
      for (let i = 0; i < n; i++) if (i !== pick) b.path(`M${at(i)} 101L${m} 234`, { color: '#b4b4bd', w: Math.max(0.8, share[i] * 26) });
      b.path(`M${at(pick)} 101L${m} 234`, { color: C.teal, w: Math.max(4, share[pick] * 16) });
      for (let i = 0; i < n; i++) b.rect(at(i) - bw / 2, 58, bw, 16, { fill: i === pick ? C.teal : '#c9c9cf', r: Math.min(4, bw / 3) }), b.rect(at(i) - bw / 2, 78, bw, 23, { fill: i === pick ? C.tealSoft : C.blueSoft, r: Math.min(3, bw / 3) });
      for (const q of [a, b]) box(q, m - 82, 238, 164, 36, 'next French word', { bold: true });
      say(tight ? `${n} words in one page: only ${num(per)} numbers each. <b>Things get lost.</b> When looking back, every word still has its whole page.` : `One page, ${n} words: each word gets a slice of ${num(per)} numbers. When looking back, nobody has to share.`);
    };
    slider(ctl, { label: 'words in the sentence', min: 3, max: 40, step: 1, value: 8 }, draw);
    draw(8);
  },

  'three-lists': (el) => {
    const S = small(el), w = S ? 360 : 680, ctl = above(el), g = svg(el, w, S ? 372 : 400, 'The card of a word goes through three tables and becomes a question, a label and a message.'), say = note(el), T = head(), D = [['Q', 'looks for', C.teal, '#d5f0ec', 'query'], ['K', 'offers', C.blue, '#dfe8fd', 'key'], ['V', 'passes on', C.amber, '#fdeccb', 'value']];
    let who = 2, l = 0;
    const grid = (g, x, y, M, cw, ch, on) => { g.path(`M${x + 5} ${y}H${x}V${y + M.length * ch}H${x + 5}M${x + M[0].length * cw - 5} ${y}H${x + M[0].length * cw}V${y + M.length * ch}H${x + M[0].length * cw - 5}`, { w: 1.8, color: C.ink2 }); M.forEach((r, i) => r.forEach((v, j) => g.text(x + (j + 0.5) * cw, y + (i + 0.5) * ch + 5, v, { at: 'middle', size: 14, mono: true, ...on?.(i, j) }))); };
    const draw = () => {
      g.clear();
      const cw = S ? 38 : 32, ch = 34, x = S ? 112 : 64, y = S ? 48 : 150, k = D[l];
      g.rect(x + 3, y + who * ch + 3, 4 * cw - 6, ch - 6, { fill: '#d4d4d8', r: 6 });
      grid(g, x, y, T.X, cw, ch, (i) => ({ bold: i === who, color: i === who ? C.ink : C.muted }));
      T.names.forEach((n, i) => g.text(x - 10, y + (i + 0.5) * ch + 5, n, { at: 'end', size: 15, bold: i === who, color: i === who ? C.ink : C.muted }));
      sym(g, x + 2 * cw, y - 14, 'X', { at: 'middle', size: 18 });
      g.text(x + 2 * cw + 14, y - 14, 'the cards', { size: 13, color: C.ink2 });
      const lane = (n, d, x1, y1, wx, wy, ox, on) => {
        const q = g.group({ opacity: on ? 1 : 0.32 }), [L, says, c, soft] = d, M = W[L], out = T[L][who], my = wy + 2 * 24;
        q.path(S ? `M${x1} ${y1}V${wy - 14}` : `M${x1} ${y1}C${x1 + 60} ${y1} ${wx - 90} ${my} ${wx - 30} ${my}`, { color: c, w: 3 });
        q.path(S ? `M${x1 - 6} ${wy - 16}L${x1} ${wy - 5}L${x1 + 6} ${wy - 16}Z` : `M${wx - 32} ${my - 6}L${wx - 21} ${my}L${wx - 32} ${my + 6}Z`, { fill: c });
        q.rect(wx, wy, 72, 96, { fill: soft, r: 4 });
        grid(q, wx, wy, M, 36, 24);
        sym(q, S ? wx - 10 : wx - 16, S ? wy + 54 : wy + 14, `W_${L}`, { at: 'end', color: c, size: 18 });
        q.arrow(wx + 80, my, ox - 10, my, { color: c, w: 3 });
        q.rect(ox, my - 19, 84, 38, { fill: c, r: 8 });
        out.forEach((v, j) => q.text(ox + 42 * (j + 0.5), my + 6, v, { at: 'middle', mono: true, bold: true, size: 17, color: '#fff' }));
        q.text(S ? ox + 42 : ox + 96, S ? my - 30 : my - 3, says, { at: S ? 'middle' : 'start', bold: true, size: 15, color: C.ink });
        q.text(S ? ox + 42 : ox + 96, S ? my + 40 : my + 15, `the ${d[4]} ${L.toLowerCase()}`, { at: S ? 'middle' : 'start', size: 13, color: C.ink2 });
        if (!S) tap(q, d[4], () => lists.set(n));
      };
      if (S) lane(l, k, x + 2 * cw, y + 3 * ch + 8, 152, 246, 266, true);
      else D.forEach((d, i) => lane(i, d, x + 4 * cw + 10, y + (who + 0.5) * ch, 338, 14 + i * 132, 470, i === l));
      const row = T.X[who], sums = [0, 1].map((j) => `${row.map((v, i) => `${v}×${W[k[0]][i][j]}`).join(' + ')} = <b>${T[k[0]][who][j]}</b>`);
      say(`The ${k[4]} of “${T.names[who]}”, one column of the table at a time:<br>${sums.join('<br>')}`);
    };
    pick(ctl, T.names, (k) => ((who = k), draw()), who);
    const lists = pick(ctl, D.map((d) => d[4]), (k) => ((l = k), draw()), l);
    draw();
  },

  'match-table': (el) => {
    const S = small(el), w = S ? 360 : 680, T = head(), c = S ? 76 : 96, x0 = S ? 126 : 250, y0 = 116, g = svg(el, w, y0 + 3 * c + 10, 'Three questions on the left, three labels on top, and one score at every crossing.'), say = note(el);
    let i = 2, j = 0;
    const draw = () => {
      g.clear();
      const cell = (x, y, v, col, on) => { g.rect(x, y, 32, 30, { fill: on ? col : C.card, color: col, w: 2, r: 5 }); g.text(x + 16, y + 21, v, { at: 'middle', size: 16, mono: true, bold: true, color: on ? '#fff' : col }); };
      if (!S) g.text(20, 58, 'labels, on top', { size: 14, bold: true, color: C.blue }), g.text(20, 88, 'questions, on the left', { size: 14, bold: true, color: C.teal });
      else g.text(4, 40, 'labels', { size: 13, bold: true, color: C.blue }), g.text(4, 100, 'questions', { size: 13, bold: true, color: C.teal });
      g.rect(x0 + 3, y0 + i * c + 3, 3 * c - 6, c - 6, { fill: '#eef8f6', r: 8 });
      g.rect(x0 + j * c + 3, y0 + 3, c - 6, 3 * c - 6, { fill: '#e8effe', r: 8, opacity: 0.8 });
      T.names.forEach((n, a) => {
        const y = y0 + (a + 0.5) * c, x = x0 + (a + 0.5) * c;
        g.text(x0 - 78, y + 5, n, { at: 'end', size: 15, bold: a === i });
        T.Q[a].forEach((v, k) => cell(x0 - 70 + k * 33, y - 15, v, C.teal, a === i));
        g.text(x, 24, n, { at: 'middle', size: 15, bold: a === j });
        T.K[a].forEach((v, k) => cell(x - 16, 38 + k * 34, v, C.blue, a === j));
      });
      T.S.forEach((r, a) => r.forEach((v, b) => {
        const on = a === i && b === j, q = g.group(), x = x0 + b * c, y = y0 + a * c;
        q.rect(x + 8, y + 8, c - 16, c - 16, { fill: on ? C.ink : C.card, color: on ? C.ink : C.faint, w: 1.5, r: 9 });
        q.text(x + c / 2, y + c / 2 + 9, v, { at: 'middle', size: 26, bold: true, color: on ? '#fff' : C.ink });
        tap(q, `${T.names[a]} asks ${T.names[b]}`, () => { i = a; j = b; draw(); });
      }));
      say(`“${T.names[i]}” asks “${T.names[j]}”: ${T.Q[i][0]} × ${T.K[j][0]} + ${T.Q[i][1]} × ${T.K[j][1]} = <b>${T.S[i][j]}</b>`);
    };
    draw();
  },

  'too-loud': (el) => {
    const S = small(el), w = S ? 360 : 680, ctl = above(el), g = svg(el, w, S ? 486 : 290, 'Left, how far random scores spread. Right, the shares that softmax makes from six of them.'), say = note(el), N = [4, 16, 64, 256];
    // One set of long random lists; a shorter list is the beginning of a longer one, so it is always the same six words.
    // (The dice are chosen so that the same word leads at every length.)
    const r = dice(5), raw = N.map(() => []);
    for (let t = 0; t < 2000; t++) for (let i = 1, s = 0; i <= 256; i++) (s += r.normal() * r.normal()), N.includes(i) && raw[N.indexOf(i)].push(s);
    const e = dice(13377), q = range(256).map(e.normal), ks = range(6).map(() => range(256).map(e.normal)), six = N.map((n) => ks.map((k) => dot(k.slice(0, n), q.slice(0, n))));
    let at = 3, root = 0;
    const draw = () => {
      g.clear();
      const by = root ? Math.sqrt(N[at]) : 1, all = raw[at].map((x) => x / by), sd = Math.sqrt(add(all.map((x) => x * x)) / all.length), share = softmax(six[at].map((x) => x / by)), top = Math.max(...share);
      const hw = S ? 330 : 330, x0 = S ? 15 : 6, base = 214, X = (v) => x0 + hw / 2 + (v / 45) * (hw / 2), bin = Array(45).fill(0);
      all.forEach((x) => { const k = Math.floor((x + 45) / 2); if (bin[k] != null) bin[k]++; });
      const max = Math.max(...bin);
      g.text(x0, 20, 'Where 2,000 random scores land', { bold: true, size: 15 });
      bin.forEach((n, k) => n && g.rect(X(-45 + 2 * k) + 0.6, base - (n / max) * 126, hw / 45 - 1.2, (n / max) * 126, { fill: '#c9c9cf', r: 1.5 }));
      g.line(x0, base, x0 + hw, base, { color: C.faint, w: 1.5 });
      for (const v of [-40, -20, 0, 20, 40]) g.text(X(v), base + 18, String(v).replace('-', '−'), { at: 'middle', size: 12, color: C.muted });
      g.text(x0 + hw / 2, base + 38, 'score', { at: 'middle', size: 13, color: C.ink2 });
      g.path(`M${X(-sd)} 72V60H${X(sd)}V72`, { color: C.teal, w: 3 });
      g.text(X(0), 50, `typical size ${sd.toFixed(1)}`, { at: 'middle', bold: true, color: C.teal, size: 15 });
      const bx = S ? 15 : 386, by0 = S ? 262 : 0, bw = (S ? 330 : 288) / 6, b2 = by0 + 194;
      g.text(bx, by0 + 20, 'Softmax shares of six such words', { bold: true, size: 15 });
      share.forEach((p, i) => {
        const hh = Math.max(1.5, p * 134), hot = p === top;
        g.rect(bx + i * bw + 5, b2 - hh, bw - 10, hh, { fill: hot ? C.teal : '#c9c9cf', r: 4 });
        g.text(bx + (i + 0.5) * bw, b2 - hh - 7, pc(p), { at: 'middle', size: 13, bold: hot, color: hot ? C.teal : C.ink2 });
        g.text(bx + (i + 0.5) * bw, b2 + 18, i + 1, { at: 'middle', size: 12, color: C.muted });
      });
      g.line(bx, b2, bx + bw * 6, b2, { color: C.faint, w: 1.5 });
      say(`Lists of ${N[at]} numbers${root ? `, divided by √${N[at]} = ${by}` : ''}. Typical score <b>${sd.toFixed(1)}</b>, biggest share <b>${pc(top)}</b>.`);
    };
    slider(ctl, { label: 'numbers in each list', min: 0, max: 3, step: 1, value: 3, fmt: (k) => N[k] }, (k) => ((at = k), draw()));
    pick(ctl, ['as it is', 'divide by the root'], (k) => ((root = k), draw()));
    draw();
  },

  'mix-it': (el) => {
    const S = small(el), w = S ? 360 : 680, g = svg(el, w, S ? 500 : 316, 'One bar cut into three shares, and a triangle with the mix inside.'), ctl = row(el), say = note(el), V = head().V, names = ['duck', 'road', 'tired'], col = [C.teal, C.blue, '#8b8b94'], s = [4, 2, 0];
    const draw = () => {
      g.clear();
      const a = softmax(s.map((x) => x / Math.SQRT2)), o = times([a], V)[0], bw = S ? 336 : 300, x0 = S ? 12 : 6;
      g.text(x0, 24, 'The attention of “tired”: one whole cake', { bold: true, size: 15 });
      let x = x0;
      a.forEach((p, i) => { g.rect(x, 40, p * bw, 44, { fill: col[i], r: 0 }); x += p * bw; });
      names.forEach((n, i) => {
        const y = 116 + i * 34;
        g.rect(x0, y - 14, 18, 18, { fill: col[i], r: 4 });
        g.text(x0 + 28, y, i === 2 ? 'itself' : `the ${n}`, { size: 15 });
        g.text(x0 + 148, y, pc(a[i]), { at: 'end', size: 16, bold: true });
        g.text(x0 + 164, y, `of  [${V[i].join(', ')}]`, { size: 14, mono: true, color: C.ink2 });
      });
      if (!S) g.text(x0, 238, 'The mix', { bold: true, size: 15 }), g.text(x0, 262, `[${o.map((v) => v.toFixed(2)).join(', ')}]`, { mono: true, size: 18, bold: true, color: C.ink });
      const q = axes(g, { x: S ? 52 : 400, y: S ? 242 : 34, w: 226, h: 212, xs: [0, 10], ys: [0, 10], xt: [0, 5, 10], yt: [5, 10], xl: 'duck-ness', yl: 'road-ness' }), P = V.map((v) => [q.X(v[0]), q.Y(v[1])]), m = [q.X(o[0]), q.Y(o[1])];
      g.path(`M${P.map((p) => p.join(' ')).join('L')}Z`, { fill: '#e4f5f2', color: C.tealSoft, w: 1.5 });
      P.forEach((p, i) => a[i] > 0.01 && g.line(...m, ...p, { color: col[i], w: 1 + a[i] * 9, opacity: 0.75 }));
      P.forEach((p, i) => g.circle(...p, 6, { fill: col[i] }));
      const far = (p) => Math.hypot(p[0] - m[0], p[1] - m[1]) > 46; // no name under the name of the mix
      if (far(P[0])) g.text(P[0][0] + 11, P[0][1] - 4, 'duck', { size: 14 });
      if (far(P[1])) g.text(P[1][0] + 12, P[1][1] + 4, 'road', { size: 14 });
      if (far(P[2])) g.text(P[2][0] + 12, P[2][1] - 26, 'tired', { size: 14 });
      g.circle(...m, 10, { fill: C.ink, color: '#fff', w: 3 });
      g.text(m[0] + 16, m[1] + (o[1] > 8 ? 5 : -10), 'the mix', { bold: true, size: 15 });
      say(`${a.map((p, i) => `${p.toFixed(2)} × [${V[i].join(', ')}]`).join(' + ')} = <b>[${o.map((v) => v.toFixed(2)).join(', ')}]</b>`);
    };
    const sl = names.map((n, i) => slider(ctl, { label: `match with ${n}`, min: 0, max: 8, step: 0.5, value: s[i] }, (v) => ((s[i] = v), draw())));
    button(ctl, 'Back to our numbers', () => [4, 2, 0].forEach((v, i) => sl[i].set(v)));
    draw();
  },
  // The main picture. On a computer the whole head stands there at once; on a phone each step gets the whole width.
  'att-machine': (el) => {
    const S = small(el), w = S ? 360 : 680, h = S ? 372 : 558, top = above(el), g = svg(el, w, h, 'All the tables of one attention head, from the cards to the mix, with their numbers.'), ctl = row(el), say = note(el);
    const STEP = [['The cards', 'One row per word.', 'Four numbers each.'], ['Three lists', 'Every card goes through', 'three learned tables.'], ['Match', 'Tip K over. Every question', 'meets every label.'], ['Turn it down', 'Divide each match', 'by the root of 2.'], ['Share', 'Softmax: every row becomes', 'one whole cake.'], ['Mix', 'Take that share of every', 'message, and add up.']];
    let T = head(), step = 6, sel = ['O', 2, 0], stop;
    const table = (k) => ({ WQ: W.Q, WK: W.K, WV: W.V, KT: tip(T.K), Q2: T.Q, V2: T.V })[k] || T[k], home = { Q2: 'Q', V2: 'V' };
    const text = (k, v) => ('PAO'.includes(k) ? two(v) : String(v));
    // name: [x, y, width of a cell, height of a cell, the step it arrives in]
    const WIDE = { X: [66, 170, 26, 28, 1], WQ: [250, 34, 40, 23, 2], WK: [394, 34, 40, 23, 2], WV: [538, 34, 40, 23, 2], Q: [250, 170, 40, 28, 2], K: [394, 170, 40, 28, 2], V: [538, 170, 40, 28, 2], Q2: [60, 424, 26, 30, 3], KT: [132, 358, 32, 26, 3], S: [132, 424, 32, 30, 3], P: [264, 424, 39, 30, 4], A: [418, 424, 40, 30, 5], V2: [574, 332, 46, 26, 6], O: [574, 424, 46, 30, 6] };
    const PHONE = [{ X: [108, 162, 56, 42] }, { X: [44, 236, 18, 30], WQ: [134, 130, 32, 22], WK: [214, 130, 32, 22], WV: [294, 130, 32, 22], Q: [134, 236, 32, 30], K: [214, 236, 32, 30], V: [294, 236, 32, 30] }, { Q2: [54, 212, 34, 38], KT: [152, 138, 56, 32], S: [152, 212, 56, 38] }, { S: [50, 176, 34, 42], P: [204, 176, 50, 42] }, { P: [48, 176, 44, 42], A: [216, 176, 46, 42] }, { A: [50, 220, 44, 34], V2: [224, 130, 58, 26], O: [224, 220, 58, 34] }];
    const made = ([k, i, j]) => { // the numbers that a number was made of
      const line = (n, b, c) => range(n).map((x) => (c === 'r' ? [b, i, x, 1] : [b, x, j, 2]));
      if ('QKV'.includes(k)) return [...line(4, 'X', 'r'), ...line(4, `W${k}`, 'c')];
      if (k === 'S') return [...line(2, 'Q2', 'r'), ...line(2, 'KT', 'c')];
      if (k === 'P') return [['S', i, j, 1]];
      if (k === 'A') return line(3, 'P', 'r');
      return k === 'O' ? [...line(3, 'A', 'r'), ...line(3, 'V2', 'c')] : [];
    };
    const tell = () => {
      const [k, i, j] = sel, n = T.names, v = table(k)[i][j], sum = (a, b, d = 0) => a.map((x, m) => `${d ? x.toFixed(d) : x}×${b[m]}`).join(' + '), at = ['first', 'second'][j];
      if (k === 'X') return `One of the four numbers on the card of “${n[i]}”: <b>${v}</b>. We made it up.`;
      if (k[0] === 'W') return `<b>${v}</b> is a knob in the table that makes the ${{ Q: 'questions', K: 'labels', V: 'messages' }[k[1]]}. Training sets it (here we did). It stays the same for every sentence.`;
      if ('QKV'.includes(k)) return `The ${at} number in the ${{ Q: 'question', K: 'label', V: 'message' }[k]} of “${n[i]}”: ${sum(T.X[i], tip(W[k])[j])} = <b>${v}</b>`;
      if (k === 'S') return `The question of “${n[i]}” × the label of “${n[j]}”: ${sum(T.Q[i], T.K[j])} = <b>${v}</b>`;
      if (k === 'P') return `“${n[i]}” and “${n[j]}”, turned down: ${T.S[i][j]} ÷ 1.41 = <b>${two(v)}</b>`;
      if (k === 'A') { const e = T.P[i].map(Math.exp); return `The share “${n[i]}” gives to “${n[j]}”: e<sup>${two(T.P[i][j])}</sup> ÷ (${T.P[i].map((x) => `e<sup>${two(x)}</sup>`).join(' + ')}) = ${e[j].toFixed(1)} ÷ ${add(e).toFixed(1)} = <b>${two(v)}</b>`; }
      return `What “${n[i]}” takes home, ${at} number: ${sum(T.A[i], tip(T.V)[j], 3)} = <b>${two(v)}</b>`;
    };
    const draw = (from) => {
      stop?.();
      g.clear();
      const L = S ? PHONE[step - 1] : WIDE, seen = (k) => S || L[k][4] <= step, marks = new Map(), key = (k, i, j) => `${k}${i}${j}`, mark = (k, i, j, m) => (marks.set(key(k, i, j), m), k === 'K' && marks.set(key('KT', j, i), m), (k === 'Q' || k === 'V') && marks.set(key(`${k}2`, i, j), m));
      made(sel).forEach((c) => mark(...c));
      mark(...sel, 3);
      const fresh = ['X', 'QKV', 'S', 'P', 'A', 'O'][step - 1], moving = [];
      if (!S) for (const k of fresh) { const [x, y, cw, ch] = L[k], M = table(k); g.rect(x - 9, y - 9, M[0].length * cw + 18, M.length * ch + 18, { fill: '#e4f5f2', r: 10 }); }
      for (const k of Object.keys(L)) {
        const [x, y, cw, ch] = L[k], M = table(k), W0 = M[0].length * cw, H0 = M.length * ch;
        if (!seen(k)) { g.rect(x, y, W0, H0, { fill: 'none', color: C.line, w: 1.5 }); continue; }
        g.path(`M${x + 5} ${y}H${x}V${y + H0}H${x + 5}M${x + W0 - 5} ${y}H${x + W0}V${y + H0}H${x + W0 - 5}`, { w: 1.8, color: C.ink2 });
        M.forEach((r, i) => r.forEach((v, j) => {
          const m = marks.get(key(k, i, j)), c = g.group(), cx = x + j * cw, cy = y + i * ch, dark = m === 3 || (k === 'A' && v > 0.55);
          c.rect(cx, cy, cw, ch, { fill: 'transparent', r: 0 });
          const fill = m === 3 ? C.teal : k === 'A' ? shade(v * 0.8) : m === 1 ? C.tealSoft : m === 2 ? C.blueSoft : null;
          if (fill) c.rect(cx + 1.5, cy + 1.5, cw - 3, ch - 3, { fill, r: 5, color: m === 3 ? C.ink : k === 'A' && m === 1 ? C.ink : null, w: 2 });
          c.text(cx + cw / 2, cy + ch / 2 + 5, text(k, v), { at: 'middle', size: S ? (cw < 30 ? 13 : 15) : cw < 30 ? 13 : 14, bold: !!m, color: dark ? '#fff' : C.ink });
          tap(c, `${k} ${i + 1} ${j + 1}`, () => { sel = k === 'KT' ? ['K', j, i] : [home[k] || k, i, j]; draw(); });
          // K tips over; Q and V come down from where they were made.
          if (from && (k === 'KT' || (!S && home[k])) && WIDE[k][4] === step) { const o = S ? [x + 14, y, 40, 26] : WIDE[k === 'KT' ? 'K' : home[k]], [a, b] = k === 'KT' ? [i, j] : [j, i]; moving.push([c.el, o[0] + (a + 0.5) * o[2] - cx - cw / 2, o[1] + (b + 0.5) * o[3] - cy - ch / 2]); }
        }));
      }
      const name = (x, y, a, b, on) => { const o = { at: 'middle', size: 18, bold: on, color: on ? C.teal : C.ink }; a[0] === '÷' ? g.text(x, y, a, { ...o, size: 16 }) : sym(g, x, y, a, o); if (b) g.text(x, y + 18, b, { at: 'middle', size: 12.5, color: C.ink2 }); };
      const under = (k, a, b) => { if (!L[k] || !seen(k)) return; const [x, y, cw, ch] = L[k], M = table(k); name(x + (M[0].length * cw) / 2, y + M.length * ch + 21, a, `${b} ${M.length}×${M[0].length}`, fresh.includes(k)); };
      const rows = (k, x, at = 'end') => { if (!L[k] || !seen(k)) return; const [, y, , ch] = L[k]; T.names.forEach((n, i) => g.text(x, y + (i + 0.5) * ch + 5, n, { at, size: 13, bold: i === sel[1] && k !== 'V2', color: k === 'V2' ? C.muted : C.ink })); };
      const cols = (k, up = 6) => { if (!L[k] || !seen(k)) return; const [x, y, cw] = L[k]; T.names.forEach((n, j) => g.text(x + (j + 0.5) * cw, y - up, n, { at: 'middle', size: 12, color: C.ink2 })); };
      const arrow = (a, b, words) => { if (!L[a] || !L[b] || !seen(b)) return; const [x, y, cw, ch] = L[a], x1 = x + 3 * cw + 5, x2 = L[b][0] - 5, m = y + 1.5 * ch; g.arrow(x1, m, x2, m, { w: 2, head: 8 }); g.text((x1 + x2) / 2, m - 9, words, { at: 'middle', size: 12.5 }); };
      for (const k of 'QKV') if (L[`W${k}`] && seen(`W${k}`)) { const [x, y, cw] = L[`W${k}`]; sym(g, x + cw, y - 10, `W_${k}`, { at: 'middle', size: 17 }); }
      under('X', 'X', 'cards');
      under('Q', 'Q', S ? '' : 'questions'); under('K', 'K', S ? '' : 'labels'); under('V', 'V', S ? '' : 'messages');
      under('Q2', 'Q', ''); under('S', 'QK^T', 'matches'); under('P', '÷ √2', 'quieter'); under('A', 'A', 'shares'); under('O', 'O', 'the mix');
      if (L.KT && seen('KT')) sym(g, L.KT[0] - 9, L.KT[1] + L.KT[3] + 6, 'K^T', { at: 'end', size: 18 }), cols('KT');
      if (L.V2 && seen('V2')) S ? sym(g, L.V2[0] + 58, L.V2[1] - 8, 'V', { at: 'middle', size: 18 }) : sym(g, L.V2[0] + 46, L.V2[1] - 9, 'V', { at: 'middle', size: 18 }), rows('V2', L.V2[0] - 7);
      if (S) {
        rows(Object.keys(L).find((k) => k === 'X' || k === 'Q2') || Object.keys(L)[0], L[Object.keys(L)[0]][0] - 7);
        if (step === 1) ['alive', 'ground', 'feeling', 'size'].forEach((t, j) => g.text(108 + (j + 0.5) * 56, 152, t, { at: 'middle', size: 13, color: C.ink2 }));
        if (step === 4) cols('S'), cols('P'), arrow('S', 'P', '÷ √2');
        if (step === 5) cols('P'), cols('A'), arrow('P', 'A', '');
        if (step === 6) cols('A');
        for (let k = 1; k <= 6; k++) { // the way through the machine
          const x = 28 + (k - 1) * 61, on = k === step;
          if (k < 6) g.line(x + 16, 20, x + 45, 20, { color: C.line, w: 2 });
          const c = g.group();
          c.circle(x, 20, 15, { fill: on ? C.teal : C.card, color: on ? C.teal : C.faint, w: 1.5 });
          c.text(x, 25, k, { at: 'middle', bold: true, size: 14, color: on ? '#fff' : C.ink2 });
          tap(c, `step ${k}`, () => to(k));
        }
        g.text(12, 66, STEP[step - 1][0], { bold: true, size: 20 });
        g.text(12, 88, STEP[step - 1].slice(1).join(' '), { size: 13, color: C.ink2 });
      } else {
        rows('X', L.X[0] - 7);
        if (step >= 3) rows('Q2', L.Q2[0] - 7);
        cols('P'); cols('A');
        arrow('S', 'P', ''); arrow('P', 'A', '');
        g.text(8, 28, `Step ${step} of 6`, { size: 13, color: C.ink2 });
        g.text(8, 56, STEP[step - 1][0], { bold: true, size: 24, color: C.teal });
        STEP[step - 1].slice(1).forEach((t, i) => g.text(8, 80 + i * 19, t, { size: 14, color: C.ink2 }));
      }
      back.disabled = step === 1;
      next.innerHTML = step === 6 ? 'Start at step 1' : 'Next step →';
      say(tell());
      if (moving.length) stop = play(900, (k) => moving.forEach(([n, dx, dy]) => n.setAttribute('transform', `translate(${dx * (1 - k)} ${dy * (1 - k)})`)));
    };
    const to = (k) => { const on = k > step; step = k; sel = [['X', 2, 2], ['Q', 2, 0], ['S', 2, 0], ['P', 2, 0], ['A', 2, 0], ['O', 2, 0]][k - 1]; if (T.names[2] === 'wide' && k !== 1) sel[2] = 1; if (T.names[2] === 'wide' && k === 1) sel[2] = 3; draw(on); };
    pick(top, ['duck, road, tired', 'duck, road, wide'], (k) => { T = head(['tired', 'wide'][k]); to(step); });
    const back = button(ctl, '← Back', () => to(step - 1)), next = button(ctl, '', () => to(step === 6 ? 1 : step + 1));
    draw();
    return () => stop?.();
  },

  staircase: (el) => {
    const S = small(el), w = S ? 360 : 680, ctl = above(el), g = svg(el, w, S ? 372 : 356, 'Who may listen to whom. With the mask on, everything to the right of the diagonal is cut.'), under = row(el), say = note(el), T = head(), who = [C.teal, C.blue, '#8b8b94'];
    let on = 1, n = 3, t = 1, stop; // t: how far the mask has come down
    const lock = (q, x, y) => { q.rect(x - 9, y - 4, 18, 14, { fill: C.muted, r: 3 }); q.path(`M${x - 5} ${y - 4}v-4a5 5 0 0 1 10 0v4`, { color: C.muted, w: 2.4 }); };
    const draw = () => {
      g.clear();
      if (n === 3) {
        const c = S ? 70 : 88, x = S ? 58 : 90, y = 62;
        const open = T.P.map(softmax), shut = T.P.map((r, i) => softmax(r.map((s, j) => (j > i ? -99 : s))));
        g.text(x + c * 1.5, 22, 'who answers', { at: 'middle', size: 13, color: C.ink2 });
        g.text(S ? 330 : 494, 22, S ? 'cake' : 'the cake of each row', { at: 'middle', size: 13, color: C.ink2 });
        T.names.forEach((m, i) => {
          g.rect(x + (i + 0.5) * c - 26, 35, 9, 9, { fill: who[i], r: 5 });
          g.text(x + (i + 0.5) * c - 12, 45, m, { size: 14, bold: true });
          g.text(x - 9, y + (i + 0.5) * c + 5, m, { at: 'end', size: 14, bold: true });
          const p = open[i].map((v, j) => v + (shut[i][j] - v) * t), q = [S ? 320 : 494, y + (i + 0.5) * c], r = S ? 27 : 36;
          p.forEach((v, j) => {
            const X = x + j * c, Y = y + i * c, cut = j > i && t > 0.5;
            if (cut) hatch(g, X + 2, Y + 2, c - 4, c - 4), lock(g, X + c / 2, Y + c / 2 - 8), g.text(X + c / 2, Y + c / 2 + 24, '0', { at: 'middle', size: 15, color: C.muted });
            else g.rect(X + 2, Y + 2, c - 4, c - 4, { fill: shade(v * 0.8), r: 8 }), g.text(X + c / 2, Y + c / 2 + 6, pc(v), { at: 'middle', size: 18, bold: true, color: v > 0.5 ? '#fff' : C.ink });
          });
          let a = -Math.PI / 2;
          p.forEach((v, j) => { if (v > 0.998) return g.circle(...q, r, { fill: who[j] }); if (v < 0.002) return; const b = a + v * 2 * Math.PI, P = (z) => `${q[0] + r * Math.cos(z)} ${q[1] + r * Math.sin(z)}`; g.path(`M${q.join(' ')}L${P(a)}A${r} ${r} 0 ${v > 0.5 ? 1 : 0} 1 ${P(b)}Z`, { fill: who[j], color: '#fff', w: 1.5 }); a = b; });
          if (!S) g.text(q[0] + r + 14, q[1] + 5, on && i === 0 ? 'all for itself' : on && i === 1 ? 'shared by two' : 'shared by three', { size: 14, color: C.ink2 });
        });
        say(on ? 'Duck may only see itself, so it keeps <b>its whole cake</b>. No crumb is lost: every row still adds up to 100%.' : 'No mask: duck gives <b>62%</b> to the road, a word that has not been written yet.');
      } else {
        const x = S ? 66 : 84, c = Math.min(S ? 272 / n : 278 / n, 44), y = 70, W = DUCK.slice(0, n);
        W.forEach((m, i) => {
          g.text(x - 7, y + (i + 0.5) * c + 4, m, { at: 'end', size: 13 });
          g.text(0, 0, m, { size: 13, color: C.ink2 }).setAttribute('transform', `translate(${x + (i + 0.5) * c + 4} ${y - 8}) rotate(-55)`);
          for (let j = 0; j < n; j++) j > i && on ? hatch(g, x + j * c + 1, y + i * c + 1, c - 2, c - 2, { step: 6, r: 3 }) : g.rect(x + j * c + 1, y + i * c + 1, c - 2, c - 2, { fill: j > i ? '#fbdba7' : C.teal, r: 3 });
        });
        const yes = (n * (n + 1)) / 2, no = (n * (n - 1)) / 2;
        if (!S) {
          const X = 440;
          g.rect(X, 120, 26, 26, { fill: C.teal, r: 4 }); g.text(X + 40, 141, yes, { size: 26, bold: true }); g.text(X + 90, 139, 'may be seen', { size: 15 });
          on ? hatch(g, X, 170, 26, 26, { step: 6, r: 4 }) : g.rect(X, 170, 26, 26, { fill: C.amberSoft, r: 4 }); g.text(X + 40, 191, no, { size: 26, bold: true }); g.text(X + 90, 189, on ? 'cut' : 'peeks at the future', { size: 15 });
        }
        say(on ? `${n} words: <b>${yes}</b> allowed, <b>${no}</b> cut. The shape that is left is a staircase.` : `${n} words, no mask: <b>${no}</b> of the ${n * n} looks go into the future (the light squares).`);
      }
    };
    pick(ctl, ['mask off', 'mask on'], (k) => { stop?.(); on = k; stop = play(600, (v) => { t = k ? v : 1 - v; draw(); }); }, 1);
    slider(under, { label: 'words', min: 3, max: 12, step: 1, value: 3 }, (v) => ((n = v), draw()));
    draw();
    return () => stop?.();
  },

  'blame-cords': (el) => {
    const S = small(el), w = S ? 360 : 680, ctl = above(el), g = svg(el, w, S ? 462 : 470, 'Three cords from “tired” to three words, with an arrow on each that says whether its score goes up or down.'), under = row(el), say = note(el), names = ['duck', 'road', 'itself'], col = [C.teal, C.blue, '#8b8b94'];
    let s, hist, want = 0, stop;
    const V = () => [0, 1, 2].map((j) => +(j === want)), slope = (a) => { const v = V(), o = dot(a, v); return a.map((p, j) => p * (v[j] - o)); };
    const ahead = () => { let z = [4, 2, 0].map((x) => x / Math.SQRT2); const all = [softmax(z)]; for (let k = 0; k < 20; k++) { const d = slope(softmax(z)); z = z.map((x, i) => x + 2 * d[i]); all.push(softmax(z)); } return all; };
    const draw = () => {
      g.clear();
      const a = softmax(s), d = slope(a), bw = S ? 78 : 104, x1 = 4 + bw, x2 = S ? 276 : 560, ym = 122, ys = [34, 122, 210], mx = S ? 118 : 240;
      names.forEach((n, i) => {
        g.path(`M${x1} ${ys[i]}C${x1 + (x2 - x1) * 0.5} ${ys[i]} ${x2 - (x2 - x1) * 0.35} ${ym} ${x2} ${ym}`, { color: col[i], w: Math.max(1.2, a[i] * 30), opacity: 0.55 });
      });
      names.forEach((n, i) => {
        box(g, 4, ys[i] - 25, bw, 50, [{ t: n, size: 15, bold: true }, { t: pc(a[i]), size: 14 }], { color: col[i], w: 2.5 });
        const up = d[i] > 0, y = ys[i] + (ym - ys[i]) * 0.14, len = 13 + Math.min(1, Math.abs(d[i]) / 0.2) * 14, c = up ? C.teal : C.red, q = g.group();
        q.rect(mx - 16, y - 30, S ? 96 : 104, 60, { fill: '#fff', r: 10, color: c, w: 1.5 });
        q.arrow(mx, y + (up ? len : -len), mx, y + (up ? -len : len), { color: c, w: 5, head: 15 });
        q.text(mx + 14, y - 3, up ? 'up' : 'down', { bold: true, size: 14, color: c });
        q.text(mx + 14, y + 15, `${up ? '+' : '−'}${Math.abs(d[i]).toFixed(3)}`, { size: 14, mono: true });
      });
      box(g, x2, ym - 28, w - x2 - 4, 56, [{ t: '“tired”', bold: true, size: 15 }, { t: 'asks', size: 13, color: C.ink2 }], { color: C.ink, w: 2 });
      const q = axes(g, { x: 46, y: 294, w: w - 66, h: 122, xs: [0, 20], ys: [0, 1], xt: [0, 5, 10, 15, 20], yt: [0, 0.5, 1], fmt: (v) => (v <= 1 && v % 1 ? '50%' : v === 1 ? '100%' : v), xl: 'steps of learning' });
      g.text(6, 276, 'shares', { size: 13, color: C.ink2 });
      const far = ahead();
      names.forEach((n, i) => g.path(far.map((h, k) => `${k ? 'L' : 'M'}${q.X(k).toFixed(1)} ${q.Y(h[i]).toFixed(1)}`).join(''), { color: col[i], w: 2, opacity: 0.28 }));
      names.forEach((n, i) => {
        const x = (S ? 100 : 420) + i * (S ? 84 : 86);
        g.line(x, 272, x + 20, 272, { color: col[i], w: 4, dash: [null, '7 6', '1 6'][i] });
        g.text(x + 27, 276, n, { size: 13 });
        g.path(hist.map((h, k) => `${k ? 'L' : 'M'}${q.X(k).toFixed(1)} ${q.Y(h[i]).toFixed(1)}`).join('') + (hist.length < 2 ? 'h.1' : ''), { color: col[i], w: 3, dash: [null, '7 6', '1 6'][i] });
        g.circle(q.X(hist.length - 1), q.Y(hist.at(-1)[i]), 5, { fill: col[i] });
      });
    };
    const tell = () => { const a = softmax(s), n = hist.length - 1; say(`The answer needed <b>more ${names[want]}</b>. So the score of ${names[want]} goes up and the other two go down. ${n ? `After ${n} step${n > 1 ? 's' : ''}, ${names[want]} has <b>${pc(a[want])}</b>.` : 'Press “One step”.'}`); };
    const start = () => { stop?.(); s = [4, 2, 0].map((x) => x / Math.SQRT2); hist = [softmax(s)]; draw(); tell(); };
    pick(ctl, ['needed: more duck', 'needed: more road'], (k) => ((want = k), start()));
    const one = button(under, 'One step', () => {
      if (hist.length > 20) return say('That is 20 steps. Press “Start again”.');
      stop?.();
      s = hist.now || s;
      const a = s, d = slope(softmax(a)), b = a.map((x, i) => x + 2 * d[i]);
      hist.push(softmax(b)); hist.now = b;
      stop = play(400, (k) => { s = a.map((x, i) => x + (b[i] - x) * k); draw(); }, tell);
    });
    one.className = 'btn-primary';
    button(under, 'Start again', start);
    start();
    return () => stop?.();
  },

  'clock-rows': (el) => {
    const S = small(el), w = S ? 360 : 680, cw = S ? 37 : 70, gap = S ? 8 : 16, x0 = S ? 34 : 56, R = S ? 34 : 60, ROWS = 16, ch = S ? 13 : 14, yT = S ? 208 : 262, g = svg(el, w, yT + ROWS * ch + 40, 'Four clocks for one place in the text, and under them the table with one row for every place.'), ctl = row(el), say = note(el);
    const X = (i, j) => x0 + i * (2 * cw + gap) + j * cw, val = (p, i, j) => [Math.sin, Math.cos][j](p / 10 ** i), neat = (v) => v.toFixed(2).replace(/^-0\.00$/, '0.00').replace('-', '−');
    const draw = (p) => {
      g.clear();
      for (let i = 0; i < 4; i++) {
        const cx = X(i, 1), cy = 44 + R, a = p / 10 ** i, hx = cx + Math.cos(a) * (R - 4), hy = cy - Math.sin(a) * (R - 4);
        g.text(cx, 16, `clock ${i}`, { at: 'middle', size: 14, bold: true });
        g.text(cx, 34, `÷ ${num(10 ** i)}`, { at: 'middle', size: 13, color: C.ink2 });
        g.circle(cx, cy, R, { fill: '#fafafa', color: C.faint, w: 1.5 });
        g.line(cx - R, cy, cx + R, cy, { color: C.line, w: 1.5 });
        g.line(cx, cy, hx, cy, { color: C.blue, w: 5 });
        g.line(hx, cy, hx, hy, { color: C.amber, w: 5 });
        g.arrow(cx, cy, hx, hy, { color: C.ink, w: 3, head: S ? 9 : 12 });
        for (let j = 0; j < 2; j++) {
          const v = val(p, i, j), y = cy + R + 26;
          g.text(X(i, j) + cw / 2, y - 6, S ? ['up', 'right'][j] : ['up: sine', 'right: cos'][j], { at: 'middle', size: S ? 12 : 12.5, bold: true, color: [C.amber, C.blue][j] });
          g.rect(X(i, j) + 1, y, cw - 2, 28, { fill: shade((v + 1) / 2), color: C.red, w: 2, r: 4 });
          g.text(X(i, j) + cw / 2, y + 19, neat(v), { at: 'middle', size: S ? 12 : 15, bold: true, color: v > 0.1 ? '#fff' : C.ink });
        }
      }
      g.text(x0, yT - 8, S ? 'the same for every place in the text' : 'the same for every place in the text: dark is +1, light is −1', { size: 13, color: C.ink2 });
      for (let q = 0; q < ROWS; q++) {
        for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) g.rect(X(i, j), yT + q * ch, cw + 0.3, ch + 0.3, { fill: shade((val(q, i, j) + 1) / 2), r: 0 });
        if (q % 5 === 0 || q === p) g.text(x0 - 8, yT + q * ch + 11, q, { at: 'end', size: 12, bold: q === p, color: q === p ? C.red : C.muted });
      }
      g.rect(x0 - 3, yT + p * ch - 1, X(3, 2) - x0 + 6, ch + 2, { fill: 'none', color: C.red, w: 2.5, r: 3 });
      g.text(x0, yT + ROWS * ch + 22, 'one row for each place', { size: 13, color: C.ink2 });
      say(`Place ${p} is written as <b>[${range(4).flatMap((i) => [0, 1].map((j) => neat(val(p, i, j)))).join(', ')}]</b>`);
    };
    slider(ctl, { label: 'place', min: 0, max: 15, step: 1, value: 6 }, draw);
    draw(6);
  },

  'rope-turn': (el) => {
    const S = small(el), w = S ? 360 : 680, g = svg(el, w, S ? 470 : 380, 'Two arrows on a round sheet, turned by the places of their words. The angle between them decides the score.'), ctl = row(el), say = note(el), q = [2, 1], k = [1, 2], rad = Math.PI / 180;
    let n = 1, d = 2, last = 'Slide “move both”: the arrows spin, the score does not move.';
    const turn = ([a, b], t) => [a * Math.cos(t) - b * Math.sin(t), a * Math.sin(t) + b * Math.cos(t)];
    const draw = () => {
      g.clear();
      const cx = S ? 180 : 190, cy = S ? 148 : 150, R = 132, u = 50, m = n + d, Q = turn(q, m * 30 * rad), K = turn(k, n * 30 * rad), score = dot(Q, K), P = ([a, b], f = 1) => [cx + a * u * f, cy - b * u * f];
      g.circle(cx, cy, R, { fill: '#fafafa', color: C.line, w: 2 });
      for (let i = 0; i < 12; i++) g.line(cx + Math.cos(i * 30 * rad) * (R - 7), cy + Math.sin(i * 30 * rad) * (R - 7), cx + Math.cos(i * 30 * rad) * R, cy + Math.sin(i * 30 * rad) * R, { color: C.faint, w: 1.5 });
      g.arrow(cx, cy, ...P(q), { color: C.teal, w: 2, opacity: 0.25, dash: '4 5' });
      g.arrow(cx, cy, ...P(k), { color: C.blue, w: 2, opacity: 0.25, dash: '4 5' });
      const aq = Math.atan2(Q[1], Q[0]);
      let gap = Math.atan2(K[1], K[0]) - aq;
      gap = Math.atan2(Math.sin(gap), Math.cos(gap));
      const r = 40, at = (z, rr = r) => [cx + Math.cos(z) * rr, cy - Math.sin(z) * rr];
      if (Math.abs(gap) > 0.02) g.path(`M${cx} ${cy}L${at(aq).join(' ')}A${r} ${r} 0 0 ${gap > 0 ? 0 : 1} ${at(aq + gap).join(' ')}Z`, { fill: C.amberSoft, color: C.amber, w: 1.5 });
      for (const [v, c, t, z] of [[Q, C.teal, 'q', 1], [K, C.blue, 'k', -1]]) { const a = Math.atan2(v[1], v[0]) + (Math.sign(gap) * -z * 0.13), p = at(a, 122); g.arrow(cx, cy, ...P(v), { color: c, w: 5, head: 15 }); g.text(p[0], p[1] + 6, t, { at: 'middle', math: true, size: 22, bold: true, color: c }); }
      g.circle(cx, cy, 5);
      const tx = S ? 14 : 400, ty = S ? 322 : 70, deg = Math.round(Math.abs(gap) / rad);
      if (S) {
        g.text(tx, ty, 'score q · k', { size: 14, color: C.ink2 }); g.text(tx, ty + 34, score.toFixed(2), { size: 32, bold: true });
        g.text(200, ty, 'angle between', { size: 14, color: C.ink2 }); g.text(200, ty + 34, `${deg}°`, { size: 32, bold: true, color: C.amber });
      } else {
        g.text(tx, ty, 'score q · k', { size: 15, color: C.ink2 }); g.text(tx, ty + 44, score.toFixed(2), { size: 44, bold: true });
        g.text(tx, ty + 96, 'angle between them', { size: 15, color: C.ink2 }); g.text(tx, ty + 132, `${deg}°`, { size: 32, bold: true, color: C.amber });
      }
      const sw = (w - 20) / 13, sy = S ? 408 : 324;
      for (let i = 0; i < 13; i++) {
        const isQ = i === m, isK = i === n;
        g.rect(10 + i * sw + 1.5, sy, sw - 3, 30, { fill: isQ ? C.teal : isK ? C.blue : C.wash, r: 5 });
        if (isQ && isK) g.path(`M${10 + i * sw + 1.5} ${sy + 30}L${10 + (i + 1) * sw - 1.5} ${sy}V${sy + 30}Z`, { fill: C.blue });
        g.text(10 + (i + 0.5) * sw, sy + 20, i, { at: 'middle', size: 13, bold: isQ || isK, color: isQ || isK ? '#fff' : C.muted });
        if (isQ) g.text(10 + (i + 0.5) * sw + (isK ? 8 : 0), sy - 8, 'q', { at: 'middle', math: true, size: 18, color: C.teal, bold: true });
        if (isK) g.text(10 + (i + 0.5) * sw - (isQ ? 8 : 0), sy - 8, 'k', { at: 'middle', math: true, size: 18, color: C.blue, bold: true });
      }
      g.text(10, sy + 50, 'places in the text; one place = one notch of 30°', { size: 13, color: C.ink2 });
      say(last.replace('#', `<b>${score.toFixed(2)}</b>`));
    };
    slider(ctl, { label: 'move both', min: 0, max: 9, step: 1, value: 1 }, (v) => ((n = v), (last = 'Moved together. The distance is the same, so the score is still #.'), draw()));
    slider(ctl, { label: 'distance', min: 0, max: 3, step: 1, value: 2 }, (v) => ((d = v), (last = `Now they are ${v} apart. New distance, new angle, new score: #.`), draw()));
    draw();
  },

  'turn-pairs': (el) => {
    const S = small(el), w = S ? 360 : 680, R = S ? 58 : 66, g = svg(el, w, S ? 440 : 252, 'Four round sheets. The same distance turns the first arrow a lot and the last one hardly at all.'), ctl = row(el), say = note(el), DEG = 180 / Math.PI;
    const draw = (d) => {
      g.clear();
      for (let i = 0; i < 4; i++) {
        const cx = S ? 90 + (i % 2) * 180 : 85 + i * 170, cy = 48 + R + (S ? Math.floor(i / 2) * 222 : 0), notch = DEG / 10 ** i, all = d * notch, full = Math.floor(all / 360), a = (all - full * 360) / DEG, at = (z, r) => [cx + Math.cos(z) * r, cy - Math.sin(z) * r];
        g.text(cx, cy - R - 28, `pair ${i}`, { at: 'middle', size: 15, bold: true });
        g.text(cx, cy - R - 10, `notch ${notch.toPrecision(notch < 0.1 ? 2 : 3)}°`, { at: 'middle', size: 13, color: C.ink2 });
        g.circle(cx, cy, R, { fill: '#fafafa', color: C.faint, w: 1.5 });
        if (a > 0.01) g.path(`M${cx} ${cy}L${at(0, R * 0.62).join(' ')}A${R * 0.62} ${R * 0.62} 0 ${a > Math.PI ? 1 : 0} 0 ${at(a, R * 0.62).join(' ')}Z`, { fill: C.tealSoft });
        g.arrow(cx, cy, ...at(0, R - 6), { color: C.faint, w: 3, head: 10 });
        g.arrow(cx, cy, ...at(a, R - 6), { color: C.teal, w: 4.5, head: 13 });
        g.text(cx, cy + R + 24, `${all >= 100 ? Math.round(all) : all.toFixed(1)}°`, { at: 'middle', size: 19, bold: true, color: C.teal });
        g.text(cx, cy + R + 43, full ? `${full} full turn${full > 1 ? 's' : ''} + ${Math.round(all - full * 360)}°` : 'less than one turn', { at: 'middle', size: 13, color: C.ink2 });
      }
      say(d === 0 ? 'The same place: no arrow is turned.' : `${d} place${d > 1 ? 's' : ''} apart. ${d < 7 ? 'The first arrow has moved a lot, the last one hardly at all.' : 'The first arrow has been all the way round, so alone it can’t tell how far that was. The slower ones can.'}`);
    };
    slider(ctl, { label: 'distance between the words', min: 0, max: 200, step: 1, value: 5 }, draw);
    draw(5);
  },

  'head-zoo': (el) => {
    const S = small(el), w = S ? 360 : 680, ctl = above(el), x0 = S ? 62 : 86, cw = (w - x0 - 4) / 9, ch = S ? 28 : 27, y0 = S ? 138 : 128, g = svg(el, w, y0 + 9 * ch + 26, 'Nine words, their pattern, and arcs from one word to the words it listens to.'), say = note(el);
    const some = (i, big) => { const free = 1 - add(Object.values(big)), rest = range(i + 1).filter((j) => !(j in big)); return range(9).map((j) => (j in big ? big[j] : j <= i ? free / rest.length : 0)); };
    const first = (i) => (i ? some(i, { 0: 0.6 }) : some(0, { 0: 1 })), KIND = [
      ['the self-looker', (i) => (i ? some(i, { [i]: 0.9 }) : [1]), 4, 'A bright diagonal: every word mostly listens to itself.'],
      ['the one-back', (i) => (i ? some(i, { [i - 1]: 0.9 }) : [1]), 5, 'A bright line under the diagonal: every word looks at the one before.'],
      ['the matcher', (i) => (i === 2 ? some(2, { 1: 0.8 }) : first(i)), 2, 'What kind of flag? <b>American.</b> Two words become one idea.'],
      ['the gatherer', (i) => (i === 8 ? some(8, { 2: 0.3, 4: 0.3, 6: 0.3 }) : first(i)), 8, 'The last word fetches flag, red and white. The next word is guessed right there.'],
    ];
    let kind = 2, who = 2;
    const draw = () => {
      g.clear();
      const A = range(9).map((i) => range(9).map((j) => KIND[kind][1](i)[j] || 0)), X = (j) => x0 + (j + 0.5) * cw, wy = (j) => (S && j % 2 ? y0 - 28 : y0 - 11);
      const top = (j) => wy(j) - 15;
      A[who].forEach((p, j) => {
        if (p < 0.005) return;
        const c = p > 0.25 ? C.teal : C.faint, lw = Math.max(1, p * 9);
        if (j === who) return g.path(`M${X(j) - 7} ${top(j)}c-14 -26 28 -26 14 0`, { color: c, w: lw });
        const up = 18 + Math.abs(who - j) * (S ? 7 : 9);
        g.path(`M${X(who)} ${top(who)}C${X(who)} ${top(who) - up} ${X(j)} ${top(j) - up} ${X(j)} ${top(j)}`, { color: c, w: lw });
        if (p > 0.25) g.circle(X(j), top(j), 4.5, { fill: C.teal });
      });
      TOKENS.forEach((t, j) => {
        if (j === who) g.rect(X(j) - (S ? 18 : 30), wy(j) - 14, S ? 36 : 60, 20, { fill: '#d5f0ec', r: 5 });
        g.text(X(j), wy(j), t, { at: 'middle', size: S ? 12 : 14, bold: j === who || A[who][j] > 0.25 });
      });
      range(9).forEach((i) => {
        const r = g.group(), on = i === who, y = y0 + i * ch;
        r.rect(0, y, w, ch, { fill: 'transparent' });
        if (on) r.rect(2, y + 1, w - 4, ch - 2, { fill: '#d5f0ec', r: 6 });
        r.text(x0 - 8, y + ch / 2 + 5, TOKENS[i], { at: 'end', size: S ? 12 : 14, bold: on });
        A[i].forEach((p, j) => {
          if (j > i) return on || g.rect(X(j) - 1.5, y + ch / 2 - 1.5, 3, 3, { fill: '#d4d4d8', r: 2 });
          r.rect(X(j) - cw / 2 + 2, y + 2, cw - 4, ch - 4, { fill: shade(p), r: 4 });
          if (on) r.text(X(j), y + ch / 2 + 5, pc(p), { at: 'middle', size: 12, bold: true, color: p > 0.45 ? '#fff' : C.ink });
        });
        tap(r, `row ${i + 1}`, () => ((who = i), draw()));
      });
      g.text(w - 2, y0 + 9 * ch + 18, 'drawn by hand after the kinds found in GPT-2', { at: 'end', size: 12, color: C.muted });
      const best = A[who].indexOf(Math.max(...A[who]));
      say(who === KIND[kind][2] ? KIND[kind][3] : `“${TOKENS[who]}” gives most, ${pc(A[who][best])}, to ${best === who ? 'itself' : `“${TOKENS[best]}”`}.${best === 0 && who ? ' A head that finds nothing useful often parks its attention there.' : ''}`);
    };
    pick(ctl, KIND.map((k) => k[0]), (k) => ((kind = k), (who = KIND[k][2]), draw()), kind);
    draw();
  },

  'block-tour': (el) => {
    const S = small(el), w = S ? 360 : 680, h = 560, g = svg(el, w, h, 'One transformer block from bottom to top: a main line, and two loops that leave it and come back.'), say = note(el), p = S ? { m: 40, x: 84, b: 226, r: 326 } : { m: 150, x: 230, b: 300, r: 580 };
    const INFO = {
      LN: ['Level', 'Brings the numbers of each card back to a normal size.', 'no', '1,536'],
      att: ['Attention', 'Twelve heads ask, match, share and mix. Each word takes something home from the others.', '<b>yes, only here</b>', num(4 * 768 ** 2 + 4 * 768)],
      plus1: ['Plus', 'Adds what was heard to the old card. Nothing is replaced.', 'no', '0'],
      LN2: ['Level', 'The same again, with its own two lists, before the thinking.', 'no', '1,536'],
      mlp: ['MLP', 'Makes each card four times wider, folds it, and brings it back. Every word alone.', 'no', num(768 * 3072 + 3072 + 3072 * 768 + 768)],
      plus2: ['Plus', 'Adds what was thought. The card goes on to the next floor.', 'no', '0'],
    };
    let sel = 'att';
    const draw = () => {
      g.clear();
      const { m, x, b, r } = p, mid = x + b / 2;
      g.line(m, 514, m, 52, { color: C.teal, w: 9 });
      g.path(`M${m - 13} 56L${m} 34L${m + 13} 56Z`, { fill: C.teal });
      g.text(m - 24, 536, S ? 'cards in, 9 × 768' : 'cards in, 9 × 768', { size: 14, bold: true });
      g.text(m - 24, 22, 'cards out, 9 × 768', { size: 14, bold: true });
      if (!S) ['the card,', 'always', 'passed on'].forEach((t, i) => g.text(m - 24, 268 + i * 19, t, { at: 'end', size: 14, color: C.ink2 }));
      const loop = (y, id, ln, plus) => { // y: where the card leaves the main line
        g.path(`M${m} ${y}H${x - 12}`, { w: 2.5, color: C.ink2 }); g.path(`M${x - 13} ${y - 6}L${x - 2} ${y}L${x - 13} ${y + 6}Z`, { fill: C.ink2 });
        g.arrow(mid, y - 19, mid, y - 38, { color: C.ink2, w: 2.5 });
        g.path(`M${mid} ${y - 134}V${y - 158}H${m + 26}`, { w: 2.5, color: C.ink2 }); g.path(`M${m + 28} ${y - 164}L${m + 17} ${y - 158}L${m + 28} ${y - 152}Z`, { fill: C.ink2 });
        const part = (k, f) => { const q = g.group(); f(q, k === sel); tap(q, k, () => ((sel = k), draw())); };
        part(ln, (q, on) => box(q, x, y - 18, b, 36, 'LN: level the cards', { size: 14, color: on ? C.teal : C.faint, w: on ? 4 : 1.5 }));
        part(id, (q, on) => {
          q.rect(x, y - 134, b, 96, { fill: on ? '#e4f5f2' : C.card, color: on ? C.teal : C.faint, w: on ? 4 : 1.5, r: 9 });
          q.text(x + 14, y - 112, id === 'att' ? 'attention: talk' : 'MLP: think', { bold: true, size: 15 });
          if (id === 'att') {
            q.text(x + b - 12, y - 112, S ? '12 heads' : 'masked, 12 heads', { at: 'end', size: 13, color: C.ink2 });
            const t = Math.min(20, (b - 24) / 12 - 3), gp = (b - 28 - 12 * t) / 11, tall = 3;
            range(12).forEach((k) => range(4).forEach((i) => range(i + 1).forEach((j) => q.rect(x + 14 + k * (t + gp) + (j * t) / 4, y - 92 + (i * t * (S ? 1.8 : 1.6)) / 4, t / 4 - 0.6, (t * (S ? 1.8 : 1.6)) / 4 - 0.6, { fill: (i * 5 + j * 3 + k * 7) % tall ? C.tealSoft : C.teal, r: 0 }))));
          } else {
            const a = x + 20, z = x + b - 20, yy = y - 74;
            q.path(`M${a} ${yy - 7}L${mid - 14} ${yy - 24}H${mid + 14}L${z} ${yy - 7}V${yy + 7}L${mid + 14} ${yy + 24}H${mid - 14}L${a} ${yy + 7}Z`, { fill: C.amberSoft, color: C.amber, w: 1.5 });
            q.text(a + 8, yy + 5, '768', { size: 13 }); q.text(mid, yy + 5, '3,072', { at: 'middle', size: 13, bold: true }); q.text(z - 8, yy + 5, '768', { at: 'end', size: 13 });
          }
        });
        part(plus, (q, on) => { q.circle(m, y - 158, 16, { fill: C.card, color: on ? C.teal : C.ink, w: on ? 5 : 2 }); q.path(`M${m - 7} ${y - 158}h14M${m} ${y - 165}v14`, { w: 2.5 }); });
      };
      loop(478, 'att', 'LN', 'plus1');
      loop(246, 'mlp', 'LN2', 'plus2');
      g.path(`M${r - 8} 80h8V500h-8`, { color: C.faint, w: 2 });
      if (S) g.text(r + 17, 290, '× 12 floors', { size: 14, bold: true, at: 'middle' }).setAttribute('writing-mode', 'vertical-rl');
      else g.text(r + 12, 295, '× 12 floors', { size: 15, bold: true });
      const i = INFO[sel];
      say(`<b>${i[0]}.</b> ${i[1]}<br>Do words talk here? ${i[2]}. Shape: 9 × 768 in, 9 × 768 out. Knobs: ${i[3]}.`);
    };
    draw();
  },
  'turn-two': (el) => {
    const S = small(el), w = S ? 360 : 680, R = S ? 130 : 140, cx = S ? 172 : 200, cy = R + 34, g = svg(el, w, S ? 440 : 330, 'An arrow to the right and an arrow up, turned by the same angle.'), ctl = row(el), say = note(el), f = (v) => (Math.abs(v) < 0.005 ? '0.00' : v.toFixed(2)).replace('-', '−');
    const draw = (deg) => {
      g.clear();
      const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), at = (x, y) => [cx + x * R, cy - y * R];
      g.circle(cx, cy, R, { fill: '#fafafa', color: C.faint, w: 1.5 });
      g.line(...at(-1, 0), ...at(1, 0), { color: C.line, w: 1.5 }); g.line(...at(0, -1), ...at(0, 1), { color: C.line, w: 1.5 });
      if (deg) g.arrow(cx, cy, ...at(1, 0), { color: '#d4d4d8', w: 3 }), g.arrow(cx, cy, ...at(0, 1), { color: '#d4d4d8', w: 3 });
      // the two legs of each arrow: solid = the long one (cos), dashed = the short one (sin)
      const leg = (p, q, color, dash) => g.line(...at(...p), ...at(...q), { color, w: 4, dash: dash && '2 8', opacity: 0.75 });
      if (deg > 2 && deg < 88) leg([0, 0], [c, 0], C.teal), leg([c, 0], [c, s], C.teal, 1), leg([0, 0], [0, c], C.blue), leg([0, c], [-s, c], C.blue, 1);
      g.arrow(cx, cy, ...at(c, s), { color: C.teal, w: 5, head: 15 });
      g.arrow(cx, cy, ...at(-s, c), { color: C.blue, w: 5, head: 15 });
      const line = (x, y, name, p, color, minus) => {
        g.text(x, y, name, { bold: true, size: 15, color });
        g.text(x, y + 28, `[${p.map(f).join(', ')}]`, { mono: true, bold: true, size: S ? 16 : 20 });
        g.text(x, y + 50, minus, { size: 13, color: C.ink2 });
      };
      const [x1, y1, x2, y2] = S ? [4, 350, 188, 350] : [400, 80, 400, 200];
      line(x1, y1, 'the right-arrow', [c, s], C.teal, 'right: cos,  up: sin');
      line(x2, y2, 'the up-arrow', [-s, c], C.blue, 'right: −sin,  up: cos');
      say(deg ? `Turned by ${deg}°. The blue tip has moved to the <b>left</b> of the middle line, so its first number is below zero.` : 'Not turned yet: straight right is [1, 0], straight up is [0, 1].');
    };
    slider(ctl, { label: 'turn by', min: 0, max: 90, step: 5, value: 30, fmt: (v) => `${v}°` }, draw);
    draw(30);
  },

  // Still drawings for the page with the code: one table in, one table out, with the numbers of the chapter's head.
  'code-three': (el) => {
    const S = small(el), w = S ? 360 : 680, T = head(), g = svg(el, w, S ? 326 : 200, 'The table of cards becomes three tables: questions, labels and messages.'), c = S ? 25 : 30, X = S ? 142 : 60, Y = S ? 30 : 48;
    cells(g, X, Y, T.X, c, 32, { color: C.faint, fill: C.card, rows: T.names, name: 'x, the cards', shape: '3 words, 4 numbers' });
    if (S) g.arrow(X + 2 * c, 156, X + 2 * c, 184, { color: C.ink2 });
    else g.arrow(190, Y + 48, 238, Y + 48, { color: C.ink2 });
    [['q', 'Q'], ['k', 'K'], ['v', 'V']].forEach(([n, k], i) => cells(g, S ? 6 + i * 120 : 254 + i * 145, S ? 214 : Y, T[k].map((r) => [...r, null, null]), S ? 27 : 32, S ? 24 : 32, { ...HUE[k], name: n, shape: '3 words, 4 numbers', small: S }));
  },
  'code-match': (el) => {
    const S = small(el), w = S ? 360 : 680, T = head(), g = svg(el, w, S ? 226 : 266, 'Two heads side by side. Each multiplies its questions with its labels.'), c = S ? 28 : 40, h = S ? 30 : 36;
    [0, 1].forEach((n) => {
      const x = (S ? [44, 208] : [90, 410])[n], y = 40, only = (M) => (n ? M.map((r) => r.map(() => null)) : M), y2 = y + 2 * h + 10, x2 = x + 2 * c + 8;
      g.text(x, y + 14, `head ${n + 1}`, { bold: true, size: 15 });
      cells(g, x2, y, only(tip(T.K)), c, h, { ...HUE.K, name: S ? 'k, tipped' : 'k, tipped over' });
      cells(g, x, y2, only(T.Q), c, h, { ...HUE.Q, rows: n ? null : T.names });
      cells(g, x2, y2, only(T.S), c, h, { color: C.ink, fill: C.card, bold: true });
      g.text(x + c, y2 + 3 * h + 20, 'q', { at: 'middle', size: 14, bold: true });
      g.text(x2 + 1.5 * c, y2 + 3 * h + 20, S ? 'scores' : 'scores, 3 words by 3 words', { at: 'middle', size: 13, bold: true });
    });
  },
  'code-mask': (el) => {
    const S = small(el), w = S ? 360 : 680, T = head(), c = S ? 31 : 52, h = S ? 32 : 40, y = 46, x0 = S ? 42 : 60, gap = S ? 16 : 62, g = svg(el, w, y + 3 * h + 14, 'Three tables: the quiet scores, the scores with the future crossed out, and the shares.');
    const cut = T.P.map((r, i) => r.map((v, j) => (j > i ? -Infinity : v))), out = cut.map((r) => softmax(r));
    [[T.P, 'scores ÷ √2'], [cut, S ? 'future cut' : 'the future crossed out'], [out, S ? 'the shares' : 'softmax: the shares']].forEach(([M, name], k) => {
      const x = x0 + k * (3 * c + gap);
      if (k) g.arrow(x - gap + 3, y + 1.5 * h, x - 3, y + 1.5 * h, { color: C.ink2, head: S ? 7 : 9, w: S ? 1.5 : 2 });
      cells(g, x, y, M, c, h, { color: k === 2 ? C.teal : C.faint, fill: C.card, rows: k ? null : T.names, name, fmt: (v) => (v === -Infinity ? '−∞' : two(v)), size: S ? 12 : 15, on: (i, j, v) => (k === 1 && j > i ? { fill: '#e4e4e7', color: C.ink2 } : k === 2 ? { fill: shade(v), color: v > 0.45 ? '#fff' : C.ink } : {}) });
    });
  },
  'code-glue': (el) => {
    const S = small(el), w = S ? 360 : 680, T = head(), A = T.P.map((r, i) => softmax(r.map((v, j) => (j > i ? -Infinity : v)))), O = times(A, T.V), none = O.map(() => [null, null]), c = S ? 48 : 52, h = 34, y = 46, x = S ? 72 : 60, g = svg(el, w, S ? 346 : 186, 'The mixes of two heads, side by side, become one table.');
    const f = { fmt: (v) => (v % 1 ? v.toFixed(2) : String(Math.round(v))), size: S ? 13 : 14 };
    cells(g, x, y, O, c, h, { ...HUE.V, ...f, rows: T.names, name: 'head 1' });
    cells(g, x + 2 * c + 26, y, none, c, h, { ...HUE.V, name: 'head 2' });
    const x2 = S ? x : 440, y2 = S ? 208 : y;
    S ? g.arrow(x + 2 * c + 13, 156, x + 2 * c + 13, 182, { color: C.ink2 }) : g.arrow(x + 4 * c + 44, y + 1.5 * h, x2 - 60, y + 1.5 * h, { color: C.ink2 });
    cells(g, x2, y2, O.map((r) => [...r, null, null]), c, h, { ...HUE.V, ...f, rows: S ? T.names : null, name: 'glued', shape: '3 words, 4 numbers' });
  },

  'split-heads': (el) => {
    const S = small(el), w = S ? 360 : 680, g = svg(el, w, 336, 'Twelve numbers in three rows. They are cut in two halves, and the halves are sorted by head.'), ctl = row(el), say = note(el), names = ['duck', 'road', 'tired'], c = S ? 38 : 48, col = [C.teal, C.blue], soft = ['#d5f0ec', '#dfe8fd'];
    const TITLE = ['One long list per word', 'view: cut each list', 'transpose: sort by head'], SHAPE = [['1 text', '3 words', '4 numbers'], ['1 text', '3 words', '2 heads', '2 numbers'], ['1 text', '2 heads', '3 words', '2 numbers']];
    const place = (k, i, j) => { const h = j >> 1, mid = S ? 196 : 350, y = 96 + i * (c + 6); return k === 0 ? [mid - 2 * c + j * c, y] : k === 1 ? [mid - 2 * c + j * c + (h ? 14 : -14), y] : [(S ? [62, 246] : [170, 450])[h] + (j % 2) * c, y]; };
    let step = 0, stop;
    const draw = (from, k) => {
      g.clear();
      g.text(4, 26, `${step + 1}. ${TITLE[step]}`, { size: 18, bold: true });
      const cw = S ? 78 : 96, left = (w - SHAPE[step].length * (cw + 8) + 8) / 2;
      SHAPE[step].forEach((t, i) => {
        const x = left + i * (cw + 8), hot = step === 2 && (i === 1 || i === 2); // the two sides that have swapped
        box(g, x, 276, cw, 30, t, { size: 13, bold: true, color: hot ? C.ink : C.faint, w: hot ? 2.5 : 1.5 });
        g.text(x + cw / 2, 324, `side ${i}`, { at: 'middle', size: 12, color: C.ink2, bold: hot });
      });
      const rowsAt = step === 2 ? [0, 1] : [0];
      rowsAt.forEach((h) => names.forEach((n, i) => { const [x, y] = place(step, i, h * 2); g.text(x - 9, y + c / 2 + 5, n, { at: 'end', size: 14, bold: true, color: C.ink }); }));
      if (step) [0, 1].forEach((h) => { const [x, y] = place(step, 0, h * 2); g.text(x + c, y - 12, step === 1 ? `for head ${h + 1}` : `head ${h + 1}`, { at: 'middle', size: 14, bold: true, color: col[h] }); });
      for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) {
        const a = place(from, i, j), b = place(step, i, j), x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k, h = j >> 1;
        g.rect(x + 1, y + 1, c - 2, c - 2, { fill: soft[h], color: col[h], w: 2, r: 6 });
        g.text(x + c / 2, y + c / 2 + 6, i * 4 + j + 1, { at: 'middle', size: 17, bold: true });
      }
      say(['Every word has one list of 4 numbers, for both heads together.', 'The scissors: the first two numbers of each word are for head 1, the last two for head 2.', 'Two small tables, one per head. Sides 1 and 2, <b>words and heads, have swapped</b>. Now each head can work alone.'][step]);
      next.textContent = step === 2 ? 'Start again' : 'Next step →';
    };
    const next = button(ctl, '', () => { stop?.(); const from = step; step = (step + 1) % 3; stop = play(700, (k) => draw(from, k)); });
    next.className = 'btn-primary';
    draw(0, 1);
    return () => stop?.();
  },

  'who-pays': (el) => {
    const S = small(el), w = S ? 360 : 680, g = svg(el, w, 372, 'A straight line for the tables and a curve for talking, which starts lower and ends far higher.'), ctl = row(el), say = note(el), D = [256, 768, 2048], END = 20000;
    let d = 768, n = 10000;
    const talk = (n) => 2 * n * n * d, tab = (n) => 12 * n * d * d;
    const draw = () => {
      g.clear();
      const top = talk(END) * 1.04, step = [5e10, 2e11, 5e11][D.indexOf(d)], x = S ? 62 : 74, h = 268, a = axes(g, { x, y: 40, w: w - x - 28, h, xs: [0, END], ys: [0, top], xt: S ? [0, 10000, 20000] : [0, 5000, 10000, 15000, 20000], yt: range(Math.floor(top / step) + 1).map((k) => k * step), fmt: (v) => (v === 0 ? '0' : v >= 1e9 ? num(v / 1e9) : num(v)), xl: 'words in the text' }), c = a.X(6 * d);
      g.text(4, 20, S ? 'billions of multiplications, one floor' : 'billions of multiplications on one floor', { size: 13, color: C.ink2 });
      g.rect(c, 40, a.X(END) - c, h, { fill: '#fdf0f0', r: 0 });
      a.curve(tab, { color: C.blue, w: 4 });
      a.curve(talk, { color: C.red, w: 4 });
      g.line(c, 40, c, 40 + h, { color: C.ink2, dash: '5 5', w: 1.5 });
      const right = d < 2000;
      g.text(c + (right ? 8 : -8), 58, `from ${num(6 * d)} words on,`, { at: right ? 'start' : 'end', size: 13, bold: true });
      g.text(c + (right ? 8 : -8), 75, 'talking costs more', { at: right ? 'start' : 'end', size: 13, bold: true });
      const v = d > 2000 ? 18600 : 16200;
      g.text(a.X(v) - 12, a.Y(talk(v)) - 6, 'talking', { at: 'end', bold: true, color: C.red, size: 15 });
      g.text(a.X(END) - 6, a.Y(tab(END)) + (d === 256 ? -12 : d > 2000 ? (S ? 74 : 56) : 34), 'tables', { at: 'end', bold: true, color: C.blue, size: 15 });
      const X = a.X(n);
      g.line(X, a.Y(0), X, a.Y(Math.max(talk(n), tab(n))), { color: C.ink, w: 1.5 });
      g.circle(X, a.Y(talk(n)), 7, { fill: C.red, color: '#fff', w: 2 });
      g.circle(X, a.Y(tab(n)), 7, { fill: C.blue, color: '#fff', w: 2 });
      const r = talk(n) / tab(n), times = Math.max(r, 1 / r);
      say(`${num(n)} words, cards of ${num(d)} numbers. Talking: <b>${words(talk(n))}</b>. Tables: <b>${words(tab(n))}</b>. ${times < 1.06 ? 'About equal.' : `${r > 1 ? 'Talking costs' : 'The tables cost'} ${times.toFixed(1)} times as much.`}`);
    };
    slider(ctl, { label: 'words', min: 500, max: END, step: 500, value: n, fmt: num }, (v) => ((n = v), draw()));
    pick(ctl, D.map((v) => `cards of ${num(v)}`), (k) => ((d = D[k]), draw()), 1);
    draw();
  },

  'grow-row': (el) => {
    const S = small(el), w = S ? 360 : 680, ch = S ? 20 : 23, y0 = 58, ctl = above(el), g = svg(el, w, y0 + 12 * ch + 34, 'The tables Q, K, V and the pattern, one row per word. Only the last row is new.'), say = note(el), T = [...TOKENS, 'blue', '.', 'It'];
    let n = 9, keep = 1;
    const draw = () => {
      g.clear();
      const lab = S ? 66 : 78, c = S ? 5 : 11, tw = 7 * c, gap = S ? 11 : 24, px = lab + 3 * (tw + gap) + (S ? 2 : 12), pc1 = Math.min(ch, (w - px - 2) / 12), old = '#d4d4d8';
      T.forEach((t, i) => i < n && g.text(lab - 8, y0 + (i + 0.7) * ch, t, { at: 'end', size: S ? 12 : 14, bold: i === n - 1, color: i === n - 1 ? C.teal : C.ink }));
      ['Q', 'K', 'V'].forEach((L, k) => {
        const x = lab + k * (tw + gap), kept = keep && k > 0;
        sym(g, x + tw / 2, 24, L, { at: 'middle', size: 20 });
        g.text(x + tw / 2, 43, !keep ? 'again' : kept ? 'kept' : 'gone', { at: 'middle', size: 12.5, bold: !!kept, color: !keep ? C.teal : kept ? C.blue : C.muted });
        for (let i = 0; i < n; i++) for (let j = 0; j < 7; j++) g.rect(x + j * c, y0 + i * ch + 2, c - 1, ch - 4, { fill: i === n - 1 || !keep ? C.teal : kept ? C.blueSoft : 'none', color: i < n - 1 && keep && !kept ? C.line : null, w: 1, r: 1.5 });
        if (kept) g.rect(x - 3, y0 - 1, tw + 5, (n - 1) * ch + 1, { fill: 'none', color: C.blue, w: 2, r: 4 });
      });
      const X = (j) => px + j * pc1;
      g.text(px + 6 * pc1, 24, 'the pattern', { at: 'middle', size: 14, bold: true });
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        const hot = i === n - 1 || !keep;
        if (j > i) hatch(g, X(j) + 1, y0 + i * ch + 2, pc1 - 2, ch - 4, { step: 6, r: 2 });
        else g.rect(X(j) + 1, y0 + i * ch + 2, pc1 - 2, ch - 4, { fill: hot ? C.teal : old, r: 3 });
      }
      g.rect(2, y0 + 12 * ch + 14, 14, 14, { fill: C.teal, r: 3 }); g.text(22, y0 + 12 * ch + 26, 'worked out now', { size: 12.5 });
      g.rect(S ? 130 : 140, y0 + 12 * ch + 14, 14, 14, { fill: old, r: 3 }); g.text(S ? 150 : 160, y0 + 12 * ch + 26, 'done before', { size: 12.5 });
      hatch(g, S ? 238 : 256, y0 + 12 * ch + 14, 14, 14, { step: 5, r: 3 }); g.text(S ? 258 : 276, y0 + 12 * ch + 26, S ? 'cut by mask' : 'the future, cut by the mask', { size: 12.5 });
      say(keep ? `“${T[n - 1]}” is word ${n}. It asks, and only its own row is new: <b>${n} matches</b>. Without the store it would be ${n * n}.` : `Nothing is kept. For word ${n}, every row is made again: ${n} × ${n} = <b>${n * n} matches</b>. Even the striped ones are worked out first, then cut. With the store: ${n}.`);
      next.textContent = n < 12 ? 'Next word' : 'Back to nine words';
    };
    const next = button(ctl, 'Next word', () => ((n = n < 12 ? n + 1 : 9), draw()));
    next.className = 'btn-primary';
    pick(ctl, ['no store', 'keep K and V'], (k) => ((keep = k), draw()), 1);
    draw();
  },

  'cache-bill': (el) => {
    const S = small(el), w = S ? 360 : 680, ctl = above(el), g = svg(el, w, S ? 470 : 400, 'The size of the notes, and the number of graphics cards they would fill.'), under = row(el), say = note(el);
    const M = [['GPT-2 small', 64, 12, 12], ['Llama 3 70B size, no sharing', 128, 64, 80], ['DeepSeek R1 size, ordinary heads', 128, 128, 61]];
    let m = 2, n = 100000;
    const draw = () => {
      g.clear();
      const [name, dh, nh, l] = M[m], per = 2 * dh * nh * l * 2, total = per * n, cards = total / 16e9;
      const F = [['2', 'key, value'], [num(n), 'tokens'], [dh, 'numbers'], [nh, 'heads'], [l, 'floors'], ['2', 'bytes']], at = S ? [40, 170, 310] : [42, 158, 280, 384, 484, 578];
      F.forEach(([v, t], i) => {
        const x = at[i % at.length], y = 26 + Math.floor(i / at.length) * 52, hot = i === 1;
        g.text(x, y, v, { at: 'middle', size: 21, bold: true, color: hot ? C.teal : C.ink });
        g.text(x, y + 19, t, { at: 'middle', size: 13, color: C.ink2 });
        if (i < 5) g.text(i % at.length === at.length - 1 ? x + 36 : (x + at[(i % at.length) + 1]) / 2 + (hot ? 8 : 0), y, '×', { at: 'middle', size: 18, color: C.muted });
      });
      const y1 = S ? 146 : 92, gb = total / 1e9;
      g.text(S ? 14 : 20, y1 + 26, `= ${gb >= 10 ? num(gb) : gb.toFixed(1)} GB of notes`, { size: 26, bold: true });
      const cw = S ? 41 : 80, chh = S ? 58 : 60, x0 = S ? 14 : 20, y0 = y1 + 48;
      for (let k = 0; k < 32; k++) {
        const x = x0 + (k % 8) * (cw + (S ? 1.5 : 1)), y = y0 + Math.floor(k / 8) * (chh + 4), f = clamp(cards - k, 0, 1), W = cw - 5, H = chh - 5;
        if (!f) { g.rect(x, y, W, H, { fill: 'none', color: C.line, w: 1.5, r: 6 }); continue; }
        g.rect(x, y, W, H, { fill: C.card, r: 6 });
        g.rect(x, y + H * (1 - f), W, H * f, { fill: C.blueSoft, r: Math.min(6, H * f / 2) });
        g.rect(x, y, W, H, { fill: 'none', color: C.blue, w: 2, r: 6 });
        g.text(x + W / 2, y + H / 2 + 5, '16 GB', { at: 'middle', size: S ? 11.5 : 14, bold: true });
      }
      const need = Math.ceil(cards - 0.02), mb = per / 1e6;
      say(`${name}: ${mb >= 0.1 ? `${mb.toFixed(1)} MB` : `${num(per / 1000)} KB`} for each token. ${cards < 1 ? `The notes fill <b>${pc(cards)}</b> of one card.` : `The notes alone fill <b>${need} cards</b>.`}${m === 0 && n > 1024 ? ' (The real GPT-2 stops at 1,024 tokens.)' : ''}`);
    };
    pick(ctl, ['GPT-2 small', 'Llama 3 70B size', 'DeepSeek R1 size'], (k) => ((m = k), draw()), 2);
    slider(under, { label: 'tokens in the chat', min: 1000, max: 128000, step: 1000, value: n, fmt: num }, (v) => ((n = v), draw()));
    draw();
  },

  'share-notes': (el) => {
    const S = small(el), w = S ? 360 : 680, ctl = above(el), g = svg(el, w, S ? 510 : 402, 'Eight heads on top, sets of notes below, and wires that show who reads which notes.'), say = note(el), G = [8, 4, 2, 1], NAME = ['ordinary attention, MHA', 'groups, GQA', 'groups, GQA', 'all share, MQA'];
    const draw = (k) => {
      g.clear();
      const n = G[k], pw = (w - 8) / 8, X = (i) => 4 + (i + 0.5) * pw, bw = Math.min(pw - 6, 64), gx = (j) => (X((j * 8) / n) + X(((j + 1) * 8) / n - 1)) / 2;
      g.text(4, 18, '8 heads, each with its own question', { size: 14, bold: true });
      for (let i = 0; i < 8; i++) { const j = Math.floor((i * n) / 8); g.path(`M${X(i)} 70C${X(i)} 110 ${gx(j)} 100 ${gx(j)} 142`, { color: '#a1a1aa', w: 2.5 }); box(g, X(i) - bw / 2, 32, bw, 38, [{ t: `q${i + 1}`, bold: true, color: '#fff', size: 15 }], { fill: C.teal, color: null }); }
      for (let j = 0; j < n; j++) ['K', 'V'].forEach((t, r) => box(g, gx(j) - bw / 2, 142 + r * 31, bw, 29, [{ t, bold: true, color: '#fff', size: 14 }], { fill: C.blue, color: null, r: 5 }));
      g.text(4, 226, `${n} set${n > 1 ? 's' : ''} of notes`, { size: 14, bold: true, color: C.blue });
      g.text(w - 4, 226, NAME[k], { size: 14, at: 'end', color: C.ink2 });
      const y = 262, half = S ? w - 8 : 300;
      g.text(4, y, 'What has to be stored', { size: 14, bold: true });
      for (let i = 0; i < 8; i++) g.rect(4 + (i * half) / 8, y + 14, half / 8 - 3, 34, { fill: i < n ? C.blue : 'none', color: i < n ? C.blue : C.line, w: 1.5, r: 4 });
      g.text(4, y + 72, n === 8 ? 'all of it' : `${8 / n} times less`, { size: 20, bold: true });
      const mx = S ? 4 : 366, my = S ? 370 : y, top = my + (S ? 18 : 16), R = [['MHA', 45.2, k === 0], ['GQA', 41.2, k === 1 || k === 2], ['MQA', 37.9, k === 3]], full = S ? 230 : 210;
      g.text(mx, my, 'Exam score (MMLU), measured', { size: 14, bold: true });
      R.forEach(([t, v, on], i) => {
        const yy = top + i * 34;
        g.text(mx, yy + 19, t, { size: 14, bold: on });
        g.rect(mx + 48, yy + 2, (v / 50) * full, 26, { fill: on ? C.teal : '#d4d4d8', r: 4 });
        g.text(mx + 56 + (v / 50) * full, yy + 20, v, { size: 14, bold: on });
      });
      g.text(mx, top + 121, '7-billion model, DeepSeek-V2 paper, 2024', { size: 12, color: C.muted });
      const head = 2 * 128 * 128 * 61 * 2;
      say(k === 0 ? `Every head has its own notes. In a machine of R1’s size with 128 heads that is <b>${(head / 1e6).toFixed(1)} MB per word</b>.` : k === 3 ? `One set for everybody. The drawing has 8 heads. With 128, one shared set is 128 times less: <b>${num(head / 128 / 1000)} KB per word</b>. But the exam goes worst.` : `${8 / n} heads read each set. The R1-sized machine would drop from 4.0 to <b>${(head / 1e6 * n / 8).toFixed(1)} MB per word</b>.`);
    };
    pick(ctl, ['8 sets', '4', '2', '1 for all'], draw);
    draw(0);
  },

  'one-note': (el) => {
    const S = small(el), w = S ? 360 : 680, ctl = above(el), g = svg(el, w, S ? 398 : 400, 'One card, what is stored of it, and what three heads get to see.'), say = note(el), r = dice(11), rnd = (a, b) => range(a).map(() => range(b).map(() => r.normal()));
    const mini = rnd(1, 6), up = range(3).map(() => rnd(6, 9)), own = range(3).map(() => rnd(1, 9)[0]), views = [own, [own[0], own[0], own[0]], up.map((t) => times(mini, t)[0].map((v) => v / 2.4))];
    const draw = (k) => {
      g.clear();
      const Y = (i) => 86 + i * 84, hx = S ? 246 : 500, hw = S ? 108 : 150, cx = S ? 4 : 8, cw = S ? 46 : 74, mid = Y(1);
      box(g, cx, 40, cw, 254, S ? [{ t: 'the', size: 13 }, { t: 'card', size: 13 }, { t: '7,168', bold: true, size: 13 }] : [{ t: 'the card', size: 14 }, { t: '7,168', bold: true, size: 17 }, { t: 'numbers', size: 13 }], { fill: '#fafafa' });
      const from = cx + cw, kx = S ? 98 : 210, kw = S ? 72 : 130;
      const store = (x, y, wd, h, t) => { g.rect(x, y, wd, h, { fill: C.blue, r: 6 }); [].concat(t).forEach((q, i, a) => g.text(x + wd / 2, y + h / 2 + 5 + (i - (a.length - 1) / 2) * 17, q, { at: 'middle', size: S ? 12.5 : 14, bold: true, color: '#fff' })); };
      const pair = (y) => { store(kx, y - 27, kw, 25, S ? 'K 128' : 'K, 128'); store(kx, y + 2, kw, 25, S ? 'V 128' : 'V, 128'); };
      g.text(hx + hw / 2, 22, S ? 'heads see' : 'what each head sees', { at: 'middle', size: 14, bold: true });
      g.text(kx + (k === 2 ? (S ? 14 : 12) : kw / 2), 22, 'kept', { at: 'middle', size: 14, bold: true, color: C.blue });
      if (k === 0) range(3).forEach((i) => { g.arrow(from + 5, Y(i), kx - 5, Y(i), { color: C.ink2 }); pair(Y(i)); g.arrow(kx + kw + 5, Y(i), hx - 5, Y(i), { color: C.ink2 }); });
      if (k === 1) { g.arrow(from + 5, mid, kx - 5, mid, { color: C.ink2 }); pair(mid); range(3).forEach((i) => g.arrow(kx + kw + 5, mid, hx - 5, Y(i), { color: C.ink2 })); }
      if (k === 2) {
        const nx = S ? 100 : 206, nw = S ? 28 : 34, ux = S ? 168 : 330, uw = S ? 56 : 96;
        g.arrow(from + 5, mid, nx - 5, mid, { color: C.ink2 });
        if (!S) g.text((from + nx) / 2, mid - 12, 'squeeze', { at: 'middle', size: 13.5 });
        else g.text((from + nx) / 2, mid - 10, 'squeeze', { at: 'middle', size: 11.5 });
        store(nx, mid - 38, nw, 76, '');
        g.text(nx + nw / 2, mid + 58, '1 note', { at: 'middle', size: 13, bold: true, color: C.blue });
        g.text(nx + nw / 2, mid + 75, '576', { at: 'middle', size: 13, color: C.blue });
        range(3).forEach((i) => {
          g.arrow(nx + nw + 4, mid, ux - 4, Y(i), { color: C.ink2 });
          g.rect(ux, Y(i) - 22, uw, 44, { fill: C.card, color: C.ink2, w: 1.5, r: 6 });
          for (let a = 0; a < 6; a++) for (let b = 0; b < 9; b++) g.rect(ux + 4 + (b * (uw - 8)) / 9, Y(i) - 18 + a * 6, (uw - 8) / 9 - 0.8, 5.2, { fill: shade(0.15 + Math.abs(up[i][a][b]) * 0.33), r: 0 });
          g.arrow(ux + uw + 3, Y(i), hx - 4, Y(i), { color: C.ink2, head: S ? 7 : 9 });
          g.text(ux + uw / 2, Y(i) + 37, `unfold ${i + 1}`, { at: 'middle', size: 12.5 });
        });
      }
      range(3).forEach((i) => {
        g.text(hx, Y(i) - 28, `head ${i + 1}`, { size: 13, bold: true });
        views[k][i].forEach((v, j) => g.rect(hx + (j * hw) / 9, Y(i) - 20, hw / 9 - 1.5, 40, { fill: shade(0.45 + v * 0.27), color: C.line, w: 0.5, r: 2 }));
      });
      const B = [2 * 128 * 128 * 61 * 2, 2 * 128 * 61 * 2, 576 * 61 * 2];
      g.line(4, 318, w - 4, 318, { color: C.line, w: 1.5 });
      g.text(4, 344, S ? 'kept for one word' : 'kept for one word (128 heads, 61 floors)', { size: 13.5, color: C.ink2 });
      g.text(4, 374, `${num(B[k])} bytes`, { size: S ? 20 : 24, bold: true, color: C.blue });
      g.text(w - 4, 344, S ? 'different views?' : 'do the heads see different things?', { size: 13.5, color: C.ink2, at: 'end' });
      g.text(w - 4, 374, k === 1 ? 'no' : 'yes', { size: S ? 20 : 24, bold: true, at: 'end', color: k === 1 ? C.red : C.teal });
      say(['Every head stores its own keys and values. All views differ, and the bill is huge.', 'One set for everybody. Tiny bill, but all heads look at the same thing.', 'One short note is stored. Every head reads it through its own table, so the views differ again, and the bill stays small.'][k]);
    };
    pick(ctl, ['own notes (MHA)', 'one for all (MQA)', 'short note (MLA)'], draw, 2);
    draw(2);
  },

  'move-brackets': (el) => {
    const S = small(el), w = S ? 360 : 680, pw = S ? 352 : 330, ph = 306, g = svg(el, w, S ? 2 * ph + 100 : ph + 104, 'Two lanes to the same score. In the first a table is used for every note, in the second only once.'), ctl = row(el), say = note(el);
    const draw = (e) => {
      g.clear();
      const n = 10 ** e, A = n * 576 * 128 + n * 128, B = 128 * 576 + n * 576, show = Math.min(n, 8), full = 106;
      const lane = (x, y, t, sub, f) => { const q = g.group({ transform: `translate(${x} ${y})` }); q.rect(0, 0, pw, ph - 8, { fill: '#fafafa', r: 10 }); q.text(14, 26, t, { bold: true, size: 16 }); q.text(14, 45, sub, { size: 13, color: C.ink2 }); f(q); };
      const tableAt = (q, x, y, h = 20) => { q.rect(x, y, 32, h, { fill: C.amberSoft, color: C.amber, w: 1.5, r: 4 }); q.text(x + 16, y + h / 2 + 5, '×', { at: 'middle', size: 15, bold: true }); };
      const top = 82, st = 21, Y = (i) => top + i * st + ((8 - show) * st) / 2, my = top + 4 * st - 6, more = n > 8 ? `… ${num(n)} notes` : `${n} note${n > 1 ? 's' : ''}`;
      const score = (q, x) => box(q, x, my - 24, 54, 48, [{ t: 'the', size: 12 }, { t: 'score', bold: true, size: 14 }], { color: C.ink, w: 2 });
      lane(S ? 4 : 0, 0, '1. Unfold every note', `the orange table is used ${num(n)} time${n > 1 ? 's' : ''}`, (q) => {
        q.text(14, 70, '576', { size: 12, color: C.blue, bold: true }); q.text(180, 70, '128', { size: 12, color: C.blue, bold: true });
        for (let i = 0; i < show; i++) { q.rect(14, Y(i), full, 14, { fill: C.blue, r: 3 }); q.arrow(123, Y(i) + 7, 134, Y(i) + 7, { w: 1.5, head: 6 }); tableAt(q, 136, Y(i) - 1.5, 17); q.arrow(170, Y(i) + 7, 180, Y(i) + 7, { w: 1.5, head: 6 }); q.rect(181, Y(i), 24, 14, { fill: C.blue, r: 3 }); q.line(208, Y(i) + 7, 262, my, { color: C.faint, w: 1.2 }); }
        q.text(14, top + 8 * st + 14, more, { size: 13, color: C.ink2 });
        q.rect(278, top + 2, 24, 14, { fill: C.teal, r: 3 }); q.text(290, top - 7, 'question', { at: 'middle', size: 12.5, color: C.teal, bold: true }); q.arrow(290, top + 20, 290, my - 27, { w: 1.5, head: 7, color: C.teal });
        score(q, 263);
      });
      lane(S ? 4 : w - pw, S ? ph : 0, '2. Change the question', 'the orange table is used once', (q) => {
        q.text(14, 70, '576', { size: 12, color: C.blue, bold: true });
        for (let i = 0; i < show; i++) q.rect(14, Y(i), full, 14, { fill: C.blue, r: 3 }), q.line(123, Y(i) + 7, 154, my, { color: C.faint, w: 1.2 });
        q.text(14, top + 8 * st + 14, more, { size: 13, color: C.ink2 });
        score(q, 156);
        q.text(290, top - 7, 'question', { at: 'middle', size: 12.5, color: C.teal, bold: true });
        q.rect(278, top + 2, 24, 14, { fill: C.teal, r: 3 });
        q.arrow(290, top + 18, 290, top + 34, { w: 1.5, head: 7 });
        tableAt(q, 274, top + 36, 24);
        q.path(`M290 ${top + 62}V${top + 100}`, { w: 1.5 }); q.path(`M285 ${top + 98}L290 ${top + 107}L295 ${top + 98}Z`, { fill: C.ink });
        q.rect(pw - 14 - full, top + 110, full, 14, { fill: C.teal, r: 3 }); q.text(pw - 14, top + 142, '576, as long as a note', { at: 'end', size: 12.5, color: C.teal, bold: true });
        q.path(`M${pw - 14 - full} ${top + 117}H183V${my + 32}`, { w: 1.5, color: C.teal }); q.path(`M178 ${my + 35}L183 ${my + 26}L188 ${my + 35}Z`, { fill: C.teal });
      });
      const y = S ? 2 * ph + 18 : ph + 18, bw = w - (S ? 34 : 196);
      [['1', A, C.amber], ['2', B, C.teal]].forEach(([t, v, c], i) => { const yy = y + i * 40, len = Math.max(2, (v / Math.max(A, B)) * (bw - 0)); g.text(4, yy + 18, t, { bold: true, size: 15 }); g.rect(22, yy, S ? Math.max(2, len * 0.62) : len, 26, { fill: c, r: 4 }); g.text((S ? 30 + Math.max(2, len * 0.62) : 30 + len), yy + 18, words(v), { size: 14, bold: true }); });
      const r = A / B;
      say(`Multiplications for one head and one new word, ${num(n)} word${n > 1 ? 's' : ''} in the chat. ${r > 1.05 ? `The second way needs <b>1/${r < 10 ? r.toFixed(1) : num(r)}</b> of the work.` : 'With a single note there is nothing to gain.'} The score comes out the same.`);
    };
    slider(ctl, { label: 'words in the chat', min: 0, max: 5, step: 1, value: 1, fmt: (e) => num(10 ** e) }, draw);
    draw(1);
  },

  'two-parts': (el) => {
    const S = small(el), w = S ? 360 : 680, g = svg(el, w, S ? 426 : 360, 'A long note for the meaning, a short key for the place, and one bar with the two scores added up.'), ctl = row(el), say = note(el), rad = Math.PI / 180;
    const draw = (d) => {
      g.clear();
      const place = 2 * Math.cos(d * 30 * rad), pl = Math.abs(place) < 1e-9 ? 0 : place, t = 4 + pl, L = S ? 250 : 400, tx = S ? 348 : 640, n = (v) => v.toFixed(2).replace('-', '−');
      g.text(6, 20, 'meaning', { size: 16, bold: true, color: C.blue });
      g.rect(6, 32, L, 34, { fill: C.blue, r: 6 }); g.text(6 + L / 2, 54, S ? '512 numbers' : '512 numbers, never turned', { at: 'middle', size: 14, bold: true, color: '#fff' });
      g.text(tx, 58, '4.00', { at: 'end', size: 26, bold: true, color: C.blue }); g.text(tx, 82, 'always', { at: 'end', size: 13, color: C.ink2 });
      if (S) g.text(6, 84, 'never turned', { size: 13, color: C.ink2 });
      const y = 124, cx = S ? 180 : 250, cy = y + 60, R = 50;
      g.text(6, y, 'place', { size: 16, bold: true, color: C.amber });
      g.rect(6, y + 12, L / 8 + 8, 34, { fill: C.amber, r: 6 }); g.text(6 + (L / 8 + 8) / 2, y + 34, '64', { at: 'middle', size: 14, bold: true, color: '#fff' });
      g.text(6, y + 64, 'numbers,', { size: 13, color: C.ink2 }); g.text(6, y + 81, 'turned', { size: 13, color: C.ink2 });
      g.circle(cx, cy, R, { fill: '#fafafa', color: C.faint, w: 1.5 });
      const a = d * 30 * rad;
      if (d) g.path(`M${cx} ${cy}L${cx + 26} ${cy}A26 26 0 0 0 ${cx + Math.cos(a) * 26} ${cy - Math.sin(a) * 26}Z`, { fill: C.amberSoft });
      g.arrow(cx, cy, cx + (d ? Math.cos(a) * 44 : 44), cy - Math.sin(a) * 44, { color: C.amber, w: 4.5, head: 12 });
      g.arrow(cx, cy, cx + (d ? 44 : 32), cy, { color: C.teal, w: 4.5, head: 12 });
      g.text(cx, cy + R + 19, `${d * 30}° apart`, { at: 'middle', size: 14, bold: true });
      if (!S) g.text(cx + R + 16, cy - 8, 'question', { size: 13, bold: true, color: C.teal }), g.text(cx + R + 16, cy + 12, 'and key', { size: 13, bold: true, color: C.amber });
      g.text(tx, cy + 8, `${pl >= 0 ? '+ ' : '− '}${Math.abs(pl).toFixed(2)}`, { at: 'end', size: 26, bold: true, color: C.amber }); g.text(tx, cy + 32, S ? 'by distance' : 'depends on the distance', { at: 'end', size: 13, color: C.ink2 });
      const yb = S ? 326 : 282, u = (S ? 340 : 520) / 6, x0 = 6;
      g.text(x0, yb - 12, 'the score, both together', { size: 14, bold: true });
      g.rect(x0, yb, 4 * u, 34, { fill: C.blue, r: 0 });
      if (pl > 0) g.rect(x0 + 4 * u, yb, pl * u, 34, { fill: C.amber, r: 0 });
      if (pl < 0) hatch(g, x0 + t * u, yb, -pl * u, 34, { r: 0 }), g.rect(x0 + t * u, yb, -pl * u, 34, { fill: 'none', color: C.amber, w: 2, r: 0 });
      g.text(x0, yb + 62, `4.00 ${pl >= 0 ? '+' : '−'} ${Math.abs(pl).toFixed(2)} = ${n(t)}`, { size: 20, bold: true });
      g.text(w - 6, yb + 62, 'made-up numbers', { at: 'end', size: 12, color: C.muted });
      say(`Distance ${d}. The meaning part is <b>4.00</b> at every distance, so it can be prepared beforehand. The place part is ${n(pl)}${d > 3 ? ', and it takes something away' : ''}.`);
    };
    slider(ctl, { label: 'distance', min: 0, max: 6, step: 1, value: 2 }, draw);
    draw(2);
  },

  mush: (el) => {
    const S = small(el), w = S ? 360 : 680, ctl = above(el), g = svg(el, w, S ? 462 : 372, 'Eight dots, one per word. Each floor moves them.'), under = row(el), say = note(el), r = dice(4);
    const raw = range(8).map(() => [r.normal(), r.normal()]), level = (P) => { const m = [0, 1].map((i) => add(P.map((p) => p[i])) / P.length), Q = P.map((p) => [p[0] - m[0], p[1] - m[1]]), s = Math.sqrt(add(Q.map((p) => dot(p, p))) / (2 * P.length)); return Q.map((p) => p.map((v) => v / s)); };
    const start = level(raw), apart = (P) => { let s = 0, n = 0; P.forEach((a, i) => P.slice(i + 1).forEach((b) => ((s += Math.hypot(a[0] - b[0], a[1] - b[1])), n++))); return s / n; }, d0 = apart(start);
    let P, path, floor, bypass = 0, stop;
    const floorUp = (P) => { const mixed = P.map((a) => times([softmax(P.map((b) => dot(a, b) / Math.SQRT2))], P)[0]); return bypass ? level(P.map((p, i) => [p[0] + mixed[i][0], p[1] + mixed[i][1]])) : mixed; };
    const col = [C.teal, C.blue, C.amber, C.red, '#7c3aed', '#18181b', '#0891b2', '#71717a'];
    const draw = () => {
      g.clear();
      const z = S ? 340 : 352, x0 = S ? 10 : 4, u = z / 4.8, X = (p) => [x0 + z / 2 + p[0] * u, 8 + z / 2 - p[1] * u], d = apart(P) / d0;
      g.rect(x0, 8, z, z, { fill: '#fafafa', color: C.line, w: 1.5, r: 10 });
      path.forEach((t, i) => g.path(`M${t.concat([P[i]]).map((p) => X(p).map((v) => v.toFixed(1)).join(' ')).join('L')}`, { color: col[i], w: 2.5, opacity: 0.4 }));
      // a numbered ring where each word started, a full dot where it is now: so all eight can be found, also when the dots meet
      P.forEach((p, i) => { const [x, y] = X(start[i]); g.circle(x, y, 10, { fill: C.card, color: col[i], w: 1.5 }); g.text(x, y + 4.5, i + 1, { at: 'middle', size: 12, bold: true, color: col[i] }); });
      P.forEach((p, i) => g.circle(...X(p), 7, { fill: col[i], color: '#fff', w: 1.5 }));
      const bx = S ? 10 : 396, by = S ? 384 : 130, bw = S ? 340 : 270;
      if (!S) g.text(bx, 40, `floor ${floor}`, { size: 26, bold: true }), g.text(bx, 64, bypass ? 'with the bypass' : 'no bypass', { size: 15, color: C.ink2 });
      g.text(bx, by - 12, 'how far apart are the words?', { size: 14 });
      g.rect(bx, by, bw, 24, { fill: C.wash, r: 5 });
      g.rect(bx, by, bw * clamp(d, 0.004, 1), 24, { fill: d < 0.05 ? C.red : C.teal, r: 5 });
      g.text(bx, by + 50, pc(d), { size: 20, bold: true, color: d < 0.05 ? C.red : C.ink });
      if (d < 0.05) g.text(bx + 60, by + 49, 'all the same now', { size: 16, bold: true, color: C.red });
    };
    const reset = () => { stop?.(); P = start; path = start.map(() => []); floor = 0; draw(); say('Eight words, eight places. Press “One more floor”.'); };
    const begin = () => { reset(); for (let k = 0; k < 1; k++) { path.forEach((t, i) => t.push(P[i])); P = path.now = floorUp(P); floor++; } draw(); say(`Floor 1, without the bypass: the words are only <b>${pc(apart(P) / d0)}</b> as far apart as at the start.`); };
    const more = button(under, 'One more floor', () => {
      stop?.();
      const a = path.now || P, b = floorUp(a);
      path.forEach((t, i) => t.push(a[i]));
      floor++; path.now = b;
      stop = play(600, (k) => { P = a.map((p, i) => [p[0] + (b[i][0] - p[0]) * k, p[1] + (b[i][1] - p[1]) * k]); draw(); }, () => { const d = apart(b) / d0; say(`Floor ${floor}, ${bypass ? 'with' : 'without'} the bypass: the words are <b>${pc(d)}</b> as far apart as at the start.${bypass ? ' They gather in groups, but they do not become one.' : d < 0.05 ? ' Averages of averages: mush.' : ''}`); });
    });
    more.className = 'btn-primary';
    button(under, 'Start again', reset);
    pick(ctl, ['no bypass', 'with the bypass'], (k) => ((bypass = k), reset()));
    begin();
    return () => stop?.();
  },

  'gpt-shapes': (el) => {
    const S = small(el), w = S ? 360 : 680, g = svg(el, w, S ? 738 : 500, 'The small GPT as a tower from words to bets, and the lines of code that build it.'), say = note(el), d = 64, vocab = 17, longest = 32, layers = 2, att = 4 * d * d + 4 * d, mlp = d * 4 * d + 4 * d + 4 * d * d + d, block = att + mlp + 4 * d;
    const L = [
      ['tok', 'self.tok = nn.Embedding(vocab, d)', vocab * d, 'The drawer of cards: one list of 64 numbers for each of the 17 words.', '(1, 15) → (1, 15, 64)'],
      ['pos', 'self.pos = nn.Embedding(longest, d)', longest * d, 'A card for each of the 32 places, added to the word’s card.', '(15) → (15, 64)'],
      ['blocks', 'self.blocks = nn.Sequential(…)', layers * block, `Two floors: talk, then think. Each floor has ${num(block)} knobs.`, '(1, 15, 64) → (1, 15, 64)'],
      ['ln', 'self.ln = nn.LayerNorm(d)', 2 * d, 'Levels every card one last time.', '(1, 15, 64) → (1, 15, 64)'],
      ['head', 'self.head = nn.Linear(…, bias=False)', d * vocab, 'Compares each finished card with all 17 words. One score per word.', '(1, 15, 64) → (1, 15, 17)'],
      ['loss', 'loss = F.cross_entropy(…)', 0, 'Measures how wrong the 15 bets were. Nothing to learn in here.', '(1, 15, 17) → one number'],
    ];
    let sel = 'blocks';
    const draw = () => {
      g.clear();
      const x = S ? 24 : 6, bw = 312, mid = x + bw / 2, to = (k) => () => ((sel = k), draw());
      const part = (k, x, y, w, h, lines, o = {}) => { const on = k === sel, q = box(g, x, y, w, h, lines, { fill: on ? '#d5f0ec' : C.card, color: on ? C.teal : C.faint, w: on ? 4 : 1.5, ...o }); if (k) tap(q, k, to(k)); return q; };
      const up = (y1, y2, xx = mid) => g.arrow(xx, y1, xx, y2, { color: C.ink2, head: 8 });
      part('loss', x, 6, bw, 46, [{ t: 'bets on the next word', bold: true }, { t: '1 × 15 × 17', size: 12.5, color: C.ink2 }], { r: 23 });
      up(88, 55); part('head', x, 90, bw, 36, 'head, 64 → 17');
      up(152, 129); part('ln', x, 154, bw, 32, 'ln, level the cards');
      up(210, 189);
      const on = sel === 'blocks', q = g.group();
      q.rect(x, 212, bw, 152, { fill: on ? '#d5f0ec' : C.wash, color: on ? C.teal : C.faint, w: on ? 4 : 1.5, r: 10 });
      [2, 1].forEach((n, i) => { const y = 220 + i * 72; q.rect(x + 8, y, bw - 16, 64, { fill: C.card, color: C.faint, w: 1, r: 8 }); q.text(x + 20, y + 38, `Block ${n}`, { bold: true, size: 14 }); box(q, x + 88, y + 10, 100, 44, [{ t: 'attention', size: 13 }, { t: '4 heads', size: 12, color: C.ink2 }]); q.arrow(x + 190, y + 32, x + 202, y + 32, { w: 1.5, head: 7 }); box(q, x + 204, y + 10, 92, 44, [{ t: 'MLP', size: 13 }, { t: '64 → 256 → 64', size: 11.5, color: C.ink2 }]); });
      tap(q, 'blocks', to('blocks'));
      up(390, 367);
      part('tok', x, 392, 136, 46, [{ t: 'tok', bold: true }, { t: '17 × 64', size: 12.5, color: C.ink2 }]);
      g.text(mid, 421, '+', { at: 'middle', size: 22, bold: true });
      part('pos', x + bw - 136, 392, 136, 46, [{ t: 'pos', bold: true }, { t: '32 × 64', size: 12.5, color: C.ink2 }]);
      up(462, 441, x + 68); up(462, 441, x + bw - 68);
      g.text(mid, 482, '15 words, as numbers', { at: 'middle', size: 14, bold: true });
      const cx = S ? 4 : 350, cw = S ? 352 : 326, cy = S ? 506 : 72, ch = S ? 37 : 58;
      if (!S) g.text(cx, 48, 'the code that builds it', { size: 14, color: C.ink2 });
      L.forEach(([k, code, n], i) => {
        const o = k === sel, y = cy + i * ch, r = g.group();
        r.rect(cx, y, cw, ch - 6, { fill: o ? C.teal : C.wash, r: 7 });
        r.text(cx + 12, y + (S ? 20 : 22), code, { mono: true, size: 12.5, color: o ? '#fff' : C.ink });
        if (!S) r.text(cx + 12, y + 41, n ? `${num(n)} knobs` : 'no knobs', { size: 13, color: o ? '#fff' : C.ink2 });
        else r.text(cx + cw - 8, y + 20, n ? num(n) : '0', { size: 12, at: 'end', color: o ? '#fff' : C.ink2 });
        tap(r, `line ${k}`, to(k));
      });
      if (!S) g.text(cx, cy + 6 * ch + 24, `together ${num(add(L.map((l) => l[2])))} knobs`, { size: 16, bold: true });
      const l = L.find((l) => l[0] === sel);
      say(`${l[3]}<br>Shape: ${l[4]}. Knobs: <b>${num(l[2])}</b> of ${num(add(L.map((l) => l[2])))}.`);
    };
    draw();
  },

  'shift-one': (el) => {
    const story = 'the goose was tired . the bridge was wide . what was tired ? the goose'.split(' '), ways = { 0: 10, 5: 5, 11: 2 }, S = small(el), w = S ? 360 : 680, ch = S ? 24 : 23, y0 = 34, g = svg(el, w, y0 + 15 * ch + 34, 'Fifteen bets, one below the other: the word given, the word wanted, and a bar for the surprise nobody can avoid.'), say = note(el);
    let at = 14;
    const draw = () => {
      g.clear();
      const x1 = S ? 34 : 60, x2 = S ? 128 : 220, x3 = S ? 218 : 380, u = (S ? 92 : 220) / Math.log(10);
      g.text(x1, 18, 'given', { size: 14, bold: true, color: C.teal }); g.text(x2, 18, 'wanted', { size: 14, bold: true }); g.text(x3, 18, S ? 'surprise' : 'surprise nobody can avoid', { size: 14, bold: true, color: C.red });
      for (let i = 0; i < 15; i++) {
        const q = g.group(), y = y0 + i * ch, on = i === at, s = Math.log(ways[i] || 1);
        q.rect(0, y, w, ch, { fill: on ? '#d5f0ec' : 'transparent', r: 6 });
        q.text(x1 - 10, y + 17, i + 1, { at: 'end', size: 12, color: C.muted });
        q.text(x1, y + 17, story[i], { size: 15, bold: i <= at, color: i <= at ? C.teal : C.faint });
        q.arrow(x2 - (S ? 28 : 50), y + ch / 2, x2 - 8, y + ch / 2, { color: on ? C.ink : C.faint, w: 1.5, head: 7 });
        q.text(x2, y + 17, story[i + 1], { size: 15, bold: on, color: on ? C.ink : C.ink2 });
        if (s) q.rect(x3, y + 4, s * u, ch - 8, { fill: C.red, r: 3 }), q.text(x3 + s * u + 6, y + 17, s.toFixed(2), { size: 13, bold: true });
        else q.text(x3, y + 17, '0', { size: 13, color: C.muted });
        tap(q, `place ${i + 1}`, () => ((at = i), draw()));
      }
      const all = add(Object.values(ways).map(Math.log));
      g.text(S ? 6 : x3, y0 + 15 * ch + 24, `together ${all.toFixed(2)}, over 15 bets: ${(all / 15).toFixed(3)}`, { size: 14, bold: true });
      const read = story.slice(0, at + 1).join(' '), k = ways[at];
      say(`It has read: “${read}”. Next: <b>${story[at + 1]}</b>. ${k ? `One out of ${k}, and nothing in the text says which. Surprise: ln ${k} = ${Math.log(k).toFixed(2)}.` : at === 14 ? 'The text says who was tired. Whoever looks back can know it.' : 'It follows from the text or from the rules of the language. Surprise: 0.'}`);
    };
    draw();
  },

  'chapter-map': (el) => {
    const S = small(el), w = S ? 360 : 680, h = 640, g = svg(el, w, h, 'A transformer that writes, from the words at the bottom to the next word at the top.'), say = note(el), p = S ? { m: 20, x: 46, b: 172, c: 252, cb: 106 } : { m: 120, x: 170, b: 290, c: 506, cb: 168 };
    const INFO = {
      cards: ['The cards', 'Every word is a list of numbers, the same in every sentence. That is the trouble the chapter starts with.', 'c8-wall', 'One card is not enough'],
      place: ['The place', 'Attention sees a bag of words. So the place is written on the card, or the questions and labels are turned.', 'c8-position', 'Dog bites man'],
      qkv: ['Question, label, message', 'Three learned tables make three lists from each card: what I look for, what I offer, what I pass on.', 'c8-qkv', 'Three lists for every word'],
      match: ['Match', 'Every question times every label, turned down by the root of their length.', 'c8-score', 'A match, and why it gets too loud'],
      mask: ['The mask', 'Minus infinity on everything that comes later. Nobody reads the future.', 'c8-mask', 'No peeking'],
      share: ['Share and mix', 'Softmax cuts one cake per row. Then take that share of every message and add up.', 'c8-softmax', 'From matches to a mix'],
      heads: ['Many heads', 'Several patterns side by side, so a word can ask several questions at once, for the same price.', 'c8-heads', 'Many questions at once'],
      mlp: ['MLP and bypass', 'Every word thinks alone about what it heard. The bypass adds, and never replaces.', 'c8-block', 'The whole block'],
      cache: ['The cache', 'Old keys and values never change, so keep them. Each new word then costs one row.', 'c8-cache', 'Never work it out twice'],
      note: ['The short note', 'Keep 576 numbers per word and floor, and let each head unfold its own view.', 'c8-mla', 'One short note, many readers'],
    };
    let sel = 'qkv';
    const draw = () => {
      g.clear();
      const { m, x, b, c, cb } = p, mid = x + b / 2, soft = '#d5f0ec';
      const part = (k, X, y, W, H, lines, o = {}) => { const on = k === sel, q = box(g, X, y, W, H, lines, { fill: on ? soft : o.fill || C.card, color: on ? C.teal : o.color || C.faint, w: on ? 4 : 1.5, r: o.r }); o.more?.(q); return tap(q, k, () => ((sel = k), draw())); };
      const up = (y1, y2, X = mid) => g.arrow(X, y1, X, y2, { color: C.ink2, head: 8 });
      // the bypass, straight up on the left
      g.path(`M${mid} 510V500H${m}V72H${mid}`, { color: C.teal, w: 6 });
      box(g, x, 10, b, 40, 'bets on the next word', { bold: true, r: 20, color: C.ink, w: 2 });
      g.path(`M${mid} 72V60`, { color: C.teal, w: 6 }); g.path(`M${mid - 10} 64L${mid} 51L${mid + 10} 64Z`, { fill: C.teal });
      const loop = (y0, y1) => { g.arrow(m + 3, y0, x - 1, y0, { color: C.ink2, head: 8 }); g.arrow(x, y1, m + 13, y1, { color: C.ink2, head: 8 }); g.circle(m, y1, 11, { fill: C.card, color: C.teal, w: 2.5 }); g.path(`M${m - 5} ${y1}h10M${m} ${y1 - 5}v10`, { w: 2 }); };
      part('mlp', x, 96, b, 62, [{ t: 'MLP: think alone', bold: true }, { t: 'and the bypass on the left', size: 12.5, color: C.ink2 }]);
      const f = g.group(), on = sel === 'heads';
      [10, 5].forEach((o) => f.rect(x + o, 186 - o, b, 270, { fill: C.card, color: C.faint, w: 1.2, r: 10 }));
      f.rect(x, 186, b, 270, { fill: on ? soft : '#fafafa', color: on ? C.teal : C.faint, w: on ? 4 : 1.5, r: 10 });
      f.text(mid, 211, S ? 'attention, many heads' : 'attention, many heads: talk', { at: 'middle', bold: true, size: S ? 13 : 14 });
      tap(f, 'heads', () => ((sel = 'heads'), draw()));
      loop(146, 108); loop(434, 200);
      const X = x + 12, W = b - 24;
      part('share', X, 224, W, 42, 'share and mix'); up(284, 269);
      part('mask', X, 284, W, 42, '', { more: (q) => { q.text(mid + 14, 310, 'mask', { at: 'middle', size: 14 }); range(4).forEach((i) => range(4).forEach((j) => q.rect(mid - 48 + j * 7, 291 + i * 7, 6, 6, { fill: j > i ? '#e4e4e7' : C.teal, r: 1 }))); } }); up(344, 329);
      part('match', X, 344, W, 42, '', { more: (q) => q.text(mid, 370, 'match, ÷ √d', { at: 'middle', size: 14 }).append(Object.assign(node('tspan', { dy: 4, 'font-size': 10 }), { textContent: 'k' })) }); up(402, 389);
      part('qkv', X, 402, W, 44, '', { more: (q) => ['Q', 'K', 'V'].forEach((t, i) => { const cw = Math.min(52, W / 3 - 12), cx = mid + (i - 1) * (cw + 8) - cw / 2; q.rect(cx, 410, cw, 28, { fill: [C.teal, C.blue, C.amber][i], r: 5 }); q.text(cx + cw / 2, 430, t, { at: 'middle', bold: true, color: '#fff', size: 15 }); }) });
      g.path(`M${x + b + 2} 424H${c - 8}`, { color: C.blue, w: 2.5, dash: '5 5' });
      part('cache', c, 384, cb, 76, [{ t: S ? 'the cache' : 'the cache: kept', bold: true, color: C.blue }, { t: 'old K and V', size: 13 }], { color: C.blue, fill: '#eef3fe' });
      g.text(c + cb / 2, 481, 'or', { at: 'middle', size: 13, color: C.ink2 });
      part('note', c, 490, cb, 44, [{ t: 'one short note', size: 13, bold: true, color: C.blue }], { color: C.blue, fill: '#eef3fe' });
      const br = x + b + 18;
      g.path(`M${br} 92h8V460h-8`, { color: C.faint, w: 2 });
      (S ? ['all of this', 'again on', 'every floor'] : ['all of this again', 'on every floor']).forEach((t, i) => g.text(br + 16, 232 + i * 19, t, { size: 14, bold: true }));
      part('place', x + (S ? 0 : 30), 514, b - (S ? 0 : 60), 38, '+ the place');
      up(570, 555);
      part('cards', x + (S ? 0 : 30), 572, b - (S ? 0 : 60), 38, 'a card for each word');
      g.text(mid, 632, 'the duck was …', { at: 'middle', size: 14, color: C.ink2 });
      const i = INFO[sel];
      say(`<b>${i[0]}.</b> ${i[1]}<br>${go(i[2], `Read: ${i[3]}`)}`);
    };
    draw();
  },
};
