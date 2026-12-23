// Lost on a mountain at night. The hill is one small formula, HILL below, and the reader's Python
// walks on that very formula: what `height(east, north)` gives in the code is the ground here.
// The trees, cabins, mountains and the hiker were modelled in Blender: tools/forest/README.md.

import * as THREE from 'three';
import { add, lerp, M, rng, V } from '../kit.js';
import { halo, misty, MOON, soft, U as LOOK } from './wild/look.js';
import { unpack } from './wild/pack.js';
import { spruce } from './wild/trees.js';

export const HILL = '0.2 * (east - 2) ** 2 + 0.3 * (north + 1) ** 2 + 0.15 * (east - 2) * (north + 1)';
export const hill = (e, n) => 0.2 * (e - 2) ** 2 + 0.3 * (n + 1) ** 2 + 0.15 * (e - 2) * (n + 1);
export const START = [-3.4, 3], HOME = [2, -1];
const ARROW = 0.62, EDGE = 5.4, U = 12, UP = 4.4, HOT = 0xef4444, COLD = 0x60a5fa, TEAL = 0x2dd4bf, TALL = 4.4, BOX = EDGE * U;
const P = (e, n, up = 0) => V(e * U, hill(e, n) * UP + up, -n * U);
const small = matchMedia('(max-width: 760px), (pointer: coarse)').matches;
const step = (x, a, b) => ((x = Math.min(1, Math.max(0, (x - a) / (b - a)))), x * x * (3 - 2 * x));

// The heavy parts: fetched once, as early as anybody asks.
let parts;
export const loadForest = () =>
  (parts ||= import('./wild/data.js').then(async (d) => {
    const pic = (uri) => new Promise((ok, no) => {
      const i = new Image();
      i.onload = () => ok(i);
      i.onerror = no;
      i.src = uri;
    });
    const [needles, needlesN, mountains, glow] = await Promise.all([d.spruce, d.spruceN, d.mountains, d.glow].map(pic));
    return { hiker: unpack(d.hiker), village: unpack(d.village), needles, needlesN, mountains, glow };
  }));

// Smooth random hills, for everything beyond the part you can walk on.
const wave = (() => {
  const r = rng(5), p = Array.from({ length: 256 }, r), at = (x, y) => p[(((x & 15) << 4) | (y & 15)) & 255];
  return (x, y) => {
    const i = Math.floor(x), j = Math.floor(y), u = step(x - i, 0, 1), v = step(y - j, 0, 1);
    return lerp(lerp(at(i, j), at(i + 1, j), u), lerp(at(i, j + 1), at(i + 1, j + 1), u), v);
  };
})();
// The ground. Where you can walk it is exactly the formula, nothing added.
function land(x, z) {
  const e = x / U, n = -z / U, a = Math.max(-EDGE, Math.min(EDGE, e)), b = Math.max(-EDGE, Math.min(EDGE, n)), d = Math.hypot(e - a, n - b), h = hill(a, b) * UP;
  if (!d) return h;
  const k = 0.05, s = Math.max(0, (hill(a + ((e - a) / d) * k, b + ((n - b) / d) * k) - hill(a, b)) / k) * UP;
  return h + s * 0.8 * (1 - Math.exp(-d / 0.8)) - 1.1 * d + (wave(x / 34, z / 34) * 15 + wave(x / 13 + 7, z / 13) * 4 - 9) * step(d, 0, 2.2);
}
const lean = (e, n) => V(-(0.4 * (e - 2) + 0.15 * (n + 1)) * UP, U, (0.6 * (n + 1) + 0.15 * (e - 2)) * UP).normalize(); // straight up from the ground

// Fine grain for the snow: a tile that repeats without a seam.
function grain(size = 512) {
  const h = new Float32Array(size * size), r = rng(21);
  for (const [cells, amp] of [[4, 1], [8, 0.7], [16, 0.42], [32, 0.24], [64, 0.13], [128, 0.09], [256, 0.05]]) {
    const g = Float32Array.from({ length: cells * cells }, r), q = cells / size;
    for (let y = 0; y < size; y++) {
      const v = y * q, j = v | 0, fv = step(v - j, 0, 1), j1 = ((j + 1) % cells) * cells, j0 = j * cells;
      for (let x = 0; x < size; x++) {
        const u = x * q, i = u | 0, fu = step(u - i, 0, 1), i1 = (i + 1) % cells;
        h[y * size + x] += amp * lerp(lerp(g[j0 + i], g[j0 + i1], fu), lerp(g[j1 + i], g[j1 + i1], fu), fv);
      }
    }
  }
  const px = new Uint8Array(size * size * 4), w = size - 1;
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const k = y * size + x, dx = (h[y * size + ((x + 1) & w)] - h[y * size + ((x - 1) & w)]) * 5, dy = (h[((y + 1) & w) * size + x] - h[((y - 1) & w) * size + x]) * 5, l = 1 / Math.hypot(dx, dy, 1);
      px.set([(-dx * l * 0.5 + 0.5) * 255, (-dy * l * 0.5 + 0.5) * 255, (l * 0.5 + 0.5) * 255, h[k] * 90], k * 4);
    }
  const t = new THREE.DataTexture(px, size, size);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 8;
  t.needsUpdate = true;
  return t;
}

