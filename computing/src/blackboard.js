// Copied from film/. The blackboard: a roller shutter lifts to show a sheet of paper with
// pencil handwriting, hand-drawn diagrams, formulas and live numbers from Tara.

import rough from 'roughjs';
import { LESSONS } from './pages.js';

const INK = '#2b2b2e';
const SOFT = '#55555b';
const TEAL = '#0d9488';
const RED = '#c2410c';
const W = 640;
const H = 260;

export class Blackboard {
  constructor({ sim, score }) {
    this.sim = sim;
    this.score = score;
    this.el = document.querySelector('#lesson');
    this.inner = this.el.querySelector('.paper-inner');
    this.openId = null;
    this.onClose = new Set();
    this.el.querySelector('.lesson-close').addEventListener('click', () => this.close());
    this.el.addEventListener('click', (e) => {
      if (e.target === this.el) this.close();
    });
    this.seen = loadSeen();
  }
  get isOpen() {
    return this.openId !== null;
  }
  title(id) {
    return LESSONS[id]?.term || LESSONS[id]?.title || id;
  }

  // Opens a lesson. Resolves when the viewer closes it.
  open(id) {
    const L = LESSONS[id];
    if (!L) return Promise.resolve();
    clearTimeout(this.hiding); this.el.classList.remove('closing');
    if (this.isOpen) this.render(id);
    else {
      this.openId = id;
      this.wasPaused = this.sim.paused;
      this.sim.paused = true; // the world holds still while you read
      this.render(id);
      this.el.classList.remove('hidden', 'open', 'closing');
      this.el.classList.add('opening');
      this.score.sfx('shutter');
      setTimeout(() => {
        if (this.openId !== null) {
          this.el.classList.remove('opening');
          this.el.classList.add('open');
          this.animateDrawing();
          this.score.sfx('pencil');
        }
      }, 1150);
    }
    this.openId = id;
    this.seen.add(id);
    saveSeen(this.seen);
    return new Promise((resolve) => this.onClose.add(resolve));
  }

  close() {
    if (!this.isOpen) return;
    this.openId = null;
    this.el.classList.remove('opening', 'open');
    this.el.classList.add('closing');
    this.score.sfx('shutter', 0.7);
    clearTimeout(this.hiding); this.hiding = setTimeout(() => {
      this.el.classList.add('hidden');
      this.el.classList.remove('closing');
      this.afterClose?.();
      this.sim.paused = this.wasPaused;
      for (const r of this.onClose) r();
      this.onClose.clear();
    }, 600);
  }

  render(id) {
    const L = LESSONS[id];
    const sim = this.sim;
    const inner = this.inner;
    inner.innerHTML = '';
    inner.parentElement.scrollTop = 0;
    const add = (html, cls = '', tag = 'div') => {
      const e = document.createElement(tag);
      if (cls) e.className = cls;
      e.innerHTML = html;
      inner.appendChild(e);
      return e;
    };
    add(L.eyebrow || 'Our notes', 'l-eyebrow');
    add(`<span class="u">${L.title}</span>`, '', 'h2');
    add(L.big, 'big-idea', 'p');
    if (L.diagram) {
      const svg = makeSvg();
      inner.appendChild(svg);
      L.diagram(pencil(svg), L.diagramValues ? L.diagramValues(sim) : null);
      this.svg = svg;
    }
    for (const p of L.body || []) add(typeof p === 'function' ? p(sim) : p, '', 'p');
    for (const f of L.formulas || []) {
      add(f.expr, 'formula');
      if (f.legend) {
        add(f.legend.map(([s, m]) => `<div class="sym">${s}</div><div class="mean">${m}</div>`).join(''), 'legend');
      }
    }
    if (L.example) {
      add(`<div class="tag">For example</div>${L.example(sim)}`, 'example');
    }
    if (L.tryIt) this.renderTry(L);
    for (const n of L.notes || []) add(typeof n === 'function' ? n(sim) : n, 'note', 'p');
    if (L.seeAlso?.length) {
      const s = add('See also: ', 'see-also', 'p');
      for (const other of L.seeAlso) {
        const b = document.createElement('button');
        b.textContent = LESSONS[other]?.title || other;
        b.onclick = () => {
          this.score.sfx('page');
          this.render(other);
          this.openId = other;
          this.animateDrawing();
        };
        s.appendChild(b);
      }
    }
    L.after?.(inner);
    setMathGlyphs(inner);
    inner.querySelectorAll(':scope > *').forEach((e, i) => {
      e.classList.add('reveal');
      e.style.animationDelay = `${0.12 + i * 0.07}s`;
    });
  }

