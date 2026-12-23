// Real posts from X, drawn the way X draws them. The words, names, pictures, dates
// and counts are copied from X's public embed into tweets.json; nothing here is made up.

import LIST from './tweets.json';

const ICON = {
  x: 'M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z',
  tick: 'M22.25 12c0-1.43-.88-2.67-2.19-3.34.46-1.39.2-2.9-.81-3.91s-2.52-1.27-3.91-.81c-.66-1.31-1.91-2.19-3.34-2.19s-2.67.88-3.33 2.19c-1.4-.46-2.91-.2-3.92.81s-1.26 2.52-.8 3.91c-1.31.67-2.2 1.91-2.2 3.34s.89 2.67 2.2 3.34c-.46 1.39-.21 2.9.8 3.91s2.52 1.26 3.91.81c.67 1.31 1.91 2.19 3.34 2.19s2.68-.88 3.34-2.19c1.39.45 2.9.2 3.91-.81s1.27-2.52.81-3.91c1.31-.67 2.19-1.91 2.19-3.34zm-11.71 4.2L6.8 12.46l1.41-1.42 2.26 2.26 4.8-5.23 1.47 1.36-6.2 6.77z',
  reply: 'M1.751 10c0-4.42 3.584-8 8.005-8h4.366c4.49 0 8.129 3.64 8.129 8.13 0 2.96-1.607 5.68-4.196 7.11l-8.054 4.46v-3.69h-.067c-4.49.1-8.183-3.51-8.183-8.01zm8.005-6c-3.317 0-6.005 2.69-6.005 6 0 3.37 2.77 6.08 6.138 6.01l.351-.01h1.761v2.3l5.087-2.81c1.951-1.08 3.163-3.13 3.163-5.36 0-3.39-2.744-6.13-6.129-6.13H9.756z',
  like: 'M20.884 13.19c-1.351 2.48-4.001 5.12-8.379 7.67l-.503.3-.504-.3c-4.379-2.55-7.029-5.19-8.382-7.67-1.36-2.5-1.41-4.86-.514-6.67.887-1.79 2.647-2.91 4.601-3.01 1.651-.09 3.368.56 4.798 2.01 1.429-1.45 3.146-2.1 4.796-2.01 1.954.1 3.714 1.22 4.601 3.01.896 1.81.846 4.17-.514 6.67z',
};
const icon = (k, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="${ICON[k]}"/></svg>`;
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const count = (n) => (n < 10000 ? n.toLocaleString('en-US') : new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(n));
const when = (iso) => {
  const d = new Date(iso);
  return `${d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })} · ${d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;
};
const face = (t) => `<img class="tw-face" src="./tweets/${t.handle.toLowerCase()}.jpg" alt="">`;
const name = (t) => `<b>${esc(t.name)}</b>${t.verified ? icon('tick', 'tw-tick') : ''}`;
// X cuts long posts short. Where it does, so do we, with the same three dots.
// The film shows no links, so a post ends before the line with its short link. If words came after, it gets the dots.
const body = (t) => {
  // Some posts spell a link out. There the dots stand in for it.
  const line = t.text.replace(/\s(?!https:)[\w.-]+\.\w{2,}\/\S+/g, ' …').split(/\n[^\n]*https:\/\/t\.co\/\w+/), text = line[0].replace(/\s*https:\/\/t\.co\/\w+\s*$/, '').trimEnd();
  return esc(text) + (t.truncated || line.slice(1).join('').trim() ? (/[.!?]$/.test(text) ? ' …' : '…') : '');
};

export function tweet(id, k = 0, all = [id]) {
  const t = LIST[id], q = t.quotes && LIST[t.quotes];
  return `<article class="tw" style="--k:${k}">
    <header>${face(t)}<div class="tw-name"><span>${name(t)}</span><small>@${t.handle}</small></div>${icon('x', 'tw-x')}</header>
    ${t.reply_to && !all.some((i) => LIST[i].handle === t.reply_to) ? `<div class="tw-to">Replying to <span>@${t.reply_to}</span></div>` : ''}
    <p>${body(t)}</p>
    ${q ? `<div class="tw-quote"><div>${face(q)}${name(q)}<small>@${q.handle}</small></div><p>${body(q)}</p></div>` : ''}
    <time>${when(t.created_at)}</time>
    <footer><span class="tw-like">${icon('like')}${count(t.likes)}</span><span>${icon('reply')}${count(t.replies)}</span></footer>
  </article>`;
}
