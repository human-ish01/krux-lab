// The paper page: a roller shutter lifts to show a sheet of pencil notes and drawings.
// Same page, same shutter and same pencil as the film's blackboard; the lessons are this course's own.
import { pencil } from '../../film/src/lessons/blackboard.js';
import { PAGES } from './pages/index.js';
import { store, namedHtml as named } from './store.js';

const W = 640, H = 260;
const MATH = /([α-ωΑ-Ω·√≤≥−²³∑×÷→]+)/g;

export class Paper {
  constructor({ duck, score }) {
    this.duck = duck;
    this.score = score;
    this.el = document.querySelector('#lesson');
    this.inner = this.el.querySelector('.paper-inner');
    this.openId = null;
    this.waiting = new Set();
    this.el.querySelector('.lesson-close').addEventListener('click', () => this.close());
    this.el.addEventListener('click', (e) => { if (e.target === this.el) this.close(); });
    this.seen = new Set(store.get('pages', []));
  }
  get isOpen() { return this.openId !== null; }
  title(id) { return PAGES[id]?.term || PAGES[id]?.title || id; }

  open(id) { // resolves when the reader closes it
    if (!PAGES[id]) { console.warn('no page', id); return Promise.resolve(); }
    if (this.isOpen) this.render(id);
    else {
      this.settle?.(); // still closing the last page: finish that first
      this.wasPaused = this.duck.sim.paused;
      this.duck.sim.paused = true; // the world holds still while you read
      this.openId = id;
      this.render(id);
      this.el.classList.remove('hidden', 'open', 'closing');
      this.el.classList.add('opening');
      this.score.sfx('shutter');
      setTimeout(() => {
        if (!this.isOpen) return;
        this.el.classList.remove('opening');
        this.el.classList.add('open');
        this.draw();
        this.score.sfx('pencil');
        this.el.querySelector('.lesson-close').focus({ preventScroll: true });
      }, 1150);
    }
    this.openId = id;
    this.seen.add(id);
    store.set('pages', [...this.seen]);
    return new Promise((r) => this.waiting.add(r));
  }
  close(now = false) {
    if (now) this.settle?.();
    if (!this.isOpen) return;
    this.openId = null;
    this.el.classList.remove('opening', 'open');
    this.el.classList.add('closing');
    this.score.sfx('shutter', 0.7);
    const timer = setTimeout(() => this.settle(), 600);
    this.settle = () => {
      this.settle = null;
      clearTimeout(timer);
      this.el.classList.add('hidden');
      this.el.classList.remove('closing');
      this.duck.sim.paused = this.wasPaused;
      for (const r of this.waiting) r();
      this.waiting.clear();
    };
    if (now) this.settle();
  }

  render(id) {
    const L = PAGES[id], { inner } = this;
    inner.innerHTML = '';
    inner.parentElement.scrollTop = 0;
    const add = (html, cls = '', tag = 'div') => {
      const e = document.createElement(tag);
      if (cls) e.className = cls;
      e.innerHTML = named(html);
      inner.appendChild(e);
      return e;
    };
    add(L.eyebrow || 'Paper page', 'l-eyebrow');
    add(`<span class="u">${L.title}</span>`, '', 'h2');
    add(L.big, 'big-idea', 'p');
    const sketch = (fn, ...a) => { const svg = sheet(); inner.appendChild(svg); fn(pencil(svg), ...a); };
    if (L.diagram) sketch(L.diagram);
    for (const p of L.body || []) typeof p === 'function' ? sketch(p) : add(p, '', 'p');
    for (const f of L.formulas || []) {
      add(f.expr, 'formula');
      if (f.legend) add(f.legend.map(([s, m]) => `<div class="sym">${s}</div><div class="mean">${m}</div>`).join(''), 'legend');
    }
    if (L.example) add(`<div class="tag">On our duck</div><p style="margin:0">${typeof L.example === 'function' ? L.example(this.duck) : L.example}</p>`, 'example');
    if (L.tryIt) this.renderTry(L.tryIt);
    for (const n of L.notes || []) add(n, 'note', 'p');
    if (L.seeAlso?.length) {
      const s = add('See also: ', 'see-also', 'p');
      for (const other of L.seeAlso) {
        const b = document.createElement('button');
        b.textContent = PAGES[other]?.title || other;
        b.onclick = () => { this.score.sfx('page'); this.open(other); this.draw(); };
        s.appendChild(b);
      }
    }
    glyphs(inner);
    [...inner.children].forEach((e, i) => { e.classList.add('reveal'); e.style.animationDelay = `${0.12 + i * 0.07}s`; });
  }
  renderTry(t) {
    const box = document.createElement('div');
    box.className = 'try';
    box.innerHTML = '<div class="tag">Try it</div>';
    const vals = {}, out = document.createElement('div');
    out.className = 'val';
    const svg = t.diagram && box.appendChild(sheet());
    const update = () => {
      out.innerHTML = named(t.compute(vals, this.duck));
      glyphs(out);
      if (svg) { svg.innerHTML = ''; t.diagram(pencil(svg, { roughness: 0.8, seed: 7 }), vals); }
    };
    for (const inp of t.inputs) {
      vals[inp.key] = inp.value;
      const row = document.createElement('label');
      row.style.display = 'block';
      row.innerHTML = `<div></div><input type="range" min="${inp.min}" max="${inp.max}" step="${inp.step}" value="${inp.value}">`;
      const paint = () => (row.firstChild.innerHTML = `${inp.label}: <b>${inp.format ? inp.format(vals[inp.key]) : vals[inp.key]}</b>`);
      let last = 0;
      row.lastChild.addEventListener('input', (e) => {
        vals[inp.key] = parseFloat(e.target.value);
        paint();
        if (performance.now() - last > 60) { this.score.sfx('pencil-tick'); last = performance.now(); }
        update();
      });
      paint();
      box.appendChild(row);
    }
    box.appendChild(out);
    this.inner.appendChild(box);
    update();
  }
  draw() { // every stroke draws itself, one after another
    let i = 0;
    for (const p of this.inner.querySelectorAll(':scope > svg.diagram path')) {
      const len = p.getAttribute('stroke') === 'none' ? 0 : p.getTotalLength?.() || 0;
      if (!len) continue;
      p.style.strokeDasharray = p.style.strokeDashoffset = `${len}`;
      p.style.transition = 'none';
      void p.getBoundingClientRect();
      p.style.transition = `stroke-dashoffset ${Math.min(0.9, 0.15 + len / 900)}s ease ${0.25 + i++ * 0.03}s`;
      p.style.strokeDashoffset = '0';
    }
  }
}

function sheet() {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('viewBox', `0 0 ${W} ${H}`);
  s.setAttribute('class', 'diagram');
  s.setAttribute('width', '100%');
  s.style.maxWidth = `${W}px`;
  return s;
}
function glyphs(root) { // the pencil font has no maths signs or Greek: set those in a serif italic
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), list = [];
  while (w.nextNode()) if (w.currentNode.nodeValue.search(MATH) >= 0 && !w.currentNode.parentElement.closest('svg, .m')) list.push(w.currentNode);
  for (const n of list) {
    const s = document.createElement('span');
    s.innerHTML = n.nodeValue.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]).replace(MATH, '<span class="m">$1</span>');
    n.replaceWith(...s.childNodes);
  }
}
