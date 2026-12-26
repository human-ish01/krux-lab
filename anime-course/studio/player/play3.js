// Hands-on moments of Season 2: roll, closer, aim (Episode 9), feel, zoom, climb (Episode 10). Same box of 680 by 480 as play2.js.
const STEEL = [168, 178, 196], WOOD = [122, 78, 44], CHALK = [240, 240, 232];
// A steel ball made of square dots, lit from the upper left.
function ball(S, x, y, r, k = 1) { const [cx, cy] = S.P(x, y), R = r * S.u; INK = ink(...STEEL); field(cx - R, cy - R, cx + R, cy + R, (a, b) => { const p = (a - cx) / R, q = (b - cy) / R, d = Math.hypot(p, q); return d > 1 ? 0 : k * (.62 - .55 * (p + q) * .7 + .1); }); INK = ink(255, 255, 255); field(cx - R, cy - R, cx, cy, (a, b) => Math.hypot(a - cx + .36 * R, b - cy + .4 * R) < R * .2 ? 2 * k : 0); }

Object.assign(SCENES, {
  // The ball rolls down a plank. Tap on every heartbeat to leave a chalk mark. The gaps grow: 1, 3, 5, 7.
  roll: { start(s) { s.t = -1.2; s.marks = []; s.taps = 0; s.b = -1; s.end = 0; s.loop = play('s:roll', { loop: true, gain: .0001 }); }, step(s, dt) {
    const S = stage(), { P } = S, A = [64, 96], B = [628, 300], T = 4, at = f => [A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f], n = [-.34, -.94], BEAT = 1.15; if (s.live && !s.end) s.t += dt / BEAT;
    if (s.tap === undefined) s.tap = -9; if (HAND.tapped && s.live) { HAND.tapped = false; s.tap = s.t; const q = Math.round(s.t), m = s.marks[q]; if (m && !m.me && s.t - q < .42) { m.me = true; m.k = 0; s.taps++; play('s:stone', { gain: 1, speed: .8 + q * .1 }); } }
    const q = Math.floor(s.t); if (q > s.b && q >= 0 && q <= T) { s.b = q; const early = s.t - s.tap < .4; play('s:thump', { gain: 1 }); s.marks[q] = { me: early, k: 0 }; if (early) { s.taps++; play('s:stone', { gain: 1, speed: .8 + q * .1 }); } s.pulse = 1; } s.pulse = Math.max(0, (s.pulse || 0) - dt * 2.4);
    const f = clamp(s.t, 0, T) ** 2 / T ** 2; s.loop.set?.(s.t > 0 && s.t < T ? .15 + .85 * f ** .5 : .0001); if (s.t > T + .5 && !s.end) { if (s.taps >= 3 || s.age > 24) s.end = .001; else { s.t = -1; s.b = -1; s.marks = []; s.taps = 0; } }
    bar(S, ...A, ...B, 14, WOOD, 1.3); bar(S, A[0], A[1] + 9, B[0], B[1] + 9, 5, [70, 42, 26], 1.3); bar(S, 610, 306, 610, 420, 12, [70, 42, 26], 1); bar(S, 90, 116, 90, 420, 12, [70, 42, 26], 1); box(S, 0, 420, 680, 423, [80, 70, 84], .6);
    s.marks.forEach((m, i) => { if (!m) return; m.k = Math.min(1, m.k + dt * 5); const [x, y] = at(i * i / T / T), h = (m.me ? 30 : 16) * m.k; bar(S, x, y + 6, x - n[0] * h, y + 6 - n[1] * h, 5, CHALK, m.me || s.end ? 1.4 : .5); });
    const [bx, by] = at(f), [gx, gy] = P(bx + n[0] * 22, by + n[1] * 22); if (!s.end) glowDots(gx, gy, (60 + 60 * s.pulse) * S.u, .25 + .6 * s.pulse); ball(S, bx + n[0] * 22, by + n[1] * 22, 17);
    if (s.end) { s.end += dt; for (let i = 0; i < 4; i++) { const k = clamp((s.end - .5 - i * .75) / .3); if (k <= 0) continue; const a = at(i * i / 16), b = at((i + 1) ** 2 / 16), o = 52; if (s.rung === undefined || s.rung < i) { s.rung = i; play('s:note', { gain: .8, speed: [1, 1.26, 1.5, 2][i] }); } bar(S, a[0] - n[0] * o + 4, a[1] - n[1] * o, b[0] - n[0] * o - 4, b[1] - n[1] * o, 9, AMBER, 1.3 * k); put('g' + i, [1, 3, 5, 7][i], P((a[0] + b[0]) / 2 - n[0] * (o + 44), (a[1] + b[1]) / 2 - n[1] * (o + 44)), k, 40 * S.u); } }
    ask(s.live && !s.end ? s.hint : ''); return s.end > 5;
  }, end(s) { s.loop.stop(.2); wipe(); } },
  // Two marks on the plank. Push them together. The speed between them stops jumping and gets calm: 5, 4.5, 4.1, 4.01.
  closer: { start(s) { s.p = 0; s.v = 0; s.dots = []; s.t = 0; s.loop = play('s:settle', { loop: true, gain: .3 }); }, step(s, dt) {
    const S = stage(680, 500), { P } = S; if (s.live && s.p < 1) { const push = HAND.key ? HAND.moved : HAND.down || innerWidth > 700 ? Math.abs(HAND.dx || 0) : 0; s.v += (Math.min(1.4, push / innerWidth / Math.max(dt, .004)) * .34 - s.v) * Math.min(1, dt * 9); s.p = Math.min(1, s.p + s.v * dt * (1 + s.age / 14)); if (s.age > 26) s.p = Math.min(1, s.p + dt * .12); }
    const h = Math.pow(.01, s.p), v = 4 + h, lo = 4 - h, half = 232 * (1 - s.p) + 13 * s.p, cx = 340, y = 116, calm = clamp((s.p - .35) / .65);
    box(S, 30, y, 650, y + 16, WOOD, 1.3); box(S, 30, y + 16, 650, y + 22, [70, 42, 26], 1.3); const [gx, gy] = P(cx, y - 24); glowDots(gx, gy, 150 * S.u, .12 + .5 * calm); INK = ink(...PALE);
    for (const q of [-1, 1]) { bar(S, cx + q * half, y - 46, cx + q * half, y + 14, 6, CHALK, 1.4); if (!s.t) { const e = q * (8 + 5 * Math.sin(clock * 5)); bar(S, cx + q * (half + 26) + e, y - 26, cx + q * (half + 12) + e, y - 20, 4, PALE, .9 - s.p * .5); bar(S, cx + q * (half + 26) + e, y - 14, cx + q * (half + 12) + e, y - 20, 4, PALE, .9 - s.p * .5); } } ball(S, cx, y - 19, 17, 1);
    // every value it had leaves a dot; the dots walk to one height from above and from below, and never land on it
    const X = p => 60 + 560 * p, Y = u => 380 - (u - 4) * 88; if (!s.dots.length || s.p - s.dots[s.dots.length - 1][0] > .028) { s.dots.push([s.p, v, lo]); if (s.dots.length > 1) play('s:tick', { gain: .5, speed: 1 + h * .5 }); }
    for (let i = 0; i < 40; i++) box(S, 60 + i * 14.4, 379, 67 + i * 14.4, 381, GREY, .35 + .6 * calm); for (const [p, a, b] of s.dots) { const r = 4; box(S, X(p) - r, Y(a) - r, X(p) + r, Y(a) + r, PALE, 1.3); box(S, X(p) - r, Y(b) - r, X(p) + r, Y(b) + r, [120, 140, 255], 1); }
    const txt = s.t > 1.1 ? '4' : v > 4.095 ? v.toFixed(1) : v > 4.0101 ? v.toFixed(2) : '4.01', j = (1 - calm) * Math.min(1, s.v * 6) * 7; put('v', txt, P(cx + (Math.random() - .5) * j, 226 + (Math.random() - .5) * j), 1, (74 + (s.t > 1.1 ? 26 : 0)) * S.u, s.t > 1.1 ? '#ffc06a' : '');
    s.loop.set?.(.3 + .7 * s.p); if (s.p >= 1) { if (!s.t) { s.t = .001; } s.t += dt; if (s.t > 1.1 && !s.rang) { s.rang = true; play('s:note', { gain: 1, speed: .75 }); } if (s.t > 1.1) glowDots(...P(620, 380), 60 * S.u, clamp(s.t - 1.1) * .9); } ask(s.live && s.p < 1 ? s.hint : ''); return s.t > 3.4;
  }, end(s) { s.loop.stop(.8); wipe(); } },
  // Catch it. The arrow says how fast and where to, right now. Put the hands where the arrow is going, not where the ball is.
  aim: { start(s) { s.n = 0; s.t = -.6; s.h = 340; s.miss = 0; s.k = 0; }, step(s, dt) {
    const S = stage(680, 480), { P } = S, G = 392, D = 3.4, shots = [[640, 250], [30, 470], [640, 120], [30, 380]], [x0, x1] = shots[(s.n + s.miss) % 4], u = clamp(s.t / D), H = 250;
    if (s.live) { s.t += dt * (s.done ? 1 : 1); const to = HAND.key ? x1 : clamp(S.X(HAND.x), 30, 650); if (HAND.x) s.h += (to - s.h) * Math.min(1, dt * 11); } const px = x0 + (x1 - x0) * u, py = G - 130 * (1 - u) - 4 * H * u * (1 - u), w = 52 + 26 * s.miss;
    if (s.t > 0 && !s.fly) { s.fly = true; play('s:throw', { gain: .7 }); }
    if (u >= 1 && !s.res) { s.res = Math.abs(s.h - x1) < w ? 1 : -1; s.k = 0; play(s.res > 0 ? 's:catch' : 's:big', { gain: s.res > 0 ? 1 : .6 }); if (s.res > 0) s.n++; else s.miss++; }
    box(S, 0, G + 24, 680, G + 28, [110, 80, 70], .8); const g = s.res > 0 ? 1 : 0, hy = G + 4; if (g) { const [a, b] = P(s.h, hy); glowDots(a, b, 130 * S.u, .9); } const c = s.res < 0 ? RED : PALE; bar(S, s.h - w * .72, hy - 16, s.h - w * .4, hy + 10, 9, c, 1.2); bar(S, s.h - w * .4, hy + 10, s.h + w * .4, hy + 10, 9, c, 1.2); bar(S, s.h + w * .4, hy + 10, s.h + w * .72, hy - 16, 9, c, 1.2);
    for (let i = 1; i < 14; i++) { const q = u - i * .035; if (q > 0 && u < 1) box(S, x0 + (x1 - x0) * q - 2.4, G - 130 * (1 - q) - 4 * H * q * (1 - q) - 2.4, x0 + (x1 - x0) * q + 2.4, G - 130 * (1 - q) - 4 * H * q * (1 - q) + 2.4, GREY, 1 - i / 14); }
    if (u < 1 && s.t > 0) { const vx = (x1 - x0), vy = 130 - 4 * H * (1 - 2 * u), m = .17, ex = px + vx * m, ey = py + vy * m, L = Math.hypot(vx, vy) || 1, ax = vx / L, ay = vy / L; bar(S, px, py, ex, ey, 6, AMBER, 1.3); for (const q of [-1, 1]) bar(S, ex, ey, ex - ax * 20 + q * ay * 12, ey - ay * 20 - q * ax * 12, 6, AMBER, 1.3); }
    ball(S, s.res > 0 ? s.h : px, s.res > 0 ? hy - 8 : Math.min(py, G + 6), 16); for (let i = 0; i < s.goal; i++) ring(S, 340 + (i - (s.goal - 1) / 2) * 40, 24, 12, i < s.n ? 24 : 3, i < s.n ? AMBER : [90, 96, 120], 1);
    if (s.res) { s.k += dt; if (s.k > 1.1 && !(s.n >= s.goal)) { s.res = 0; s.t = -.5; s.fly = false; } } ask(!s.live ? '' : s.res < 0 ? 'Not where it is. Where it is going.' : s.n >= s.goal ? '' : s.hint); return s.n >= s.goal && s.k > 1.2;
  }, end: wipe }
});
Object.assign(AUTO2, { roll: s => { s.taps = 4; s.end = 4.2; s.marks = [0, 1, 2, 3, 4].map(() => ({ me: true, k: 1 })); }, closer: s => { s.p = 1; }, aim: s => { s.n = s.goal; s.res = 1; s.k = .9; } });

