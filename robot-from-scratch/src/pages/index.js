// The paper pages. Everyday picture first, then a drawing, then (sometimes) one formula, then this duck's own numbers.
import { WORLD } from './world.js';
import { BODY } from './body.js';
import { NERVES } from './nerves.js';
import { MIND } from './mind.js';

export const PAGES = { ...WORLD, ...BODY, ...NERVES, ...MIND };
