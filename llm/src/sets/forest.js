// Lost on a mountain at night. The hill is one small formula, HILL below, and the reader's Python
// walks on that very formula: what `height(east, north)` gives in the code is the ground here.

import * as THREE from 'three';
import { add, lerp, M, rng, V } from '../kit.js';

export const HILL = '0.2 * (east - 2) ** 2 + 0.3 * (north + 1) ** 2 + 0.15 * (east - 2) * (north + 1)';
export const hill = (e, n) => 0.2 * (e - 2) ** 2 + 0.3 * (n + 1) ** 2 + 0.15 * (e - 2) * (n + 1);
export const START = [-3.4, 3], HOME = [2, -1];
const ARROW = 0.55, EDGE = 5.4, U = 12, UP = 4.4, SIDE = 121, HOT = 0xef4444, COLD = 0x60a5fa, TEAL = 0x2dd4bf;
const P = (e, n, up = 0) => V(e * U, hill(e, n) * UP + up, -n * U);

export function forestSet(scene, { changed }) {
  const G = new THREE.Group();
  scene.add(G);
  // Moonlight only.
  const [sky, sun] = scene.children.filter((o) => o.isLight);
  sky.intensity = 0.34;
  sky.color.set(0x9db8ff);
  sun.color.set(0xaac4ff);
  scene.environmentIntensity = 0.06;
  scene.fog = new THREE.FogExp2(0x0b0b0d, 0.004);

  const geo = new THREE.PlaneGeometry(EDGE * 2 * U, EDGE * 2 * U, SIDE - 1, SIDE - 1).rotateX(-Math.PI / 2), pos = geo.attributes.position;
  const col = new Float32Array(pos.count * 3), c = new THREE.Color(), lo = new THREE.Color(0x3f5f4c), hi = new THREE.Color(0x8b9a94), r = rng(11);
  for (let k = 0; k < pos.count; k++) {
    const h = hill(pos.getX(k) / U, -pos.getZ(k) / U);
    pos.setY(k, h * UP);
    c.lerpColors(lo, hi, Math.min(1, h / 9)).offsetHSL(0, 0, (r() - 0.5) * 0.035);
    col.set([c.r, c.g, c.b], k * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.computeVertexNormals();
  add(G, geo, M({ vertexColors: true, roughness: 0.95, flatShading: true }), 0, 0, 0, false);

  // ---------- trees, everywhere but on the way down and in the village ----------
  const spots = [];
  while (spots.length < 620) {
    const e = (r() * 2 - 1) * EDGE * 0.97, n = (r() * 2 - 1) * EDGE * 0.97, k = Math.max(0, Math.min(1, ((e - START[0]) * (HOME[0] - START[0]) + (n - START[1]) * (HOME[1] - START[1])) / 45));
    const off = Math.hypot(e - lerp(START[0], HOME[0], k), n - lerp(START[1], HOME[1], k));
    if (off < 0.85 + r() * 0.5 || Math.hypot(e - HOME[0], n - HOME[1]) < 1.35) continue;
    spots.push([e, n, 0.7 + r() * 0.75, r() * 6]);
  }
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), yAxis = V(0, 1, 0);
  const wood = (g, mat) => {
    const im = new THREE.InstancedMesh(g, mat, spots.length);
    spots.forEach(([e, n, s, a], k) => im.setMatrixAt(k, m4.compose(P(e, n), q.setFromAxisAngle(yAxis, a), V(s, s, s))));
    im.castShadow = true;
    im.frustumCulled = false;
    G.add(im);
  };
  const leaf = M({ color: 0x2f5a46, roughness: 0.95, flatShading: true });
  wood(new THREE.CylinderGeometry(0.28, 0.36, 2, 6).translate(0, 1, 0), M({ color: 0x3f3227, roughness: 1 }));
  wood(new THREE.ConeGeometry(2, 4.2, 7).translate(0, 3.6, 0), leaf);
  wood(new THREE.ConeGeometry(1.5, 3.6, 7).translate(0, 5.6, 0), leaf);

  // ---------- the village ----------
  const lit = new THREE.MeshBasicMaterial({ color: 0xffd48a }), wall = M({ color: 0x6b5b4d, roughness: 0.9 }), roof = M({ color: 0x3b2c2a, roughness: 0.9 });
  const village = new THREE.Group();
  G.add(village);
  for (let k = 0; k < 9; k++) {
    const a = (k / 9) * 6.283 + 0.4, d = 0.52 + (k % 3) * 0.24, h = new THREE.Group(), s = 0.8 + (k % 4) * 0.12;
    h.position.copy(P(HOME[0] + Math.cos(a) * d, HOME[1] + Math.sin(a) * d));
    h.rotation.y = -a + 0.5;
    h.scale.setScalar(s);
    village.add(h);
    add(h, new THREE.BoxGeometry(3, 2.4, 3.6), wall, 0, 1.2, 0);
    add(h, new THREE.ConeGeometry(2.9, 1.9, 4), roof, 0, 3.3, 0).rotation.y = Math.PI / 4;
    for (const [x, z, t] of [[1.52, 0.7, 1], [1.52, -0.7, 1], [-1.52, 0, 1], [0, 1.82, 0], [0, -1.82, 0]]) add(h, new THREE.BoxGeometry(t ? 0.06 : 0.8, 0.8, t ? 0.8 : 0.06), lit, x, 1.3, z, false);
  }
  const glow = new THREE.PointLight(0xffb45e, 700, 46, 1.6);
  glow.position.copy(P(...HOME, 7));
  G.add(glow);

  // ---------- you ----------
  const me = new THREE.Group();
  G.add(me);
  const coat = M({ color: 0xb45309, roughness: 0.8 }), dark = M({ color: 0x27272a, roughness: 0.8 }), skin = M({ color: 0xd6a77a, roughness: 0.7 });
  for (const x of [-0.42, 0.42]) add(me, new THREE.CapsuleGeometry(0.3, 1.1, 4, 10), dark, x, 0.9, 0);
  add(me, new THREE.CapsuleGeometry(0.86, 1.35, 6, 18), coat, 0, 2.6, 0);
  add(me, new THREE.SphereGeometry(0.66, 22, 16), skin, 0, 4.4, 0);
  add(me, new THREE.SphereGeometry(0.72, 22, 12, 0, 7, 0, 1.5), dark, 0, 4.5, 0);
  add(me, new THREE.CapsuleGeometry(0.22, 1.2, 4, 8), coat, 1.05, 2.9, 0.4).rotation.set(-0.9, 0, 0.35);
  add(me, new THREE.BoxGeometry(0.62, 0.9, 0.62), new THREE.MeshBasicMaterial({ color: 0xffe0a3 }), 1.3, 2.1, 1.25, false);
  add(me, new THREE.BoxGeometry(0.8, 0.14, 0.8), dark, 1.3, 2.65, 1.25);
  const lamp = new THREE.PointLight(0xffc673, 260, 30, 1.5);
  lamp.position.set(1.6, 3.4, 2.2);
  me.add(lamp);

  // ---------- arrows on the ground ----------
  const arrow = (color, r) => {
    const g = new THREE.Group(), mat = new THREE.MeshBasicMaterial({ color, toneMapped: false });
    const rod = add(g, new THREE.CylinderGeometry(r, r, 1, 12).rotateZ(-Math.PI / 2).translate(0.5, 0, 0), mat, 0, 0, 0, false);
    const tip = add(g, new THREE.ConeGeometry(r * 2.7, r * 6, 18).rotateZ(-Math.PI / 2), mat, 1, 0, 0, false);
    G.add(g);
    return (de, dn, on) => {
      const L = Math.hypot(de, dn);
      g.visible = on && L > 0.02;
      if (!g.visible) return;
      const a = P(...S.at, 1.4), b = P(S.at[0] + de, S.at[1] + dn, 1.4), d = b.clone().sub(a), len = d.length();
      g.position.copy(a);
      g.quaternion.setFromUnitVectors(V(1, 0, 0), d.normalize());
      rod.scale.x = Math.max(0.1, len - r * 5);
      tip.position.x = len - r * 3;
    };
  };
  const S = { at: [...START], fog: true, east: false, north: false, both: false, steps: 0, busy: false, flew: false };
  const red = arrow(HOT, 0.36), blue = arrow(COLD, 0.36), needle = arrow(TEAL, 0.5);
  const prints = new THREE.InstancedMesh(new THREE.SphereGeometry(0.42, 10, 8), new THREE.MeshBasicMaterial({ color: TEAL, toneMapped: false }), 400);
  prints.count = 0;
  prints.frustumCulled = false;
  G.add(prints);

  const slope = (e = S.at[0], n = S.at[1]) => {
    const d = 0.01, h = hill(e, n);
    return [(hill(e + d, n) - h) / d, (hill(e, n + d) - h) / d];
  };
  const keep = (v) => Math.max(-EDGE + 0.1, Math.min(EDGE - 0.1, v));
  let path = [], t = 0, fog = 1;
  const print = (e, n) => {
    if (prints.count >= 400) return;
    prints.setMatrixAt(prints.count++, m4.makeTranslation(...P(e, n, 0.5).toArray()));
    prints.instanceMatrix.needsUpdate = true;
  };
  const api = {
    G,
    near: 1,
    far: 700,
    tags: [
      ['you', () => (S.busy ? null : P(...S.at, 7.5)), 'you'],
      ['the village', () => (fog < 0.4 ? P(...HOME, 10) : null), 'home'],
      ['east', () => (S.east && !S.busy ? P(S.at[0] - slope()[0] * ARROW, S.at[1], 4) : null), 'east'],
      ['north', () => (S.north && !S.busy ? P(S.at[0], S.at[1] - slope()[1] * ARROW, 4) : null), 'north'],
    ],
    shots: {
      wide: () => ({ t: V(-6, 12, -8), p: V(26, 74, 92), fit: 96 }),
      far: () => ({ t: V(-7, 12, -8), p: V(8, 124, 82), fit: 120, ms: 2600 }),
      me: () => ({ t: P(...S.at, 3), p: P(...S.at, 3).add(V(16, 19, 30)), fit: 34 }),
      feet: () => ({ t: P(...S.at, 1).add(V(6, -3, 7)), p: P(...S.at, 1).add(V(10, 42, 27)), fit: 44 }),
      home: () => ({ t: P(...HOME, 3), p: P(...HOME, 3).add(V(14, 40, 46)), fit: 58 }),
    },
    get s() {
      return S;
    },
    slope,
    get high() {
      return hill(...S.at);
    },
    start(o = {}) {
      Object.assign(S, { at: [...START], fog: true, east: false, north: false, both: false, steps: 0, busy: false, flew: false }, o);
      path = [];
      prints.count = 0;
      changed();
    },
    // Put a foot out and feel the ground.
    feel(which) {
      S[which] = true;
      changed();
    },
    // Walk a list of places, one after the other.
    walk(list, now = false) {
      const all = [S.at, ...list.map(([e, n]) => [keep(e), keep(n)])];
      S.flew = list.some(([e, n]) => keep(e) !== e || keep(n) !== n);
      S.steps += list.length;
      if (now) {
        list.forEach((p) => print(keep(p[0]), keep(p[1])));
        S.at = all.at(-1);
        path = [];
        return changed();
      }
      path = all;
      t = 0;
      S.busy = true;
      changed();
    },
    // Straight to a place, leaving a print. The reader's program walks like this.
    put(e, n) {
      S.at = [keep(e), keep(n)];
      print(...S.at);
      changed();
    },
    // The same rule as in the reader's program.
    plan(rate, n = 24) {
      let [e, m] = S.at;
      const out = [];
      for (let k = 0; k < n; k++) {
        const [a, b] = slope(e, m);
        e = keep(e - rate * a);
        m = keep(m - rate * b);
        out.push([e, m]);
        if (Math.hypot(e - HOME[0], m - HOME[1]) < 0.12) break;
      }
      return out;
    },
    get home() {
      return Math.hypot(S.at[0] - HOME[0], S.at[1] - HOME[1]) < 0.35;
    },
    snap() {
      fog = +S.fog;
      if (path.length) (S.at = path.at(-1)), (path = []), (S.busy = false);
    },
    tick(dt, reduce, cam) {
      fog = lerp(fog, +S.fog, reduce ? 1 : Math.min(1, dt * 1.4));
      // On a tall screen the camera stands further back. The fog must not swallow the lantern.
      const back = cam ? Math.min(1, cam.aspect / 1.2) : 1;
      scene.fog.density = 0.0012 + fog * 0.0145 * back;
      glow.intensity = 700 * (1 - fog * 0.75);
      sun.intensity = 0.42 + 0.75 * (1 - fog);
      if (path.length) {
        // Long jumps fly, short steps walk.
        const n = path.length - 1, each = Math.min(0.34, 6.4 / n);
        t += dt / each;
        const i = Math.min(n - 1, t | 0), f = Math.min(1, t - i), a = path[i], b = path[i + 1], d = Math.hypot(b[0] - a[0], b[1] - a[1]);
        S.at = [lerp(a[0], b[0], f), lerp(a[1], b[1], f)];
        while ((path.done ?? -1) < i) print(...path[(path.done = (path.done ?? -1) + 1)]);
        me.position.copy(P(...S.at, Math.sin(f * Math.PI) * Math.min(12, d * 2.4)));
        me.rotation.y = Math.atan2(b[0] - a[0], -(b[1] - a[1]));
        if (t >= n) {
          S.at = path.at(-1);
          path = [];
          S.busy = false;
          changed();
        }
      } else {
        me.position.copy(P(...S.at));
        const [a, b] = slope();
        if (Math.hypot(a, b) > 0.05) me.rotation.y = Math.atan2(-a, b);
      }
      const [a, b] = slope(), on = !S.busy;
      red(-a * ARROW, 0, on && S.east);
      blue(0, -b * ARROW, on && S.north);
      needle(-a * ARROW, -b * ARROW, on && S.both);
      lamp.intensity = 240 + Math.sin(performance.now() / 170) * 14;
    },
  };
  api.start();
  return api;
}