const HILL = x => 400 - 262 * Math.exp(-(((x - 420) / 170) ** 2)), LEAN = x => (HILL(x + .5) - HILL(x - .5)), ICE = [150, 178, 232], SLATE = [44, 58, 96];
// Fog made of dots, thick or thin.
function fogDots(k) { INK = ink(126, 150, 200); field(0, 0, innerWidth, innerHeight, (x, y) => k * (.16 + .34 * fbm(x / innerWidth * 3 + clock * .05, y / innerHeight * 2.4 - clock * .02))); }
Object.assign(SCENES, {
  // You see nothing. Only how the board under your foot leans. Step to the side that is higher.
  feel: { start(s) { s.n = 0; s.lean = -.42; s.k = 0; s.bad = 0; s.go = 0; s.seq = [-.42, .3, -.55, -.24, .46, .2]; }, step(s, dt) {
    const S = stage(680, 480), { P } = S; fogDots(.9); s.bad = Math.max(0, s.bad - dt * 1.8); const cx = 340, cy = 262, want = s.seq[s.n % s.seq.length]; s.lean += (want - s.lean) * Math.min(1, dt * 5);
    if (s.go > 0) s.go = Math.max(0, s.go - dt * 2.6); else if (HAND.tapped && s.live && s.n < s.goal) { const right = HAND.key ? want < 0 : S.X(HAND.x) > cx; if (right === want < 0) { s.n++; s.go = 1; play('s:step', { gain: .9 }); play('s:note', { gain: .55, speed: [1, 1.122, 1.26, 1.5, 1.68, 2][s.n - 1] || 2 }); } else { s.bad = 1; play('s:stone', { gain: 1, speed: .7 }); } } HAND.tapped = false;
    const a = s.lean + (s.bad ? .05 * Math.sin(clock * 40) * s.bad : 0), c = Math.cos(a), q = Math.sin(a), L = 175, y = cy + 26 * Math.sin(s.go * 3.14); bar(S, cx - c * L, y - q * L, cx + c * L, y + q * L, 15, s.bad ? RED : PALE, 1.3); const [gx, gy] = P(cx, y - 20); glowDots(gx, gy, 120 * S.u, .45);
    // two bare feet standing on it, seen from the side
    for (const d of [-26, 26]) { const at = (u, v) => [cx + c * (d + u) + q * v, y + q * (d + u) - c * v], f = want < 0 ? 1 : -1; poly(S, [at(-14 * f, 8), at(20 * f, 8), at(17 * f, 16), at(-2 * f, 24), at(-14 * f, 24)], [196, 128, 76], 1.4); poly(S, [at(-14 * f, 22), at(-1 * f, 22), at(0, 74), at(-14 * f, 74)], [58, 52, 54], 1.4); }
    for (let i = 0; i < s.goal; i++) box(S, 340 + (i - (s.goal - 1) / 2) * 34 - 9, 392 - i * 9, 340 + (i - (s.goal - 1) / 2) * 34 + 9, 398 - i * 9, i < s.n ? AMBER : [84, 98, 140], 1.2); ask(!s.live ? '' : s.bad > .2 ? 'That way is down.' : s.n < s.goal ? s.hint : ''); if (s.n >= s.goal) s.t = (s.t || 0) + dt; return s.t > .9;
  }, end: wipe },
  // The hill is round. Go closer and closer to one point: it gets straight, and it leans exactly like the stick.
  zoom: { start(s) { s.z = 0; s.t = 0; s.loop = play('s:settle', { loop: true, gain: .0001 }); }, step(s, dt) {
    const S = stage(680, 460), { P } = S, x0 = 300, y0 = HILL(x0), m = LEAN(x0), press = s.live && (HAND.down || HAND.key && HAND.moved > 0); if (s.z < 1) s.z = clamp(s.z + dt * (press ? .24 * (1 + s.age / 16) : s.age > 20 ? .1 : -.05 * (s.z > 0))); s.loop.set?.(press ? .8 : .1);
    const Z = Math.pow(40, smooth(s.z)), CX = 340 - (340 - x0) * (1 - s.z), CY = y0 + (230 - y0) * s.z, W = 700; let last = null; const wid = 6 + 5 * s.z;
    for (let i = 0; i <= 60; i++) { const X = -W + i * W / 30, wx = x0 + X / Z, y = CY + (HILL(wx) - y0) * Z; if (last && Math.min(y, last[1]) < 900 && Math.max(y, last[1]) > -440) bar(S, last[0], last[1], CX + X, y, wid, ICE, 1.2); last = [CX + X, y]; }
    const R = 150 + 60 * s.z, n = Math.hypot(1, m), ax = 1 / n, ay = m / n, up = 7 * (1 - s.z); bar(S, CX - ax * R + ay * up, CY - ay * R - ax * up, CX + ax * R + ay * up, CY + ay * R - ax * up, 6, AMBER, 1.3); const [gx, gy] = P(CX, CY); glowDots(gx, gy, (46 + 60 * s.z) * S.u, .6 + .2 * Math.sin(clock * 4)); if (s.z < 1) ring(S, CX, CY, 22 + 3 * Math.sin(clock * 5), 2.4, PALE, .9);
    if (s.z >= 1) { if (!s.t) play('s:note', { gain: 1, speed: .75 }); s.t += dt; } ask(s.live && s.z < 1 ? s.hint : ''); return s.t > 1.8;
  }, end(s) { s.loop.stop(.6); wipe(); } },
  // Climb what you can't see. Each step leaves its small leaning board. Where the board lies flat, you are at the top, and the fog lifts.
  climb: { start(s) { s.x = 70; s.b = []; s.w = 0; s.t = 0; s.flat = 0; s.v = 0; }, step(s, dt) {
    const S = stage(680, 480), { P } = S; let mv = 0; if (s.live && !s.t) { const hx = S.X(HAND.x); if (HAND.key) mv = HAND.moved > 0 ? 1 : 0; else if (HAND.down) mv = clamp((hx - s.x) / 60, -1, 1); if (s.age > 24) mv = clamp((420 - s.x) / 60, -1, 1); } s.v += (mv * 105 - s.v) * Math.min(1, dt * 6); s.x = clamp(s.x + s.v * dt, 40, 640); const y = HILL(s.x), m = LEAN(s.x);
    const cell = Math.round(s.x / 22); if (!s.b.includes(cell)) { s.b.push(cell); play('s:step', { gain: .7, speed: rand(.9, 1.1) }); play('s:tick', { gain: .5, speed: 1 + (400 - y) / 260 }); }
    if (Math.abs(m) < .09 && Math.abs(s.v) < 60 && !s.t) { s.flat += dt; if (s.flat > .7) { s.t = .001; play('s:note', { gain: 1, speed: 1 }); } } else if (!s.t) s.flat = 0; if (s.t) s.t += dt; const clear = clamp((s.t - .3) / 1.6);
    if (clear > 0) { INK = ink(...SLATE); const by = innerHeight; for (let i = -70; i < 138; i++) { const [a, b] = P(i * 10, HILL(i * 10 + 5)), [c] = P(i * 10 + 10.5, 0); field(a, b, c, by, () => clear * .9); } INK = ink(255, 255, 255); for (let i = 0; i < 70; i++) { const a = NT[i] * innerWidth, b = NT[i + 90] * innerHeight * .5; field(a, b, a + pc, b + pc, () => clear * 2 * (.6 + .4 * Math.sin(clock * 3 + i))); } } fogDots(.95 * (1 - clear));
    for (const c of s.b) { const x = c * 22, k = LEAN(x), n = Math.hypot(1, k), Y = HILL(x); bar(S, x - 9 / n, Y - 9 * k / n, x + 9 / n, Y + 9 * k / n, 4.5, k < -.05 ? PALE : k > .05 ? [120, 140, 255] : AMBER, .9); }
    const n = Math.hypot(1, m), R = 46; bar(S, s.x - R / n, y - R * m / n, s.x + R / n, y + R * m / n, 7, Math.abs(m) < .09 ? AMBER : m < 0 ? PALE : [120, 140, 255], 1.4); const [gx, gy] = P(s.x, y - 14); glowDots(gx, gy, (60 + 60 * clear) * S.u, .7); bar(S, s.x, y - 6, s.x, y - 34, 9, [214, 196, 170], 1.4); ring(S, s.x, y - 43, 5, 10, [40, 30, 34], 1.4); bar(S, s.x - 5, y - 32, s.x + 6, y - 32, 6, [196, 40, 44], 1.4);
    ask(!s.live || s.t ? '' : m > .12 ? 'Now it goes down. You passed it.' : s.hint); return s.t > 4;
  }, end: wipe }
});
Object.assign(AUTO2, { feel: s => { s.n = s.goal; s.t = .5; }, zoom: s => { s.z = 1; }, climb: s => { s.x = 420; s.b = [...Array(17)].map((_, i) => i + 3); s.t = .001; } });

