// The pictures of chapter 9. The dots walk with the true arrows of a small set of points (mind9.js: home), nothing is acted.
// The photos are the film's own animal faces, 128 by 128, made smaller here.
import { axes, button, C, dice, note, node, pick, play, row, shade, slider, small, svg } from '../kit.js';
import { home, loadAlbum, makeCloud, nearest, painter, PARTS, SPIRAL, young } from '../../mind9.js';

// ---------------------------------------------------------------- shared helpers
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), sum = (a) => a.reduce((p, q) => p + q, 0), avg = (a) => sum(a) / a.length;
const range = (n, f = (i) => i) => Array.from({ length: n }, (_, i) => f(i));
const spread = (a) => { const m = avg(a); return Math.sqrt(avg(a.map((v) => (v - m) ** 2))); };
const bell = (x, s) => Math.exp((-x * x) / (2 * s * s)) / (s * Math.sqrt(2 * Math.PI));
const num = (v, d = 2) => { const t = v.toFixed(d); return (/^-0\.?0*$/.test(t) ? t.slice(1) : t).replace('-', '−'); };
const comma = (n) => Math.round(n).toLocaleString('en-US');
// Brightness of a dot: −1 is black, 1 is white. And the colour a word needs on top of it.
const grey = (v) => { const k = Math.round(127.5 * (1 + clamp(v, -1, 1))); return `rgb(${k},${k},${k})`; };
const on = (v) => (v > 0 ? C.ink : '#ffffff');
const mix = (a, b, t) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * clamp(t, 0, 1))).join(',')})`; };
const CURL = SPIRAL.map(([x, y]) => [x, y]), MIDDLE = [avg(CURL.map((p) => p[0])), avg(CURL.map((p) => p[1]))];
const FOX = 9;
// The album's face k as n x n dots.
const face = (album, k, n) => {
  const q = 128 / n, out = new Float32Array(n * n);
  for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) out[((y / q) | 0) * n + ((x / q) | 0)] += album[k][y * 128 + x] / (q * q);
  return out;
};
const roll = (n, seed) => { const R = dice(seed); return Float32Array.from({ length: n }, () => R.normal()); };
// A square of dots inside a drawing. Returns a function that paints numbers into it.
function tile(g, x, y, s, o = {}) {
  const im = g.add('image', { x, y, width: s, height: s, preserveAspectRatio: 'none', style: o.smooth ? '' : 'image-rendering:pixelated' });
  if (o.frame !== false) g.add('rect', { x, y, width: s, height: s, fill: 'none', stroke: o.color || C.faint, 'stroke-width': o.w || 1 });
  const c = document.createElement('canvas'), k = c.getContext('2d');
  return (px, n, col = (v) => { const q = 127.5 * (1 + clamp(v, -1, 1)); return [q, q, q]; }) => {
    c.width = n; c.height = px.length / n;
    const d = k.createImageData(n, c.height);
    for (let i = 0; i < px.length; i++) { const [r, G, b] = col(px[i], i); d.data[4 * i] = r; d.data[4 * i + 1] = G; d.data[4 * i + 2] = b; d.data[4 * i + 3] = 255; }
    k.putImageData(d, 0, 0);
    im.setAttribute('href', c.toDataURL());
  };
}
// Take hold of something in the drawing. near(x, y) says what is under the finger, move(what, x, y) moves it.
function grab(g, near, move) {
  const s = g.el;
  let held = null;
  s.style.userSelect = s.style.webkitUserSelect = 'none';
  const at = (e) => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(s.getScreenCTM().inverse()); return [p.x, p.y]; };
  s.addEventListener('pointerdown', (e) => { held = near(...at(e)) ?? null; if (held !== null) s.setPointerCapture(e.pointerId), move(held, ...at(e)); });
  s.addEventListener('pointermove', (e) => { if (held !== null) move(held, ...at(e)); else s.style.cursor = near(...at(e)) != null ? 'grab' : ''; });
  for (const t of ['pointerup', 'pointercancel']) s.addEventListener(t, () => (held = null));
  s.addEventListener('touchmove', (e) => held !== null && e.preventDefault(), { passive: false }); // or the page would scroll away
}
// A square map of two-dot pictures, from -r to r.
function map(g, x, y, s, r, o = {}) {
  const X = (v) => x + ((v + r) / (2 * r)) * s, Y = (v) => y + ((r - v) / (2 * r)) * s;
  g.rect(x, y, s, s, { fill: '#fbfbfc', r: 8, color: C.line, w: 1 });
  if (o.curl !== false) for (const [a, b] of CURL) g.circle(X(a), Y(b), o.dot || 2.2, { fill: o.color || C.faint });
  return { X, Y, back: (px, py) => [((px - x) / s) * 2 * r - r, r - ((py - y) / s) * 2 * r], k: s / (2 * r) };
}
// Words with a soft white edge, for places where they lie on top of dots.
const over = (n) => (n.setAttribute('style', 'paint-order:stroke;stroke:#fff;stroke-width:4px;stroke-linejoin:round'), n);
const legend = (g, x, y, items, dy = 24) => items.forEach(([color, t, kind], i) => {
  const v = y + i * dy;
  if (kind === 'line') g.line(x, v - 4, x + 20, v - 4, { color, w: 3 });
  else if (kind === 'dash') g.line(x, v - 4, x + 20, v - 4, { color, w: 3, dash: '5 5' });
  else g.circle(x + 10, v - 4, 6, { fill: color });
  g.text(x + 30, v, t, { size: 13, color: C.ink2 });
});
const later = (f) => { let alive = true; loadAlbum().then((a) => alive && f(a)); return () => (alive = false); };
// A cat's head, in any shade.
function cat(g, x, y, r, v, o = {}) {
  const e = v > 0.1 ? C.ink : '#ffffff', c = g.group();
  c.path(`M${x - r} ${y - r * 0.1}L${x - r * 0.95} ${y - r * 1.25}L${x - r * 0.35} ${y - r * 0.85}Q${x} ${y - r} ${x + r * 0.35} ${y - r * 0.85}L${x + r * 0.95} ${y - r * 1.25}L${x + r} ${y - r * 0.1}Q${x + r} ${y + r * 0.9} ${x} ${y + r * 0.9}Q${x - r} ${y + r * 0.9} ${x - r} ${y - r * 0.1}Z`, { fill: grey(v), color: o.color || C.ink, w: o.w || 1.8 });
  for (const s of [-1, 1]) c.circle(x + s * r * 0.4, y - r * 0.05, r * 0.13, { fill: e });
  c.path(`M${x - r * 0.12} ${y + r * 0.28}H${x + r * 0.12}L${x} ${y + r * 0.42}Z`, { fill: e });
}

// The straight-line schedule of the 2020 paper: alpha-bar after t steps.
const BAR = [1];
for (let t = 1; t <= 1000; t++) BAR.push(BAR[t - 1] * (1 - (0.0001 + (0.0199 * (t - 1)) / 999)));

export default {
  // ---------------------------------------------------------------- dice
  'static-shuffle': (el) => {
    const S = small(el), g = svg(el, S ? 360 : 680, S ? 560 : 326, 'A square of random grey dots, and a count of how often each shade came up. The count has the shape of a bell.');
    const N = 48, sq = S ? [40, 6, 290] : [6, 8, 300], paint = tile(g, ...sq), h = g.group(), under = row(el), say = note(el);
    let n = 0;
    const again = () => {
      n++;
      const v = roll(N * N, 100 + n), bins = range(32, () => 0);
      v.forEach((q) => { const b = Math.floor((q + 4) * 4); if (b >= 0 && b < 32) bins[b]++; });
      paint(v.map((q) => q / 2), N);
      h.clear();
      const a = axes(h, { x: S ? 44 : 382, y: S ? 340 : 44, w: S ? 300 : 286, h: S ? 160 : 220, xs: [-4, 4], ys: [0, 280], xt: [-4, -2, 0, 2, 4], yt: [0, 100, 200], fmt: (q) => num(q, 0), xl: 'value of the dot', yl: 'how many dots' });
      bins.forEach((k, i) => { const x = a.X(-4 + i / 4); h.rect(x + 0.5, a.Y(k), a.X(0.25) - a.X(0) - 1, a.Y(0) - a.Y(k), { fill: grey((-3.875 + i / 4) / 2), color: C.teal, w: 1.2, r: 0 }); });
      a.curve((x) => N * N * 0.25 * bell(x, 1), { color: C.ink, w: 1.8 });
      say(`You rolled ${n === 1 ? 'once' : n === 2 ? 'twice' : `${n} times`}. Faces seen: <b>0</b>.`);
    };
    button(under, 'Roll again', again);
    again();
  },

  // ---------------------------------------------------------------- the average
  'ghost-guess': (el) => {
    const S = small(el), W = S ? 360 : 680, g = svg(el, W, 432, 'Three cats, two white and one black. A guess of one shade for all of them, and a bowl that shows the average squared miss.');
    const under = row(el), say = note(el), x0 = S ? 30 : 40, w = S ? 232 : 500, X = (v) => x0 + ((v + 1) / 2) * w;
    const cats = [[0.9, 'white cat'], [0.8, 'white cat'], [-0.8, 'black cat']], miss = (q) => avg(cats.map(([v]) => (q - v) ** 2));
    const draw = (q) => {
      g.clear();
      const gx = X(q), a = axes(g, { x: x0, y: 226, w, h: 160, xs: [-1, 1], ys: [0, 2.4], xt: [-1, 0, 1], yt: [0, 1, 2], fmt: (v) => num(v, 0) });
      g.text(x0 + w + 12, 226 + 18, 'average', { size: 13, color: C.ink2 });
      g.text(x0 + w + 12, 226 + 34, 'squared miss', { size: 13, color: C.ink2 });
      g.line(X(0.3), 226, X(0.3), 386, { color: C.muted, dash: '4 5', w: 1.5 });
      g.text(X(0.3) - 8, 240, 'the average', { size: 13, color: C.ink2, at: 'end' });
      a.curve(miss, { w: 3 });
      g.line(gx, 26, gx, a.Y(miss(q)), { color: C.teal, w: 2.5 });
      cats.forEach(([v, name], i) => {
        const y = 48 + i * 46, cx = X(v), far = Math.abs(gx - cx);
        g.line(gx, y, cx, y, { color: C.red, w: 4 });
        if (far > 74) g.text((gx + cx) / 2, y - 8, `miss ${num(Math.abs(q - v))}`, { size: 13, color: C.red, at: 'middle' });
        cat(g, cx, y, 15, v);
        g.text(x0 + w + 24, y + 5, S ? `${name.split(' ')[0]}, ${num(v, 1)}` : `${name}, ${num(v, 1)}`, { size: 13, color: C.ink2 });
      });
      range(50, (i) => g.rect(X(-1 + i / 25), 170, w / 50 + 0.6, 14, { fill: grey(-1 + (i + 0.5) / 25), r: 0 }));
      g.rect(x0, 170, w, 14, { fill: 'none', color: C.faint, w: 1, r: 0 });
      cat(g, gx, 178, 19, q, { color: C.teal, w: 3.5 });
      g.text(clamp(gx, 60, W - 70), 16, 'the machine’s cat', { color: C.teal, bold: true, at: 'middle' });
      g.circle(gx, a.Y(miss(q)), 7, { fill: C.teal });
      say(`Guess ${num(q)}. Average squared miss: <b>${num(miss(q), 3)}</b>. ${Math.abs(q - 0.3) < 0.005 ? 'This is the lowest it can go. A grey cat that nobody ever saw.' : ''}`);
    };
    slider(under, { label: 'Your guess', min: -1, max: 1, step: 0.01, value: 0.8, fmt: (v) => num(v) }, draw);
    draw(0.8);
  },

  // ---------------------------------------------------------------- ruining
  'pour-step': (el) => {
    const S = small(el), W = S ? 360 : 680, g = svg(el, W, S ? 480 : 296, 'A photo of a fox that gets noisier with each press. A bar shows how much of it is photo and how much is noise.');
    const s = S ? 216 : 250, paint = tile(g, 6, 26, s), top = g.group(), under = row(el), say = note(el), n = 64, B = 0.36;
    let clean, x, loose, k, seen, R;
    const draw = () => {
      paint(x.map((v) => v / 2.1), n);
      top.clear();
      const keep = (1 - B) ** k, bx = s + 28, bw = S ? 34 : 46, cut = 26 + s * (1 - keep);
      top.text(6, 16, k ? `after ${k} step${k > 1 ? 's' : ''}` : 'the clean photo', { bold: true });
      top.rect(bx, 26, bw, s, { fill: C.teal, r: 4 });
      top.rect(bx, cut, bw, 26 + s - cut, { fill: '#52525b', r: keep > 0.98 ? 4 : 0 });
      if (k) top.text(bx + bw + 9, clamp(26 + (cut - 26) / 2, 40, 300) + 0, 'noise', { size: 13, color: C.teal }), top.text(bx + bw + 9, clamp(26 + (cut - 26) / 2, 40, 300) + 17, `${Math.round((1 - keep) * 100)}%`, { bold: true, color: C.teal });
      if (keep > 0.1) top.text(bx + bw + 9, (cut + 26 + s) / 2 - 2, 'photo', { size: 13, color: C.ink2 }), top.text(bx + bw + 9, (cut + 26 + s) / 2 + 15, `${Math.round(keep * 100)}%`, { bold: true });
      const m = 20, a = axes(top, { x: S ? 40 : 448, y: S ? 292 : 40, w: S ? 300 : 216, h: S ? 132 : 200, xs: [0, m], ys: [0, 3.2], xt: [0, 5, 10, 15, 20], yt: [0, 1, 2, 3], xl: 'steps', yl: 'spread of the dots' });
      a.curve(() => 1, { color: C.faint, w: 1.5, dash: '3 5' });
      a.curve((t) => Math.sqrt(1 + B * t), { color: C.redSoft, w: 1.5, dash: '3 5' });
      const path = (j) => seen.map((p, i) => `${i ? 'L' : 'M'}${a.X(i)} ${a.Y(p[j])}`).join('');
      top.path(path(1), { color: C.red, dash: '7 5' }), top.path(path(0));
      top.circle(a.X(k), a.Y(seen[k][1]), 4.5, { fill: C.red }), top.circle(a.X(k), a.Y(seen[k][0]), 5.5);
      top.text(a.X(4), a.Y(2.5), 'only adding noise', { size: 13, color: C.red });
      top.text(a.X(20), a.Y(0.6), 'making room first', { size: 13, at: 'end' });
      say(k ? `Step ${k}: ${Math.round((1 - keep) * 100)}% noise, ${Math.round(keep * 100)}% photo. The bar is full, as before. Spread of the dots: <b>${num(seen[k][0])}</b>.` : 'Nothing has happened yet. All of the variance is photo.');
    };
    const start = () => { R = dice(7); k = 0; x = clean.slice(); loose = clean.slice(); seen = [[1, 1]]; draw(); };
    const step = () => {
      if (k >= 20) return;
      for (let i = 0; i < x.length; i++) { const e = R.normal(); x[i] = Math.sqrt(1 - B) * x[i] + Math.sqrt(B) * e; loose[i] += Math.sqrt(B) * e; }
      k++; seen.push([spread([...x]), spread([...loose])]); draw();
    };
    button(under, 'One step', () => clean && step());
    button(under, 'Start again', () => clean && start());
    return later((al) => { const f = face(al, FOX, n), m = avg([...f]), d = spread([...f]); clean = f.map((v) => (v - m) / d); start(); step(); });
  },

  'jump-mix': (el) => {
    const S = small(el), W = S ? 360 : 680, g = svg(el, W, S ? 420 : 420, 'A photo times one number, plus noise times another number, gives the ruined photo at the chosen step.');
    const s = S ? 92 : 136, big = S ? 116 : 186, y = S ? 48 : 40, xs = S ? [6, 122, 240] : [6, 226, 474], n = 64;
    const A = tile(g, xs[0], y, s), B = tile(g, xs[1], y, s), M = tile(g, xs[2], S ? y - 12 : y - 24, big, { color: C.teal, w: 3 }), top = g.group(), under = row(el), say = note(el), e = roll(n * n, 5);
    let fox, t = 250;
    const draw = () => {
      const p = Math.sqrt(BAR[t]), q = Math.sqrt(1 - BAR[t]);
      if (fox) M(fox.map((v, i) => (p * v + q * e[i]) / 1.35), n);
      top.clear();
      const my = y + s / 2 + 6, by = y + s + 12;
      top.text(xs[0], y - 9, S ? 'photo' : 'the photo', { size: 13, color: C.ink2 });
      top.text(xs[1], y - 9, S ? 'noise' : 'one roll of noise', { size: 13, color: C.ink2 });
      top.text(xs[0] + s + (S ? 12 : 42), my, '+', { size: 22, at: 'middle' });
      top.text((xs[1] + s + xs[2]) / 2, my, '=', { size: 22, at: 'middle' });
      for (const [x, v, c] of [[xs[0], p, C.ink], [xs[1], q, C.teal]]) {
        top.rect(x, by, s, 13, { fill: C.wash, r: 3 });
        top.rect(x, by, s * v, 13, { fill: c, r: 3 });
        top.text(x, by + 33, `× ${num(v)}`, { bold: true, size: 16, color: c });
      }
      if (!S) top.text(xs[2], y + big - 6, 'what the machine sees', { size: 13, color: C.teal });
      else top.text(xs[2], y + big + 6, 'the mix', { size: 13, color: C.teal, bold: true });
      const a = axes(top, { x: S ? 34 : 40, y: S ? 232 : 262, w: S ? 306 : 560, h: S ? 130 : 108, xs: [0, 1000], ys: [0, 1], xt: S ? [0, 250, 500, 750, 1000] : [0, 250, 500, 750, 1000], yt: [0, 0.5, 1], xl: 'step t' });
      const f = (k) => Math.sqrt(BAR[Math.round(k)]), h = (k) => Math.sqrt(1 - BAR[Math.round(k)]);
      a.curve(f, { w: 3 }), a.curve(h, { color: C.teal, w: 3 });
      top.line(a.X(t), a.Y(1) - 4, a.X(t), a.Y(0), { color: C.muted, dash: '4 4', w: 1.5 });
      top.circle(a.X(t), a.Y(p), 6), top.circle(a.X(t), a.Y(q), 6, { fill: C.teal });
      top.text(a.X(940), a.Y(0.12), 'photo', { size: 13, at: 'end', bold: true });
      top.text(a.X(940), a.Y(0.85) + 4, 'noise', { size: 13, at: 'end', bold: true, color: C.teal });
      say(`Step ${t}: alpha-bar is ${num(BAR[t], BAR[t] < 0.01 ? 5 : 3)}. Its root is ${num(p)}, that much photo. And ${num(q)} noise.`);
    };
    slider(under, { label: 'Step', min: 0, max: 1000, step: 10, value: 250 }, (v) => ((t = v), draw()));
    B(e.map((v) => v / 2), n);
    draw();
    return later((al) => { fox = face(al, FOX, n); A(fox, n); draw(); });
  },

  // ---------------------------------------------------------------- the exercise
  'homework-row': (el) => {
    const S = small(el), W = S ? 360 : 680, g = svg(el, W, S ? 494 : 236, 'A photo of two dots, the noise, their mix, the guess of the noise, and the photo that follows from the guess.');
    const under = row(el), say = note(el), photo = [0.6, -0.8], eps = [1, -0.5], seen = [1.08, -0.94], guess = [0.8, -0.3], s = S ? 84 : 78;
    const col = (x, y, vals, words, o = {}) => {
      words.forEach((t, i) => g.text(x + s / 2, y - 26 + i * 17, t, { at: 'middle', size: 13, color: o.color || C.ink2, bold: !!o.color }));
      vals.forEach((v, i) => { g.rect(x, y + i * s, s, s, { fill: grey(v), r: 0, color: C.muted, w: 1 }); g.text(x + s / 2, y + (i + 0.5) * s + 6, num(v), { at: 'middle', size: 17, color: on(v), mono: true }); });
      if (o.color) g.rect(x - 3, y - 3, s + 6, 2 * s + 6, { fill: 'none', color: o.color, w: 3.5, r: 4 });
    };
    const draw = () => {
      g.clear();
      const back = seen.map((v, i) => (v - 0.6 * guess[i]) / 0.8), X = S ? [6, 132, 262] : [6, 158, 306, 456, 596], y = 46, op = (x, yy, t, c) => g.text(x, yy, t, { at: 'middle', size: 15, color: c || C.ink2 });
      col(X[0], y, photo, ['', 'photo']);
      col(X[1], y, eps, ['noise', 'we rolled']);
      col(X[2], y, seen, ['what the', 'machine sees']);
      op((X[0] + s + X[1]) / 2, y + s + 5, S ? '+' : '× 0.8  +'), op((X[1] + s + X[2]) / 2, y + s + 5, S ? '=' : '× 0.6  =');
      if (S) op(X[0] + s / 2, y + 2 * s + 20, '× 0.8'), op(X[1] + s / 2, y + 2 * s + 20, '× 0.6');
      const y2 = S ? 312 : y, gx = S ? 68 : X[3], bx = S ? 226 : X[4];
      if (S) g.path(`M304 ${y + 2 * s + 6}V${y2 - 66}H${gx + s / 2}V${y2 - 50}`, { color: C.teal, w: 2.5 }), g.path(`M${gx + s / 2 - 6} ${y2 - 52}h12l-6 10Z`, { fill: C.teal });
      else g.arrow(X[2] + s + 12, y + s, gx - 14, y + s, { color: C.teal, w: 3 });
      col(gx, y2, guess, ['its guess', 'of the noise'], { color: C.teal });
      g.arrow(gx + s + 12, y2 + s, bx - (S ? 16 : 10), y2 + s, { color: C.teal, w: 3 });
      col(bx, y2, back, ['so the', 'photo was']);
      const d = guess.map((v, i) => eps[i] - v), loss = d[0] ** 2 + d[1] ** 2, off = back.map((v, i) => num(Math.abs(v - photo[i])));
      say(loss < 1e-9 ? 'Loss 0. <b>The photo is back, exactly.</b>' : `Loss <b>${num(loss, 3)}</b>. Photo off by ${off[0]} and ${off[1]}.`);
    };
    slider(under, { label: 'Guess, top dot', min: -1.5, max: 1.5, step: 0.05, value: 0.8, fmt: (v) => num(v) }, (v) => ((guess[0] = v), draw()));
    slider(under, { label: 'Guess, bottom dot', min: -1.5, max: 1.5, step: 0.05, value: -0.3, fmt: (v) => num(v) }, (v) => ((guess[1] = v), draw()));
    draw();
  },

  // ---------------------------------------------------------------- the map
  'pixel-place': (el) => {
    const S = small(el), W = S ? 360 : 680, g = svg(el, W, S ? 500 : 384, 'A map of all pictures with two dots. One place on the map is one picture.');
    const p = [-0.7, 0.7], s = S ? 320 : 340, x = 34, y = 8, r = 1.3, under = row(el), say = note(el);
    const m = map(g, x, y, s, r), top = g.group();
    range(40, (i) => { const v = -r + ((i + 0.5) / 40) * 2 * r; g.rect(m.X(v) - s / 80, y + s + 5, s / 40 + 0.5, 10, { fill: grey(v), r: 0 }), g.rect(x - 15, m.Y(v) - s / 80, 10, s / 40 + 0.5, { fill: grey(v), r: 0 }); });
    g.rect(x, y + s + 5, s, 10, { fill: 'none', color: C.faint, w: 1, r: 0 }), g.rect(x - 15, y, 10, s, { fill: 'none', color: C.faint, w: 1, r: 0 });
    g.text(x + s, y + s + 31, 'left dot: dark to bright →', { size: 13, color: C.ink2, at: 'end' });
    const t = g.text(0, 0, 'right dot →', { size: 13, color: C.ink2 });
    t.setAttribute('transform', `translate(${x - 20} ${y + s}) rotate(-90)`);
    const draw = () => {
      top.clear();
      const [j, d] = nearest(...p), h = CURL[j], X = m.X(p[0]), Y = m.Y(p[1]), real = d < 0.05;
      if (!real) top.line(X, Y, m.X(h[0]), m.Y(h[1]), { color: C.muted, dash: '4 5' });
      top.circle(m.X(h[0]), m.Y(h[1]), 5, { fill: C.ink });
      top.circle(X, Y, 20, { fill: C.teal, opacity: 0.16 }), top.circle(X, Y, 10, { fill: C.teal, color: '#fff', w: 2 });
      const q = S ? 62 : 120, bx = S ? 114 : 416, by = S ? 402 : 96;
      top.text(S ? bx - 12 : bx, S ? by + 26 : by - 14, S ? 'the picture' : 'the picture at this place', { bold: true, at: S ? 'end' : 'start', size: S ? 13 : 14 });
      p.forEach((v, i) => { top.rect(bx + i * q, by, q, q, { fill: grey(v), r: 0, color: C.muted, w: 1 }), top.text(bx + (i + 0.5) * q, by + q / 2 + 6, num(v), { at: 'middle', mono: true, size: S ? 15 : 18, color: on(v) }), top.text(bx + (i + 0.5) * q, by + q + 18, i ? 'right' : 'left', { at: 'middle', size: 13, color: C.muted }); });
      say(real ? '<b>This one is a real photo</b> in our world.' : `This picture is <b>${num(d)}</b> away from the nearest real one.`);
    };
    const a = slider(under, { label: 'Left dot', min: -1, max: 1, step: 0.01, value: p[0], fmt: (v) => num(v) }, (v) => ((p[0] = v), draw()));
    const b = slider(under, { label: 'Right dot', min: -1, max: 1, step: 0.01, value: p[1], fmt: (v) => num(v) }, (v) => ((p[1] = v), draw()));
    grab(g, (px, py) => (px > x && px < x + s && py > y && py < y + s && Math.hypot(px - m.X(p[0]), py - m.Y(p[1])) < 34 ? 0 : null), (_, px, py) => { const [u, v] = m.back(px, py); a.set(clamp(u, -1, 1)); b.set(clamp(v, -1, 1)); });
    draw();
  },

  'lamp-post': (el) => {
    const S = small(el), W = S ? 360 : 680, g = svg(el, W, S ? 640 : 392, 'A map with the curl and a lamp. Walkers who stop at the lamp are kept, and their steps are averaged.');
    const s = S ? 344 : 384, mx = S ? 8 : 4, m = map(g, mx, 4, s, 2.7, { dot: 1.8 }), top = g.group(), under = row(el), say = note(el), n = 10, size = 0.4, rad = 0.35;
    const lamp = [1.7, 1.3];
    let kept = [], sent = 0, R = dice(3);
    const send = (k) => {
      for (sent += k; k--; ) {
        const h = CURL[(R() * 120) | 0], P = [[h[0], h[1]]];
        for (let i = 0; i < n; i++) P.push([P[i][0] + size * R.normal(), P[i][1] + size * R.normal()]);
        if (Math.hypot(P[n][0] - lamp[0], P[n][1] - lamp[1]) < rad) kept.push(P);
      }
      draw();
    };
    const draw = () => {
      top.clear();
      const L = [m.X(lamp[0]), m.Y(lamp[1])], K = kept.length, mean = (f) => [0, 1].map((i) => avg(kept.map((P) => f(P)[i])));
      top.circle(...L, 46, { fill: C.amberSoft, opacity: 0.35 });
      top.circle(...L, rad * m.k, { fill: C.amberSoft, color: C.amber, w: 2 });
      over(top.text(L[0], L[1] - 30, 'the lamp', { at: 'middle', size: 13, color: '#92580a' }));
      if (K) {
        top.path(kept[K - 1].map((q, i) => `${i ? 'L' : 'M'}${m.X(q[0])} ${m.Y(q[1])}`).join(''), { color: C.muted, w: 1.4 });
        const h = kept[K - 1][0];
        top.circle(m.X(h[0]), m.Y(h[1]), 4.5, { fill: C.ink });
      }
      const step = K ? mean((P) => [P[n - 1][0] - P[n][0], P[n - 1][1] - P[n][1]]) : [0, 0], walk = K ? mean((P) => [P[0][0] - P[n][0], P[0][1] - P[n][1]]) : [0, 0];
      const go = (g2, x, y, v, k, o) => Math.hypot(...v) * k > 3 && g2.arrow(x, y, x + v[0] * k, y - v[1] * k, o);
      // The dashed arrow can be wild while there are few walkers. It is cut off at the edge of the map.
      const win = top.add('svg', { x: mx, y: 4, width: s, height: s, viewBox: `${mx} 4 ${s} ${s}` }), cut = top.group();
      win.append(cut.el);
      go(cut, ...L, step.map((v) => v * n), m.k, { color: C.blue, w: 3, dash: '7 5', head: 11 });
      go(top, ...L, walk, m.k, { color: C.teal, w: 5, head: 15 });
      // The same steps, all drawn from one point.
      const cx = S ? 92 : 530, cy = S ? 470 : 116, r = S ? 82 : 100;
      top.circle(cx, cy, r, { fill: '#fffaf0', color: C.amber, w: 1.5 });
      for (const P of kept.slice(-50)) { const v = [P[n - 1][0] - P[n][0], P[n - 1][1] - P[n][1]], l = Math.hypot(...v), q = Math.min(1, (r - 4) / (l * (S ? 70 : 84))); go(top, cx, cy, v.map((a) => a * q), S ? 70 : 84, { color: C.red, w: 1.3, head: 6, opacity: 0.6 }); }
      const tx = S ? 190 : 420, ty = S ? 410 : 246;
      top.text(tx, ty, S ? 'Up close: the last' : 'Up close: the last step of each, undone.', { size: 13, color: C.ink2 });
      if (S) top.text(tx, ty + 17, 'step of each, undone.', { size: 13, color: C.ink2 });
      top.text(tx, ty + (S ? 34 : 18), 'Pure muddle.', { size: 13, color: C.red, bold: true });
      const ly = S ? 582 : 306, lx = S ? 12 : 420;
      legend(top, lx, ly, [[C.teal, `average way home: (${num(walk[0], 1)}, ${num(walk[1], 1)})`, 'line'], [C.blue, `average last step, × ${n}: (${num(step[0] * n, 1)}, ${num(step[1] * n, 1)})`, 'dash'], [C.ink, 'one walker, and the picture he left']], 26);
      say(`${comma(sent)} walkers sent, <b>${K}</b> stopped at the lamp. ${K < 100 ? 'That’s few. Press it again and again: the dashed arrow jumps about, the teal one hardly moves.' : 'Dashed and teal point nearly the same way. The more you send, the closer they get.'}`);
    };
    button(under, 'Send 40,000 more', () => send(40000));
    button(under, 'Only 2,000', () => ((kept = []), (sent = 0), send(2000)));
    grab(g, (x, y) => (Math.hypot(x - m.X(lamp[0]), y - m.Y(lamp[1])) < 30 ? 0 : null), (_, x, y) => { const p = m.back(x, y).map((v) => clamp(v, -2, 2)); if (Math.hypot(p[0] - lamp[0], p[1] - lamp[1]) < 0.02) return; [lamp[0], lamp[1]] = p; kept = []; sent = 0; send(20000); });
    send(40000);
  },

  // ---------------------------------------------------------------- the score
  'sand-score': (el) => {
    const S = small(el), W = S ? 360 : 680, g = svg(el, W, 372, 'Hills of sand over three photos. Under them arrows that point uphill.'), under = row(el), more = row(el), say = note(el), H = [-2, 0.5, 1.5];
    let s = 0.35, x = 2.5, log = 0;
    const parts = (q) => { const e = H.map((h) => -((q - h) ** 2) / (2 * s * s)), m = Math.max(...e), w = e.map((v) => Math.exp(v - m)), t = sum(w); return { log: m + Math.log(t / 3), home: sum(w.map((v, i) => (v / t) * H[i])) }; };
    const draw = () => {
      g.clear();
      const x0 = S ? 14 : 24, w = W - 2 * x0, X = (v) => x0 + ((v + 4) / 8) * w, base = 226, h = 180, vals = range(201, (i) => parts(-4 + i / 25).log), top = Math.max(...vals), Y = (l) => (log ? base - h * clamp(1 + (l - top) / 14, 0, 1) : base - h * Math.exp(l - top));
      const line = vals.map((l, i) => `${i ? 'L' : 'M'}${X(-4 + i / 25).toFixed(1)} ${Y(l).toFixed(1)}`).join('');
      g.path(`${line}L${X(4)} ${base}L${X(-4)} ${base}Z`, { fill: '#d9efec' });
      g.path(line, { color: C.teal, w: 3 });
      g.text(x0, 20, log ? 'log p(x): the log of the sand' : 'p(x): how much sand lies here', { size: 14, bold: true });
      g.line(x0, base, X(4), base, { color: C.faint, w: 1.5 });
      H.forEach((p) => g.rect(X(p) - 5, base - 5, 10, 10, { fill: C.ink, r: 2 }));
      g.text(X(-2), base + 21, 'photo', { at: 'middle', size: 13 }), g.text(X(1), base + 21, 'two photos', { at: 'middle', size: 13 });
      const n = S ? 17 : 25;
      range(n, (i) => { const v = -4 + ((i + 0.5) * 8) / n, k = (parts(v).home - v) / (s * s), l = Math.tanh(k / 2) * (w / n) * 0.72; if (Math.abs(l) > 2) g.arrow(X(v) - l / 2, 266, X(v) + l / 2, 266, { color: C.teal, w: 2, head: 6 }); else g.circle(X(v), 266, 2, { fill: C.teal }); });
      
      const p = parts(x), yy = 324;
      g.line(X(x), Y(p.log), X(x), yy, { color: C.ink, w: 1.2, dash: '3 4' });
      g.circle(X(x), Y(p.log), 6);
      const far = Math.abs(X(p.home) - X(x));
      if (far > 12) g.arrow(X(x), yy, X(p.home) + Math.sign(x - p.home) * 7, yy, { color: C.ink, w: 3, head: 10 });
      g.circle(X(x), yy, 7), g.circle(X(p.home), yy, 6, { fill: '#fff', color: C.ink, w: 2.5 });
      const right = x >= p.home, ends = [[X(x), 'you', right], [X(p.home), 'average home', !right]];
      if (far > 90) for (const [q, t, r] of ends) g.text(clamp(q, 20, W - 20) + (r ? (q > W - 90 ? 8 : 0) : 0), yy + 26, t, { at: r ? (q > W - 60 ? 'end' : 'middle') : q < 60 ? 'start' : 'middle', size: 13, bold: t === 'you' });
      else g.text(clamp((X(x) + X(p.home)) / 2, 80, W - 80), yy + 26, right ? '○ average home   ● you' : '● you   ○ average home', { at: 'middle', size: 13 });
      const flat = !log && Math.exp(p.log - top) < 0.004;
      over(g.text(x0, 291, 'the score at each place', { size: 13, color: C.teal }));
      say(`At ${num(x)} with noise ${num(s)}: average home ${num(p.home)}, score <b>${num((p.home - x) / (s * s))}</b>.${flat ? ' The sand looks flat here. Its log is not: switch to log p.' : ''}`);
    };
    slider(under, { label: 'Noise', min: Math.log(0.15), max: Math.log(3), step: 0.01, value: Math.log(0.35), fmt: (v) => num(Math.exp(v)) }, (v) => ((s = Math.exp(v)), draw()));
    slider(under, { label: 'You stand at', min: -4, max: 4, step: 0.05, value: x, fmt: (v) => num(v) }, (v) => ((x = v), draw()));
    pick(more, ['p, the sand', 'log p'], (k) => ((log = k), draw()));
    draw();
  },

  // ---------------------------------------------------------------- the time
  'wind-clock': (el) => {
    const S = small(el), W = S ? 360 : 680, g = svg(el, W, S ? 440 : 412, 'A map full of arrows. With much noise they all point to the middle, with little noise to the nearest piece of the curl.');
    const s = S ? 344 : 404, R = 1.25, m = map(g, S ? 8 : 4, 4, s, R, { dot: 2.8 }), ring = g.add('svg', { x: S ? 8 : 4, y: 4, width: s, height: s, viewBox: `0 0 ${s} ${s}` }), noise = ring.appendChild(node('circle', { cx: s / 2, cy: s / 2, fill: C.ink, opacity: 0.07 })), top = g.group(), under = row(el), say = note(el), n = S ? 13 : 17;
    const draw = (u) => {
      const q = 3 * 0.01 ** u;
      top.clear();
      noise.setAttribute('r', q * m.k);
      let mid = 0;
      range(n, (i) => range(n, (j) => {
        const x = -R + (2 * R * (i + 0.5)) / n, y = -R + (2 * R * (j + 0.5)) / n, h = home(x, y, q), dx = h[0] - x, dy = h[1] - y, d = Math.hypot(dx, dy), toMid = Math.hypot(h[0] - MIDDLE[0], h[1] - MIDDLE[1]) < nearest(...h)[1];
        mid += toMid;
        const l = (s / n) * 0.4, X = m.X(x), Y = m.Y(y);
        if (d > 1e-6) top.arrow(X - (dx / d) * l, Y + (dy / d) * l, X + (dx / d) * l, Y - (dy / d) * l, { color: toMid ? C.amber : C.teal, w: 1.8, head: 6.5, opacity: clamp(d / 0.05, 0.15, 1) });
      }));
      top.circle(m.X(MIDDLE[0]), m.Y(MIDDLE[1]), 8, { fill: C.amber, color: '#fff', w: 2.5 });
      const pc = Math.round((mid / (n * n)) * 100), bx = S ? 8 : 436, by = S ? 372 : 60, bw = S ? 344 : 232;
      if (!S) {
        top.text(bx, 34, 'Where do the arrows point?', { bold: true });
        legend(top, bx, 168, [[C.amber, 'to the grey middle of all photos'], [C.teal, 'to a piece of the curl'], ['#dcdce0', 'how far the noise pushes']], 26);
      }
      top.rect(bx, by, bw, 26, { fill: C.teal, r: 5 }), top.rect(bx, by, (bw * pc) / 100, 26, { fill: C.amber, r: 5 });
      if (pc > 14) top.text(bx + 9, by + 18, `${pc}%`, { bold: true, color: C.ink });
      if (pc < 86) top.text(bx + bw - 9, by + 18, `${100 - pc}%`, { bold: true, color: '#fff', at: 'end' });
      top.text(bx, by + 46, 'to the middle', { size: 13, color: '#92580a' }), top.text(bx + bw, by + 46, 'to the curl', { size: 13, color: C.teal, at: 'end' });
      say(`Noise ${num(q)}: <b>${pc || !mid ? pc : 'under 1'}%</b> of the arrows point to the middle.`);
    };
    slider(under, { label: 'Noise, much to little', min: 0, max: 1, step: 0.005, value: 0.09, fmt: (u) => num(3 * 0.01 ** u) }, draw);
    draw(0.09);
  },

  // ---------------------------------------------------------------- the machine with drawers
  'two-schedules': (el) => {
    const S = small(el), W = S ? 360 : 680, g = svg(el, W, S ? 560 : 330, 'Two curves that show how much of the photo is left at each step, and the same fox ruined by each schedule.'), under = row(el), say = note(el), n = 64, e = roll(n * n, 4), ZERO = -0; // the zero of the steps, so that it gets no % sign
    const COS = (t) => Math.cos((t / 1000) * (Math.PI / 2)) ** 2, a = axes(g, { x: S ? 48 : 50, y: 34, w: S ? 296 : 290, h: S ? 200 : 236, xs: [0, 1000], ys: [0, 1], xt: [ZERO, 500, 1000], yt: [0, 0.5, 1], fmt: (v) => (v > 1 || Object.is(v, ZERO) ? v || 0 : `${v * 100}%`), xl: 'step', yl: 'how much is still photo' });
    a.curve((t) => BAR[Math.round(t)], { color: C.blue, w: 3, dash: '7 5' }), a.curve(COS, { color: C.teal, w: 3.5 });
    over(g.text(a.X(S ? 640 : 620), a.Y(0.6), '2021, cosine', { size: 13, bold: true, color: C.teal })), over(g.text(a.X(20), a.Y(0.17), '2020, straight', { size: 13, bold: true, color: C.blue })), over(g.text(a.X(20), a.Y(0.17) + 16, 'line of betas', { size: 13, bold: true, color: C.blue }));
    const top = g.group(), q = S ? 150 : 148, at = S ? [[18, 330], [192, 330]] : [[370, 60], [528, 60]], P = at.map(([x, y], i) => tile(g, x, y, q, { color: i ? C.teal : C.blue, w: 3 })), words = g.group();
    let al, t = 400;
    const draw = () => {
      const v = [BAR[t], COS(t)], f = al && face(al, FOX, n);
      top.clear(), words.clear();
      top.line(a.X(t), a.Y(0), a.X(t), a.Y(1), { color: C.muted, w: 1.5, dash: '4 4' });
      v.forEach((b, i) => {
        top.circle(a.X(t), a.Y(b), 7, { fill: i ? C.teal : C.blue, color: '#fff', w: 2 });
        if (f) P[i](f.map((p, j) => (Math.sqrt(b) * p + Math.sqrt(1 - b) * e[j]) / (1 + 1.1 * (1 - b))), n);
        const [x, y] = at[i];
        words.text(x, y - 12, i ? 'the curve of 2021' : 'the line of 2020', { size: 14, bold: true, color: i ? C.teal : C.blue });
        words.text(x, y + q + 24, `${b > 0 && b < 0.01 ? 'under 1' : Math.round(b * 100)}% photo`, { size: 15, bold: true });
      });
      say(`Step ${comma(t)}. Same fox, same noise, two schedules. ${t >= 650 && t < 930 ? 'On the left there is nothing left to learn from. On the right there still is.' : ''}`);
    };
    slider(under, { label: 'Step', min: 0, max: 1000, step: 10, value: t }, (v) => ((t = v), draw()));
    draw();
    return later((x) => { al = x; draw(); });
  },

  'drawer-machine': (el) => {
    const S = small(el), W = S ? 360 : 680, rh = S ? 17 : 19, top = 40, base = top + 14 * rh + 78, g = svg(el, W, base + 34, 'Fourteen rows of drawers, one row for each amount of noise. Dots of noise walk down through them and end in two piles.');
    const x0 = S ? 42 : 60, w = W - x0 - (S ? 6 : 14), far = 16, X = (v) => x0 + ((v + far) / (2 * far)) * w, L = range(14, (k) => 8 * 0.68 ** k), wide = (s) => Math.sqrt(s * s + 2) / 7;
    const cells = g.group(), walk = g.group(), pile = g.group(), under = row(el), say = note(el), box = (x, s) => clamp(Math.floor(20.5 + x / wide(s)), 0, 40);
    let R, total, count, lessons, stop = () => {};
    const empty = () => { R = dice(4); total = L.map(() => new Float64Array(41)); count = L.map(() => new Float64Array(41)); lessons = 0; };
    const train = (n) => {
      for (lessons += n; n--; ) {
        const k = (R() * 14) | 0, e = R.normal(), x = [-2, 1, 1][(R() * 3) | 0] + 0.1 * R.normal() + L[k] * e, b = box(x, L[k]);
        total[k][b] += e; count[k][b]++;
      }
      cells.clear();
      L.forEach((s, k) => range(41, (b) => {
        const a = Math.max(X(-far), X((b - 20.5) * wide(s))), z = Math.min(X(far), X((b - 19.5) * wide(s))), m = total[k][b] / (count[k][b] || 1);
        if (z > a) cells.rect(a, top + k * rh, z - a, rh - 2, { fill: count[k][b] ? mix('#ffffff', m > 0 ? C.teal : C.blue, 0.06 + Math.abs(m) / 1.9) : '#e9e9ec', color: '#d4d4d8', w: 0.5, r: 0 });
      }));
      L.forEach((s, k) => (S ? k % 3 === 0 : 1) && cells.text(x0 - 7, top + k * rh + rh - 6, num(s, s < 1 ? 2 : 1), { size: 12, at: 'end', color: C.muted, mono: true }));
      cells.text(4, 15, 'noise', { size: 13, color: C.ink2 });
      if (S) cells.text(x0 + 24, 15, 'blue: “go right”', { size: 13, color: C.blue, bold: true }), cells.text(W - 6, 15, 'teal: “go left”', { size: 13, color: C.teal, bold: true, at: 'end' });
      else cells.text(x0 + 40, 15, '→ blue drawers say “go right”', { size: 13, color: C.blue, bold: true }), cells.text(W - 14, 15, 'teal drawers say “go left” ←', { size: 13, color: C.teal, bold: true, at: 'end' });
    };
    const floor = (ends) => {
      pile.clear();
      const bins = {};
      ends.forEach((x) => { const b = Math.round(x * 4); bins[b] = (bins[b] || 0) + 1; });
      const m = Math.max(1, ...Object.values(bins));
      for (const [b, n] of Object.entries(bins)) if (Math.abs(b / 4) < far) pile.rect(X(b / 4 - 0.12), base - (n / m) * 56, X(0.24) - X(0), (n / m) * 56, { fill: C.ink, r: 0 });
      pile.line(x0, base, W - 6, base, { color: C.faint, w: 1.5 });
      for (const h of [-2, 1]) pile.text(X(h), base + 17, num(h, 0), { at: 'middle', size: 13, bold: true });
      pile.text(X(3), base + 17, S ? 'where photos are' : 'the two kinds of real photo', { size: 13, color: C.ink2 });
    };
    // Every dot follows the drawers only. The path is worked out first and shown afterwards.
    const draw = (quick) => {
      stop();
      const P = range(200, () => { let x = L[0] * R.normal(); const p = [x]; L.forEach((s, k) => { const b = box(x, s); x -= (s - (L[k + 1] || 0)) * (total[k][b] / (count[k][b] || 1)); p.push(x); }); return p; });
      walk.clear();
      floor([]);
      const paths = P.map(() => walk.path('M0 0', { w: 1, opacity: 0.15 })), dots = P.map(() => walk.circle(0, 0, 2.4)), yy = (k) => (k < 14 ? top + (k + 0.5) * rh : base - 4);
      const show = (u) => {
        const t = u * 14, k = Math.min(13, Math.floor(t)), f = t - k;
        P.forEach((p, i) => {
          const x = clamp(p[k] + (p[k + 1] - p[k]) * f, -far, far), y = yy(k) + (yy(k + 1) - yy(k)) * f;
          dots[i].setAttribute('cx', X(x)); dots[i].setAttribute('cy', y);
          paths[i].setAttribute('d', p.slice(0, k + 1).map((q, j) => `${j ? 'L' : 'M'}${X(clamp(q, -far, far)).toFixed(1)} ${yy(j).toFixed(1)}`).join('') + `L${X(x).toFixed(1)} ${y.toFixed(1)}`);
        });
      };
      const end = () => {
        const E = P.map((p) => p[14]), a = E.filter((x) => Math.abs(x + 2) < 0.5).length, b = E.filter((x) => Math.abs(x - 1) < 0.5).length;
        dots.forEach((d) => d.remove());
        paths.forEach((q, i) => q.setAttribute('d', P[i].slice(0, 14).map((x, j) => `${j ? 'L' : 'M'}${X(clamp(x, -far, far)).toFixed(1)} ${yy(j).toFixed(1)}`).join('')));
        floor(E);
        say(`Lessons: ${comma(lessons)}. Of 200 dots, <b>${a}</b> ended near −2, <b>${b}</b> near 1, ${200 - a - b} got lost.`);
      };
      if (quick) return show(1), end();
      say('Two hundred dots of pure noise. Each one only opens the drawer it stands on.');
      stop = play(2800, (_, k = 1) => show(k), end);
    };
    const reset = (t) => { stop(); walk.clear(); floor([]); say(t); };
    button(under, 'Draw 200', () => draw());
    button(under, 'Train 1,000 more', () => { train(1000); reset(`${comma(lessons)} lessons so far. The drawers only ever got notes about noise.`); });
    button(under, 'Empty the drawers', () => { empty(); train(0); reset('All drawers are empty. Train a little, draw, and see what the piles look like.'); });
    empty(); train(15000); draw(true);
    return () => stop();
  },

  // ---------------------------------------------------------------- line 4
  'line-four': (el) => {
    const S = small(el), W = S ? 360 : 680, g = svg(el, W, 356, 'One dot moves in three parts: some noise is taken away, the shrinking is undone, and a roll of the dice is added.'), under = row(el), more = row(el), say = note(el);
    const when = [['the example', 0.9, 0.5], ...[[900, 'much noise'], [500, 'middle'], [50, 'little noise']].map(([t, n]) => [n, BAR[t] / BAR[t - 1], BAR[t]])];
    let at = 0, e = 0.4, z = -0.5, shown = 3, R = dice(9);
    const x0 = 16, w = W - 32, X = (v) => x0 + ((v - 0.1) / 1.8) * w;
    const draw = () => {
      g.clear();
      const [, a, bar] = when[at], f = (1 - a) / Math.sqrt(1 - bar), p1 = 1 - f * e, p2 = p1 / Math.sqrt(a), p3 = p2 + Math.sqrt(1 - a) * z, d = a > 0.99 || 1 - a < 0.03 ? 3 : 2;
      const rows = [
        [1, p1, C.teal, '1  take away this step’s share of the noise', `1 − ${num(f, d + 1)} × ${e < 0 ? `(${num(e)})` : num(e)} = ${num(p1, 3)}`],
        [p1, p2, C.muted, '2  undo the shrinking', `${num(p1, 3)} ÷ ${num(Math.sqrt(a), 3)} = ${num(p2, 3)}`],
        [p2, p3, C.blue, '3  a roll of the dice', `${num(p2, 3)} ${z < 0 ? '−' : '+'} ${num(Math.sqrt(1 - a), 3)} × ${num(Math.abs(z))} = ${num(p3, 3)}`],
      ];
      g.text(S ? X(1) + 14 : X(1) + 16, 22, 'the dot now, 1.00', { bold: true });
      g.circle(X(1), 17, 8);
      let y = 17, x = X(1);
      rows.slice(0, shown).forEach(([p, q, c, t, sum], i) => {
        const yy = 92 + i * 80, l = X(q) - X(p);
        g.line(x, y + 9, x, yy, { color: C.faint, dash: '3 5', w: 1.5 });
        over(g.text(x0, yy - 38, t, { size: 14, bold: true, color: c }));
        over(g.text(S ? x0 : W - 16, S ? yy - 20 : yy - 38, sum, { size: 13, mono: true, color: C.ink2, at: S ? 'start' : 'end' }));
        g.line(x0, yy, W - 16, yy, { color: C.line, w: 1.5 });
        if (Math.abs(l) > 9) g.arrow(X(p), yy, X(q), yy, { color: c, w: 5, head: Math.min(14, Math.abs(l)) }); else g.line(X(p), yy, X(q), yy, { color: c, w: 5 });
        g.circle(X(p), yy, 3.5, { fill: '#fff', color: C.muted, w: 1.5 });
        x = X(q); y = yy - 8;
      });
      const now = [1, p1, p2, p3][shown], yb = 306;
      g.line(x, y + 9, x, yb, { color: C.faint, dash: '3 5', w: 1.5 });
      g.line(x0, yb, W - 16, yb, { color: C.faint, w: 1.5 });
      for (const t of [0.5, 1, 1.5]) g.line(X(t), yb - 4, X(t), yb + 4, { color: C.faint }), g.text(X(t), yb + 24, num(t, 1), { at: 'middle', size: 12, color: C.muted });
      g.line(X(1), yb, X(now), yb, { color: C.tealSoft, w: 6 });
      g.circle(X(1), yb, 5), g.circle(X(now), yb, 9, { fill: C.teal, color: '#fff', w: 2 });
      over(g.text(clamp(X(now), 60, W - 60), yb + 44, `the new dot, ${num(now, 3)}`, { at: 'middle', bold: true, color: C.teal }));
      say(shown < 3 ? `After part ${shown}: ${num(now, 3)}.` : `The dot moved from 1 to <b>${num(p3, 3)}</b>. ${Math.abs(p2 - 1) < 0.02 ? 'The guess hardly shows. It takes many such steps.' : `Without the dice it would be ${num(p2, 3)}.`}`);
    };
    button(under, 'Next part', () => ((shown = (shown % 3) + 1), draw()));
    button(under, 'Roll again', () => { do z = R.normal(); while (Math.abs(z) > 1.9); shown = 3; draw(); });
    slider(under, { label: 'Guess of the noise', min: -1.5, max: 1.5, step: 0.1, value: 0.4, fmt: (v) => num(v, 1) }, (v) => ((e = v), draw()));
    pick(more, when.map((q) => q[0]), (k) => ((at = k), draw()));
    draw();
  },

  // ---------------------------------------------------------------- the dice
  'curl-dice': (el) => {
    const S = small(el), W = S ? 360 : 680, g = svg(el, W, S ? 520 : 372, 'Three hundred dots end on the curl. With dice they cover all of it, without dice they share one small piece.');
    const s = S ? 344 : 364, m = map(g, S ? 8 : 4, 4, s, 1.15, { dot: 2.4 }), top = g.group(), under = row(el), say = note(el), N = 300, runs = [];
    const run = (k) => (runs[k] ||= makeCloud(painter(), { n: N, steps: 64, dice: !k }).run());
    const draw = (k) => {
      top.clear();
      const X = run(k).X, bins = range(20, () => 0);
      for (let i = 0; i < N; i++) { const x = X[2 * i], y = X[2 * i + 1]; bins[(nearest(x, y)[0] / 6) | 0]++; top.circle(m.X(x), m.Y(y), 4.2, { fill: C.teal, color: '#fff', w: 0.8, opacity: 0.85 }); }
      const full = bins.filter((b) => b > 0).length, bx = S ? 12 : 396, bw = S ? 336 : 272, by = S ? 476 : 250, u = Math.min(1, 150 / Math.max(...bins)) * (S ? 0.5 : 1);
      top.text(bx, S ? 376 : 60, 'The curl, pulled straight.', { bold: true }), top.text(bx, S ? 395 : 80, 'How many dots on each piece?', { size: 13, color: C.ink2 });
      bins.forEach((b, i) => top.rect(bx + (i * bw) / 20 + 1, by - b * u, bw / 20 - 2, b * u, { fill: C.teal, r: 1 }));
      top.line(bx, by, bx + bw, by, { color: C.faint, w: 1.5 });
      top.text(bx, by + 18, 'inner end', { size: 12, color: C.muted }), top.text(bx + bw, by + 18, 'outer end', { size: 12, color: C.muted, at: 'end' });
      if (!S) top.text(bx, by + 58, `${20 - full} of 20 pieces are empty`, { size: 16, bold: true, color: full < 20 ? C.red : C.teal });
      say(`${k ? 'Without' : 'With'} dice, the 300 pictures reach <b>${full} of 20</b> pieces of the curl.${k ? ' The same few pictures, again and again.' : ' All kinds of pictures come out.'}`);
    };
    pick(under, ['with dice', 'without dice'], draw);
    draw(0);
  },

  'cloud-pick': (el) => {
    const S = small(el), W = S ? 360 : 680, g = svg(el, W, 296, 'A bell over the places a dot may have come from in one step. Its middle is what the machine guesses.'), under = row(el), say = note(el), R = dice(5), bins = {};
    let picks = 0, last = null, z = 0;
    // The world of the text: the crowd's variance goes from 4 to 2, so a dot at 2 came from a bell around 1 with spread 1.
    const draw = () => {
      g.clear();
      const x0 = 14, w = W - 28, X = (v) => x0 + ((v + 2.4) / 6.8) * w, b = 236, h = 160, top = Math.max(1, ...Object.values(bins)), r = Math.min(S ? 5 : 7, h / (2 * top));
      const P = range(101, (i) => { const v = -2.4 + i * 0.068; return `${i ? 'L' : 'M'}${X(v).toFixed(1)} ${(b - h * Math.exp(-((v - 1) ** 2) / 2)).toFixed(1)}`; }).join('');
      g.path(`${P}L${X(4.4)} ${b}L${X(-2.4)} ${b}Z`, { fill: '#d9efec' }), g.path(P, { color: C.teal, w: 3 });
      g.line(X(1), 50, X(1), b, { color: C.teal, w: 2, dash: '5 5' });
      g.text(X(1), 36, 'the middle: the machine’s guess', { at: 'middle', size: 14, color: C.teal, bold: true });
      for (const [k, n] of Object.entries(bins)) range(n, (i) => g.circle(X(k / 5), b - r - i * 2 * r, r, { fill: +k === last && i === n - 1 ? C.ink : C.blue, color: '#fff', w: 0.6 }));
      g.line(x0, b, x0 + w, b, { color: C.faint, w: 1.5 });
      g.arrow(X(2), b + 26, X(2), b + 4, { color: C.ink, w: 2, head: 8 }), g.circle(X(2), b + 34, 7), g.text(X(2) + 14, b + 39, 'you are here now', { size: 14, bold: true });
      say(picks ? `${picks} picked. The last roll was z = ${num(z)}, so it went to 1 + ${num(z)} = <b>${num(1 + z)}</b>.`.replace('+ −', '− ') : 'Each place under the bell is somewhere your dot may have been one step before. High means often.');
    };
    const drop = (n) => { while (n--) { z = R.normal(); last = Math.round((1 + z) * 5); bins[last] = (bins[last] || 0) + 1; picks++; } draw(); };
    button(under, 'Pick one', () => drop(1)), button(under, 'Pick 20', () => drop(20));
    draw();
  },

  'books-balance': (el) => {
    const S = small(el), W = S ? 360 : 680, g = svg(el, W, 306, 'A crowd of dots as a hill of bars. The arrow makes it too narrow, the dice make it wide enough.'), under = row(el), say = note(el), N = 400, R = dice(8), far = 6.5;
    // The variances are made exactly right, so that the sums of the text can be read off.
    const fit = (a, v) => { const m = avg(a), k = Math.sqrt(v) / spread(a); return a.map((x) => (x - m) * k); };
    const now = fit(range(N, () => R.normal()), 4), half = now.map((x) => x / 2);
    let z = fit(range(N, () => R.normal()), 1), k = 0, stop = () => {};
    { const c = sum(z.map((v, i) => v * half[i])) / N; z = fit(z.map((v, i) => v - c * half[i]), 1); } // the dice know nothing about the place
    const done = half.map((x, i) => x + z[i]), WHAT = ['the crowd before the step', 'after the arrow', 'after the dice'];
    const draw = (a) => {
      g.clear();
      const x0 = 12, w = W - 24, X = (v) => x0 + ((v + far) / (2 * far)) * w, b = 226, bin = 0.5, n = 26, H = range(n, () => 0), y = (c) => c * 1.75, v = spread(a) ** 2;
      a.forEach((x) => { const i = Math.floor((x + far) / bin); if (i >= 0 && i < n) H[i]++; });
      const ok = Math.abs(v - 2) < 0.02;
      H.forEach((c, i) => g.rect(X(-far + i * bin) + 1, b - y(c), w / n - 2, y(c), { fill: k === 1 ? C.redSoft : C.tealSoft, r: 2 }));
      g.path(range(131, (i) => { const x = -far + i / 10; return `${i ? 'L' : 'M'}${X(x).toFixed(1)} ${(b - y(N * bin * bell(x, Math.SQRT2))).toFixed(1)}`; }).join(''), { color: C.ink, w: 2, dash: '6 5' });
      g.line(x0, b, x0 + w, b, { color: C.faint, w: 1.5 }), g.text(X(0), b + 18, '0', { at: 'middle', size: 13, color: C.muted });
      g.text(x0, 20, WHAT[k], { bold: true, size: 15 }), g.text(x0, 46, `variance ${num(v, 1)}`, { size: 20, bold: true, color: ok ? C.teal : C.red });
      g.text(W - x0, 20, S ? 'dashed: should be 2' : 'dashed: how wide it should be, variance 2', { at: 'end', size: 13, color: C.ink2 });
      [[Math.sqrt(v), 'width now', ok ? C.teal : C.red], [Math.SQRT2, 'should be', C.ink]].forEach(([q, t, color], i) => { const yy = b + 38 + i * 24; g.line(X(-q), yy, X(q), yy, { color, w: 5 }), g.text(X(2) + 14, yy + 5, t, { size: 13, color }); });
    };
    const SAY = ['400 dots with variance 4. After this step it should be 2.', 'Everybody went halfway to the middle. Variance <b>1</b>: too narrow. A variance of 1 is missing.', 'Each dot rolled its dice, variance 1. And 1 + 1 = <b>2</b>. The books balance.'];
    const go = (to) => { stop(); const a = [now, half, done][k], b = [now, half, done][to]; k = to; stop = play(900, (q) => draw(a.map((x, i) => x + (b[i] - x) * q))); say(SAY[to]); };
    button(under, '1. Follow the arrow', () => { if (k === 0) go(1); else { k = 0; draw(now); go(1); } });
    button(under, '2. Roll the dice', () => { if (k === 1) go(2); else if (k === 0) say('First follow the arrow. Then roll.'); });
    button(under, 'Start again', () => { stop(); k = 0; draw(now); say(SAY[0]); });
    draw(now), say(SAY[0]);
    return () => stop();
  },

  'whole-trip': (el) => {
    const S = small(el), W = S ? 360 : 680, g = svg(el, W, 306, 'Sixty dots on their way from much noise to none. Without dice they all end on the average.'), trip = g.group(), under = row(el), say = note(el);
    const L = [...range(60, (k) => 10 * 0.9 ** k), 0];
    const drawTrip = (roll_) => {
      trip.clear();
      const q = dice(2), x0 = 14, y0 = 40, w = S ? 270 : 570, h = 240, X = (s) => x0 + ((10 - s) / 10) * w, Y = (v) => y0 + h / 2 - (clamp(v, -29, 29) / 29) * (h / 2);
      trip.text(x0, y0 - 22, `The whole trip, ${roll_ ? 'with dice' : 'without dice'}`, { bold: true });
      trip.rect(x0, Y(2), w + 14, Y(-2) - Y(2), { fill: C.tealSoft, r: 0, opacity: 0.6 });
      const ends = range(60, () => {
        let x = Math.sqrt(101) * q.normal(), d = `M${X(10)} ${Y(x)}`;
        for (let i = 0; i < 60; i++) { const v = L[i] ** 2 - L[i + 1] ** 2; x += (-v * x) / (1 + L[i] ** 2); if (roll_) x += Math.sqrt((v * (1 + L[i + 1] ** 2)) / (1 + L[i] ** 2)) * q.normal(); d += `L${X(L[i + 1]).toFixed(1)} ${Y(x).toFixed(1)}`; }
        trip.path(d, { w: 1, opacity: 0.35 });
        return x;
      });
      ends.forEach((x) => trip.circle(X(0) + 7, Y(x), 2.6, { fill: roll_ ? C.teal : C.red, opacity: 0.75 }));
      trip.line(x0, y0 + h, x0 + w, y0 + h, { color: C.faint, w: 1.5 });
      trip.text(x0, y0 + h + 18, 'much noise', { size: 13, color: C.ink2 }), trip.text(x0 + w + 14, y0 + h + 18, 'none', { size: 13, color: C.ink2, at: 'end' });
      trip.text(x0 + w + 20, Y(0) - 4, 'real', { size: 13, color: C.teal, bold: true }), trip.text(x0 + w + 20, Y(0) + 12, 'photos', { size: 13, color: C.teal, bold: true });
      const s = spread(ends);
      say(`${roll_ ? 'With' : 'Without'} dice the 60 dots end with a spread of <b>${num(s)}</b>. Real photos have 1.${roll_ ? '' : ' All of them sit on the average.'}`);
    };
    pick(under, ['without dice', 'with dice'], (k) => drawTrip(!!k));
    drawTrip(false);
  },

  // ---------------------------------------------------------------- a ceiling over the loss
  'ceiling': (el) => {
    const S = small(el), W = S ? 360 : 680, g = svg(el, W, 330, 'A flat line, the loss, and a curve above it, the ceiling. They touch in one place.'), under = row(el), say = note(el);
    let q = 0.5, a = 0.4;
    const draw = () => {
      g.clear();
      const A = 0.5 * a, B = 0.05, loss = -Math.log(A + B), part = (u, v) => (u > 0 ? u * Math.log(u / v) : 0), top = (u) => part(u, A) + part(1 - u, B), best = A / (A + B);
      const p = axes(g, { x: 44, y: 40, w: S ? 296 : 480, h: 230, xs: [0, 1], ys: [0, 3.2], xt: [0, 0.5, 1], yt: [0, 1, 2, 3], fmt: (v) => num(v, v % 1 ? 1 : 0), xl: 'how often the ruining goes over sketch A' });
      p.curve(top, { color: C.teal, w: 3.5 }), g.line(p.X(0), p.Y(loss), p.X(1), p.Y(loss), { w: 3 });
      g.line(p.X(q), p.Y(loss), p.X(q), p.Y(top(q)), { color: C.red, w: 6 }), g.circle(p.X(q), p.Y(top(q)), 8, { fill: C.teal, color: '#fff', w: 2 }), g.circle(p.X(q), p.Y(loss), 5);
      g.circle(p.X(best), p.Y(loss), 9, { fill: 'none', color: C.muted, w: 1.5 });
      over(g.text(p.X(0) + 10, p.Y(loss) + 20, 'the loss we want', { bold: true }));
      if (S) over(g.text(p.X(0.08), 34, 'the ceiling', { bold: true, color: C.teal })); else g.text(p.X(1) + 14, p.Y(top(1)) + 5, 'the ceiling', { bold: true, color: C.teal });
      const gap = top(q) - loss;
      if (gap > 0.15) over(g.text(p.X(q) + (q > 0.75 ? -12 : 12), p.Y(top(q)) - 12, 'gap', { size: 13, bold: true, color: C.red, at: q > 0.75 ? 'end' : 'start' }));
      say(`Ceiling ${num(top(q))}, loss ${num(loss)}, gap <b>${num(gap)}</b>. ${gap < 0.005 ? 'They touch. Ruining and machine agree about the road.' : 'The gap is the KL.'}`);
    };
    slider(under, { label: 'Ruining goes over A', min: 0, max: 1, step: 0.01, value: q, fmt: (v) => num(v) }, (v) => ((q = v), draw()));
    slider(under, { label: 'Machine: fox from A', min: 0.1, max: 1, step: 0.05, value: a, fmt: (v) => num(v) }, (v) => ((a = v), draw()));
    draw();
  },

  // ---------------------------------------------------------------- a road, piece by piece
  'road-pairs': (el) => {
    const S = small(el), W = S ? 360 : 680, g = svg(el, W, 340, 'Three pictures in a row, from noise to a clean fox. Over the arrows stands the ruining, under them the machine, each with its chance.'), marks = g.group(), under = row(el), say = note(el), n = 64, e = roll(n * n, 9);
    const q = S ? 84 : 124, xs = S ? [12, 138, 264] : [40, 278, 516], y = S ? 108 : 88, T = xs.map((x) => tile(g, x, y, q, { color: C.faint, w: 1.5 })), NAME = ['pure noise', 'a noisy fox', 'the photo'];
    const PART = [
      ['the end', 'The noise at the end of the ruining, against the dice the machine starts from. Nothing to learn here.'],
      ['a step back', 'Where the picture really was one step before, against where the machine thinks it was. <b>Here the machine learns.</b>'],
      ['the last touch', 'How likely the machine is to hit exactly this photo. The ruining started there, so on its side stands a 1.'],
    ];
    const draw = (k) => {
      marks.clear();
      xs.forEach((x, i) => { marks.text(x + q / 2, y + q + 25, NAME[i], { at: 'middle', size: 13 }), marks.text(x + q / 2, y + q + 44, ['x₂', 'x₁', 'x₀'][i], { at: 'middle', size: 16, math: true }); });
      const hop = (i, up, c, on_) => { const a = xs[i] + q / 2, b = xs[i + 1] + q / 2, Y = up ? y - 8 : y + q + 52, h = up ? -44 : 40; marks.path(`M${a} ${Y}Q${(a + b) / 2} ${Y + h} ${b - 6} ${Y + (up ? -4 : 4)}`, { color: c, w: on_ ? 4.5 : 2, opacity: on_ ? 1 : 0.25 }), marks.path(up ? `M${b} ${Y}l-13 -1l6 -11Z` : `M${b} ${Y}l-13 1l6 11Z`, { fill: c, opacity: on_ ? 1 : 0.25 }); };
      hop(0, 1, C.teal, k === 1), hop(0, 0, C.blue, k === 1), hop(1, 0, C.blue, k === 2);
      const f = k === 0 ? 0 : k === 2 ? 2 : -1;
      if (f >= 0) marks.rect(xs[f] - 4, y - 4, q + 8, q + 8, { fill: 'none', color: k ? C.blue : C.teal, w: 4, r: 4 });
      if (!k) marks.rect(xs[0] - 9, y - 9, q + 18, q + 18, { fill: 'none', color: C.blue, w: 3, r: 6 });
      marks.text(S ? 8 : 40, 20, 'the ruining, read backwards', { size: 13, bold: true, color: C.teal }), marks.text(S ? 8 : 40, 328, 'the machine', { size: 13, bold: true, color: C.blue });
      const at = [xs[0], (xs[0] + xs[1]) / 2, k === 2 ? xs[2] : 0][k] + q / 2, [Q, P] = [['q(x₂ | x₀)', 'p(x₂)'], ['q(x₁ | x₂, x₀)', 'p(x₁ | x₂)'], ['1', 'p(x₀ | x₁)']][k], low = k === 2 ? (xs[1] + xs[2]) / 2 + q / 2 : at;
      marks.text(at, k === 2 ? y - 16 : y - 40, Q, { at: 'middle', size: k === 2 ? 20 : 16, math: k < 2, bold: k === 2, color: C.teal }), marks.text(low, y + q + 94, P, { at: 'middle', size: 16, math: true, color: C.blue });
      say(PART[k][1]);
    };
    pick(under, PART.map((p) => p[0]), draw, 1);
    draw(1);
    return later((al) => { const f = face(al, FOX, n); T[0](e.map((v) => v / 2), n), T[1](f.map((v, i) => (0.8 * v + 0.6 * e[i]) / 1.25), n), T[2](f, n); });
  },

  // ---------------------------------------------------------------- two bells
  'two-bells': (el) => {
    const S = small(el), W = S ? 360 : 680, g = svg(el, W, S ? 480 : 280, 'Two bells of the same width, and a curve that shows how different they are.'), under = row(el), say = note(el);
    let d = 1, s = 0.6;
    const draw = () => {
      g.clear();
      const x0 = 12, w = S ? 336 : 360, b = 216, X = (v) => x0 + ((v + 3) / 6) * w, h = (v) => (150 * bell(v, s)) / bell(0, 0.6), k = Math.min(1, 160 / h(0)), P = (m) => range(121, (i) => { const v = -3 + i / 20; return `${i ? 'L' : 'M'}${X(v).toFixed(1)} ${(b - k * h(v - m)).toFixed(1)}`; }).join('');
      const floor = `L${X(3)} ${b}L${X(-3)} ${b}Z`;
      g.path(P(-d / 2) + floor, { fill: C.tealSoft, opacity: 0.7 }), g.path(P(-d / 2), { color: C.teal, w: 3 });
      g.path(P(d / 2) + floor, { fill: C.blueSoft, opacity: 0.45 }), g.path(P(d / 2), { color: C.blue, w: 3, dash: '8 5' });
      g.line(x0, b, x0 + w, b, { color: C.faint, w: 1.5 });
      g.text(x0, 18, 'the true step back', { bold: true, color: C.teal }), g.text(x0 + w, 18, S ? 'the machine’s' : 'the machine’s step back', { bold: true, color: C.blue, at: 'end' });
      if (d > 0.2) g.arrow(X(-d / 2), b + 16, X(d / 2), b + 16, { w: 2.5 });
      g.circle(X(-d / 2), b + 16, 4, { fill: C.teal });
      g.text(X(0), b + 40, `distance ${num(d)}`, { at: 'middle', size: 13 });
      const top = 13, a = axes(g, { x: S ? 40 : 440, y: S ? 306 : 40, w: S ? 300 : 220, h: S ? 124 : 176, xs: [0, 3], ys: [0, top], xt: [0, 1, 2, 3], yt: [0, 5, 10], xl: 'distance', yl: 'KL' }), f = (v) => (v * v) / (2 * s * s);
      a.curve((v) => (f(v) <= top ? f(v) : NaN), { w: 3 });
      if (f(d) <= top) g.line(a.X(d), a.Y(0), a.X(d), a.Y(f(d)), { color: C.teal, dash: '4 4' }), g.circle(a.X(d), a.Y(f(d)), 7, { fill: C.teal });
      else g.arrow(a.X(d), a.Y(top) + 28, a.X(d), a.Y(top), { color: C.teal, w: 3 });
      say(`Distance ${num(d)}, width ${num(s)}: KL = <b>${num(f(d))}</b>.${d > 0 && d <= 1.5 ? ` Twice the distance would give ${num(f(2 * d))}, four times as much.` : ''}`);
    };
    slider(under, { label: 'Distance', min: 0, max: 3, step: 0.05, value: 1, fmt: (v) => num(v) }, (v) => ((d = v), draw()));
    slider(under, { label: 'Width', min: 0.3, max: 1.2, step: 0.05, value: 0.6, fmt: (v) => num(v) }, (v) => ((s = v), draw()));
    draw();
  },

  // ---------------------------------------------------------------- two ways home
  'tiny-pushes': (el) => {
    const S = small(el), W = S ? 360 : 680, g = svg(el, W, 330, 'Forty shaking paths over one second.'), under = row(el), more = row(el), say = note(el), CUT = [4, 10, 30, 100, 300];
    let k = 2, root = 1;
    const draw = () => {
      g.clear();
      const n = CUT[k], dt = 1 / n, R = dice(7), a = axes(g, { x: 34, y: 34, w: S ? 262 : 560, h: 244, xs: [0, 1], ys: [-3, 3], xt: [0, 1], yt: [-2, 0, 2], fmt: (v) => num(v, 0), xl: 'one second', yl: 'place' }), size = root ? Math.sqrt(dt) : dt;
      const ends = range(400, (w) => { let x = 0, d = `M${a.X(0)} ${a.Y(0)}`; for (let i = 1; i <= n; i++) { x += size * R.normal(); if (w < 40) d += `L${a.X(i * dt).toFixed(1)} ${a.Y(clamp(x, -3, 3)).toFixed(1)}`; } if (w < 40) g.path(d, { w: w < 1 ? 2.8 : 1, color: w < 1 ? C.teal : C.ink, opacity: w < 1 ? 1 : 0.28 }); return x; });
      const s = spread(ends), x = a.X(1) + 12;
      g.line(x, a.Y(s), x, a.Y(-s), { color: C.teal, w: 6 });
      g.text(x + 10, a.Y(0) - 3, 'spread', { size: 13, color: C.teal }), g.text(x + 10, a.Y(0) + 15, num(s), { size: 16, bold: true, color: C.teal });
      say(`${n} moments of ${num(dt, dt < 0.01 ? 4 : dt < 0.1 ? 3 : 2)}. Each push has a spread of ${num(size, 3)}. After one second: <b>${num(s)}</b>.${root ? '' : k > 2 ? ' The shaking has nearly died.' : ' It gets smaller the finer you cut.'}`);
    };
    slider(under, { label: 'Moments in the second', min: 0, max: 4, step: 1, value: k, fmt: (v) => CUT[v] }, (v) => ((k = v), draw()));
    pick(more, ['push = dt', 'push = √dt'], (v) => ((root = v), draw()), 1);
    draw();
  },

  'two-rivers': (el) => {
    const S = small(el), W = S ? 360 : 680, ph = S ? 340 : 352, g = svg(el, W, S ? 2 * ph + 20 : ph, 'The same crowd of dots goes home twice, once shaking and once smoothly. Both end in the same two piles.');
    const K = 240, L = [...range(K, (k) => 3 * (0.02 / 3) ** (k / (K - 1))), 0], far = 6, w = S ? 344 : 326, H = 226, N = 600, HOT = [C.teal, C.blue, C.amber], under = row(el), say = note(el), V = 0.0225;
    const score = (x, v) => { const a = Math.tanh((1.5 * x) / v) * 1.5; return (a - x) / v; };
    const crowd = (x, v) => (bell(x - 1.5, Math.sqrt(v)) + bell(x + 1.5, Math.sqrt(v))) / 2;
    const starts = (() => { const R = dice(2); return range(N, (i) => (i < 3 ? [-3.4, 0.35, 2.6][i] : (R() < 0.5 ? -1.5 : 1.5) + Math.sqrt(9 + V) * R.normal())); })();
    const go = (shaky, seed) => {
      const R = dice(seed), all = [Float32Array.from(starts)];
      for (let k = 0; k < K; k++) { const d = L[k] ** 2 - L[k + 1] ** 2, v = V + L[k] ** 2; all.push(all[k].map((x) => x + (shaky ? d : d / 2) * score(x, v) + (shaky ? Math.sqrt((d * (V + L[k + 1] ** 2)) / v) * R.normal() : 0))); }
      return all;
    };
    const X = (v) => ((clamp(v, -far, far) + far) / (2 * far)) * w, Y = (k) => (k / K) * H;
    const panels = [true, false].map((shaky, i) => {
      const G = g.group({ transform: S ? `translate(8 ${24 + i * (ph + 14)})` : `translate(${4 + i * 346} 24)` });
      G.text(0, -8, shaky ? 'Shaky: full arrows, and dice' : 'Smooth: half arrows, no dice', { bold: true });
      const paint = tile(G, 0, 0, 10, { smooth: true, frame: false }), im = G.el.querySelector('image');
      im.setAttribute('width', w), im.setAttribute('height', H);
      const cols = 160, rows = 100;
      paint(Float32Array.from({ length: cols * rows }, (_, j) => { const k = Math.round((Math.floor(j / cols) / (rows - 1)) * (K - 1)), v = V + L[k] ** 2, x = -far + (((j % cols) + 0.5) / cols) * 2 * far; return (crowd(x, v) / Math.max(crowd(1.5, v), crowd(0, v))) ** 0.7; }), cols, (q) => [250 - 42 * q, 250 - 41 * q, 252 - 36 * q]);
      return { G, lines: G.group(), low: G.group(), shaky };
    });
    let t = K, seed = 12;
    const lines = (p) => {
      p.lines.clear();
      const path = (i) => range(K / 2 + 1, (j) => `${j ? 'L' : 'M'}${X(p.all[2 * j][i]).toFixed(1)} ${Y(2 * j).toFixed(1)}`).join('');
      for (let i = 3; i < 40; i++) p.lines.path(path(i), { w: 0.8, opacity: 0.28 });
      for (let i = 0; i < 3; i++) p.lines.path(path(i), { w: 2.6, color: HOT[i] });
    };
    const draw = () => {
      const k = Math.min(t, K), v = V + L[k] ** 2;
      for (const p of panels) {
        const q = p.low, b = H + 74;
        q.clear();
        q.line(0, Y(k), w, Y(k), { color: C.ink, w: 1.5, dash: '6 4' });
        for (let i = 0; i < 3; i++) q.circle(X(p.all[k][i]), Y(k), 5.5, { fill: HOT[i], color: '#fff', w: 1.5 });
        const n = 80, bins = range(n, () => 0), size = (2 * far) / n;
        p.all[k].forEach((x) => { const j = Math.floor((x + far) / size); if (j >= 0 && j < n) bins[j]++; });
        const m = Math.max(crowd(1.5, v), crowd(0, v)) * N * size, u = 48 / m;
        bins.forEach((c, j) => q.rect(X(-far + j * size) + 0.3, b - Math.min(62, c * u), w / n - 0.6, Math.min(62, c * u), { fill: '#a1a1aa', r: 0 }));
        q.path(range(241, (j) => { const x = -far + j / 20; return `${j ? 'L' : 'M'}${X(x).toFixed(1)} ${(b - crowd(x, v) * N * size * u).toFixed(1)}`; }).join(''), { w: 2 });
        q.line(0, b, w, b, { color: C.faint, w: 1.5 });
        q.text(0, b + 17, 'the 600 dots at the dashed line', { size: 12, color: C.muted });
      }
      say(`${k === K ? 'Home.' : `Noise ${num(L[k])}.`} The two crowds have the same shape. The three coloured dots started at the same places${k > 30 ? ', and they went different ways' : ''}.`);
    };
    panels.forEach((p) => { p.all = go(p.shaky, seed); lines(p); });
    slider(under, { label: 'Time, noise to photo', min: 0, max: K, step: 1, value: K, fmt: (v) => (v >= K ? 'home' : num(L[v])) }, (v) => ((t = v), draw()));
    button(under, 'Roll the dice again', () => { panels[0].all = go(true, ++seed); lines(panels[0]); draw(); });
    draw();
  },

  // ---------------------------------------------------------------- few steps
  'long-legs': (el) => {
    const S = small(el), W = S ? 360 : 680, ph = 470, g = svg(el, W, S ? 2 * ph : 462, 'The same dots walk to the curl twice, smoothly and with dice. Bars show how evenly they fill the curl.'), under = row(el), say = note(el), N = 800, SHOW = 150, BINS = 10, TRY = [2, 4, 8, 16, 32, 64], s = S ? 330 : 326;
    // The perfect guess instead of a trained network: the noise is what lies between here and the average home.
    const perfect = { run: (x, y, q) => { const h = home(x, y, q); return [(x - h[0]) / q, (y - h[1]) / q]; } }, runs = [[], []];
    const run = (w, k) => (runs[w][k] ||= (() => {
      const c = makeCloud(perfect, { n: N, steps: TRY[k], mu: w ? 0.5 : 0, dice: !!w, seed: 21, trail: 99 }).run(), bins = range(BINS, () => 0);
      for (let i = 0; i < N; i++) bins[(nearest(c.X[2 * i], c.X[2 * i + 1])[0] / (120 / BINS)) | 0]++;
      return { c, bins, good: 1 - sum(bins.map((b) => Math.abs(b / N - 1 / BINS))) / 2 }; // how much of the space under the dashed line the bars fill
    })());
    const panels = [0, 1].map((w) => {
      const x = S ? 14 : 4 + w * 346, y = S ? w * ph : 0;
      g.text(x, y + 18, w ? 'Shaky (DDPM), with dice' : 'Smooth (DDIM), no dice', { bold: true, size: 15 });
      const m = map(g, x, y + 28, s, 1.6, { dot: 2 }), win = g.add('svg', { x, y: y + 28, width: s, height: s, viewBox: `${x} ${y + 28} ${s} ${s}` }), top = g.group();
      win.append(top.el);
      return { x, y, m, top, low: g.group() };
    });
    let at = 2;
    const draw = () => {
      const R = [run(0, at), run(1, at)];
      panels.forEach(({ x, y, m, top, low }, w) => {
        const { c, bins } = R[w], P = c.trail.map((t) => [m.X(t[94]), m.Y(t[95])]), by = y + s + 98, u = 34 / (N / BINS);
        top.clear(), low.clear();
        for (let i = 0; i < SHOW; i++) top.circle(m.X(c.X[2 * i]), m.Y(c.X[2 * i + 1]), 3.8, { fill: C.teal, color: '#fff', w: 0.8, opacity: 0.8 });
        top.path(P.map((p, j) => `${j ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(''), { w: 2 }), over(low.text(x + s - 8, y + s + 18, 'black: the way of one dot', { size: 13, at: 'end' })), P.forEach((p) => top.circle(p[0], p[1], 3.2, { fill: '#fff', color: C.ink, w: 1.8 }));
        bins.forEach((n, j) => low.rect(x + (j * s) / BINS + 2, by - Math.min(62, n * u), s / BINS - 4, Math.min(62, n * u), { fill: C.tealSoft, r: 2 }));
        low.line(x, by, x + s, by, { color: C.faint, w: 1.5 }), low.line(x, by - 34, x + s, by - 34, { dash: '5 4', w: 1.5 });
        low.text(x, by + 17, 'inner end of the curl', { size: 12, color: C.muted }), low.text(x + s, by + 17, 'outer end', { size: 12, color: C.muted, at: 'end' });
      });
      const [a, b] = R.map((r) => Math.round(r.good * 100));
      say(`${TRY[at]} steps. How much of the space under the dashed line is filled? Smooth <b>${a}%</b>, shaky <b>${b}%</b>.${a - b > 3 ? ' The smooth way needs fewer steps.' : a > 90 ? ' With this many steps both are fine.' : a < 80 ? ' Too few for both.' : ''}`);
    };
    slider(under, { label: 'Steps', min: 0, max: 5, step: 1, value: at, fmt: (k) => TRY[k] }, (k) => ((at = k), draw()));
    draw();
  },

  // ---------------------------------------------------------------- straight lines
  'straight-lines': (el) => {
    const S = small(el), W = S ? 360 : 680, ph = S ? 250 : 320, g = svg(el, W, S ? 2 * ph + 10 : ph, 'Left, straight lines from noise to photos that cross. Right, the paths that follow the average direction. They do not cross.'), under = row(el), say = note(el);
    const R = dice(6), N = 40, a0 = range(N, () => clamp(R.normal(), -2.7, 2.7)), a1 = range(N, () => (R() < 0.5 ? -1 : 1)), w = S ? 300 : 280, h = ph - 64, far = 3;
    const wind = (x, t) => { const l = 1 - t, q = Math.tanh((t * x) / (l * l)); return (q - x) / l; };
    const roads = a0.map((x) => { const p = [x]; for (let k = 0; k < 199; k++) p.push((x += wind(x, k / 200) / 200)); p.push(x + wind(x, 0.995) / 200); return p; });
    const X = (t) => t * w, Y = (v) => h / 2 - (v / far) * (h / 2);
    const P = ['The lines we train on', 'The paths the dots take'].map((name, i) => {
      const G = g.group({ transform: S ? `translate(20 ${30 + i * (ph + 6)})` : `translate(${22 + i * 336} 34)` });
      G.text(-14, -14, name, { bold: true });
      G.rect(0, 0, w, h, { fill: '#fbfbfc', r: 0 });
      G.text(0, h + 18, 'noise', { size: 13, color: C.ink2 }), G.text(w, h + 18, 'photo', { size: 13, color: C.ink2, at: 'end' });
      for (const v of [-1, 1]) G.circle(w + 6, Y(v), 6);
      return G.group();
    });
    let t = 0.5, x = 0.2;
    const draw = () => {
      P.forEach((p) => p.clear());
      const v = wind(x, t), lines = a0.map((q, i) => [q, a1[i], Math.abs((1 - t) * q + t * a1[i] - x) < 0.15]), hot = lines.filter((l) => l[2]);
      lines.sort((p, q) => p[2] - q[2]).forEach(([p, q, on_]) => P[0].line(0, Y(p), w, Y(q), { color: on_ ? C.red : C.ink, w: on_ ? 2.2 : 1, opacity: on_ ? 0.85 : 0.25 }));
      roads.forEach((r) => P[1].path(range(101, (k) => `${k ? 'L' : 'M'}${X(k / 100).toFixed(1)} ${Y(r[2 * k]).toFixed(1)}`).join(''), { w: 1.2, opacity: 0.4 }));
      P.forEach((p, i) => {
        p.line(X(t), 0, X(t), h, { color: C.muted, w: 1.2, dash: '4 5' });
        const dt = Math.min(0.24, 0.9 / Math.max(1, Math.abs(v))), dx = X(dt), dy = Y(v * dt) - Y(0);
        p.arrow(X(t), Y(x), X(t) + dx, Y(x) + dy, { color: C.teal, w: 5, head: 15 });
        p.circle(X(t), Y(x), 8, { fill: C.amber, color: '#fff', w: 2 });
      });
      const up = hot.filter((l) => l[1] > l[0]).length;
      say(`${hot.length ? `${hot.length} of the 40 lines pass here: ${up} go${up === 1 ? 'es' : ''} up, ${hot.length - up} go${hot.length - up === 1 ? 'es' : ''} down.` : 'None of the 40 lines passes here.'} Over all possible lines the average velocity here is <b>${num(v)}</b>.`);
    };
    slider(under, { label: 'Time', min: 0, max: 0.9, step: 0.01, value: t, fmt: (q) => num(q) }, (q) => ((t = q), draw()));
    slider(under, { label: 'Place', min: -2.5, max: 2.5, step: 0.05, value: x, fmt: (q) => num(q) }, (q) => ((x = q), draw()));
    draw();
  },

  // ---------------------------------------------------------------- CLIP
  'clip-table': (el) => {
    const S = small(el), W = S ? 360 : 680, g = svg(el, W, S ? 600 : 350, 'Three photos and three captions as arrows in a circle, and a table that shows how well each fits each.'), under = row(el), say = note(el), COL = [C.teal, C.blue, C.amber], WORD = ['bicycle', 'lighthouse', 'soup'];
    const cx = 178, cy = S ? 172 : 178, r = 74;
    let A = [], seed = 3, stop = () => {};
    // A: three angles for the photos, then three for the captions.
    const table = (a) => range(3, (i) => range(3, (j) => Math.cos(a[i] - a[3 + j])));
    const loss = (a) => { const T = table(a), one = (row_, k) => -Math.log(Math.exp(10 * row_[k]) / sum(row_.map((v) => Math.exp(10 * v)))); return (sum(T.map((q, i) => one(q, i))) + sum(range(3, (j) => one(T.map((q) => q[j]), j)))) / 6; };
    const icon = (G, k, x, y) => {
      G.circle(x, y, 19, { fill: '#fff', color: COL[k], w: 3 });
      if (k === 0) G.circle(x - 7, y + 4, 5.5, { fill: 'none', color: C.ink, w: 1.8 }), G.circle(x + 7, y + 4, 5.5, { fill: 'none', color: C.ink, w: 1.8 }), G.path(`M${x - 7} ${y + 4}L${x - 3} ${y - 5}H${x + 4}L${x + 7} ${y + 4}M${x - 3} ${y - 5}L${x + 1} ${y + 4}L${x + 4} ${y - 5}L${x + 3} ${y - 9}H${x + 7}M${x - 6} ${y - 7}H${x - 1}`, { w: 1.7 });
      if (k === 1) G.path(`M${x - 5} ${y + 11}L${x - 3} ${y - 5}H${x + 3}L${x + 5} ${y + 11}Z`, { fill: C.ink }), G.rect(x - 3.5, y - 10, 7, 5, { fill: C.amber, r: 1 }), G.path(`M${x - 6} ${y - 8}l-5 -2m0 5l5 -1M${x + 6} ${y - 8}l5 -2m0 5l-5 -1`, { w: 1.4 });
      if (k === 2) G.path(`M${x - 10} ${y}H${x + 10}Q${x + 9} ${y + 10} ${x} ${y + 10}Q${x - 9} ${y + 10} ${x - 10} ${y}Z`, { fill: C.ink }), G.path(`M${x - 4} ${y - 3}q-3 -3 0 -6M${x + 3} ${y - 3}q-3 -3 0 -6`, { w: 1.6 });
    };
    const pill = (G, k, x, y) => { const w = [58, 74, 44][k]; G.rect(x - w / 2, y - 12, w, 24, { fill: '#fff', color: COL[k], w: 2, r: 12 }); G.text(x, y + 4.5, WORD[k], { at: 'middle', size: 13 }); };
    const at = (k) => { const a = A[k], q = k < 3 ? r + 14 : r + 50 + 18 * Math.abs(Math.cos(a)); return [cx + q * Math.cos(a), cy - q * Math.sin(a)]; };
    const draw = () => {
      g.clear();
      g.circle(cx, cy, r, { fill: '#fbfbfc', color: C.line, w: 1.5 });
      range(6, (n) => { const k = 5 - n, a = A[k], e = r - 4, x = cx + e * Math.cos(a), y = cy - e * Math.sin(a), [px, py] = at(k); if (k > 2) g.line(cx, cy, px, py, { color: COL[k - 3], w: 2.5, dash: '6 5' }); else g.arrow(cx, cy, x, y, { color: COL[k], w: 4.5, head: 13 }); });
      range(6, (n) => { const k = 5 - n, [x, y] = at(k); (k > 2 ? pill : icon)(g, k % 3, x, y); });
      g.circle(cx, cy, 5);
      const T = table(A), ox = S ? 62 : 432, oy = S ? 400 : 74, cw = S ? 92 : 78, ch = S ? 46 : 54;
      WORD.forEach((w, j) => g.text(ox + (j + 0.5) * cw, oy - 12, w, { at: 'middle', size: 13, color: COL[j], bold: true }));
      T.forEach((q, i) => {
        icon(g, i, ox - 32, oy + (i + 0.5) * ch);
        q.forEach((v, j) => { g.rect(ox + j * cw + 2, oy + i * ch + 2, cw - 4, ch - 4, { fill: shade(Math.max(0, v) * 0.8), color: i === j ? C.ink : C.line, w: i === j ? 3 : 1, r: 5 }); g.text(ox + (j + 0.5) * cw, oy + (i + 0.5) * ch + 5, num(v), { at: 'middle', mono: true, color: v > 0.62 ? '#fff' : C.ink }); });
      });
      const L = loss(A), ly = oy + 3 * ch + 30;
      g.text(ox, ly, `loss ${num(L)}`, { bold: true, size: 17 });
      g.rect(ox + 90, ly - 12, 3 * cw - 92, 12, { r: 3 }), g.rect(ox + 90, ly - 12, (3 * cw - 92) * Math.min(1, L / 12), 12, { fill: C.red, r: 3 });
      const blind = ox + 90 + ((3 * cw - 92) * Math.log(3)) / 12;
      g.line(blind, ly - 16, blind, ly + 5, { w: 2 }), g.text(blind - 6, ly + 20, 'blind guessing: 1.10', { size: 12, color: C.ink2 });
      say(L < 0.05 ? 'Each photo points nearly where its caption points, and the three pairs keep far away from each other.' : 'The framed cells are the right pairs. They should be close to 1, all the others low.');
    };
    const shuffle = () => { stop(); let R; do { R = dice(++seed); A = range(6, () => R() * 2 * Math.PI); } while (loss(A) < 4 || [0, 3].some((o) => [[0, 1], [0, 2], [1, 2]].some(([p, q]) => Math.cos(A[o + p] - A[o + q]) > 0.6)) || range(3).some((k) => Math.cos(A[k] - A[k + 3]) < -0.9)); draw(); };
    const train = () => {
      stop();
      let done = 0;
      stop = play(3200, (_, k = 1) => {
        for (; done < k * 220; done++) { const G = A.map((_a, i) => { const B = A.slice(); B[i] += 1e-4; return (loss(B) - loss(A)) / 1e-4; }); A = A.map((a, i) => a - clamp(0.06 * G[i], -0.06, 0.06)); }
        draw();
      });
    };
    button(under, 'Train', train);
    button(under, 'Shuffle', shuffle);
    grab(g, (x, y) => { const d = range(6, (k) => { const p = at(k); return Math.hypot(p[0] - x, p[1] - y); }), k = d.indexOf(Math.min(...d)); return d[k] < 28 ? k : null; }, (k, x, y) => { stop(); A[k] = Math.atan2(cy - y, x - cx); draw(); });
    A = [150, 40, 275, 210, 100, 325].map((v) => (v * Math.PI) / 180);
    draw();
    return () => stop();
  },

  // ---------------------------------------------------------------- hat minus no hat
  'hat-sum': (el) => {
    const S = small(el), W = S ? 360 : 680, g = svg(el, W, S ? 540 : 330, 'Two photos of one person as arrows. The difference between them points to the word for what is different.'), under = row(el), say = note(el);
    const WORDS = [['hat', 84], ['glasses', 8], ['umbrella', 140], ['dog', 222], ['soup', 300]], THINGS = [['a hat', 76, 0], ['glasses', 15, 1], ['an umbrella', 134, 2]];
    const cos = (a, b) => Math.cos(((a - b) * Math.PI) / 180);
    const person = (x, y, item) => {
      const r = 27;
      g.circle(x, y, r, { fill: '#fff', color: item < 0 ? C.muted : C.ink, w: 2.5 });
      g.path(`M${x - 15} ${y + 21}Q${x - 13} ${y + 10} ${x} ${y + 10}Q${x + 13} ${y + 10} ${x + 15} ${y + 21}Q${x} ${y + 30} ${x - 15} ${y + 21}Z`, { fill: '#52525b' });
      g.circle(x, y, 10.5, { fill: '#f3d3b8', color: C.ink, w: 1.4 });
      g.path(`M${x - 8} ${y + 4}Q${x} ${y + 15} ${x + 8} ${y + 4}Q${x} ${y + 8} ${x - 8} ${y + 4}Z`, { fill: '#6b4a33' });
      if (item === 1) for (const q of [-1, 1]) g.circle(x + q * 4.6, y - 1, 3.8, { fill: '#cfe3ff', color: C.teal, w: 2 }); else for (const q of [-1, 1]) g.circle(x + q * 4, y - 1, 1.4);
      if (item === 0) g.rect(x - 14, y - 10, 28, 4, { fill: C.teal, r: 2 }), g.rect(x - 8, y - 21, 16, 12, { fill: C.teal, r: 3 });
      if (item === 2) g.path(`M${x - 20} ${y - 13}Q${x} ${y - 36} ${x + 20} ${y - 13}Z`, { fill: C.teal }), g.line(x + 14, y - 13, x + 14, y + 12, { color: C.teal, w: 2 });
    };
    const draw = (k) => {
      g.clear();
      const [name, ang, w] = THINGS[k], th = (ang * Math.PI) / 180, O = [34, S ? 262 : 292], P = [S ? 158 : 134, S ? 178 : 200], len = 116, Q = [P[0] + len * Math.cos(th), P[1] - len * Math.sin(th)];
      const short = (a, b, c) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]); return [b[0] - ((b[0] - a[0]) * c) / d, b[1] - ((b[1] - a[1]) * c) / d]; };
      g.text(8, 18, '1  Two photos of one man', { bold: true });
      g.circle(...O, 5);
      g.arrow(...O, ...short(O, P, 31), { color: C.muted, w: 3.5, head: 11 }), g.arrow(...O, ...short(O, Q, 31), { color: C.ink, w: 3.5, head: 11 });
      g.arrow(...short(Q, P, 30), ...short(P, Q, 32), { color: C.teal, w: 6, head: 16 });
      person(...P, -1), person(...Q, w);
      g.text(P[0] + 4, P[1] + (k === 1 ? -36 : 46), 'without', { size: 13, color: C.ink2, at: 'middle' });
      const right = Q[0] < 220;
      g.text(right ? Q[0] + 35 : Q[0], right ? Q[1] + 5 : Q[1] + 46, `with ${name}`, { size: 13, at: right ? 'start' : 'middle' });
      // The same difference among the words.
      const cx = S ? 176 : 386, cy = S ? 398 : 176, r = S ? 66 : 82;
      g.text(S ? 8 : 300, S ? 300 : 18, S ? '2  The difference alone' : '2  The difference alone', { bold: true });
      g.circle(cx, cy, r, { fill: '#fbfbfc', color: C.line, w: 1.5 });
      const rank = WORDS.map(([t, a], i) => [t, cos(a, ang), i]).sort((a, b) => b[1] - a[1]);
      WORDS.forEach(([t, a], i) => { const q = (a * Math.PI) / 180, best = rank[0][2] === i, x = cx + r * Math.cos(q), y = cy - r * Math.sin(q); g.arrow(cx, cy, x, y, { color: best ? C.ink : C.faint, w: 2, head: 9 }); g.text(cx + (r + 8) * Math.cos(q), cy - (r + 13) * Math.sin(q) + 5, t, { size: best ? 15 : 13, bold: best, color: best ? C.ink : C.muted, at: Math.cos(q) > 0.3 ? 'start' : Math.cos(q) < -0.3 ? 'end' : 'middle' }); });
      g.arrow(cx, cy, cx + (r - 14) * Math.cos(th), cy - (r - 14) * Math.sin(th), { color: C.teal, w: 6, head: 16 });
      g.circle(cx, cy, 5);
      const bx = S ? 8 : 546, by = S ? 0 : 18;
      if (!S) {
        g.text(bx - 2, by, '3  Cosine', { bold: true });
        rank.forEach(([t, v], i) => { const y = 52 + i * 46; g.text(bx, y, t, { size: 13, bold: !i }), g.text(W - 8, y, num(v), { size: 13, mono: true, at: 'end' }), g.rect(bx, y + 7, W - 8 - bx, 9, { r: 2 }), g.rect(bx, y + 7, (W - 8 - bx) * Math.max(0, v), 9, { fill: i ? C.faint : C.teal, r: 2 }); });
      } else {
        g.text(8, 498, '3  Cosine', { bold: true });
        rank.slice(0, 3).forEach(([t, v], i) => g.text(12 + i * 116, 524, `${t} ${num(v)}`, { size: 14, bold: !i, color: i ? C.ink2 : C.teal }));
      }
      say(`The difference points to <b>${rank[0][0]}</b>. These arrows are made up, with two numbers each. In the real CLIP: hat 0.17, cap 0.11, helmet 0.11 (Welch Labs measured).`);
    };
    pick(under, THINGS.map((t) => t[0]), draw);
    draw(0);
  },

  // ---------------------------------------------------------------- words get in
  'word-doors': (el) => {
    const S = small(el), W = S ? 360 : 680, g = svg(el, W, S ? 580 : 372, 'A simple drawing of a fox under the moon, cut into places. A shade shows how much each place listens to a word.'), under = row(el), say = note(el), WORDS = ['a', 'red', 'fox', 'under', 'the', 'moon'];
    const n = 12, s = 340, x0 = 10, y0 = 8, c = s / n, top = g.group();
    const inFox = (x, y) => (x > 1.9 && x < 8 && y > 6.6 && y < 9.9) || (x > 1.8 && x < 5 && y > 4.6 && y < 8) || (x > 7.6 && x < 10.8 && y > 5.8 && y < 9), inMoon = (x, y) => Math.hypot(x - 9.3, y - 2.4) < 1.75;
    // What each place asks about. Keys: one direction for the fox, one for its colour, one for the moon, one for where things are.
    const KEYS = [[0.1, 0, 0, 0.1], [1, 3, 0, 0], [3, 1.1, 0, 0], [0, 0, 0, 2.2], [0, 0, 0.2, 0.3], [0, 0.1, 3.2, 0.2]];
    const ask = (x, y) => (inFox(x, y) ? [y < 6 && x < 5 ? 1.5 : 1.2, y < 6 && x < 5 ? 0.4 : 0.95, 0, 0.3] : inMoon(x, y) ? [0, 0, 1.7, 0.3] : y > 9.5 ? [0.35, 0, 0, 1.4] : [0.1, 0, 0.9 * Math.exp(-Math.max(0, Math.hypot(x - 9.3, y - 2.4) - 1.7) / 1.6), 0.55]);
    const share = (i, j) => { const q = ask(j + 0.5, i + 0.5), e = KEYS.map((k) => Math.exp(sum(k.map((v, d) => v * q[d])) / Math.sqrt(4) * 1.6)), t = sum(e); return e.map((v) => v / t); };
    const A = range(n, (i) => range(n, (j) => share(i, j)));
    let word = 2, cell = [5, 2];
    // The drawing, in cells: 12 wide, 12 high.
    const p = (d, o) => { const k = g.add('g', { transform: `translate(${x0} ${y0}) scale(${c})` }); k.append(node('path', { d, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', stroke: 'none', ...o })); top.el.before(k); };
    p('M0 0H12V12H0Z', { fill: '#eef0f8' });
    p('M0 9.8Q6 9.1 12 9.8V12H0Z', { fill: '#dfe3dc' });
    p('M9.3 0.9a1.5 1.5 0 1 0 .01 0Z', { fill: '#fff6d8', stroke: '#b08a2e', 'stroke-width': 0.09 });
    p('M7.6 8.6Q9.6 9.2 10.2 7.4Q10.6 6.3 9.6 6.1Q8.9 7.6 7.2 7.6Z', { fill: '#e98b5a', stroke: '#5b2e17', 'stroke-width': 0.09 });
    p('M3.6 7.1Q6 6.7 7.6 7.4Q8.3 8 7.9 9.8H7.3L7 8.7Q5.6 9 4.6 8.7L4.4 9.8H3.8L3.5 8.3Z', { fill: '#e98b5a', stroke: '#5b2e17', 'stroke-width': 0.09 });
    p('M2.1 4.6L2.9 5.4Q3.4 5.2 3.9 5.4L4.7 4.6L4.7 6.4Q4.6 7.3 3.4 8.1Q2.2 7.3 2.1 6.4Z', { fill: '#e98b5a', stroke: '#5b2e17', 'stroke-width': 0.09 });
    p('M2.85 6.2a.14.14 0 1 0 .01 0ZM3.95 6.2a.14.14 0 1 0 .01 0ZM3.2 7.6h.4l-.2.3Z', { fill: '#2b1409' });
    const draw = () => {
      top.clear();
      A.forEach((r, i) => r.forEach((q, j) => top.rect(x0 + j * c, y0 + i * c, c, c, { fill: C.teal, r: 0, opacity: q[word] * 0.65 })));
      range(n - 1, (i) => { top.line(x0 + (i + 1) * c, y0, x0 + (i + 1) * c, y0 + s, { color: '#fff', w: 1, opacity: 0.55 }), top.line(x0, y0 + (i + 1) * c, x0 + s, y0 + (i + 1) * c, { color: '#fff', w: 1, opacity: 0.55 }); });
      top.rect(x0, y0, s, s, { fill: 'none', color: C.faint, w: 1, r: 0 });
      const [i, j] = cell, q = A[i][j], bx = S ? 12 : 392, by = S ? 376 : 62, bw = S ? 200 : 160;
      top.rect(x0 + j * c, y0 + i * c, c, c, { fill: 'none', color: C.ink, w: 3.5, r: 3 });
      top.text(bx, by, 'The framed place listens to', { bold: true });
      q.forEach((v, k) => {
        const y = by + 30 + k * (S ? 27 : 36);
        top.text(bx + 50, y, WORDS[k], { size: 14, at: 'end', bold: k === word });
        top.rect(bx + 60, y - 12, bw, 15, { r: 3 }), top.rect(bx + 60, y - 12, bw * v, 15, { fill: k === word ? C.teal : C.faint, r: 3 });
        top.text(bx + bw + 68, y, `${Math.round(v * 100)}%`, { size: 13, mono: true });
      });
      say(`The shade: how strongly each place listens to <b>${WORDS[word]}</b>. Tap a place to see all six of its shares. Made-up numbers, real formula.`);
    };
    pick(under, WORDS, (k) => ((word = k), draw()), word);
    g.el.addEventListener('click', (e) => { const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(g.el.getScreenCTM().inverse()), j = Math.floor((q.x - x0) / c), i = Math.floor((q.y - y0) / c); if (i >= 0 && j >= 0 && i < n && j < n) (cell = [i, j]), draw(); });
    g.el.style.cursor = 'pointer';
    draw();
  },

  // ---------------------------------------------------------------- the push
  'ask-parts': (el) => {
    const S = small(el), W = S ? 360 : 680, g = svg(el, W, S ? 480 : 372, 'Three hundred dots were asked to go to one part of the curl. Many miss it.'), s = S ? 344 : 364, m = map(g, S ? 8 : 4, 4, s, 1.3, { dot: 2.2 }), top = g.group(), under = row(el), say = note(el), N = 300, WHERE = [[0.1, -0.22], [-0.68, -0.1], [0.72, 0.98]];
    const draw = (k) => {
      top.clear();
      const c = makeCloud(young(), { n: N, cls: k, push: 1, steps: 24, dice: false, mu: 0 }).run(), n = [0, 0, 0];
      SPIRAL.forEach(([x, y, p]) => p === k && top.circle(m.X(x), m.Y(y), 7, { fill: C.amberSoft }));
      for (let i = 0; i < N; i++) {
        const X = c.X[2 * i], Y = c.X[2 * i + 1], [j, d] = nearest(X, Y), px = m.X(X), py = m.Y(Y), p = SPIRAL[j][2];
        if (d < 0.09) n[p]++;
        if (d < 0.09 && p === k) top.circle(px, py, 3.8, { fill: C.teal, color: '#fff', w: 0.7 }); else top.path(`M${px - 3} ${py - 3}l6 6m0 -6l-6 6`, { color: C.red, w: 1.7 });
      }
      const bx = S ? 12 : 400, by = S ? 376 : 110, other = sum(n) - n[k], T = [[C.teal, `on the ${PARTS[k]}`, n[k]], [C.red, 'on another part', other], [C.red, 'beside the curl', N - sum(n)]];
      if (!S) top.text(bx, 50, `Asked 300 times for ${PARTS[k]}`, { bold: true, size: 16 });
      T.forEach(([c2, t, v], i) => { const y = by + i * (S ? 34 : 62), w = S ? 150 : 210; if (S) { top.text(bx, y + 14, t, { size: 13 }), top.rect(bx + 118, y, w, 18, { r: 4 }), top.rect(bx + 118, y, (w * v) / N, 18, { fill: c2, r: 4 }), top.text(bx + 126 + w, y + 14, v, { bold: true }); } else { top.text(bx, y, t), top.rect(bx, y + 9, w, 20, { r: 4 }), top.rect(bx, y + 9, (w * v) / N, 20, { fill: c2, r: 4 }), top.text(bx + w + 12, y + 25, v, { bold: true, size: 16 }); } });
      say(`Yellow: where the ${PARTS[k]} are. <b>${n[k]} of 300</b> dots got there.`);
    };
    pick(under, PARTS, draw, 2);
    draw(2);
  },

  'push-arrows': (el) => {
    const S = small(el), W = S ? 360 : 680, g = svg(el, W, S ? 520 : 400, 'Three arrows from one dot: without words, with words, and the one that goes further along the difference.'), under = row(el), say = note(el);
    const u = [1, 0.2], v = [0.8, 0.6], k = S ? 128 : 136, X = (a) => (S ? 116 : 130) + a * k, Y = (b) => (S ? 336 : 356) - b * k;
    let w = 3;
    const draw = () => {
      g.clear();
      const t = u.map((a, i) => a + w * (v[i] - a)), far = u.map((a, i) => a + 5 * (v[i] - a));
      for (let a = -0.75; a <= 1.75; a += 0.25) g.line(X(a), Y(-0.15), X(a), Y(2.5), { color: '#f1f1f3', w: 1 });
      for (let b = 0; b <= 2.5; b += 0.25) g.line(X(-0.85), Y(b), X(1.8), Y(b), { color: '#f1f1f3', w: 1 });
      g.line(X(u[0]), Y(u[1]), X(far[0]), Y(far[1]), { color: C.redSoft, w: 2, dash: '4 6' });
      g.arrow(X(0), Y(0), X(u[0]), Y(u[1]), { color: C.muted, w: 4, head: 13 });
      g.arrow(X(0), Y(0), X(v[0]), Y(v[1]), { color: C.blue, w: 4, head: 13 });
      g.arrow(X(0), Y(0), X(t[0]), Y(t[1]), { color: C.teal, w: 7, head: 20 });
      if (Math.hypot(v[0] - u[0], v[1] - u[1]) > 0.12) g.arrow(X(u[0]), Y(u[1]), X(v[0]), Y(v[1]), { color: C.red, w: 3, head: 10 });
      g.circle(X(0), Y(0), 9);
      for (const [p, c] of [[u, C.muted], [v, C.blue]]) g.circle(X(p[0]), Y(p[1]), 15, { fill: c, opacity: 0.18 });
      over(g.text(X(u[0]) + 18, Y(u[1]) + 14, S ? 'no words' : 'without words', { size: 13, bold: true, color: C.muted }));
      over(g.text(X(v[0]) + 19, Y(v[1]) + 5, 'with words', { size: 13, bold: true, color: C.blue }));
      if (Math.abs(w - 1) > 0.35 && w > 0.3) over(g.text(X(t[0]) + (t[0] < 0.6 && t[0] > -0.1 ? -14 : 16), Y(t[1]) + (t[0] > -0.1 ? 16 : -6), 'what you get', { size: 13, bold: true, color: C.teal, at: t[0] < 0.6 && t[0] > -0.1 ? 'end' : 'start' }));
      const p2 = (a) => `(${num(a[0])}, ${num(a[1])})`, d = v.map((a, i) => a - u[i]), rows = [[C.muted, 'without words', p2(u)], [C.red, 'what your words changed', p2(d)], [C.teal, `without + ${num(w, 1)} × the change`, p2(t)]], bx = S ? 14 : 424;
      rows.forEach(([c, a, b], i) => { const y = S ? 396 + i * 44 : 90 + i * 66; g.rect(bx, y - 13, 5, S ? 34 : 40, { fill: c, r: 2 }), g.text(bx + 16, y, a, { size: 14, color: C.ink2 }), g.text(bx + 16, y + (S ? 19 : 22), b, { size: 16, mono: true, bold: true, color: c }); });
      say(`Push ${num(w, 1)}: <b>${p2(t)}</b>. ${w === 0 ? 'Your words are ignored.' : w === 1 ? 'Exactly the answer with your words, no push.' : w < 1 ? 'Your words count for less than they said.' : `What your words changed now counts ${num(w, 1)} times.`}`);
    };
    slider(under, { label: 'Push w', min: 0, max: 5, step: 0.1, value: 3, fmt: (a) => num(a, 1) }, (a) => ((w = a), draw()));
    grab(g, (x, y) => { const d = [u, v].map((p) => Math.hypot(X(p[0]) - x, Y(p[1]) - y)), i = d[0] < d[1] ? 0 : 1; return d[i] < 26 ? i : null; }, (i, x, y) => {
      const q = [u, v][i], old = q.slice(), other = [u, v][1 - i];
      q[0] = Math.round(clamp((x - X(0)) / k, 0.2, 1.4) * 20) / 20; q[1] = Math.round(clamp((Y(0) - y) / k, 0, 1.2) * 20) / 20;
      const far = u.map((a, j) => a + 5 * (v[j] - a)); // the longest push has to stay inside the picture
      if (far[0] < -0.8 || far[0] > 1.75 || far[1] < -0.12 || far[1] > 2.45) (q[0] = old[0]), (q[1] = old[1]);
      draw();
    });
    draw();
  },

  // ---------------------------------------------------------------- the short-sighted painter
  'patch-painter': (el) => {
    const S = small(el), W = S ? 360 : 680, g = svg(el, W, S ? 444 : 372, 'A picture drawn by a perfect painter, a map that shows which photo each dot came from, and the four photos of the album.'), under = row(el), say = note(el);
    const n = 64, SET = [0, 4, 7, 9], NAME = ['cat', 'jaguar', 'husky', 'fox'], COL = [C.amber, '#52525b', C.blue, C.teal], SEE = [2, 4, 8, 14, 0], LAB = ['2 dots', '4 dots', '8 dots', '14 dots', 'everything'], rgb = COL.map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));
    const s = S ? 214 : 268, big = tile(g, 6, 28, s, { color: C.ink, w: 1.5 }), ms = S ? 120 : 176, mx = S ? 234 : 296, who = tile(g, mx, 28, ms, {}), top = g.group();
    let al, at = 2, seed = 4, id = 0;
    g.text(6, 17, 'what it draws', { bold: true }), g.text(mx, 17, S ? 'who drew it' : 'where each dot comes from', { bold: true });
    const T = range(4, (k) => (S ? tile(g, 6 + k * 88, 300, 80, { color: COL[k], w: 4 }) : tile(g, 510, 28 + k * 86, 76, { color: COL[k], w: 4 })));
    // For every dot: how well does each photo fit inside the window around it? Sums over windows, by a running table.
    const Q = (n + 1) * (n + 1), fit = (x, r) => al.map((f) => {
      const I = new Float64Array(Q), out = new Float64Array(n * n);
      for (let j = 0; j < n; j++) { let run = 0; for (let i = 0; i < n; i++) { run += (x[j * n + i] - f[j * n + i]) ** 2; I[(j + 1) * (n + 1) + i + 1] = I[j * (n + 1) + i + 1] + run; } }
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = r ? Math.max(0, j - r) : 0, b = r ? Math.min(n, j + r + 1) : n, c = r ? Math.max(0, i - r) : 0, d = r ? Math.min(n, i + r + 1) : n; out[j * n + i] = I[b * (n + 1) + d] - I[a * (n + 1) + d] - I[b * (n + 1) + c] + I[a * (n + 1) + c]; }
      return out;
    });
    const guess = (x, sig, r) => {
      const E = fit(x, r), clean = new Float32Array(n * n), best = new Uint8Array(n * n);
      for (let i = 0; i < n * n; i++) { let b = 0, w = 0, v = 0; for (let k = 1; k < 4; k++) if (E[k][i] < E[b][i]) b = k; for (let k = 0; k < 4; k++) { const p = Math.exp((E[b][i] - E[k][i]) / (2 * sig * sig)); w += p; v += p * al[k][i]; } clean[i] = v / w; best[i] = b; }
      return [clean, best];
    };
    const paint = (slow) => {
      clearTimeout(id);
      const K = 24, L = range(K + 1, (k) => 4 * (0.05 / 4) ** (k / K)), r = SEE[at];
      let x = roll(n * n, 40 + seed).map((v) => v * 4), k = 0, out;
      const step = () => { out = guess(x, L[k], r); if (++k <= K) x = x.map((v, i) => out[0][i] + (L[k] / L[k - 1]) * (v - out[0][i])); else x = out[0]; };
      const show = () => { const q = k > K ? 1 : 1 / Math.sqrt(1 + 2 * L[k] ** 2); big(x.map((v) => v * q), n); who(Float32Array.from(out[1]), n, (v) => rgb[v]); };
      const end = () => {
        const c = range(4, (z) => out[1].filter((v) => v === z).length / (n * n)), m = c.indexOf(Math.max(...c));
        top.clear();
        c.forEach((v, z) => { if (S) top.text(6 + z * 88, 400, NAME[z], { size: 13 }), top.rect(6 + z * 88, 408, 80, 9, { r: 2 }), top.rect(6 + z * 88, 408, 80 * v, 9, { fill: COL[z], r: 2 }), top.text(6 + z * 88, 434, `${Math.round(v * 100)}%`, { size: 13, mono: true }); else top.text(598, 52 + z * 86, NAME[z], { size: 13 }), top.text(598, 72 + z * 86, `${Math.round(v * 100)}%`, { size: 14, mono: true, bold: true }), top.rect(598, 80 + z * 86, 74, 9, { r: 2 }), top.rect(598, 80 + z * 86, 74 * v, 9, { fill: COL[z], r: 2 }); });
        say(c[m] > 0.995 ? `It sees ${r ? `${r} dots far` : 'everything'}. This is the <b>${NAME[m]}</b> from the album, dot for dot.` : `It sees ${r} dots far. A bit of ${c.map((v, z) => [v, NAME[z]]).filter((q) => q[0] > 0.02).sort((a, b) => b[0] - a[0]).map((q) => q[1]).join(', a bit of ')}. <b>This one is not in the album.</b>`);
      };
      if (!slow) { while (k <= K) step(); show(); return end(); }
      top.clear(); say('Every dot asks the album: which photo fits what I can see?');
      const go = () => { step(); show(); if (k <= K) id = setTimeout(go, 60); else end(); };
      go();
    };
    slider(under, { label: 'It sees', min: 0, max: 4, step: 1, value: at, fmt: (k) => LAB[k] }, (k) => ((at = k), al && paint()));
    button(under, 'Draw another', () => { if (al) seed++, paint(true); });
    const off = later((a) => { al = SET.map((k) => face(a, k, n)); al.forEach((f, k) => T[k](f, n)); paint(); });
    return () => (off(), clearTimeout(id));
  },

  // ---------------------------------------------------------------- the small room
  'small-room': (el) => {
    const S = small(el), W = S ? 360 : 680, g = svg(el, W, S ? 604 : 372, 'Noise goes into the painter fifty times, comes out as a small clean list, and is unfolded into a big picture. All sizes are drawn to scale.'), under = row(el), more = row(el), say = note(el), F = [1, 4, 8, 16], SIZE = [256, 512, 1024];
    let al, f = 8, size = 512;
    const eps = roll(64 * 64, 3);
    const draw = () => {
      g.clear();
      const P = S ? 118 : 130, raw = size * size * 3, m = size / f, ch = f === 1 ? 3 : 4, vals = m * m * ch, z = P * Math.sqrt(vals / raw), dots = f === 1 ? 64 : f === 4 ? 32 : f === 8 ? 16 : 8;
      const box = (x, y, w, h, a, b, o = {}) => { g.rect(x, y, w, h, { fill: o.fill || '#fff', color: o.color || C.ink, w: 2, r: 10 }); g.text(x + w / 2, y + h / 2 + (b ? -3 : 5), a, { at: 'middle', bold: true, color: o.text }); if (b) g.text(x + w / 2, y + h / 2 + 15, b, { at: 'middle', size: 13, color: o.text || C.ink2 }); };
      const label = (x, y, a, n, k, at, c) => { g.text(x, y, a, { at, size: 13, bold: true, color: c }); g.text(x, y + 18, `${n} × ${n} × ${k}`, { at, size: 13, color: C.ink2 }); g.text(x, y + 36, comma(n * n * k), { at, size: 14, bold: true, color: c }); };
      const pic = (x, y, s, what, color) => { const t = tile(g, x, y, s, { color, w: 2.5 }); if (what === 'noise') t(eps.slice(0, dots * dots).map((v) => v / 2), dots); else if (al) t(face(al, FOX, what), what); };
      const loop = (x, y, r) => { g.path(`M${x - r} ${y}A${r} ${r} 0 1 1 ${x + r} ${y}`, { color: C.teal, w: 3 }); g.path(`M${x + r - 7} ${y - 4}h14l-7 11Z`, { fill: C.teal }); };
      if (!S) {
        const wide = [z, 116, z, 86, P], gap = (W - 12 - sum(wide)) / 4, X = wide.map((_, i) => 6 + sum(wide.slice(0, i)) + gap * i), cy = 208, go = (i) => g.arrow(X[i] + wide[i] + 4, cy, X[i + 1] - 4, cy, { color: C.muted, w: 2.5, head: Math.min(9, gap - 9) });
        box(X[1] - 32, 8, 180, 34, '“a fox in the snow”'), g.text(X[1] + 158, 30, 'your words, as arrows', { size: 13, color: C.ink2 });
        g.arrow(X[1] + 34, 44, X[1] + 34, cy - 45, { color: C.blue, w: 3 });
        loop(X[1] + 84, cy - 48, 20);
        g.text(X[1] + 84, cy - 76, '50 rounds', { size: 13, bold: true, color: C.teal, at: 'middle' });
        pic(X[0], cy - z / 2, z, 'noise', C.teal);
        box(X[1], cy - 40, 116, 80, 'the painter', 'cleans', { fill: C.teal, color: C.teal, text: '#fff' });
        pic(X[2], cy - z / 2, z, dots, C.teal);
        box(X[3], cy - 32, 86, 64, f === 1 ? 'nothing' : 'decoder', f === 1 ? 'to unfold' : 'once', f === 1 ? { color: C.line, text: C.muted } : {});
        pic(X[4], cy - P / 2, P, 64, C.ink);
        range(4, go);
        const ly = cy + Math.max(P / 2, 40) + 24;
        const lx = Math.max(48, X[0] + z / 2);
        label(lx, ly, 'dice', m, ch, 'middle', C.teal), label(X[2] + z / 2, ly, f === 1 ? 'clean' : 'clean and small', m, ch, 'middle', C.teal), label(X[4] + P / 2, ly, 'the picture', size, 3, 'middle', C.ink);
        g.text(W / 2, 362, 'Only in training: a photo goes through an encoder to get into the small room.', { at: 'middle', size: 13, color: C.muted });
      } else {
        const cx = 112, down = (a, b) => g.arrow(cx, a, cx, b, { color: C.muted, w: 2.5 }), zz = Math.max(z, 0);
        const y1 = 8 + P / 2, y2 = 152, y3 = y2 + 74 + 24 + P / 2, y4 = y3 + P / 2 + 20, y5 = y4 + 52 + 22;
        pic(cx - zz / 2, y1 - zz / 2, zz, 'noise', C.teal), label(190, y1 - 14, 'dice', m, ch, 'start', C.teal);
        down(y1 + zz / 2 + 5, y2 - 5);
        box(cx - 62, y2, 124, 70, 'the painter', 'cleans', { fill: C.teal, color: C.teal, text: '#fff' });
        g.path(`M${cx - 64} ${y2 + 54}h-14q-12 0 -12 -12v-14q0 -12 12 -12h6`, { color: C.teal, w: 3 }), g.path(`M${cx - 74} ${y2 + 9}v14l10 -7Z`, { fill: C.teal });
        g.text(8, y2 - 8, '50 rounds', { size: 13, bold: true, color: C.teal });
        g.text(212, y2 + 30, '“a fox in the snow”', { size: 14, bold: true }), g.arrow(208, y2 + 26, cx + 68, y2 + 26, { color: C.blue, w: 3 }), g.text(212, y2 + 48, 'your words', { size: 13, color: C.ink2 });
        down(y2 + 74, y3 - zz / 2 - 5);
        pic(cx - zz / 2, y3 - zz / 2, zz, dots, C.teal), label(190, y3 - 14, f === 1 ? 'clean' : 'clean and small', m, ch, 'start', C.teal);
        down(y3 + zz / 2 + 5, y4 - 4);
        box(cx - 62, y4, 124, 46, f === 1 ? 'nothing to unfold' : 'decoder, once', '', f === 1 ? { color: C.line, text: C.muted } : {});
        down(y4 + 50, y5 - 4);
        pic(cx - P / 2, y5, P, 64, C.ink), label(190, y5 + P / 2 - 14, 'the picture', size, 3, 'start', C.ink);
      }
      say(f === 1 ? `No squeeze: the painter works on all <b>${comma(raw)}</b> numbers, in every round.` : `The painter handles <b>${comma(vals)}</b> numbers instead of ${comma(raw)}. That’s ${comma(raw / vals)} times fewer.${f === 16 ? ' But squeezed this hard, fine details suffer.' : ''}`);
    };
    under.append(Object.assign(document.createElement('span'), { textContent: 'Picture' }));
    pick(under, SIZE.map((v) => `${v}`), (k) => ((size = SIZE[k]), draw()), 1);
    more.append(Object.assign(document.createElement('span'), { textContent: 'Squeeze' }));
    pick(more, ['none', '4 times', '8 times', '16 times'], (k) => ((f = F[k]), draw()), 2);
    draw();
    return later((a) => { al = a; draw(); });
  },

  // ---------------------------------------------------------------- films
  'u-shape': (el) => {
    const S = small(el), W = S ? 360 : 680, g = svg(el, W, S ? 366 : 420, 'A fox gets smaller on the way down and bigger on the way up. Bridges join pictures of the same size.'), under = row(el), say = note(el), Q = S ? [104, 74, 52, 36] : [150, 100, 66, 44], N = [128, 64, 32, 16], Y = S ? [30, 150, 240, 312] : [30, 196, 312, 366], pad = S ? [6, 32, 56, 0] : [40, 100, 150, 0];
    let al, bridge = 1;
    const draw = () => {
      g.clear();
      const f = N.map((n) => al && face(al, FOX, n)), wire = g.group(), dn = [], up = [];
      range(3, (i) => { const y = Y[i], q = Q[i]; dn.push([pad[i], y, q]), up.push([W - pad[i] - q, y, q]); });
      const low = [W / 2 - Q[3] / 2, Y[3], Q[3]];
      const put = ([x, y, q], px, n, o) => { const t = tile(g, x, y, q, o); if (px) t(px, n); };
      dn.forEach((p, i) => put(p, f[i], N[i], { color: C.ink, w: 1.5 }));
      put(low, f[3], N[3], { color: C.ink, w: 1.5 });
      up.forEach((p, i) => put(p, bridge ? f[i] : f[3], bridge ? N[i] : N[3], { color: bridge ? C.teal : C.red, w: 3, smooth: !bridge }));
      const c = { color: C.muted, w: 2.5, head: 9 }, mid = ([x, , q]) => x + q / 2;
      const road = [dn[0], dn[1], dn[2], low], back = [low, up[2], up[1], up[0]];
      range(2, (i) => { wire.arrow(mid(road[i]), road[i][1] + road[i][2] + 3, mid(road[i + 1]), road[i + 1][1] - 4, c), wire.arrow(mid(back[2 + i]), back[1 + i][1] - 3 + (i ? 0 : 0), mid(back[2 + i]), back[2 + i][1] + back[2 + i][2] + 5, c); });
      wire.arrow(dn[2][0] + Q[2] + 3, Y[2] + Q[2] - 6, low[0] - 5, low[1] + 10, c), wire.arrow(low[0] + Q[3] + 4, low[1] + 10, up[2][0] - 4, Y[2] + Q[2] - 6, c);
      dn.forEach((p, i) => { const a = p[0] + p[2] + 8, b = up[i][0] - 9, y = p[1] + p[2] / 2; if (bridge) wire.arrow(a, y, b, y, { color: C.teal, w: 3.5, dash: '8 6', head: 11 }); if (bridge && i === 0) wire.text((a + b) / 2, y - 12, S ? 'a bridge' : 'a bridge: a copy goes straight across', { at: 'middle', size: 13, bold: true, color: C.teal }); });
      g.text(dn[0][0], 18, 'going down', { bold: true }), g.text(up[0][0] + Q[0], 18, 'coming up', { bold: true, at: 'end' });
      if (!S) g.text(low[0] - 12, low[1] + 50, 'sees the whole fox', { size: 13, at: 'end', color: C.ink2 });
      say(bridge ? 'With bridges the details are still there on the way up. (Only the sizes are real here. A real U-Net works on what it sees at every stage.)' : 'Without bridges all it has is the tiny picture from the bottom, blown up. There is a fox, but look at the eyes and the fur: washed out.');
    };
    pick(under, ['with bridges', 'without bridges'], (k) => ((bridge = !k), draw()));
    draw();
    return later((a) => { al = a; draw(); });
  },

  'film-block': (el) => {
    const S = small(el), W = S ? 360 : 680, g = svg(el, W, S ? 596 : 372, 'Six frames of a film, each cut into patches. One patch looks at the others. Under them, the film that comes out.'), under = row(el), more = row(el), say = note(el), R = 5, K = 8;
    // One frame stands in space like a slide in a tray: across goes to the right and a little down.
    const a = S ? [9.6, 3.4] : [9.8, 3.6], b = S ? 21 : 24, at = (f) => (S ? [14 + (f % 3) * 116, 40 + Math.floor(f / 3) * 152] : [14 + f * 112, 42]);
    let sel = [2, 2, 3], all = true, sec = 5;
    const cell = (f, r, c, u = 0.5, v = 0.5) => { const [x, y] = at(f); return [x + (c + u) * a[0], y + (c + u) * a[1] + (r + v) * b]; };
    const dog = (x, y, s, o) => {
      const G = g.group({ transform: `translate(${x} ${y}) scale(${s * (o.flip ? -1 : 1)} ${s})` }), c = { color: o.fill, w: 4 };
      for (const [q, d] of [[-10, o.step], [-6, -o.step], [8, o.step], [12, -o.step]]) G.line(q, 4, q + d, 15, c);
      G.path(`M-13 -2q-7 -3 -8 -11`, { ...c, w: 3.5 });
      G.rect(-14, -6, 28, 13, { fill: o.fill, r: 6.5 });
      G.circle(17, -9, 7.5, { fill: o.fill }), G.rect(18, -9, 11, 6.5, { fill: o.fill, r: 3 }), G.circle(28.5, -7, 1.8);
      if (o.ear) G.path('M10 -14L12 -23L18 -15Z', { fill: o.dark }); else G.path('M11 -14q-6 3 -3 11q5 0 6 -9Z', { fill: o.dark });
      G.circle(19, -10.5, 1.3);
    };
    const draw = () => {
      g.clear();
      g.text(8, 16, all ? 'It looks at every patch of every frame' : 'It only sees its own frame', { bold: true });
      range(6, (f) => {
        range(R, (r) => range(K, (c) => {
          const me = f === sel[0] && r === sel[1] && c === sel[2], lit = all || f === sel[0], p = [cell(f, r, c, 0, 0), cell(f, r, c, 1, 0), cell(f, r, c, 1, 1), cell(f, r, c, 0, 1)];
          g.path(`M${p.map((q) => q.map((v) => v.toFixed(1)).join(' ')).join('L')}Z`, { fill: me ? C.teal : lit ? '#bfe5e0' : '#f4f4f5', color: lit ? '#fff' : '#dcdce0', w: 1 });
        }));
      });
      const o = cell(...sel);
      if (all) range(6, (f) => range(R, (r) => range(K, (c) => { if (f !== sel[0] || r !== sel[1] || c !== sel[2]) g.line(...o, ...cell(f, r, c), { color: C.teal, w: 0.7, opacity: 0.32 }); })));
      else range(R, (r) => range(K, (c) => g.line(...o, ...cell(sel[0], r, c), { color: C.teal, w: 0.7, opacity: 0.32 })));
      g.circle(...o, 4.5, { fill: '#fff' });
      range(6, (f) => { const [x, y] = at(f); over(g.text(x + 24, y + 1, `frame ${f + 1}`, { size: 12, color: C.muted })); });
      // What comes out: the same dog in every frame, or six dogs.
      const y0 = S ? 360 : 236, fw = S ? 108 : 104, fh = S ? 88 : 92;
      g.text(8, y0 - 12, all ? 'The film: one dog, running' : 'The film: six dogs that never met', { bold: true, color: all ? C.teal : C.red });
      range(6, (f) => {
        const x = S ? 8 + (f % 3) * 116 : 8 + f * 112, y = y0 + (S ? Math.floor(f / 3) * 102 : 0), X = all ? 22 + f * 9.6 : [66, 34, 58, 30, 70, 44][f];
        g.rect(x, y, fw, fh, { fill: '#dcebfa', r: 4 }), g.rect(x, y + fh * 0.42, fw, fh * 0.2, { fill: all ? '#8bbbe0' : ['#8bbbe0', '#6fa3c9', '#a5cfd6', '#8bbbe0', '#5f93b8', '#9cc6e4'][f], r: 0 }), g.rect(x, y + fh * 0.6, fw, fh * 0.4, { fill: all ? '#f1dfb8' : ['#f1dfb8', '#e3cfa0', '#f6ead0', '#d9c08c', '#f1dfb8', '#ead2b0'][f], r: 4 });
        dog(x + X, y + fh * 0.68, 0.92, all ? { fill: '#a3653a', dark: '#5f3719', ear: 0, step: f % 2 ? 4 : -4 } : { fill: ['#a3653a', '#3f3f46', '#e8d5b5', '#c98b4a', '#8a8a93', '#6b3f22'][f], dark: ['#5f3719', '#18181b', '#b08f5c', '#7a4c1d', '#52525b', '#2f1a0c'][f], ear: f % 2, step: [2, -4, 4, 0, -2, 3][f], flip: f === 1 || f === 4 });
        g.rect(x, y, fw, fh, { fill: 'none', color: C.faint, w: 1, r: 4 });
      });
      const L = 1 + 4 * sec, n = L * 45 * 80, pairs = all ? n * n : L * 3600 * 3600;
      g.text(8, S ? 578 : 360, `${sec} second${sec > 1 ? 's' : ''}: ${L} × 45 × 80 = ${comma(n)} patches`, { size: 14, mono: false });
      say(`${all ? 'All at once' : 'Frame by frame'}: <b>${pairs >= 1e9 ? `${num(pairs / 1e9, 1)} billion` : `${comma(pairs / 1e6)} million`}</b> pairs to compare in each layer. ${all ? 'It costs a lot, and the dog stays the same dog.' : 'Much cheaper. But no frame knows about the others.'}`);
    };
    pick(under, ['all at once', 'frame by frame'], (k) => ((all = !k), draw()));
    slider(more, { label: 'Seconds of film', min: 1, max: 10, step: 1, value: 5 }, (v) => ((sec = v), draw()));
    g.el.addEventListener('click', (e) => {
      const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(g.el.getScreenCTM().inverse());
      range(6, (f) => { const [x, y] = at(f), c = Math.floor((q.x - x) / a[0]), r = Math.floor((q.y - y - ((q.x - x) / a[0]) * a[1]) / b); if (c >= 0 && c < K && r >= 0 && r < R) (sel = [f, r, c]), draw(); });
    });
    g.el.style.cursor = 'pointer';
    draw();
  },

  // ---------------------------------------------------------------- in order, or all at once
  'two-makers': (el) => {
    const S = small(el), W = S ? 360 : 680, g = svg(el, W, S ? 352 : 330, 'A small picture of a boat is made twice. Left piece by piece, right all pieces at once out of noise.'), under = row(el), say = note(el), n = 10;
    // A sailing boat in four shades: 0 is dark, 3 is light.
    const BOAT = ['3333333333', '3333033333', '3332013333', '3322011333', '3222011133', '2222011113', '3333033333', '0000000003', '1000000011', '1111111111'].join('').split('').map((v) => -0.95 + (v * 1.9) / 3);
    const s = S ? 164 : 264, xs = S ? [6, 190] : [6, 410], y0 = S ? 44 : 32, c = s / n, e = roll(100, 12), sig = (p) => 4 * (0.02 / 4) ** p, SPOTS = [[23, 47, 66], [14, 52, 38], [35, 71, 29]];
    let p = 0.4, hurt = [], stop = () => {}, turn = 0;
    const draw = () => {
      g.clear();
      const done = Math.round(p * 100), k = Math.min(20, Math.round(p * 20)), sg = p >= 1 ? 0 : sig(p);
      g.text(xs[0], 16, 'In order', { bold: true }), g.text(xs[1], 16, 'All at once', { bold: true });
      if (S) g.text(xs[0], 34, `round ${done} of 100`, { size: 13, color: C.ink2 }), g.text(xs[1], 34, `round ${k} of 20`, { size: 13, color: C.ink2 });
      else g.text(xs[0] + s, 16, `round ${done} of 100`, { size: 14, color: C.ink2, at: 'end' }), g.text(xs[1] + s, 16, `round ${k} of 20`, { size: 14, color: C.ink2, at: 'end' });
      const live = hurt.filter((h) => p >= h.p), L = new Map(), Q = new Map();
      for (const h of live) for (const q of h.cells) {
        const l = q % Math.max(1, h.done); // on the left only a finished piece can be damaged
        if (h.done) L.set(l, -BOAT[l] + (Math.abs(BOAT[l]) < 0.5 ? 1 : 0));
        Q.set(q, [(BOAT[q] > 0 ? -2.2 : 2.2) * (p >= 1 && h.p < 0.95 ? 0 : sig(p) / sig(h.p)), h.p]);
      }
      let healed = 0;
      range(100, (i) => {
        const x = (i % n) * c, y = y0 + Math.floor(i / n) * c;
        g.rect(xs[0] + x, y, c, c, i < done ? { fill: grey(L.has(i) ? L.get(i) : BOAT[i]), r: 0, color: '#fff', w: 0.6 } : { fill: '#fbfbfc', r: 0, color: C.line, w: 1 });
        const err = Q.has(i) ? Q.get(i)[0] : 0;
        g.rect(xs[1] + x, y, c, c, { fill: grey((BOAT[i] + sg * e[i]) / Math.sqrt(1 + sg * sg) + err), r: 0, color: '#fff', w: 0.6 });
        if (Math.abs(err) < 0.1 && Q.has(i)) healed++;
      });
      for (const l of L.keys()) g.rect(xs[0] + (l % n) * c + 1, y0 + Math.floor(l / n) * c + 1, c - 2, c - 2, { fill: 'none', color: C.red, w: 3, r: 2 });
      for (const [q, [err]] of Q) g.rect(xs[1] + (q % n) * c + 1, y0 + Math.floor(q / n) * c + 1, c - 2, c - 2, { fill: 'none', color: Math.abs(err) < 0.1 ? C.teal : C.red, w: 3, r: 2, opacity: 1 });
      for (const x of xs) g.rect(x, y0, s, s, { fill: 'none', color: C.faint, w: 1.2, r: 0 });
      const q = S ? 7 : 8.4, tx = S ? 194 : 298, ty = S ? 262 : 120;
      BOAT.forEach((v, i) => g.rect(tx + (i % n) * q, ty + Math.floor(i / n) * q, q + 0.3, q + 0.3, { fill: grey(v), r: 0 }));
      g.rect(tx, ty, n * q, n * q, { fill: 'none', color: C.ink, w: 1.5, r: 0 });
      if (S) g.text(tx - 12, ty + 32, 'what it should be:', { size: 13, at: 'end', color: C.ink2 }), g.text(tx - 12, ty + 50, 'a boat', { size: 13, at: 'end', bold: true });
      else g.text(tx + 42, ty - 26, 'what it', { size: 13, at: 'middle', color: C.ink2 }), g.text(tx + 42, ty - 10, 'should be', { size: 13, at: 'middle', color: C.ink2 }), g.text(tx + 42, ty + 102, 'a boat', { size: 13, at: 'middle', bold: true });
      const ly = y0 + s + (S ? 24 : 26);
      if (Q.size) g.text(xs[0], ly, L.size ? `${L.size} wrong, for good` : 'nothing there yet', { size: 13, bold: true, color: L.size ? C.red : C.muted }), g.text(xs[1], ly, healed === Q.size ? 'all repaired' : `${Q.size - healed} still wrong`, { size: 13, bold: true, color: healed === Q.size ? C.teal : C.red });
      else g.text(xs[0], ly, 'what stands, stays', { size: 13, color: C.ink2 }), g.text(xs[1], ly, S ? 'improves every piece' : 'every round improves every piece', { size: 13, color: C.ink2 });
      say(!Q.size ? 'Same picture, two ways. Damage it halfway, then let it go on.' : p >= 1 ? (healed === Q.size ? 'The left one never looks back. The right one had rounds left, and used them.' : 'The damage came too late. The right one had no rounds left to repair it.') : 'Damaged. Now press Play, and watch the framed pieces.');
    };
    const bar = slider(under, { label: 'Progress', min: 0, max: 1, step: 0.01, value: p, fmt: (v) => `${Math.round(v * 100)}%` }, (v) => { p = v; hurt = hurt.filter((h) => h.p <= p); draw(); });
    button(under, 'Play', () => { stop(); const a = p >= 1 ? 0 : p; if (!a) hurt = []; stop = play(4500 * (1 - a), (_, k = 1) => bar.set(a + (1 - a) * k)); });
    button(under, 'Damage it', () => { stop(); hurt.push({ p, done: Math.round(p * 100), cells: SPOTS[turn++ % 3] }); draw(); });
    bar.el.querySelector('input').addEventListener('pointerdown', () => stop());
    draw();
    return () => stop();
  },

  // ---------------------------------------------------------------- the whole chapter
  'one-page': (el) => {
    const S = small(el), W = S ? 360 : 680, g = svg(el, W, S ? 722 : 400, 'The whole chapter as two rows of five pictures: how the machine is trained, and how it draws.'), under = row(el), say = note(el), n = 64, e = roll(n * n, 5), e2 = roll(n * n, 6);
    const PART = [
      ['a photo', 'Take a photo and squeeze it into the small room.', 'c9-latent', 'The small room'],
      ['ruin it', 'Some photo plus some noise, with square roots so that the size stays the same. One jump to any step.', 'c9-jump', 'A thousand steps in one jump'],
      ['the machine', 'It gets the ruined picture, the time and your words. Its knobs are the only thing that is learned.', 'c9-time', 'Tell it the time'],
      ['its guess', 'What does the noise in there look like? Whoever knows the noise knows the photo.', 'c9-objective', 'The exercise'],
      ['compare', 'The noise we kept minus the noise it guessed, squared. Then nudge the knobs downhill.', 'c9-objective', 'The exercise'],
      ['dice', 'One bell-curve roll for every number. All of the picture comes out of this.', 'c9-static', 'It starts with dice'],
      ['ask it twice', 'The same machine with the same knobs. Once with your words and once without.', 'c9-words', 'How your words get in'],
      ['the push', 'The answer without words, plus w times what your words changed.', 'c9-guide', 'Turn the whisper up'],
      ['a small step', 'Take away a bit of the guessed noise. Then ask again, about 50 times.', 'c9-ddim', 'Ten steps instead of a thousand'],
      ['a new picture', 'Unfold the small clean list into a big picture. Once.', 'c9-latent', 'The small room'],
    ];
    const bw = S ? 128 : 112, bh = S ? 104 : 118, at = (k) => (S ? [k < 5 ? 26 : 206, 52 + (k % 5) * 138] : [8 + (k % 5) * 138, (k < 5 ? 40 : 238)]), tiles = [], base = g.group(), marks = g.group(), I = S ? 68 : 80;
    let sel = 3;
    const wire = () => {
      base.text(S ? 8 : 8, 22, S ? 'In training' : 'In training, millions of times', { bold: true, size: 15 }), base.text(S ? 200 : 8, S ? 22 : 220, S ? 'When you use it' : 'When you use it', { bold: true, size: 15, color: C.blue });
      const c = { color: C.muted, w: 2.5, head: 9 };
      range(10, (k) => {
        const [x, y] = at(k), cx = x + bw / 2;
        base.rect(x, y, bw, bh, { fill: '#fff', color: C.line, w: 1.5, r: 10 });
        base.text(cx, y + bh - 11, PART[k][0], { at: 'middle', size: 14, bold: true });
        if (k % 5 < 4) { if (S) base.arrow(cx, y + bh + 4, cx, y + bh + 31, c); else base.arrow(x + bw + 3, y + bh / 2, x + bw + 24, y + bh / 2, c); }
      });
      // The two loops: nudge the knobs, and do it again.
      const [ax, ay] = at(4), [bx, by] = at(2), [dx, dy] = at(8), [ex, ey] = at(6);
      if (S) {
        base.path(`M${ax} ${ay + 40}H12V${by + 52}H${bx - 8}`, { color: C.teal, w: 2.5 }), base.path(`M${bx - 10} ${by + 46}v12l9 -6Z`, { fill: C.teal });
        base.path(`M${dx + bw} ${dy + 40}H${dx + bw + 14}V${ey + 52}H${ex + bw + 8}`, { color: C.teal, w: 2.5 }), base.path(`M${ex + bw + 10} ${ey + 46}v12l-9 -6Z`, { fill: C.teal });
        for (const [x, y, t, w] of [[12, (ay + by) / 2 + 46, 'nudge the knobs', 104], [dx + bw + 14, (dy + ey) / 2 + 46, 'about 50 times', 98]]) {
          base.rect(x - 8, y - w / 2, 16, w, { fill: '#fff', r: 0 });
          base.text(0, 0, t, { size: 12, color: C.teal, bold: true, at: 'middle' }).setAttribute('transform', `translate(${x + 4} ${y}) rotate(-90)`);
        }
      } else {
        base.path(`M${ax + bw / 2} ${ay + bh}v14H${bx + bw / 2 + 20}v-6`, { color: C.teal, w: 2.5 }), base.path(`M${bx + bw / 2 + 14} ${by + bh + 11}h12l-6 -9Z`, { fill: C.teal });
        base.rect((ax + bx + bw) / 2 - 50, ay + bh + 6, 120, 16, { fill: '#fff' });
        over(base.text((ax + bx + bw) / 2 + 10, ay + bh + 19, 'nudge the knobs', { at: 'middle', size: 13, color: C.teal, bold: true }));
        base.path(`M${dx + bw / 2} ${dy + bh}v14H${ex + bw / 2}v-6`, { color: C.teal, w: 2.5 }), base.path(`M${ex + bw / 2 - 6} ${ey + bh + 11}h12l-6 -9Z`, { fill: C.teal });
        base.rect((dx + ex + bw) / 2 - 56, dy + bh + 6, 112, 16, { fill: '#fff' });
        over(base.text((dx + ex + bw) / 2, dy + bh + 19, 'about 50 times', { at: 'middle', size: 13, color: C.teal, bold: true }));
      }
      const machine = (k) => { const [x, y] = at(k), cx = x + bw / 2, cy = y + 10 + I / 2, L = [[-26, [-20, 0, 20]], [0, [-27, -9, 9, 27]], [26, [-20, 0, 20]]]; L.slice(0, 2).forEach(([p, A], i) => A.forEach((a) => L[i + 1][1].forEach((b) => base.line(cx + p, cy + a * I / 80, cx + L[i + 1][0], cy + b * I / 80, { color: C.tealSoft, w: 1 })))); L.forEach(([p, A]) => A.forEach((a) => base.circle(cx + p, cy + a * I / 80, 5, { fill: C.teal }))); };
      machine(2), machine(6);
      const [px, py] = at(7), ox = px + bw / 2 - 26, oy = py + I;
      base.arrow(ox, oy, ox + 56, oy - 14, { color: C.muted, w: 3 }), base.arrow(ox, oy, ox + 44, oy - 32, { color: C.blue, w: 3 }), base.arrow(ox, oy, ox + 20, oy - 64, { color: C.teal, w: 5, head: 13 });
      const [qx, qy] = at(4), w = I * 0.52;
      tiles.push([tile(base, qx + bw / 2 - w - 9, qy + 28, w), e], [tile(base, qx + bw / 2 + 9, qy + 28, w), e.map((v, i) => 0.8 * v + 0.6 * e2[i])]);
      base.text(qx + bw / 2, qy + 28 + w / 2 + 5, '−', { at: 'middle', size: 17, bold: true });
      const pic = (k, px2) => { const [x, y] = at(k); tiles.push([tile(base, x + bw / 2 - I / 2, y + 10, I), px2]); };
      return pic;
    };
    const pic = wire();
    pic(3, e.map((v, i) => 0.8 * v + 0.6 * e2[i])), pic(5, e2);
    tiles.forEach(([t, px]) => t(px.map((v) => v / 2), n));
    const choose = (k) => {
      sel = k;
      marks.clear();
      const [x, y] = at(k), [title, text, id, page] = PART[k];
      marks.rect(x - 2, y - 2, bw + 4, bh + 4, { fill: 'none', color: C.teal, w: 4, r: 12 });
      say(`<b>${title[0].toUpperCase()}${title.slice(1)}.</b> ${text} We built it on <a class="b-ref" data-sec="${id}">${page}</a>.`);
    };
    button(under, '← Part before', () => choose((sel + 9) % 10));
    button(under, 'Next part →', () => choose((sel + 1) % 10));
    g.el.addEventListener('click', (ev) => { const q = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(g.el.getScreenCTM().inverse()); range(10, (k) => { const [x, y] = at(k); if (q.x > x && q.x < x + bw && q.y > y && q.y < y + bh) choose(k); }); });
    g.el.style.cursor = 'pointer';
    choose(3);
    return later((al) => {
      const fox = face(al, FOX, n), husky = face(al, 7, n), put = (k, px) => { const [x, y] = at(k); tile(base, x + bw / 2 - I / 2, y + 10, I)(px, n); };
      put(0, fox), put(1, fox.map((v, i) => (0.72 * v + 0.69 * e[i]) / 1.35)), put(8, husky.map((v, i) => (0.8 * v + 0.6 * e2[i]) / 1.3)), put(9, husky);
    });
  },
};
