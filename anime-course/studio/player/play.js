// The hands-on moments: rub, pieces, breathe, feed, chain, snuff, marks, match, stones, bundle, plate. Drawn with the same square dots as the speech bubbles, on a layer that sticks to the painting.
// A beat {play: name, goal, hint, ...} waits until the viewer has done it. Nobody gets stuck: it slowly gets easier.
const pv = $('p'), pg = pv.getContext('2d'), hintEl = $('hint'), numEl = $('num'), nodesEl = $('nodes');
const HAND = { x: 0, down: false, moved: 0, tapped: false, idle: 0 }, PL = { on: null, alpha: 0, open: false, heat: 4 };
let pim, pix, PW, PHH, pc = 2, INK = 0;
const ink = (r, g, b) => (255 << 24 | b << 16 | g << 8 | r) >>> 0, mixInk = (a, b, k) => ink(...[0, 1, 2].map(i => a[i] + (b[i] - a[i]) * k | 0));
const NT = Float32Array.from({ length: 4096 }, () => Math.random());
function noise(x, y) { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); const a = NT[(i + j * 57) & 4095], b = NT[(i + 1 + j * 57) & 4095], c = NT[(i + j * 57 + 57) & 4095], d = NT[(i + j * 57 + 58) & 4095]; return a + (b - a) * f + (c - a) * g + (a - b - c + d) * f * g; }
const fbm = (x, y) => .6 * noise(x, y) + .4 * noise(x * 2.3 + 9, y * 2.3 + 4), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
function field(x0, y0, x1, y1, f) {
  const a = Math.max(0, x0 / pc | 0), b = Math.min(PW - 1, x1 / pc | 0), c = Math.max(0, y0 / pc | 0), d = Math.min(PHH - 1, y1 / pc | 0);
  for (let j = c; j <= d; j++) for (let i = a; i <= b; i++) { const v = f((i + .5) * pc, (j + .5) * pc); if (v > BAYER[(j & 7) * 8 + (i & 7)]) pix[j * PW + i] = INK; }
}
// Picture pixels to screen pixels, and how big one picture pixel is.
function spot(x, y) { const V = shot?.view || { cx: .5, cy: .5, hx: .5, hy: .5 }, w = innerWidth, ch = parseFloat(cv.style.height), top = (innerHeight - ch) / 2; return [((x / 1024 - V.cx) / (2 * V.hx) + .5) * w, ((y / 576 - V.cy) / (2 * V.hy) + .5) * ch + top, w / (1024 * 2 * V.hx)]; }

