// Two of Tiny's knobs, seen from above. The red dial goes one way, the blue dial the other, and
// the height is how wrong Tiny is about Paris: every spot is worked out from the real knobs.
//
//   path()   the three turns the reader just made
//   cut(b)   the wall of glass that shows what the red dial sees while blue stands at b
//   slit()   only that one line, everything else in the dark
//   pins(n)  trying ten settings for each of n knobs

import * as THREE from 'three';
import { add, INK, lerp, M, TEAL, V } from '../kit.js';
import { BLUE, loss, PARIS, RED, turned } from '../tiny.js';
import { makeLand } from './land.js';

const SIZE = 62, SIDE = 73, HOT = 0xdc2626, COLD = 0x2563eb;
// Higher is more wrong. The far peaks are squeezed so the valley stays in the picture.
const high = (l) => 14 * (l < 1 ? l : 1 + Math.log(l));
const X = (r) => ((r - RED.lo) / (RED.hi - RED.lo) - 0.5) * SIZE, Z = (b) => (0.5 - (b - BLUE.lo) / (BLUE.hi - BLUE.lo)) * SIZE;
const toRed = (x) => RED.lo + (x / SIZE + 0.5) * (RED.hi - RED.lo);
const wrongAt = (r, b) => loss(turned(r, b), PARIS);
// Where a dial stops when only it may move.
export function lowest(of, other) {
  let best = [Infinity, 0];
  const d = of === 'red' ? RED : BLUE;
  for (let v = d.lo; v <= d.hi + 1e-9; v += 0.05) {
    const e = of === 'red' ? wrongAt(v, other) : wrongAt(other, v);
    if (e < best[0]) best = [e, v];
  }
  return best[1];
}

