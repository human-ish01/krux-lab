// Tiny's own mountains. A slice through all 5,771 knobs, computed here from the real thing
// (tiny.js): the middle is Tiny, sure of Paris, and every other spot is Tiny with its knobs
// moved along two random directions, asked the same question.
//
//   scan()   the slice appears row by row
//   toss()   Tiny is thrown into another dip, far from the hole in the middle
//   dive()   every knob goes downhill. The slice is drawn again at every step of the way
//   slide(k) the same walk, by hand

import * as THREE from 'three';
import { add, INK, lerp, M, V } from '../kit.js';
import { bets, descend, direction, FRANCE, loss, PARIS, TRAINED, WORDS } from '../tiny.js';
import { makeGlow, makeLand } from './land.js';

const SIZE = 74, SIDE = 97, HIGH = 9.2, REACH = 2.5, FRAMES = 20;
// Picked out of a hundred pairs of random directions for how clearly you can see the hole.
export const PICK = { seed: 15, at: [1.25, 1.875] };
export const height = (l) => Math.min(30, Math.sqrt(l) * HIGH);

// Tiny, taught this one sentence until it is 99% sure.
export function sure() {
  let w;
  for (w of descend(TRAINED, PARIS)) if (loss(w, PARIS) < 0.01) break;
  return w.slice();
}

