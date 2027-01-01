// Shared by the paper pages: the pencil duck, and links to where a number was read.
export const src = (url, name) => `<a href="${url}" target="_blank" rel="noopener">${name}</a>`;
export const r1 = (x) => (Math.round(x * 10) / 10).toLocaleString('en-US');
// the duck from the side, facing right; x = middle, y = floor, h = height; tip = lean in radians
export function duck(d, x, y, h, { color, tip = 0 } = {}) {
  const s = h / 200, o = { color, w: 1.8 }, c = Math.cos(tip), n = Math.sin(tip);
  const P = (a, b) => { const u = a * s, v = b * s; return [x + u * c + v * n, y + u * n - v * c]; };
  const L = (...p) => { for (let i = 0; i + 1 < p.length; i++) d.line(...P(...p[i]), ...P(...p[i + 1]), o); };
  L([-24, 0], [34, 0]); L([-24, 0], [-22, 10], [30, 10], [34, 0]); // foot
  L([0, 10], [-16, 42], [6, 78]); // shin, thigh
  for (const p of [[0, 12], [-16, 42], [6, 78]]) d.circle(...P(...p), 11 * s, { ...o, fill: '#fff', fillStyle: 'solid' });
  d.poly([P(-46, 84), P(38, 72), P(46, 104), P(14, 122), P(-34, 118)], o); // body
  L([26, 116], [34, 146]); // neck
  d.poly([P(8, 146), P(62, 146), P(66, 178), P(14, 182)], o); // head
  d.circle(...P(50, 164), 9 * s, { ...o, fill: color || '#2b2b2e', fillStyle: 'solid' });
  L([18, 182], [14, 200]);
  return { P };
}
// a few boxes with names
export function box(d, x, y, w, h, name, o = {}) { d.rect(x, y, w, h, o); d.text(x + w / 2, y + h / 2 + 6, name, { size: o.size || 17, color: o.color }); }
