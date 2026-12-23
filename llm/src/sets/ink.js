// Writing and drawing on paper: the cards on the detective's wall, and the ones on the magician's easel.
import { rng, tex } from '../kit.js';

export const PX = 1150; // dots for one metre of paper
export const MONO = '"Geist Mono", ui-monospace, monospace', SANS = 'Geist, system-ui, sans-serif', MATH = 'Georgia, "Times New Roman", serif';
export const INK = '#1f1b18', SOFT = '#6f665a', RED = '#b3211b', GREEN = '#0f6b5f';

export const paperTex = (w, h, draw, tone = '#f4ecd9') => tex(Math.round(w * PX), Math.round(h * PX), (g, W, H) => {
  g.fillStyle = tone;
  g.fillRect(0, 0, W, H);
  const r = rng(W * 3 + H);
  for (let k = 0; k < 700; k++) (g.fillStyle = `rgba(${90 + r() * 60},${70 + r() * 40},30,${r() * 0.05})`), g.fillRect(r() * W, r() * H, 1 + r() * 30, 1);
  for (let k = 0; k < 5; k++) {
    const x = r() * W, y = r() * H, q = 60 + r() * 160, v = g.createRadialGradient(x, y, 0, x, y, q);
    v.addColorStop(0, `rgba(120,86,40,${0.03 + r() * 0.05})`);
    v.addColorStop(1, 'rgba(120,86,40,0)');
    g.fillStyle = v;
    g.fillRect(0, 0, W, H);
  }
  draw(g, W, H);
});
// Text in pieces: [text, { f: 'mono'|'sans'|'math', s: size, c: colour, up: raised, w: weight }]. Returns the width.
export function line(g, x, y, bits, { align = 'left', fit = 0 } = {}) {
  const font = ({ f = 'math', s = 60, w = 500, it }, k) => `${it ?? f === 'math' ? 'italic ' : ''}${w} ${s * k}px ${f === 'mono' ? MONO : f === 'sans' ? SANS : MATH}`;
  const wide = (k) => bits.reduce((a, [t, o]) => ((g.font = font(o, k)), a + g.measureText(t).width + (o.gap || 0) * k), 0);
  const k = fit ? Math.min(1, fit / wide(1)) : 1, all = wide(k);
  let at = x - (align === 'center' ? all / 2 : align === 'right' ? all : 0);
  const spots = [];
  g.textAlign = 'left';
  for (const [t, o] of bits) {
    g.font = font(o, k);
    g.fillStyle = o.c || INK;
    const q = g.measureText(t).width;
    g.fillText(t, at + ((o.gap || 0) * k) / 2, y - (o.up || 0) * k);
    spots.push([at + ((o.gap || 0) * k) / 2 + q / 2, q, k]);
    at += q + (o.gap || 0) * k;
  }
  return spots;
}
