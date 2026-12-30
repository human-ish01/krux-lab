// Full-screen layers that sit over the 3D stage:
//   photo  a real photograph, slowly moving, with one line, and sometimes a number, a quote or a post from X
//   chat   our drawing of ChatGPT's screen
//   reel   a list the film walks through, one photograph for each word

import { photo, preload } from './photos.js';
import { tweet } from './tweets.js';
import { chatgptSvg } from './logo.js';

const $ = (s) => document.querySelector(s);
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const words = (s, from = 0, step = 0.05) =>
  s.split(' ').map((w, k) => `<span class="w" style="animation-delay:${(from + k * step).toFixed(2)}s">${w}</span>`).join(' ');

// The question and the answer, cut the way GPT-4o's tokenizer (o200k_base) cuts them.
export const QUESTION = ['Why', ' is', ' the', ' sky', ' blue', '?'];
export const ANSWER = ['Because', ' air', ' scat', 'ters', ' blue', ' light', ' more', ' than', ' red', ' light', ',', ' so', ' blue', ' reaches', ' your', ' eyes', ' from', ' every', ' direction', '.'];

// A few lines cut out of somebody's article, with one part marked.
const clip = (c) => `<div class="ph-line small">${c.before}</div><article class="clip"><header><b>${c.title}</b><small>${c.by} · ${c.date}</small></header><p>${c.text.replace(/\[(.+?)\]/g, '<mark>$1</mark>')}</p></article>`;
// A page of an old paper on the table. The camera leans in, and a marker runs over one line.
const sheet = (s) => `<figure class="sheet" style="--x:${s.at[0]}%;--y:${s.at[1]}%"><div><img src="./photos/${s.img}.jpg" alt=""><i style="left:${s.mark[0]}%;top:${s.mark[1]}%;width:${s.mark[2]}%;height:${s.mark[3]}%"></i></div></figure><div class="ph-line small">${s.says}</div>`;

export function makeScreens({ sfx, onSend }) {
  // ------------------------------------------------------------ photographs
  const ph = $('#photo'), shots = ph.querySelector('.ph-shots'), text = ph.querySelector('.ph-text');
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
      el.style.cssText = `--at:${p.at};--side:${p.side}%;--dim:${p.dim};--zoom:${p.zoom}`;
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
    const lead = o.quote || o.tweets;
    text.innerHTML = `${o.date ? `<div class="ph-date">${o.date}</div>` : ''}
      ${o.name ? `<div class="ph-line small">${o.name}</div>` : ''}
      ${o.big ? `<div class="ph-big${o.big.length > 11 ? (/\s/.test(o.big) ? ' long' : ' long one') : ''}">${o.big}</div>` : ''}
      ${o.line ? `<div class="ph-line${lead || o.big ? ' small' : ''}">${words(o.line, 0.25)}</div>` : ''}
      ${o.quote ? `<blockquote class="ph-quote">${words('“' + o.quote + '”', o.line ? 0.9 : 0.25, 0.08)}</blockquote>` : ''}
      ${o.sub ? `<p class="ph-sub">${o.sub}</p>` : ''}
      ${o.who ? `<div class="ph-who">${o.who}</div>` : ''}
      ${o.clip ? clip(o.clip) : ''}
      ${o.sheet ? sheet(o.sheet) : ''}
      ${o.tweets ? `<div class="tweets n${o.tweets.length}">${o.tweets.map((id, k, all) => tweet(id, k, all)).join('')}</div>` : ''}`;
    ph.classList.toggle('has-tweets', !!(o.tweets || o.clip || o.sheet));
    const big = text.querySelector('.ph-big');
    if (big) count(big);
    if (fwd && o.tweets) {
      const card = text.querySelector('.tw');
      o.tweets.forEach((_, k) => setTimeout(() => text.contains(card) && sfx('step', 0.6), 700 + k * 1300));
    }
  }

  function setPhoto(o, fwd) {
    document.body.classList.toggle('on-photo', !!o);
    if (!o) {
      clearInterval(cutTimer);
      if (!key) return; // already fading: leave its timer alone, or an unseen photo stays and catches every click
      key = '';
      ph.classList.remove('on');
      clearTimeout(offTimer);
      offTimer = setTimeout(() => {
        shots.innerHTML = text.innerHTML = '';
        ph.classList.add('hidden');
      }, 750);
      return;
    }
    clearTimeout(offTimer);
    ph.classList.remove('hidden');
    void ph.offsetWidth;
    ph.classList.add('on');
    ph.classList.toggle('then', o.when === 'then');
    const ids = [].concat(o.img || []), k = 'p:' + ids.join();
    if (k !== key) {
      lay(ids);
      if (fwd) sfx(o.when === 'then' ? 'shutter' : 'whoosh', 0.5);
    }
    key = k;
    paint(o, fwd);
    if (fwd && o.big) sfx('impact', 0.5);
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
      <header><b>ChatGPT <small>⌄</small></b></header>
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
    reel = b ? { b, k: -1 } : null;
    if (b) preload(b.items.map((it) => it.img));
  }
  function reelTo(k, fwd = true) {
    const { b } = reel, it = b.items[k];
    reel.k = k;
    if (!it) return setPhoto({ img: b.img, when: b.when, date: b.date, line: b.lead }, fwd);
    setPhoto({ img: it.img, name: it.word, line: it.head, sub: it.sub, when: 'now' }, fwd);
  }

  return {
    set(b, prev, fwd) {
      // A title card is laid over the last picture of the scene before it, unless it brings its own (`bare`).
      const photoOf = (x) => (x?.kind === 'photo' ? x : x?.photo) || null;
      const title = b.kind === 'title';
      setChat(b.chat || null);
      setReel(b.kind === 'reel' ? b : null);
      if (b.kind === 'reel') return reelTo(-1, fwd), true;
      const p = title ? (b.bare ? null : photoOf(prev)) : photoOf(b);
      if (title && p) {
        setPhoto({ img: p.img, when: p.when, line: '' }, false);
        text.innerHTML = '';
      } else setPhoto(p, fwd);
      return !!(p || b.chat);
    },
    chat: setChat,
    // Move inside the list. False means the list has no more to show that way.
    reelStep(d) {
      if (!reel) return false;
      const k = reel.k + d;
      if (k < -1 || k >= reel.b.items.length) return false;
      reelTo(k);
      return true;
    },
    get reelAt() {
      return reel ? [reel.k + 2, reel.b.items.length + 1] : null;
    },
    preload,
  };
}
