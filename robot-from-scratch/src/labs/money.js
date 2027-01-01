// Who earns, who raises, who works on what. All numbers come from content/facts.js, each with its source.
import { EARN, RAISE, FIELD, PROBLEMS } from '../content/facts.js';

const link = ([url, name]) => `<a href="${url}" target="_blank" rel="noopener">${name}</a>`;
const usd = (m) => (m >= 1000 ? `$${m / 1000} billion` : `$${m} million`);

export function earners(ctx) { // cards that turn over
  const el = ctx.card('wide', '<div class="eyebrow">Tap to turn a card over · 2025 and 2026</div><h2>Already paying the bills</h2><div class="tiles"></div>');
  const box = el.querySelector('.tiles'), d = ctx.deferred();
  let open = 0;
  for (const e of EARN) {
    const b = document.createElement('div');
    b.className = 'tile';
    b.tabIndex = 0;
    b.setAttribute('role', 'button');
    b.innerHTML = `<b>${e.who}</b><span>${e.does}</span><span class="foot-s">Tap for the number</span>`;
    const turn = (ev) => {
      if (ev.target.closest('a') || b.classList.contains('open')) return;
      b.classList.add('open');
      ctx.sfx('page');
      b.innerHTML = `<b>${e.who}</b><span class="big-num" style="font-size:22px">${e.big}</span><span>${e.unit}</span><span class="foot-s">${link(e.src)}</span>`;
      if (++open === 4) d.done();
    };
    b.onclick = turn;
    b.onkeydown = (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); ev.stopPropagation(); turn(ev); } };
    box.append(b);
  }
  return { el, enough: d.promise };
}

function bars(ctx, title, eyebrow, rows, src) {
  const el = ctx.card('wide', `<div class="eyebrow">${eyebrow}</div><h2>${title}</h2><div class="bars"></div><small style="display:block;margin-top:12px">${src}</small>`), max = Math.max(...rows.map((r) => r.v));
  for (const r of rows) {
    const w = (r.v / max) * 74, d = document.createElement('div');
    d.className = `bar${r.india ? ' india' : ''}${r.more ? ' full' : ''}`;
    d.innerHTML = `<div class="n"><b>${r.name}</b>${r.sub ? `<small>${r.sub}</small>` : ''}</div><div class="track" style="--w:${w}%"><div class="fill"></div><span class="v">${r.label}</span></div><small class="m">${r.more || ''}</small>`;
    el.querySelector('.bars').append(d);
    setTimeout(() => (d.querySelector('.fill').style.width = `${w}%`), 80);
  }
  return el;
}
export const raisers = (ctx) => bars(ctx, 'Money bet on what comes next', 'One round of funding each · 2025 and 2026',
  RAISE.map((r) => ({ name: r.who, sub: r.does, v: r.m, label: usd(r.m), more: `${r.when}<br>${link(r.src)}`, india: /Bengaluru/.test(r.does) })),
  'Money raised is a bet, not income. Teal marks the Indian companies.');
export const countries = (ctx) => bars(ctx, 'New factory robots in 2025', 'Who is putting them to work',
  FIELD.bars.map(([n, v]) => ({ name: n, v, label: n === 'India' ? 'almost 10,500' : v.toLocaleString('en-US'), india: n === 'India' })), `Source: ${FIELD.src}. India was sixth in the world.`);

export function problems(ctx) { // each tile opens a paper page
  const el = ctx.card('wide', '<div class="eyebrow">Tap one to see it on paper</div><h2>Six walls everyone is pushing on</h2><div class="tiles"></div>'), d = ctx.deferred();
  let n = 0;
  for (const p of PROBLEMS) {
    const b = document.createElement('button');
    b.className = 'tile';
    b.innerHTML = `<b>${p.title}</b><span>${p.line}</span><span class="foot-s">Open the page</span>`;
    b.onclick = () => { if (!b.classList.contains('open')) n++; b.classList.add('open'); ctx.UI.hooks.openLesson(p.id); if (n === 2) d.done(); };
    el.querySelector('.tiles').append(b);
  }
  return { el, enough: d.promise };
}
