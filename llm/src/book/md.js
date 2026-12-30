// Turns a chapter's text file into sections. The format is described in src/book/STYLE.md.
// The text is written in this repo, so it may contain HTML.

import { marked } from 'marked';
import katex from 'katex';

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export const tex = (s, display) => katex.renderToString(s.trim(), { displayMode: display, throwOnError: false, strict: false, trust: (c) => c.command === '\\htmlClass' });

// Maths and code are taken out first, so that nothing else touches them.
function inline(src) {
  const kept = [];
  const keep = (html, block) => (kept.push(html), block ? `\n\n@@${kept.length - 1}@@\n\n` : `@@${kept.length - 1}@@`);
  let s = src
    .replace(/```(\w*)([^\n]*)\n([\s\S]*?)```/g, (_, lang, opt, code) => keep(codeBlock(lang, opt.trim(), code.replace(/\n$/, '')), true))
    .replace(/`([^`\n]+)`/g, (_, c) => keep(`<code>${esc(c)}</code>`))
    .replace(/\$\$([\s\S]+?)\$\$/g, (_, m) => keep(`<div class="b-eq">${tex(m, true)}</div>`, true))
    .replace(/(?<![\\\w])\$(?!\s)([^$\n]+?)(?<!\s)\$(?!\d)/g, (_, m) => keep(tex(m, false)))
    .replace(/\\\$/g, '$')
    .replace(/\[\[([a-z0-9-]+)(?:\|(.+?))?\]\]/g, (_, id, t) => keep(`<a class="b-ref" data-sec="${id}">${t || id}</a>`));
  let html = marked.parse(s, { async: false });
  for (let k = 0; k < 3; k++) html = html.replace(/<p>\s*@@(\d+)@@\s*<\/p>/g, (_, n) => (/^<(div|figure|pre)/.test(kept[n]) ? kept[n] : `<p>${kept[n]}</p>`)).replace(/@@(\d+)@@/g, (_, n) => kept[n]);
  return html;
}

function codeBlock(lang, opt, code) {
  const run = /\brun\b/.test(opt), title = opt.replace(/\brun\b/, '').trim();
  return `<div class="b-code${run ? ' can-run' : ''}"><div class="b-code-top"><span>${esc(title || (lang === 'py' ? 'Python' : lang || 'Text'))}</span>${run ? '<button data-run>Run</button>' : ''}</div><pre${run ? ' contenteditable="plaintext-only" spellcheck="false"' : ''}><code>${esc(code)}</code></pre>${run ? '<div class="b-out" aria-live="polite"></div>' : ''}</div>`;
}

const LABEL = { say: 'Say it out loud', work: 'With real numbers', paper: 'In a paper', story: 'The story', watch: 'Watch out', recap: 'What you now have', deep: 'If you want the proof' };

function block(kind, arg, body) {
  if (kind === 'fig') {
    const [id, ...cap] = arg.split('|');
    return `<figure class="b-fig" data-fig="${id.trim()}"><div class="b-fig-stage"></div><figcaption>${inline(cap.join('|').trim() || body.trim()).replace(/^<p>|<\/p>\s*$/g, '')}</figcaption></figure>`;
  }
  if (kind === 'symbols') {
    const rows = body.trim().split('\n').filter(Boolean).map((r) => r.split(/\s*\|\|\s*/));
    return `<div class="b-symbols"><div class="b-tag">${arg || 'Every symbol'}</div><dl>${rows.map(([a, b, c]) => `<div><dt>${inline(a).replace(/<\/?p>/g, '')}</dt><dd>${inline(b || '').replace(/<\/?p>/g, '')}${c ? `<small>${inline(c).replace(/<\/?p>/g, '')}</small>` : ''}</dd></div>`).join('')}</dl></div>`;
  }
  if (kind === 'try') {
    const [q, a] = body.split(/^\?\?\?\s*$/m);
    return `<div class="b-box b-try"><div class="b-tag">${arg || 'Your turn'}</div>${parse(q)}${a ? `<details><summary>Show the answer</summary>${parse(a)}</details>` : ''}</div>`;
  }
  if (kind === 'deep') return `<details class="b-box b-deep"><summary>${arg || LABEL.deep}</summary>${parse(body)}</details>`;
  return `<div class="b-box b-${kind}"><div class="b-tag">${arg || LABEL[kind] || kind}</div>${parse(body)}</div>`;
}

// Blocks open with `:::kind words` and close with `:::`. They don't nest, except that a figure is one line.
export function parse(src) {
  const out = [], lines = src.split('\n');
  let text = [], k = 0, fence = false;
  const flush = () => (text.join('').trim() && out.push(inline(text.join('\n'))), (text = []));
  while (k < lines.length) {
    const l = lines[k], m = !fence && l.match(/^:::\s*(\w+)\s*(.*)$/);
    if (/^```/.test(l)) fence = !fence;
    if (!m) {
      text.push(l);
      k++;
      continue;
    }
    flush();
    if (m[1] === 'fig') {
      out.push(block('fig', m[2], ''));
      k++;
      continue;
    }
    const body = [];
    let inner = false;
    for (k++; k < lines.length && (inner || !/^:::\s*$/.test(lines[k])); k++) {
      if (/^```/.test(lines[k])) inner = !inner;
      body.push(lines[k]);
    }
    k++;
    out.push(block(m[1], m[2].trim(), body.join('\n')));
  }
  flush();
  return out.join('\n');
}

// `## Title {#id after=5}` opens a section. `after` is the film scene it follows; 0 means before the first one.
export function sections(raw, ch) {
  const out = [];
  let cur = null, fence = false;
  // Notes in <!-- --> are for whoever draws the pictures, not for the reader.
  for (const l of raw.replace(/\r/g, '').replace(/<!--[\s\S]*?-->\n?/g, '').split('\n')) {
    if (/^```/.test(l)) fence = !fence;
    const m = !fence && l.match(/^## (.+?)\s*\{#([a-z0-9-]+)(?:\s+after=(\d+))?\}\s*$/);
    if (m) out.push((cur = { ch, title: m[1], id: m[2], after: m[3] === undefined ? null : +m[3], src: '' }));
    else if (cur) cur.src += l + '\n';
  }
  out.forEach((s, k) => {
    s.n = `${ch}.${k + 1}`;
    s.words = s.src.replace(/```[\s\S]*?```|\$\$[\s\S]*?\$\$/g, ' ').split(/\s+/).length;
    s.minutes = Math.max(1, Math.round(s.words / 170));
  });
  return out;
}
export const plain = (s) => s.replace(/:::\w*/g, ' ').replace(/\{#[^}]*\}/g, ' ').replace(/[*_`#|$\\]/g, '').replace(/\s+/g, ' ');
