// The error landscape. The floor is two knobs, the height is how wrong the
// machine is. Three grounds, all computed from the real arithmetic:
//   curve : one example, one knob (error = (1 − w₁)²)
//   bowl  : one board, four examples, "yes if any switch is up"
//   xor   : three boards wired for XOR, turning board A's two knobs.
//           `soft` sets the snap switch: Infinity is a hard on/off step,
//           a small number is a smooth dimmer (tanh(soft · z)).

import * as THREE from 'three';
import { add, INK, M, TEAL, V, lerp } from '../kit.js';

const CORNERS = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
const OR = [1, 1, 1, -1], XOR = [-1, 1, 1, -1];
const act = (z, s) => (s === Infinity ? (z > 0 ? 1 : -1) : Math.tanh(s * z));
export const errBowl = (a, b, bias = 0.5) => CORNERS.reduce((e, [x, y], k) => e + (OR[k] - (a * x + b * y + bias)) ** 2, 0) / 4;
export const errXor = (a, b, s) => CORNERS.reduce((e, [x, y], k) => e + (XOR[k] - (act(a * x + b * y + 1, s) + act(-x - y + 1, s) - 1)) ** 2, 0) / 4;
export const errOne = (a) => (1 - a) ** 2;

const SEG = 150;
const KINDS = {
  curve: { lo: -1.5, hi: 3.5, h: 4.6, e: (a) => errOne(a) },
  bowl: { lo: -1.5, hi: 2.5, h: 4.2, e: (a, b) => errBowl(a, b) },
  xor: { lo: -2.5, hi: 2.5, h: 9, e: (a, b, s) => errXor(a, b, s) },
};

