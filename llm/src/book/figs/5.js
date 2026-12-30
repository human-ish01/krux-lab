// The pictures of chapter 5. Everything is worked out here from the formulas on the page, unless the page says who measured it.
import { axes, button, C, dice, html, node, note, pick, play, row, shade, slider, small, svg } from '../kit.js';
import { pic } from '../../eye/index.js';

// ---------- shared by many pictures ----------
const T = (n) => Array.from({ length: n }, (_, i) => i);
const table = (h, w, f) => T(h).map((y) => T(w).map((x) => f(x, y)));
const big = (n) => Math.round(n).toLocaleString('en-US');
const min = (v) => String(v).replace('-', '−');
const sum = (a) => a.reduce((s, v) => s + v, 0);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const grey = (v) => `rgb(${T(3).map(() => Math.round(clamp(v, 0, 1) * 255)).join()})`;

// An empty drawing: 680 units wide, or 360 on a phone.
function paper(el, h, hs, label) {
  const S = small(el), W = S ? 360 : 680, H = S ? hs : h;
  return { S, W, H, g: svg(el, W, H, label) };
}
// A grid of squares with a number in each. o.cell(v, x, y) returns { fill, color, bold, text, edge }.
function grid(g, x, y, M, s, o = {}) {
  M.forEach((r, j) => r.forEach((v, i) => {
    const c = o.cell?.(v, i, j) || {}, X = x + i * s, Y = y + j * s;
    g.rect(X + 1, Y + 1, s - 2, s - 2, { r: Math.min(5, s / 7), fill: c.fill || C.wash, color: c.edge, w: c.edge && 2 });
    const t = c.text ?? (o.words === false ? '' : min(v));
    if (t !== '') g.text(X + s / 2, Y + s / 2 + (o.size || 15) * 0.35, t, { at: 'middle', size: o.size || 15, mono: true, color: c.color, bold: c.bold });
  }));
}
const frame = (g, x, y, w, h, color = C.teal, o = {}) => g.path(`M${x} ${y}h${w}v${h}h${-w}Z`, { color, w: 3, ...o });
// A small photo made of dots. f(x, y) returns [red, green, blue], 0 to 255.
function dots(w, h, f) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const k = c.getContext('2d'), d = k.createImageData(w, h);
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) d.data.set([...f(x, y), 255], i);
  k.putImageData(d, 0, 0);
  return c.toDataURL();
}
const image = (g, href, x, y, w, h = w, o = {}) => g.add('image', { href, x, y, width: w, height: h, preserveAspectRatio: 'none', style: o.soft ? null : 'image-rendering:pixelated', opacity: o.opacity });
const shadeRGB = (t) => shade(t).match(/\d+/g).map(Number);
const on = (t) => (t > 0.45 ? '#fff' : C.ink);
// White around the letters, for words that stand on lines.
const halo = (n, color = '#fff') => { for (const [k, v] of Object.entries({ 'paint-order': 'stroke', stroke: color, 'stroke-width': 5, 'stroke-linejoin': 'round' })) n.setAttribute(k, v); return n; };
// An on/off button.
function toggle(el, label, start, f) {
  const w = html('div', 'b-pick');
  let is = start;
  el.append(w);
  const b = button(w, label, () => (b.setAttribute('aria-pressed', (is = !is)), f(is)));
  b.setAttribute('aria-pressed', is);
  return b;
}
// Drag things in a drawing. hit(x, y) returns what is under the finger (or null), move(it, x, y) moves it.
function drag(g, hit, move) {
  const s = g.el, at = (e) => { const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(s.getScreenCTM().inverse()); return [q.x, q.y]; };
  let it = null;
  s.style.userSelect = s.style.webkitUserSelect = 'none';
  s.addEventListener('pointerdown', (e) => {
    if ((it = hit(...at(e))) == null) return;
    s.setPointerCapture(e.pointerId);
    move(it, ...at(e));
  });
  s.addEventListener('pointermove', (e) => {
    if (it != null) move(it, ...at(e));
    else s.style.cursor = hit(...at(e)) != null ? 'grab' : '';
  });
  for (const k of ['pointerup', 'pointercancel']) s.addEventListener(k, () => (it = null));
  // The page may scroll, except when the finger is on something that moves.
  s.addEventListener('touchstart', (e) => hit(...at(e.touches[0])) != null && e.preventDefault(), { passive: false });
}
// Arrow keys on a drawing. The book turns its pages with the same keys, and leaves them alone inside anything "contenteditable".
function keys(g, f) {
  const s = g.el, on = (e) => {
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (d && document.activeElement === s) e.preventDefault(), (s.style.outline = `2px solid ${C.teal}`), f(...d);
  };
  // A finger or a mouse needs no ring around the drawing, the keyboard does.
  s.addEventListener('pointerdown', () => (s.style.outline = 'none'));
  s.setAttribute('tabindex', 0);
  s.setAttribute('contenteditable', 'false');
  addEventListener('keydown', on, true);
  return () => removeEventListener('keydown', on, true);
}
// Something that can be tapped or reached with the keyboard.
function tap(n, label, f) {
  n.setAttribute('role', 'button');
  n.setAttribute('tabindex', 0);
  n.setAttribute('aria-label', label);
  n.style.cursor = 'pointer';
  n.onclick = f;
  n.onkeydown = (e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), f());
  return n;
}
const pill = (g, x, y, t, o = {}) => {
  const w = o.w || t.length * 7.2 + 18;
  g.rect(x - w / 2, y - 12, w, 24, { r: 12, fill: o.fill || C.wash });
  return g.text(x, y + 4.5, t, { at: 'middle', size: 13, bold: true, color: o.color || C.ink2 });
};
const slide = (p, w, b = 0) => table(p.length - w.length + 1, p[0].length - w[0].length + 1, (x, y) => b + sum(w.flatMap((r, j) => r.map((k, i) => k * p[y + j][x + i]))));

// The cat of this chapter: 16 by 16 dots. Only the left half is stored, because a cat has two of everything.
const CAT = ['........', '.oo.....', '.ooo....', '.opoo...', '.oppoooo', '.ooooodo', '.ooooodo', '.oooggoo', '.dooogko', '.oooooop', '.doooowp', '..oowwwk', '..ooowkw', '...oooww', '.....ooo', '........'].map((r) => r + [...r].reverse().join(''));
const PAINT = { '.': [36, 48, 92], o: [200, 120, 40], d: [150, 80, 25], g: [60, 170, 80], k: [25, 20, 25], p: [235, 130, 140], w: [250, 235, 215] };
const catDot = (x, y) => PAINT[CAT[y]?.[x] || '.'];
const catGrey = (x, y) => sum(catDot(x, y)) / 3;
const catEdge = (x, y) => Math.hypot(catGrey(x + 1, y) - catGrey(x - 1, y), catGrey(x, y + 1) - catGrey(x, y - 1));

// ---------- a boat, for the pages about cutting photos ----------
function boat(side) {
  const c = document.createElement('canvas');
  c.width = c.height = side;
  const k = c.getContext('2d', { willReadFrequently: true }), r = dice(5);
  k.scale(side / 256, side / 256);
  const fill = (color, f) => { k.fillStyle = color; k.beginPath(); f(); k.fill(); }, poly = (...p) => () => p.forEach(([x, y], i) => k[i ? 'lineTo' : 'moveTo'](x, y));
  const sky = k.createRadialGradient(196, 52, 8, 196, 52, 240);
  [[0, '#fff3c9'], [0.25, '#fbd9a5'], [0.6, '#a9d3e6'], [1, '#6fb0d6']].forEach(([t, v]) => sky.addColorStop(t, v));
  k.fillStyle = sky;
  k.fillRect(0, 0, 256, 164);
  fill('#ffc83d', () => k.arc(196, 52, 22, 0, 7));
  fill('#ffffffd0', () => [[52, 46, 15], [70, 38, 19], [90, 47, 14]].forEach(([x, y, q]) => (k.moveTo(x + q, y), k.arc(x, y, q, 0, 7))));
  fill('#5f8f6b', () => (k.moveTo(170, 164), k.quadraticCurveTo(205, 132, 256, 140), k.lineTo(256, 164)));
  const sea = k.createLinearGradient(0, 160, 60, 256);
  sea.addColorStop(0, '#3f8fb5');
  sea.addColorStop(1, '#1c4f78');
  k.fillStyle = sea;
  k.fillRect(0, 162, 256, 94);
  k.strokeStyle = '#ffffff66';
  k.lineWidth = 2;
  for (let i = 0; i < 46; i++) {
    const x = r() * 250, y = 170 + r() * 82, w = 5 + r() * 13;
    k.beginPath();
    k.moveTo(x, y);
    k.quadraticCurveTo(x + w / 2, y - 3, x + w, y);
    k.stroke();
  }
  fill('#ffffff', poly([98, 62], [98, 176], [36, 176]));
  fill('#dc4b3e', poly([106, 78], [106, 176], [150, 176]));
  fill('#5b3a22', () => k.rect(99, 54, 5, 130));
  fill('#7a4a28', () => (k.moveTo(28, 184), k.lineTo(164, 184), k.quadraticCurveTo(150, 214, 126, 214), k.lineTo(62, 214), k.quadraticCurveTo(38, 212, 28, 184)));
  fill('#f3e3c7', () => k.rect(31, 188, 130, 4));
  return c;
}

// Little drawings for the map of meaning, about 30 units wide, around (0, 0).
function thing(g, name, x, y, k = 1) {
  const q = g.group({ transform: `translate(${x} ${y}) scale(${k})` }), wheel = (cx, cy, r) => q.circle(cx, cy, r, { fill: '#fff', color: C.ink, w: 2.5 }), eyes = () => (q.circle(-5, 0, 1.8), q.circle(5, 0, 1.8), q.path('M-2.5 5h5l-2.5 3Z', { fill: C.ink }));
  const head = (fill, ears) => (q.path(ears, { fill, color: C.ink, w: 1.6 }), q.circle(0, 1, 12.5, { fill, color: C.ink, w: 1.6 }));
  const horse = () => (q.path('M-11 3v12M-6 4v11M6 4v11M10 3v12', { w: 3, color: '#7a4a28' }), q.path('M-14 -4Q-6 -7 4 -5L9 -16L12 -13L19 -7L16 -3L12 -5L12 5Q0 8 -12 5Z', { fill: '#7a4a28' }), q.path('M-13 -3q-5 3 -4 11', { w: 2.5, color: '#4a2c17' }));
  ({
    cat: () => (head('#fff', 'M-12 -2L-11 -16L-3 -10ZM12 -2L11 -16L3 -10Z'), eyes(), q.path('M-8 6l-9 -2M-8 8l-9 2M8 6l9 -2M8 8l9 2', { w: 1.2 })),
    tiger: () => (q.circle(-9, -9, 5, { fill: C.amber, color: C.ink, w: 1.6 }), q.circle(9, -9, 5, { fill: C.amber, color: C.ink, w: 1.6 }), head(C.amber, 'M0 0'), eyes(), q.path('M0 -11v6M-4 -10v4M4 -10v4M-12 3h5M-11 7h4M12 3h-5M11 7h-4', { w: 1.8 })),
    dog: () => (head('#d9b48a', 'M0 0'), q.path('M-9 -10Q-19 -8 -15 8Q-10 6 -8 -4ZM9 -10Q19 -8 15 8Q10 6 8 -4Z', { fill: '#8a5a33', color: C.ink, w: 1.6 }), eyes()),
    horse,
    lorry: () => (q.rect(-19, -13, 23, 20, { r: 2, fill: C.blue }), q.path('M6 -6h7l6 7v6h-13Z', { fill: C.blueSoft, color: C.blue, w: 1.6 }), wheel(-11, 9, 4.5), wheel(11, 9, 4.5)),
    car: () => (q.path('M-18 5v-6l6 -2l5 -7h11l6 7l8 2v6Z', { fill: C.red }), q.path('M-6 -3l3 -5h6l4 5Z', { fill: '#fff' }), wheel(-10, 6, 4.5), wheel(10, 6, 4.5)),
    bicycle: () => (wheel(-10, 5, 7), wheel(10, 5, 7), q.path('M-10 5L-4 -6H7L10 5M-4 -6L2 5H-10M2 5L7 -6M7 -6l-1 -5h4M-7 -7h6', { w: 2 })),
    'horse cart': () => (horse(), q.path('M-34 -6h17l-2 13h-13Z', { fill: '#b98a5b', color: C.ink, w: 1.4 }), q.line(-18, 0, -8, 0, { w: 2 }), wheel(-25, 9, 6)),
  })[name]();
  return q;
}

