// The trap. The same kind of land as bowl.js, but under a network with 529 knobs
// instead of 2: a slice of it, computed here from the real thing (net.js).
//
//   calm()   the smooth land from scene 10, exactly as the reader left it
//   rise()   it buckles into the slice
//   drop()   a ball rolls downhill from where you let go, and stops where down stops
//   shake()  the same ball, kicked about, then left to settle
//   rain()   a hundred balls at once
//   sink()   all 529 knobs follow the slope together. The slice is drawn again at
//            every moment of that walk, so what opens under the ball is what the
//            arithmetic says opens there.
//   rainAll()  the same hundred balls, but each may use all 529 knobs. A ball's height is
//            how wrong it really is, so the ones that get out sink through this slice.

import * as THREE from 'three';
import { add, INK, lerp, M, TEAL, V } from '../kit.js';
import { makeNet } from '../net.js';
import { makeGlow, makeLand } from './land.js';
import { errXor } from './bowl.js';

const SIZE = 74, SIDE = 121, HIGH = 15, FRAMES = 22;
// Seed 44 was picked out of a few hundred for how clearly you can see the traps. Any
// seed gives a land like this one.
export const NET = { sizes: [16, 12, 12, 12, 1], seed: 44, gain: 3, reach: 3.5, cap: true };
const TRAP = [3.9, 11.3]; // a dip near the middle, where the last scene plays
const BALLS = 100;
export const DEEP = 0.25; // off by less than this counts as "made it"

