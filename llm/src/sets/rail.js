// One rock, three travellers. The train can only go forward or back. You can also go left or
// right. The bird can also go up. The rock is the same rock every time.

import * as THREE from 'three';
import { add, INK, lerp, M, TEAL, V } from '../kit.js';

export function railSet(scene, { changed }) {
  const G = new THREE.Group();
  scene.add(G);
  const L = 104, R = 25, ROCK = 6, END = 42, FROM = -38;
  add(G, new THREE.BoxGeometry(L + 6, 2, 46), M({ color: 0xdfe9df, roughness: 0.95 }), 0, -1.7, 0);
  add(G, new THREE.BoxGeometry(L, 0.6, 9), M({ color: 0xc9c5bd, roughness: 1 }), 0, -0.5, 0);
  for (let x = -L / 2 + 2; x < L / 2; x += 3.2) add(G, new THREE.BoxGeometry(1.1, 0.5, 7.6), M({ color: 0x7c5a3c, roughness: 0.9 }), x, 0, 0);
  for (const z of [-2.3, 2.3]) add(G, new THREE.BoxGeometry(L, 0.6, 0.5), M({ color: 0x71717a, metalness: 0.7, roughness: 0.35 }), 0, 0.5, z);
  // the rock
  const stone = new THREE.IcosahedronGeometry(6.4, 1), p = stone.attributes.position;
  for (let k = 0; k < p.count; k++) {
    const v = V(p.getX(k), p.getY(k), p.getZ(k)), n = 1 + 0.16 * Math.sin(v.x * 1.3 + v.y * 2.1) * Math.cos(v.z * 1.7);
    p.setXYZ(k, v.x * n, v.y * n * 0.86, v.z * n * 0.92);
  }
  stone.computeVertexNormals();
  add(G, stone, M({ color: 0x8d8a86, roughness: 0.95, flatShading: true }), ROCK, 3.4, 0);
  // the way out
  add(G, new THREE.CylinderGeometry(0.25, 0.25, 13, 12), M({ color: INK }), END + 5, 6, 0);
  add(G, new THREE.ConeGeometry(2.3, 5.4, 4), M({ color: TEAL }), END + 7.6, 10.8, 0).rotation.z = -Math.PI / 2;

  const train = new THREE.Group(), red = M({ color: 0xdc2626, roughness: 0.4 }), black = M({ color: INK, roughness: 0.5 }), brass = M({ color: 0xd6a94a, metalness: 0.7, roughness: 0.3 });
  G.add(train);
  add(train, new THREE.CylinderGeometry(2.7, 2.7, 9, 30).rotateZ(Math.PI / 2), red, 1.5, 4.6, 0);
  add(train, new THREE.BoxGeometry(5.6, 7.4, 6.2), red, -5, 5.2, 0);
  add(train, new THREE.BoxGeometry(6.6, 0.8, 7.2), black, -5, 9.2, 0);
  for (const z of [-3.15, 3.15]) add(train, new THREE.BoxGeometry(2.8, 2.6, 0.1), M({ color: 0xbfe3f2, roughness: 0.1 }), -5, 6.6, z);
  add(train, new THREE.CylinderGeometry(0.8, 1.15, 3.6, 20), black, 4, 8.6, 0);
  add(train, new THREE.SphereGeometry(1, 20, 14), brass, 0.6, 7.6, 0);
  add(train, new THREE.CylinderGeometry(2.8, 2.8, 0.5, 30).rotateZ(Math.PI / 2), brass, 6.1, 4.6, 0);
  const wheels = [];
  for (const x of [-6.4, -2.6, 1.2, 4.8])
    for (const z of [-2.6, 2.6]) {
      const w = add(train, new THREE.CylinderGeometry(1.5, 1.5, 0.6, 22).rotateX(Math.PI / 2), black, x, 1.9, z);
      add(w, new THREE.BoxGeometry(2.4, 0.3, 0.7), brass, 0, 0, 0);
      wheels.push(w);
    }

  const you = new THREE.Group(), legs = [];
  G.add(you);
  for (const z of [-0.6, 0.6]) legs.push(add(you, new THREE.CapsuleGeometry(0.42, 1.9, 4, 10).translate(0, -1.2, 0), black, 0, 2.6, z));
  add(you, new THREE.CapsuleGeometry(1.2, 1.9, 6, 18), M({ color: 0x2563eb, roughness: 0.6 }), 0, 4.6, 0);
  add(you, new THREE.SphereGeometry(1, 24, 18), M({ color: 0xd6a77a, roughness: 0.7 }), 0, 7.5, 0);
  add(you, new THREE.SphereGeometry(1.08, 24, 12, 0, 7, 0, 1.5), black, 0, 7.65, 0);

  const bird = new THREE.Group(), wings = [], down = M({ color: 0xf59e0b, roughness: 0.6, side: THREE.DoubleSide });
  G.add(bird);
  bird.scale.setScalar(1.7);
  add(bird, new THREE.SphereGeometry(1.3, 22, 16).scale(1.7, 0.9, 0.9), down);
  add(bird, new THREE.SphereGeometry(0.85, 18, 14), down, 2.2, 0.7, 0);
  add(bird, new THREE.ConeGeometry(0.3, 1.1, 10).rotateZ(-Math.PI / 2), M({ color: INK }), 3.4, 0.6, 0);
  add(bird, new THREE.ConeGeometry(0.9, 2.2, 4).rotateZ(Math.PI / 2), down, -2.7, 0.1, 0);
  for (const s of [-1, 1]) {
    const g = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array([1, 0, 0, -1.2, 0, 0, -0.9, 0, 5 * s]), 3));
    g.computeVertexNormals();
    wings.push([add(bird, g, down, 0, 0.5, 0), s]);
  }

  const S = { who: 'train', busy: false, stuck: false, done: {} };
  let t = 0;
  // Where each of them is at a share k of the way.
  const WAY = {
    train: (k) => {
      // Runs into the rock, bounces, tries again, gives up.
      const x = [[0, FROM], [0.42, ROCK - 14], [0.5, ROCK - 19], [0.66, ROCK - 14], [0.72, ROCK - 17], [0.86, ROCK - 14], [1, ROCK - 14.5]];
      for (let j = 1; j < x.length; j++) if (k <= x[j][0]) return [lerp(x[j - 1][1], x[j][1], (k - x[j - 1][0]) / (x[j][0] - x[j - 1][0])), 0, 0];
      return [ROCK - 14.5, 0, 0];
    },
    you: (k) => {
      const x = lerp(FROM, END, k), d = (x - ROCK) / 15;
      return [x, 0, Math.abs(d) < 1 ? (0.5 + 0.5 * Math.cos(d * Math.PI)) * 12 : 0];
    },
    bird: (k) => {
      const x = lerp(FROM, END, k), d = (x - ROCK) / 26;
      return [x, 11 + (Math.abs(d) < 1 ? (0.5 + 0.5 * Math.cos(d * Math.PI)) * 9 : 0), 0];
    },
  };
  const api = {
    G,
    near: 1,
    far: 500,
    tags: [],
    shots: {
      wide: () => ({ t: V(2, 5, 0), p: V(-14, 42, 88), fit: 108 }),
      high: () => ({ t: V(2, 4, 0), p: V(-14, 66, 62), fit: 104 }),
    },
    get s() {
      return S;
    },
    put(who, done = {}) {
      Object.assign(S, { who, busy: false, stuck: false, done });
      t = 0;
    },
    go(who, now = false) {
      S.who = who;
      S.busy = !now;
      S.stuck = false;
      t = now ? 1 : 0;
      if (now) S.done[who] = true;
      changed();
    },
    snap() {
      if (S.busy) (t = 1), (S.busy = false), (S.done[S.who] = true);
    },
    tick(dt, reduce) {
      const was = t;
      if (S.busy) {
        t = reduce ? 1 : Math.min(1, t + dt / (S.who === 'train' ? 3.4 : 3.8));
        if (S.who === 'train') S.stuck = t > 0.42;
        if (t >= 1) {
          S.busy = false;
          S.done[S.who] = true;
          changed();
        }
      }
      const [x, y, z] = WAY[S.who](t), [x0, , z0] = WAY[S.who](Math.max(0, t - 0.01)), now = performance.now() / 1000;
      train.visible = S.who === 'train';
      you.visible = S.who === 'you';
      bird.visible = S.who === 'bird';
      const o = { train, you, bird }[S.who];
      o.position.set(x, y + (S.who === 'bird' ? Math.sin(now * 3) * 0.5 : 0.7), z);
      if (S.who === 'you') {
        o.rotation.y = S.busy ? -Math.atan2(z - z0, x - x0) : 0;
        legs.forEach((l, k) => (l.rotation.z = S.busy ? Math.sin(t * 52 + k * Math.PI) * 0.6 : 0));
      }
      if (S.who === 'bird') wings.forEach(([w, s]) => (w.rotation.x = -s * (0.2 + Math.sin(now * 11) * 0.6)));
      if (S.who === 'train' && t !== was) wheels.forEach((w) => (w.rotation.z -= (x - x0) * 0.22));
    },
  };
  return api;
}