export default {
  'c5-two-roads': (el) => {
    const { S, W, g } = paper(el, 268, 470, 'Five steps from a photo to the word cat, first with steps written by people, then with learned steps.');
    const under = row(el), s = S ? 66 : 112, r = dice(3);
    const cat = dots(16, 16, catDot), edge = dots(16, 16, (x, y) => shadeRGB(catEdge(x, y) / 230));
    const count = table(4, 4, (a, b) => sum(T(16).map((k) => catEdge(a * 4 + (k % 4), b * 4 + (k >> 2)))) / 1700);
    // What each step hands on. The old road's little pictures are the real edges of this very cat, and their real counts.
    const sheets = (n, q) => (g, x, y) => T(n).reverse().forEach((k) => g.rect(x + s / 2 - q / 2 + (k - (n - 1) / 2) * s * 0.07, y + s / 2 - q / 2 - (k - (n - 1) / 2) * s * 0.07, q, q, { r: 3, fill: k ? C.tealSoft : C.teal, color: '#fff', w: 1.5 }));
    const list = (n, color) => (g, x, y) => T(n).forEach((k) => g.rect(x + s / 2 - s * 0.11, y + s * 0.05 + (k * s * 0.9) / n, s * 0.22, (s * 0.9) / n - 1.5, { r: 1.5, fill: color(k) }));
    const word = (g, x, y) => g.text(x + s / 2, y + s * 0.6, '“cat”', { at: 'middle', bold: true, size: S ? 20 : 30, color: C.teal });
    const ROADS = [
      [['find the', 'edges', (g, x, y) => image(g, edge, x, y, s)], ['count them', 'in squares', (g, x, y) => grid(g, x, y, count, s / 4, { words: false, cell: (v) => ({ fill: shade(v) }) })], ['make a', 'list', list(16, (k) => shade(count[k >> 2][k & 3]))], ['choose', 'a word', word]],
      [['layer 1', '', sheets(3, s * 0.72)], ['layers', '2 to 5', sheets(8, s * 0.42)], ['layers', '6 and 7', list(16, (() => { const v = T(16).map(() => r()); return (k) => shade(v[k]); })())], ['layer 8:', 'choose a word', word]],
    ];
    let stop = () => {};
    const draw = (road, seen = 5) => {
      g.clear();
      const place = (k) => (S ? [6, 6 + k * 84] : [k * 142, 8]);
      image(g, cat, ...place(0), s);
      S ? (g.text(86, 36, 'a photo', { bold: true }), g.text(86, 55, '150,528 numbers', { size: 13, color: C.ink2 })) : (g.text(s / 2, 144, 'a photo', { at: 'middle', bold: true }), g.text(s / 2, 163, '150,528 numbers', { at: 'middle', size: 13, color: C.ink2 }));
      ROADS[road].forEach(([a, b, art], i) => {
        if (i + 1 >= seen) return;
        const [x, y] = place(i + 1), learned = road || i === 3;
        S ? g.arrow(x + s / 2, y - 16, x + s / 2, y - 3, { color: C.faint, head: 7 }) : g.arrow(x - 26, y + s / 2, x - 6, y + s / 2, { color: C.faint, head: 8 });
        g.rect(x, y, s, s, { fill: C.wash, r: 6 });
        art(g, x, y);
        S ? g.text(86, y + (b ? 30 : 38), `${a} ${b}`, { bold: true }) : (g.text(x + s / 2, 144, a, { at: 'middle', bold: true }), g.text(x + s / 2, 163, b, { at: 'middle', bold: true }));
        pill(g, S ? 300 : x + s / 2, S ? y + 32 : 190, learned ? 'learned' : 'by hand', { fill: learned ? C.teal : C.line, color: learned ? '#fff' : C.ink2 });
      });
      g.text(S ? 180 : W / 2, S ? 452 : 248, road ? 'Learned: 4 steps of 4' : 'Learned: 1 step of 4', { at: 'middle', size: 21, bold: true, color: road ? C.teal : C.ink });
    };
    pick(under, ['The old road', 'The new road'], (k) => (stop(), (stop = play(700, (t) => draw(k, 2 + Math.floor(t * 3.01))))));
    draw(0);
    return () => stop();
  },

  'c5-pixel-grid': (el) => {
    const { S, W, g } = paper(el, 330, 640, 'A cat of 16 by 16 dots, and five by five of its dots shown large with their numbers.');
    const modes = row(el), more = row(el), say = note(el), s = S ? 18 : 19, z = S ? 58 : 60, px = S ? 36 : 4, py = S ? 4 : 13, zx = S ? 35 : 372, zy = S ? 334 : 15;
    let at = [5, 7], mode = 0, shift = 0, moved = '';
    const dot = (x, y) => (x < 0 || y < 0 || x > 15 || y > 15 ? null : catDot(x - shift, y)), light = (c) => c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11 > 125;
    const show = (c) => (mode ? T(3).map(() => c[mode - 1]) : c);
    const draw = () => {
      g.clear();
      image(g, dots(16, 16, (x, y) => show(dot(x, y))), px, py, s * 16);
      const [ax, ay] = at, fx = px + (ax - 2) * s, fy = py + (ay - 2) * s;
      for (const [a, b] of S ? [[fx, zx], [fx + 5 * s, zx + 5 * z]] : [[fy, zy], [fy + 5 * s, zy + 5 * z]]) S ? g.line(a, fy + 5 * s, b, zy, { color: C.teal, w: 1, dash: '3 4' }) : g.line(fx + 5 * s, a, zx, b, { color: C.teal, w: 1, dash: '3 4' });
      frame(g, fx, fy, 5 * s, 5 * s, C.teal);
      for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) {
        const c = dot(ax + i - 2, ay + j - 2), X = zx + i * z, Y = zy + j * z, mid = i === 2 && j === 2;
        g.rect(X + 1, Y + 1, z - 2, z - 2, { r: 5, fill: c ? `rgb(${show(c)})` : C.wash });
        if (!c) continue;
        const color = light(show(c)) ? C.ink : '#fff';
        if (mode) g.text(X + z / 2, Y + z / 2 + 5, c[mode - 1], { at: 'middle', mono: true, size: 15, color, bold: mid });
        else if (mid) c.forEach((v, k) => g.text(X + z / 2, Y + 18 + k * 17, `${'RGB'[k]} ${v}`, { at: 'middle', mono: true, size: 13.5, color, bold: true }));
        if (mid) frame(g, X, Y, z, z, C.teal, { w: 4 });
      }
      const c = dot(ax, ay);
      say(moved || `Dot across ${ax}, down ${ay}: red <b>${c[0]}</b>, green <b>${c[1]}</b>, blue <b>${c[2]}</b>`);
    };
    const go = (x, y) => (moved = '', (at = [clamp(Math.floor((x - px) / s), 0, 15), clamp(Math.floor((y - py) / s), 0, 15)]), draw());
    g.el.addEventListener('pointermove', (e) => {
      const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(g.el.getScreenCTM().inverse());
      if (e.pointerType === 'mouse' && q.x > px && q.y > py && q.x < px + s * 16 && q.y < py + s * 16) go(q.x, q.y);
    });
    drag(g, (x, y) => (x > px && y > py && x < px + s * 16 && y < py + s * 16 ? 1 : null), (_, x, y) => go(x, y));
    pick(modes, ['All three', 'Red only', 'Green only', 'Blue only'], (k) => ((mode = k), (moved = ''), draw()));
    const b = button(more, 'Move the cat one dot right', () => {
      const before = table(16, 16, dot).flat(2);
      shift = shift ? 0 : 1;
      const n = table(16, 16, dot).flat(2).filter((v, i) => v !== before[i]).length;
      b.textContent = shift ? 'Move it back' : 'Move the cat one dot right';
      moved = `Same cat, one dot further. <b>${n} of the 768 numbers</b> changed.`;
      draw();
    });
    const off = keys(g, (dx, dy) => ((moved = ''), (at = [clamp(at[0] + dx, 0, 15), clamp(at[1] + dy, 0, 15)]), draw()));
    draw();
    return off;
  },

  'c5-arrow-count': (el) => {
    const { S, g } = paper(el, 300, 590, 'A grey patch with one edge and an arrow on every dot. Beside it, eight bars add up the lengths of the arrows by direction.');
    const under = row(el), say = note(el), s = S ? 27 : 29, px = S ? 45 : 2, py = 4, bx = S ? 112 : 432, by = S ? 306 : 8, bw = S ? 190 : 190, NAMES = ['right', 'down-right', 'down', 'down-left', 'left', 'up-left', 'up', 'up-right'];
    const top0 = 3300;
    let turn = 0, off = 0, light = 30, last = 'Turn the edge.', old;
    const count = () => {
      const a = (turn * Math.PI) / 180, p = table(10, 10, (x, y) => light + 160 / (1 + Math.exp(-((x - 4.5) * Math.cos(a) + (y - 4.5) * Math.sin(a) - off) / 0.8)));
      const arrows = table(8, 8, (i, j) => { const x = i + 1, y = j + 1; return { x, y, gx: p[y][x + 1] - p[y][x - 1], gy: p[y + 1][x] - p[y - 1][x] }; }).flat().map((v) => ({ ...v, m: Math.hypot(v.gx, v.gy) }));
      const bars = T(8).map(() => 0);
      for (const v of arrows) bars[(Math.round(Math.atan2(v.gy, v.gx) / (Math.PI / 4)) + 8) % 8] += v.m;
      return { p, arrows, bars };
    };
    const draw = () => {
      g.clear();
      const { p, arrows, bars } = count(), long = Math.max(...arrows.map((v) => v.m)), top = Math.max(...bars);
      p.forEach((r, y) => r.forEach((v, x) => g.rect(px + x * s, py + y * s, s + 0.5, s + 0.5, { r: 0, fill: grey(v / 255) })));
      for (const v of arrows) {
        if (v.m < long * 0.05) continue;
        const k = (s * 0.95) / long / 2, cx = px + (v.x + 0.5) * s, cy = py + (v.y + 0.5) * s, q = [cx - v.gx * k, cy - v.gy * k, cx + v.gx * k, cy + v.gy * k], head = 4 + (5 * v.m) / long;
        g.line(...q, { color: '#fff', w: 6 });
        g.arrow(...q, { color: C.teal, w: 2.5, head });
      }
      NAMES.forEach((n, k) => {
        const y = by + k * 35, best = bars[k] === top, a = (k * Math.PI) / 4, cx = bx - 98, cy = y + 13;
        g.arrow(cx - Math.cos(a) * 8, cy - Math.sin(a) * 8, cx + Math.cos(a) * 8, cy + Math.sin(a) * 8, { color: best ? C.teal : C.muted, head: 7 });
        g.text(bx - 82, y + 18, n, { size: 13.5, bold: best, color: best ? C.teal : C.ink2 });
        g.line(bx, y, bx, y + 26, { color: C.line, w: 2 });
        if (bars[k] > 1) g.rect(bx + 2, y + 2, (bars[k] / top0) * bw, 22, { r: 4, fill: best ? C.teal : '#c4c4cc' });
        g.text(bx + 8 + (bars[k] / top0) * bw, y + 18, big(bars[k]), { size: 13, mono: true, color: C.ink2 });
      });
      const same = old && bars.every((v, k) => Math.abs(v - old[k]) < 1);
      say(`Most arrows point: <b>${NAMES[bars.indexOf(top)]}</b>. ${old ? (same && last.startsWith('Light') ? `${last} <b>The bars did not move.</b>` : last) : ''}`);
      old = bars;
    };
    slider(under, { label: 'Turn the edge', min: 0, max: 345, step: 15, value: 0, fmt: (v) => `${v}°` }, (v) => ((turn = v), (last = 'You turned the edge, and the arrows moved to other boxes.'), draw()));
    slider(under, { label: 'Move the edge', min: -2, max: 2, step: 0.5, value: 0, fmt: (v) => min(v) }, (v) => ((off = v), (last = 'You moved the edge. The same bar is still the tallest.'), draw()));
    slider(under, { label: 'Light', min: 0, max: 90, step: 10, value: 30 }, (v) => ((last = `Light changed by ${v > light ? '+' : ''}${min(v - light)}.`), (light = v), draw()));
    draw();
  },

  'c5-knob-count': (el) => {
    const { S, g } = paper(el, 420, 510, 'Three ways to wire three switches to a photo, with the number of knobs of each.');
    const under = row(el), say = note(el), step = S ? 170 : 142;
    const at = [[1, 1], [6, 3], [3, 6]], look = [[C.teal, null], [C.blue, '6 4'], [C.amber, '1.5 4.5']];
    const draw = (n) => {
      g.clear();
      const m = Math.floor((n + 4 - 11) / 4) + 1;
      [['See everything', 'Every switch is wired to every dot.', m * m * (n * n * 3 + 1)], ['Look near', 'A small square each, with its own knobs.', m * m * 364], ['Look near and share', 'The same knobs for every square.', 364]].forEach(([name, line, knobs], k) => {
        const y = 4 + k * step, d = S ? 10.5 : 12.5, Y = y + (S ? 34 : 4), X = 4, sx = X + 9 * d + (S ? 50 : 78), tx = S ? 178 : 246, best = k === 2;
        if (k) g.line(0, y - 8, S ? 360 : 680, y - 8, { color: C.line, w: 1 });
        T(3).forEach((q) => {
          const sy = Y + (1.5 + 3 * q) * d, all = k ? T(9).map((i) => [at[q][0] + (i % 3), at[q][1] + ((i / 3) | 0)]) : T(81).map((i) => [i % 9, (i / 9) | 0]);
          for (const [i, j] of all) g.line(X + (i + 0.5) * d, Y + (j + 0.5) * d, sx, sy, k ? { color: best ? C.teal : look[q][0], dash: best ? null : look[q][1], w: 1.5 } : { color: C.faint, w: 0.6, opacity: 0.55 });
        });
        for (let i = 0; i < 81; i++) g.circle(X + ((i % 9) + 0.5) * d, Y + (((i / 9) | 0) + 0.5) * d, S ? 2.4 : 2.8, { fill: C.faint });
        T(3).forEach((q) => {
          const sy = Y + (1.5 + 3 * q) * d, color = !k ? C.muted : best ? C.teal : look[q][0];
          if (k) T(9).forEach((i) => g.circle(X + (at[q][0] + (i % 3) + 0.5) * d, Y + (at[q][1] + ((i / 3) | 0) + 0.5) * d, S ? 3.4 : 4, { fill: color }));
          g.circle(sx, sy, S ? 9 : 11, { fill: '#fff', color, w: 3 });
        });
        g.text(S ? 4 : tx, S ? y + 18 : y + 24, name, { bold: true, size: 17, color: best ? C.teal : C.ink });
        const words = S && line.length > 26 ? [line.slice(0, line.lastIndexOf(' ', 22)), line.slice(line.lastIndexOf(' ', 22) + 1)] : [line], full = S ? 176 : 420;
        words.forEach((t, i) => g.text(tx, (S ? y + 50 : y + 46) + i * 17, t, { size: 13.5, color: C.ink2 }));
        const by = S ? y + 92 : y + 62;
        g.rect(tx, by, full, 14, { r: 7, fill: C.wash });
        g.rect(tx, by, (full * (Math.log10(knobs) - 2)) / 10, 14, { r: 7, fill: best ? C.teal : C.faint });
        // A white cut at every "ten times more", so that a long bar can't be read as "twice as much".
        T(9).forEach((i) => g.line(tx + (full * (i + 1)) / 10, by, tx + (full * (i + 1)) / 10, by + 14, { color: '#fff', w: 2 }));
        g.text(tx, by + 58, k < 1 ? '' : k < 2 ? `= ${big(m * m)} places × 364` : 'always the same', { size: 13, color: C.ink2 });
        g.text(tx, by + 38, `${big(knobs)}`, { size: S ? 17 : 20, mono: true, bold: true, color: best ? C.teal : C.ink });
      });
      say(`A photo of ${n} by ${n} dots: <b>${big(m * m)} places</b> to look at. One set of 364 knobs does them all. (Each piece of a bar means <b>ten times more</b> than the piece before.)`);
    };
    slider(under, { label: 'Side of the photo', min: 32, max: 1024, step: 32, value: 224, fmt: (v) => `${v} dots` }, draw);
    draw(224);
  },

  'c5-conv-hand': (el) => {
    const { S, g } = paper(el, 392, 440, 'A picture of 5 by 5 numbers, a slide of 3 by 3 knobs standing on it, and the answers it gives.');
    const ready = row(el), under = row(el), say = note(el), p = table(5, 5, (x, y) => (x > 1 && y > 1 ? 5 : 0));
    const SET = [[[-1, 0, 1], [-1, 0, 1], [-1, 0, 1]], [[-1, -1, -1], [0, 0, 0], [1, 1, 1]], [[1, 1, 1], [1, 1, 1], [1, 1, 1]], [[0, -1, 0], [-1, 5, -1], [0, -1, 0]]];
    let w = SET[0].map((r) => [...r]), at = 0, seen = 1, fold = false;
    const a = S ? 37 : 46, k = S ? 42 : 48, P = S ? [2, 28] : [2, 34], K = S ? [2, 272] : [272, 80], H = S ? [230, 28] : [508, 80];
    const color = (v) => (v < 0 ? C.red : v > 0 ? C.teal : C.muted), sign = (v) => `${v < 0 ? '−' : v > 0 ? '+' : ''}${Math.abs(v)}`;
    const draw = () => {
      g.clear();
      const x = at % 3, y = (at / 3) | 0, h = slide(p, w).map((r) => r.map((v) => (fold ? Math.max(0, v) : v))), top = Math.max(15, ...h.flat().map(Math.abs));
      const title = (X, Y, t, s) => (g.text(X, Y - 10, t, { bold: true, size: 14 }));
      title(...P, 'the picture');
      const under3 = (i, j) => i >= x && i < x + 3 && j >= y && j < y + 3;
      grid(g, ...P, p, a, { size: S ? 15 : 17, cell: (v, i, j) => ({ fill: v ? '#fff' : '#2b2b30', edge: v ? C.line : null, color: v ? C.ink : '#fff', text: under3(i, j) ? '' : v }) });
      // The knob that lies on each dot, in the corner of its square.
      w.forEach((r, j) => r.forEach((v, i) => {
        const X = P[0] + (x + i) * a, Y = P[1] + (y + j) * a;
        g.rect(X + 2, Y + 2, S ? 17 : 21, S ? 14 : 16, { r: 3, fill: '#fff', color: color(v), w: 1 });
        g.text(X + (S ? 10.5 : 12.5), Y + (S ? 13 : 14.5), min(v), { at: 'middle', size: 12, mono: true, bold: true, color: color(v) });
        const q = p[y + j][x + i];
        g.text(X + a * 0.7, Y + a * 0.86, q, { at: 'middle', size: S ? 16 : 19, mono: true, bold: true, color: q ? C.ink : '#fff' });
      }));
      frame(g, P[0] + x * a, P[1] + y * a, 3 * a, 3 * a);
      title(...K, 'the slide (tap a knob)');
      w.forEach((r, j) => r.forEach((v, i) => {
        const X = K[0] + i * k, Y = K[1] + j * k, q = g.group();
        q.rect(X + 1.5, Y + 1.5, k - 3, k - 3, { r: 6, fill: '#fff', color: color(v), w: 2 });
        q.text(X + k / 2, Y + k / 2 + 6, sign(v), { at: 'middle', mono: true, bold: true, size: 17, color: color(v) });
        tap(q.el, `knob in row ${j + 1}, column ${i + 1}: ${v}`, () => ((w[j][i] = { '-1': 0, 0: 1, 1: 2, 2: -2, '-2': -1, 5: -1 }[v]), pickd.el.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', false)), draw()));
      }));
      if (!S) g.text(251, 158, '×', { at: 'middle', size: 24, color: C.muted }), g.arrow(432, 152, 494, 152, { color: C.faint });
      else g.arrow(194, 92, 222, 92, { color: C.faint });
      title(...H, 'the answers');
      grid(g, ...H, h, k, { size: 16, cell: (v, i, j) => { const n = j * 3 + i, t = Math.max(0, v) / top; return n < seen ? { fill: v < 0 ? C.redSoft : shade(t), color: v < 0 ? C.ink : on(t), bold: true } : { text: n === at ? '?' : '·', color: n === at ? C.teal : C.faint, bold: n === at }; } });
      frame(g, H[0] + x * k, H[1] + y * k, k, k);
      const rows = w.map((r, j) => r.map((v, i) => [v, p[y + j][x + i]])), Lx = S ? 146 : 2, Ly = S ? 292 : 300;
      rows.forEach((r, j) => g.text(Lx, Ly + j * 24, `row ${j + 1}:  ${r.map(([u, v]) => `${min(u)}×${v}`).join(' + ')} = ${min(sum(r.map(([u, v]) => u * v)))}`.replace(S ? /row (\d): / : /$^/, '$1:'), { mono: true, size: S ? 12.5 : 15, color: C.ink2 }));
      const total = sum(rows.flat().map(([u, v]) => u * v)), end = fold && total < 0 ? `${min(total)}, folded to 0` : min(total);
      g.text(Lx, Ly + 82, `together: ${at < seen ? end : '?'}`, { size: 19, bold: true, color: C.teal });
      next.textContent = at >= seen ? 'Show the answer' : at < 8 ? 'Next stop' : 'All done';
      next.disabled = at === 8 && seen === 9;
      say(at >= seen ? 'Add the three rows up in your head. Then look.' : seen === 9 ? 'All nine stops. High numbers are where the picture looks like the slide.' : `Stop ${at + 1} of 9.`);
    };
    const pickd = pick(ready, ['left to right edge', 'top to bottom edge', 'blur', 'sharpen'], (n) => ((w = SET[n].map((r) => [...r])), draw()));
    const next = button(under, 'Next stop', () => (at >= seen ? (seen = at + 1) : at < 8 && (at++, seen = Math.max(seen, at)), draw()));
    button(under, 'All nine', () => ((at = 8), (seen = 9), draw()));
    button(under, 'Start again', () => ((at = 0), (seen = 1), draw()));
    toggle(under, 'Under zero is zero', false, (v) => ((fold = v), draw()));
    draw();
  },

  'c5-conv-size': (el) => {
    const { S, W, g } = paper(el, 330, 330, 'A row of dots with a kernel at each of its stops, and one answer for each stop.');
    const under = row(el), more = row(el), say = note(el), v = { n: 7, k: 3, s: 1, p: 0 };
    const draw = () => {
      g.clear();
      const { n, k, s, p } = v, all = n + 2 * p, room = all - k, fits = room >= 0, out = fits ? Math.floor(room / s) + 1 : 0, c = Math.min(S ? 38 : 46, (W - 8) / all), x0 = (W - c * all) / 2, seen = (i) => T(out).some((q) => i >= q * s && i < q * s + k);
      let lost = 0;
      T(all).forEach((i) => {
        const pad = i < p || i >= p + n, x = x0 + i * c, miss = fits && !pad && !seen(i);
        if (miss) lost++;
        g.add('rect', { x: x + 1.5, y: 24, width: c - 3, height: c - 3, rx: 4, fill: miss ? C.redSoft : pad ? '#fff' : C.line, stroke: pad ? C.muted : miss ? C.red : C.faint, 'stroke-width': 1.5, 'stroke-dasharray': pad ? '3 3' : null });
        if (!pad || c > 17) g.text(x + c / 2, 24 + (c - 3) / 2 + 4.5, miss ? '×' : pad ? 0 : i - p, { at: 'middle', size: 13, mono: true, color: miss ? C.red : pad ? C.muted : C.ink });
      });
      g.text(x0 + 2, 14, p ? 'the row, with its frame of zeros (dashed)' : 'the row', { size: 13, color: C.ink2 });
      const y0 = 24 + c + 6, gap = Math.min(20, 158 / Math.max(1, out)), h = Math.max(4, gap - 4);
      T(out).forEach((q) => g.rect(x0 + q * s * c + 2, y0 + q * gap, k * c - 4, h, { r: h / 2, fill: C.teal }));
      if (!fits) g.text(W / 2, y0 + 60, 'The kernel does not fit.', { at: 'middle', size: 18, bold: true, color: C.red });
      const oy = 262, oc = Math.min(30, (W - (S ? 8 : 130)) / Math.max(1, out)), ox = S ? (W - oc * out) / 2 : (W - oc * out) / 2;
      if (fits) g.text(W / 2, oy - 12, `the answer: ${out} ${out === 1 ? 'number' : 'numbers'}, one for each stop`, { at: 'middle', bold: true, color: C.teal });
      T(out).forEach((q) => g.rect(ox + q * oc + 1.5, oy, oc - 3, oc - 3, { r: 4, fill: C.teal }));
      const q = room / s;
      say(!fits ? `The kernel is ${k} wide, and there are only ${all} dots. Make the kernel smaller, or add a frame.` : `(${n} + 2×${p} − ${k}) / ${s} = ${+q.toFixed(2)}${Number.isInteger(q) ? '' : `, rounded down ${Math.floor(q)}`}, plus 1 = <b>${out}</b>. ${lost ? `<b>${lost} ${lost === 1 ? 'dot is' : 'dots are'} never seen.</b>` : out === n ? 'Same size as the row.' : ''}`);
    };
    const one = (key, label, a, b) => slider(under, { label, min: a, max: b, step: 1, value: v[key] }, (q) => ((v[key] = q), draw()));
    one('n', 'Dots in the row, n', 3, S ? 11 : 16);
    const K = one('k', 'Width of the kernel, k', 1, 7), St = one('s', 'Dots per step, s', 1, 4), P = one('p', 'Width of the frame, p', 0, 3);
    button(more, 'Same size', () => (K.set(v.k % 2 ? v.k : v.k + 1), St.set(1), P.set((v.k - 1) / 2)));
    draw();
  },

  'c5-conv-depth': (el) => {
    const { S, W, g } = paper(el, 360, 556, 'A stack of input sheets with a block of the kernel in it, the kernels, and one output sheet for each kernel.');
    const under = row(el), more = row(el), say = note(el), INK = [C.teal, C.blue, C.amber, C.red, '#7c3aed', C.ink2], TINT = ['#fbd5d5', '#d3ecd3', '#d3e0fd'];
    let D = 3, K = 2, at = 5, stop = () => {};
    const s = 21, x3 = at0(), sheetName = (d) => (D === 3 ? ['red', 'green', 'blue'][d] : `sheet ${d + 1}`);
    function at0() { return S ? { in: [10, 122], ker: [226, 122], out: [110, 354] } : { in: [4, 130], ker: [290, 130], out: [508, 130] }; }
    const draw = () => {
      g.clear();
      const X = at % 4, Y = (at / 4) | 0, off = Math.min(17, 66 / Math.max(1, D - 1)), [ix, iy] = x3.in;
      g.text(ix, 22, `what goes in: ${D} deep`, { bold: true });
      for (let d = D - 1; d >= 0; d--) {
        const ox = ix + d * off, oy = iy - d * off;
        g.rect(ox, oy, 6 * s, 6 * s, { r: 3, fill: D === 3 ? TINT[d] : '#f1f1f4', color: C.faint, w: 1 });
        for (let q = 1; q < 6; q++) g.line(ox + q * s, oy, ox + q * s, oy + 6 * s, { color: '#fff', w: 1 }), g.line(ox, oy + q * s, ox + 6 * s, oy + q * s, { color: '#fff', w: 1 });
      }
      // The block goes through every sheet, so it is drawn on top, as if the sheets were glass.
      const bx = ix + X * s, by = iy + Y * s, back = (D - 1) * off, q = 3 * s;
      for (let d = D - 1; d >= 0; d--) g.rect(bx + d * off, by - d * off, q, q, { r: 2, fill: C.teal, opacity: d ? 0.3 : 0.75 });
      for (const [a, b] of [[0, 0], [q, 0], [q, q]]) g.line(bx + a, by + b, bx + a + back, by + b - back, { color: C.teal, w: 1.5 });
      frame(g, bx, by, q, q, C.teal, { w: 2.5 });
      g.path(`M${bx + back} ${by - back}h${q}v${q}`, { color: C.teal, w: 1.5 });
      if (D <= 3) T(D).forEach((d) => g.text(ix + 6 * s + 6 + d * off, iy + 6 * s - 4 - d * off, sheetName(d), { size: 13, color: C.ink2 }));
      const [kx, ky] = x3.ker, c = 10, kOff = Math.min(6, 26 / Math.max(1, D - 1)), two = K > 3;
      g.text(kx, 22, `${K} ${K === 1 ? 'kernel' : 'kernels'}, ${S ? '' : 'each '}${D} deep`, { bold: true });
      T(K).forEach((m) => {
        const px = kx + (two ? (m % 2) * (S ? 66 : 78) : 20), py = ky - 34 + (two ? (m / 2) | 0 : m) * 72;
        for (let d = D - 1; d >= 0; d--) g.rect(px + d * kOff, py - d * kOff, 3 * c, 3 * c, { r: 3, fill: INK[m], color: '#fff', w: 1, opacity: d ? 0.45 : 1 });
        g.text(px + 1.5 * c, py + 1.5 * c + 6, m + 1, { at: 'middle', size: 16, bold: true, color: '#fff' });
      });
      const [ox0, oy0] = x3.out, oo = Math.min(20, 66 / Math.max(1, K - 1));
      g.text(S ? 10 : ox0, S ? 278 : 22, `what comes out: ${K} deep`, { bold: true });
      for (let m = K - 1; m >= 0; m--) {
        const ox = ox0 + m * oo, oy = oy0 - m * oo;
        g.rect(ox, oy, 4 * s, 4 * s, { r: 3, fill: '#fff', color: INK[m], w: 2 });
        T(at + 1).forEach((q) => g.rect(ox + (q % 4) * s + 2, oy + ((q / 4) | 0) * s + 2, s - 4, s - 4, { r: 2, fill: INK[m], opacity: q === at ? 1 : 0.28 }));
        if (K < 5) g.text(ox + 4 * s + 6, oy + 4 * s - 2, m + 1, { size: 14, bold: true, color: INK[m] });
      }
      if (!S) g.arrow(248, 190, 276, 190, { color: C.faint }), g.arrow(462, 190, 490, 190, { color: C.faint });
      const one = 9 * D + 1, Ly = S ? 480 : 300;
      [['one kernel', `3 × 3 × ${D} + 1 = ${one} knobs`], ['all of them', `${K} × ${one} = ${K * one} knobs`], ['the shapes', `6 × 6 × ${D} goes in, 4 × 4 × ${K} comes out`]].forEach(([a, b], i) => (g.text(4, Ly + i * 25, a, { size: 14, color: C.ink2 }), g.text(100, Ly + i * 25, b, { size: 14.5, bold: true })));
    };
    slider(under, { label: 'Depth of the input', min: 1, max: 8, step: 1, value: 3 }, (v) => ((D = v), say('Deeper input, deeper kernels, more knobs. The number of sheets that come out stays the same.'), draw()));
    slider(under, { label: 'Number of kernels', min: 1, max: 6, step: 1, value: 2 }, (v) => ((K = v), say('Each kernel makes one sheet, in its own colour.'), draw()));
    button(more, 'Walk', () => (stop(), say('Across and down, never into the depth. At each stop every kernel writes one number.'), (stop = play(3600, (_, t) => ((at = Math.min(15, Math.floor(t * 16))), draw())))));
    say('Kernel 1 makes sheet 1, kernel 2 makes sheet 2.');
    draw();
    return () => stop();
  },

  'c5-corner': (el) => {
    const { S, g } = paper(el, 362, 560, 'A bright square, two tables of edges, and the table a second layer makes out of them.');
    const pics = row(el), under = row(el), say = note(el), L = T(3).map(() => [-1, 0, 1]), U = [-1, 0, 1].map((v) => [v, v, v]);
    const PICS = [(x, y) => x > 1 && y > 1, (x) => x > 1, (_, y) => y > 1];
    let which = 0, b = -8;
    const a = 32, c = S ? 40 : 42, P = S ? [100, 26] : [2, 100], A = S ? [14, 238] : [238, 30], B = S ? [214, 238] : [238, 224], R = S ? [96, 414] : [510, 116], cs = S ? 46 : 50;
    const draw = () => {
      g.clear();
      const p = table(5, 5, (x, y) => (PICS[which](x, y) ? 5 : 0)), h1 = slide(p, L), h2 = slide(p, U), out = h1.map((r, y) => r.map((v, x) => Math.max(0, v + h2[y][x] + b)));
      const teal = (v) => ({ fill: shade(v / 15), color: on(v / 15), bold: v > 0 });
      g.text(P[0], P[1] - 10, 'the picture', { bold: true });
      p.forEach((r, y) => r.forEach((v, x) => g.rect(P[0] + x * a, P[1] + y * a, a, a, { r: 0, fill: v ? '#fff' : '#2b2b30', color: '#8b8b93', w: 0.7 })));
      g.text(A[0], A[1] - 10, 'dark on the left', { bold: true });
      grid(g, ...A, h1, c, { cell: teal });
      g.text(B[0], B[1] - 10, 'dark above', { bold: true });
      grid(g, ...B, h2, c, { cell: teal });
      S ? g.text(174, 304, '+', { at: 'middle', size: 26, bold: true }) : g.text(301, 190, '+', { at: 'middle', size: 24, bold: true });
      if (S) g.arrow(160, 190, 90, 212, { color: C.faint }), g.arrow(200, 190, 260, 212, { color: C.faint }), g.arrow(165, 366, 165, 384, { color: C.faint });
      else g.arrow(172, 156, 226, 106, { color: C.faint }), g.arrow(172, 206, 226, 262, { color: C.faint }), g.arrow(374, 191, 494, 191, { color: C.faint });
      S ? (g.text(R[0], R[1] - 10, 'layer two', { bold: true }), g.text(250, 470, 'added up,', { size: 13.5, color: C.ink2 }), g.text(250, 489, b ? `then − ${-b}` : 'nothing off', { size: 16, bold: true, color: C.red })) : (g.text(434, 180, b ? `then − ${-b}` : 'nothing off', { at: 'middle', size: 15, bold: true, color: C.red }), g.text(R[0], R[1] - 10, 'layer two', { bold: true }));
      grid(g, ...R, out, cs, { size: 18, cell: (v) => ({ fill: v ? shade(Math.min(1, 0.35 + v / 15)) : C.wash, color: v ? '#fff' : C.faint, bold: v > 0 }) });
      const live = out.flatMap((r, y) => r.map((v, x) => v && [x, y]).filter(Boolean));
      if (live.length === 1) {
        const [x, y] = live[0];
        g.circle(P[0] + (x + 1.5) * a, P[1] + (y + 1.5) * a, 21, { fill: 'none', color: C.teal, w: 4 });
      }
      say(live.length === 1 ? '<b>Only the corner is left.</b> The ring shows the dot it stands on.' : !live.length ? (which ? '<b>Nothing.</b> A line alone is not a corner.' : 'Too picky. Now it says nothing at all.') : `<b>${live.length} places</b> answer. ${which ? 'But there is no corner here. Be pickier.' : 'Too many for one corner. Slide the bias further.'}`);
    };
    pick(pics, ['square', 'only a left edge', 'only a top edge'], (k) => ((which = k), draw()));
    slider(under, { label: 'Bias b', min: -20, max: 0, step: 1, value: -8, fmt: (v) => min(v) }, (v) => ((b = v), draw()));
    draw();
  },

  'c5-pool-step': (el) => {
    const { S, g } = paper(el, 300, 510, 'A table of 6 by 6 numbers cut into windows, and the smaller table with the loudest number of each window.');
    const one = row(el), two = row(el), say = note(el), BACK = [[1, 0, 2, 1, 0, 1], [0, 3, 1, 0, 2, 0], [2, 1, 0, 3, 1, 1], [0, 0, 1, 2, 0, 3], [1, 2, 0, 1, 1, 0], [3, 0, 1, 0, 2, 1]];
    const s = S ? 45 : 47, X = S ? 45 : 4, Y = 10, INK = [C.teal, C.blue, C.amber, C.ink2];
    let spot = [1, 1], wide = false, mean = false, text = 'Drag the 9, or use the arrow keys.';
    const work = () => {
      const p = BACK.map((r, y) => r.map((v, x) => (x === spot[0] && y === spot[1] ? 9 : v))), k = wide ? 3 : 2, n = wide ? 2 : 3;
      const wins = table(n, n, (x, y) => T(k * k).map((i) => ({ x: x * 2 + (i % k), y: y * 2 + ((i / k) | 0) })).map((q) => ({ ...q, v: p[q.y][q.x] })));
      return { p, k, n, wins, out: wins.map((r) => r.map((w) => (mean ? +(sum(w.map((q) => q.v)) / w.length).toFixed(1) : Math.max(...w.map((q) => q.v))))) };
    };
    const draw = () => {
      g.clear();
      const { p, k, n, wins, out } = work(), t = (v) => ({ fill: shade(v / 11), color: on(v / 11), bold: v > 5 }), z = S ? 50 : 58, ox = S ? 180 - (n * z) / 2 : 412, oy = S ? 330 : 151 - (n * z) / 2;
      grid(g, X, Y, p, s, { size: 17, cell: (v, x, y) => (wide && (x > 4 || y > 4) ? { fill: C.wash, color: C.faint } : t(v)) });
      if (wide) for (let i = 0; i < 6; i++) for (const [x, y] of i < 5 ? [[5, i], [i, 5]] : [[5, 5]]) g.line(X + x * s + 5, Y + (y + 1) * s - 5, X + (x + 1) * s - 5, Y + y * s + 5, { color: C.faint, w: 1 });
      wins.flat().forEach((w, i) => {
        const x = (i % n) * 2, y = ((i / n) | 0) * 2, o = wide ? 3 + (i % 2) * 2.5 : 0, color = wide ? INK[i] : C.ink;
        g.path(`M${X + x * s + o} ${Y + y * s + o}h${k * s - 2 * o}v${k * s - 2 * o}h${2 * o - k * s}Z`, { color, w: wide ? 3 : 2.5, dash: wide ? [null, '9 5', '2 5', '14 4 2 4'][i] : null });
        if (!mean) { const m = w.find((q) => q.v === Math.max(...w.map((v) => v.v))); g.circle(X + (m.x + 0.5) * s, Y + (m.y + 0.5) * s, s * 0.33, { fill: 'none', color: m.v === 9 ? '#fff' : C.ink2, w: 2 }); }
      });
      S ? g.arrow(180, 288, 180, 316, { color: C.faint }) : g.arrow(306, 151, 384, 151, { color: C.faint });
      if (!S) g.text(345, 138, mean ? 'average' : 'loudest', { at: 'middle', size: 13.5, color: C.ink2 });
      grid(g, ox, oy, out, z, { size: 20, cell: (v, x, y) => ({ ...t(v), edge: wide ? INK[y * n + x] : null }) });
      g.text(ox + (n * z) / 2, oy + n * z + 20, `${n} by ${n}`, { at: 'middle', size: 13.5, color: C.ink2 });
      say(text);
    };
    const go = (x, y) => {
      x = clamp(x, 0, 5);
      y = clamp(y, 0, 5);
      if (x === spot[0] && y === spot[1]) return;
      const old = work().out.flat();
      spot = [x, y];
      const n = work().out.flat().filter((v, i) => v !== old[i]).length;
      text = n ? `It crossed a border: <b>${n} ${n === 1 ? 'number' : 'numbers'}</b> of the small table changed.` : 'You moved the 9. <b>The small table did not notice.</b>';
      draw();
    };
    drag(g, (x, y) => (Math.abs(x - X - (spot[0] + 0.5) * s) < s * 0.6 && Math.abs(y - Y - (spot[1] + 0.5) * s) < s * 0.6 ? 1 : x > X && y > Y && x < X + 6 * s && y < Y + 6 * s ? 1 : null), (_, x, y) => go(Math.floor((x - X) / s), Math.floor((y - Y) / s)));
    const off = keys(g, (dx, dy) => go(spot[0] + dx, spot[1] + dy)), reset = () => ((text = wide ? 'The windows share a row and a column, so one number can count twice.' : 'Drag the 9, or use the arrow keys.'), draw());
    pick(one, ['2 wide, stride 2', '3 wide, stride 2 (AlexNet)'], (v) => ((wide = !!v), reset()));
    pick(two, ['loudest', 'average'], (v) => ((mean = !!v), reset()));
    draw();
    return off;
  },

  'c5-alexnet-blocks': (el) => {
    const { S, W, g } = paper(el, 400, 640, 'AlexNet as a row of blocks of data, with a bar for the knobs or the multiplications of each layer.');
    const under = row(el), say = note(el);
    // The settings. Every number in the picture is worked out from this list.
    let n = 224, depth = 3;
    const L = [{ name: 'photo', n, depth }];
    for (const [name, k, s, p, c] of [['conv 1', 11, 4, 2, 64], ['pool', 3, 2], ['conv 2', 5, 1, 2, 192], ['pool', 3, 2], ['conv 3', 3, 1, 1, 384], ['conv 4', 3, 1, 1, 256], ['conv 5', 3, 1, 1, 256], ['pool', 3, 2]]) {
      const out = Math.floor((n + 2 * (p || 0) - k) / s) + 1;
      L.push({ name, k, s, p: p || 0, was: n, from: depth, n: out, depth: c || depth, knobs: c ? c * (k * k * depth + 1) : 0, sums: c ? out * out * c * k * k * depth : 0 });
      n = out;
      depth = c || depth;
    }
    let v = n * n * depth;
    for (const [name, c] of [['full 6', 4096], ['full 7', 4096], ['full 8', 1000]]) L.push({ name, full: true, from: v, n: 1, depth: c, knobs: c * (v + 1), sums: c * v }), (v = c);
    const all = { knobs: sum(L.map((l) => l.knobs || 0)), sums: sum(L.map((l) => l.sums || 0)) };
    let sel = 1, now = { knobs: 1, sums: 0 }, stop = () => {};
    const side = (l) => (l.full ? 0 : Math.sqrt(l.n) * (S ? 2.5 : 7.4)), thick = (l) => (l.full ? (S ? 9 : 12) : Math.log2(l.depth) * (S ? 3 : 3.8));
    const slant = (l) => side(l) * 0.32, cell = (l) => (l.full ? 38 : thick(l) + slant(l)), wide = sum(L.map(cell)), gap = (W - 6 - wide) / (L.length - 1);
    const shape = (l) => (l.full ? big(l.depth) : `${l.n} × ${l.n} × ${l.depth}`);
    const block = (q, x, y, l, on) => {
      const h = l.full ? (S ? 34 : l.depth > 2000 ? 116 : 70) : side(l), d = thick(l), o = l.full ? 4 : slant(l), edge = on ? C.teal : '#8b8b93', y0 = y - h / 2 + o / 2;
      q.path(`M${x} ${y0}l${o} ${-o}h${d}v${h}l${-o} ${o}h${-d}Z`, { fill: on ? C.tealSoft : C.wash, color: edge, w: on ? 2 : 1.3 });
      q.path(`M${x} ${y0}h${d}v${h}h${-d}ZM${x + d} ${y0}l${o} ${-o}`, { fill: on ? C.teal : '#fff', color: edge, w: on ? 2 : 1.3 });
    };
    const draw = () => {
      g.clear();
      const share = (l) => (100 * mix(l.knobs / all.knobs, l.sums / all.sums, now.sums)), txt = (l) => (share(l) < 0.5 ? 'under 1' : Math.round(share(l)));
      let x = 2;
      L.forEach((l, i) => {
        const q = g.group(), at = i === sel;
        if (S) {
          const y = 28 + i * 51;
          q.rect(0, y - 24, W, 49, { fill: at ? '#e6f4f2' : '#fff', r: 8 });
          block(q, 34 - (thick(l) + slant(l)) / 2, y, l, at);
          q.text(80, l.knobs ? y + 5 : y + 5, l.name, { bold: true, color: at ? C.teal : C.ink });
          if (l.knobs) q.rect(140, y - 9, share(l) * 2.45, 18, { r: 4, fill: at ? C.teal : '#c4c4cc' }), q.text(146 + share(l) * 2.45, y + 5, `${txt(l)}`, { size: 13.5, mono: true, color: C.ink2 });
          else q.text(140, y + 5, shape(l), { size: 13, color: C.muted });
        } else {
          const w = cell(l), mid = x + w / 2;
          q.rect(x - gap / 2, 0, w + gap, 398, { fill: '#fff', opacity: 0.01 });
          block(q, l.full ? mid - 7 : x, 92, l, at);
          q.text(mid, 178, l.name, { at: 'middle', size: 13, bold: at, color: at ? C.teal : C.ink2 });
          if (l.knobs) {
            const h = share(l) * 2.45;
            q.rect(mid - 17, 372 - h, 34, h, { r: 3, fill: at ? C.teal : '#c4c4cc' });
            q.text(mid, 364 - h, txt(l) === 'under 1' ? '<1' : txt(l), { at: 'middle', size: 14, mono: true, bold: at });
          }
          x += w + gap;
        }
        tap(q.el, `${l.name}, ${shape(l)}`, () => ((sel = i), draw()));
      });
      if (!S) g.line(0, 373, W, 373, { color: C.faint, w: 1.5 }), g.text(2, 212, `of every 100 ${now.sums > 0.5 ? 'multiplications' : 'knobs'}`, { bold: true, size: 14 }), g.text(W / 2, 394, 'five sliding layers, then three full ones', { at: 'middle', size: 13, color: C.ink2 });
      const l = L[sel], line = (a, b) => `<br>${a}: ${b}`;
      say(`<b>${l.name}: ${shape(l)}</b>${!sel ? ' = 150,528 numbers. The way in.' : l.full ? line('wires', `all ${big(l.from)} numbers to ${big(l.depth)} switches`) + line('knobs', `${big(l.depth)} × (${big(l.from)} + 1) = <b>${big(l.knobs)}</b>`) + line('multiplications', `${big(l.depth)} × ${big(l.from)} = <b>${big(l.sums)}</b>`) : line('size', `(${l.was}${l.p ? ` + ${2 * l.p}` : ''} − ${l.k}) / ${l.s} = ${(l.was + 2 * l.p - l.k) / l.s}${(l.was + 2 * l.p - l.k) % l.s ? `, down to ${l.n - 1}` : ''}, plus 1 = <b>${l.n}</b>`) + (l.knobs ? line('knobs', `${l.depth} × (${l.k} × ${l.k} × ${l.from} + 1) = <b>${big(l.knobs)}</b>`) + line('multiplications', `${l.n} × ${l.n} × ${l.depth} × ${big(l.k * l.k * l.from)} = <b>${big(l.sums)}</b>`) : line('knobs', 'none. It only keeps the loudest'))}`);
    };
    if (S) under.before(html('p', 'b-note', 'The bars: how many of every 100.'));
    pick(under, ['knobs', 'multiplications'], (k) => { const a = now.sums; stop(); stop = play(600, (t) => ((now.sums = mix(a, k, t)), draw())); });
    draw();
    return () => stop();
  },

  'c5-edge-angles': (el) => {
    const { S, g } = paper(el, 280, 420, 'A picture, a small edge kernel that can be turned, and a map of where the kernel answers.');
    const pics = row(el), under = row(el), say = note(el), N = 48, M = 42, soft = (d) => 1 / (1 + Math.exp(-4 * d));
    const PICS = [
      ['moon', (x, y) => 0.1 + 0.9 * soft(15 - Math.hypot(x - 23.5, y - 23.5))],
      ['square', (x, y) => 0.1 + 0.9 * soft(13 - Math.max(Math.abs(x - 23.5), Math.abs(y - 23.5)))],
      ['stripes', (x, y) => 0.55 + 0.45 * Math.sin(((x + y) * Math.PI) / 8)],
    ];
    let p, turn = 0, which = 0, top = 1;
    const kernel = (deg) => { const a = (deg * Math.PI) / 180; return table(7, 7, (x, y) => ((x - 3) * Math.cos(a) + (y - 3) * Math.sin(a)) * Math.exp(-((x - 3) ** 2 + (y - 3) ** 2) / 6)); };
    const map = (w) => slide(p, w).map((r) => r.map((v) => Math.max(0, v)));
    const load = (k) => ((which = k), (p = table(N, N, PICS[k][1])), (top = Math.max(...[0, 45, 90, 135].map((a) => Math.max(...map(kernel(a)).flat())))));
    const SIDE = ['left', 'top left', 'top', 'top right', 'right', 'bottom right', 'bottom', 'bottom left'];
    const a = S ? 172 : 230, P = S ? [0, 212] : [2, 32], Q = S ? [188, 212] : [448, 32], K = S ? [120, 32] : [285, 62], ks = S ? 120 : 112;
    const draw = () => {
      g.clear();
      const w = kernel(turn), h = map(w), flat = h.flat(), best = flat.indexOf(Math.max(...flat)), bx = best % M, by = (best / M) | 0, u = a / N, wt = Math.max(...w.flat().map(Math.abs)), dir = Math.round(turn / 45) % 8;
      g.text(P[0], P[1] - 10, 'the photo', { bold: true });
      image(g, dots(N, N, (x, y) => T(3).map(() => p[y][x] * 255)), ...P, a);
      g.text(K[0], K[1] - 10, 'the kernel', { bold: true });
      image(g, dots(7, 7, (x, y) => T(3).map(() => 127 + (w[y][x] / wt) * 127)), ...K, ks);
      frame(g, K[0], K[1], ks, ks);
      g.text(Q[0], Q[1] - 10, 'where it answers', { bold: true });
      image(g, dots(M, M, (x, y) => shadeRGB(h[y][x] / top)), ...Q, a);
      frame(g, P[0] + bx * u, P[1] + by * u, 7 * u, 7 * u);
      g.circle(Q[0] + ((bx + 0.5) * a) / M, Q[1] + ((by + 0.5) * a) / M, 9, { fill: 'none', color: C.amber, w: 3 });
      if (!S) g.arrow(240, 118, 276, 118, { color: C.faint }), g.arrow(406, 118, 442, 118, { color: C.faint });
      else g.arrow(92, 128, 92, 190, { color: C.faint }), g.arrow(262, 128, 262, 190, { color: C.faint });
      if (!S) g.text(341, 200, 'dark: knob under zero', { at: 'middle', size: 13, color: C.ink2 }), g.text(341, 219, 'bright: over zero', { at: 'middle', size: 13, color: C.ink2 });
      say(`This kernel waits for <b>dark at the ${SIDE[dir]}, bright at the ${SIDE[(dir + 4) % 8]}</b>. The frame and the ring mark the best fit.`);
    };
    pick(pics, PICS.map((v) => v[0]), (k) => (load(k), draw()));
    slider(under, { label: 'Turn the kernel', min: 0, max: 345, step: 15, value: 0, fmt: (v) => `${v}°` }, (v) => ((turn = v), draw()));
    load(0);
    draw();
  },

  // Measured for this film with the real network: src/facts.js, chapter 5, scene 6.
  'c5-face-bars': (el) => {
    const ROWS = [['jensen', 'Jensen Huang', 428], ['feifei', 'Fei-Fei Li', 396], ['feifei', 'the same, face covered', 64], ['turing', 'Alan Turing', 370], ['cat', 'the cat', 40], ['dog', 'a dog', 16], ['pizza', 'a pizza', 0], ['castle', 'a castle', 0]];
    const { S, W, g } = paper(el, 492, 492, 'Eight photos with bars: how strongly one drawing of the network answered to each.');
    const under = row(el), say = note(el), bars = [], bx = S ? 72 : 248, full = W - bx - 56;
    let stop = () => {}, gone = false, card;
    g.add('defs', {}, node('pattern', { id: 'c5-stripes', width: 9, height: 9, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, node('rect', { width: 9, height: 9, fill: '#fff' }), node('rect', { width: 5, height: 9, fill: C.teal })));
    ROWS.forEach(([name, label, v], i) => {
      const y = i * 61 + 3, hold = g.rect(2, y, 54, 54, { fill: C.wash });
      pic(name).then((im) => !gone && hold.after(image(g, im.src, 2, y, 54, 54, { soft: true }), ...(i === 2 ? [card = g.rect(2 + (76 / 256) * 54, y, (112 / 256) * 54, (150 / 256) * 54, { r: 1, fill: '#c9c9cf', color: C.ink2, w: 1 })] : [])));
      g.text(S ? bx : 70, S ? y + 17 : y + 32, label, { bold: i < 4, size: 14.5 });
      const bar = g.rect(bx, S ? y + 26 : y + 14, Math.max(3, (v / 428) * full), S ? 22 : 27, { r: 4, fill: i === 2 ? 'url(#c5-stripes)' : i < 4 ? C.teal : '#c4c4cc', color: i === 2 ? C.teal : null, w: 1.5 });
      bars.push([bar, g.text(bx + (v / 428) * full + 9, S ? y + 42 : y + 33, v, { mono: true, bold: true })]);
    });
    const set = (v) => (bars[2][0].setAttribute('width', (v / 428) * full), bars[2][1].setAttribute('x', bx + (v / 428) * full + 9), (bars[2][1].textContent = Math.round(v)));
    button(under, 'Cover the face again', () => {
      stop();
      set(396);
      card?.setAttribute('opacity', 0);
      const wait = setTimeout(() => { card?.setAttribute('opacity', 1); const end = play(900, (t) => set(mix(396, 64, t))); stop = end; }, 700);
      stop = () => clearTimeout(wait);
      say('Same photo, same light, one card. <b>396 falls to 64.</b>');
    });
    say('All 169 places of drawing 124, added up. Faces are loud. The rest is nearly silent.');
    return () => ((gone = true), stop());
  },

  'c5-kernel-grows': (el) => {
    const { S, W, g } = paper(el, 450, 640, 'A strip of dots, the blame at each of ten stops, and three knobs that grow towards the secret slide.');
    const under = row(el), more = row(el), say = note(el), WANT = [-1, 0, 1], START = [0.81, -0.12, -0.31], fmt = (v) => min(v.toFixed(2));
    let r, w, old, p, said, want, blame, loss, step = 0.03, stop = () => {};
    const look = (k) => T(10).map((x) => sum(k.map((v, i) => v * p[x + i])));
    const fresh = () => ((p = T(12).map(() => (r() < 0.5 ? 0 : 1))), (said = look(w)), (want = look(WANT)));
    const learn = () => {
      fresh();
      const d = said.map((v, i) => v - want[i]);
      blame = T(3).map((i) => sum(d.map((v, x) => v * p[x + i])));
      loss.push(sum(d.map((v) => v * v)) / 2);
      old = [...w];
      w = w.map((v, i) => clamp(v - step * blame[i], -99, 99));
    };
    const reset = () => ((r = dice(11)), (w = [...START]), (old = null), (blame = null), (loss = []), fresh(), loss.push(sum(said.map((v, i) => (v - want[i]) ** 2)) / 2));
    const s = S ? 29.5 : 33, X = 2, KX = S ? 20 : 452;
    const draw = (t = 1) => {
      g.clear();
      g.text(X, 14, S ? '1. a strip: white 1, black 0' : '1. a strip of dots: white is 1, black is 0', { bold: true });
      p.forEach((v, i) => g.rect(X + i * s + 1, 24, s - 2, s - 2, { r: 4, fill: v ? '#fff' : '#2b2b30', color: C.muted, w: 1 }));
      // The blame of a stop stands under the middle of the three dots it saw.
      const zero = 158, u = 25;
      g.text(X, 88, '2. the blame at each of the ten stops', { bold: true, color: C.red });
      T(10).forEach((x) => {
        const cx = X + (x + 1.5) * s, d = clamp(said[x] - want[x], -1.9, 1.9) * u;
        g.rect(cx - 9, Math.min(zero, zero - d), 18, Math.max(3, Math.abs(d)), { r: 2, fill: C.red });
      });
      g.line(X, zero, X + 12 * s, zero, { color: C.muted, w: 1 });
      g.text(X, 224, 'up: it said too much. Down: too little.', { size: 13, color: C.ink2 });
      const ky = S ? 312 : 112, kw = S ? 104 : 74, ku = 52, now = old ? w.map((v, i) => mix(old[i], v, t)) : w;
      g.text(S ? 2 : KX, S ? 250 : 14, '3. the three knobs', { bold: true, color: C.teal });
      now.forEach((v, i) => {
        const x = KX + i * kw, h = clamp(v, -1.45, 1.45) * ku, q = WANT[i] * ku;
        g.rect(x, Math.min(ky, ky - h), 44, Math.max(2, Math.abs(h)), { r: 4, fill: C.teal });
        g.add('rect', { x: x - 4, y: Math.min(ky, ky - q) - (q ? 0 : 3), width: 52, height: Math.max(6, Math.abs(q)), rx: 5, fill: 'none', stroke: C.ink2, 'stroke-width': 1.8, 'stroke-dasharray': '4 4' });
        g.text(x + 22, ky + 98, fmt(v), { at: 'middle', mono: true, bold: true, size: 15 });
      });
      g.line(KX - 8, ky, KX + 2 * kw + 54, ky, { color: C.muted, w: 1 });
      g.text(S ? 2 : KX, ky + 122, 'dashed: where they should end', { size: 13, color: C.ink2 });
      const y0 = S ? 474 : 276, a = axes(g, { x: 34, y: y0, w: W - 48, h: S ? 118 : 124, xs: [0, 200], ys: [0, 8], xt: [0, 50, 100, 150, 200], yt: [0, 4, 8], xl: 'strips seen' });
      g.text(2, y0 - 14, 'the loss on each strip', { bold: true });
      if (loss.length < 3) g.text(a.X(12), a.Y(4) - 10, 'Every strip adds a point here.', { size: 14, color: C.muted });
      g.path(loss.slice(0, 201).map((v, i) => `${i ? 'L' : 'M'}${a.X(i)} ${a.Y(clamp(v, 0, 8))}`).join(''), { color: C.teal, w: 2.5 }), g.circle(a.X(Math.min(200, loss.length - 1)), a.Y(clamp(loss.at(-1), 0, 8)), 5, { fill: C.teal });
    };
    const tell = () => {
      if (Math.max(...w.map(Math.abs)) > 4) return say('<b>Too big a step.</b> It jumps over the valley, further each time. Make the step smaller and start again.');
      const k = blame.map(Math.abs).indexOf(Math.max(...blame.map(Math.abs))), v = blame[k];
      say(Math.abs(v) < 0.3 ? 'Hardly any blame left. It has found the secret slide.' : `Knob ${k + 1}: the ten stops together say <b>${fmt(v)}</b>. So it goes ${v > 0 ? 'down' : 'up'}, from ${fmt(old[k])} to ${fmt(w[k])}.`);
    };
    button(under, 'One strip', () => (stop(), learn(), tell(), (stop = play(500, draw))));
    button(under, 'Run 50', () => { stop(); let n = 0; const go = () => { learn(); draw(); if (++n < 50) id = setTimeout(go, 45); else tell(); }; let id = setTimeout(go, 0); stop = () => clearTimeout(id); });
    button(under, 'Start again', () => (stop(), reset(), draw(), say(HELLO)));
    slider(more, { label: 'Step size', min: 0.005, max: 0.3, step: 0.005, value: 0.03, fmt: (v) => v.toFixed(3) }, (v) => (step = v));
    const HELLO = 'The knobs start as noise, so there is blame at nearly every stop. Nobody tells the slide where the dashed boxes are. It only gets the blame.';
    reset();
    draw();
    say(HELLO);
    return () => stop();
  },

  'c5-crops': (el) => {
    const { S, g } = paper(el, 358, 212, 'A photo of a sailing boat with a frame on it, and the cut-out the network gets.');
    const under = row(el), say = note(el), src = boat(256), u = S ? 0.72 : 1.3, P = [2, 22], Q = [S ? 194 : 368, 22], big256 = src.toDataURL(), r = dice(8);
    let x = 16, y = 16, flip = false, light = 0, last, thumbs = [];
    const cut = document.createElement('canvas');
    cut.width = cut.height = 224;
    const k = cut.getContext('2d', { willReadFrequently: true });
    const make = () => {
      k.save();
      if (flip) k.translate(224, 0), k.scale(-1, 1);
      k.drawImage(src, -x, -y);
      k.restore();
      if (light) (k.fillStyle = light > 0 ? `rgba(255,140,0,${light * 0.0015})` : `rgba(0,90,255,${-light * 0.0015})`), k.fillRect(0, 0, 224, 224);
      return k.getImageData(0, 0, 224, 224).data;
    };
    const draw = () => {
      const now = make(), href = cut.toDataURL();
      let n = 0;
      if (last) for (let i = 0; i < now.length; i += 4) if (now[i] !== last[i] || now[i + 1] !== last[i + 1] || now[i + 2] !== last[i + 2]) n++;
      const off = last ? Math.round((100 * n) / 50176) : 0;
      last = now;
      g.clear();
      g.text(P[0], 14, S ? 'the photo, 256' : 'the photo, 256 dots wide', { bold: true });
      image(g, big256, ...P, 256 * u, 256 * u, { soft: true });
      g.path(`M${P[0]} ${P[1]}h${256 * u}v${256 * u}h${-256 * u}ZM${P[0] + x * u} ${P[1] + y * u}v${224 * u}h${224 * u}v${-224 * u}Z`, { fill: '#ffffffb0', color: 'none' });
      frame(g, P[0] + x * u, P[1] + y * u, 224 * u, 224 * u, C.teal, { w: 4 });
      g.text(Q[0], 14, S ? 'what it gets, 224' : 'what the network gets, 224', { bold: true, color: C.teal });
      image(g, href, ...Q, 224 * u, 224 * u, { soft: true });
      say(`Frame at ${x} across, ${y} down${flip ? ', mirrored' : ''}. One of 33 × 33 × 2 = <b>2,178</b> pictures, before you touch the light. (The paper says 2,048. The box below tells you why.)${off ? ` Since the last one, <b>${off} of 100 dots</b> changed. Still a boat.` : ''}`);
      strip.innerHTML = thumbs.map((h) => `<img src="${h}" alt="" style="width:calc(16.6% - 12px);border-radius:6px">`).join('');
    };
    const go = (a, b) => ((x = clamp(Math.round(a), 0, 32)), (y = clamp(Math.round(b), 0, 32)), draw());
    let grab = [0, 0];
    const inside = (a, b) => a > P[0] && b > P[1] && a < P[0] + 256 * u && b < P[1] + 256 * u;
    g.el.addEventListener('pointerdown', (e) => { const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(g.el.getScreenCTM().inverse()); grab = [q.x / u - x, q.y / u - y]; }, true);
    drag(g, (a, b) => (inside(a, b) ? 1 : null), (_, a, b) => (Math.round(a / u - grab[0]) !== x || Math.round(b / u - grab[1]) !== y) && go(a / u - grab[0], b / u - grab[1]));
    const off = keys(g, (dx, dy) => go(x + dx, y + dy));
    const mirror = toggle(under, 'Mirror', false, (v) => ((flip = v), draw()));
    button(under, 'Surprise me', () => {
      if (r() < 0.5) mirror.click();
      x = Math.floor(r() * 33);
      y = Math.floor(r() * 33);
      sun.set(Math.round(r() * 200 - 100));
      thumbs = [...thumbs, cut.toDataURL('image/jpeg', 0.8)].slice(-6);
      draw();
    });
    const sun = slider(under, { label: 'Light', min: -100, max: 100, step: 1, value: 0, fmt: (v) => (v > 5 ? 'warmer' : v < -5 ? 'colder' : 'as it was') }, (v) => ((light = v), draw()));
    const strip = html('div', 'b-row');
    el.append(strip);
    draw();
    return off;
  },

  'c5-six-days': (el) => {
    const { S, W, g } = paper(el, 340, 390, 'How long four machines need to train a network, on a scale from minutes to thousands of years.');
    const scale = row(el), nets = row(el), rounds = row(el), say = note(el), H = 3600, D = 86400, Y = 365.25 * D, BASE = 4.6e17;
    // The two cards took six days in reality. That is a bit under a third of their top speed. All machines are given the same waste.
    const used = BASE / 3.162e12 / (6 * D);
    const M = [['a home computer, 1998', 0.27e9], ['one gaming card, 2012', 1.581e12], ['two gaming cards, 2012', 3.162e12], ['one newer card, 2020 (A100)', 19.5e12]];
    const words = (t) => { const [n, u] = t < 5400 ? [t / 60, 'minute'] : t < 1.5 * D ? [t / H, 'hour'] : t < 60 * D ? [t / D, 'day'] : t < 1.5 * Y ? [t / (Y / 12), 'month'] : [t / Y, 'year'], v = n < 10 ? Math.round(n) : +n.toPrecision(2); return `${big(v)} ${u}${v === 1 ? '' : 's'}`; };
    let net = 1, part = 1, now = 1, zoom = 0, stop = () => {};
    const lo = Math.log10(300), hi = Math.log10(8000 * Y), long = BASE / M[0][1] / used, X = (t) => 2 + (W - 6) * clamp(mix(t / (long * now), (Math.log10(t) - lo) / (hi - lo), zoom), 0, 1);
    const draw = () => {
      g.clear();
      const bottom = S ? 334 : 292, two = X(14 * D);
      if (zoom > 0.98) for (const [t, n] of [[H, S ? '1 hour' : '1 hour'], [D, '1 day'], [Y / 12, S ? '' : '1 month'], [Y, '1 year'], [10 * Y, S ? '' : '10 years'], [100 * Y, S ? '100 years' : '100 years'], [1000 * Y, S ? '' : '1,000 years']]) g.line(X(t), 20, X(t), bottom, { color: C.line, w: 1.5 }), n && g.text(X(t), 13, n, { at: 'middle', size: 13, color: C.ink2 });
      if (zoom > 0.98) g.line(two, 20, two, bottom + 8, { color: C.red, w: 2, dash: '5 5' });
      M.forEach(([name, speed], i) => {
        const t = (BASE * now) / speed / used, y = 34 + i * (S ? 74 : 64), teal = i === 2, x = X(t), t1 = words(t), left = x + 14 + t1.length * 9 > W;
        halo(g.text(2, y + 12, name, { bold: true, color: teal ? C.teal : C.ink }));
        g.rect(2, y + 20, Math.max(1, x - 2), 26, { r: 5, fill: teal ? C.teal : '#c4c4cc' });
        halo(g.text(left ? x - 10 : x + 9, y + 39, t1, { at: left ? 'end' : 'start', size: 16, bold: true, color: left && teal ? '#fff' : C.ink }), left ? (teal ? C.teal : '#c4c4cc') : '#fff');
      });
      if (zoom < 0.98) return;
      g.text(two + (S ? -20 : 0), bottom + 26, S ? '2 weeks: about as long as' : '2 weeks: about as long as people are willing to wait', { at: 'middle', size: 13.5, color: C.red, bold: true });
      if (S) g.text(two - 20, bottom + 44, 'people are willing to wait', { at: 'middle', size: 13.5, color: C.red, bold: true });
    };
    const go = () => { const a = Math.log10(now), b = Math.log10(net * part); stop(); stop = play(600, (t) => ((now = 10 ** mix(a, b, t)), draw())); };
    const HELLO = ['The true lengths. The bars of the three newer machines are there, but thinner than a hair. (Every machine here wastes as much time waiting as the two real cards did. Those took six days.)', 'Now the scale is squeezed, so that everything fits. From one line to the next it\'s 10 to 30 times longer. The bars look alike, so <b>read the times, not the lengths</b>.'];
    pick(scale, ['true lengths', 'squeeze the scale'], (k) => { const a = zoom; stop(); stop = play(900, (t) => ((zoom = mix(a, k, t)), draw())); say(HELLO[k]); });
    pick(nets, ['a tenth of AlexNet', 'AlexNet', 'ten times AlexNet'], (k) => ((net = [0.1, 1, 10][k]), go()), 1);
    pick(rounds, ['9 rounds', '90 rounds'], (k) => ((part = k ? 1 : 0.1), go()), 1);
    say(HELLO[0]);
    draw();
    return () => stop();
  },

  'c5-dropout-net': (el) => {
    const { S, W, g } = paper(el, 330, 560, 'A small network with some switches off, and a graph of what one switch in the next layer hears.');
    const modes = row(el), under = row(el), more = row(el), say = note(el), VAL = [2, 1, 3, 1, 3], N = VAL.length, full = sum(VAL);
    let r = dice(38), p = 0.5, exam = false, mask = [], seen = new Set(), heard = [], stop = () => {};
    const deal = () => ((mask = T(2 * N).map(() => r() >= p)), seen.add(mask.map(Number).join('')), heard.push(sum(VAL.map((v, i) => (mask[N + i] ? v : 0)))));
    const COL = S ? [18, 124, 236, 342] : [18, 134, 262, 372], Yof = (n, i) => 166 + (i - (n - 1) / 2) * (n === N ? 54 : 62);
    const draw = () => {
      g.clear();
      const layers = [4, N, N, 3], is = (l, i) => exam || l === 0 || l === 3 || mask[(l - 1) * N + i];
      for (let l = 0; l < 3; l++) for (let i = 0; i < layers[l]; i++) for (let j = 0; j < layers[l + 1]; j++) if (is(l, i) && is(l + 1, j)) g.line(COL[l], Yof(layers[l], i), COL[l + 1], Yof(layers[l + 1], j), { color: exam ? C.tealSoft : C.teal, w: exam ? 1 : 1.3, opacity: exam ? 0.9 : 0.5 });
      layers.forEach((n, l) => T(n).forEach((i) => {
        const x = COL[l], y = Yof(n, i), hidden = l === 1 || l === 2, up = is(l, i);
        if (up) g.circle(x, y, 16, { fill: hidden ? C.teal : '#fff', color: hidden ? '#fff' : l === 3 && i === 1 ? C.ink : C.faint, w: l === 3 && i === 1 ? 3.5 : 2 });
        else g.add('circle', { cx: x, cy: y, r: 15, fill: '#fff', stroke: C.faint, 'stroke-width': 1.5, 'stroke-dasharray': '4 4' }), g.line(x - 5, y - 5, x + 5, y + 5, { color: C.faint }), g.line(x - 5, y + 5, x + 5, y - 5, { color: C.faint });
        if (l === 2) up && g.text(x, y + 5.5, VAL[i], { at: 'middle', bold: true, color: '#fff', size: 15 });
      }));
      [1, 2].forEach((l) => g.text(COL[l], 316, exam ? `times ${+(1 - p).toFixed(1)}` : `${mask.slice((l - 1) * N, l * N).filter(Boolean).length} of ${N} talk`, { at: 'middle', size: 14, bold: true, color: exam ? C.teal : C.ink2 }));
      const gx = S ? 34 : 436, gy = S ? 378 : 66, w = S ? 312 : 236, h = S ? 142 : 206, few = heard.slice(-40), mean = sum(heard) / heard.length, q = full * (1 - p);
      g.text(S ? 2 : gx - 30, gy - 30, 'what the thick switch hears', { bold: true });
      const a = axes(g, { x: gx, y: gy, w, h, xs: [0, 40], ys: [0, 12], yt: [0, 3, 6, 9, 12] });
      few.forEach((v, i) => g.circle(a.X(i + 0.7), a.Y(v), 4, { fill: i === few.length - 1 && !exam ? C.teal : C.faint }));
      g.line(gx, a.Y(mean), gx + w, a.Y(mean), { color: C.ink2, w: 2, dash: '6 5' });
      if (exam) g.line(gx, a.Y(q), gx + w, a.Y(q), { color: C.teal, w: 4, opacity: 0.8 });
      g.text(gx, gy + h + 22, 'dots: one photo each. Dashed: their average', { size: S ? 13 : 12, color: C.ink2 });
      say(exam ? `Exam. Everybody talks, each at ${+(1 - p).toFixed(1)} of the volume: ${full} × ${+(1 - p).toFixed(1)} = <b>${+q.toFixed(1)}</b>. The average in training was <b>${mean.toFixed(1)}</b> after ${heard.length} photos.${Math.abs(mean - q) > 0.25 ? ' Go back, draw 100 more, and the two meet.' : ' The next layer hears what it is used to.'}` : `<b>${mask.filter((v) => !v).length} of the 10 switches are out</b> for this photo. The thick switch on the right adds up the numbers it still gets: <b>${heard.at(-1)}</b>. Average so far: ${mean.toFixed(1)}. You\'ve seen ${big(seen.size)} of the 2<sup>10</sup> = 1,024 possible halves. (Made-up numbers.)`);
      next.disabled = many.disabled = exam;
    };
    const mode = pick(modes, ['Training', 'Exam'], (k) => ((exam = !!k), draw()));
    const next = button(under, 'Next photo', () => (deal(), draw())), many = button(under, '100 photos', () => { stop(); let n = 0, id; const go = () => { deal(); deal(); deal(); deal(); draw(); if (++n < 25) id = setTimeout(go, 40); }; go(); stop = () => clearTimeout(id); });
    slider(more, { label: 'Chance to be off', min: 0, max: 0.9, step: 0.1, value: 0.5, fmt: (v) => v.toFixed(1) }, (v) => { stop(); p = v; heard = []; seen = new Set(); T(6).forEach(deal); draw(); });
    T(6).forEach(deal);
    draw();
    return () => stop();
  },

  'c5-top-five': (el) => {
    // The four photos and the first word of each list (with its chance) are what the real AlexNet said. The other words and chances are made up.
    const SHOTS = [
      ['dog', [['Airedale', 98.7, 1], ['Irish terrier', 0.5], ['otterhound', 0.3], ['Lakeland terrier', 0.2], ['wire-haired fox terrier', 0.1], ['Norfolk terrier', 0.1], ['Welsh terrier', 0.1]]],
      ['jaguar', [['jaguar', 72, 1], ['leopard', 21], ['cheetah', 5], ['snow leopard', 1], ['lynx', 0.5], ['tiger cat', 0.3], ['tiger', 0.2]]],
      ['catback', [['wombat', 57], ['beaver', 16], ['hamster', 9], ['tabby cat', 7, 1], ['otter', 5], ['armadillo', 3], ['porcupine', 2]]],
      ['sofacat', [['schipperke', 97.2], ['black grouse', 0.8], ['Labrador', 0.6], ['bow tie', 0.5], ['sofa', 0.4], ['Egyptian cat', 0.3, 1], ['Siamese cat', 0.2]]],
    ];
    const { S, g } = paper(el, 470, 520, 'Four photos, each with a list of seven guesses. A line shows how many guesses are allowed.');
    const under = row(el), say = note(el), pics = {};
    let k = 1, gone = false;
    const place = SHOTS.map(([, l]) => l.findIndex((v) => v[2]) + 1);
    const draw = () => {
      g.clear();
      SHOTS.forEach(([name, list], i) => {
        const w = S ? 176 : 332, x = S ? (i % 2) * 184 : (i % 2) * 348, y = ((i / 2) | 0) * (S ? 262 : 238) + 2, ok = place[i] <= k, ph = S ? 62 : 108, lx = S ? x + 4 : x + 122, rh = S ? 24 : 27, ly = S ? y + 88 : y + 19;
        pics[name] ? image(g, pics[name], x, y, ph, ph, { soft: true }) : g.rect(x, y, ph, ph);
        frame(g, x, y, ph, ph, ok ? C.teal : C.red, { w: 4 });
        S ? g.text(x + ph + 12, y + 38, ok ? '✓ right' : '× wrong', { bold: true, size: 17, color: ok ? C.teal : C.red }) : g.text(x + ph / 2, y + ph + 26, ok ? '✓ right' : '× wrong', { at: 'middle', bold: true, size: 18, color: ok ? C.teal : C.red });
        list.forEach(([word, p, yes], j) => {
          const Y = ly + j * rh, op = j < k ? 1 : 0.35, W2 = x + w - lx;
          g.rect(lx - 4, Y - 16, Math.max(3, (p / 100) * W2), rh - 5, { r: 4, fill: yes ? C.tealSoft : '#dcdce1', opacity: op });
          const t = g.text(lx + 4, Y - 0.5, `${yes ? '✓ ' : ''}${word}`, { size: S ? 13 : 14, bold: !!yes || j < k, color: yes ? C.teal : C.ink2 });
          t.setAttribute('opacity', yes ? 1 : op * 1.2 > 1 ? 1 : 0.6);
        });
        g.line(lx - 4, ly + (k - 1) * rh + 8, x + w, ly + (k - 1) * rh + 8, { color: C.ink, w: 2, dash: '6 4' });
      });
      const wrong = place.filter((v) => v > k).length;
      say(`Wrong: ${wrong} of 4. <b>Top-${k} error: ${wrong * 25} of 100.</b> ${k === 1 ? 'Only the first word counts.' : `The right word must be above the dashed line, in the first ${k}.`}`);
    };
    SHOTS.forEach(([name]) => pic(name).then((im) => !gone && ((pics[name] = im.src), draw())));
    slider(under, { label: 'Guesses allowed', min: 1, max: 7, step: 1, value: 1 }, (v) => ((k = v), draw()));
    draw();
    return () => (gone = true);
  },

  // Published results: Russakovsky and others, "ImageNet Large Scale Visual Recognition Challenge", 2015. The human: Andrej Karpathy, 2014.
  'c5-contest': (el) => {
    const B = [[2010, 28.2, 'NEC and Illinois', 'The company NEC, together with the University of Illinois. Measurements made by hand, and a straight cut at the end.'], [2011, 25.8, 'XRCE', 'The research lab of Xerox in Europe. Better measurements, still by hand. Two photos better in a year.'], [2012, 16.4, 'AlexNet', 'Every step learned. Nine photos better in a year. (Its winning entry, with extra photos to learn from: 15.3.)'], [2013, 11.7, 'Clarifai', 'The company Zeiler started. They looked inside AlexNet first, then fixed its first layers.'], [2014, 6.7, 'GoogLeNet', '22 layers, and far fewer knobs than AlexNet.'], [2015, 3.6, 'ResNet', 'Up to 152 layers, with roads around the blocks.']];
    const { S, W, g } = paper(el, 370, 330, 'Bars from 2010 to 2015: the best result of each year, in photos wrong out of 100.');
    const say = note(el), y0 = S ? 262 : 300, u = S ? 8.2 : 9.4, step = (W - (S ? 4 : 10)) / 6, bw = S ? 38 : 58;
    let sel = 2;
    const draw = () => {
      g.clear();
      g.add('defs', {}, node('pattern', { id: 'c5-hand', width: 8, height: 8, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, node('rect', { width: 8, height: 8, fill: '#d9d9de' }), node('rect', { width: 3, height: 8, fill: '#b1b1ba' })));
      B.forEach(([year, v, name, line], i) => {
        const x = (S ? 2 : 5) + i * step + (step - bw) / 2 - (i === 2 ? (S ? 8 : 16) : 0), q = g.group(), at = i === sel, made = i < 2;
        q.rect((S ? 2 : 5) + i * step, 10, step, y0 + 40, { fill: '#fff', opacity: 0.01 });
        if (i === 2) q.add('rect', { x: x + bw + (S ? 2 : 4), y: y0 - 26.2 * u, width: S ? 14 : 28, height: 26.2 * u, rx: 3, fill: 'none', stroke: C.muted, 'stroke-dasharray': '4 3', 'stroke-width': 1.5 });
        q.rect(x, y0 - v * u, bw, v * u, { r: 4, fill: made ? 'url(#c5-hand)' : C.teal, color: at ? C.ink : null, w: 2.5 });
        q.text(x + bw / 2, y0 - v * u + (i === 5 ? 21 : -8), v.toFixed(1), { at: 'middle', bold: true, size: S ? 15 : 18, color: made ? C.ink2 : i === 5 ? '#fff' : C.teal });
        q.text(x + bw / 2, y0 + 20, year, { at: 'middle', size: 14, bold: at });
        if (!S) q.text(x + bw / 2, y0 + 40, name.split(' ')[0], { at: 'middle', size: 13, color: C.ink2 });
        tap(q.el, `${year}, ${name}, ${v} of 100 wrong`, () => ((sel = i), draw()));
      });
      g.line(0, y0, W, y0, { color: C.faint, w: 1.5 });
      g.line(0, y0 - 5.1 * u, W, y0 - 5.1 * u, { color: C.red, w: 2, dash: '6 5' });
      halo(g.text(W - 2, y0 - 5.1 * u - (S ? 60 : 44), S ? 'one trained' : 'one trained human: 5.1', { at: 'end', size: 13.5, bold: true, color: C.red }));
      if (S) halo(g.text(W - 2, y0 - 5.1 * u - 43, 'human: 5.1', { at: 'end', size: 13.5, bold: true, color: C.red }));
      g.arrow(W - (S ? 6 : 8), y0 - 5.1 * u - 36, W - (S ? 6 : 8), y0 - 5.1 * u - 4, { color: C.red, head: 7 });
      const ty = S ? 306 : 362, c = (i) => (S ? 2 : 5) + i * step;
      g.text(c(1), ty, 'made by hand', { at: 'middle', bold: true, color: C.ink2 });
      g.text(c(4), ty, 'learned', { at: 'middle', bold: true, color: C.teal });
      g.text(c(3) - (S ? 6 : 12), y0 - 26.2 * u - (S ? 22 : 24), S ? 'second place' : 'second place 2012, still by hand: 26.2', { at: 'start', size: 13, color: C.ink2 });
      if (S) g.text(c(3) - 6, y0 - 26.2 * u - 6, '2012: 26.2', { size: 13, color: C.ink2 });
      const [year, v, name, line] = B[sel];
      say(`<b>${year}, ${name}: ${v} wrong of 100.</b> ${line}`);
    };
    draw();
  },

  'c5-momentum': (el) => {
    const { S, g } = paper(el, 300, 520, 'A ball on a bumpy curve, and three arrows that add up to its speed.');
    const under = row(el), offs = row(el), more = row(el), say = note(el), L = (w) => 0.5 * w * w + 0.25 * Math.sin(5 * w) + 0.4, slope = (w) => w + 1.25 * Math.cos(5 * w), sg = (v) => `${v < 0 ? '−' : '+'}${Math.abs(v).toFixed(3)}`;
    let w, v, eps = 0.05, use = [true, true, true], parts, trail, big1, steps, stop = () => {};
    const reset = () => ((w = 2.6), (v = 0), (parts = [0, 0, 0]), (trail = []), (big1 = 0.12), (steps = 0), step());
    const step = () => {
      parts = [use[0] ? 0.9 * v : 0, use[1] ? -0.0005 * eps * w : 0, use[2] ? -eps * slope(w) : 0];
      trail.push(w);
      v = sum(parts);
      w = clamp(w + v, -3.4, 3.4);
      steps++;
      big1 = Math.max(big1, Math.abs(v), ...parts.map(Math.abs));
    };
    const draw = () => {
      g.clear();
      const a = axes(g, { x: 14, y: 30, w: S ? 332 : 356, h: S ? 214 : 226, xs: [-3, 3], ys: [0, 5.4], xt: [-3, -2, -1, 0, 1, 2, 3], fmt: min, xl: 'the knob w' });
      g.text(10, 16, 'the loss', { bold: true });
      a.curve(L, { color: C.ink, w: 3 });
      trail.slice(-60).forEach((q) => g.circle(a.X(clamp(q, -3, 3)), a.Y(Math.min(5.4, L(q))) - 9, 5, { fill: C.tealSoft }));
      g.circle(a.X(clamp(w, -3, 3)), a.Y(Math.min(5.4, L(w))) - 11, 11, { fill: C.teal });
      const x0 = S ? 180 : 545, y0 = S ? 330 : 30, u = (S ? 120 : 112) / big1;
      [['speed kept: 0.9 × v', parts[0], C.blue], ['step size × slope', parts[2], C.red], ['pull to zero (× 1,000)', parts[1], C.muted, 1000], ['new speed', v, C.teal]].forEach(([name, q, color, zoom], i) => {
        const y = y0 + i * (S ? 46 : 64) + (i === 3 ? 6 : 0), d = q * (zoom || 1) * u;
        g.text(S ? 4 : 420, y, name, { size: 13.5, bold: true, color });
        g.text(S ? 354 : 676, y, sg(q).replace('0.000', zoom && q ? Math.abs(q).toFixed(6) : '0.000'), { at: 'end', size: 13.5, mono: true, bold: true, color });
        g.line(x0, y + 8, x0, y + 28, { color: C.faint, w: 1.5 });
        if (Math.abs(d) > 1.5) g.arrow(x0, y + 18, x0 + clamp(d, -128, 128), y + 18, { color, w: i === 3 ? 7 : 5, head: Math.min(i === 3 ? 17 : 14, Math.abs(d)) });
        if (i === 2) g.line(S ? 4 : 420, y + 38, S ? 354 : 676, y + 38, { color: C.line, w: 1.5 });
      });
    };
    const HELLO = 'One step done. The knob started at 2.6, and the slope says left. The deepest place is near −0.3. In between there are bumps.';
    const tell = () => say(!use[2] && !use[0] ? 'Without the slope and without speed, nothing moves it.' : Math.abs(v) > 0.004 || Math.abs(slope(w)) * eps > 0.004 && use[2] ? `Step ${steps}: the knob is at <b>${min(w.toFixed(2))}</b>.` : Math.abs(w + 0.28) < 0.2 ? `Step ${steps}: <b>it rolled through the bumps</b> and rests in the deepest place, ${min(w.toFixed(2))}.` : `Step ${steps}: <b>it is stuck in a bump</b> at ${min(w.toFixed(2))}. It lies there with no speed left.`);
    button(under, 'One step', () => (stop(), step(), draw(), tell()));
    button(under, 'Run', () => { stop(); let n = 0, id; const go = () => { step(); draw(); tell(); if (++n < 120) id = setTimeout(go, 50); }; go(); stop = () => clearTimeout(id); });
    button(under, 'Start again', () => (stop(), reset(), draw(), say(HELLO)));
    ['Keep the speed', 'Slope', 'Pull to zero'].forEach((t, i) => toggle(offs, t, true, (q) => { stop(); use[[0, 2, 1][i]] = q; reset(); draw(); say('Back at the start. Now press “Run”.'); }));
    slider(more, { label: 'Step size', min: 0.005, max: 0.3, step: 0.005, value: 0.05, fmt: (q) => q.toFixed(3) }, (q) => (eps = q));
    reset();
    draw();
    say(HELLO);
    return () => stop();
  },

  'c5-climb': (el) => {
    const { S, g } = paper(el, 296, 520, 'Grey noise that climbs towards what a frozen kernel likes, the kernel, and how loud it is after each step.');
    const pics = row(el), under = row(el), more = row(el), say = note(el), N = 24, WAY = [
      ['slanted edge', (x, y) => (x + y) * Math.exp(-(x * x + y * y) / 5)],
      ['spot', (x, y) => { const d = x * x + y * y; return Math.exp(-d / 1.6) - 0.35 * Math.exp(-d / 5); }],
      ['fine stripes', (x) => [1, -1.5, 1, -1.5, 1][x + 2]],
    ];
    let seed = 4, w, x, born, first, loud, curve, lam = 0, stop = () => {};
    const load = (k) => {
      w = table(5, 5, (i, j) => WAY[k][1](i - 2, j - 2));
      const mean = sum(w.flat()) / 25, size = sum(w.flat().map((v) => Math.abs(v - mean)));
      w = w.map((r) => r.map((v) => (2 * (v - mean)) / size));
    };
    const look = () => slide(x, w).map((r) => r.map((v) => Math.max(0, v)));
    const reset = () => { const r = dice(seed); x = table(N, N, () => clamp(0.5 + 0.12 * r.normal(), 0, 1)); born = x; first = loud = sum(look().flat()); curve = [loud]; };
    // Up the slope of: how loud everywhere, minus lambda times the squared gaps between neighbours.
    const climb = () => {
      const h = look(), up = table(N, N, () => 0);
      h.forEach((r, y) => r.forEach((v, q) => v > 0 && w.forEach((k, j) => k.forEach((u, i) => (up[y + j][q + i] += u)))));
      for (let y = 0; y < N; y++) for (let q = 0; q < N; q++) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (x[y + b]?.[q + a] !== undefined) up[y][q] -= 2 * lam * (x[y][q] - x[y + b][q + a]);
      x = x.map((r, y) => r.map((v, q) => clamp(v + 0.035 * up[y][q], 0, 1)));
      curve.push((loud = sum(look().flat())));
    };
    const a = S ? 214 : 262, P = S ? [73, 22] : [2, 24], K = S ? [2, 284] : [296, 24], ks = S ? 100 : 96;
    const draw = () => {
      g.clear();
      g.text(P[0], P[1] - 9, 'the photo, 24 × 24 dots', { bold: true });
      image(g, dots(N, N, (i, j) => T(3).map(() => x[j][i] * 255)), ...P, a);
      const top = Math.max(...w.flat().map(Math.abs));
      g.text(K[0], K[1] - 9, 'the frozen kernel', { bold: true });
      image(g, dots(5, 5, (i, j) => T(3).map(() => 127 + (w[j][i] / top) * 127)), ...K, ks);
      frame(g, ...K, ks, ks, C.muted, { w: 2 });
      const B = S ? [2, 414] : [296, 160];
      g.text(B[0], B[1] - 9, 'where it began', { bold: true });
      image(g, dots(N, N, (i, j) => T(3).map(() => born[j][i] * 255)), ...B, ks);
      const n = Math.max(50, curve.length - 1), t = Math.max(first * 4, ...curve) * 1.08, A = axes(g, { x: S ? 150 : 452, y: S ? 290 : 32, w: S ? 200 : 214, h: S ? 160 : 210, xs: [0, n], ys: [0, t], xt: [0, n], xl: 'steps' });
      g.text(S ? 150 : 452, S ? 275 : 15, 'how loud it is', { bold: true, color: C.teal });
      g.path(curve.map((v, i) => `${i ? 'L' : 'M'}${A.X(i)} ${A.Y(v)}`).join(''), { color: C.teal, w: 3 });
      g.circle(A.X(curve.length - 1), A.Y(loud), 6, { fill: C.teal });
    };
    const tell = () => say(curve.length < 2 ? 'Grey fog. The knobs of the kernel are frozen, and only the photo may change.' : `Step ${curve.length - 1}: the kernel is <b>${(loud / first).toFixed(loud / first < 10 ? 1 : 0)} times louder</b> than at the start. ${curve.length <= 30 ? '' : lam ? 'Smoother, and a little less loud. That is the price of the rule.' : 'Its own pattern is all over the photo, because it slides everywhere.'}`);
    pick(pics, WAY.map((v) => v[0]), (k) => (stop(), load(k), reset(), T(50).forEach(climb), draw(), tell()));
    button(under, 'Climb 1 step', () => (stop(), climb(), draw(), tell()));
    button(under, 'Climb 50 steps', () => { stop(); let n = 0, id; const go = () => { climb(); draw(); if (++n < 50) id = setTimeout(go, 45); else tell(); }; go(); stop = () => clearTimeout(id); });
    button(under, 'New noise', () => (stop(), seed++, reset(), draw(), tell()));
    slider(more, { label: 'Smoothing λ', min: 0, max: 1, step: 0.1, value: 0, fmt: (v) => v.toFixed(1) }, (v) => (stop(), (lam = v), reset(), T(50).forEach(climb), draw(), tell()));
    load(0);
    reset();
    T(50).forEach(climb);
    draw();
    tell();
    return () => stop();
  },

  'c5-meaning-map': (el) => {
    const { S, W, g } = paper(el, 408, 580, 'A map with animals in one corner and vehicles in the other, and a dog with lines to its nearest neighbours.');
    const under = row(el), say = note(el);
    // Name, place by meaning (legs, wheels), place by dots (dark, green), where its name stands. All made up.
    const P = [['cat', [9, 0], [8.4, 0.9], [0, 31, 'middle']], ['tiger', [8, 2], [7.1, 3.2], [0, -19, 'middle']], ['horse', [9.4, 3.8], [3, 7.4], [0, -21, 'middle']], ['lorry', [1, 9], [8.8, 2.9], [0, 31, 'middle']], ['car', [0.5, 7.6], [2, 1.5], [0, 27, 'middle']], ['bicycle', [2.6, 8.6], [4.6, 8.8], [26, 5, 'start']], ['horse cart', [6, 7], [5.3, 5.9], [-4, 31, 'middle']]];
    const HOME = [[7, 0], [6.5, 1.2]], u = S ? 27 : 33.5, X = (v) => (S ? 27 : 30) + v * u, Y = (v) => (S ? 312 : 356) - v * u;
    let t = 0, dog = [...HOME[0]], stop = () => {};
    const draw = () => {
      g.clear();
      const pts = P.map(([name, a, b, label]) => { const at = [mix(a[0], b[0], t), mix(a[1], b[1], t)]; return { name, at, label, d: Math.hypot(at[0] - dog[0], at[1] - dog[1]) }; }), by = [...pts].sort((a, b) => a.d - b.d), near = by.slice(0, 3);
      g.rect(X(0) - 15, Y(10) - 6, 10 * u + 33, 10 * u + 26, { r: 10, fill: '#f8f9fa' });
      const [ax, ay] = t < 0.5 ? ['more legs', 'more wheels'] : ['darker', 'greener'];
      g.arrow(X(0), Y(0) + 38, X(10), Y(0) + 38, { color: C.faint });
      halo(g.text(X(5), Y(0) + 43, ax, { at: 'middle', bold: true, color: C.ink2 }));
      g.arrow(X(0) - (S ? 22 : 25), Y(0), X(0) - (S ? 22 : 25), Y(10), { color: C.faint });
      g.text(X(0) - (S ? 26 : 12), Y(10) + (S ? -14 : 9), ay, { bold: true, color: C.ink2 });
      [...near].reverse().forEach((p) => g.line(X(dog[0]), Y(dog[1]), X(p.at[0]), Y(p.at[1]), { color: C.teal, w: p === near[0] || p.d - near[0].d < 0.05 ? 5 : 2, opacity: 0.75 }));
      for (const p of pts) {
        thing(g, p.name, X(p.at[0]), Y(p.at[1]), S ? 0.8 : 0.95);
        const [dx, dy, at] = t > 0.5 ? (p.name === 'tiger' ? [-22, 5, 'end'] : p.name === 'cat' ? [20, 12, 'start'] : [0, -20, 'middle']) : p.label;
        if (!S || near.includes(p)) halo(g.text(X(p.at[0]) + dx * (S ? 0.85 : 1), Y(p.at[1]) + dy * (S ? 0.9 : 1), p.name, { at, size: 13.5, bold: near.includes(p) }));
      }
      g.circle(X(dog[0]), Y(dog[1]), S ? 17 : 20, { fill: C.tealSoft, color: C.teal, w: 3 });
      thing(g, 'dog', X(dog[0]), Y(dog[1]), S ? 0.7 : 0.8);
      halo(g.text(X(dog[0]) - (S ? 21 : 25), Y(dog[1]) + 5, 'dog', { at: 'end', bold: true, size: 15, color: C.teal }));
      const lx = S ? 4 : 440, ly = S ? 404 : 44, far = S ? 170 : 116;
      g.text(lx, ly - 20, S ? 'how far from the dog' : 'how far from the dog', { bold: true });
      by.forEach((p, i) => {
        const y = ly + i * (S ? 24 : 34), hot = i < 3;
        g.text(lx, y + 6, p.name, { size: 14, bold: hot });
        g.rect(lx + 78, y - 5, Math.max(3, (p.d / 13) * far), 13, { r: 4, fill: hot ? C.teal : '#d5d5da' });
        g.text(lx + 86 + (p.d / 13) * far, y + 6, p.d.toFixed(1), { mono: true, size: 14, bold: hot });
      });
      say(t < 0.5 ? `The closest is <b>${near[0].name}${near[1].d - near[0].d < 0.05 ? ` and ${near[1].name}` : ''}</b>. Drag the dog somewhere else. (All places here are made up.)` : `By dots, the neighbours are <b>${near.map((p) => p.name).join(', ').replace(/, ([^,]*)$/, ' and $1')}</b>. Alike in dots. Not alike in meaning.`);
    };
    const move = (x, y) => ((dog = [clamp(x, 0, 10), clamp(y, 0, 10)]), draw());
    drag(g, (x, y) => (Math.hypot(x - X(dog[0]), y - Y(dog[1])) < 26 ? 1 : null), (_, x, y) => move((x - X(0)) / u, (Y(0) - y) / u));
    const off = keys(g, (dx, dy) => move(dog[0] + dx * 0.5, dog[1] - dy * 0.5));
    pick(under, ['by meaning', 'by dots'], (k) => { const a = t, d = [...dog]; stop(); stop = play(700, (q) => ((t = mix(a, k, q)), (dog = d.map((v, i) => mix(v, HOME[k][i], q))), draw())); });
    draw();
    return () => (off(), stop());
  },

  'c5-king-queen': (el) => {
    const { S, W, g } = paper(el, 400, 390, 'A map of words. The arrow from man to woman is copied to king and ends near queen.');
    const under = row(el), say = note(el), P = { man: [1, 1], woman: [1, 9], king: [9, 1], queen: [9, 8], boy: [0.5, 2.4], girl: [0.6, 7.6], prince: [7.2, 1.8], princess: [6.3, 8.1], castle: [6, 4.8] };
    const ux = S ? 31 : 58, uy = S ? 31 : 33, X = (v) => (S ? 34 : 60) + v * ux, Y = (v) => 352 - v * uy;
    let two = false, any = false;
    const draw = () => {
      g.clear();
      const [a, b, c] = two ? ['man', 'king', 'woman'] : ['man', 'woman', 'king'], end = [P[c][0] + P[b][0] - P[a][0], P[c][1] + P[b][1] - P[a][1]];
      const best = Object.entries(P).filter(([n]) => any || ![a, b, c].includes(n)).map(([n, p]) => [Math.hypot(p[0] - end[0], p[1] - end[1]), n]).sort((p, q) => p[0] - q[0])[0];
      g.rect(X(0) - 20, Y(10) - 14, 10 * ux + 40, 10 * uy + 28, { r: 10, fill: '#f8f9fa' });
      g.arrow(X(0), Y(0) + 26, X(10), Y(0) + 26, { color: C.faint });
      halo(g.text(X(5), Y(0) + 31, 'more royal', { at: 'middle', bold: true, color: C.ink2 }));
      g.arrow(X(0) - 26, Y(0), X(0) - 26, Y(10), { color: C.faint });
      g.text(X(0) - 13, Y(10) + 3, 'more female', { bold: true, color: C.ink2 });
      const go = (p, q, o) => { const x = X(p[0]), y = Y(p[1]), d = Math.hypot(X(q[0]) - x, Y(q[1]) - y) || 1, k = Math.min(0.4, 9 / d); g.arrow(mix(x, X(q[0]), k), mix(y, Y(q[1]), k), mix(X(q[0]), x, o.dash ? 0 : k), mix(Y(q[1]), y, o.dash ? 0 : k), { color: C.teal, w: 4, head: 14, ...o }); };
      go(P[a], P[b], {});
      go(P[c], end, { dash: '8 7' });
      const [bx, by] = P[best[1]];
      g.line(X(end[0]), Y(end[1]), X(bx), Y(by), { color: C.amber, w: 3 });
      g.circle(X(bx), Y(by), 14, { fill: C.amberSoft, color: C.amber, w: 3.5 });
      for (const [n, [x, y]] of Object.entries(P)) {
        const main = [a, b, c].includes(n), hit = n === best[1], side = x > 8 || n === 'princess' ? 'end' : 'start';
        g.circle(X(x), Y(y), main || hit ? 7.5 : 5, { fill: main ? C.teal : hit ? C.amber : C.faint });
        halo(g.text(X(x) + (side === 'end' ? -1 : 1) * (hit ? 20 : 13), Y(y) + 5, n, { at: side, size: main || hit ? 17 : 13.5, bold: main || hit, color: main ? C.teal : hit ? '#92580a' : C.muted }));
      }
      const ex = X(end[0]), ey = Y(end[1]);
      g.path(`M${ex - 7} ${ey - 7}l14 14m0 -14l-14 14`, { color: C.ink, w: 3 });
      say(`<b>${two ? 'woman − man + king' : 'king − man + woman'}</b> lands ${best[0].toFixed(1)} from <b>${best[1]}</b>. ${[a, b, c].includes(best[1]) ? 'It found a word it started from. That is why those are not allowed.' : '(All places are made up.)'}`);
    };
    drag(g, (x, y) => Object.keys(P).map((n) => [Math.hypot(x - X(P[n][0]), y - Y(P[n][1])), n]).sort((a, b) => a[0] - b[0]).filter((v) => v[0] < 24)[0]?.[1], (n, x, y) => ((P[n] = [clamp((x - X(0)) / ux, 0, 10), clamp((Y(0) - y) / uy, 0, 10)]), draw()));
    pick(under, ['man to woman', 'man to king'], (k) => ((two = !!k), draw()));
    toggle(under, 'Allow the words we started from', false, (v) => ((any = v), draw()));
    draw();
  },

  'c5-flatten': (el) => {
    const { S, W, g } = paper(el, 330, 590, 'Four groups of points in a room, and the same points pressed flat onto paper.');
    const under = row(el), more = row(el), say = note(el), r = dice(21), KIND = [['cats', [0, 0.1, 0], C.teal], ['dogs', [0.3, 0.1, 1.6], C.blue], ['cars', [1.8, 0.2, 0], C.amber], ['ships', [1.7, 1.6, 1.4], C.muted]];
    const pts = KIND.flatMap(([, c], k) => T(14).map((i) => ({ k, p: c.map((v) => v + (i ? r.normal() * 0.17 : 0)) }))), mid = [0.95, 0.5, 0.75];
    const gap = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));
    let deg = 169, keep = false, flat = null, stop = () => {};
    // Turn the room around its upright axis. The paper gets what is left when the depth is thrown away.
    const turned = (p) => { const a = (deg * Math.PI) / 180, x = p[0] - mid[0], z = p[2] - mid[2]; return [x * Math.cos(a) + z * Math.sin(a), p[1] - mid[1], z * Math.cos(a) - x * Math.sin(a)]; };
    const mark = (q, k, x, y, s, op = 1) => {
      const o = { fill: KIND[k][2], color: '#fff', w: 1, opacity: op };
      if (k === 0) q.circle(x, y, s, o);
      else if (k === 1) q.rect(x - s * 0.9, y - s * 0.9, s * 1.8, s * 1.8, { ...o, r: 1 });
      else q.path(k === 2 ? `M${x} ${y - s * 1.2}L${x + s * 1.1} ${y + s * 0.8}H${x - s * 1.1}Z` : `M${x} ${y - s * 1.3}L${x + s * 1.1} ${y}L${x} ${y + s * 1.3}L${x - s * 1.1} ${y}Z`, o);
    };
    const u = S ? 78 : 88, A = S ? [180, 150] : [165, 172], B = S ? [180, 428] : [520, 172];
    // The room is seen a little from above and from the side.
    const room = ([x, y, z]) => { const c = 0.82, s = 0.57, X = x * c + z * s, Z = z * c - x * s; return [A[0] + X * u * 0.95, A[1] - (y * 0.94 - Z * 0.34) * u * 0.95, Z]; };
    const draw = () => {
      g.clear();
      g.text(4, 16, 'the room: three directions', { bold: true });
      const box = [[-1.35, -1.35], [1.35, -1.35], [1.35, 1.35], [-1.35, 1.35]].map(([x, z]) => { const a = (deg * Math.PI) / 180; return room([x * Math.cos(a) + z * Math.sin(a), -0.95, z * Math.cos(a) - x * Math.sin(a)]); });
      g.path(`M${box.map((q) => `${q[0]} ${q[1]}`).join('L')}Z`, { fill: '#f1f2f4', color: C.line, w: 1.5 });
      const all = pts.map(({ k, p }) => { const t = turned(p); return { k, t, at: room(t), ground: room([t[0], -0.95, t[2]]) }; });
      all.forEach((q, i) => i % 14 === 0 && g.line(q.at[0], q.at[1], q.ground[0], q.ground[1], { color: C.faint, w: 1, dash: '3 4' }));
      const two = flat && keep ? flat : all.map((q) => [q.t[0], q.t[1]]), PX = (q) => [B[0] + q[0] * u, B[1] - q[1] * u];
      [...all].sort((a, b) => a.at[2] - b.at[2]).reverse().forEach((q) => mark(g, q.k, q.at[0], q.at[1], 5.5));
      const pw = S ? 300 : 300, ph = S ? 226 : 262;
      g.text(B[0] - pw / 2, S ? 300 : 16, keep ? 'the paper: neighbours kept' : 'the paper: its shadow', { bold: true });
      g.rect(B[0] - pw / 2, B[1] - ph / 2, pw, ph, { r: 8, fill: '#fff', color: C.faint, w: 1.5 });
      two.forEach((q, i) => mark(g, all[i].k, ...PX(q), 5.5, 0.85));
      for (const [f, ok] of [[(i) => all[i].at, 1], [(i) => PX(two[i]), 2]]) { const a = f(0), b = f(14); g.line(a[0], a[1], b[0], b[1], { color: C.red, w: 3 }); for (const q of [a, b]) g.circle(q[0], q[1], 8, { fill: 'none', color: C.red, w: 2.5 }); }
      KIND.forEach(([name], k) => {
        const c = (f) => { const m = T(14).map((i) => f(k * 14 + i)); return [sum(m.map((v) => v[0])) / 14, Math.min(...m.map((v) => v[1]))]; }, [x, y] = c((i) => all[i].at);
        halo(g.text(x, y - 13, name, { at: 'middle', bold: true, size: 14, color: KIND[k][2] === C.muted ? C.ink2 : KIND[k][2] }));
        if (keep && flat) { const [x2, y2] = c((i) => PX(two[i])); halo(g.text(x2, y2 - 12, name, { at: 'middle', bold: true, size: 14, color: KIND[k][2] === C.muted ? C.ink2 : KIND[k][2] })); }
      });
      say(`The red line joins one cat with one dog: <b>${gap(pts[0].p, pts[14].p).toFixed(1)}</b> apart in the room, <b>${gap(two[0], two[14]).toFixed(1)}</b> on the paper. ${keep ? 'The neighbours are saved. How far one heap is from the next means nothing now.' : gap(two[0], two[14]) < 0.5 ? 'In the shadow, strangers sit on top of each other.' : 'From this side the shadow keeps them apart.'}`);
    };
    // Pairs that are close in the room pull towards their true distance. All others push a little.
    const settle = () => {
      let n = 0, id;
      flat = pts.map(({ p }) => turned(p).slice(0, 2));
      const near = pts.map((a) => pts.map((b) => gap(a.p, b.p)));
      const go = () => {
        for (let q = 0; q < 3; q++) {
          const f = flat.map(() => [0, 0]);
          for (let i = 0; i < 56; i++) for (let j = 0; j < 56; j++) if (i !== j) {
            const dx = flat[i][0] - flat[j][0] || 0.001 * (i - j), dy = flat[i][1] - flat[j][1] || 0.001, d = Math.hypot(dx, dy) + 1e-6, m = near[i][j] < 0.7 ? (0.05 * (near[i][j] - d)) / d : d < 1.2 ? (0.012 * (1.2 - d)) / d : 0;
            f[i][0] += m * dx;
            f[i][1] += m * dy;
          }
          flat = flat.map((v, i) => [clamp(v[0] + clamp(f[i][0], -0.1, 0.1), -1.55, 1.55), clamp(v[1] + clamp(f[i][1], -0.1, 0.1), -1.2, 1.1)]);
        }
        draw();
        if (++n < 70) id = setTimeout(go, 25);
      };
      go();
      stop = () => clearTimeout(id);
    };
    const mode = pick(under, ['a shadow', 'keep the neighbours'], (k) => (stop(), (keep = !!k), keep ? settle() : draw()));
    slider(more, { label: 'Turn the room', min: 0, max: 180, step: 1, value: 169, fmt: (v) => `${v}°` }, (v) => { deg = v; if (keep) mode.set(0); else draw(); });
    draw();
    return () => stop();
  },

  // Real data of the film (tools/alexnet/near.py): 96 photos, and for each its five closest by AlexNet's 4,096 numbers.
  'c5-small-atlas': (el) => {
    const { S, W, g } = paper(el, 520, 560, 'A map of 96 real photos. Photos that AlexNet finds alike pull each other together.');
    const under = row(el), say = note(el), r = dice(4), MH = S ? 470 : 430, GX = S ? 5 : 8, GY = S ? 7 : 6, s = S ? 27 : 38;
    let gone = false, stop = () => {}, step = 0, sel = -1, map, crops, xy, start, end;
    const fit = (q) => { const [a, b] = [0, 1].map((k) => [Math.min(...q.map((v) => v[k])), Math.max(...q.map((v) => v[k]))]); return q.map((v) => [s / 2 + 2 + ((v[0] - a[0]) / (a[1] - a[0])) * (W - s - 4), s / 2 + 2 + ((v[1] - b[0]) / (b[1] - b[0])) * (MH - s - 4)]); };
    // Friends pull, everybody pushes a little. The pushing is what keeps the heaps apart.
    const settle = () => {
      let q = start.map(([x, y]) => [(x / W - 0.5) * 4, (y / MH - 0.5) * 4]);
      for (let n = 0; n < 500; n++) {
        const f = q.map(() => [0, 0]), pull = 0.06, heat = 1 - n / 520;
        q.forEach((a, i) => {
          for (const j of map.nm[i]) for (const k of [0, 1]) { const d = (q[j][k] - a[k]) * pull; f[i][k] += d; f[j][k] -= d; }
          q.forEach((b, j) => { if (i === j) return; const dx = a[0] - b[0], dy = a[1] - b[1], m = 0.028 / (dx * dx + dy * dy + 0.02); f[i][0] += dx * m; f[i][1] += dy * m; });
        });
        q = q.map((v, i) => v.map((c, k) => c + clamp(f[i][k], -0.3, 0.3) * heat));
      }
      // Photos that lie on top of each other are pushed apart, so that they can be seen.
      q = fit(q);
      for (let n = 0; n < 120; n++) q.forEach((a, i) => q.forEach((b, j) => { if (j <= i) return; const dx = a[0] - b[0] || 0.1, dy = a[1] - b[1] || 0.1, d = Math.hypot(dx, dy), m = Math.max(0, s * 0.95 - d) / d / 4; a[0] = clamp(a[0] + dx * m, s / 2 + 2, W - s / 2 - 2); a[1] = clamp(a[1] + dy * m, s / 2 + 2, MH - s / 2 - 2); b[0] = clamp(b[0] - dx * m, s / 2 + 2, W - s / 2 - 2); b[1] = clamp(b[1] - dy * m, s / 2 + 2, MH - s / 2 - 2); }));
      return q;
    };
    const photo = (q, i, x, y, k) => image(q, crops[i], x - k / 2, y - k / 2, k, k, { soft: true });
    const draw = () => {
      g.clear();
      if (step < 2) return xy.forEach(([x, y], i) => photo(g, i, x, y, s));
      const cw = W / GX, ch = MH / GY, k = Math.min(cw, ch) - 12, piles = T(GX * GY).map(() => []);
      xy.forEach(([x, y], i) => piles[Math.min(GY - 1, (y / ch) | 0) * GX + Math.min(GX - 1, (x / cw) | 0)].push(i));
      piles.forEach((p, c) => {
        const x = (c % GX) * cw, y = ((c / GX) | 0) * ch;
        g.rect(x + 1.5, y + 1.5, cw - 3, ch - 3, { r: 6, fill: p.length ? '#fff' : '#f8f8f9', color: c === sel ? C.teal : C.line, w: c === sel ? 3.5 : 1.2 });
        if (!p.length) return;
        const m = [0, 1].map((q) => sum(p.map((i) => xy[i][q])) / p.length), best = [...p].sort((a, b) => Math.hypot(xy[a][0] - m[0], xy[a][1] - m[1]) - Math.hypot(xy[b][0] - m[0], xy[b][1] - m[1]))[0], q = g.group();
        photo(q, best, x + cw / 2, y + ch / 2, k);
        halo(q.text(x + cw - 7, y + ch - 8, p.length, { at: 'end', bold: true, size: 14 }));
        tap(q.el, `a pile of ${p.length} photos`, () => ((sel = c), draw()));
      });
      if (sel < 0 || !piles[sel].length) return g.text(4, MH + 28, 'Tap a square to see its pile.', { color: C.muted });
      const n = piles[sel].length, z = Math.min(S ? 58 : 66, W / n - 4);
      piles[sel].forEach((i, j) => photo(g, i, 2 + z / 2 + j * (z + 4), MH + 14 + z / 2, z));
    };
    const TELL = ['Ninety-six photos, thrown on the paper. Nobody lives next to a friend, except by luck.', 'Every photo pulled at its five closest friends, and pushed the others away. That gave this map.', 'One photo stands for each pile. The number says how many are in it.'];
    const fly = (a, b) => { stop(); stop = play(1400, (t) => ((xy = a.map((v, i) => [mix(v[0], b[i][0], t), mix(v[1], b[i][1], t)])), draw())); };
    g.text(W / 2, 200, 'loading the photos', { at: 'middle', color: C.muted });
    import('../../sets/near/data.js').then(async (d) => {
      const im = new Image(), c = document.createElement('canvas');
      im.src = d.atlas;
      await im.decode();
      if (gone) return;
      map = d.map;
      // Cut the one big sheet into 96 small pictures.
      const w = im.width / map.cols, h = im.height / map.rows;
      c.width = c.height = 112;
      crops = T(96).map((i) => (c.getContext('2d').drawImage(im, (i % map.cols) * w, ((i / map.cols) | 0) * h, w, h, 0, 0, 112, 112), c.toDataURL('image/jpeg', 0.85)));
      start = T(96).map(() => [s / 2 + 2 + r() * (W - s - 4), s / 2 + 2 + r() * (MH - s - 4)]);
      end = settle();
      xy = start;
      draw();
      say(TELL[0]);
      pick(under, ['1. thrown at random', '2. friends pull', '3. lay a grid'], (k) => {
        const was = step;
        step = k;
        sel = -1;
        say(TELL[k]);
        if (k === 0) fly(xy, start);
        else if (k === 1 && was === 0) fly(xy, end);
        else stop(), (xy = end), draw();
      });
    });
    return () => ((gone = true), stop());
  },

  'c5-nothing': (el) => {
    const { S, g } = paper(el, 216, 376, 'A cat face goes into a block with random knobs. Without the road noise comes out. With the road the cat comes out.');
    const under = row(el), say = note(el), r = dice(8), N = 16, face = table(N, N, (x, y) => catGrey(x, y) / 255);
    let size = 0.05, w;
    const roll = () => (w = T(3).map(() => T(3).map(() => 2 * r() - 1)));
    const draw = () => {
      g.clear();
      const F = table(N, N, (x, y) => size * sum(T(9).map((i) => w[(i / 3) | 0][i % 3] * (face[clamp(y + ((i / 3) | 0) - 1, 0, N - 1)][clamp(x + (i % 3) - 1, 0, N - 1)]))));
      const s = S ? 150 : 180, at = S ? [[105, 24], [4, 222], [206, 222]] : [[2, 30], [250, 30], [498, 30]];
      [['goes in: x', face], ['no road: F(x)', F], ['with the road: F(x) + x', F.map((q, y) => q.map((v, x) => v + face[y][x]))]].forEach(([name, M, ], k) => {
        const [x, y] = at[k];
        g.text(x + s / 2, y - 9, S && k === 2 ? 'road: F(x) + x' : name, { at: 'middle', bold: true, color: k === 2 ? C.teal : k ? C.red : C.ink });
        image(g, dots(N, N, (i, j) => T(3).map(() => clamp(M[j][i], 0, 1) * 255)), x, y, s);
        frame(g, x, y, s, s, k === 2 ? C.teal : k ? C.red : C.faint);
      });
      if (S) g.arrow(140, 180, 100, 200, { color: C.faint }), g.arrow(220, 180, 260, 200, { color: C.faint });
      else g.arrow(190, 120, 240, 120, { color: C.faint });
      const miss = (M) => Math.sqrt(sum(M.flatMap((q, y) => q.map((v, x) => (v - face[y][x]) ** 2))) / N / N) * 255, a = miss(F), b = miss(F.map((q, y) => q.map((v, x) => v + face[y][x])));
      say(`How wrong is a dot, on average, from 0 to 255? Without the road <b>${Math.round(a)}</b>, with the road <b>${Math.round(b)}</b>. ${size === 0 ? 'All knobs at zero: with the road, the block does exactly nothing.' : 'The block has learned nothing yet.'}`);
    };
    slider(under, { label: 'Size of the knobs', min: 0, max: 0.3, step: 0.01, value: size, fmt: (v) => v.toFixed(2) }, (v) => ((size = v), draw()));
    button(under, 'Other random knobs', () => (roll(), draw()));
    roll();
    draw();
  },

  'c5-skip': (el) => {
    const { S, W, g } = paper(el, 440, 440, 'A tower of layers with a band of blame running down through it, and a graph of how much arrives.');
    const under = row(el), more = row(el), say = note(el), r = dice(12), F = T(60).map(() => [0.6 + 0.4 * r(), 1 + (r() - 0.5) * 0.2]);
    let n = 20, road = 0;
    const left = (k, to) => F.slice(0, to).reduce((a, f) => a * f[k], 1);
    const nice = (v) => (v >= 0.095 ? v.toFixed(1) : v >= 0.0095 ? `${Math.round(v * 100)} hundredth${Math.round(v * 100) === 1 ? '' : 's'}` : v >= 0.00095 ? `${Math.round(v * 1000)} thousandth${Math.round(v * 1000) === 1 ? '' : 's'}` : v >= 1e-6 ? `${big(v * 1e6)} millionth${Math.round(v * 1e6) === 1 ? '' : 's'}` : 'less than a millionth');
    const draw = () => {
      g.clear();
      const cx = S ? 54 : 130, w = S ? 84 : 140, y0 = 44, h = 340 / n, band = (v) => Math.min(1.5, v) * (S ? 50 : 76);
      g.text(S ? 4 : cx, 16, 'blame goes in', { at: S ? 'start' : 'middle', bold: true, color: C.teal });
      g.path(`M${cx - band(1) / 2} 24h${band(1)}V${y0}h${-band(1)}Z`, { fill: C.teal });
      let v = 1;
      T(n).forEach((i) => {
        const y = y0 + i * h, m = h > 12 ? 3 : h > 7 ? 1.5 : 0.7, next = v * F[i][road];
        g.rect(cx - w / 2, y + m, w, h - 2 * m, { r: Math.min(6, h / 3), fill: '#ececef' });
        g.path(`M${cx - band(v) / 2} ${y}H${cx + band(v) / 2}L${cx + band(next) / 2} ${y + h}H${cx - band(next) / 2}Z`, { fill: C.teal });
        if (road) { const b = Math.min(S ? 16 : 26, 6 + h); g.path(`M${cx + w / 2} ${y + m + 1}q${b} ${h / 2 - m} 0 ${h - 2 * m - 2}`, { color: C.blue, w: h > 10 ? 2.5 : 1.5 }); }
        v = next;
      });
      if (band(v) > 0.4) g.path(`M${cx - band(v) / 2} 384h${band(v)}v18h${-band(v)}Z`, { fill: C.teal });
      g.text(S ? 4 : cx, 424, `arrives: ${nice(v)}`, { at: S ? 'start' : 'middle', bold: true, size: S ? 14 : 16, color: v < 0.05 ? C.red : C.teal });
      const gx = S ? 222 : 396, gw = S ? 126 : 270, a = axes(g, { x: gx, y: 48, w: gw, h: 316, xs: [0, 60], ys: [-8, 1], xt: S ? [20, 60] : [20, 40, 60], yt: [0, -2, -4, -6, -8], xl: 'layers', fmt: (t) => (t < 0 ? { '-2': 'a hundredth', '-4': S ? '1 of 10,000' : 'a ten-thousandth', '-6': 'a millionth', '-8': '' }[t] : t || 'all of it') });
      g.text(S ? 176 : 330, 16, S ? 'how much arrives' : 'how much blame arrives', { bold: true });
      [0, 1].forEach((k) => {
        const line = T(61).map((i) => `${i ? 'L' : 'M'}${a.X(i)} ${a.Y(Math.log10(left(k, i)))}`).join('');
        g.path(line, { color: k === road ? (k ? C.blue : C.teal) : '#d0d0d6', w: k === road ? 4 : 2.5 });
      });
      halo(g.text(a.X(S ? 2 : 6), a.Y(0) - 12, 'with roads', { bold: true, size: 14, color: road ? C.blue : C.faint }));
      halo(g.text(a.X(S ? 4 : 12), a.Y(S ? -5.2 : -4.8), 'plain', { bold: true, size: 14, color: road ? C.faint : C.teal }));
      g.circle(a.X(n), a.Y(Math.log10(left(road, n))), 7, { fill: road ? C.blue : C.teal, color: '#fff', w: 2 });
      say(`${n} layers, ${road ? 'each with a road around it' : 'no roads'}: <b>${nice(v)}</b> of the blame reaches the first layer. ${road ? v > 0.75 ? 'It gets there nearly whole.' : 'However high the tower, a good part of it gets there.' : n > 12 ? 'The first layers learn almost nothing.' : 'Now make the tower higher.'} (The slopes are made up.)`);
    };
    slider(under, { label: 'Layers', min: 2, max: 60, step: 1, value: 20 }, (v) => ((n = v), draw()));
    pick(more, ['plain', 'with roads'], (k) => ((road = k), draw()));
    draw();
  },

  'c5-patches': (el) => {
    const { S, W, g } = paper(el, 330, 540, 'A photo cut into squares, and the same squares laid out in a line like words.');
    const under = row(el), more = row(el), say = note(el), src = boat(224), href = src.toDataURL(), SIZES = [8, 14, 16, 28, 32, 56];
    let size = 16, all = false, at = [12, 3];
    const a = S ? 280 : 300, P = S ? [40, 22] : [2, 24], Q = S ? [4, 344] : [352, 24], QW = S ? 352 : 326;
    const draw = () => {
      g.clear();
      const n = 224 / size, u = a / n, count = n * n, sees = (i, j) => all || (Math.abs(i - at[0]) < 2 && Math.abs(j - at[1]) < 2);
      g.text(P[0], 14, 'the photo', { bold: true });
      image(g, href, ...P, a, a, { soft: true });
      // Squares that the chosen one can't see are pale.
      let pale = '';
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) if (!sees(i, j)) pale += `M${P[0] + i * u} ${P[1] + j * u}h${u}v${u}h${-u}Z`;
      if (pale) g.path(pale, { fill: '#ffffff88', color: 'none' });
      g.path(T(n + 1).map((i) => `M${P[0] + i * u} ${P[1]}v${a}M${P[0]} ${P[1] + i * u}h${a}`).join(''), { color: '#fff', w: n > 20 ? 0.8 : 1.6 });
      const mid = (i, j) => [P[0] + (i + 0.5) * u, P[1] + (j + 0.5) * u], c = mid(...at);
      let wires = '';
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) if (sees(i, j)) wires += `M${c}L${mid(i, j)}`;
      g.path(wires, { color: C.teal, w: all ? (n > 20 ? 0.35 : 0.9) : 1.8, opacity: all ? 0.8 : 1 });
      frame(g, P[0] + at[0] * u, P[1] + at[1] * u, u, u, C.teal, { w: 4 });
      const cols = Math.ceil(Math.sqrt(count * (S ? 1.9 : 1.35))), t = QW / cols;
      g.text(Q[0], Q[1] - 10, 'the same squares, read like words', { bold: true });
      const m = t > 12 ? 3 : t > 8 ? 1.5 : 0.8, row0 = (k) => [Q[0] + (k % cols) * t, Q[1] + ((k / cols) | 0) * t];
      const c2 = document.createElement('canvas'), px = Math.min(2, window.devicePixelRatio || 1) * 1.5, rows = Math.ceil(count / cols);
      c2.width = QW * px;
      c2.height = rows * t * px;
      const k2 = c2.getContext('2d');
      T(count).forEach((k) => {
        const [x, y] = [(k % cols) * t, ((k / cols) | 0) * t], i = k % n, j = (k / n) | 0;
        k2.globalAlpha = sees(i, j) ? 1 : 0.45;
        k2.drawImage(src, i * size, j * size, size, size, (x + m / 2) * px, (y + m / 2) * px, (t - m) * px, (t - m) * px);
      });
      image(g, c2.toDataURL(), Q[0], Q[1], QW, rows * t, { soft: true });
      const pick1 = at[1] * n + at[0], [qx, qy] = row0(pick1);
      frame(g, qx + 0.5, qy + 0.5, t - 1, t - 1, C.teal, { w: 3 });
      say(`Squares: ${n} × ${n} = <b>${big(count)}</b>. Numbers in one: ${size} × ${size} × 3 = <b>${big(size * size * 3)}</b>.<br>If each looks at each, that's ${big(count)} × ${big(count)} = <b>${big(count * count)} pairs</b>.<br>${all ? 'Attention: the framed square looks at every other one, at once.' : 'Sliding kernel: the framed square is mixed only with the ones that touch it.'}`);
    };
    drag(g, (x, y) => (x > P[0] && y > P[1] && x < P[0] + a && y < P[1] + a ? 1 : null), (_, x, y) => { const u = a / (224 / size), q = [Math.floor((x - P[0]) / u), Math.floor((y - P[1]) / u)].map((v) => clamp(v, 0, 224 / size - 1)); if (q[0] !== at[0] || q[1] !== at[1]) (at = q), draw(); });
    slider(under, { label: 'Side of a square', min: 0, max: 5, step: 1, value: 2, fmt: (v) => `${SIZES[v]} dots` }, (v) => { const f = [(at[0] + 0.5) * size, (at[1] + 0.5) * size]; size = SIZES[v]; at = f.map((q) => Math.floor(q / size)); draw(); });
    pick(more, ['sliding kernel', 'attention'], (k) => ((all = !!k), draw()));
    draw();
  },

  // The same dice, photos and first knobs as the program on the page, so both grow the same two slides.
  'c5-tiny-eye': (el) => {
    const { S, W, g } = paper(el, 340, 486, 'A photo of 5 by 5 dots, two slides with their answers, and what the eye says: stands or lies.');
    const draws = row(el), under = row(el), say = note(el), HOLES = [0, 1, 2, 5, 6, 7, 10, 11, 12], LINES = [[(x) => x === 2, 'standing line'], [(_, y) => y === 1, 'lying line'], [(x, y) => x === y, 'slanted line']];
    const grown = (r, stands) => { const p = T(25).map(() => r() * 0.4), at = 1 + Math.floor(r() * 3); T(5).forEach((t) => (p[stands ? 5 * t + at : 5 * at + t] = 1)); return p; };
    const exam0 = dice(999), EXAM = T(200).map((k) => [grown(exam0, k % 2), k % 2]);
    let r, w, c, d, seen, score, p = T(25).map((i) => (i % 5 === 2 ? 1 : 0.2)), kind = 0, stop = () => {};
    const look = (q) => {
      const h = w.map((k) => HOLES.map((at) => Math.max(0, sum(k.map((v, i) => v * q[at + HOLES[i]]))))), a = h.map((v) => sum(v) / 9);
      return { h, a, says: 1 / (1 + Math.exp(-(c[0] * a[0] + c[1] * a[1] + d))) };
    };
    const exam = () => EXAM.filter(([q, t]) => (look(q).says > 0.5) === !!t).length / 2;
    const reset = () => { let q = 5; r = () => (q = (q * 5581 + 777) % 65536) / 65536; w = T(2).map(() => HOLES.map(() => 2 * r() - 1)); c = [1, -1]; d = 0; seen = 0; score = [[0, exam()]]; };
    const learn = (n) => {
      T(n).forEach(() => {
        const t = ++seen % 2, q = grown(r, t), { h, a, says } = look(q), e = says - t;
        d -= 0.3 * e;
        T(2).forEach((m) => {
          const open = HOLES.filter((_, i) => h[m][i] > 0);
          w[m] = w[m].map((k, i) => k - (0.3 * e * c[m] * sum(open.map((at) => q[at + HOLES[i]]))) / 9);
          c[m] -= 0.3 * e * a[m];
        });
      });
      score.push([seen, exam()]);
    };
    const s = S ? 32 : 36, P = S ? [2, 26] : [2, 64], k = S ? 30 : 36, KX = S ? 2 : 238, HX = S ? 134 : 392, RY = S ? [218, 338] : [26, 160];
    const knob = (v) => { const t = Math.min(1, Math.abs(v) / 2.4) ** 0.8, to = v < 0 ? [220, 38, 38] : [13, 148, 136]; return `rgb(${to.map((q) => Math.round(mix(255, q, t)))})`; };
    const draw = () => {
      g.clear();
      const { h, a, says } = look(p), pct = Math.round(says * 100);
      g.text(P[0], P[1] - 11, 'your photo (tap the dots)', { bold: true });
      p.forEach((v, i) => tap(g.rect(P[0] + (i % 5) * s + 1, P[1] + ((i / 5) | 0) * s + 1, s - 2, s - 2, { r: 5, fill: v > 0.5 ? '#fff' : '#3a3a41', color: C.muted, w: 1.2 }), `dot ${i + 1}, ${v > 0.5 ? 'bright' : 'dark'}`, () => ((p[i] = v > 0.5 ? 0.2 : 1), (kind = 3), draw())));
      T(2).forEach((m) => {
        const y = RY[m], top = 3.5;
        g.text(KX, y - 9, `slide ${m + 1}`, { bold: true });
        g.text(HX, y - 9, S ? 'its answers' : 'its nine answers', { bold: true });
        T(9).forEach((i) => {
          const x = i % 3, j = (i / 3) | 0, v = w[m][i], t = Math.min(1, h[m][i] / top);
          g.rect(KX + x * k + 1, y + j * k + 1, k - 2, k - 2, { r: 4, fill: knob(v), color: C.line, w: 1 });
          g.text(KX + (x + 0.5) * k, y + (j + 0.5) * k + 6, v < 0 ? '−' : '+', { at: 'middle', size: 17, bold: true, color: Math.abs(v) > 1.1 ? '#fff' : C.ink2 });
          g.rect(HX + x * k + 1, y + j * k + 1, k - 2, k - 2, { r: 4, fill: shade(t), color: C.line, w: 1 });
          if (!S) g.text(HX + (x + 0.5) * k, y + (j + 0.5) * k + 5, h[m][i].toFixed(1), { at: 'middle', size: 13, mono: true, color: on(t) });
        });
        g.arrow(KX + 3 * k + 7, y + 1.5 * k, HX - 8, y + 1.5 * k, { color: C.faint, head: 8 });
        g.text(HX + 3 * k + (S ? 14 : 16), y + 1.5 * k - 6, 'average', { size: 13, color: C.ink2 });
        g.text(HX + 3 * k + (S ? 14 : 16), y + 1.5 * k + 16, a[m].toFixed(1), { size: 20, mono: true, bold: true });
      });
      const ex = S ? 188 : 578, ew = S ? 166 : 100, last = score.at(-1)[1];
      g.text(ex, S ? 15 : 17, 'at the exam', { bold: true });
      g.text(ex, S ? 48 : 48, `${Math.round(last)}`, { size: 30, bold: true, color: last > 90 ? C.teal : C.ink });
      g.text(ex + (last >= 99.5 ? 58 : 40), 48, 'of 100', { size: 14, color: C.ink2 });
      const eh = 96, ey = 68, X = (v) => ex + (v / Math.max(1000, seen)) * (ew - 8), Y = (v) => ey + eh - ((v - 40) / 60) * eh;
      g.line(ex, ey + eh, ex + ew - 6, ey + eh, { color: C.faint, w: 1.5 });
      g.line(ex, ey, ex, ey + eh, { color: C.faint, w: 1.5 });
      g.path(score.map(([a1, b], i) => `${i ? 'L' : 'M'}${X(a1)} ${Y(Math.max(40, b))}`).join(''), { color: C.teal, w: 3 });
      g.circle(X(seen), Y(Math.max(40, last)), 5, { fill: C.teal });
      g.text(ex, ey + eh + 18, `photos: ${big(seen)}`, { size: 13, color: C.ink2 });
      const y = S ? 444 : 296, bw = W - 4, cut = clamp(says, 0.004, 0.996) * bw;
      g.rect(2, y, bw, 36, { r: 8, fill: '#dcdce1' });
      g.rect(2, y, cut, 36, { r: 8, fill: C.teal });
      if (says > 0.22) g.text(16, y + 24, `stands: ${pct} of 100`, { bold: true, size: 16, color: '#fff' });
      if (says < (S ? 0.6 : 0.78)) g.text(W - 16, y + 24, `lies: ${100 - pct} of 100`, { bold: true, size: 16, at: 'end' });
      say(kind === 2 ? '<b>A slanted line. It never learned this one.</b> It has to say something anyway, and nothing warns you.' : seen < 100 ? 'Both slides are noise, so it is only guessing. Let it learn.' : last > 90 ? 'Look at the two slides. One likes a bright column, the other a bright row. Nobody told them.' : 'The slides are taking shape.');
    };
    LINES.forEach(([f, name], i) => button(draws, name, () => ((p = T(25).map((q) => (f(q % 5, (q / 5) | 0) ? 1 : 0.2))), (kind = i), draw())));
    const run = (total, each) => () => { stop(); let n = 0, id; const go = () => { learn(each); draw(); if ((n += each) < total) id = setTimeout(go, 60); }; go(); stop = () => clearTimeout(id); };
    button(under, 'Learn 100 photos', run(100, 5));
    button(under, 'Learn 1,000 photos', run(1000, 20));
    button(under, 'Start from noise', () => (stop(), reset(), draw()));
    reset();
    draw();
    return () => stop();
  },

  'c5-plug': (el) => {
    const { S, g } = paper(el, 250, 540, 'The width of the drawings after each step of AlexNet, and whether the last block fits the full layer.');
    const under = row(el), more = row(el), say = note(el), STEPS = [['conv 1', 11, 4, 2, 64], ['pool', 3, 2, 0, 64], ['conv 2', 5, 1, 2, 192], ['pool', 3, 2, 0, 192], ['conv 3 to 5', 3, 1, 1, 256], ['pool', 3, 2, 0, 256]];
    let side = 224, pad = 2;
    const draw = () => {
      g.clear();
      let n = side;
      const all = [['photo', n, 3], ...STEPS.map(([name, k, s, p, c], i) => [name, (n = Math.floor((n + 2 * (i ? p : pad) - k) / s) + 1), c])], list = n * n * 256, fits = list === 9216, color = fits ? C.teal : C.red;
      all.forEach(([name, v, c], i) => {
        // The side of a square follows the square root of the width, or the last ones would be too small to see.
        const z = Math.sqrt(v) * (S ? 2.7 : 4.6), mid = S ? [34, 30 + i * 58] : [44 + i * 98, 62];
        g.rect(mid[0] - z / 2, mid[1] - z / 2, z, z, { r: 4, fill: i ? C.tealSoft : C.wash, color: i ? C.teal : C.muted, w: 1.5 });
        if (S) g.text(84, mid[1] + 5, name, { bold: true }), g.text(190, mid[1] + 5, `${v} × ${v} × ${c}`, { mono: true, size: 14 });
        else g.text(mid[0], 122, name, { at: 'middle', bold: true, size: 14 }), g.text(mid[0], 142, v, { at: 'middle', mono: true, bold: true, size: 18, color: C.teal });
        if (i < 6 && !S) g.arrow(mid[0] + 40, 62, mid[0] + 58, 62, { color: C.faint, head: 7 });
      });
      const y = S ? 424 : 172, w = S ? 172 : 326;
      g.rect(2, y, w, 62, { r: 8, fill: fits ? '#e6f4f2' : '#fdeaea', color, w: 2 });
      g.text(2 + w / 2, y + 25, S ? 'what comes' : `in one line: ${n} × ${n} × 256`, { at: 'middle', size: 14, color: C.ink2 });
      g.text(2 + w / 2, y + 49, big(list), { at: 'middle', size: 20, bold: true, mono: true, color });
      const x2 = S ? 186 : 350;
      g.rect(x2, y, w, 62, { r: 8, fill: C.wash, color: C.ink2, w: 2 });
      g.text(x2 + w / 2, y + 25, S ? 'the socket' : 'the socket: nn.Linear(9216, 4096)', { at: 'middle', size: 14, color: C.ink2 });
      g.text(x2 + w / 2, y + 49, '9,216', { at: 'middle', size: 20, bold: true, mono: true });
      if (S) g.text(180, y + 92, fits ? '✓ it fits' : '× it does not fit', { at: 'middle', bold: true, size: 18, color });
      say(`After the last pool: ${n} × ${n} × 256 = <b>${big(list)}</b> numbers. ${fits ? '<b>✓ It fits.</b>' : '<b>× It doesn\'t fit.</b> The program stops at the first <code>nn.Linear</code>.'}`);
    };
    slider(under, { label: 'Side of the photo', min: 160, max: 320, step: 1, value: 224, fmt: (v) => `${v} dots` }, (v) => ((side = v), draw()));
    pick(more, ['frame of layer 1: 2', 'frame 0'], (k) => ((pad = k ? 0 : 2), draw()));
    draw();
  },

  'c5-last-column': (el) => {
    const { S, W, g } = paper(el, 374, 374, 'A table with one column for each token goes through 96 blocks. Only the last column of what comes out is used.');
    const modes = row(el), under = row(el), say = note(el), ASK = ['What', 'is', 'a', 'cat', '?'], ANSWER = ['A', 'small', 'animal', 'that', 'sleeps', '.', 'stop'], r = dice(9), cells = T(13).map(() => T(3).map(() => r()));
    const cw = S ? 32 : 60, ch = 17, IN = 50, BL = 130, OUT = 258;
    let text, counts, notes = false, stop = () => {};
    const reset = () => ((text = [...ASK]), (counts = []));
    // phase 0 to 1: a stripe runs down through the blocks. fly 0 to 1: the new token goes up to the end of the text.
    const draw = (phase = -1, fly = -1) => {
      g.clear();
      const n = text.length, done = text.at(-1) === 'stop', cols = done ? n - 1 : n, old = (i) => notes && counts.length && i < cols - 1, tw = cols * cw;
      const word = (i, t) => { const mine = i >= ASK.length; g.text((i + 0.5) * cw, S ? 14 + (i % 2) * 17 : 34, t, { at: 'middle', size: S ? 12.5 : 14.5, bold: true, color: mine ? C.teal : C.ink }); };
      text.slice(0, cols).forEach((t, i) => word(i, t));
      T(11 - cols).forEach((i) => g.add('rect', { x: (cols + i) * cw + 4, y: IN, width: cw - 8, height: 3 * ch - 2, rx: 5, fill: 'none', stroke: C.line, 'stroke-width': 1.5, 'stroke-dasharray': '4 4' }));
      if (!S && cols < 9) g.text(((cols + 11) / 2) * cw, 34, 'room for the answer', { at: 'middle', size: 13.5, color: C.muted });
      const tab = (y, out) => T(cols).forEach((i) => T(3).forEach((j) => {
        const last = out && i === cols - 1, v = cells[i][(j + (out ? 1 : 0)) % 3];
        g.rect(i * cw + 2, y + j * ch, cw - 4, ch - 2, { r: 3, fill: last ? C.teal : out ? '#e3e3e8' : shade(0.15 + v * 0.5), opacity: last ? 0.6 + 0.4 * v : old(i) ? 0.3 : 1 });
      }));
      tab(IN, false);
      g.arrow(tw / 2, 104, tw / 2, 124, { color: C.faint });
      ['block 1', 'block 2', '…', 'block 96'].forEach((t, k) => {
        const hot = phase >= 0 && phase < 1 && Math.floor(phase * 4) === k, from = notes && counts.length > 1 ? (cols - 1) * cw : 0, y = BL + k * 25, dots3 = k === 2;
        if (!dots3) g.rect(2, y, tw - 4, 21, { r: 5, fill: '#fff', color: C.muted, w: 1.3 });
        if (hot) g.rect(2 + from, y, tw - 4 - from, 21, { r: 5, fill: C.teal });
        g.text(tw / 2, y + (dots3 ? 11 : 15.5), t, { at: 'middle', bold: true, size: 13.5, color: hot && !from ? '#fff' : C.ink2 });
      });
      g.arrow(tw / 2, 232, tw / 2, 250, { color: C.faint });
      if (phase < 0 || phase >= 1) {
        const x = (cols - 0.5) * cw, at = clamp(x, 34, W - 34);
        tab(OUT, true);
        if (cols > 3) g.text((cols - 1) * cw - 8, OUT + 72, 'thrown away', { at: 'end', size: 13.5, color: C.muted });
        g.arrow(x, OUT + 54, x, OUT + 78, { color: C.teal });
        if (fly >= 0) pill(g, mix(at, clamp((cols + 0.5) * cw, 34, W - 34), fly), mix(OUT + 94, 28, fly), pending, { fill: C.teal, color: '#fff' });
        else if (done) pill(g, at, OUT + 94, 'stop', { fill: C.ink, color: '#fff' });
        else pill(g, at, OUT + 94, 'next?', { fill: C.tealSoft, color: C.ink });
      }
      const all = sum(counts), fresh = counts.length ? ASK.length + counts.length - 1 : 0;
      say(!counts.length ? 'Five tokens go in, so five columns go through all the blocks. Only the teal one decides what comes next. (The shades in the cells are decoration.)' : `${done ? '<b>The token “stop” came, so it halts.</b> ' : ''}Columns worked out: ${counts.join(' + ')}${counts.length > 1 ? ` = <b>${all}</b>` : ''}. ${notes ? 'With notes, no column is worked out twice.' : `Only ${fresh} of them were new.`}`);
      next1.disabled = done || phase >= 0;
    };
    let pending = '';
    const next1 = button(under, 'Next token', () => {
      stop();
      pending = ANSWER[text.length - ASK.length];
      counts.push(notes && counts.length ? 1 : text.length);
      const land = () => (text.push(pending), draw());
      stop = play(1000, (_, t) => draw(Math.min(0.999, t)), () => {
        if (pending === 'stop') return land();
        stop = play(800, (t) => draw(1, t), land);
      });
    });
    button(under, 'Start again', () => (stop(), reset(), draw()));
    pick(modes, ['forget everything', 'keep notes'], (k) => (stop(), (notes = !!k), reset(), draw()));
    reset();
    draw();
    return () => stop();
  },

  'c5-scale-ladder': (el) => {
    const { S, W, g } = paper(el, 400, 430, 'Four machines from 1998 to 2023 on a scale where each line up is ten times more.');
    const under = row(el), say = note(el), WHO = [['LeNet-5', 1998], ['AlexNet', 2012], ['GPT-3', 2020], ['GPT-4', 2023]];
    const SETS = [
      { lo: 4, hi: 13, v: [6e4, 6.11e7, 1.75e11, 1.8e12], t: ['60 thousand', '61 million', '175 billion', 'about 1.8 trillion?'], end: 'GPT-4 is hollow: that number was reported and never confirmed.' },
      { lo: 4, hi: 14, v: [6e4, 1.2e6, 3e11, 1.3e13], t: ['60 thousand pictures', '1.2 million photos', '300 billion tokens', 'about 13 trillion?'], end: 'Careful: a photo and a token are not the same thing. GPT-4 was reported, never confirmed.' },
      { lo: 7, hi: 14, v: [2.7e8, 3.162e12], t: ['0.27 billion a second', '3,162 billion a second'], end: 'GPT-3 and GPT-4 were trained on thousands of cards at once, so they are far off this paper.' },
    ];
    let set = 0, chosen = [1, 2];
    const x0 = S ? 62 : 96, x1 = S ? 292 : 560, X = (y) => x0 + ((y - 1996) / 28) * (x1 - x0);
    const draw = () => {
      g.clear();
      const { lo, hi, v, t, end } = SETS[set], y1 = S ? 372 : 350, Y = (q) => y1 - ((Math.log10(q) - lo) / (hi - lo)) * (y1 - 24);
      for (let e = lo; e <= hi; e++) {
        g.line(x0, Y(10 ** e), W - 2, Y(10 ** e), { color: C.line, w: e % 3 ? 1 : 2 });
        if (e % 3 === 0) g.text(x0 - 8, Y(10 ** e) + 5, { 6: 'a million', 9: 'a billion', 12: 'a trillion' }[e].replace(S ? 'a ' : /$^/, S ? '1 ' : ''), { at: 'end', size: 13, color: C.ink2 });
      }
      g.path(v.slice(0, 3).map((q, i) => `${i ? 'L' : 'M'}${X(WHO[i][1])} ${Y(q)}`).join(''), { color: C.faint, w: 2.5 });
      if (v[3]) g.line(X(2020), Y(v[2]), X(2023), Y(v[3]), { color: C.faint, w: 2.5, dash: '5 5' });
      const [a, b] = [...chosen].sort((p, q) => p - q);
      if (a !== b && v[b]) {
        const x = X(WHO[a][1]), xb = X(WHO[b][1]), f = v[b] / v[a], times = big(+f.toPrecision(2));
        g.line(x, Y(v[a]), xb, Y(v[a]), { color: C.teal, w: 2, dash: '4 5' });
        g.arrow(xb, Y(v[a]), xb, Y(v[b]) + 10, { color: C.teal, w: 4, head: 14 });
        halo(g.text(xb - 10, mix(Y(v[a]), Y(v[b]), b - a > 1 ? 0.16 : 0.42), `${times} times`, { at: 'end', size: S ? 16 : 20, bold: true, color: C.teal }));
        halo(g.text(xb - 10, mix(Y(v[a]), Y(v[b]), b - a > 1 ? 0.16 : 0.42) + 23, 'more', { at: 'end', size: S ? 16 : 20, bold: true, color: C.teal }));
      }
      v.forEach((q, i) => {
        const x = X(WHO[i][1]), y = Y(q), h = g.group(), on1 = chosen.includes(i), up = i === 1 || i === 3, side = i === 0 ? 'start' : i === 1 ? 'end' : 'start', tx = i === 0 ? x + 15 : i === 1 ? x - 14 : x + 15, ty = i === 0 ? y + 19 : i === 3 ? y - 12 : i === 1 ? y - 22 : y + 2;
        h.circle(x, y, 22, { fill: '#fff', opacity: 0.01 });
        h.circle(x, y, 9, { fill: i === 3 ? '#fff' : on1 ? C.teal : C.muted, color: on1 ? C.teal : C.muted, w: 3 });
        const small1 = S && i > 1, lab = small1 ? t[i].split(' ') : [t[i]], cutAt = i === 3 ? 2 : 1;
        halo(h.text(tx, ty, `${WHO[i][0]}${S ? '' : `, ${WHO[i][1]}`}`, { at: side, bold: true, size: 14.5, color: on1 ? C.teal : C.ink }));
        (small1 ? [lab.slice(0, cutAt).join(' '), lab.slice(cutAt).join(' ')] : lab).forEach((l, j) => halo(h.text(tx, ty + 17 + j * 15, l, { at: side, size: 13, color: C.ink2 })));
        tap(h.el, `${WHO[i][0]}: ${t[i]}`, () => (chosen.includes(i) || (chosen = [chosen[1], i]), draw()));
      });
      for (const y of [2000, 2010, 2020]) g.text(X(y), y1 + 26, y, { at: 'middle', size: 13, color: C.ink2 });
      say(`Each line up is ten times more. Tap two machines to compare them. ${end}`);
    };
    pick(under, ['knobs', 'what they learned from', 'speed of the machine'], (k) => ((set = k), (chosen = k === 2 ? [0, 1] : [1, 2]), draw()));
    draw();
  },

  'c5-whole-eye': (el) => {
    const PARTS = [
      ['photo', '', 'A block of numbers', 'Three tables, one for red, one for green, one for blue. Close in dots is not close in meaning.', '224 × 224 × 3 = 150,528', 'c5-pixels'],
      ['slide', '', 'Convolution', 'Multiply what touches, add up, move on. The same small set of knobs is used at every place.', 'size: (n + 2p − k) / s, rounded down, plus 1<br>knobs: kernels × (k × k × depth + 1)', 'c5-conv'],
      ['fold', '', 'ReLU', 'Under zero is zero. Only good matches speak.', 'max(0, sum + bias)', 'c4-relu'],
      ['loudest', '', 'Max pooling', 'Keep the biggest number of each window, and forget exactly where it was. No knobs.', '55 → 27 with windows 3 wide, stride 2', 'c5-pool'],
      ['more', 'layers', 'Deep features', 'Slide and fold again, on the drawings of the layer before. Edges, then textures, then parts, then things.', 'a kernel is as deep as its input, the output as deep as there are kernels', 'c5-channels'],
      ['address', '', 'Embedding', 'A list of 4,096 numbers that says where this photo lives. Close means alike.', '‖a − b‖ = √ of all squared differences, added up', 'c5-embed'],
      ['cut', '', 'Linear layer', 'One straight cut for each of the 1,000 words. How far on its side is this address?', '4,096 × 1,000 + 1,000 = 4,097,000 knobs', 'c4-shapes'],
      ['softmax', '', 'Softmax', 'Turns 1,000 numbers into chances that add up to 1.', 'e to the number, divided by the sum of all of them', 'c3-softmax'],
      ['word', '', 'Prediction', 'The network’s bet for our cat. Second place: Egyptian cat, 41 of 100.', 'tabby cat: 44 of 100', 'c5-score'],
      ['blame', '', 'Backpropagation', 'The mistake walks back through every part. A knob of a slide adds up its blame over all its stops.', '∂L/∂w = sum over all stops of blame × dot', 'c5-learn'],
    ];
    const { S, W, g } = paper(el, 172, 474, 'The parts of a sliding network, from the photo to the word, with blame walking back.');
    const card = html('div', 'b-note'), cat = dots(16, 16, catDot);
    let sel = 1;
    card.setAttribute('aria-live', 'polite');
    el.append(card);
    // Each little drawing lives in a square of 56 by 56.
    const ART = [
      (q) => image(q, cat, 6, 6, 44),
      (q, c) => T(9).forEach((i) => q.rect(8 + (i % 3) * 14, 8 + ((i / 3) | 0) * 14, 12, 12, { r: 2, fill: [C.ink2, C.faint, c][i % 3] })),
      (q, c) => (q.line(8, 40, 48, 40, { color: C.faint, w: 1.5 }), q.path('M8 40H28L47 13', { color: c, w: 4 })),
      (q, c) => T(4).forEach((i) => q.rect(9 + (i % 2) * 20, 9 + ((i / 2) | 0) * 20, 18, 18, { r: 3, fill: i === 1 ? c : C.line })),
      (q, c) => [[20, 24, 3], [31, 15, 6]].forEach(([, s, n], k) => T(n).reverse().forEach((i) => q.rect((k ? 27 : 5) + i * 3, 30 - s / 2 - i * 3 + 3, s, s, { r: 2, fill: i ? '#fff' : c, color: c, w: 1.3 }))),
      (q, c) => (q.rect(7, 7, 42, 42, { fill: '#f1f2f4' }), [[15, 38], [22, 33], [38, 16], [42, 24]].forEach(([x, y]) => q.circle(x, y, 3, { fill: C.faint })), q.circle(18, 28, 5.5, { fill: c })),
      (q, c) => ([[14, 16], [22, 12], [15, 27]].forEach(([x, y]) => q.circle(x, y, 4, { fill: c })), [[40, 42], [32, 45], [43, 32]].forEach(([x, y]) => q.circle(x, y, 4, { fill: C.faint })), q.line(10, 46, 46, 10, { w: 2.5 })),
      (q, c) => [34, 30, 9, 6, 4].forEach((h, i) => q.rect(8 + i * 8.4, 46 - h, 6.4, h, { r: 1.5, fill: i ? C.faint : c })),
      (q, c) => (q.text(28, 26, 'tabby', { at: 'middle', size: 16, bold: true, color: c }), q.text(28, 42, 'cat', { at: 'middle', size: 16, bold: true, color: c })),
    ];
    const draw = () => {
      g.clear();
      const step = S ? 50 : 76, z = S ? 44 : 60;
      PARTS.slice(0, 9).forEach(([a, b], i) => {
        const x = S ? 2 : 4 + i * step, y = S ? 2 + i * step : 4, q = g.group(), at = i === sel, box = q.group({ transform: `translate(${x} ${y}) scale(${z / 56})` });
        if (S) q.rect(0, y - 1, 250, 48, { r: 8, fill: '#fff', opacity: 0.01 });
        box.rect(1, 1, 54, 54, { r: 9, fill: '#fff', color: at ? C.teal : C.line, w: at ? 4 : 2 });
        ART[i](box, at ? C.teal : C.muted);
        q.text(S ? 62 : x + z / 2, S ? y + 28 : 84, S && b ? `${a} ${b}` : a, { at: S ? 'start' : 'middle', size: S ? 15 : 14, bold: at, color: at ? C.teal : C.ink });
        if (b && !S) q.text(x + z / 2, 100, b, { at: 'middle', size: 14, bold: at, color: at ? C.teal : C.ink });
        if (i < 8 && !S) g.line(x + z + 3, 34, x + step - 3, 34, { color: C.faint, w: 2 });
        if (i < 8 && S) g.line(2 + z / 2, y + z + 1, 2 + z / 2, y + step - 1, { color: C.faint, w: 2 });
        tap(q.el, PARTS[i][2], () => ((sel = i), draw()));
      });
      const q = g.group(), at = sel === 9, c = at ? C.red : C.muted;
      S ? (q.rect(255, 0, 105, 450, { fill: '#fff', opacity: 0.01 }), q.arrow(286, 430, 286, 20, { color: c, w: at ? 4 : 2.5, dash: '8 7', head: 13 }), q.text(298, 222, 'blame', { bold: true, color: c }), q.text(298, 240, 'walks', { bold: true, color: c }), q.text(298, 258, 'back', { bold: true, color: c })) : (q.rect(0, 116, W, 50, { fill: '#fff', opacity: 0.01 }), q.arrow(648, 138, 30, 138, { color: c, w: at ? 4 : 2.5, dash: '8 7', head: 13 }), halo(q.text(340, 143, 'blame walks back', { at: 'middle', bold: true, size: 15, color: c })).setAttribute('stroke-width', 14));
      tap(q.el, 'blame walks back', () => ((sel = 9), draw()));
      const [, , paperName, line, formula, page] = PARTS[sel];
      card.innerHTML = `<div style="border-left:3px solid ${at ? C.red : C.teal};padding:2px 0 2px 16px"><b>In papers: ${paperName}</b><br>${line}<br><span style="font-family:var(--mono);font-size:14px">${formula}</span><br><a class="b-ref" data-sec="${page}">Read its page</a></div>`;
    };
    draw();
  },
};