export function wormSet(scene, { changed }) {
  const G = new THREE.Group();
  scene.add(G);
  const land = makeLand(G, { size: SIZE, side: SIDE, top: 38 }), { H, count } = land, glow = makeGlow(scene, G);
  const ball = add(G, new THREE.SphereGeometry(1.5, 32, 24), M({ color: INK, roughness: 0.2, metalness: 0.2 }));
  // The scan: a sheet of light that crosses the block and leaves the land behind it.
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(SIZE + 4, 40).translate(0, 19, 0), new THREE.MeshBasicMaterial({ color: 0x2dd4bf, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }));
  G.add(sheet);

  const home = sure(), da = direction(home, PICK.seed * 2 + 1000).map((v) => -v), db = direction(home, PICK.seed * 2 + 1001).map((v) => -v);
  const n = home.length, v = (k) => ((k / (SIDE - 1)) * 2 - 1) * REACH, X = (a) => (a / REACH / 2) * SIZE;
  const spot = (w, a, b, to = new Float64Array(n)) => {
    for (let i = 0; i < n; i++) to[i] = w[i] + a * da[i] + b * db[i];
    return to;
  };
  function* slice(w, a0 = 0, b0 = 0, to = new Float32Array(count)) {
    const t = new Float64Array(n);
    for (let y = 0; y < SIDE; y++) {
      for (let x = 0; x < SIDE; x++) to[y * SIDE + x] = height(loss(spot(w, v(x) - a0, v(y) - b0, t), PARIS));
      yield y;
    }
    return to;
  }
  // How far along each of the two directions has Tiny gone?
  const dot = (p, q) => p.reduce((s, x, i) => s + x * q[i], 0), aa = dot(da, da), ab = dot(da, db), bb = dot(db, db), det = aa * bb - ab * ab;
  const along = (w, from) => {
    const m = w.map((x, i) => x - from[i]), p = dot(m, da), q = dot(m, db);
    return [(p * bb - q * ab) / det, (q * aa - p * ab) / det];
  };

  const S = { scanned: 0, scanning: false, at: 0, diving: false, thrown: false, steps: 0 };
  const first = new Float32Array(count), start = spot(home, ...PICK.at);
  let me = [0, 0], air = 0, film = null, w = home;

  // Small bites of work, so the picture never stops.
  let work = null, row = 0;
  function* all() {
    const it = slice(home, 0, 0, first);
    for (let r; !(r = it.next()).done; ) (row = r.value + 1), yield;
    row = SIDE;
    const from = Math.sqrt(loss(start, PARIS)), stops = [start.slice()];
    let k = 0;
    for (const q of descend(start, PARIS)) {
      k++;
      const l = loss(q, PARIS);
      if (Math.sqrt(l) <= from * (1 - (stops.length / FRAMES) * 0.94)) stops.push(q.slice());
      if (l < 0.02 || k > 400) break;
    }
    S.steps = k;
    const out = [];
    for (const q of stops) {
      const [a, b] = along(q, start), A = PICK.at[0] + a, B = PICK.at[1] + b, s = slice(q, A, B);
      let r;
      while (!(r = s.next()).done) yield;
      out.push({ land: r.value, at: [X(A), X(B)], w: q });
    }
    film = out;
  }
  const run = (ms) => {
    work ||= all();
    const t0 = performance.now();
    while (!film && performance.now() - t0 < ms) work.next();
  };
  const upTo = (ok) => {
    while (!ok()) run(20);
  };
  const blend = (k) => {
    const x = Math.min(1, Math.max(0, k)) * (film.length - 1), i = Math.min(film.length - 2, x | 0), f = x - i, a = film[i], b = film[i + 1];
    for (let j = 0; j < count; j++) H[j] = lerp(a.land[j], b.land[j], f);
    land.paint();
    me = [lerp(a.at[0], b.at[0], f), lerp(a.at[1], b.at[1], f)];
    w = film[Math.round(x)].w;
    S.at = k;
  };
  const draw = () => {
    const seen = S.scanned * SIDE;
    for (let j = 0; j < count; j++) H[j] = ((j / SIDE) | 0) < seen ? first[j] : 0;
    land.paint();
  };
  const HOLE = () => V(0, 1, 0);

  const api = {
    G,
    near: 1,
    far: 600,
    tags: [
      ['the ball is Tiny', () => (ball.visible && !air ? ball.position.clone().setY(ball.position.y + 5) : null), 'ball'],
      ['the old hole', () => (S.scanned >= 1 && S.thrown ? HOLE().setY(9) : null), 'old'],
      ['height = how wrong', () => V(-SIZE / 2 + 4, 33, -SIZE / 2 + 14), 'err'],
    ],
    shots: {
      wide: () => ({ t: V(0, 9, 0), p: V(24, 108, 92), fit: 118 }),
      low: () => ({ t: V(0, 9, 0), p: V(34, 86, 90), fit: 108 }),
      hole: () => ({ t: V(0, 4, 0), p: V(6, 66, 38), fit: 56 }),
      ball: () => ({ t: V(me[0], land.at(...me), me[1]), p: V(me[0] + 8, land.at(...me) + 33, me[1] + 27), fit: 46 }),
      over: () => ({ t: V(me[0] - 2, 9, me[1] - 4), p: V(me[0] + 8, 66, me[1] + 38), fit: 62, ms: 2600 }),
      into: () => ({ t: V(me[0], 1, me[1]), p: V(me[0] + 2, 29, me[1] + 12), ms: 1700 }),
      two: () => ({ t: V(5, 6, 6), p: V(24, 98, 56), fit: 92 }),
    },
    get s() {
      return S;
    },
    // What Tiny would say at the spot where the ball is.
    get says() {
      const b = bets(w, FRANCE), k = b.indexOf(Math.max(...b));
      return { word: WORDS[k], p: b[k], paris: b[WORDS.indexOf('paris')], wrong: loss(w, PARIS) };
    },
    blank() {
      Object.assign(S, { scanned: 0, scanning: false, at: 0, diving: false, thrown: false });
      me = [0, 0];
      w = home;
      glow.level(0);
      draw();
    },
    scan() {
      api.blank();
      S.scanning = true;
    },
    ready() {
      api.blank();
      upTo(() => row >= SIDE);
      S.scanned = 1;
      draw();
    },
    // `now` puts it there without the flight.
    toss(now = false) {
      if (S.scanned < 1) api.ready();
      S.thrown = true;
      draw();
      me = PICK.at.map(X);
      w = start;
      air = now ? 0 : 40;
    },
    dive() {
      api.toss(true);
      S.diving = true;
      S.at = 0;
    },
    slide(k) {
      upTo(() => film);
      S.diving = false;
      S.scanned = 1;
      S.thrown = true;
      blend(k);
      glow.level(0);
      changed();
    },
    snap() {
      air = 0;
    },
    tick(dt, reduce, cam) {
      if (!film) run(S.diving ? 24 : S.scanning ? 6 : 8);
      if (S.scanning) {
        S.scanned = Math.min(row / SIDE, reduce ? 1 : S.scanned + dt / 3.2);
        sheet.position.z = (S.scanned - 0.5) * SIZE;
        draw();
        if (S.scanned >= 1) (S.scanning = false), changed();
      }
      sheet.material.opacity = S.scanning ? 0.28 : Math.max(0, sheet.material.opacity - dt);
      sheet.visible = sheet.material.opacity > 0;
      air = Math.max(0, air - dt * 46);
      if (S.diving && film && S.at < 1) {
        S.at = Math.min(1, S.at + dt / 4.6);
        const k = S.at;
        blend(k * k * (3 - 2 * k));
        S.at = k;
        if (k >= 1) changed();
      }
      if (S.diving) {
        const k = Math.max(0, (S.at - 0.3) / 0.7);
        glow.level(k * k * (3 - 2 * k));
        glow.put(me[0], land.at(...me), me[1], cam);
      }
      ball.visible = S.scanned >= 1;
      ball.position.set(me[0], land.at(...me) + 1.7 + air, me[1]);
    },
  };
  api.blank();
  return api;
}
