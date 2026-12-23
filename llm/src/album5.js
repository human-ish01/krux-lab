// The nine photos of the rule game, and the ten of the label game. Which of them are cats was decided by
// looking at them, and so was what every rule would let in (said.json).
import { pic } from './eye/index.js';
import { ALBUM } from './said.js';
import { album } from './sets/boards.js';

export const LABEL = ['kitten', 'fox', 'blackcat', 'cat', 'corgi', 'catback', 'husky', 'sphynx', 'dog', 'fold'];
export const isCat = (name) => !['fox', 'corgi', 'husky', 'dog'].includes(name);

const imgs = [];
let rule = null, asked = false;
// 1 caught rightly, 2 caught wrongly, 3 a cat it missed, 0 rightly left alone.
const verdict = (k) => (k === null || k === undefined ? [] : ALBUM.cats.map((c, i) => (ALBUM.rules[k].lets[i] ? (c ? 1 : 2) : c ? 3 : 0)));
const draw = (g, w, h) => album(imgs, verdict(rule))(g, w, h);
export const rightBy = (k) => ALBUM.cats.filter((c, i) => c === ALBUM.rules[k].lets[i]).length;

export function album5(world, k = null) {
  rule = k ?? null;
  world.wall.put({ pic: 'cat', art: draw });
  if (asked) return;
  asked = true;
  Promise.all(ALBUM.pics.map((n, i) => pic(n).then((im) => (imgs[i] = im)))).then(() => world.wall.again());
}
