// A flat stage for a walk-through with no 3D room: one white board in the middle that each screen draws on.
// It answers the same calls as the 3D rooms, so the director does not care which one it has.
import { pencil } from './blackboard.js';

export function makeFlat(host) {
  const wrap = document.createElement('div'); wrap.className = 'flat'; wrap.innerHTML = '<div class="board"></div>'; host.append(wrap);
  const board = wrap.firstChild;
  return {
    board,
    clear() { board.innerHTML = ''; board.scrollTop = 0; },
    // a pencil drawing, the same kind the paper pages use
    draw(fn) { const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('viewBox', '0 0 640 260'); svg.setAttribute('class', 'diagram'); board.append(svg); fn(pencil(svg)); return svg; },
    add(html, cls = '') { const e = document.createElement('div'); e.className = cls; e.innerHTML = html; board.append(e); return e; },
    shot() {}, lights() {}, setTags() {}, stop() {}, dispose() { wrap.remove(); },
  };
}
