// The book inside the film: reading pages with text, maths, code and figures.
// text/N.md holds the words, figs/N.js the pictures. Between two scenes the film opens the pages that belong there;
// "Read the book" on the title screen opens all of it in one go.

import 'katex/dist/katex.min.css';
import './book.css';
import { parse, plain, sections } from './md.js';
import * as kit from './kit.js';
import { explain, run, warm } from '../python/index.js';

const TEXT = import.meta.glob('./text/*.md', { query: '?raw', import: 'default', eager: true });
const FIGS = import.meta.glob('./figs/*.js');
export const PARTS = [
  { ch: '0', title: 'The maths, from nothing' },
  { ch: '1', title: 'The Perceptron' },
  { ch: '2', title: 'Gradient Descent' },
  { ch: '3', title: 'Backpropagation' },
  { ch: '4', title: 'Deep Learning' },
  { ch: '5', title: 'AlexNet' },
  { ch: '6', title: 'Scaling Laws' },
  { ch: '7', title: 'Mechanistic Interpretability' },
  { ch: '8', title: 'Attention' },
  { ch: '9', title: 'Diffusion' },
  { ch: '10', title: 'Read any paper' },
].map((p) => ({ ...p, sections: sections(TEXT[`./text/${p.ch}.md`] || '', p.ch) })).filter((p) => p.sections.length);
export const ALL = PARTS.flatMap((p) => p.sections);
const BY = Object.fromEntries(ALL.map((s) => [s.id, s]));
// The pages that follow a scene. Pages without a scene are read only in the book.
export const after = (ch, scene) => ALL.filter((s) => s.ch === ch && s.after === scene);

const READ = 'krux-llm:read';
let read;
try {
  read = new Set(JSON.parse(localStorage.getItem(READ)) || []);
} catch {
  read = new Set();
}
export const isRead = (id) => read.has(id);
export function markRead(id) {
  read.add(id);
  try {
    localStorage.setItem(READ, JSON.stringify([...read]));
  } catch {}
}

// ---------- one section on the page ----------
// `more`: name the pages that live only in the book and come right after this one (the film doesn't open those by itself).
export function mount(host, s, more) {
  const undo = [], el = document.createElement('article'), extra = [];
  if (more) for (let k = ALL.indexOf(s) + 1; ALL[k]?.ch === s.ch && ALL[k].after === null; k++) extra.push(ALL[k]);
  el.className = 'b-section';
  el.id = `sec-${s.id}`;
  el.innerHTML = `<header><div class="eyebrow">${s.n} · ${/^c10-(symbols|words)$/.test(s.id) ? 'to look things up' : `${s.minutes} min read`}</div><h2>${s.title}</h2></header>${parse(s.src)}${extra.length ? `<p class="b-more">More on this in the book: ${extra.map((x) => `<a class="b-ref" data-sec="${x.id}">${x.title}</a>`).join(' · ')}</p>` : ''}`;
  el.addEventListener('keydown', (e) => e.target.matches('input, [contenteditable], .b-fig [tabindex]') && e.key !== 'Escape' && e.stopPropagation());
  host.append(el);
  let gone = false;
  const see = new IntersectionObserver((es) => es.forEach(async (e) => {
    if (!e.isIntersecting) return;
    see.unobserve(e.target);
    const id = e.target.dataset.fig, stage = e.target.querySelector('.b-fig-stage');
    try {
      const mod = await FIGS[`./figs/${s.ch}.js`]?.();
      if (gone) return;
      if (!mod?.default[id]) throw new Error('missing');
      const stop = mod.default[id](stage, kit);
      if (typeof stop === 'function') undo.push(stop);
      e.target.classList.add('ready');
    } catch (err) {
      console.error(`figure ${s.ch}/${id}:`, err);
      e.target.classList.add('broken');
    }
  }), { rootMargin: '500px' });
  el.querySelectorAll('.b-fig').forEach((f) => see.observe(f));
  el.querySelectorAll('.can-run').forEach((box) => {
    const pre = box.querySelector('pre'), out = box.querySelector('.b-out'), btn = box.querySelector('[data-run]');
    pre.addEventListener('focus', () => warm(), { once: true });
    pre.addEventListener('keydown', (e) => e.stopPropagation());
    btn.onclick = async () => {
      btn.disabled = true;
      btn.textContent = 'Running';
      const src = pre.innerText.replace(/\u00a0/g, ' '), r = await run({ src });
      btn.disabled = false;
      btn.textContent = 'Run again';
      const said = (r.out || []).join('\n');
      out.textContent = said;
      if (!r.ok) out.insertAdjacentHTML('beforeend', `<div class="b-err">${explain(r, src)}</div>`);
      else if (!said) out.textContent = 'It ran. Nothing was printed.';
    };
  });
  return () => {
    gone = true;
    see.disconnect();
    undo.forEach((f) => f());
    el.remove();
  };
}

