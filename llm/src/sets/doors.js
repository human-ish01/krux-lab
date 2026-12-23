// A room for every number of knobs. Each knob is one door, and a coin decides if it's open.
// You're only trapped if every single door is shut.

import * as THREE from 'three';
import { add, INK, lerp, M, TEAL, V } from '../kit.js';

const MOST = 40;
export function doorsSet(scene, { changed }) {
  const G = new THREE.Group();
  scene.add(G);
  const disc = add(G, new THREE.CylinderGeometry(1, 1, 1.2, 80), M({ color: 0xffffff, roughness: 0.7 }), 0, -0.6, 0);
  const ball = add(G, new THREE.SphereGeometry(2, 32, 24), M({ color: INK, roughness: 0.2, metalness: 0.2 }), 0, 2, 0);
  const frame = M({ color: 0xe4e4e7, roughness: 0.6 }), leafMat = M({ color: 0x52525b, roughness: 0.55 }), knob = M({ color: 0xd6a94a, metalness: 0.8, roughness: 0.25 });
  const doors = Array.from({ length: MOST }, () => {
    const g = new THREE.Group();
    G.add(g);
    for (const x of [-3.5, 3.5]) add(g, new THREE.BoxGeometry(0.9, 13, 1.2), frame, x, 6.5, 0);
    add(g, new THREE.BoxGeometry(7.9, 0.9, 1.2), frame, 0, 13.4, 0);
    const hinge = new THREE.Group();
    hinge.position.set(-3.05, 0, 0);
    g.add(hinge);
    add(hinge, new THREE.BoxGeometry(6.1, 12.8, 0.5), leafMat, 3.05, 6.45, 0);
    for (const z of [-0.5, 0.5]) add(hinge, new THREE.SphereGeometry(0.42, 14, 10), knob, 5.3, 6.2, z);
    // What waits outside an open door.
    const way = add(g, new THREE.PlaneGeometry(6.1, 12.8), new THREE.MeshBasicMaterial({ color: 0x2dd4bf, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, toneMapped: false }), 0, 6.45, -0.1, false);
    const spill = add(g, new THREE.PlaneGeometry(6.1, 9).rotateX(-Math.PI / 2).translate(0, 0.08, 4.6), new THREE.MeshBasicMaterial({ color: 0x2dd4bf, transparent: true, opacity: 0, depthWrite: false }), 0, 0, 0, false);
    return { g, hinge, way, spill, open: false, a: 0, s: 0 };
  });
  const S = { n: 1, open: 0, flips: 0, trapped: true, tries: 0, stuck: 0 };
  let R = 14, wait = 0;
  const radius = (n) => Math.max(14, (n * 9.4) / (2 * Math.PI) + 5);
  const count = () => {
    S.open = doors.slice(0, S.n).filter((d) => d.open).length;
    S.trapped = !S.open;
  };
  const api = {
    G,
    near: 1,
    far: 700,
    tags: [['you', () => V(0, 6, 0), 'you']],
    shots: {
      room: () => ({ t: V(0, 5, 0), p: V(-radius(S.n) * 0.75, 19 + radius(S.n) * 1.1, radius(S.n) * 2.1 + 26), fit: radius(S.n) * 2 + 18 }),
    },
    get s() {
      return S;
    },
    set(n, o = {}) {
      Object.assign(S, { n, flips: 0, tries: 0, stuck: 0 }, o);
      doors.forEach((d) => (d.open = false));
      count();
      changed();
    },
    // One coin for each door.
    flip() {
      doors.slice(0, S.n).forEach((d) => (d.open = Math.random() < 0.5));
      count();
      S.flips++;
      S.tries++;
      if (S.trapped) S.stuck++;
      wait = 0;
      changed();
    },
    // A thousand rooms like this one.
    many(k = 1000) {
      for (let j = 0; j < k; j++) {
        let out = false;
        for (let d = 0; d < S.n && !out; d++) out = Math.random() < 0.5;
        S.tries++;
        if (!out) S.stuck++;
      }
    },
    snap() {
      R = radius(S.n);
      doors.forEach((d, k) => ((d.s = k < S.n ? 1 : 0), (d.a = d.open ? 1 : 0)));
    },
    tick(dt, reduce) {
      const k = reduce ? 1 : Math.min(1, dt * 5);
      wait += dt;
      R = lerp(R, radius(S.n), k);
      disc.scale.set(R + 3, 1, R + 3);
      doors.forEach((d, j) => {
        d.s = lerp(d.s, j < S.n ? 1 : 0, k);
        d.g.visible = d.s > 0.02;
        const a = Math.PI + (j / S.n) * Math.PI * 2;
        d.g.position.set(Math.sin(a) * R, 0, Math.cos(a) * R);
        d.g.rotation.y = a + Math.PI;
        d.g.scale.setScalar(Math.max(0.001, d.s));
        if (wait > j * (0.5 / S.n)) d.a = lerp(d.a, d.open ? 1 : 0, k);
        d.hinge.rotation.y = d.a * 1.75;
        d.way.material.opacity = d.a * 0.5;
        d.spill.material.opacity = d.a * 0.3;
      });
      ball.material.color.setHex(S.flips && S.trapped ? 0xdc2626 : S.flips ? TEAL : INK);
    },
  };
  api.set(1);
  return api;
}
