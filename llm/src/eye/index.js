// What the film's sets ask of the eye: a photo as numbers, a window's picture, and what a window says.
import { enter, SIDE, slide, ROWS, unpackKnobs } from './net.js';

const PICS = import.meta.glob('./pics/*.webp', { query: '?inline', import: 'default' });
const image = (uri) => new Promise((ok, no) => {
  const i = new Image();
  i.onload = () => ok(i);
  i.onerror = no;
  i.src = uri;
});
const kept = {};
// The photo, 256 dots wide. The network looks at 224 of them.
export const pic = (name) => (kept[name] ||= (PICS[`./pics/${name}.webp`] || PICS['./pics/cat.webp'])().then(image));

let first;
export const firstRow = () => (first ||= import('./first.bin?inline').then((m) => unpackKnobs(m.default)[0]));

// The 224 by 224 square, nudged by `shift` dots.
export function square(img, [dx, dy] = [0, 0]) {
  const c = document.createElement('canvas');
  c.width = c.height = SIDE;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(img, -16 - dx, -16 - dy);
  return { canvas: c, rgba: g.getImageData(0, 0, SIDE, SIDE).data };
}
export { enter, SIDE };

// One window's own picture: its knobs, drawn as colours. Grey is zero.
export function portrait(w, f) {
  const k = 11, one = 363, at = f * one, d = new Uint8ClampedArray(k * k * 4);
  let top = 0;
  for (let i = 0; i < one; i++) top = Math.max(top, Math.abs(w[at + i]));
  for (let i = 0; i < k * k; i++) {
    for (let c = 0; c < 3; c++) d[i * 4 + c] = 255 * (0.5 + (0.5 * w[at + c * k * k + i]) / top);
    d[i * 4 + 3] = 255;
  }
  return d;
}

// What window f says everywhere on the photo: 55 by 55 answers, already folded at zero.
export const hear = (x, row, f) => slide(x, SIDE, ROWS[0], row.w, row.b, { only: [f] }).y;
// And at one spot, with its top left corner at (px, py). Off the photo there is only black.
export function hearAt(x, row, f, px, py) {
  let s = row.b[f];
  for (let c = 0, i = f * 363; c < 3; c++)
    for (let u = 0; u < 11; u++)
      for (let v = 0; v < 11; v++, i++) {
        const r = py + u, q = px + v;
        if (r >= 0 && q >= 0 && r < SIDE && q < SIDE) s += row.w[i] * x[(c * SIDE + r) * SIDE + q];
      }
  return s;
}

// The whole looking part of AlexNet, in the background. Resolves with five rows of answers.
// One look at a time, and only the newest photo waits in line: jumping to a scene asks for many in a row.
// A look that was overtaken comes back as null.
let looker, running = false, next = null;
export async function see(x, side = SIDE) {
  looker ||= (async () => {
    const [a, b] = await Promise.all([import('./first.bin?inline'), import('./rest.bin?inline')]), w = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' });
    w.postMessage({ first: a.default, rest: b.default });
    return w;
  })();
  next?.ok(null);
  const mine = new Promise((ok) => (next = { x: x.slice(), side, ok })), w = await looker;
  if (!running) start(w);
  return mine;
}
function start(w) {
  const { ok, x, side } = next;
  next = null;
  running = true;
  w.onmessage = ({ data }) => {
    running = false;
    ok(data);
    if (next) start(w);
  };
  w.postMessage({ x, side });
}