export function forestSet(scene, { changed }) {
  const G = new THREE.Group();
  scene.add(G);
  const [sky, sun] = scene.children.filter((o) => o.isLight);
  sky.intensity = 0.55;
  sky.color.set(0x8ba4d6);
  sky.groundColor.set(0x3a4668);
  sun.color.set(0xbcd0ff);
  sun.intensity = 1.35;
  sun.position.copy(MOON).multiplyScalar(170);
  Object.assign(sun.shadow.camera, { left: -88, right: 88, top: 88, bottom: -88, near: 20, far: 330 });
  sun.shadow.mapSize.set(small ? 2048 : 4096, small ? 2048 : 4096);
  sun.shadow.bias = -0.0009;
  sun.shadow.normalBias = 0.12;
  sun.shadow.autoUpdate = false;
  scene.environmentIntensity = 0;

  // ---------- snow ----------
  const shade = document.createElement('canvas'); // darker under the trees and along the walls
  shade.width = shade.height = 1024;
  const sg = shade.getContext('2d');
  sg.fillStyle = '#fff';
  sg.fillRect(0, 0, 1024, 1024);
  const shadeTex = new THREE.CanvasTexture(shade), dirt = (x, z, r, a) => {
    const k = 512 / BOX, X = 512 + x * k, Y = 512 + z * k, g = sg.createRadialGradient(X, Y, 0, X, Y, r * k);
    g.addColorStop(0, `rgba(20,24,34,${a})`);
    g.addColorStop(0.45, `rgba(20,24,34,${a * 0.6})`);
    g.addColorStop(1, 'rgba(20,24,34,0)');
    sg.fillStyle = g;
    sg.fillRect(X - r * k, Y - r * k, r * 2 * k, r * 2 * k);
  };
  const snowUni = { uShade: { value: shadeTex }, uGlow: { value: null }, uGrain: { value: grain() }, uVillage: { value: 1 } };
  const inner = 0.7, span = (k) => (Math.abs(k) < inner ? (k / inner) * BOX : Math.sign(k) * (BOX + ((Math.abs(k) - inner) / (1 - inner)) ** 1.7 * 215)), N = small ? 181 : 241;
  const geo = new THREE.PlaneGeometry(2, 2, N - 1, N - 1).rotateX(-Math.PI / 2), pos = geo.attributes.position;
  for (let k = 0; k < pos.count; k++) {
    const x = span(pos.getX(k)), z = span(pos.getZ(k));
    pos.setXYZ(k, x, land(x, z), z);
  }
  geo.computeVertexNormals();
  const snow = misty(new THREE.MeshStandardMaterial({ color: 0xe3eaf5, roughness: 0.82 }), {
    uniforms: snowUni,
    head: /* glsl */ `uniform sampler2D uShade, uGlow, uGrain; uniform float uVillage;
      float sn(vec2 p) { return texture2D(uGrain, p).a; }`,
    frag: /* glsl */ `{
      vec2 q = vW.xz / ${(BOX * 2).toFixed(1)} + .5;
      if (all(greaterThan(q, vec2(0.))) && all(lessThan(q, vec2(1.)))) diffuseColor.rgb *= texture2D(uShade, vec2(q.x, 1. - q.y)).rgb;
      diffuseColor.rgb *= .86 + .28 * sn(vW.xz * .012);
    }`,
    after: /* glsl */ `{
      // Light from the windows, worked out once in Blender with the walls in the way.
      vec2 g = (vW.xz - vec2(24., 12.)) / 76. + .5;
      if (all(greaterThan(g, vec2(0.))) && all(lessThan(g, vec2(1.)))) { float w = texture2D(uGlow, vec2(g.x, 1. - g.y)).r; float edge = smoothstep(0., .12, min(min(g.x, 1. - g.x), min(g.y, 1. - g.y))); outgoingLight += vec3(1., .5, .17) * w * w * 1.5 * edge * uVillage; }
      // Here and there a crystal catches the light.
      vec2 p = vW.xz * 9., c = floor(p); float d = distance(vW, cameraPosition), s = h2(c), v = h2(c + floor(cameraPosition.xz * 1.5 + cameraPosition.y));
      vec2 o = fract(p) - .3 - .4 * vec2(h2(c + 3.), h2(c + 7.)); float dot1 = smoothstep(max(.10, fwidth(p.x) * .8), 0., length(o));
      outgoingLight += vec3(.8, .9, 1.) * step(.975, s) * step(.55, v) * dot1 * smoothstep(95., 25., d) * 1.1 * (.12 + dot(outgoingLight, vec3(.6)));
    }`,
  });
  // Two sizes of grain at once, so no pattern shows.
  const base = snow.onBeforeCompile;
  snow.onBeforeCompile = (s) => {
    base(s);
    s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', /* glsl */ `{
      float d = distance(vW, cameraPosition);
      vec2 a = texture2D(uGrain, vW.xz * .021).rg - .5, b = texture2D(uGrain, vW.zx * .083 + .3).rg - .5, c = texture2D(uGrain, vW.xz * .34).rg - .5;
      vec2 t = a * .8 + b * .6 * smoothstep(220., 60., d) + c * .5 * smoothstep(90., 15., d);
      normal = normalize(normal + (viewMatrix * vec4(t.x, 0., t.y, 0.)).xyz);
    }`);
  };
  const ground = add(G, geo, snow, 0, 0, 0, false);
  ground.frustumCulled = false;

  // ---------- where the trees stand ----------
  // Nobody plants a tree in front of the camera: these are the lines of sight that stay open.
  const S0 = P(...START), H0 = P(...HOME), eyes = [[V(10, 92, 118), [0, 0.2, 0.4, 0.6, 0.8, 1]], [V(36, 45, 84), [0, 0.35, 0.7, 1]], [V(38, 20, 50), [0.6, 1]], [S0.clone().add(V(-12.5, 9.6, 2)), [0, 0.4, 0.7, 1]], [S0.clone().add(V(-9.6, 14, -5.2)), [0, 0.5, 1]], [V(33, 30, 52), [0.85, 1]], [S0.clone().add(V(9, 38, 28)), [0]]].flatMap(([p, ks]) => ks.map((k) => [p, S0.clone().lerp(H0, k).setY(P(lerp(START[0], HOME[0], k), lerp(START[1], HOME[1], k)).y + 1)]));
  const blocks = (x, z, y, h) =>
    eyes.some(([p, t]) => {
      const dx = p.x - t.x, dz = p.z - t.z, L = Math.hypot(dx, dz), k = ((x - t.x) * dx + (z - t.z) * dz) / (L * L);
      return k > 0.03 && k < 1.5 && Math.hypot(x - t.x - dx * k, z - t.z - dz * k) < 3.6 + h * 0.14 && lerp(t.y, p.y, k) < y + h + 1;
    });
  const r = rng(11), close = [], far = [], grid = new Map(), key = (x, z) => Math.floor(x / 5) + ',' + Math.floor(z / 5);
  const free = (x, z, d) => {
    for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const [u, v] of grid.get(key(x + a * 5, z + b * 5)) || []) if (Math.hypot(u - x, v - z) < d) return false;
    return true;
  };
  const built = [[-2.5, -13.5], [11.5, -9.5], [17, 3], [-17, 1.5], [-12, 13.5], [9.5, 14], [22, -20]];
  const plant = (x, z, h, list) => {
    const y = land(x, z);
    if (blocks(x, z, y, h)) return;
    const k = key(x, z);
    grid.set(k, [...(grid.get(k) || []), [x, z]]);
    list.push([x, y - 0.25, z, h, r() * 6.283, (r() - 0.5) * 0.07, (r() - 0.5) * 0.07, r()]);
  };
  for (let k = 0; k < (small ? 1500 : 2600); k++) {
    const x = (r() * 2 - 1) * BOX, z = (r() * 2 - 1) * BOX, e = x / U, n = -z / U, t = Math.max(0, Math.min(1, ((e - START[0]) * (HOME[0] - START[0]) + (n - START[1]) * (HOME[1] - START[1])) / 45));
    const off = Math.hypot(e - lerp(START[0], HOME[0], t), n - lerp(START[1], HOME[1], t)), home = Math.hypot(x - H0.x, z - H0.z), wood = wave(x / 19 + 3, z / 19 + 9);
    if (off < 0.72 + r() * 0.35 || home < 20 + r() * 3 || Math.hypot(x - S0.x - 4, z - S0.z - 4) < 15 || built.some(([a, b]) => Math.hypot(x - H0.x - a, z - H0.z - b) < 7.5) || wood < 0.30) continue;
    const h = (8 + 10 * r() ** 1.3) * (0.62 + 0.45 * Math.min(1, (off - 0.7) / 1.3));
    if (free(x, z, 2.2 + h * 0.13)) plant(x, z, h, off < 2 || home < 34 || Math.hypot(x - S0.x, z - S0.z) < 30 ? close : far);
  }
  for (let k = 0; k < (small ? 1300 : 2600); k++) {
    const a = r() * 6.283, d = BOX * 0.95 + r() ** 1.5 * 190, x = Math.cos(a) * d * 1.25, z = Math.sin(a) * d * 1.25;
    if ((Math.abs(x) < BOX && Math.abs(z) < BOX) || wave(x / 26, z / 26) < 0.34) continue;
    if (free(x, z, 3.4)) plant(x, z, 11 + r() * 10, far);
  }
  for (const [x, , z, h] of [...close, ...far]) if (Math.abs(x) < BOX && Math.abs(z) < BOX) dirt(x, z, h * 0.26, 0.55);
  for (const [a, b] of built) dirt(H0.x + a, H0.z + b, 7.5, 0.5);

  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), eu = new THREE.Euler(), yAxis = V(0, 1, 0);
  const many = (g, mat, list, cast = true) => {
    const im = new THREE.InstancedMesh(g, mat, Math.max(1, list.length));
    im.count = list.length;
    list.forEach(([x, y, z, h, a, b, c], k) => im.setMatrixAt(k, m4.compose(V(x, y, z), q.setFromEuler(eu.set(b, a, c)), V(h, h, h))));
    im.castShadow = cast;
    im.receiveShadow = true;
    im.frustumCulled = false;
    G.add(im);
    return im;
  };
  const bark = misty(M({ color: 0x2b211b, roughness: 1 }));
  many(new THREE.CylinderGeometry(0.0035, 0.017, 1, 6).translate(0, 0.49, 0), bark, [...close, ...far]);
  const needles = misty(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: THREE.DoubleSide, alphaTest: 0.38, alphaToCoverage: true, normalScale: new THREE.Vector2(0.7, 0.7), shadowSide: THREE.DoubleSide }), { flat: true });

  // ---------- the village ----------
  const village = new THREE.Group();
  G.add(village);
  const glow = new THREE.PointLight(0xff9d45, 420, 52, 1.7);
  glow.position.copy(P(...HOME, 9));
  G.add(glow);
  const smokes = [], puff = soft([[0, 0.5], [0.4, 0.26], [1, 0]]), lamps = [];

  // ---------- you ----------
  const me = new THREE.Group(), body = new THREE.Group(), bones = {};
  G.add(me);
  me.add(body);
  const lantern = new THREE.Group(), iron = misty(M({ color: 0x15151a, roughness: 0.45, metalness: 0.7 }));
  G.add(lantern);
  const turned = (pts, mat, y = 0) => add(lantern, new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(a, b)), 20), mat, 0, y, 0, false);
  turned([[0, -1.02], [0.3, -1.02], [0.33, -0.96], [0.31, -0.8], [0.2, -0.76], [0, -0.76]], iron);
  turned([[0.13, -0.76], [0.23, -0.62], [0.25, -0.46], [0.17, -0.28], [0.12, -0.26]], new THREE.MeshBasicMaterial({ color: 0xffc873, toneMapped: false }));
  turned([[0, -0.08], [0.1, -0.09], [0.15, -0.16], [0.24, -0.24], [0.25, -0.28], [0, -0.28]], iron);
  for (const a of [0, 1.57, 3.14, 4.71]) add(lantern, new THREE.CylinderGeometry(0.014, 0.014, 0.56, 5), iron, Math.cos(a) * 0.27, -0.52, Math.sin(a) * 0.27, false);
  add(lantern, new THREE.TorusGeometry(0.22, 0.014, 6, 20, Math.PI), iron, 0, -0.2, 0, false);
  lantern.scale.setScalar(0.78);
  const flare = halo(0xffb066, 7, 0.75);
  flare.position.y = -0.5;
  lantern.add(flare);
  const lamp = new THREE.PointLight(0xffa04a, 52, 40, 1.5);
  lamp.position.y = -0.45;
  lantern.add(lamp);
  if (!small) {
    lamp.castShadow = true;
    lamp.shadow.mapSize.set(512, 512);
    lamp.shadow.camera.near = 0.9;
    lamp.shadow.camera.far = 40;
    lamp.shadow.bias = -0.006;
    lamp.shadow.normalBias = 0.06;
    lamp.shadow.radius = 3;
    lamp.shadow.autoUpdate = false;
  }

  // ---------- the air ----------
  const night = new THREE.Group();
  G.add(night);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(520, 96, 24, 0, Math.PI * 2, THREE.MathUtils.degToRad(62), THREE.MathUtils.degToRad(42)), new THREE.MeshBasicMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, color: new THREE.Color(1.5, 1.5, 1.5) }));
  const over = new THREE.Mesh(new THREE.SphereGeometry(520, 48, 12, 0, Math.PI * 2, 0, THREE.MathUtils.degToRad(62.2)), new THREE.MeshBasicMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, color: new THREE.Color().setRGB(0.0099, 0.0188, 0.0446, THREE.LinearSRGBColorSpace) }));
  const under = new THREE.Mesh(new THREE.SphereGeometry(520, 48, 12, 0, Math.PI * 2, THREE.MathUtils.degToRad(103.8), THREE.MathUtils.degToRad(76)), new THREE.MeshBasicMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, color: LOOK.uHaze.value }));
  for (const o of [over, dome, under])
    o.material.onBeforeCompile = (sh) => {
      sh.uniforms.uFog = LOOK.uFog;
      sh.uniforms.uHaze = LOOK.uHaze;
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uFog; uniform vec3 uHaze;').replace('#include <opaque_fragment>', 'outgoingLight = mix(outgoingLight, uHaze * .62, uFog);\n#include <opaque_fragment>');
    };
  dome.scale.x = over.scale.x = under.scale.x = -1;
  [over, dome, under].forEach((o, k) => ((o.renderOrder = -9 + k), (o.frustumCulled = false), night.add(o)));
  const starAt = [], starC = [], sr = rng(77);
  for (let k = 0; k < 2600; k++) {
    const a = sr() * 6.283, y = 0.05 + sr() ** 0.8 * 0.93, w = Math.sqrt(1 - y * y), b = sr() ** 5 * 0.95 + 0.12, warm = sr();
    starAt.push(Math.cos(a) * w * 500, y * 500, Math.sin(a) * w * 500);
    const fade = b * step(y, 0.14, 0.5);
    starC.push(fade * (0.85 + warm * 0.15), fade * 0.92, fade * (1.1 - warm * 0.25));
  }
  const starG = new THREE.BufferGeometry();
  starG.setAttribute('position', new THREE.Float32BufferAttribute(starAt, 3));
  starG.setAttribute('color', new THREE.Float32BufferAttribute(starC, 3));
  const stars = new THREE.Points(starG, new THREE.PointsMaterial({ size: 1.7, sizeAttenuation: false, vertexColors: true, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false }));
  stars.renderOrder = -5;
  stars.frustumCulled = false;
  night.add(stars);
  const moon = halo(0xdfe8ff, 90, 0.9);
  moon.position.copy(MOON).multiplyScalar(480);
  night.add(moon);
  // A little snow is falling. It follows the camera, so there is always some near you.
  const FLAKES = small ? 500 : 1100, flakeG = new THREE.BufferGeometry();
  flakeG.setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: FLAKES * 3 }, sr), 3));
  const flakes = new THREE.Points(flakeG, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT: LOOK.uT, uSize: { value: 1 }, uAt: { value: V(0, 0, 0) }, uMe: LOOK.uMe, uLit: LOOK.uLit },
    vertexShader: `#include <common>\n#include <logdepthbuf_pars_vertex>\nuniform float uT, uSize; uniform vec3 uAt, uMe; varying float vA; varying float vW;
      void main() { vec3 b = vec3(70., 46., 70.), p = position * b; p.y -= uT * (1.5 + position.x * 1.2); p.x += sin(uT * .6 + position.z * 40.) * .8 + uT * .5; p.z += cos(uT * .5 + position.y * 40.) * .8;
        p = mod(p - uAt + b * .5, b) - b * .5 + uAt; vec4 v = viewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * v; float d = -v.z; gl_PointSize = clamp(uSize * (.07 + .07 * position.z) / d, 1., 9.); vA = smoothstep(2., 7., d) * smoothstep(38., 18., d) * .5; vW = exp(-distance(p, uMe) / 6.);
        #include <logdepthbuf_vertex>
      }`,
    fragmentShader: `#include <common>\n#include <logdepthbuf_pars_fragment>\nuniform float uLit; varying float vA; varying float vW; void main() { float r = length(gl_PointCoord - .5); if (r > .5) discard;
      #include <logdepthbuf_fragment>
      gl_FragColor = vec4(mix(vec3(.55, .68, .95), vec3(1., .72, .42) * 2., vW * uLit), vA * smoothstep(.5, .1, r)); }`,
  }));
  flakes.frustumCulled = false;
  G.add(flakes);

  // ---------- arrows on the snow ----------
  const flat = (pts) => {
    const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
    return new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelThickness: 0.08, bevelSize: 0.08, bevelSegments: 3 }).rotateX(-Math.PI / 2);
  };
  const pool = soft([[0, 0.55], [0.35, 0.24], [1, 0]]);
  const arrow = (color, w) => {
    const g = new THREE.Group(), mat = new THREE.MeshBasicMaterial({ color, toneMapped: false, fog: false });
    const rod = add(g, flat([[0, -w], [1, -w], [1, w], [0, w]]), mat, 0, 0, 0, false), tip = add(g, flat([[0, -w * 2.6], [w * 5.2, 0], [0, w * 2.6]]), mat, 1, 0, 0, false);
    // The colour it throws on the snow round it.
    const light = add(g, new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color, map: pool, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }), 0, -0.12, 0, false);
    G.add(g);
    const X = V(0, 0, 0), Y = V(0, 0, 0), Z = V(0, 0, 0);
    return (de, dn, on) => {
      g.visible = on && Math.hypot(de, dn) > 0.02;
      if (!g.visible) return;
      const a = P(...S.at, 0.5), b = P(S.at[0] + de, S.at[1] + dn, 0.5), len = X.copy(b).sub(a).length();
      X.normalize();
      Y.copy(lean(S.at[0] + de / 2, S.at[1] + dn / 2));
      Z.crossVectors(X, Y).normalize();
      Y.crossVectors(Z, X);
      g.position.copy(a).addScaledVector(X, 1.1);
      g.quaternion.setFromRotationMatrix(m4.makeBasis(X, Y, Z));
      const l = Math.max(0.2, len - 1.1 - w * 5.2);
      rod.scale.x = l;
      tip.position.x = l;
      light.position.x = (l + w * 5) / 2;
      light.scale.set(l + w * 22, 1, w * 26);
    };
  };
  const S = { at: [...START], fog: true, east: false, north: false, both: false, steps: 0, busy: false, flew: false };
  const red = arrow(HOT, 0.3), blue = arrow(COLD, 0.3), needle = arrow(TEAL, 0.42);
  // Every step leaves a light where it landed, and boots leave prints in between.
  const beads = new THREE.InstancedMesh(new THREE.SphereGeometry(0.36, 14, 10), new THREE.MeshBasicMaterial({ color: TEAL, toneMapped: false }), 400);
  const pools = new THREE.InstancedMesh(new THREE.PlaneGeometry(5, 5).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: TEAL, map: pool, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }), 400);
  const sole = document.createElement('canvas');
  sole.width = 48;
  sole.height = 96;
  const bg = sole.getContext('2d');
  bg.filter = 'blur(2.5px)';
  bg.fillStyle = 'rgba(255,255,255,0.95)';
  bg.beginPath();
  bg.ellipse(24, 32, 14, 24, 0, 0, 7);
  bg.ellipse(24, 74, 11, 14, 0, 0, 7);
  bg.fill();
  const prints = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.46, 0.92).rotateX(-Math.PI / 2), misty(new THREE.MeshBasicMaterial({ color: 0x0b1220, map: new THREE.CanvasTexture(sole), transparent: true, opacity: 0.62, depthWrite: false })), 900);
  for (const o of [beads, pools, prints]) (o.count = 0), (o.frustumCulled = false), G.add(o);

  const slope = (e = S.at[0], n = S.at[1]) => {
    const d = 0.01, h = hill(e, n);
    return [(hill(e + d, n) - h) / d, (hill(e, n + d) - h) / d];
  };
  const keep = (v) => Math.max(-EDGE + 0.1, Math.min(EDGE - 0.1, v));
  let path = [], t = 0, fog = 1;
  let last = null, foot = 1;
  const boots = (a, b) => {
    const A = P(...a), B = P(...b), L = A.distanceTo(B), yaw = Math.atan2(B.x - A.x, B.z - A.z), n = Math.floor(L / 1.25);
    for (let k = 1; k <= n && prints.count < 900; k++) {
      const e = lerp(a[0], b[0], k / n), m = lerp(a[1], b[1], k / n), up = lean(e, m), p = P(e, m).addScaledVector(up, 0.07);
      foot = -foot;
      p.x += Math.cos(yaw) * 0.27 * foot;
      p.z -= Math.sin(yaw) * 0.27 * foot;
      prints.setMatrixAt(prints.count++, m4.compose(p, q.setFromUnitVectors(yAxis, up).multiply(new THREE.Quaternion().setFromAxisAngle(yAxis, yaw + Math.PI)), V(1, 1, 1)));
    }
    prints.instanceMatrix.needsUpdate = true;
  };
  const print = (e, n) => {
    if (beads.count >= 400) return;
    // Short steps are walked. Long ones are jumps, and a jump leaves no trail.
    if (last && Math.hypot(e - last[0], n - last[1]) < 3) boots(last, [e, n]);
    last = [e, n];
    beads.setMatrixAt(beads.count++, m4.makeTranslation(...P(e, n, 0.42).toArray()));
    pools.setMatrixAt(pools.count++, m4.compose(P(e, n).addScaledVector(lean(e, n), 0.12), q.setFromUnitVectors(yAxis, lean(e, n)), V(1, 1, 1)));
    beads.instanceMatrix.needsUpdate = pools.instanceMatrix.needsUpdate = true;
  };

  // ---------- once the heavy parts have arrived ----------
  let here = false, mixer = null;
  const ready = loadForest().then((d) => {
    const pic = (img, colour = true) => {
      const t = new THREE.Texture(img);
      if (colour) t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
      t.needsUpdate = true;
      return t;
    };
    needles.map = pic(d.needles);
    needles.normalMap = pic(d.needlesN, false);
    const kinds = small ? [2, 2] : [4, 3];
    for (let k = 0; k < kinds[0]; k++) many(spruce(31 + k, { snowy: 0.25 + 0.2 * k, whorls: small ? 19 : 25 }), needles, close.filter((t) => ((t[7] * kinds[0]) | 0) === k));
    for (let k = 0; k < kinds[1]; k++) many(spruce(61 + k, { snowy: 0.35 + 0.2 * k, whorls: 15, each: 5, fine: false, fat: 1.12 }), needles, far.filter((t) => ((t[7] * kinds[1]) | 0) === k));

    const mt = pic(d.mountains);
    mt.wrapS = THREE.RepeatWrapping;
    dome.material.map = mt;
    dome.material.needsUpdate = true;
    snowUni.uGlow.value = pic(d.glow, false);

    // The fourth number of a colour is how much window light lands there.
    const wood = misty(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.88 }), { uniforms: { uVillage: snowUni.uVillage }, head: 'uniform float uVillage;', frag: 'float lit = vColor.a; diffuseColor.a = 1.;', after: 'outgoingLight += diffuseColor.rgb * vec3(1., .52, .2) * lit * lit * 4.2 * uVillage;' });
    const cabins = add(village, d.village.parts.village, wood);
    add(village, d.village.parts.glass, misty(new THREE.MeshBasicMaterial({ vertexColors: true, color: new THREE.Color(2.3, 2.1, 1.7) })), 0, 0, 0, false);
    cabins.frustumCulled = false;
    for (const [x, y, z] of d.village.lamps) {
      const h = halo(0xffa958, 7, 0.6);
      h.position.set(x, y, z);
      village.add(h);
      lamps.push(h);
    }
    for (const [x, y, z] of d.village.built) {
      const h = halo(0xff9a45, 26, 0.13);
      h.position.set(x, P(...HOME).y + 3 + land(x, z) * 0.9, z);
      village.add(h);
      lamps.push(h);
    }
    for (const [x, y, z] of d.village.smoke)
      for (let k = 0; k < 7; k++) {
        const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puff, color: 0x8fa2c4, transparent: true, depthWrite: false, fog: false }));
        s.userData = { x, y, z, k: k / 7 + (x % 1), r: r() };
        village.add(s);
        smokes.push(s);
      }

    // The hiker: one skin over a simple skeleton, posed here.
    const list = d.hiker.bones.map((b) => Object.assign(new THREE.Bone(), { name: b.n }));
    d.hiker.bones.forEach((b, k) => {
      const p = b.p < 0 ? [0, 0, 0] : d.hiker.bones[b.p].at;
      list[k].position.set(b.at[0] - p[0], b.at[1] - p[1], b.at[2] - p[2]);
      if (b.p >= 0) list[b.p].add(list[k]);
      bones[b.n] = list[k];
    });
    const skin = new THREE.SkinnedMesh(d.hiker.parts.hiker, misty(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.86 })));
    skin.castShadow = skin.receiveShadow = true;
    skin.frustumCulled = false;
    body.add(skin);
    list[0].updateMatrixWorld(true);
    skin.bind(new THREE.Skeleton(list), new THREE.Matrix4());
    body.add(list[0]);
    body.scale.setScalar(TALL / d.hiker.tall);
    const at = Object.fromEntries(d.hiker.bones.map((b) => [b.n, V(...b.at)])), fwd = V(0, 0, 1);
    // Elbows bend forward, whichever way the arm hangs in the resting pose.
    mixer = { elbow: Object.fromEntries(['L', 'R'].map((s) => [s, at['wrist.' + s].clone().sub(at['lowerarm01.' + s]).normalize().cross(fwd).normalize()])), hand: at['wrist.R'].clone().sub(at['lowerarm01.R']).normalize().multiplyScalar(0.75) };
    here = true;
    sun.shadow.needsUpdate = lamp.shadow.needsUpdate = true;
    changed();
  });

  // How the body moves. `go` is how much of a walk it is, `air` how much of a jump.
  let phase = 0, go = 0;
  const hand = V(0, 0, 0), X = V(1, 0, 0), Zed = V(0, 0, 1), q2 = new THREE.Quaternion();
  const turn = (b, x, y = 0, z = 0) => bones[b].rotation.set(x, y, z);
  const pose = (now, air) => {
    if (!mixer) return;
    const s = Math.sin(phase) * go, c = Math.cos(phase) * go, breath = Math.sin(now * 1.7) * 0.012, look = Math.sin(now * 0.37) * 0.28 * (1 - go);
    turn('upperleg01.L', -0.52 * s - 0.55 * air - 0.02, 0, -0.03);
    turn('upperleg01.R', 0.52 * s + 0.30 * air + 0.05, 0, 0.03);
    turn('lowerleg01.L', 0.62 * Math.max(0, c) * go + 0.75 * air + 0.04);
    turn('lowerleg01.R', 0.62 * Math.max(0, -c) * go + 0.9 * air + 0.06);
    turn('foot.L', 0.15 * s - 0.05);
    turn('foot.R', -0.15 * s - 0.05);
    turn('spine05', 0.10 * go + 0.03, 0.05 * s);
    turn('spine03', 0.05 + breath, -0.08 * s);
    turn('spine01', 0.03 + breath, -0.05 * s);
    turn('neck02', -0.06, look * 0.5);
    turn('head', -0.10 - 0.05 * go, look, look * 0.12);
    turn('clavicle.R', 0, 0, 0.05);
    turn('upperarm01.L', 0.45 * s - 0.5 * air, 0, -0.62 + 0.5 * air);
    bones['lowerarm01.L'].quaternion.setFromAxisAngle(mixer.elbow.L, 0.35 + 0.15 * go + 0.2 * air);
    // The right hand holds the light up and out.
    turn('upperarm01.R', -0.62 + 0.06 * s, -0.1, 0.42);
    bones['lowerarm01.R'].quaternion.setFromAxisAngle(mixer.elbow.R, 1.02 + breath * 2);
    bones['wrist.R'].quaternion.setFromAxisAngle(mixer.elbow.R, -0.95);
  };

  const api = {
    G,
    near: 0.6,
    far: 700,
    ready,
    full: true,
    tags: [
      ['you', () => (S.busy ? null : P(...S.at, 4.7)), 'you'],
      ['the village', () => (fog < 0.4 ? P(...HOME, 13) : null), 'home'],
      ['east', () => (S.east && !S.busy ? P(S.at[0] - slope()[0] * ARROW, S.at[1], 4) : null), 'east'],
      ['north', () => (S.north && !S.busy ? P(S.at[0], S.at[1] - slope()[1] * ARROW, 4) : null), 'north'],
    ],
    floor: (x, z) => land(x, z) + 1.6,
    // Tall, narrow windows get their own framing: things stacked, not side by side.
    shots: {
      wide: (a) => (a < 1 ? api.shots.far(a) : { t: V(4, 22.5, -2), p: V(38.5, 48, 92), fit: 74 }),
      far: () => ({ t: V(-6, 19, -18), p: V(8, 88, 108), fit: 112, ms: 2600 }),
      me: (a) => (a < 1 ? { t: P(...S.at, 1).add(V(4.2, 0.6, 3.2)), p: P(...S.at, 1).add(V(-9.6, 13, -5.2)) } : { t: P(...S.at, 1).add(V(12, -4.4, a < 1.55 ? 5.5 : 9)), p: P(...S.at, 1).add(V(-12.5, 8.6, 2)), fit: 15 }),
      feet: () => ({ t: P(...S.at, 1).add(V(5, -3, 8)), p: P(...S.at, 1).add(V(11, 34, 32)), fit: 32 }),
      home: (a) => (a < 1 ? { t: V(19, 4, 6), p: V(33, 30, 52) } : { t: V(18, 5, -2), p: V(38, 20, 50), fit: 36 }),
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
      prints.count = beads.count = pools.count = 0;
      last = [...S.at];
      go = 0;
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
      const now = performance.now() / 1000;
      fog = lerp(fog, +S.fog, reduce ? 1 : Math.min(1, dt * 1.4));
      if (!reduce) LOOK.uT.value += dt;
      LOOK.uFog.value = fog;
      const thick = fog * 0.92;
      stars.material.opacity = 1 - thick;
      stars.visible = thick < 0.98;
      moon.material.opacity = 0.9 * (1 - thick * 0.75);
      sun.intensity = 1.35 * (1 - fog * 0.55);
      lamps.forEach((h) => (h.material.opacity = (h.scale.x > 10 ? 0.13 : 0.6) * (1 - fog * 0.95)));
      if (cam) {
        night.position.copy(cam.position);
        flakes.material.uniforms.uAt.value.copy(cam.position);
        flakes.material.uniforms.uSize.value = 1500;
      }
      let air = 0;
      if (path.length) {
        // Long jumps fly, short steps walk.
        const n = path.length - 1, each = Math.min(0.34, 6.4 / n);
        t += dt / each;
        const i = Math.min(n - 1, t | 0), f = Math.min(1, t - i), a = path[i], b = path[i + 1], d = Math.hypot(b[0] - a[0], b[1] - a[1]);
        S.at = [lerp(a[0], b[0], f), lerp(a[1], b[1], f)];
        while ((path.done ?? 0) < i) print(...path[(path.done = (path.done ?? 0) + 1)]);
        const up = Math.sin(f * Math.PI) * Math.min(12, d * 2.4);
        air = Math.min(1, up / 2.5);
        me.position.copy(P(...S.at, up));
        me.rotation.y = Math.atan2(b[0] - a[0], -(b[1] - a[1]));
        go = Math.min(1, go + dt * 6);
        phase += Math.min(0.5, (d * U * (dt / each)) / 1.05);
        if (t >= n) {
          S.at = path.at(-1);
          print(...S.at);
          path = [];
          S.busy = false;
          changed();
        }
      } else {
        me.position.copy(P(...S.at));
        go = Math.max(0, go - dt * 4);
        const [a, b] = slope();
        if (Math.hypot(a, b) > 0.05) me.rotation.y = Math.atan2(-a, b);
      }
      LOOK.uMe.value.copy(me.position);
      pose(reduce ? 0 : now, air);
      me.updateMatrixWorld(true);
      if (mixer) lantern.position.copy(bones['wrist.R'].localToWorld(hand.copy(mixer.hand)));
      else lantern.position.copy(me.position).add(V(1.2, 2.8, 1.2));
      lantern.rotation.set(Math.sin(now * 1.9) * 0.05 * (1 + go * 3), 0, Math.cos(now * 1.6) * 0.05 * (1 + go * 3));
      const [a, b] = slope(), on = !S.busy;
      red(-a * ARROW, 0, on && S.east);
      blue(0, -b * ARROW, on && S.north);
      needle(-a * ARROW, -b * ARROW, on && S.both);
      const flick = 1 + (Math.sin(now * 11) * 0.03 + Math.sin(now * 17.3) * 0.025) * (reduce ? 0 : 1);
      lamp.intensity = 52 * flick;
      LOOK.uLit.value = flick;
      // Smoke climbs, spreads and thins out.
      for (const s of smokes) {
        const u = s.userData, k = (((reduce ? 0 : now * 0.055) + u.k) % 1 + 1) % 1;
        s.position.set(u.x + k * k * 5 + Math.sin(k * 6 + u.r * 6) * 0.35, u.y + 0.3 + k * 9, u.z + k * 1.5);
        s.scale.setScalar(0.9 + k * 5);
        s.material.opacity = 0.34 * step(k, 0, 0.1) * (1 - k) ** 1.4 * (1 - fog * 0.95);
      }
      // Shadows are drawn again only when something that throws one has moved.
      if (lamp.castShadow && lamp.shadow.at?.distanceTo(lantern.position) !== 0 && (S.busy || !lamp.shadow.at || lamp.shadow.at.distanceTo(lantern.position) > 0.25)) {
        lamp.shadow.at = lantern.position.clone();
        lamp.shadow.needsUpdate = true;
      }
      if (here && (!sun.at || sun.at.distanceTo(me.position) > 0.5)) {
        sun.at = me.position.clone();
        sun.shadow.needsUpdate = true;
      }
    },
  };
  api.start();
  return api;
}
