// Full-screen layers that sit over the 3D stage:
//   photo  a real photograph, slowly moving, with a line, a number, a quote or posts
//   chat   our drawing of ChatGPT's screen
//   reel   a list the film walks through, one photograph for each word

import { photo, preload } from './photos.js';
import { chatgptSvg } from './logo.js';

const $ = (s) => document.querySelector(s);
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const words = (s, from = 0, step = 0.05) =>
  s.split(' ').map((w, k) => `<span class="w" style="animation-delay:${(from + k * step).toFixed(2)}s">${w}</span>`).join(' ');

// The question and the answer, cut the way GPT-4o's tokenizer (o200k_base) cuts them.
export const QUESTION = ['Why', ' is', ' the', ' sky', ' blue', '?'];
export const ANSWER = ['Because', ' air', ' scat', 'ters', ' blue', ' light', ' more', ' than', ' red', ' light', ',', ' so', ' blue', ' reaches', ' your', ' eyes', ' from', ' every', ' direction', '.'];

export function makeScreens({ sfx, onSend }) {
  // ------------------------------------------------------------ photographs
  const ph = $('#photo'), shots = ph.querySelector('.ph-shots'), text = ph.querySelector('.ph-text'), src = ph.querySelector('.ph-src');
  let key = '', cutTimer = 0, offTimer = 0, moves = 0;

  function lay(ids) {
    clearInterval(cutTimer);
    const list = ids.map(photo).filter(Boolean);
    const old = [...shots.children];
    old.forEach((el) => el.classList.remove('on'));
    setTimeout(() => old.forEach((el) => el.remove()), 1100);
    const els = list.map((p) => {
      const el = document.createElement('div');
      el.className = `shot${p.side ? ' side' : ''} m${moves++ % 4}`;
      el.style.cssText = `--at:${p.at};--side:${p.side}%;--dim:${p.dim}`;
      el.innerHTML = p.side ? `<img class="blur" src="${p.src}" alt=""><div class="half"><img class="pic" src="${p.src}" alt=""></div>` : `<img class="pic" src="${p.src}" alt="">`;
      el.querySelector('.pic').alt = p.what || '';
      shots.appendChild(el);
      return el;
    });
    ph.classList.toggle('bare', !els.length);
    if (!els.length) ph.classList.remove('side', 'low');
    if (!els.length) return list;
    let k = 0;
    const cut = () => {
      els.forEach((el, j) => el.classList.toggle('on', j === k));
      ph.classList.toggle('side', !!list[k].side);
      ph.classList.toggle('low', list[k].low);
    };
    void els[0].offsetWidth;
    cut();
    // More than one picture: cut between them, like a film does.
    if (els.length > 1) cutTimer = setInterval(() => ((k = (k + 1) % els.length), cut()), 4200);
    return list;
  }

  // Numbers count up to their value.
  function count(el) {
    const m = el.textContent.match(/^(\D*)([\d.,]+)(.*)$/s);
    if (!m || still) return;
    const to = parseFloat(m[2].replace(/,/g, '')), dec = (m[2].split('.')[1] || '').length, t0 = performance.now();
    const tick = (now) => {
      if (!el.isConnected) return;
      const k = Math.min(1, (now - t0) / 1300), v = to * (1 - (1 - k) ** 3);
      el.textContent = m[1] + v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + m[3];
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  function paint(o, fwd) {
    const chip = o.when ? `<div class="ph-chip ${o.when}"><i></i>${o.when === 'now' ? 'Now' : 'Then'}${o.place ? `<span>${o.place}</span>` : ''}</div>` : '';
    const posts = o.posts
      ? `<div class="posts">${o.posts
          .map((p, k) => {
            const face = p.img && photo(p.img);
            return `<div class="post" style="animation-delay:${0.7 + k * 1.1}s"><div class="p-head"><span class="face"${face ? ` style="background-image:url('${face.src}');background-position:${p.focus || '50% 20%'}"` : ''}>${face ? '' : p.who[0]}</span><div><b>${p.who}</b><small>${p.role}</small></div></div><p>${p.text}</p><a href="${p.link}" target="_blank" rel="noopener">${p.where}</a></div>`;
          })
          .join('')}</div>`
      : '';
    text.innerHTML = `${chip}
      ${o.big ? `<div class="ph-big${o.big.length > 11 ? ' long' : ''}">${o.big}</div>` : ''}
      ${o.line ? `<div class="ph-line${o.quote || o.big || o.posts ? ' small' : ''}">${words(o.line, 0.25)}</div>` : ''}
      ${o.quote ? `<blockquote class="ph-quote">${words('“' + o.quote + '”', 0.9, 0.08)}</blockquote><div class="ph-who"><b>${o.who}</b><span>${o.role}</span></div>` : ''}
      ${posts}
      ${o.sub ? `<p class="ph-sub" style="animation-delay:${o.quote ? 2 : 1.1}s">${o.sub}</p>` : ''}`;
    const big = text.querySelector('.ph-big');
    if (big) count(big);
    if (fwd && o.posts) o.posts.forEach((_, k) => setTimeout(() => text.contains(text.querySelector('.post')) && sfx('step', 0.6), 700 + k * 1100));
  }

  function setPhoto(o, fwd) {
    clearTimeout(offTimer);
    document.body.classList.toggle('on-photo', !!o);
    if (!o) {
      clearInterval(cutTimer);
      if (!key) return;
      key = '';
      ph.classList.remove('on');
      offTimer = setTimeout(() => {
        shots.innerHTML = text.innerHTML = '';
        ph.classList.add('hidden');
      }, 750);
      return;
    }
    ph.classList.remove('hidden');
    void ph.offsetWidth;
    ph.classList.add('on');
    ph.classList.toggle('then', o.when === 'then');
    const ids = [].concat(o.img || []), k = 'p:' + ids.join();
    let list = ids.map(photo).filter(Boolean);
    if (k !== key) {
      list = lay(ids);
      if (fwd) sfx(o.when === 'then' ? 'shutter' : 'whoosh', 0.5);
    }
    key = k;
    paint(o, fwd);
    if (fwd && o.big) sfx('impact', 0.5);
    src.innerHTML = [o.src, ...list.map((p) => (p.cap ? `In the photo: ${p.cap}` : '') + ` (${p.credit})`)].filter(Boolean).join(' · ');
  }

  // ------------------------------------------------------------ ChatGPT's screen
  const cg = $('#chatgpt');
  let phase = null, run = 0;
  const bar = (w) => `<li style="--w:${w}%"></li>`;
  cg.innerHTML = `
    <aside><div class="cg-top">${chatgptSvg('cg-logo')}</div>
      <ul class="cg-nav"><li>✎ New chat</li><li>⌕ Search chats</li><li>▤ Library</li></ul>
      <div class="cg-label">Your chats</div><ul class="cg-old">${[78, 54, 66, 42, 71].map(bar).join('')}</ul></aside>
    <section>
      <header><b>ChatGPT <small>⌄</small></b><em>Our drawing of ChatGPT's screen. Not the real one.</em></header>
      <div class="cg-talk"><div class="cg-me"></div><div class="cg-it">${chatgptSvg('cg-mark')}<div class="cg-words"></div></div></div>
      <h2>What's on your mind today?</h2>
      <div class="cg-box"><span class="cg-plus">+</span><span class="cg-type"></span><button class="cg-send" aria-label="Send"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg></button></div>
      <p class="cg-foot">ChatGPT can make mistakes. Check important info.</p>
      <div class="cg-count"></div>
    </section>`;
  const q = (s) => cg.querySelector(s);
  const wait = (ms, my) => new Promise((r) => setTimeout(() => r(my === run), still ? Math.min(ms, 60) : ms));
  const piece = (t) => `<span class="pc">${t}</span>`;

  q('.cg-send').onclick = async () => {
    if (phase !== 'ready') return;
    phase = 'sent';
    const my = ++run;
    sfx('click', 0.8);
    cg.dataset.phase = 'sent';
    q('.cg-type').textContent = '';
    q('.cg-me').innerHTML = QUESTION.map(piece).join('');
    q('.cg-words').innerHTML = '<i class="cg-dot"></i>';
    onSend(false);
    if (!(await wait(900, my))) return;
    cg.classList.add('leaving');
    sfx('whoosh', 0.7);
    if (await wait(1500, my)) onSend(true);
  };

  async function chatRun(p, my) {
    if (p === 'ready') {
      const s = QUESTION.join('');
      q('.cg-me').innerHTML = q('.cg-words').innerHTML = '';
      for (let k = 1; k <= s.length; k++) {
        q('.cg-type').textContent = s.slice(0, k);
        if (!(await wait(45, my))) return;
      }
    } else if (p === 'reply') {
      q('.cg-me').textContent = QUESTION.join('');
      q('.cg-words').innerHTML = '<i class="cg-dot"></i>';
      if (!(await wait(700, my))) return;
      for (let k = 1; k <= ANSWER.length; k++) {
        q('.cg-words').innerHTML = ANSWER.slice(0, k).map((t, j) => `<span class="${j === k - 1 ? 'fresh' : ''}">${t}</span>`).join('');
        if (k % 2) sfx('type', 0.35);
        if (!(await wait(170, my))) return;
      }
    } else if (p === 'done') {
      q('.cg-me').textContent = QUESTION.join('');
      q('.cg-words').textContent = ANSWER.join('');
    } else if (p === 'peek') {
      // Read every piece on the page, write one, read them all again.
      const n0 = QUESTION.length;
      q('.cg-me').innerHTML = QUESTION.map(piece).join('');
      q('.cg-words').innerHTML = '';
      for (let k = 0; k < ANSWER.length; k++) {
        const all = [...cg.querySelectorAll('.pc')], pace = Math.max(9, 74 - k * 11);
        q('.cg-count').innerHTML = `read <b>${n0 + k}</b> pieces, write <b>1</b>`;
        for (const el of all) {
          el.classList.add('hit');
          setTimeout(() => el.classList.remove('hit'), 260);
          if (!(await wait(pace, my))) return;
        }
        q('.cg-words').insertAdjacentHTML('beforeend', piece(ANSWER[k]).replace('pc', 'pc fresh'));
        sfx('type', 0.4);
        if (!(await wait(Math.max(90, 420 - k * 60), my))) return;
      }
    }
  }

  function setChat(p) {
    if (p === phase) return;
    const was = phase;
    phase = p || null;
    const my = ++run;
    document.body.classList.toggle('on-chat', !!p);
    cg.classList.remove('leaving');
    if (!p) {
      if (was) cg.classList.add('gone');
      return;
    }
    cg.classList.remove('gone', 'hidden');
    cg.dataset.phase = p;
    chatRun(p, my);
  }

  // ------------------------------------------------------------ a walk through a list
  let reel = null;
  function setReel(b) {
    const el = $('#reel');
    reel = b ? { b, k: -1 } : null;
    el.classList.toggle('hidden', !b);
    if (!b) return;
    el.innerHTML = `<div class="r-title">${b.place}</div><ol>${b.items.map((it, k) => `<li><button data-k="${k}"><i></i>${it.word}</button></li>`).join('')}</ol>`;
    preload(b.items.map((it) => it.img));
  }
  function reelTo(k, fwd = true) {
    const { b } = reel;
    reel.k = k;
    const it = b.items[k];
    $('#reel').querySelectorAll('li').forEach((li, j) => {
      li.className = `${j === k ? 'now' : ''} ${j <= k ? 'seen ' + (b.items[j].state || 'yes') : ''}`;
    });
    // The opening words of a list can sit at the top, so the list waits its turn.
    $('#reel').classList.toggle('wait', !it && !!photo(b.img)?.low);
    if (!it) return setPhoto({ img: b.img, when: b.when, place: b.date, line: b.lead, src: b.src }, fwd);
    setPhoto({ img: it.img, big: it.big, line: it.head, sub: it.body, src: it.src, when: 'now' }, fwd);
  }

  return {
    set(b, prev, fwd) {
      // A title card is laid over the last picture of the scene before it.
      const photoOf = (x) => (x?.kind === 'photo' ? x : x?.photo) || null;
      const title = b.kind === 'title';
      setChat(b.chat || null);
      setReel(b.kind === 'reel' ? b : null);
      if (b.kind === 'reel') return reelTo(-1, fwd), true;
      const p = title ? photoOf(prev) : photoOf(b);
      if (title && p) {
        setPhoto({ img: p.img, when: p.when, line: '' }, false);
        text.innerHTML = src.innerHTML = '';
      } else setPhoto(p, fwd);
      return !!(p || b.chat);
    },
    // Move inside the list. False means the list has no more to show that way.
    reelStep(d) {
      if (!reel) return false;
      const k = reel.k + d;
      if (k < -1 || k >= reel.b.items.length) return false;
      reelTo(k);
      return true;
    },
    reelTo: (k) => reel && reelTo(k),
    get reelAt() {
      return reel ? [reel.k + 2, reel.b.items.length + 1] : null;
    },
    preload,
  };
}