export function bowlSet(scene, { changed, stats }) {
  const G = new THREE.Group();
  scene.add(G);
  const SIZE = 74;
  add(G, new THREE.BoxGeometry(SIZE + 8, 1.4, SIZE + 8), M({ color: 0xffffff, roughness: 0.7 }), 0, -1.6, 0).receiveShadow = true;

  const geo = new THREE.PlaneGeometry(SIZE, SIZE, SEG, SEG).rotateX(-Math.PI / 2);
  const n = geo.attributes.position.count;
  geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 4), 4));
  const surf = add(G, geo, new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, alphaTest: 0.02, roughness: 0.55, side: THREE.DoubleSide }), 0, 0, 0, false);
  const lines = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0x18181b, transparent: true, opacity: 0.2 }));
  G.add(lines);
  const ball = add(G, new THREE.SphereGeometry(1.7, 32, 24), M({ color: INK, roughness: 0.2, metalness: 0.2 }), 0, 0, 0);
  const arrow = new THREE.Group();
  G.add(arrow);
  add(arrow, new THREE.CylinderGeometry(0.42, 0.42, 1, 14).translate(0, 0.5, 0), new THREE.MeshBasicMaterial({ color: TEAL }), 0, 0, 0, false);
  const head = add(arrow, new THREE.ConeGeometry(1.2, 2.6, 20), new THREE.MeshBasicMaterial({ color: TEAL }), 0, 1, 0, false);
  const trailGeo = new THREE.SphereGeometry(0.5, 12, 8), trailMat = new THREE.MeshBasicMaterial({ color: TEAL });
  const trail = new THREE.Group();
  G.add(trail);

  // posts for the one-knob curve
  const BINS = 51;
  const posts = [];
  for (let k = 0; k < BINS; k++) {
    const m = add(G, new THREE.BoxGeometry(1.05, 1, 3).translate(0, 0.5, 0), M({ color: 0x5bb5ab, roughness: 0.5 }), 0, 0, 0);
    m.visible = false;
    posts.push(m);
  }

  const S = { kind: 'bowl', a: -1, b: 2, soft: Infinity, softT: Infinity, fog: false, arrow: false, steps: 0, seen: new Set(), measured: 0 };
  const K = () => KINDS[S.kind];
  const wx = (v) => ((v - K().lo) / (K().hi - K().lo) - 0.5) * SIZE;
  const E = (a = S.a, b = S.b) => K().e(a, b, S.soft);
  const cLow = new THREE.Color(0x0d9488), cMid = new THREE.Color(0x7cc7be), cHigh = new THREE.Color(0xd4d4d8), c = new THREE.Color();
  let fogR = 1e6, fogT = 1e6, ballAt = null;

  function build() {
    const p = geo.attributes.position, col = geo.attributes.color, { lo, hi, h } = K();
    const top = S.kind === 'xor' ? 3 : 8.25, seg = [];
    const bx = wx(S.a), bz = -wx(S.b);
    const hgt = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const x = p.getX(i), z = p.getZ(i);
      const a = (x / SIZE + 0.5) * (hi - lo) + lo, b = (-z / SIZE + 0.5) * (hi - lo) + lo;
      const e = K().e(a, b, S.soft);
      hgt[i] = e * h;
      p.setY(i, e * h);
      const t = Math.min(1, e / top);
      if (t < 0.3) c.lerpColors(cLow, cMid, t / 0.3);
      else c.lerpColors(cMid, cHigh, (t - 0.3) / 0.7);
      const d = Math.hypot(x - bx, z - bz);
      const al = fogR > 200 ? 0.97 : Math.max(0, Math.min(1, (fogR - d) / 3));
      col.setXYZW(i, c.r, c.g, c.b, al);
    }
    p.needsUpdate = col.needsUpdate = true;
    geo.computeVertexNormals();
    const step = 10, W1 = SEG + 1;
    if (fogR > 200)
      for (let r = 0; r <= SEG; r += step)
        for (let q = 0; q < SEG; q++) {
          for (const [i, j] of [[r * W1 + q, r * W1 + q + 1], [q * W1 + r, (q + 1) * W1 + r]])
            seg.push(p.getX(i), hgt[i] + 0.06, p.getZ(i), p.getX(j), hgt[j] + 0.06, p.getZ(j));
        }
    lines.geometry.dispose();
    lines.geometry = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(seg, 3));
  }
  function layPosts() {
    posts.forEach((m, k) => {
      const v = K().lo + (k / (BINS - 1)) * 5;
      m.visible = S.kind === 'curve' && S.seen.has(k);
      m.position.set(wx(v), 0, 0);
      m.scale.y = Math.max(0.15, errOne(v) * KINDS.curve.h);
    });
  }
  const slope = (a = S.a, b = S.b, d = 1e-3) => [(E(a + d, b) - E(a - d, b)) / (2 * d), S.kind === 'curve' ? 0 : (E(a, b + d) - E(a, b - d)) / (2 * d)];
  const ground = () => V(wx(S.a), E() * K().h + 1.7, S.kind === 'curve' ? 0 : -wx(S.b));
  function mark() {
    if (S.kind === 'curve') S.seen.add(Math.round(((S.a - K().lo) / 5) * (BINS - 1)));
    layPosts();
  }
  function dropTrail() {
    const p = ground();
    const m = new THREE.Mesh(trailGeo, trailMat);
    m.position.set(p.x, p.y - 1.4, p.z);
    trail.add(m);
    if (trail.children.length > 80) trail.remove(trail.children[0]);
  }
  const clampK = (v) => Math.max(K().lo + 0.02, Math.min(K().hi - 0.02, v));
  function refresh() {
    surf.visible = lines.visible = S.kind !== 'curve';
    build();
    mark();
    changed();
  }

  return {
    G,
    near: 1,
    far: 600,
    tags: [
      ['knob 1 →', () => V(SIZE / 2 - 6, 1, S.kind === 'curve' ? 9 : SIZE / 2 + 3), 'k1'],
      ['↑ knob 2', () => (S.kind === 'curve' ? null : V(-SIZE / 2 - 4, 1, -SIZE / 2 + 12)), 'k2'],
      ['height = how wrong', () => (S.kind === 'curve' ? V(-SIZE / 2 + 2, 30, 0) : fogR < 200 ? null : V(-SIZE / 2, S.kind === 'xor' ? 24 : 33, SIZE / 2 - 14)), 'err'],
    ],
    shots: {
      wide: () => ({ t: V(0, 13, 0), p: V(-40, 80, 112), fit: 118 }),
      low: () => ({ t: V(0, 13, 0), p: V(-50, 62, 92), fit: 112 }),
      front: () => ({ t: V(0, 13, 0), p: V(0, 34, 104), fit: 92 }),
      close: () => ({ t: ground(), p: ground().add(V(-14, 20, 34)), fit: 40 }),
    },
    get s() {
      return S;
    },
    err: E,
    slope,
    mode(kind, { a, b, fog = false, arrow: ar = false, soft = Infinity } = {}) {
      S.kind = kind;
      if (a !== undefined) S.a = a;
      if (b !== undefined) S.b = b;
      S.fog = fog;
      S.arrow = ar;
      S.soft = S.softT = soft;
      S.steps = 0;
      S.seen.clear();
      trail.clear();
      fogT = fog ? 13 : 1e6;
      fogR = fog ? 13 : 1e6;
      ballAt = ground();
      refresh();
    },
    fog(on) {
      S.fog = on;
      fogT = on ? 13 : 130;
      if (!on && fogR > 200) return;
      changed();
    },
    arrow(on) {
      S.arrow = on;
      changed();
    },
    soft(v) {
      S.soft = S.softT = v;
      refresh();
    },
    put(a, b = S.b) {
      dropTrail();
      S.a = clampK(a);
      S.b = clampK(b);
      stats.turns++;
      if (S.fog) build();
      mark();
      changed();
    },
    // One step downhill: turn each knob against its slope.
    step(lr = 0.25) {
      const [p, q] = slope();
      dropTrail();
      S.a = clampK(S.a - lr * p);
      S.b = clampK(S.b - lr * q);
      S.steps++;
      if (S.fog) build();
      mark();
      changed();
      return Math.hypot(p, q);
    },
    snap() {
      ballAt = ground();
      if (!S.fog) fogR = fogT = 1e6;
      build();
    },
    tick(dt) {
      if (fogR !== fogT && !(fogR > 1e5 && fogT > 1e5)) {
        fogR = fogT > fogR ? fogR + dt * 46 : fogT;
        if (fogR > 128) fogR = fogT = 1e6;
        build();
      }
      const g = ground();
      if (!ballAt) ballAt = g;
      const k = Math.min(1, dt * 7);
      ballAt.x = lerp(ballAt.x, g.x, k);
      ballAt.z = lerp(ballAt.z, g.z, k);
      // the ball stays on the ground while it moves
      const { lo, hi, h } = K();
      const a = (ballAt.x / SIZE + 0.5) * (hi - lo) + lo, b = S.kind === 'curve' ? S.b : (-ballAt.z / SIZE + 0.5) * (hi - lo) + lo;
      const gy = E(a, b) * h + 1.7;
      ballAt.y = S.soft === Infinity && S.kind === 'xor' ? lerp(ballAt.y, gy, Math.min(1, dt * 14)) : gy;
      ball.position.copy(ballAt);
      const [p, q] = slope(), len = Math.hypot(p, q);
      arrow.visible = S.arrow && len > 0.02;
      if (arrow.visible) {
        const L = Math.min(15, 4 + len * 2.4), dir = V(-p, -(p * p + q * q) * (h / (SIZE / (hi - lo))), q).normalize();
        arrow.position.copy(ballAt);
        arrow.quaternion.setFromUnitVectors(V(0, 1, 0), dir);
        arrow.children[0].scale.y = L;
        head.position.y = L;
      }
    },
  };
}