export function pairSet(scene, { changed }) {
  const G = new THREE.Group();
  scene.add(G);
  const land = makeLand(G, { size: SIZE, side: SIDE }), { H, count } = land;
  for (let k = 0; k < count; k++) H[k] = high(wrongAt(toRed(((k % SIDE) / (SIDE - 1) - 0.5) * SIZE), BLUE.hi - (((k / SIDE) | 0) / (SIDE - 1)) * (BLUE.hi - BLUE.lo)));
  land.paint();
  const floor = G.children[0];
  // A slit is two clipping planes, a hair apart.
  const near = new THREE.Plane(V(0, 0, -1), 0), far = new THREE.Plane(V(0, 0, 1), 0);
  const clipped = G.children.filter((o) => o !== floor).map((o) => o.material), wall = clipped[2];

  const bar = (color, x, z, turn) => {
    const m = add(G, new THREE.CylinderGeometry(0.42, 0.42, SIZE, 14), M({ color, roughness: 0.4 }), x, 0.2, z);
    m.rotation[turn] = Math.PI / 2;
    return m;
  };
  const bars = [bar(HOT, 0, SIZE / 2 + 2.6, 'z'), bar(COLD, -SIZE / 2 - 2.6, 0, 'x')];

  const line = (color, r = 0.3) => {
    const m = new THREE.Mesh(new THREE.BufferGeometry(), M({ color, roughness: 0.4, emissive: color, emissiveIntensity: 0.5 }));
    m.castShadow = false;
    m.frustumCulled = false;
    G.add(m);
    return (pts) => {
      m.geometry.dispose();
      m.visible = pts.length > 1;
      if (m.visible) m.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'centripetal'), pts.length * 2, r, 8);
    };
  };
  const curve = line(HOT, 0.42), track = line(INK, 0.4);
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(SIZE, 34).translate(0, 17, 0), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.2, roughness: 0.1, side: THREE.DoubleSide, depthWrite: false }));
  pane.renderOrder = 2;
  G.add(pane);
  const ball = add(G, new THREE.SphereGeometry(1.5, 30, 22), M({ color: INK, roughness: 0.2, metalness: 0.2 }));
  const flag = new THREE.Group();
  G.add(flag);
  add(flag, new THREE.CylinderGeometry(0.16, 0.16, 9, 10), M({ color: INK }), 0, 4.5, 0);
  add(flag, new THREE.ConeGeometry(1.4, 3.4, 4), M({ color: TEAL }), 1.6, 7.8, 0).rotation.z = -Math.PI / 2;
  const PINS = 1000, pins = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 10), M({ color: INK, roughness: 0.35 }), PINS);
  pins.frustumCulled = false;
  pins.castShadow = true;
  G.add(pins);

  const y = (r, b) => land.at(X(r), Z(b));
  const stops = [[0, 0]];
  stops.push([lowest('red', 0), 0]);
  stops.push([stops[1][0], lowest('blue', stops[1][0])]);
  stops.push([lowest('red', stops[2][1]), stops[2][1]]);
  let goal = [0, 0, Infinity];
  for (let r = RED.lo; r <= RED.hi; r += 0.05) for (let b = BLUE.lo; b <= BLUE.hi; b += 0.05) if (wrongAt(r, b) < goal[2]) goal = [r, b, wrongAt(r, b)];
  flag.position.set(X(goal[0]), y(goal[0], goal[1]), Z(goal[1]));

  const S = { blue: 0, red: stops[1][0], slit: false, turned: 0, pins: 0, path: false };
  let off = 0, grow = 0;
  const redraw = () => {
    const pts = [];
    for (let k = 0; k <= 72; k++) {
      const x = (k / 72 - 0.5) * (SIZE - 0.6);
      pts.push(V(x, land.at(x, Z(S.blue)) + 0.25, Z(S.blue)));
    }
    curve(pts);
    pane.position.z = Z(S.blue);
    near.constant = Z(S.blue) + 0.9 - off;
    far.constant = -(Z(S.blue) - 0.9 - off);
  };
  const settle = () => {
    // On one line the ball only knows left and right.
    for (let k = 0; k < 200; k++) {
      const d = 0.04, here = y(S.red, S.blue), l = y(S.red - d, S.blue), r = y(S.red + d, S.blue);
      if (l < here && l <= r) S.red -= d;
      else if (r < here) S.red += d;
      else break;
    }
  };
  const m4 = new THREE.Matrix4(), hide = new THREE.Matrix4().makeScale(0, 0, 0);
  function plant() {
    const n = S.pins, live = n ? 10 ** n : 0;
    for (let k = 0; k < PINS; k++) {
      if (k >= live) {
        pins.setMatrixAt(k, hide);
        continue;
      }
      const i = k % 10, j = ((k / 10) | 0) % 10, h = (k / 100) | 0, x = (i / 9 - 0.5) * (SIZE - 6), z = n < 2 ? Z(0) : (0.5 - j / 9) * (SIZE - 6);
      const s = Math.min(1, Math.max(0, grow * (n === 3 ? 16 : 14) - (n === 1 ? i : n === 2 ? j : h)));
      const up = n < 3 ? land.at(x, z) + 1 : 3 + h * 6.6;
      m4.makeScale(s * 0.95, s * 0.95, s * 0.95).setPosition(x, up + (1 - s) * 8, z);
      pins.setMatrixAt(k, m4);
    }
    pins.instanceMatrix.needsUpdate = true;
  }

  const api = {
    G,
    near: 1,
    far: 600,
    tags: [
      ['red dial', () => (S.pins < 3 ? V(SIZE / 2 - 8, 1, SIZE / 2 + 4) : null), 'red'],
      ['blue dial', () => (!S.slit && S.pins < 3 ? V(-SIZE / 2 - 4, 1, -SIZE / 2 + 8) : null), 'blue'],
      ['the real bottom', () => (flag.visible ? flag.position.clone().setY(flag.position.y + 12) : null), 'goal'],
      ['higher = more wrong', () => (S.slit || S.pins > 2 ? null : V(SIZE / 2, 38, -SIZE / 2)), 'err'],
    ],
    shots: {
      top: () => ({ t: V(0, 4, 0), p: V(-22, 88, 52), fit: 96 }),
      wide: () => ({ t: V(0, 10, 0), p: V(-46, 58, 92), fit: 100 }),
      low: () => ({ t: V(0, 9, 2), p: V(-38, 40, 84), fit: 100 }),
      slit: () => ({ t: V(0, 9, 0), p: V(0, 11, 88), fit: 70 }),
      cube: () => ({ t: V(0, 27, 0), p: V(-66, 70, 130), fit: 112 }),
    },
    get s() {
      return S;
    },
    get stops() {
      return stops;
    },
    get wrong() {
      return wrongAt(S.red, S.blue);
    },
    // Bare land, everything else put away.
    plain() {
      Object.assign(S, { slit: false, pins: 0, path: false, blue: 0, red: 0 });
      grow = 0;
      plant();
      redraw();
    },
    path() {
      api.plain();
      S.path = true;
      const pts = [];
      stops.slice(1).forEach(([r, b], k) => {
        const [r0, b0] = stops[k];
        for (let j = k ? 1 : 0; j <= 12; j++) pts.push(V(X(lerp(r0, r, j / 12)), y(lerp(r0, r, j / 12), lerp(b0, b, j / 12)) + 0.5, Z(lerp(b0, b, j / 12))));
      });
      track(pts);
      [S.red, S.blue] = stops[3];
      redraw();
    },
    cut(b) {
      S.path = false;
      S.pins = 0;
      S.blue = Math.max(BLUE.lo, Math.min(BLUE.hi, b));
      S.turned++;
      settle();
      redraw();
      changed();
    },
    slit(on = true) {
      if (on && !S.slit) {
        api.plain();
        S.red = stops[1][0];
        S.blue = 0;
        settle();
      }
      S.slit = on;
      S.turned = 0;
      redraw();
    },
    pins(n) {
      api.plain();
      S.pins = n;
      grow = 0;
    },
    snap() {
      grow = 1;
      off = S.slit ? Z(S.blue) : 0;
      plant();
      redraw();
    },
    tick(dt, reduce) {
      // Behind the slit the picture stays put, so all you see is the line moving.
      const want = S.slit ? Z(S.blue) : 0;
      off = S.slit || reduce ? want : lerp(off, want, Math.min(1, dt * 2.6));
      if (Math.abs(G.position.z + off) > 1e-3) (G.position.z = -off), redraw();
      const glass = S.path || S.pins ? 0 : 1;
      pane.visible = glass && !S.slit;
      for (const m of clipped) m.clippingPlanes = S.slit ? [near, far] : null;
      floor.visible = !S.slit && S.pins < 3;
      clipped.forEach((m) => (m.visible = S.pins < 3));
      if (S.slit) wall.visible = false;
      bars.forEach((b) => (b.visible = !S.slit && S.pins < 3));
      if (!glass) curve([]);
      if (!S.path) track([]);
      ball.visible = !S.pins;
      ball.position.set(X(S.red), y(S.red, S.blue) + 1.6, Z(S.blue));
      flag.visible = !S.slit && !S.pins;
      if (S.pins && grow < 1) (grow = reduce ? 1 : Math.min(1, grow + dt / 1.6)), plant();
    },
  };
  api.plain();
  return api;
}