const AMBER = [255, 150, 40], PALE = [255, 236, 190], BLUE = [58, 70, 214], GREY = [186, 192, 206];
function glowDots(x, y, r, k) { INK = ink(...AMBER); field(x - r, y - r, x + r, y + r, (a, b) => k * (1 - Math.hypot(a - x, (b - y) * 1.5) / r) ** 1.6 || 0); }
function smokeDots(x, y, u, k, t) { INK = ink(...GREY); const hh = 430 * u; field(x - 130 * u, y - hh, x + 130 * u, y, (a, b) => { const up = (y - b) / u, wd = 7 + .2 * up, c = x + u * (10 * Math.sin(up * .018 - t * 1.4) + 26 * (fbm(up * .012 - t * .5, 3) - .5) * up / 90); return k * .85 * (1 - Math.abs(a - c) / u / wd) * (.35 + fbm(a / u * .04, up * .02 + 40 - t * .9)) * clamp(1 - up / 430) || 0; }); }
function flameDots(x, y, w, h, t) {
  const deep = ink(232, 84, 20), mid = ink(255, 160, 38), hot = ink(255, 240, 186);
  field(x - w * 1.3, y - h * 1.35, x + w * 1.3, y + h * .06, (a, b) => {
    const v = (y - b) / h, u = (a - x) / w + .22 * v * Math.sin(t * 3.1 + v * 4), n = fbm(a / w * 2.1 + 7, b / h * 1.7 + t * 2.3), f = 1.02 - v - Math.abs(u) * (.75 + v * .9) + (n - .5) * (.35 + v * 1.15);
    INK = f > .72 ? hot : f > .38 ? mid : deep; return f > .1 ? 2 : f * 8; });
}
const SCENES = {
  // Rub a stick on wood: it warms while you move and cools when you stop.
  rub: { start(s) { s.heat = s.from ?? PL.heat; s.loop = play('s:rub', { loop: true, gain: .0001 }); s.speed = 0; }, step(s, dt) {
    const v = HAND.moved / innerWidth / Math.max(dt, .004); s.speed += (v - s.speed) * Math.min(1, dt * 9); const [x, y, u] = spot(510, 524);
    if (s.live) s.heat = clamp(s.heat + dt * (Math.min(s.speed, 3.2) * s.goal * .13 * (1 + s.age / 14) - .18 * (s.heat - 4)), 4, s.goal + 2); else s.heat += (4 - s.heat) * dt * .05;
    X.hand += (clamp((HAND.x / innerWidth - .5) * 3.4, -1, 1) - X.hand) * Math.min(1, dt * 16); s.loop.set?.(clamp(s.speed * .5) * .9);
    const k = clamp((s.heat - 4) / s.goal); glowDots(x, y, (40 + 95 * k) * u, .55 * k + .5 * k * k + .03 * Math.sin(clock * 9) * k); X.brightT = .86 + .2 * k; X.fast = 4;
    // the wood grain runs round the stick as it spins
    INK = ink(60, 36, 24); s.spin = (s.spin || 0) + X.hand * dt * 0 + (HAND.dx || 0) / innerWidth * 60; for (let q = 0; q < 3; q++) { const p = ((s.spin + q / 3) % 1 + 1) % 1, gx = 502 + 16 * (.5 - .5 * Math.cos(p * Math.PI)); for (const [a, b] of [[108, 166], [372, 512]]) { const [X0, Y0] = spot(gx, a), [, Y1] = spot(gx, b); field(X0, Y0, X0 + pc * .6, Y1, () => .55); } }
    label(s.heat, spot(655, 455)); PL.heat = s.heat; return s.heat >= s.goal;
  }, end(s) { s.loop.stop(.2); } },
  // The same warmth from inside: every dot is one tiny piece.
  pieces: { start(s) { s.n = []; const tall = innerHeight > innerWidth; s.c = tall ? 9 : 17; s.r = tall ? 15 : 9; for (let j = 0; j < s.r; j++) for (let i = 0; i < s.c; i++) s.n.push({ i, j, e: .1 + .05 * Math.random(), a: Math.random() * 9, b: Math.random() * 9, up: 0 }); s.loop = play('s:rub', { loop: true, gain: .0001 }); s.speed = 0; }, step(s, dt) {
    const w = innerWidth, h = innerHeight, gx = Math.min(w / (s.c + 1), h / (s.r + 1.4)), ox = w / 2 - (s.c - 1) / 2 * gx, oy = h / 2 - (s.r - 1) / 2 * gx, v = HAND.moved / w / Math.max(dt, .004), at = (i, j) => s.n[j * s.c + i]; s.speed += (v - s.speed) * Math.min(1, dt * 9); s.loop.set?.(clamp(s.speed * .4) * .5);
    pix.fill(ink(4, 6, 16)); let sum = 0;
    for (const n of s.n) { let m = 0, c = 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (n.i + a >= 0 && n.i + a < s.c && n.j + b >= 0 && n.j + b < s.r) { m += at(n.i + a, n.j + b).e; c++; } n.next = n.e + (m / c - n.e) * Math.min(.24, dt * 5);
      const X0 = ox + n.i * gx, Y0 = oy + n.j * gx; if (s.live && s.goal) n.next += dt * Math.min(s.speed, 3.2) * (1 + s.age / 14) * (.62 * Math.exp(-(((X0 - HAND.x) / (gx * 2.4)) ** 2 + ((Y0 - HAND.y) / (gx * 2.4)) ** 2)) + .05); n.next -= dt * .10 * Math.max(0, n.e - .1); }
    for (const n of s.n) { n.e = clamp(n.next, .06, 1.15); sum += n.e; const e = n.e, A = gx * (.035 + .4 * e * e), f = 7 + 24 * e; n.a += dt * f * (.8 + .3 * Math.sin(n.b)); n.b += dt * f * .83; n.up += s.done ? dt * (40 + 260 * e) * (.5 + NT[n.i * 9 + n.j]) : 0;
      const x = ox + n.i * gx + A * Math.sin(n.a), y = oy + n.j * gx + A * Math.cos(n.b) - n.up, R = gx * .27; INK = e < .45 ? mixInk(BLUE, AMBER, clamp((e - .12) / .33)) : mixInk(AMBER, PALE, clamp((e - .45) / .5));
      field(x - R, y - R, x + R, y + R, (a, b) => { const p = (a - x) / R, q = (b - y) / R, d = 1 - Math.hypot(p, q); return d <= 0 ? 0 : d < .22 ? 1.1 : .42 + .5 * d + .45 * (-p - q) * .6; }); }
    const avg = sum / s.n.length; s.heat = s.goal ? 18 + clamp((avg - .12) / .53) * 382 : 4 + 56 * clamp(avg * 2.2); label(s.heat, [w / 2, h - (w > h ? Math.max(76, h * .13) : Math.max(118, h * .17))]); PL.heat = s.heat; if (s.goal && avg > .66) { s.done = true; return true; }
  }, end(s) { s.loop.stop(.3); } },
  // Rubbed long enough: the wood smokes.
  smoke: { start(s) { s.k = 0; }, step(s, dt) { s.k = Math.min(1, s.k + dt * .8); const [x, y, u] = spot(510, 524); glowDots(x, y, 90 * u, .8 + .1 * Math.sin(clock * 7)); smokeDots(x, y - 4 * u, u, s.k * .9, clock); numEl.style.opacity = 0; }, end() {} },
  // One small ember: it wants a little air, not a storm.
  breathe: { start(s) { s.e = .3; s.b = 0; s.loop = play('s:breath', { loop: true, gain: .0001 }); }, step(s, dt) {
    const [x, y, u] = spot(513, 553), [mx, my] = spot(515, 432), t = clock; s.b = clamp(s.b + (HAND.down && s.live ? dt * .5 : -dt * 1.7)); s.loop.set?.(s.b * 1.1);
    const good = s.b > .16 && s.b < .74, hard = s.b >= .74; if (s.live) s.e = clamp(s.e + dt * (good ? .17 * (1 + s.age / 20) : hard ? -.5 : -.03), .12, 1);
    s.say = hard ? 'Too hard. Let go.' : good ? 'Yes. Like that.' : s.hint; hintEl.textContent = s.live ? s.say : '';
    INK = hard ? ink(255, 255, 255) : ink(170, 190, 226); if (s.b > .02) field(Math.min(mx, x) - 60 * u, my, Math.max(mx, x) + 60 * u, y, (a, b) => { const q = (b - my) / (y - my), c = mx + (x - mx) * q; return s.b * .7 * (1 - Math.abs(a - c) / u / (5 + (14 + 34 * s.b) * q)) * (noise(a * .09, b * .05 - t * (6 + 14 * s.b)) > .5 ? 1 : .25) || 0; });
    const pulse = s.e * (.88 + .12 * Math.sin(t * 5) + (good ? .25 : 0)); glowDots(x, y, (26 + 150 * pulse) * u, .35 + .6 * pulse); INK = ink(255, 226, 150); const R = (3 + 8 * s.e) * u; field(x - R, y - R, x + R, y + R, (a, b) => 1.5 - Math.hypot(a - x, b - y) / R * 1.5);
    if (hard) { INK = ink(255, 190, 80); for (let i = 0; i < 16; i++) { const p = (t * 1.4 + NT[i]) % 1, a = (NT[i + 40] - .5) * 2.6; field(x + Math.sin(a) * p * 190 * u, y - Math.cos(a) * p * 150 * u, x + Math.sin(a) * p * 190 * u + pc, y - Math.cos(a) * p * 150 * u + pc, () => 1.2 - p); } }
    if (s.e < .5) smokeDots(x, y - 6 * u, u, .34 - s.e * .5, t); X.brightT = .62 + .5 * s.e; X.fast = 5; return s.e >= 1;
  }, end(s) { s.loop.stop(.2); } },
  // Give it grass, one handful at a time. Too much at once and it can't breathe.
  feed: { start(s) { s.f = .16; s.g = []; s.last = -9; s.smother = 0; s.loop = play('s:fire', { loop: true, gain: .0001 }); }, step(s, dt) {
    const [x, y, u] = spot(513, 556), t = clock; if (HAND.tapped && s.live) { HAND.tapped = false; const now = performance.now() / 1000; if (now - s.last < .5 && s.age < 14) { s.smother = 1; s.f = Math.max(.1, s.f - .06); } s.last = now; s.g.push({ t: 0, x: (Math.random() - .5) * 70, r: Math.random() * 9 }); play('s:grass', { gain: .8 }); }
    for (const g of s.g) { const was = g.t; g.t += dt / .55; if (was < 1 && g.t >= 1 && !s.smother) s.grow = (s.grow || 0) + .19; } s.g = s.g.filter(g => g.t < 1.6); s.smother = Math.max(0, s.smother - dt / 1.5); const add = Math.min(s.grow || 0, dt * .3); s.grow = (s.grow || 0) - add; s.f = clamp(s.f + add - (s.live && s.age < 25 ? dt * .012 : 0), .1, 1); s.loop.set?.(.25 + s.f * .9);
    hintEl.textContent = !s.live ? '' : s.smother ? 'Slowly. Let it catch first.' : s.hint; if (s.smother) smokeDots(x, y - 10 * u, u, s.smother * .9, t);
    glowDots(x, y, (150 + 420 * s.f) * u, .45 + .3 * s.f); flameDots(x, y + 4 * u, (26 + 95 * s.f) * u, (46 + 330 * s.f) * u, t);
    INK = ink(222, 176, 92); for (const g of s.g) if (g.t < 1) for (let i = 0; i < 9; i++) { const a = NT[(g.r * 90 | 0) + i] * 3.1, cx = x + (g.x * (1 - g.t) + (i - 4) * 5) * u, cy = y - (190 * (1 - g.t * g.t) + 8) * u; for (let q = -9; q < 9; q += 1.4) { const X0 = cx + Math.cos(a) * q * u * 1.6, Y0 = cy + Math.sin(a) * q * u * 1.6; field(X0, Y0, X0 + pc * .9, Y0 + pc * .9, () => 1.1); } }
    X.brightT = .95 + .55 * s.f; X.fast = 6; return s.f >= .99;
  }, end(s) { s.loop.stop(1.2); } },
  // Where did it come from? Tap back, one step at a time. The dots always run the other way, towards the fire.
  chain: { start(s) { if (!nodesEl.children.length) PACK.episode.chain.forEach((n, i) => { const b = document.createElement('button'); b.className = 'node'; b.innerHTML = `<span style="background-image:url(${PACK.pictures[n.picture]});background-size:${n.zoom * 100}% auto;background-position:${n.at[0]}% ${n.at[1]}%"></span><em>?</em><b>${n.name}</b>`; b.onclick = () => { if (PL.on?.live && i === PL.known) { PL.known++; play('s:note', { gain: .5, speed: 1 + .12 * (PACK.episode.chain.length - PL.known) }); setTimeout(paint, 0); PL.on.hit = true; } }; nodesEl.append(b); });
    const paint = this.paint = () => [...nodesEl.children].forEach((b, i) => { b.classList.toggle('on', i < PL.known); b.classList.toggle('next', i === PL.known && !!PL.on?.live && !!PL.on.goal); b.disabled = !(i === PL.known && PL.on?.live && PL.on.goal); b.setAttribute('aria-label', i < PL.known ? PACK.episode.chain[i].name : 'Where did it come from?'); }); PL.known = s.goal === 2 ? 1 : Math.max(PL.known || 1, 1); nodesEl.hidden = false; requestAnimationFrame(() => { paint(); nodesEl.style.opacity = 1; const n = nodesEl.children[PL.known]; if (n && !n.disabled && HAND.key) n.focus(); }); }, step(s, dt) {
    const r = [...nodesEl.children].slice(0, PL.known).map(b => { const q = b.firstChild.getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2, q.width / 2]; }), flow = s.flow ? 1 : .5; s.run = (s.run || 0) + dt * flow;
    for (let i = 0; i + 1 < r.length; i++) { const [x1, y1, R1] = r[i], [x0, y0, R0] = r[i + 1], n = s.flow ? 46 : 20; for (let q = 0; q < n; q++) { const p = (s.run * (.55 + .25 * NT[q + i * 50]) + NT[q * 3 + i * 7]) % 1, a = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0), d = R0 * .9 + p * (L - (R0 + R1) * .9), k = Math.sin(p * Math.PI), off = (NT[q * 5 + i] - .5) * R0 * (.7 + .5 * k), X0 = x0 + Math.cos(a) * d - Math.sin(a) * off, Y0 = y0 + Math.sin(a) * d + Math.cos(a) * off; INK = q % 3 ? ink(...AMBER) : ink(...PALE); field(X0, Y0, X0 + pc, Y0 + pc, () => 1.1); } glowDots(x1, y1, R1 * 1.5, .5); }
    return s.hit && PL.known >= s.goal;
  }, end() { this.paint?.(); }  },
  // Hide: smother your own fire. Hold it down and it dies; let go and it fights back a little.
  snuff: { start(s) { s.f = .34; s.loop = play('s:fire', { loop: true, gain: .5 }); }, step(s, dt) {
    const [x, y, u] = spot(512, 556), on = HAND.down && s.live; s.f = clamp(s.f + dt * (s.live ? on ? -.085 * (1 + s.age / 14) : s.f > .04 ? .035 : 0 : -.5), 0, .4); s.loop.set?.(s.f * 1.6);
    if (s.f > .01) { glowDots(x, y, (60 + 420 * s.f) * u, .2 + 1.2 * s.f); flameDots(x, y + 3 * u, (12 + 95 * s.f) * u, (12 + 330 * s.f) * u, clock); } if (on || s.f < .06) smokeDots(x, y - 6 * u, u, clamp(.75 - s.f), clock);
    hintEl.textContent = s.live ? s.hint : ''; X.brightT = .3 + 2 * s.f; X.fast = 5; return s.f <= .012;
  }, end(s) { s.loop.stop(.1); } },
  // One mark for each cup. Nothing is counted yet, only matched.
  marks: { start(s) { s.n = s.done || 0; s.p = Array(s.goal).fill(0).map((_, i) => i < s.n ? 1 : 0); }, step(s, dt) {
    if (HAND.tapped && s.live) { HAND.tapped = false; if (s.n < s.goal && (!s.n || s.p[s.n - 1] > .6)) { s.n++; play('s:scratch', { gain: 1, speed: rand(.9, 1.12) }); } }
    for (let i = 0; i < s.n; i++) s.p[i] = Math.min(1, (s.p[i] || 0) + dt * 5); const [x0, y0] = s.at || [70, 210], gap = s.gap || 46;
    for (let i = 0; i < s.goal; i++) { scratchDots(x0 + i * gap, y0, 92, i, s.p[i], PALE); if (s.cups && i >= (s.done || 0)) cupDots(x0 + i * gap, y0 + 190, 1, i < s.n ? .3 : 1, i === s.n); } return s.n >= s.goal && s.p[s.goal - 1] >= 1;
  }, end() {} },
  // His marks above, hers below. Join them one to one, and see what is left.
  match: { start(s) { s.n = 0; s.p = Array(s.pairs).fill(0); s.left = 0; }, step(s, dt) {
    if (HAND.tapped && s.live) { HAND.tapped = false; if (s.n < s.pairs) { s.n++; play('s:stone', { gain: .8, speed: 1 + s.n * .035 }); } }
    const [x0, y0] = s.at, gap = s.gap, low = s.low, t = clamp(s.age / 1.6); for (let i = 0; i < s.mine; i++) scratchDots(x0 + i * gap, y0, 74, i, clamp(t * s.mine - i), i === s.mine - 1 && s.n >= s.pairs ? AMBER : PALE);
    for (let i = 0; i < s.pairs; i++) { scratchDots(x0 + i * gap, low, 46, i + 20, 1, [250, 252, 255]); if (i < s.n) { s.p[i] = Math.min(1, s.p[i] + dt * 6); const [X, Y] = spot(x0 + i * gap, y0 + 46), [, Y1] = spot(0, low - 32); INK = ink(...AMBER); field(X - pc, Y, X + pc, Y + (Y1 - Y) * s.p[i], (a, b) => ((b / pc / 3 | 0) & 1) ? 1.1 : 0); } }
    if (s.n >= s.pairs) { s.left += dt; const [X, Y, u] = spot(x0 + (s.mine - 1) * gap, y0); glowDots(X, Y, 90 * u, .5 + .15 * Math.sin(clock * 5)); } return s.left > .5;
  }, end() {} },
  // One stone for each person. One comes home, one stone goes back in the bag.
  stones: { start(s) { s.g = Array(s.count).fill(0); s.n = 0; }, step(s, dt) {
    if (HAND.tapped && s.live) { HAND.tapped = false; if (s.n < s.count - 1) { s.g[s.n] = .001; s.n++; play('s:stone', { gain: .9, speed: rand(.92, 1.1) }); } }
    const [x0, y0] = s.at, gap = s.gap; for (let i = 0; i < s.count; i++) { if (s.g[i]) s.g[i] = Math.min(1, s.g[i] + dt * 2.6); const g = s.g[i], last = i === s.count - 1 && s.n >= s.count - 1; if (g < 1) stoneDots(x0 + i * gap, y0 - 150 * g * g, 15, i, 1 - g, last); if (g && s.heads?.[i]) { const [X, Y, u] = spot(...s.heads[i]); glowDots(X, Y, 34 * u, .9 - .45 * g); } }
    if (s.n >= s.count - 1) { s.end_ = (s.end_ || 0) + dt; const [X, Y, u] = spot(x0 + (s.count - 1) * gap, y0); glowDots(X, Y, 90 * u, .45 + .15 * Math.sin(clock * 4)); return s.end_ > .8; }
  }, end() {} },
  // Ten small ones make one big one. Touch the small ones; every ten roll together.
  bundle: { start(s) { s.t = 0; s.big = 0; s.on = 0; s.g = Array.from({ length: s.count }, (_, i) => { const a = i * 2.4, r = 30 * Math.sqrt(i + .5); return { x: 512 + r * Math.cos(a) * 1.75, y: 285 + r * Math.sin(a), k: 0, i }; }); }, step(s, dt) {
    pix.fill(ink(4, 6, 16)); const u = Math.min(innerWidth / 1024, innerHeight / 576), ox = innerWidth / 2 - 512 * u, oy = innerHeight / 2 - 288 * u, tall = innerHeight > innerWidth * 1.2, W = tall ? Math.min(innerWidth / 640, innerHeight / 900) : u, P = (x, y) => tall ? [innerWidth / 2 + (x - 512) * W * .95, innerHeight / 2 + (y - 288) * W * 1.25] : [ox + x * u, oy + y * u];
    const most = s.count - s.count % 10; if (s.live && s.on < most && (HAND.tapped || HAND.down || HAND.moved)) { let best = null, bd = (tall ? 90 : 70) * W; if (HAND.key) bd = 1e9; for (const g of s.g) if (!g.took) { const [X, Y] = P(g.x, g.y), d = Math.hypot(X - HAND.x, Y - HAND.y); if (d < bd) { bd = d; best = g; } } if (best && (HAND.tapped || s.age - (s.last || 0) > .07)) { best.took = ++s.on; s.last = s.age; play('s:stone', { gain: .6, speed: .85 + .05 * ((s.on - 1) % 10) }); if (s.on % 10 === 0) setTimeout(() => { s.big++; play('s:big', { gain: 1, speed: 1 + s.big * .06 }); }, 520); } HAND.tapped = false; }
    for (const g of s.g) if (g.took) g.k = Math.min(1, g.k + dt * 2.4);
    for (const g of s.g) { let x = g.x, y = g.y; if (g.took) { const b = Math.ceil(g.took / 10), a = g.took * .6283, home = 330 + (b - .5 - most / 20) * 130, done = s.big >= b; g.z = Math.min(1, (g.z || 0) + (done ? dt * 5 : 0)); const r = 44 * (1 - g.z), e = g.k * g.k * (3 - 2 * g.k); x += (home + Math.cos(a) * r - x) * e; y += (170 + Math.sin(a) * r - y) * e; if (g.z >= 1) continue; } const [X, Y] = P(x, y); rock(X, Y, 16 * W, g.i, 1, false); }
    for (let b = 1; b <= s.big; b++) { const [X, Y] = P(330 + (b - .5 - most / 20) * 130, 170); rock(X, Y, 42 * W, b + 60, 1, true); }
    if (s.big * 10 >= most) { s.t += dt; for (const [i, g] of s.g.filter(g => !g.took).entries()) { const e = Math.min(1, dt * 5); g.x += (690 + (i - (s.count % 10 - 1) / 2) * 52 - g.x) * e; g.y += (170 - g.y) * e; } const c = smooth(clamp((s.t - 2.2) / 1.1)); digit(s.big, P(330 + 137 * c, 390), clamp(s.t * 1.5 - .4)); digit2(s.count % 10, P(690 - 133 * c, 390), clamp(s.t * 1.5 - 1.4)); return s.t > 4.2; }
  }, end() { numEl.style.opacity = 0; const n = $('num2'); if (n) n.style.opacity = 0; } },
  // One big one and no small ones. Leave it empty and nobody knows. Put out a plate and everybody knows.
  plate: { start(s) { s.k = 0; }, step(s, dt) {
    pix.fill(ink(4, 6, 16)); const w = innerWidth, h = innerHeight, R = Math.min(w * .17, h * .24), x1 = w / 2 - R * 1.25, x2 = w / 2 + R * 1.25, y = h * .47; if (HAND.tapped && s.live) { HAND.tapped = false; if (!s.put) { s.put = true; play('s:note', { gain: 1, speed: .75 }); play('s:big', { gain: .4, speed: 1.5 }); } }
    rock(x1, y, R * .62, 61, 1, true); if (s.put) s.k = Math.min(1, s.k + dt * .75); const e = 1 - (1 - s.k) ** 3;
    INK = ink(...(s.goal ? BLUE : GREY)); if (!s.put && s.goal) field(x2 - R, y - R, x2 + R, y + R, (a, b) => { const d = Math.hypot(a - x2, b - y) / R, q = Math.atan2(b - y, a - x2) * 5 + clock * .8; return Math.abs(d - .8) < .03 && Math.sin(q) > 0 ? .55 + .3 * Math.sin(clock * 3) : 0; });
    if (s.put) { glowDots(x2, y, R * 1.9 * e, .45); INK = ink(...PALE); const flat = 1 - .28 * clamp(s.k * 1.6 - .6); field(x2 - R, y - R, x2 + R, y + R, (a, b) => { const d = Math.hypot((a - x2) / flat, b - y) / R / (.4 + .4 * e), q = Math.abs(d - 1); return q < .07 ? 1.4 : d < 1 ? .16 * (1 - s.k) + (Math.abs(d - .72) < .02 ? .5 * (1 - s.k) : 0) : 0; }); }
    if (s.put) { const D = Math.min(w * .075, h * .12), c = smooth(clamp((s.k + (s.hold_ || 0) * .75 - .9) / .5)); digit(1, [x1 + (w / 2 - D * .42 - x1) * c, h * .84], clamp(s.k * 2 - 1)); digit2(0, [x2 + (w / 2 + D * .42 - x2) * c, h * .84], clamp(s.k * 2 - 1)); } return s.k >= 1 && (s.hold_ = (s.hold_ || 0) + dt) > 0 && s.hold_ > 1;
  }, end() { numEl.style.opacity = 0; const n = $('num2'); if (n) n.style.opacity = 0; } }
};
// A scratch on a wall: two or three crooked strokes laid over each other, brightest where the stone bit first.
function scratchDots(x, y, len, seed, k, col) { if (k <= 0) return; const r = i => NT[(seed * 13 + i) & 4095] - .5, [X0, Y0, u] = spot(x + r(1) * 7, y - len / 2 + r(2) * 12), H2 = len * u * (.94 + .14 * r(3)), lean = r(4) * 15 * u, bow = r(5) * 7 * u; INK = ink(...col);
  field(X0 - 14 * u, Y0, X0 + 14 * u, Y0 + H2 * k, (a, b) => { const v = (b - Y0) / H2, c = X0 + lean * (v - .5) + bow * Math.sin(v * 3.1), d = (a - c) / u, w = 4.6 - 2.6 * v; return Math.abs(d) < w ? 1.25 - .55 * v - .5 * (noise(a / u * .9, b / u * .22 + seed) > .72) : Math.abs(d - w - 2.4) < .9 && v < .7 ? .4 : Math.abs(d) < w + 4 ? .12 * noise(a / u, b / u * .3) : 0; }); }