export function peaksSet(scene, { changed, stats }) {
  let net = makeNet(NET);
  const G = new THREE.Group();
  scene.add(G);
  const land = makeLand(G, { size: SIZE, side: SIDE }), { H, count, surf, pos, at, walk, keep } = land;

  const ballGeo = new THREE.SphereGeometry(1.5, 32, 24);
  const ball = add(G, ballGeo, M({ color: INK, roughness: 0.2, metalness: 0.2 }));
  const crowd = new THREE.InstancedMesh(new THREE.SphereGeometry(0.85, 18, 14), M({ color: INK, roughness: 0.3 }), BALLS);
  crowd.castShadow = true;
  crowd.frustumCulled = false;
  crowd.setColorAt(0, new THREE.Color(INK));
  G.add(crowd);
  const trail = new THREE.Group(), dot = new THREE.SphereGeometry(0.42, 10, 8), dotMat = new THREE.MeshBasicMaterial({ color: TEAL });
  G.add(trail);

  const glow = makeGlow(scene, G);

  // ---------- the land ----------
  const flat = new Float32Array(count), wild = new Float32Array(count);
  for (let k = 0; k < count; k++) {
    const a = (pos.getX(k) / SIZE) * 5, b = (-pos.getZ(k) / SIZE) * 5;
    flat[k] = errXor(a, b, 1.2) * 9;
  }
  const height = (loss) => Math.sqrt(loss) * HIGH;
  const toLand = (slice, to) => {
    for (let k = 0; k < count; k++) to[k] = height(slice[k]);
    return to;
  };
  let made = false;
  function make() {
    if (made) return;
    made = true;
    let r;
    for (const it = net.slice(net.start, SIDE); !(r = it.next()).done; );
    toLand(r.value, wild);
  }
  const c = new THREE.Color(), paint = () => land.paint(S.up);
  const missAt = (x, z) => at(x, z, wild) / HIGH;

  // ---------- state ----------
  const S = { open: false, up: 0, upT: 0, tries: [], drops: 0, shakes: 0, rained: null, freed: null, busy: false, sunk: 0, sinking: false, hit: false };
  let me = [0, 0], air = 0, play = null, rainT = -1, rains = [], all = null;
  let film = null; // the frames of the walk with every knob

  const setLand = () => {
    for (let k = 0; k < count; k++) H[k] = lerp(flat[k], wild[k], S.up);
    paint();
  };
  const still = () => {
    play = null;
    S.busy = false;
    rainT = -1;
    all = null;
    see(1);
    crowd.visible = false;
    trail.clear();
    air = 0;
    glow.level(0);
  };
  // See through the land, to what has sunk below it.
  function see(o) {
    surf.material.transparent = o < 1;
    surf.material.opacity = o;
    surf.material.depthWrite = o === 1;
  }
  function mark(x, z) {
    const m = new THREE.Mesh(dot, dotMat);
    m.position.set(x, at(x, z) + 0.35, z);
    trail.add(m);
  }
  function finish(kind) {
    const miss = missAt(...me);
    S.tries.push({ kind, miss });
    S.busy = false;
    changed();
  }

  // The walk with all 529 knobs, cut into frames with an even drop between them.
  // It starts from the bottom of one dip near the middle.
  const trap = () => (make(), walk(...TRAP, wild).at(-1));
  function* roll() {
    const home = trap(), u = (v) => (v / SIZE) * 2 * net.reach, a = u(home[0]), b = u(home[1]);
    let w = net.spot(net.start, a, b);
    const from = w.slice(), first = Math.sqrt(net.wrong(w)), stops = [];
    let want = 1;
    for (let k = 0; k < 6000 && want <= FRAMES; k++) {
      const s = net.slope(w), len = Math.sqrt(s.reduce((q, v) => q + v * v, 0)), lr = Math.min(0.01, 0.02 / len);
      w = w.map((v, i) => v - lr * s[i]);
      if (Math.sqrt(net.wrong(w)) <= first * (1 - (want / FRAMES) * 0.985)) stops.push(w), want++;
      if (k % 8 === 0) yield;
    }
    const frames = [];
    for (const s of stops) {
      const [da, db] = net.along(s, from), it = net.slice(s, SIDE, a + da, b + db);
      let r;
      while (!(r = it.next()).done) yield;
      frames.push({ land: toLand(r.value, new Float32Array(count)), at: [home[0] + (da / net.reach / 2) * SIZE, home[1] + (db / net.reach / 2) * SIZE], miss: Math.sqrt(net.wrong(s)) });
    }
    return frames;
  }
  let work = null;
  // Slow devices need a few seconds for this, so it starts early and runs in small bites.
  const prepare = () => film || work || (work = roll());
  function crunch(ms) {
    const t0 = performance.now();
    while (work && performance.now() - t0 < ms) {
      const r = work.next();
      if (r.done) (film = r.value), (work = null);
    }
    return !work;
  }

  const m4 = new THREE.Matrix4();
  const api = {
    G,
    near: 1,
    far: 600,
    tags: [
      ['height = how wrong', () => V(-SIZE / 2, S.up > 0.5 ? 38 : 24, SIZE / 2 - 14), 'err'],
      ['the ball', () => (ball.visible && !air ? ball.position.clone().setY(ball.position.y + 5) : null), 'ball'],
    ],
    shots: {
      wide: () => ({ t: V(0, 13, 0), p: V(-40, 80, 112), fit: 118 }),
      low: () => ({ t: V(0, 14, 0), p: V(-30, 46, 104), fit: 108 }),
      // The last shots look from the far side, where nothing stands in front of the ball.
      ball: () => ({ t: V(me[0], at(...me), me[1]), p: V(me[0] + 14, at(...me) + 36, me[1] - 44), fit: 54 }),
      over: () => ({ t: V(me[0] + 3, 9, me[1]), p: V(me[0] + 9, 64, me[1] - 50), fit: 60, ms: 3000 }),
      into: () => ({ t: V(me[0], 1, me[1]), p: V(me[0] + 1, 21, me[1] - 10), ms: 1700 }),
    },
    get s() {
      return S;
    },
    get knobs() {
      return net.n;
    },
    get here() {
      return at(...me) / HIGH;
    },
    get best() {
      return Math.min(...wild) / HIGH;
    },
    calm() {
      still();
      S.open = false;
      S.up = S.upT = 0;
      S.tries = [];
      S.sunk = 0;
      S.sinking = S.hit = false;
      S.rained = S.freed = null;
      me = walk((-1.6 / 5) * SIZE, (-0.5 / 5) * SIZE, flat).at(-1);
      setLand();
    },
    rise(now = false) {
      make();
      still();
      S.upT = 1;
      S.sunk = 0;
      S.sinking = S.hit = false;
      if (now) {
        S.up = 1;
        setLand();
      }
    },
    // May the reader drop balls by clicking the land?
    open(on) {
      S.open = on;
    },
    // Put the ball back in a spot and leave it there. With no spot, in the trap.
    rest(x, z) {
      still();
      me = x === undefined ? trap() : walk(x, z, wild).at(-1);
    },
    // The same as a drop, without the wait.
    put(x, z) {
      still();
      make();
      me = walk(x, z, wild).at(-1);
      S.drops++;
      finish('drop');
    },
    drop(x, z) {
      still();
      const path = walk(x, z, wild);
      me = [x, z];
      S.busy = true;
      S.drops++;
      play = { path, t: -0.45, kind: 'drop' };
      air = 26;
      changed();
    },
    shake() {
      still();
      S.busy = true;
      S.shakes++;
      // Kick it about, a little less each time, and let it roll in between.
      const path = [];
      let [x, z] = me;
      for (let k = 0; k < 9; k++) {
        const a = Math.random() * 6.283, d = 11 * (1 - k / 11) * (0.5 + Math.random() * 0.7);
        const tx = keep(x + Math.cos(a) * d), tz = keep(z + Math.sin(a) * d);
        for (let j = 1; j <= 7; j++) path.push([lerp(x, tx, j / 7), lerp(z, tz, j / 7), Math.sin((j / 7) * Math.PI) * 7 * (1 - k / 14)]);
        const down = walk(tx, tz, wild);
        const part = k < 8 ? down.slice(0, 14) : down;
        path.push(...part);
        [x, z] = path.at(-1);
      }
      play = { path, t: 0, kind: 'shake' };
      changed();
    },
    rain() {
      still();
      S.busy = true;
      rains = Array.from({ length: BALLS }, (_, k) => {
        const path = walk((Math.random() - 0.5) * SIZE * 0.96, (Math.random() - 0.5) * SIZE * 0.96, wild);
        return { from: path[0], path, wait: (k / BALLS) * 1.5 + Math.random() * 0.2, ok: missAt(...path.at(-1)) < DEEP };
      });
      rains.forEach((r, k) => crowd.setColorAt(k, c.set(INK)));
      crowd.instanceColor.needsUpdate = true;
      rainT = 0;
      crowd.visible = true;
      changed();
    },
    // Where the hundred balls ended up, without the wait.
    rained() {
      api.rain();
      rains.forEach((r) => (r.wait = -60));
    },
    rainAll() {
      const starts = rains.length ? rains.map((r) => r.from) : Array.from({ length: BALLS }, () => [(Math.random() - 0.5) * SIZE * 0.96, (Math.random() - 0.5) * SIZE * 0.96]);
      still();
      see(0.42);
      S.busy = true;
      S.freed = 0;
      crowd.visible = true;
      const u = (v) => (v / SIZE) * 2 * net.reach;
      all = starts.map(([x, z], k) => ({ x, z, w: net.spot(net.start, u(x), u(z)), miss: Math.sqrt(net.wrong(net.spot(net.start, u(x), u(z)))), n: 0, y: at(x, z), k }));
      for (const b of all) crowd.setColorAt(b.k, c.set(INK));
      crowd.instanceColor.needsUpdate = true;
      changed();
    },
    prepare,
    sink() {
      api.rest();
      prepare();
      S.sinking = true;
      S.sunk = 0;
      changed();
    },
    pick: [surf],
    touch(ray) {
      if (!S.open || S.busy || S.up < 1 || S.sinking) return null;
      const h = ray.intersectObject(surf)[0];
      return h ? { kind: 'land', x: h.point.x, z: h.point.z } : null;
    },
    click(u) {
      if (u.kind === 'land') api.drop(keep(u.x), keep(u.z));
    },
    snap() {
      if (S.upT !== S.up) {
        S.up = S.upT;
        setLand();
      }
    },
    tick(dt, reduce, cam) {
      if (S.up !== S.upT) {
        S.up = reduce ? S.upT : Math.min(1, S.up + dt / 2.6);
        const e = S.up;
        S.up = e * e * (3 - 2 * e);
        setLand();
        S.up = e;
        if (e >= 1) changed();
      }
      if (work && !S.sinking) crunch(7);

      if (play) {
        play.t += dt;
        air = Math.max(0, air - dt * 58);
        const speed = play.kind === 'shake' ? 44 : 62, k = Math.min(play.path.length - 1, Math.max(0, play.t) * speed), i = k | 0;
        const p = play.path[i], q = play.path[Math.min(play.path.length - 1, i + 1)], f = k - i;
        me = [lerp(p[0], q[0], f), lerp(p[1], q[1], f)];
        play.hop = lerp(p[2] || 0, q[2] || 0, f);
        if (play.t > 0 && i >= (play.dots || 0) && play.kind === 'drop') {
          mark(...me);
          play.dots = i + 4;
        }
        if (k >= play.path.length - 1 && !air) {
          const kind = play.kind;
          play = null;
          finish(kind);
        }
      }
      if (rainT >= 0) {
        rainT += dt;
        let busy = false;
        rains.forEach((r, k) => {
          const t = rainT - r.wait, fall = Math.max(0, 30 - t * 62), i = Math.min(r.path.length - 1, Math.max(0, (t - 0.48) * 58) | 0), [x, z] = r.path[i];
          if (i < r.path.length - 1) busy = true;
          m4.makeTranslation(x, at(x, z) + 0.85 + fall, z);
          if (t < 0) m4.makeScale(0, 0, 0);
          crowd.setMatrixAt(k, m4);
          if (i === r.path.length - 1 && !r.lit && r.ok) {
            r.lit = true;
            crowd.setColorAt(k, c.set(TEAL));
            crowd.instanceColor.needsUpdate = true;
          }
        });
        crowd.instanceMatrix.needsUpdate = true;
        if (!busy && S.busy) {
          S.rained = rains.filter((r) => r.ok).length;
          S.busy = false;
          changed();
        }
      }
      if (all) {
        // Everyone takes a few steps downhill with every knob they have, a few milliseconds at a time.
        const t0 = performance.now();
        let busy = false;
        for (let k = 0; k < all.length && performance.now() - t0 < 11; k++) {
          const b = all[(all.i = ((all.i ?? -1) + 1) % all.length)];
          if (b.done) continue;
          for (let j = b.n < 320 ? 2 : 14; j && !b.done; j--) {
            const s = net.slope(b.w);
            let len = 0;
            for (const v of s) len += v * v;
            const lr = Math.min(0.02, 0.05 / Math.sqrt(len + 1e-12));
            for (let i = 0; i < s.length; i++) b.w[i] -= lr * s[i];
            b.n++;
            if (b.n % 8 === 0) b.miss = Math.sqrt(net.wrong(b.w));
            b.done = b.miss < DEEP * 0.4 || b.n >= 2400;
          }
          if (b.done && b.miss < DEEP) {
            S.freed++;
            crowd.setColorAt(b.k, c.set(TEAL));
            crowd.instanceColor.needsUpdate = true;
            changed();
          }
        }
        for (const b of all) {
          b.y = lerp(b.y, b.miss * HIGH, Math.min(1, dt * 5));
          if (!b.done || Math.abs(b.y - b.miss * HIGH) > 0.05) busy = true;
          crowd.setMatrixAt(b.k, m4.makeTranslation(b.x, b.y + 0.85, b.z));
        }
        crowd.instanceMatrix.needsUpdate = true;
        if (!busy && S.busy) (S.busy = false), changed();
      }
      let shift = 0;
      if (S.sinking) {
        if (!film) crunch(24);
        else if (S.sunk < 1) {
          S.sunk = Math.min(1, S.sunk + dt / 4.2);
          const k = S.sunk * S.sunk * film.length, i = Math.min(film.length - 1, k | 0), f = Math.min(1, k - i);
          const a = i ? film[i - 1].land : wild, b = film[i].land;
          for (let j = 0; j < count; j++) H[j] = lerp(a[j], b[j], f);
          paint();
          const pa = i ? film[i - 1].at : trap(), pb = film[i].at;
          me = [lerp(pa[0], pb[0], f), lerp(pa[1], pb[1], f)];
          changed();
        }
        const k = Math.max(0, (S.sunk - 0.3) / 0.7);
        glow.level(k * k * (3 - 2 * k));
        glow.put(me[0], at(...me), me[1], cam);
        shift = reduce ? 0 : 0.12 * (1 - S.sunk);
      }
      ball.visible = rainT < 0 && !all;
      ball.position.set(me[0] + (Math.random() - 0.5) * shift, at(...me) + 1.9 + air + (play?.hop || 0), me[1] + (Math.random() - 0.5) * shift);
    },
  };
  api.calm();
  return api;
}
