// The hands-on moments: rub, pieces, breathe, feed, chain. Drawn with the same square dots as the speech bubbles, on a layer that sticks to the painting.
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
  }, end() { this.paint?.(); } }
};
function label(t, [x, y]) { numEl.textContent = Math.round(t) + '°'; numEl.style.left = x + 'px'; numEl.style.top = y + 'px'; numEl.style.opacity = PL.alpha; numEl.classList.toggle('plate', PL.on?.play === 'pieces'); }
function openPlay(b) {
  return new Promise(done => {
    if (PL.on && PL.on.play !== b.play) SCENES[PL.on.play].end(PL.on); const keep = PL.on?.play === b.play ? PL.on : null; Object.assign(HAND, { moved: 0, tapped: false, down: false });
    const s = Object.assign(keep || {}, { goal: 0, hint: '', flow: false, hit: false }, b, { age: 0, live: !!b.goal, finish: done }); PL.on = s; PL.open = true; if (!keep || b.play === 'chain') SCENES[b.play].start(s);
    hintEl.classList.toggle('up', b.play === 'breathe' || b.play === 'feed'); hintEl.textContent = s.hint; hintEl.style.opacity = s.live ? 1 : 0; document.body.classList.toggle('hands', s.live); if (!b.goal) done();
    if (window.__auto && b.goal) setTimeout(() => { if (!s.live) return; if (b.play === 'chain') PL.known = b.goal; win(s); }, 400);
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