// ---------- the whole book ----------
export function openBook(at, onClose) {
  const root = document.createElement('div');
  root.id = 'book-view';
  root.innerHTML = `<aside><div class="bv-top"><button class="btn-ghost" data-out>← The film</button><input type="search" placeholder="Search the book" aria-label="Search the book"></div><nav></nav></aside>
    <main tabindex="-1"><div class="bv-page"></div><footer class="bv-foot"><button class="btn-secondary" data-go="-1">← Before</button><span></span><button class="btn-primary" data-go="1">Next <span class="arrow">→</span></button></footer></main><button class="bv-menu btn-secondary" aria-expanded="false">Contents</button>`;
  document.body.append(root);
  const $ = (q) => root.querySelector(q), nav = $('nav'), main = $('main');
  let cur = null, leave = null;
  const list = (q = '') => {
    const w = q.trim().toLowerCase();
    if (!w) return (nav.innerHTML = PARTS.map((p) => `<details ${p.ch === cur?.ch ? 'open' : ''}><summary>${p.ch === '0' || p.ch === '10' ? '' : `${p.ch}. `}${p.title}</summary>${p.sections.map((s) => `<a data-sec="${s.id}" class="${s === cur ? 'on' : ''}${read.has(s.id) ? ' read' : ''}"><i>${s.n}</i>${s.title}</a>`).join('')}</details>`).join(''));
    const hits = ALL.map((s) => {
      const t = (s.plain ??= plain(s.src)), k = t.toLowerCase().indexOf(w), inTitle = s.title.toLowerCase().includes(w);
      return (k >= 0 || inTitle) && { s, score: (inTitle ? 100 : 0) + t.toLowerCase().split(w).length, bit: k < 0 ? '' : t.slice(Math.max(0, k - 40), k + 60) };
    }).filter(Boolean).sort((a, b) => b.score - a.score).slice(0, 40);
    nav.innerHTML = hits.map(({ s, bit }) => `<a data-sec="${s.id}"><i>${s.n}</i>${s.title}<small>${bit.replace(/</g, '&lt;')}</small></a>`).join('') || '<p>Nothing found.</p>';
  };
  const show = (id) => {
    const s = BY[id] || ALL[0];
    leave?.();
    cur = s;
    leave = mount($('.bv-page'), s);
    main.scrollTop = 0;
    const k = ALL.indexOf(s);
    $('[data-go="-1"]').disabled = !k;
    $('[data-go="1"]').disabled = k === ALL.length - 1;
    $('.bv-foot span:not(.arrow)').textContent = `${k + 1} of ${ALL.length}`;
    root.classList.remove('menu');
    history.replaceState(null, '', `#read=${s.id}`);
    list($('input').value);
    nav.querySelector('.on')?.scrollIntoView({ block: 'nearest' });
  };
  const close = () => {
    leave?.();
    root.remove();
    removeEventListener('keydown', key, true);
    history.replaceState(null, '', location.pathname + location.search);
    onClose?.();
  };
  const key = (e) => {
    // Inside a picture or a box of code, the keys belong to what has the focus.
    if (e.key !== 'Escape' && e.target.matches?.('input, textarea, select, [contenteditable], .b-fig [tabindex]')) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowRight') step(1);
    else if (e.key === 'ArrowLeft') step(-1);
    else return e.stopPropagation();
    e.stopPropagation();
  };
  const step = (d) => {
    const k = ALL.indexOf(cur) + d;
    if (d > 0) markRead(cur.id);
    if (ALL[k]) show(ALL[k].id);
  };
  root.onclick = (e) => {
    const s = e.target.closest('[data-sec]'), g = e.target.closest('[data-go]');
    if (s) show(s.dataset.sec);
    else if (g) step(+g.dataset.go);
    else if (e.target.closest('[data-out]')) close();
    else if (e.target.closest('.bv-menu')) root.classList.toggle('menu');
  };
  $('input').oninput = (e) => list(e.target.value);
  addEventListener('keydown', key, true);
  show(at || ALL.find((s) => !read.has(s.id))?.id);
  main.focus();
  return close;
}
export const find = (id) => BY[id];