const TIN = [150, 164, 190], RIDGE = [96, 110, 140];
// One sheet of tin, with its ridges.
function sheet(S, x, y, w, h, col, k = 1) { box(S, x + 1.5, y + 1.5, x + w - 1.5, y + h - 1.5, col, k); if (w > 14) for (let i = 1; i < 5; i++) box(S, x + w * i / 5 - 1, y + 3, x + w * i / 5 + 1, y + h - 3, [8, 10, 22], .55 * k); }
Object.assign(SCENES, {
  // A roof of three by three sheets, one step wider each way. Every tap nails one sheet: three on this side, three on that side, and one in the corner.
  grow: { start(s) { s.n = 0; s.k = []; s.t = 0; s.slots = [[3, 2], [3, 1], [3, 0], [0, -1], [1, -1], [2, -1], [3, -1]]; }, step(s, dt) {
    const S = stage(520, 480), { P } = S, C = 80, ox = 92, oy = 156, at = ([a, b]) => [ox + a * C, oy + b * C]; if (HAND.tapped && s.live && s.n < 7) { s.k[s.n] = 0; s.n++; play('s:hammer', { gain: 1, speed: .9 + s.n * .04 }); play('s:note', { gain: .5, speed: [1, 1, 1, 1.26, 1.26, 1.26, 2][s.n - 1] }); } HAND.tapped = false; if (s.age > 22 && s.n < 7 && Math.random() < dt * 2) { s.k[s.n] = 0; s.n++; }
    for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) sheet(S, ...at([a, b]), C, C, RIDGE, 1);
    s.slots.forEach((q, i) => { const [x, y] = at(q), next = i === s.n; if (i < s.n) { s.k[i] = Math.min(1, s.k[i] + dt * 7); const z = 1 + .35 * (1 - s.k[i]), c = C * z; sheet(S, x + (C - c) / 2, y + (C - c) / 2, c, c, i === 6 ? AMBER : PALE, 1.3); } else { const k = next ? .7 + .5 * Math.sin(clock * 6) : .28; for (const [a, b, c, d] of [[0, 0, C, 0], [0, C, C, C], [0, 0, 0, C], [C, 0, C, C]]) bar(S, x + a + (a ? -3 : 3) * (b === d ? 0 : 1), y + b + (b ? -3 : 3) * (a === c ? 0 : 1), x + c + (c ? -3 : 3) * (b === d ? 0 : 1), y + d + (d ? -3 : 3) * (a === c ? 0 : 1), 2.4, next ? AMBER : GREY, k); } });
    if (s.n >= 7) { s.t += dt; const g = i => clamp((s.t - .5 - i * .6) / .3); put('a', '3', P(ox + 4.55 * C, oy + 1.5 * C), g(0), 50 * S.u); put('b', '3', P(ox + 1.5 * C, oy - 1.42 * C), g(1), 50 * S.u); put('c', '1', P(ox + 4.55 * C, oy - .5 * C), g(2), 50 * S.u, '#ffc06a'); for (let i = 0; i < 3; i++) if (g(i) > 0 && !(s.rung > i)) { s.rung = i + 1; play('s:note', { gain: .8, speed: [1, 1.26, 1.5][i] }); } }
    ask(s.live && s.n < 7 ? s.hint : ''); return s.t > 3.4;
  }, end: wipe },
  // Hold, and the new part gets thinner and thinner. The bar below is always the whole of what was added: two sides and a corner. The corner's share goes to nothing.
  thin: { start(s) { s.z = 0; s.t = 0; s.loop = play('s:settle', { loop: true, gain: .0001 }); }, step(s, dt) {
    const S = stage(590, 500), { P } = S, press = s.live && (HAND.down || HAND.key && HAND.moved > 0); if (s.z < 1) s.z = clamp(s.z + dt * (press ? .2 * (1 + s.age / 18) : s.age > 22 ? .1 : 0)); s.loop.set?.(press ? .8 : .12);
    const h = Math.pow(10, -2 * s.z), A = 200, w = Math.max(3, h * A / 3), x = 170, y = 96, amb = Math.min(1, h * 1.2 + .12); sheet(S, x, y, A, A, RIDGE, 1); box(S, x + A + 1, y, x + A + w, y + A, PALE, 1.4); box(S, x, y - w, x + A, y - 1, PALE, 1.4); box(S, x + A + 1, y - w, x + A + w, y - 1, AMBER, 1.5); const [gx, gy] = P(x + A + w / 2, y - w / 2); glowDots(gx, gy, (18 + 60 * h) * S.u, amb);
    const W = 520, X = 35, Y = 372, sh = h / (6 + h), a = W * (1 - sh) / 2; box(S, X, Y, X + a - 2, Y + 34, PALE, 1.4); box(S, X + a + 2, Y, X + 2 * a - 2, Y + 34, PALE, 1.4); if (sh > .0022) { box(S, X + 2 * a + 2, Y, X + W, Y + 34, AMBER, 1.5); const [q, r] = P(X + 2 * a + W * sh / 2, Y + 17); glowDots(q, r, 46 * S.u, .3 + sh * 4); } else if (!s.gone) { s.gone = true; play('s:tick', { gain: 1, speed: .7 }); }
    const f = v => v >= .1 ? v.toFixed(1) : v >= .01 ? v.toFixed(2) : v >= .001 ? v.toFixed(3) : v.toFixed(4); put('l', f(3 * h), P(X + a / 2, Y - 28), 1, 36 * S.u); put('r', f(3 * h), P(X + a * 1.5, Y - 28), 1, 36 * S.u); put('q', f(h * h), P(Math.min(X + W - 20, X + 2 * a + Math.max(20, W * sh / 2)), Y + 64), Math.max(.25, 1 - s.t), 32 * S.u, '#ffc06a');
    if (s.z >= 1) { if (!s.t) play('s:note', { gain: 1, speed: .75 }); s.t += dt; } ask(s.live && s.z < 1 ? s.hint : ''); return s.t > 2.6;
  }, end(s) { s.loop.stop(.6); wipe(); } },
  // The roof is falling. Every tap is a pair of hands. Tap fast until it stands.
  lift: { start(s) { s.y = .3; s.f = 0; s.hit = Array(9).fill(0); s.t = 0; s.i = 0; s.loop = play('s:strain', { loop: true, gain: .5 }); }, step(s, dt) {
    const S = stage(680, 460); if (HAND.tapped && s.live && !s.t) { s.f += .115; s.hit[s.i = (s.i + 4) % 9] = 1; play('s:step', { gain: .8, speed: .7 + .6 * s.y }); } HAND.tapped = false; const got = Math.min(1, s.f * dt * 9); s.f -= got; if (!s.t) s.y = clamp(s.y + got - dt * (.16 + .1 * s.y) + (s.age > 20 ? dt * .4 : 0), .06, 1); s.loop.set?.(.4 + .6 * s.y);
    if (s.y >= 1 && !s.t) { s.t = .001; play('s:big', { gain: .8 }); play('s:note', { gain: 1, speed: 1 }); } if (s.t) s.t += dt; s.hit = s.hit.map(v => Math.max(0, v - dt * 3.5));
    const sway = s.t ? 0 : .018 * Math.sin(clock * 17) * (1 - s.y), a = -.30 * (1 - s.y) + sway, X = q => 340 + q * Math.cos(a), Y = q => 176 + 92 * (1 - s.y) + q * Math.sin(a), warm = s.t ? clamp(s.t * 1.5) : .25 * s.y; const [gx, gy] = S.P(340, 250); glowDots(gx, gy, 330 * S.u, .7 * warm);
    INK = ink(120, 150, 215); for (let i = 0; i < 120; i++) { const u = NT[i] * 680, sp = .9 + NT[i + 200] * .5, v = (NT[i + 400] + clock * sp) % 1 * 480; if (v > Y(u - 340) && Math.abs(u - 340) < 268) continue; const [p, q] = S.P(u, v); field(p, q, p + pc, q + 16 * S.u, () => .7); }
    for (let i = 0; i < 9; i++) { const q = -232 + i * 58, x = X(q), top = Y(q), g = 400, tall = i % 4 === 2 ? 30 : i % 3 ? 0 : 14, head = Math.max(top + 34, g - 118 - tall), col = s.hit[i] > 0 || s.t ? PALE : [120, 128, 158]; bar(S, x, g, x, head + 14, 15, i === 4 ? [214, 196, 170] : [84, 82, 104], 1.2); ring(S, x, head, 5, 11, col, 1.3); bar(S, x - 7, head + 20, x - 15, top + 6, 5, col, 1.2); bar(S, x + 7, head + 20, x + 15, top + 6, 5, col, 1.2); if (i === 4) bar(S, x - 7, head + 14, x + 7, head + 14, 7, [196, 40, 44], 1.4); }
    bar(S, X(-268), Y(-268), X(268), Y(268), 13, TIN, 1.4); bar(S, X(-268), Y(-268) + 9, X(268), Y(268) + 9, 4, RIDGE, 1.2); box(S, 0, 402, 680, 405, [80, 90, 130], .7); ask(s.live && !s.t ? s.hint : ''); return s.t > 2.2;
  }, end(s) { s.loop.stop(.3); wipe(); } }
});
Object.assign(AUTO2, { grow: s => { s.n = 7; s.k = Array(7).fill(1); s.t = 2.4; }, thin: s => { s.z = 1; }, lift: s => { s.y = 1; } });