  renderTry(L) {
    const t = L.tryIt;
    const box = document.createElement('div');
    box.className = 'try';
    box.innerHTML = `<div class="tag">Try it</div>`;
    const vals = {};
    const out = document.createElement('div');
    out.className = 'val';
    let tdiag = null;
    if (t.diagram) {
      tdiag = makeSvg();
      box.appendChild(tdiag);
    }
    const update = () => {
      out.innerHTML = t.compute(vals, this.sim);
      setMathGlyphs(out);
      if (tdiag) {
        tdiag.innerHTML = '';
        t.diagram(pencil(tdiag, { roughness: 0.8, seed: 7 }), vals, this.sim);
      }
    };
    for (const inp of t.inputs) {
      vals[inp.key] = inp.value;
      const row = document.createElement('label');
      row.style.display = 'block';
      const lab = document.createElement('div');
      const input = document.createElement('input');
      input.type = 'range';
      input.min = inp.min;
      input.max = inp.max;
      input.step = inp.step;
      input.value = inp.value;
      const paint = () => (lab.innerHTML = `${inp.label}: <b>${inp.format ? inp.format(vals[inp.key]) : vals[inp.key]}</b>`);
      let lastSnd = 0;
      input.addEventListener('input', () => {
        vals[inp.key] = parseFloat(input.value);
        paint();
        const now = performance.now();
        if (now - lastSnd > 60) {
          this.score.sfx('pencil-tick');
          lastSnd = now;
        }
        update();
      });
      paint();
      row.append(lab, input);
      box.appendChild(row);
    }
    box.appendChild(out);
    this.inner.appendChild(box);
    update();
  }

  // Pencil-drawing effect: every stroke draws itself in sequence.
  animateDrawing() {
    const paths = this.inner.querySelectorAll('svg.diagram path');
    let i = 0;
    for (const p of paths) {
      if (p.getAttribute('fill') && p.getAttribute('fill') !== 'none' && !p.getAttribute('stroke')) continue;
      const len = p.getTotalLength ? p.getTotalLength() : 0;
      if (!len) continue;
      p.style.strokeDasharray = `${len}`;
      p.style.strokeDashoffset = `${len}`;
      p.style.transition = 'none';
      void p.getBoundingClientRect();
      p.style.transition = `stroke-dashoffset ${Math.min(0.9, 0.15 + len / 900)}s ease ${0.25 + i * 0.035}s`;
      p.style.strokeDashoffset = '0';
      i++;
    }
  }
}

// The handwriting font has no Greek letters or maths signs, and its fallback
// draws τ like a T. Set those glyphs in a serif italic, as maths books do.
const MATH = /[α-ωΑ-Ω·√≤≥−²³∑]/;
const MATH_G = /([α-ωΑ-Ω·√≤≥−²³∑]+)/g;
function setMathGlyphs(root) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) if (MATH.test(walker.currentNode.nodeValue) && !walker.currentNode.parentElement.closest('svg, .m')) nodes.push(walker.currentNode);
  for (const n of nodes) {
    const span = document.createElement('span');
    span.innerHTML = n.nodeValue
      .replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c])
      .replace(MATH_G, '<span class="m">$1</span>');
    n.replaceWith(...span.childNodes);
  }
}

function makeSvg() {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.setAttribute('class', 'diagram');
  svg.setAttribute('width', '100%');
  svg.style.maxWidth = `${W}px`;
  return svg;
}

