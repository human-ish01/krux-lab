// One thing, two shadows. The shadows are not drawn by hand: each one is the thing itself,
// pressed flat against a wall, so when it turns they turn with it.

import * as THREE from 'three';
import { add, lerp, M, TEAL, V } from '../kit.js';

const DARK = new THREE.Color(0x3f3f46), PALE = new THREE.Color(0xd4d4d8);

export function shadowSet(scene, { changed }) {
  const G = new THREE.Group();
  scene.add(G);
  const W = 46, wall = M({ color: 0xf4f4f5, roughness: 0.9 });
  add(G, new THREE.BoxGeometry(W, 1, W), M({ color: 0xe9e9ec, roughness: 0.85 }), 0, -0.5, 0);
  add(G, new THREE.BoxGeometry(W, W * 0.76, 1), wall, 0, W * 0.38, -W / 2);
  add(G, new THREE.BoxGeometry(1, W * 0.76, W), wall, -W / 2, W * 0.38, 0);

  // A can. It lies with its round end facing the back wall.
  const can = (skin, end, rim) => {
    const g = new THREE.Group();
    add(g, new THREE.CylinderGeometry(6, 6, 15, 56, 1, true), skin);
    for (const y of [-7.5, 7.5]) {
      add(g, new THREE.CylinderGeometry(5.6, 5.6, 0.12, 56), end, 0, y * 0.985, 0);
      if (rim) add(g, new THREE.TorusGeometry(5.9, 0.24, 12, 56), rim, 0, y, 0).rotation.x = Math.PI / 2;
    }
    if (rim) add(g, new THREE.CylinderGeometry(6.06, 6.06, 6.4, 56, 1, true), M({ color: 0xffffff, roughness: 0.4 }));
    g.rotation.x = Math.PI / 2;
    const turn = new THREE.Group();
    turn.add(g);
    return turn;
  };
  const tin = M({ color: 0xd9dce1, metalness: 0.75, roughness: 0.25 });
  const real = can(M({ color: TEAL, roughness: 0.35, metalness: 0.15, side: THREE.DoubleSide }), tin, tin);
  real.position.y = 17;
  real.traverse((o) => (o.castShadow = false));
  G.add(real);
  const flat = (x, z, axis) => {
    const ink = new THREE.MeshBasicMaterial({ color: DARK, side: THREE.DoubleSide }), g = can(ink, ink), hold = new THREE.Group();
    g.traverse((o) => (o.castShadow = o.receiveShadow = false));
    hold.add(g);
    hold.position.set(x, 17, z);
    hold.scale[axis] = 0.0004;
    G.add(hold);
    return { g, ink };
  };
  const back = flat(0, -W / 2 + 0.56, 'z'), side = flat(-W / 2 + 0.56, 0, 'x');
  const lamp = (x, z) => {
    const g = new THREE.Group();
    g.position.set(x, 17, z);
    G.add(g);
    add(g, new THREE.CylinderGeometry(1.6, 3.2, 5, 32, 1, true), M({ color: 0x27272a, roughness: 0.5, side: THREE.DoubleSide }), 0, 0, 0).rotation.set(z ? -Math.PI / 2 : 0, 0, x ? Math.PI / 2 : 0);
    add(g, new THREE.SphereGeometry(1.5, 20, 14), new THREE.MeshBasicMaterial({ color: 0xfff3c4 }), 0, 0, 0, false);
    add(g, new THREE.CylinderGeometry(0.3, 0.3, 16, 10), M({ color: 0x52525b }), 0, -9, 0);
    return g;
  };
  lamp(0, 27);
  const second = lamp(27, 0);

  const S = { open: false, both: false, turn: 0, turned: 0 };
  let o = 1, b = 0, turn = 0;
  const api = {
    G,
    near: 1,
    far: 500,
    tags: [
      ['shadow 1', () => V(0, 30, -W / 2 + 1), 'one'],
      ['shadow 2', () => (S.both ? V(-W / 2 + 1, 30, 0) : null), 'two'],
    ],
    shots: {
      one: () => ({ t: V(-1, 15, -10), p: V(24, 24, 58), fit: 54 }),
      both: () => ({ t: V(-4, 14, -4), p: V(50, 40, 56), fit: 66 }),
    },
    get s() {
      return S;
    },
    show(o2 = {}) {
      Object.assign(S, { open: false, both: false, turn: 0, turned: 0 }, o2);
      changed();
    },
    turn(v) {
      S.turn = v;
      S.turned++;
      changed();
    },
    snap() {
      o = S.open ? 0 : 1;
      b = S.both ? 1 : 0;
      turn = S.turn;
    },
    tick(dt, reduce) {
      const k = reduce ? 1 : Math.min(1, dt * 3.4);
      o = lerp(o, S.open ? 0 : 1, k);
      b = lerp(b, S.both ? 1 : 0, k);
      turn = lerp(turn, S.turn, reduce ? 1 : Math.min(1, dt * 9));
      // Until the reveal there is only the shadow. Then the thing itself comes down into the light.
      real.visible = o < 0.98;
      real.position.y = 17 + o * 34;
      for (const g of [real, back.g, side.g]) g.rotation.y = turn;
      side.g.parent.visible = b > 0.02;
      side.ink.color.lerpColors(PALE, DARK, b);
      second.visible = b > 0.05;
    },
  };
  return api;
}
