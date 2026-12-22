// The blackboard: a roller shutter lifts to show a sheet of paper with pencil
// handwriting, a hand-drawn diagram and the formula. Same look as the film's
// physics blackboard (styles in style.css).

import rough from 'roughjs';
import { LESSONS } from './lessons.js';

const INK = '#2b2b2e';
const SOFT = '#55555b';
const TEAL = '#0d9488';
const W = 640;
const H = 260;

export class Blackboard {
  constructor() {
    this.el = document.querySelector('#lesson');
    this.inner = this.el.querySelector('.paper-inner');
    this.openId = null;
    this.onClose = new Set();
    this.el.querySelector('.lesson-close').addEventListener('click', () => this.close());
    this.el.addEventListener('click', (e) => {
      if (e.target === this.el) this.close();
    });
  }
  get isOpen() {
    return this.openId !== null;
  }
  title(id) {
    return LESSONS[id]?.title || id;
  }
  open(id) {
    if (!LESSONS[id]) return Promise.resolve();
    const wasOpen = this.isOpen;
    this.openId = id;
    this.render(id);
    if (!wasOpen) {
      this.el.classList.remove('hidden', 'open', 'closing');
      this.el.classList.add('opening');
      setTimeout(() => {
        if (this.openId !== null) {
          this.el.classList.remove('opening');
          this.el.classList.add('open');
        }
      }, 1150);
    }
    return new Promise((resolve) => this.onClose.add(resolve));
  }
  close() {
    if (!this.isOpen) return;
    this.openId = null;
    this.el.classList.remove('opening', 'open');
    this.el.classList.add('closing');
    setTimeout(() => {
      this.el.classList.add('hidden');
      this.el.classList.remove('closing');
      for (const r of this.onClose) r();
      this.onClose.clear();
    }, 600);
  }
  render(id) {
    const L = LESSONS[id];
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
    add(L.eyebrow || 'Chapter 1', 'l-eyebrow');
    add(`<span class="u">${L.title}</span>`, '', 'h2');
    add(L.big, 'big-idea', 'p');
    if (L.diagram) {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', `0 0 ${W} ${L.h || H}`);
      svg.setAttribute('class', 'diagram');
      svg.style.width = '100%';
      inner.appendChild(svg);
      L.diagram(pencil(svg));
    }
    for (const p of L.body || []) add(p, '', 'p');
    for (const f of L.formulas || []) {
      add(f.expr, 'formula');
      if (f.legend) add(f.legend.map(([s, m]) => `<div class="sym">${s}</div><div class="mean">${m}</div>`).join(''), 'legend');
    }
    if (L.example) add(`<div class="tag">${L.exampleTag || 'On the board'}</div>${L.example}`, 'example');
    for (const n of L.notes || []) add(n, 'note', 'p');
    if (L.seeAlso?.length) {
      const s = add('See also: ', 'see-also', 'p');
      for (const other of L.seeAlso) {
        const b = document.createElement('button');
        b.textContent = LESSONS[other]?.title || other;
        b.onclick = () => {
          this.openId = other;
          this.render(other);
        };
        s.appendChild(b);
      }
    }
    for (const [i, el] of [...inner.children].entries()) {
      el.classList.add('reveal');
      el.style.animationDelay = `${1.1 + i * 0.12}s`;
    }
  }
}

// A small pencil kit over roughjs.
function pencil(svg) {
  const rc = rough.svg(svg);
  const put = (n) => (svg.appendChild(n), n);
  const base = { stroke: INK, roughness: 1.1, strokeWidth: 1.6, bowing: 0.8 };
  const d = {
    INK,
    SOFT,
    TEAL,
    line: (x1, y1, x2, y2, o = {}) => put(rc.line(x1, y1, x2, y2, { ...base, stroke: o.color || INK, strokeWidth: o.w || 1.6 })),
    rect: (x, y, w, h, o = {}) => put(rc.rectangle(x, y, w, h, { ...base, stroke: o.color || INK, fill: o.fill, fillStyle: o.fillStyle || 'hachure', hachureGap: 5 })),
    circle: (x, y, r, o = {}) => put(rc.circle(x, y, r * 2, { ...base, stroke: o.color || INK, fill: o.fill, fillStyle: o.fillStyle || 'hachure', hachureGap: 4 })),
    arrow(x1, y1, x2, y2, o = {}) {
      const c = o.color || INK;
      d.line(x1, y1, x2, y2, o);
      const a = Math.atan2(y2 - y1, x2 - x1), s = 10;
      d.line(x2, y2, x2 - s * Math.cos(a - 0.45), y2 - s * Math.sin(a - 0.45), o);
      d.line(x2, y2, x2 - s * Math.cos(a + 0.45), y2 - s * Math.sin(a + 0.45), o);
      if (o.label) d.text(o.lx ?? (x1 + x2) / 2, o.ly ?? (y1 + y2) / 2 - 10, o.label, { color: c, size: o.size || 16 });
    },
    text(x, y, t, o = {}) {
      const e = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      e.setAttribute('x', x);
      e.setAttribute('y', y);
      e.setAttribute('text-anchor', o.anchor || 'middle');
      e.setAttribute('fill', o.color || INK);
      e.setAttribute('font-family', o.mono ? '"Geist Mono", monospace' : '"Architects Daughter", cursive');
      e.setAttribute('font-size', o.size || 18);
      e.textContent = t;
      return put(e);
    },
    // a 4×4 (or any) pixel picture: on = filled
    pixels(x, y, rows, cell = 16, o = {}) {
      rows.forEach((r, j) =>
        [...r].forEach((ch, i) => {
          const on = ch === 'X';
          d.circle(x + i * cell + cell / 2, y + j * cell + cell / 2, cell * 0.36, on ? { fill: o.color || INK, fillStyle: 'solid', color: o.color || INK } : { color: '#a1a1aa' });
        }),
      );
    },
  };
  return d;
}