// A small drawing kit on top of rough.js, in pencil style.
export function pencil(svg, { roughness = 1.1, seed = 3 } = {}) {
  const rc = rough.svg(svg);
  const base = { stroke: INK, strokeWidth: 1.7, roughness, bowing: 0.9, seed };
  const put = (node) => (svg.appendChild(node), node);
  const kit = {
    INK,
    SOFT,
    TEAL,
    RED,
    W,
    H,
    line: (x1, y1, x2, y2, o = {}) => put(rc.line(x1, y1, x2, y2, { ...base, ...style(o) })),
    rect: (x, y, w, h, o = {}) => put(rc.rectangle(x, y, w, h, { ...base, ...style(o) })),
    circle: (cx, cy, d, o = {}) => put(rc.circle(cx, cy, d, { ...base, ...style(o) })),
    ellipse: (cx, cy, w, h, o = {}) => put(rc.ellipse(cx, cy, w, h, { ...base, ...style(o) })),
    poly: (pts, o = {}) => put(rc.polygon(pts, { ...base, ...style(o) })),
    path: (d, o = {}) => put(rc.path(d, { ...base, ...style(o) })),
    curve: (pts, o = {}) => put(rc.curve(pts, { ...base, ...style(o) })),
    lines: (pts, o = {}) => put(rc.linearPath(pts, { ...base, ...style(o) })),
    arrow(x1, y1, x2, y2, o = {}) {
      const c = o.color || INK;
      kit.line(x1, y1, x2, y2, { color: c, w: o.w || 2.2 });
      const a = Math.atan2(y2 - y1, x2 - x1);
      const s = o.head || 12;
      kit.line(x2, y2, x2 - s * Math.cos(a - 0.45), y2 - s * Math.sin(a - 0.45), { color: c, w: o.w || 2.2 });
      kit.line(x2, y2, x2 - s * Math.cos(a + 0.45), y2 - s * Math.sin(a + 0.45), { color: c, w: o.w || 2.2 });
      if (o.label) kit.text(o.lx ?? (x1 + x2) / 2 + (o.dx || 0), o.ly ?? (y1 + y2) / 2 + (o.dy || 0), o.label, { color: c, size: o.size || 18, anchor: o.anchor });
    },
    // curved arrow around a centre, angles in radians (0 = right, positive = clockwise on screen)
    turn(cx, cy, r, a0, a1, o = {}) {
      const pts = [];
      const n = 16;
      for (let i = 0; i <= n; i++) {
        const a = a0 + ((a1 - a0) * i) / n;
        pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
      }
      kit.curve(pts, { color: o.color || INK, w: o.w || 2.2 });
      const [x2, y2] = pts[n];
      const [x1, y1] = pts[n - 1];
      const a = Math.atan2(y2 - y1, x2 - x1);
      const s = 11;
      kit.line(x2, y2, x2 - s * Math.cos(a - 0.5), y2 - s * Math.sin(a - 0.5), { color: o.color || INK, w: o.w || 2.2 });
      kit.line(x2, y2, x2 - s * Math.cos(a + 0.5), y2 - s * Math.sin(a + 0.5), { color: o.color || INK, w: o.w || 2.2 });
      if (o.label) kit.text(o.lx, o.ly, o.label, { color: o.color || INK, size: o.size || 18 });
    },
    ground(x1, x2, y) {
      kit.line(x1, y, x2, y, { w: 2 });
      for (let x = x1 + 6; x < x2; x += 16) kit.line(x, y + 2, x - 10, y + 14, { w: 1, color: SOFT });
    },
    spring(x1, y, x2, coils = 7, amp = 12, o = {}) {
      const pts = [[x1, y]];
      const lead = 12;
      pts.push([x1 + lead, y]);
      const span = x2 - x1 - 2 * lead;
      for (let i = 0; i < coils * 2; i++) pts.push([x1 + lead + (span * (i + 0.5)) / (coils * 2), y + (i % 2 ? amp : -amp)]);
      pts.push([x2 - lead, y], [x2, y]);
      kit.lines(pts, { color: o.color || INK, w: 1.8 });
    },
    // dimension line with end ticks and a label
    dim(x1, y1, x2, y2, label, o = {}) {
      kit.line(x1, y1, x2, y2, { color: SOFT, w: 1.3 });
      const a = Math.atan2(y2 - y1, x2 - x1) + Math.PI / 2;
      for (const [x, y] of [[x1, y1], [x2, y2]]) kit.line(x - 6 * Math.cos(a), y - 6 * Math.sin(a), x + 6 * Math.cos(a), y + 6 * Math.sin(a), { color: SOFT, w: 1.3 });
      kit.text((x1 + x2) / 2 + (o.dx || 0), (y1 + y2) / 2 + (o.dy ?? -8), label, { color: SOFT, size: o.size || 16 });
    },
    text(x, y, str, o = {}) {
      const t = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      t.setAttribute('x', x);
      t.setAttribute('y', y);
      t.setAttribute('fill', o.color || INK);
      const greek = MATH.test(str);
      t.setAttribute('font-family', greek ? 'Georgia, "Times New Roman", serif' : 'Architects Daughter, cursive');
      if (greek) t.setAttribute('font-style', 'italic');
      t.setAttribute('font-size', o.size || 18);
      t.setAttribute('text-anchor', o.anchor || 'middle');
      t.textContent = str;
      return put(t);
    },
    // a simple stick robot standing at x on floor y, height h (pixels)
    robot(x, y, h, o = {}) {
      const c = o.color || INK;
      const s = h / 140;
      kit.circle(x, y - 128 * s, 20 * s, { color: c });
      kit.rect(x - 16 * s, y - 116 * s, 32 * s, 42 * s, { color: c });
      kit.line(x - 16 * s, y - 110 * s, x - 26 * s, y - 80 * s, { color: c });
      kit.line(x + 16 * s, y - 110 * s, x + 26 * s, y - 80 * s, { color: c });
      kit.line(x - 8 * s, y - 74 * s, x - 10 * s, y - 38 * s, { color: c });
      kit.line(x - 10 * s, y - 38 * s, x - 10 * s, y, { color: c });
      kit.line(x + 8 * s, y - 74 * s, x + 10 * s, y - 38 * s, { color: c });
      kit.line(x + 10 * s, y - 38 * s, x + 10 * s, y, { color: c });
      kit.line(x - 18 * s, y, x - 2 * s, y, { color: c, w: 2.4 });
      kit.line(x + 2 * s, y, x + 18 * s, y, { color: c, w: 2.4 });
    },
  };
  return kit;
}

function style(o) {
  const s = {};
  if (o.color) s.stroke = o.color;
  if (o.w) s.strokeWidth = o.w;
  if (o.fill) {
    s.fill = o.fill;
    s.fillStyle = o.fillStyle || 'hachure';
    s.hachureGap = o.gap || 7;
    s.fillWeight = 1;
  }
  if (o.dash) s.strokeLineDash = o.dash;
  if (o.rough !== undefined) s.roughness = o.rough;
  return s;
}

function loadSeen() {
  try {
    return new Set(JSON.parse(localStorage.getItem('computing.pages') || '[]'));
  } catch {
    return new Set();
  }
}
function saveSeen(s) {
  try {
    localStorage.setItem('computing.pages', JSON.stringify([...s]));
  } catch {}
}
