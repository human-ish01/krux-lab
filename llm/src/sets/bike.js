// A bicycle on a wet road at night. One turn of the pedal, times the gear, times the wheel: that is
// how far you go. Nothing is faked: 48 teeth in front, 24, 16 or 12 behind, a wheel that is 2 metres round.
//
//   turn(n)     n turns of the pedal        gear(teeth)   24, 16 or 12 teeth at the back
//   glow(k)     light the links of the reasoning: 0 none, 1 road and wheel, 2 the gears, 3 the pedal

import * as THREE from 'three';
import { add, lerp, rng, tex, V } from '../kit.js';
import { halo, soft } from './wild/look.js';
import { unpack } from './wild/pack.js';
import { dark, NOISE } from './stage.js';

let got;
export const loadBike = () => (got ||= import('./bike/data.js').then((d) => unpack(d.default)));
const S10 = 10, TEETH = 48, ROUND = 2;
export const GEARS = [24, 16, 12];
const MONO = '"Geist Mono", ui-monospace, monospace';

export function bikeSet(scene, { changed }) {
  dark(scene);
  scene.background = new THREE.Color(0x04060c);
  scene.fog = new THREE.FogExp2(0x070b16, 0.011);
  scene.environmentIntensity = 0.55;
  const G = new THREE.Group(), S = { turns: 0, teeth: 16, busy: false, glow: 0, gone: 0 };
  scene.add(G);
  const key = new THREE.DirectionalLight(0xffd7a3, 2.3), rim = new THREE.DirectionalLight(0x7fb0ff, 2.6), front = new THREE.PointLight(0xfff0d2, 60, 60, 1.5);
  key.position.set(-24, 40, 34);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -14, right: 14, top: 14, bottom: -6, near: 5, far: 110 });
  key.shadow.bias = -0.0006;
  key.shadow.radius = 5;
  rim.position.set(30, 22, -40);
  front.position.set(10.5, 6.6, 0);
  scene.add(key, rim, front);
  let t = 0, from = 0, to = 0, k = 1, len = 1, at = 0, rear = 0, dist = 0, parts = null, links = null, sprocket = GEARS.indexOf(16), slide = 0, lit = [0, 0, 0];

  // ---------- the road ----------
  const U = { uX: { value: 0 }, uT: { value: 0 } };
  const road = new THREE.MeshStandardMaterial({ color: 0x23262c, roughness: 0.5, metalness: 0, envMapIntensity: 0.35 });
  road.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW3;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW3 = (modelMatrix * vec4(transformed, 1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform float uX; varying vec3 vW3; ${NOISE}`)
      .replace('#include <roughnessmap_fragment>', `vec3 q3 = vec3(vW3.x + uX, 0., vW3.z); float wet = smoothstep(.44, .60, sF(q3 * vec3(.10, 1., .22))), grit = sN(q3 * 11.) * .6 + sN(q3 * 27.) * .4;
        diffuseColor.rgb *= mix(.75 + .6 * grit, .32, wet); float roughnessFactor = mix(.86, .07, wet);`)
      .replace('#include <normal_fragment_maps>', `{ float e = .03, a = sN(q3 * 11.), bx = sN((q3 + vec3(e, 0, 0)) * 11.) - a, bz = sN((q3 + vec3(0, 0, e)) * 11.) - a; float f = 1. / (1. + .012 * dot(vViewPosition, vViewPosition)); normal = normalize(normal + (viewMatrix * vec4(vec3(-bx, 0., -bz) / e * .055 * (1. - wet) * f, 0.)).xyz); }`);
  };
  const ground = add(G, new THREE.PlaneGeometry(420, 260).rotateX(-Math.PI / 2), road, 0, 0, 0, false);
  // Paint on the road: a line for every metre, with its number.
  const paint = Array.from({ length: 26 }, (_, n) => tex(256, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.fillStyle = '#e9e6da';
    g.textAlign = 'center';
    g.font = `700 150px ${MONO}`;
    g.fillText(n, w / 2, 176);
    g.globalCompositeOperation = 'destination-out';
    const r = rng(n + 3);
    for (let j = 0; j < 260; j++) (g.fillStyle = `rgba(0,0,0,${r() * 0.55})`), g.fillRect(r() * w, r() * h, 1 + r() * 9, 1 + r() * 5);
  }));
  const pm = () => new THREE.MeshStandardMaterial({ color: 0xe9e6da, roughness: 0.7, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const marks = Array.from({ length: 11 }, () => {
    const g = new THREE.Group(), bar = add(g, new THREE.PlaneGeometry(0.42, 3.4).rotateX(-Math.PI / 2), pm(), 0, 0.012, 2.1, false), n = add(g, new THREE.PlaneGeometry(2.4, 2.4).rotateX(-Math.PI / 2), pm(), 0, 0.014, 4.9, false);
    bar.material.opacity = 0.85;
    G.add(g);
    return { g, n, was: null };
  });
  const side = add(G, new THREE.PlaneGeometry(420, 0.55).rotateX(-Math.PI / 2), pm(), 0, 0.012, -7, false);
  side.material.opacity = 0.6;

  // ---------- the street behind, out of focus ----------
  const disc = soft([[0, 0.75], [0.72, 0.62], [0.84, 0.95], [0.93, 0.7], [1, 0]]), r = rng(15), far = [];
  for (let j = 0; j < 120; j++) {
    const z = -34 - r() * 90, low = r() < 0.6, m = new THREE.SpriteMaterial({ map: disc, color: [0xffb45e, 0xffd49a, 0xff7847, 0x7fb4ff, 0xff4d4d, 0x9fe0c8][(r() ** 1.6 * 6) | 0], blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0.10 + r() * 0.30, fog: false });
    const s = new THREE.Sprite(m), x = (r() - 0.5) * 300, y = low ? 2 + r() * 7 : 8 + r() * 34;
    s.scale.setScalar((1.8 + r() * 3.4) * (1 + -z / 90));
    s.position.set(x, y, z);
    G.add(s);
    far.push({ s, x, deep: -z });
    // and its light in the wet road
    const q = new THREE.Sprite(m.clone());
    q.material.opacity *= 0.32;
    q.scale.set(s.scale.x * 0.9, s.scale.x * 3.4, 1);
    q.position.set(x, -y * 0.55 - 2, z);
    G.add(q);
    far.push({ s: q, x, deep: -z });
  }
  ground.material.transparent = true;
  ground.material.opacity = 0.90;

  const bike = new THREE.Group();
  bike.scale.setScalar(S10);
  G.add(bike);
  const hot = [0xffb020, 0x2dd4bf, 0xff5c4d].map((c) => new THREE.Color(c));
  const skins = {};
  function skin(name) {
    const m = (skins[name] = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 1, metalness: 0, clearcoat: name === 'frame' ? 0.6 : 0, clearcoatRoughness: 0.08, side: THREE.DoubleSide, emissive: 0x000000 }));
    m.onBeforeCompile = (s) => (s.fragmentShader = s.fragmentShader.replace('#include <roughnessmap_fragment>', 'float q8 = floor(vColor.a * 255. + .5), roughnessFactor = max(.06, floor(q8 / 16.) / 15.); diffuseColor.a = 1.;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = mod(q8, 16.) / 15.;'));
    return m;
  }
  // The chain's path: round the big ring, along, round the little one, and back.
  const PITCH = 0.0127;
  function path(teeth, d) {
    const R1 = TEETH * d.tooth, R2 = teeth * d.tooth, [x1, y1] = d.bb, [x2, y2] = d.ra, L = Math.hypot(x1 - x2, y1 - y2), base = Math.atan2(y1 - y2, x1 - x2), a = Math.asin((R1 - R2) / L), up = base + Math.PI / 2 + a, dn = base - Math.PI / 2 - a, T = Math.sqrt(L * L - (R1 - R2) ** 2);
    // Along the top from the little one to the ring, round its front, back along the bottom, round the back.
    const w1 = Math.PI + 2 * a, w2 = Math.PI - 2 * a, segs = [T, R1 * w1, T, R2 * w2], total = segs.reduce((p, q) => p + q, 0);
    return {
      total,
      at(s) {
        s = ((s % total) + total) % total;
        if (s < T) {
          const q = s / T, ax = x2 + R2 * Math.cos(up), ay = y2 + R2 * Math.sin(up), bx = x1 + R1 * Math.cos(up), by = y1 + R1 * Math.sin(up);
          return [lerp(ax, bx, q), lerp(ay, by, q), Math.atan2(by - ay, bx - ax)];
        }
        s -= T;
        if (s < R1 * w1) {
          const g = up - s / R1;
          return [x1 + R1 * Math.cos(g), y1 + R1 * Math.sin(g), g - Math.PI / 2];
        }
        s -= R1 * w1;
        if (s < T) {
          const q = s / T, ax = x1 + R1 * Math.cos(dn), ay = y1 + R1 * Math.sin(dn), bx = x2 + R2 * Math.cos(dn), by = y2 + R2 * Math.sin(dn);
          return [lerp(ax, bx, q), lerp(ay, by, q) - 0.012 * Math.sin(q * Math.PI), Math.atan2(by - ay, bx - ax)];
        }
        s -= T;
        const g = dn - s / R2;
        return [x2 + R2 * Math.cos(g), y2 + R2 * Math.sin(g), g - Math.PI / 2];
      },
    };
  }
  let run = null, data = null;
  const dummy = new THREE.Object3D();
  const ready = loadBike().then((d) => {
    data = d;
    const make = (name, x = 0, y = 0, z = 0, mat = skin(name)) => {
      const m = add(bike, d.parts[name], mat, x, y, z);
      m.frustumCulled = false;
      return m;
    };
    parts = {
      frame: make('frame'), lens: make('lens', 0, 0, 0, new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 2.7, 1.9) })), tail: make('tail', 0, 0, 0, new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 0.12, 0.08) })),
      crank: make('crank', d.bb[0], d.bb[1]), p0: make('pedal0'), p1: make('pedal1'), gears: make('gears', d.ra[0], d.ra[1]), rear: make('rear', d.ra[0], d.ra[1]), front: make('front', d.fa[0], d.fa[1]),
    };
    links = new THREE.InstancedMesh(d.parts.link, skin('link'), 130);
    links.castShadow = true;
    links.frustumCulled = false;
    bike.add(links);
    const beam = halo(0xffe2b0, 7, 0.6), red = halo(0xff3020, 2.6, 0.7);
    beam.position.set(5.0, 7.0, 0);
    red.position.set(-7.75, 4.35, 0);
    G.add(beam, red);
    run = path(S.teeth, d);
    pose();
    changed();
  });
  function pose() {
    if (!parts) return;
    const a = -at * Math.PI * 2, c = data.crank;
    parts.crank.rotation.z = a;
    parts.p0.position.set(data.bb[0] + c * Math.cos(a), data.bb[1] + c * Math.sin(a), 0.072);
    parts.p1.position.set(data.bb[0] - c * Math.cos(a), data.bb[1] - c * Math.sin(a), -0.072);
    parts.gears.rotation.z = parts.rear.rotation.z = parts.front.rotation.z = -rear * Math.PI * 2;
    const n = Math.round(run.total / PITCH), z = -data.chain + 0.0055 * slide;
    links.count = n;
    for (let i = 0; i < n; i++) {
      const [x, y, g] = run.at((i / n) * run.total + at * TEETH * PITCH);
      dummy.position.set(x, y, z);
      dummy.rotation.set(0, 0, g);
      dummy.updateMatrix();
      links.setMatrixAt(i, dummy.matrix);
    }
    links.instanceMatrix.needsUpdate = true;
    U.uX.value = dist * S10;
    const first = Math.floor(dist) - 3;
    marks.forEach((m, j) => {
      const n2 = first + j;
      m.g.visible = n2 >= 0 && n2 < 26;
      m.g.position.x = (n2 - dist) * S10 + data.ra[0] * S10;
      if (m.was !== n2 && m.g.visible) (m.n.material.map = paint[n2]), (m.n.material.needsUpdate = true), (m.was = n2);
    });
    far.forEach((f) => (f.s.position.x = ((((f.x - (dist * S10) / (1 + f.deep / 26)) % 300) + 450) % 300) - 150));
  }
  const ratio = () => TEETH / S.teeth;
  const P = (x, y, z = 0.6) => V(x * S10, y * S10, z);
  const api = {
    G,
    full: true,
    near: 0.2,
    far: 420,
    ready,
    s: S,
    ratio,
    metres: ROUND,
    get matter() {
      return ratio() * ROUND;
    },
    get dist() {
      return dist;
    },
    tags: [
      ['1 turn', () => P(0.0, 0.10), 'pedal'],
      ...GEARS.map((g) => [`× ${TEETH / g}`, () => (S.teeth === g ? P(-0.425, 0.50) : null), 'gear']),
      [`× ${ROUND} metres`, () => P(-0.425, 0.70), 'wheel'],
      ...GEARS.map((g) => [`= ${(TEETH / g) * ROUND} metres`, () => (S.teeth === g ? P(0.05, -0.02, 4) : null), 'road']),
    ],
    shots: {
      wide: (a) => (a < 1 ? { t: V(0.6, 4.1, 0), p: V(4, 7.6, 34), fit: 17.5 } : { t: V(1.0, 4.0, 0), p: V(5.4, 6.6, 21.5) }),
      gears: (a) => (a < 1 ? { t: V(-1.6, 3.3, 0.3), p: V(-0.4, 5.2, 13), ms: 2200 } : { t: V(-1.3, 2.9, 0.4), p: V(-0.2, 4.3, 7.8), ms: 2200 }),
      road: (a) => (a < 1 ? { t: V(0, 1.4, 2), p: V(3, 11, 34), fit: 19, ms: 2200 } : { t: V(0.6, 1.4, 1.5), p: V(6, 8.6, 19), ms: 2200 }),
      low: (a) => (a < 1 ? { t: V(0, 3.6, 0), p: V(12, 2.3, 27), fit: 16, ms: 2400 } : { t: V(0.2, 3.3, 0), p: V(11.5, 1.6, 14.5), ms: 2400 }),
    },
    floor: () => 0.5,
    put({ teeth = 16, glow = 0 } = {}) {
      Object.assign(S, { teeth, glow, turns: 0, busy: false, gone: 0 });
      at = from = to = rear = dist = 0;
      k = 1;
      sprocket = slide = GEARS.indexOf(teeth);
      if (data) run = path(teeth, data);
      api.snap();
    },
    gear(teeth) {
      S.teeth = teeth;
      if (data) run = path(teeth, data);
    },
    turn(n = 1) {
      if (S.busy) return;
      from = at;
      to = at + n;
      k = 0;
      len = 1.5 + Math.abs(n) * 0.9;
      S.busy = true;
      S.turns += n;
      // Back at the start of the painted numbers when they run out.
      if (dist + n * ratio() * ROUND > 22) rear = dist = 0;
      S.gone = 0;
    },
    glow(n) {
      S.glow = n;
    },
    snap() {
      if (S.busy) go(1);
      slide = GEARS.indexOf(S.teeth);
      lit = lit.map((_, j) => +(S.glow > j));
      pose();
    },
    tick(dt, reduce) {
      t += dt;
      if (S.busy) go(Math.min(1, k + dt / (reduce ? 0.1 : len)));
      slide = lerp(slide, GEARS.indexOf(S.teeth), Math.min(1, dt * 5));
      lit = lit.map((v, j) => lerp(v, +(S.glow > j), Math.min(1, dt * 4)));
      if (parts) {
        const beat = 0.75 + 0.25 * Math.sin(t * 4);
        [['rear', 0], ['front', 0], ['gears', 1], ['link', 1], ['crank', 2]].forEach(([n, j]) => skins[n].emissive.copy(hot[j]).multiplyScalar(lit[j] * beat * 0.26));
        pose();
      }
    },
  };
  function go(q) {
    const e = (v) => (v < 0.5 ? 2 * v * v : 1 - (-2 * v + 2) ** 2 / 2), was = at;
    k = q;
    at = from + (to - from) * e(k);
    const d = at - was;
    rear += d * ratio();
    dist += d * ratio() * ROUND;
    S.gone += d * ratio() * ROUND;
    if (k >= 1) {
      S.busy = false;
      changed();
    }
  }
  api.put();
  return api;
}
