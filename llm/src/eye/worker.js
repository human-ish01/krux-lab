// Runs AlexNet's five rows away from the page, so the film keeps moving while it looks.
import { look, unpackKnobs } from './net.js';

let knobs;
onmessage = ({ data: { id, first, rest, x, side } }) => {
  if (first) return void (knobs = unpackKnobs(first, rest));
  const t = performance.now(), rows = look(knobs, x, side);
  postMessage({ id, rows, ms: performance.now() - t }, rows.map((r) => r.y.buffer));
};
