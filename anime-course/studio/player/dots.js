// Speech bubbles made of sharp square dots, shaded like a statue lit from the top left.
// b: centre x,y, size w,h, tip tx,ty (all in screen pixels). k: 0 to 1, how much has appeared. machine: red.
const BAYER = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].map(x => (x + .5) / 64);
const DOT = { person: '#2320c4', machine: '#d3200f', paper: '#ffffff' };
// level: how loud the voice is right now, 0 to 1. The dots swell and spray with it.
function dots(g, b, k, machine, time, cell, level = 0) {
  if (k <= 0) return; const { x, y, w, h } = b, tailless = b.tx == null, tx = tailless ? x : b.tx, ty = tailless ? y : b.ty, half = Math.min(w, h) / 2, ss = (a, b, v) => { v = Math.min(1, Math.max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
  const pad = 26 + 30 * level, X0 = Math.floor((Math.min(x - w / 2, tx) - pad) / cell), X1 = Math.ceil((Math.max(x + w / 2, tx) + pad) / cell), Y0 = Math.floor((Math.min(y - h / 2, ty) - pad) / cell), Y1 = Math.ceil((Math.max(y + h / 2, ty) + pad) / cell);
  const a = Math.atan2((ty - y) / h, (tx - x) / w), sx = x + Math.cos(a) * w * .36, sy = y + Math.sin(a) * h * .36, LX = tx - sx, LY = ty - sy, LL = LX * LX + LY * LY, L = Math.sqrt(LL), base = Math.min(half * .5, 30);
  const paper = new Path2D(), ink = new Path2D(), light = -2.2 + .22 * Math.sin(time * .7), lx = -Math.cos(light), ly = -Math.sin(light), rim = half * (.42 + .42 * level);
  const hash = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
  for (let j = Y0; j <= Y1; j++) for (let i = X0; i <= X1; i++) {
    let px = (i + .5) * cell, py = (j + .5) * cell; const u = (px - x) / (w / 2), v = (py - y) / (h / 2), r = Math.pow(Math.pow(Math.abs(u), 2.5) + Math.pow(Math.abs(v), 2.5), .4);
    let e = (1 - r) * half * (r > .001 ? Math.min(1.6, Math.hypot(px - x, py - y) / (r * half)) : 1); e = Math.min(e, half * 1.2);
    const q = ((px - sx) * LX + (py - sy) * LY) / LL; let tail = -99; if (!tailless && q > 0 && q < 1) { const bend = Math.sin(q * Math.PI) * L * .09, d = Math.abs(((px - sx) * LY - (py - sy) * LX) / L + bend); tail = base * Math.pow(1 - q, .85) - d; }
    const f = Math.max(e, tail), t = BAYER[(j & 7) * 8 + (i & 7)], seen = k * 1.25 - .25 * (1 - Math.min(1, Math.max(0, q || 0))) > t * .98; if (!seen) continue;
    if (f > 0) { paper.rect(i * cell, j * cell, cell, cell); const s = Math.max(-1, Math.min(1, (u * lx + v * ly) * .8)); let tone = (1 - ss(0, rim * (.7 + .6 * Math.max(0, s)), e > 0 ? e : 0)) * (.5 + .75 * Math.max(0, s + .3)); if (e < 3) tone = .4 + q * .8; if (f < cell * 1.25) tone = 1; if (tone > t) ink.rect(i * cell, j * cell, cell, cell); }
    else if (e > -20 - 40 * level && tail < 0) { const s = u * lx + v * ly; if (((.34 + .5 * level) * (1 + e / (20 + 40 * level))) * Math.max(level * .75, s) > t && hash(i >> 1, j >> 1) > .35) ink.rect(i * cell, j * cell, cell, cell); }
  }
  g.fillStyle = DOT.paper; g.fill(paper); g.fillStyle = machine ? DOT.machine : DOT.person; g.fill(ink);
}