function cupDots(x, y, q, k, next) { const [X0, Y0, u] = spot(x, y), w = 19 * u, h = 27 * u; INK = ink(...(next ? AMBER : [201, 112, 74])); field(X0 - w, Y0, X0 + w, Y0 + h, (a, b) => { const v = (b - Y0) / h, half = w * (1 - .34 * v); return Math.abs(a - X0) > half ? 0 : (v < .16 ? .5 : a > X0 + half * .1 ? .62 : 1.1) * k * (next ? .8 + .3 * Math.sin(clock * 6) : 1); }); }
function rock(X0, Y0, R, seed, k, big) { const g = [150, 156, 170], a0 = NT[seed * 7 & 4095] * 6; field(X0 - R * 1.2, Y0 - R, X0 + R * 1.2, Y0 + R, (a, b) => { const p = (a - X0) / R / 1.12, q = (b - Y0) / R / .86, an = Math.atan2(q, p), d = Math.hypot(p, q) / (.88 + .09 * Math.sin(an * 3 + a0) + .05 * Math.sin(an * 5 + a0 * 2)); if (d > 1) return 0; const lit = p * -.6 - q * .8; INK = big ? (lit > .42 ? ink(255, 226, 164) : lit > .02 ? ink(232, 158, 72) : ink(134, 70, 26)) : lit > .1 ? ink(206, 211, 222) : ink(...g.map(v => v * .55 | 0)); return (lit > .02 ? 1.1 : .8) * k; }); }
function stoneDots(x, y, r, seed, k, hot) { const [X0, Y0, u] = spot(x, y); rock(X0, Y0, r * u, seed, k, hot); }
function digit(n, [x, y], k, el = numEl) { el.textContent = n; el.style.left = x + 'px'; el.style.top = y + 'px'; el.style.opacity = k * PL.alpha; el.style.fontSize = Math.min(innerWidth * .15, innerHeight * .2) + 'px'; el.classList.remove('plate'); }
const smooth = k => k * k * (3 - 2 * k);
function digit2(n, at, k) { let e = $('num2'); if (!e) { e = numEl.cloneNode(); e.id = 'num2'; numEl.after(e); } digit(n, at, k, e); }
function label(t, [x, y]) { numEl.style.fontSize = ''; numEl.textContent = Math.round(t) + '°'; numEl.style.left = x + 'px'; numEl.style.top = y + 'px'; numEl.style.opacity = PL.alpha; numEl.classList.toggle('plate', PL.on?.play === 'pieces'); }
function openPlay(b) {
  return new Promise(done => {
    if (PL.on && PL.on.play !== b.play) SCENES[PL.on.play].end(PL.on); const keep = PL.on?.play === b.play ? PL.on : null; Object.assign(HAND, { moved: 0, tapped: false, down: false });
    const s = Object.assign(keep || {}, { goal: 0, hint: '', flow: false, hit: false }, b, { age: 0, live: !!b.goal, finish: done }); PL.on = s; PL.open = true; if (!keep || b.play === 'chain') SCENES[b.play].start(s);
    hintEl.classList.toggle('up', ['breathe', 'feed', 'stones', 'match', 'plate', 'sneak'].includes(b.play)); hintEl.textContent = s.hint; hintEl.style.opacity = s.live ? 1 : 0; document.body.classList.toggle('hands', s.live); if (!b.goal) done();
    if (window.__auto && b.goal) setTimeout(() => { if (!s.live) return; if (b.play === 'chain') PL.known = b.goal; if (b.play === 'plate') { s.put = true; s.k = 1; } if (b.play === 'bundle') { s.big = s.count / 10 | 0; s.g.slice(0, s.big * 10).forEach((g, i) => { g.took = i + 1; g.k = g.z = 1; }); s.t = 5; } if (b.play === 'marks' || b.play === 'match') { s.n = b.pairs || b.goal; s.p.fill(1); } if (b.play === 'stones') { s.n = b.count - 1; s.g.fill(1, 0, s.n); } AUTO2[b.play]?.(s); win(s); }, 400);
  });
}
function win(s) { s.live = false; hintEl.style.opacity = 0; document.body.classList.remove('hands'); if (s.play !== 'pieces' && s.play !== 'chain') setTimeout(() => s.finish(), 250); else s.finish(); if (s.play === 'chain') SCENES.chain.paint(); if (s.play === 'feed') play('s:catch', { gain: 1 }); }
function closePlay() { if (PL.on) { hintEl.style.opacity = numEl.style.opacity = nodesEl.style.opacity = 0; PL.open = false; X.hand = 0; const s = PL.on; SCENES[s.play].end(s); setTimeout(() => { if (!PL.open) { nodesEl.hidden = true; PL.on = null; numEl.style.opacity = 0; } }, 700); } }
// dt is real time (up to a fifth of a second), so a slow phone doesn't make the hands-on moments longer.
function plays(dt) {
  const c = Math.max(2, Math.round(innerWidth / 640)), W = Math.ceil(innerWidth / c), Hh = Math.ceil(innerHeight / c); if (W !== PW || Hh !== PHH || !pim) { PW = pv.width = W; PHH = pv.height = Hh; pc = c; pim = pg.createImageData(W, Hh); pix = new Uint32Array(pim.data.buffer); } pv.style.width = PW * pc + 'px'; pv.style.height = PHH * pc + 'px';
  PL.alpha += ((PL.open ? 1 : 0) - PL.alpha) * Math.min(1, dt * 7); pv.style.opacity = PL.alpha; const s = PL.on; if (!s) { if (PL.was) { pg.clearRect(0, 0, PW, PHH); PL.was = false; } return; }
  PL.was = true; pix.fill(0); s.age += dt; const lit = X.brightT, ok = SCENES[s.play].step(s, s.play === 'pieces' ? Math.min(.05, dt) : dt); if (!PL.open || (s.goal && !s.live)) X.brightT = lit; pg.putImageData(pim, 0, 0); HAND.moved = 0; HAND.dx = 0; if (ok && s.live) win(s);
}
const hx = e => { if (PL.on?.live) { const d = e.clientX - HAND.x, q = Math.hypot(d, e.clientY - HAND.y); if (HAND.seen) { HAND.moved += Math.min(q, innerWidth * .2); HAND.dx = (HAND.dx || 0) + d; } HAND.seen = true; } HAND.x = e.clientX; HAND.y = e.clientY; };
addEventListener('pointermove', hx); addEventListener('pointerdown', e => { HAND.x = e.clientX; HAND.y = e.clientY; HAND.seen = true; HAND.down = true; HAND.tapped = true; HAND.key = false; });
for (const n of ['pointerup', 'pointercancel', 'blur']) addEventListener(n, () => { HAND.down = false; });
addEventListener('keydown', e => { if (!PL.on?.live) return; HAND.key = true; const k = e.key; if (k === 'ArrowLeft' || k === 'ArrowRight') { const to = innerWidth * (k === 'ArrowLeft' ? .3 : .7); HAND.moved += Math.abs(to - HAND.x) ; HAND.dx = to - HAND.x; HAND.x = to; HAND.y = innerHeight / 2; e.preventDefault(); } if (k === ' ' && PL.on.play !== 'chain') { HAND.down = true; if (!e.repeat) HAND.tapped = true; e.preventDefault(); } });
addEventListener('keyup', e => { if (e.key === ' ') HAND.down = false; });
Object.assign(window.__t, { plays, PL, HAND, SCENES, openPlay, closePlay });
