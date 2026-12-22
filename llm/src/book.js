// A tactile hardcover "field manual": the film's subject artifact.
// Used for the film itself on the title screen and for every chapter on the shelf.

const PATTERN = (id) => `
<svg class="pattern" viewBox="0 0 100 130" preserveAspectRatio="none" aria-hidden="true">
  <defs>
    <pattern id="${id}" width="20" height="20" patternUnits="userSpaceOnUse">
      <path d="M0 10 H7 L10 7 V0 M10 20 V13 L13 10 H20" fill="none" stroke="#fff" stroke-width="0.9"/>
      <circle cx="10" cy="7" r="1.2" fill="#fff"/><circle cx="13" cy="10" r="1.2" fill="#fff"/>
    </pattern>
  </defs>
  <rect x="1" y="1" width="98" height="128" rx="3" fill="none" stroke="#fff" stroke-width="1.2"/>
  <rect x="5" y="5" width="90" height="120" rx="2" fill="none" stroke="#fff" stroke-width="0.5" stroke-dasharray="2 2"/>
  <rect x="5" y="5" width="90" height="18" fill="url(#${id})"/>
  <rect x="5" y="107" width="90" height="18" fill="url(#${id})"/>
</svg>`;

let seq = 0;

// { title, tag, color, num, done, large }
export function bookCover({ title, tag = '', color = '#0d9488', num = '', done = false, large = false }) {
  const el = document.createElement('div');
  el.className = 'book' + (large ? ' lg' : '');
  el.style.setProperty('--c', color);
  const id = `bk-pat-${++seq}`;
  const words = String(title).toUpperCase().split(/\s+/);
  el.innerHTML = `
    <div class="tab"></div>
    <div class="cover">
      ${PATTERN(id)}
      ${done ? '<div class="done" title="Watched">✓</div>' : ''}
      ${num ? `<div class="num">${escape(num)}</div>` : ''}
      <div class="title">${words.map(escape).join('<br>')}</div>
      ${tag ? `<div class="badge">${escape(tag)}</div>` : ''}
    </div>`;
  return el;
}

// Cover colours for the ten chapters: saturated but quiet, like cloth bindings.
export const CHAPTER_COLORS = ['#0d9488', '#334155', '#b45309', '#4d7c0f', '#be123c', '#1d4ed8', '#7c3aed', '#0f766e', '#c2410c', '#18181b'];

function escape(s) {
  return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
}
