// Small helpers the chapters share: the book's four training pictures, the two-
// switch jobs, and the code that trains the board on them.

export const grid = (s) => [...s].map((c) => (c === 'X' ? 1 : -1));

// The book's four training pictures (figures 1.4 and 1.5): T, J, J, T.
export const BOOK = [
  { name: 'T', rows: ['XXX.', '.X..', '.X..', '.X..'], t: 1 },
  { name: 'J', rows: ['.X..', '.X..', '.X..', 'XX..'], t: -1 },
  { name: 'J', rows: ['..XX', '...X', '.X.X', '.XXX'], t: -1 },
  { name: 'T', rows: ['.XXX', '..X.', '..X.', '..X.'], t: 1 },
].map((p) => ({ ...p, x: grid(p.rows.join('')) }));

export const GATES = {
  OR: { t: [1, 1, 1, -1] },
  XOR: { t: [-1, 1, 1, -1] },
};
export const CORNERS = [[1, 1], [1, -1], [-1, 1], [-1, -1]];

export const pix = (rows, big = false) =>
  `<span class="pix${big ? ' big' : ''}">${rows.map((r) => [...r].map((c) => `<i class="${c === 'X' ? 'on' : ''}"></i>`).join('')).join('')}</span>`;
export const pinned = (v) => (Math.abs(v) > 100 ? ' The meter only reaches 100, so the needle pins at the end.' : '');
export const article = (p) => (p.name === 'T' ? 'a T' : 'a J');

// Train a gate on the 2-switch board without animation (used when replaying).
export function trainGateNow(rig, ctx, g) {
  ctx.gateTargets = GATES[g].t;
  if (ctx.gate?.g === g && ctx.gate.done) return ctx.gate;
  rig.setMode('small');
  rig.zero();
  let rounds = 0, fixes = 0, settled = false;
  while (rounds < 6 && !settled) {
    rounds++;
    let err = 0;
    CORNERS.forEach((x, k) => {
      rig.setX(x);
      if (rig.learn(GATES[g].t[k], 10, true).d) err++, fixes++;
    });
    settled = err === 0;
  }
  ctx.gate = { g, done: true, rounds, fixes, settled };
  return ctx.gate;
}

// The same, one corner at a time, so the reader can watch.
export async function trainGateLive(rig, ctx, g, wait) {
  rig.setMode('small');
  rig.zero();
  ctx.gate = { g, done: false, rounds: 0, fixes: 0, settled: false };
  ctx.gateTargets = GATES[g].t;
  let settled = false;
  while (ctx.gate.rounds < 6 && !settled) {
    ctx.gate.rounds++;
    let err = 0;
    for (let k = 0; k < 4; k++) {
      rig.setX(CORNERS[k]);
      if (!(await wait(420))) return;
      if (rig.learn(GATES[g].t[k], 10, true).d) err++, ctx.gate.fixes++;
      if (!(await wait(520))) return;
    }
    settled = err === 0;
  }
  ctx.gate.settled = settled;
  ctx.gate.done = true;
}

// Show picture k and let the rule correct the knobs.
export const learnBeat = (k) => (rig, ctx) => {
  rig.setX(BOOK[k].x);
  ctx.last = rig.learn(BOOK[k].t, 10, false);
};
