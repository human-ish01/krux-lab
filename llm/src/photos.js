// Real photographs. The files are in public/photos, and photos.json says who took
// each one, when, under which licence, and where it came from. A screen whose photo
// is missing falls back to plain dark paper, so the film still plays.

import LIST from './photos.json';

const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

export function photo(id) {
  const p = LIST[id];
  if (!p) return null;
  return {
    id,
    src: `./photos/${id}.jpg`,
    tall: p.h > p.w * 1.02,
    what: p.what,
    credit: `<a href="${esc(p.page)}" target="_blank" rel="noopener">Photo</a>: ${esc(p.author)}, ${p.licenceUrl ? `<a href="${esc(p.licenceUrl)}" target="_blank" rel="noopener">${esc(p.licence)}</a>` : esc(p.licence)}`,
  };
}

const warm = new Set();
export function preload(ids) {
  for (const id of ids) {
    const p = photo(id);
    if (!p || warm.has(id)) continue;
    warm.add(id);
    new Image().src = p.src;
  }
}
