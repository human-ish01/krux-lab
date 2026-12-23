// The magician's paper. Three kinds:
//
//   starSheet()    a square that folds four times, takes one straight cut, and opens as a star
//   halfSheet()    a square that folds in half again and again, takes one hole, and opens as 64
//   mapSheet(R)    the map of Baarle, folded by a network's real knobs (foldnet.js)
//
// The first two are stiff panels turning about creases, so every fold is exact. One step of the
// world is ten centimetres.

import * as THREE from 'three';
import { lerp, rng, tex } from '../kit.js';
import { folder, height } from './foldnet.js';
import { spotShadows } from './stage.js';

const FACE = '#f6f1e6', BACK = 0x0d8478;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = (k) => ((k = clamp(k)), k * k * (3 - 2 * k));

// Fibres, seen up close.
let grain;
const fibres = () => (grain ||= (() => {
  const t = tex(512, 512, (g, W, H) => {
    g.fillStyle = '#fff';
    g.fillRect(0, 0, W, H);
    const r = rng(9);
    for (let k = 0; k < 5200; k++) {
      g.strokeStyle = r() < 0.5 ? `rgba(90,80,60,${r() * 0.10})` : `rgba(255,255,255,${r() * 0.5})`;
      g.lineWidth = 0.6 + r();
      const x = r() * W, y = r() * H, a = r() * 6.3, l = 3 + r() * 13;
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + r() * 3, y + Math.sin(a) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l);
      g.stroke();
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
})());

// White in front, green behind, so you can see it turn over. `aE` is how far a point is from a crease.
export function paperMaterial({ back = BACK, creases = true } = {}) {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, map: fibres(), roughness: 0.92, side: THREE.DoubleSide, envMapIntensity: 0.55 });
  const own = { uBack: { value: new THREE.Color(back) }, uFace: { value: new THREE.Color(FACE) }, uWorn: { value: 1 } };
  m.uniforms = own;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, own);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aE; varying float vE;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvE = aE;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uBack, uFace; uniform float uWorn; varying float vE;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        diffuseColor.rgb *= gl_FrontFacing ? uFace : uBack;
        ${creases ? 'diffuseColor.rgb *= 1. - uWorn * (.20 * smoothstep(.030, .0, vE) + .05 * smoothstep(.16, .0, vE));' : ''}`);
  };
  m.customProgramCacheKey = () => 'paper' + creases;
  m.shadowSide = THREE.DoubleSide;
  return m;
}

// A flat panel from its corners [x, z], lying on y = 0 and facing up. `worn` marks the edges that are creases.
function panel(pts, worn = [], holes = []) {
  const shape = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z)));
  holes.forEach((h) => shape.holes.push(h));
  const g = new THREE.ShapeGeometry(shape, 20).rotateX(-Math.PI / 2), p = g.attributes.position, e = new Float32Array(p.count).fill(9);
  // Cut each triangle small, so the wear along a crease has something to hold on to.
  g.setAttribute('aE', new THREE.BufferAttribute(e, 1));
  const fine = g.toNonIndexed(), out = [], split = (a, b, c, d) => {
    if (!d) return void out.push(a, b, c);
    const m1 = a.clone().lerp(b, 0.5), m2 = b.clone().lerp(c, 0.5), m3 = c.clone().lerp(a, 0.5);
    split(a, m1, m3, d - 1), split(m1, b, m2, d - 1), split(m3, m2, c, d - 1), split(m1, m2, m3, d - 1);
  };
  const q = fine.attributes.position;
  for (let k = 0; k < q.count; k += 3) split(...[0, 1, 2].map((j) => new THREE.Vector3().fromBufferAttribute(q, k + j)), worn.length ? 4 : 0);
  const h = new THREE.BufferGeometry(), pos = new Float32Array(out.length * 3), uv = new Float32Array(out.length * 2), ed = new Float32Array(out.length), nr = new Float32Array(out.length * 3);
  out.forEach((v, k) => {
    pos.set([v.x, v.y, v.z], k * 3);
    nr[k * 3 + 1] = 1;
    uv.set([v.x / 1.6, v.z / 1.6], k * 2);
    let d = 9;
    for (const [a, b] of worn) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; d = Math.min(d, Math.abs((b[0] - a[0]) * (v.z - a[1]) - (b[1] - a[1]) * (v.x - a[0])) / l); }
    ed[k] = d;
  });
  h.setAttribute('position', new THREE.BufferAttribute(pos, 3)).setAttribute('normal', new THREE.BufferAttribute(nr, 3)).setAttribute('uv', new THREE.BufferAttribute(uv, 2)).setAttribute('aE', new THREE.BufferAttribute(ed, 1));
  return h;
}

// Turn by `a` about a line lying at height `y`: through [x, z], along [dx, dz].
const M1 = new THREE.Matrix4(), M2 = new THREE.Matrix4(), AX = new THREE.Vector3();
function about(x, y, z, dx, dz, a, out) {
  out.makeTranslation(x, y, z).multiply(M1.makeRotationAxis(AX.set(dx, 0, dz).normalize(), a)).multiply(M2.makeTranslation(-x, -y, -z));
  return out;
}

// ---------- the star ----------
const HALF = 2.7, TIP = 2.25, IN = TIP * 0.381966, THIN = 0.0045;
export function starSheet() {
  const G = new THREE.Group(), front = paperMaterial(), S = { fold: 0, cut: 0, open: 0 }, sector = [], turn = new THREE.Matrix4();
  const ang = (k) => -Math.PI / 2 + (k * Math.PI) / 5, dir = (k) => [Math.cos(ang(k)), Math.sin(ang(k))];
  const rim = (k) => { const [c, s] = dir(k), r = HALF / Math.max(Math.abs(c), Math.abs(s)); return [c * r, s * r]; };
  const tip = (k) => { const [c, s] = dir(k), r = k % 2 ? IN : TIP; return [c * r, s * r]; };
  for (let k = 0; k < 10; k++) {
    const a = rim(k), b = rim(k + 1), corner = [];
    for (const [x, z] of [[HALF, -HALF], [HALF, HALF], [-HALF, HALF], [-HALF, -HALF]]) { let t = Math.atan2(z, x) - ang(k); t = ((t % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI); if (t > 1e-6 && t < Math.PI / 5 - 1e-6) corner.push([x, z]); }
    const worn = [[[0, 0], a], [[0, 0], b]], o = new THREE.Group(), whole = new THREE.Mesh(panel([[0, 0], a, ...corner, b], worn), front), inner = new THREE.Mesh(panel([[0, 0], tip(k), tip(k + 1)], worn), front), outer = new THREE.Mesh(panel([tip(k), a, ...corner, b, tip(k + 1)], worn), front);
    for (const m of [whole, inner, outer]) (m.castShadow = m.receiveShadow = true), (m.frustumCulled = false), o.add(m);
    o.matrixAutoUpdate = false;
    G.add(o);
    sector.push({ o, whole, inner, outer });
  }
  spotShadows(G);
  // Which crease each fold uses, and which sectors it turns over. Fold one is the sheet in half.
  const FOLDS = [{ at: 5, move: [5, 6, 7, 8, 9], way: 1 }, { at: 2, move: [0, 1, 9, 8], way: -1 }, { at: 4, move: [4, 5], way: 1 }, { at: 3, move: [2, 7, 1, 8], way: -1 }];
  function pose() {
    const f = S.fold * (1 - S.open), layer = Array(10).fill(0);
    const m = sector.map(() => new THREE.Matrix4());
    FOLDS.forEach((q, j) => {
      const k = smooth(f - j), top = Math.max(...layer), [dx, dz] = dir(q.at);
      if (k <= 0) return;
      about(0, (top + 0.5) * THIN + 0.001, 0, dx, dz, -q.way * Math.PI * k, turn);
      q.move.forEach((i) => (m[i].premultiply(turn), (layer[i] = 2 * top + 1 - layer[i])));
    });
    sector.forEach((q, i) => {
      q.o.matrix.copy(m[i]);
      q.o.matrixWorldNeedsUpdate = true;
      q.whole.visible = S.cut <= 0;
      q.inner.visible = S.cut > 0;
      q.outer.visible = S.cut > 0 && S.cut < 1.99;
      // The part that was cut off slides away with the whole packet it belongs to.
      if (q.outer.visible) {
        const away = smooth(S.cut), inv = m[i].clone().invert(), [cx, cz] = [dir(3)[0] + dir(4)[0], dir(3)[1] + dir(4)[1]];
        q.outer.matrixAutoUpdate = false;
        q.outer.matrix.copy(inv).multiply(M1.makeTranslation(cx * 1.05 * away, away * 0.02, cz * 1.05 * away)).multiply(m[i]);
        q.outer.matrixWorldNeedsUpdate = true;
      }
    });
  }
  pose();
  // Where the one cut runs, once it is folded: from a tip to an inner corner.
  const line = [tip(4), tip(3)];
  return { G, s: S, line, pose, set: (o) => (Object.assign(S, o), pose()) };
}

// ---------- one plain sheet, cut straight in two ----------
export function plainSheet() {
  const G = new THREE.Group(), m = paperMaterial({ creases: false }), S = { cut: 0 }, H = HALF, a = [-H, 0.9], b = [H, -0.75];
  const L = new THREE.Mesh(panel([[-H, -H], [H, -H], b, a]), m), R = new THREE.Mesh(panel([a, b, [H, H], [-H, H]]), m);
  for (const q of [L, R]) (q.castShadow = q.receiveShadow = true), (q.position.y = 0.006), G.add(q);
  spotShadows(G);
  const pose = () => {
    const k = smooth(S.cut);
    L.position.set(-0.12 * k, 0.006, -0.55 * k);
    L.rotation.y = 0.05 * k;
    R.position.set(0.14 * k, 0.006, 0.5 * k);
    R.rotation.y = -0.09 * k;
  };
  return { G, s: S, line: [a, b], pose, set: (o) => (Object.assign(S, o), pose()) };
}

// ---------- in half, and in half, and in half ----------
export const REAL = 0.001; // one sheet is a tenth of a millimetre
export function halfSheet(side = 5.6) {
  const G = new THREE.Group(), N = 8, c = side / N, mat = paperMaterial(), S = { fold: 0, hole: 0, open: 0 };
  const q = (x, z) => [x * c - c / 2, z * c - c / 2], P = [q(0, 0), q(1, 0), q(1, 1), q(0, 1)], edges = [[P[0], P[1]], [P[1], P[2]], [P[2], P[3]], [P[3], P[0]]];
  const ring = () => { const h = new THREE.Path(); h.absarc(0, 0, c * 0.2, 0, Math.PI * 2, true); return h; };
  const whole = new THREE.InstancedMesh(panel(P, edges), mat, N * N), holed = new THREE.InstancedMesh(panel(P, edges, [ring()]), mat, N * N);
  for (const m of [whole, holed]) (m.castShadow = m.receiveShadow = true), (m.frustumCulled = false), G.add(m);
  spotShadows(G);
  // From the seventh fold on it is a block: the sheets are too thin to draw one by one.
  const pages = tex(64, 512, (g, W, H) => {
    g.fillStyle = '#efe8d8';
    g.fillRect(0, 0, W, H);
    const r = rng(4);
    for (let y = 0; y < H; y += 2) (g.fillStyle = `rgba(70,58,40,${0.10 + r() * 0.34})`), g.fillRect(0, y, W, 1);
  });
  pages.wrapS = pages.wrapT = THREE.RepeatWrapping;
  const block = new THREE.Mesh(new THREE.BoxGeometry(c, 1, c).translate(0, 0.5, 0), [0, 1, 2, 3, 4, 5].map((k) => new THREE.MeshStandardMaterial({ map: k === 2 || k === 3 ? fibres() : pages, color: k === 2 ? FACE : 0xffffff, roughness: 0.95 })));
  block.castShadow = block.receiveShadow = true;
  block.visible = false;
  G.add(block);
  spotShadows(block);
  const turn = new THREE.Matrix4(), base = new THREE.Matrix4();
  function pose() {
    const f = S.fold * (1 - S.open), m = [], cell = [], layer = [];
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) m.push(base.clone().makeTranslation((i + 0.5) * c - side / 2, 0.002, (j + 0.5) * c - side / 2)), cell.push([i, j]), layer.push(0);
    // Fold k takes the right (or front) half of what is left, over onto the other half.
    let w = N, h = N;
    for (let k = 0; k < 6; k++) {
      const e = smooth(f - k), across = k % 2 === 0, half = (across ? (w /= 2) : (h /= 2)), at = half * c - side / 2, top = Math.max(...layer);
      if (e <= 0) break;
      about(across ? at : 0, 0.002 + (top + 0.5) * REAL, across ? 0 : at, across ? 0 : 1, across ? 1 : 0, (across ? 1 : -1) * Math.PI * e, turn);
      m.forEach((q2, n) => {
        const v = cell[n][across ? 0 : 1];
        if (v < half) return;
        q2.premultiply(turn);
        cell[n][across ? 0 : 1] = 2 * half - 1 - v;
        layer[n] = 2 * top + 1 - layer[n];
      });
    }
    // Keep what is left in the middle of the table.
    const mid = smooth(f / 6), dx = mid * (side / 2 - c / 2), H2 = S.hole > 0;
    m.forEach((q2, n) => { q2.premultiply(base.makeTranslation(dx, 0, dx)); (H2 ? holed : whole).setMatrixAt(n, q2); });
    whole.instanceMatrix.needsUpdate = holed.instanceMatrix.needsUpdate = true;
    const thick = S.fold > 6.001;
    whole.visible = !H2 && !thick;
    holed.visible = H2 && !thick;
    block.visible = thick;
    if (thick) {
      const y = REAL * 2 ** S.fold;
      block.scale.y = y;
      pages.repeat.set(1, Math.max(1, y / 0.5));
    }
  }
  pose();
  return { G, s: S, cell: c, pose, get tall() { return REAL * 2 ** S.fold; }, set: (o) => (Object.assign(S, o), pose()) };
}

// ---------- the map, folded by a network ----------
// The map is printed once and shared. Orange is where the network says Belgium.
export function printMap({ town, ground, mask, size }) {
  const t = tex(2048, 2048, (g, W) => {
    g.fillStyle = '#f3ecdc';
    g.fillRect(0, 0, W, W);
    const M = W * 0.04, w = W - 2 * M, X = (x) => M + (x / (2 * town.size) + 0.5) * w, Y = (y) => M + (0.5 - y / (2 * town.size)) * w;
    g.save();
    g.globalAlpha = 0.30;
    g.globalCompositeOperation = 'multiply';
    g.filter = 'grayscale(1) contrast(1.25) brightness(1.75)';
    g.drawImage(ground, M, M, w, w);
    g.restore();
    g.filter = 'none';
    g.fillStyle = 'rgba(70,58,48,.80)';
    const a = town.gable;
    for (let k = 0; k < a.length; k += 8) {
      const [cx, cy, bw, bh, r] = a.slice(k, k + 5);
      g.save();
      g.translate(X(cx / 10), Y(cy / 10));
      g.rotate(-r / 1000);
      const s = w / (2 * town.size) / 10;
      g.fillRect((-bw / 2) * s, (-bh / 2) * s, bw * s, bh * s);
      g.restore();
    }
    for (const [, , , ...q] of town.other) {
      g.beginPath();
      for (let j = 0; j < q.length; j += 2) g.lineTo(X(q[j] / 10), Y(q[j + 1] / 10));
      g.fill();
    }
    g.save();
    g.beginPath();
    g.rect(M, M, w, w);
    g.clip();
    for (const [c, l, d] of [['rgba(246,240,226,.9)', 11, []], ['#8c1d18', 5, [15, 9]]]) {
      g.strokeStyle = c;
      g.lineWidth = l;
      g.setLineDash(d);
      for (const run of town.border) {
        g.beginPath();
        run.forEach(([x, y]) => g.lineTo(X(x / 10), Y(y / 10)));
        g.stroke();
      }
    }
    g.restore();
    g.setLineDash([]);
    g.strokeStyle = 'rgba(60,46,34,.7)';
    g.lineWidth = 3;
    g.strokeRect(M, M, w, w);
  });
  t.anisotropy = 8;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  return t;
}

export function mapSheet(R, { side = 7.4, res = 1024, grid = 220 } = {}) {
  const F = folder(R, res), half = side / 2, S = { up: 0, wash: 0, lines: [0, 0, 0, 0], shards: 0, lie: 0, deep: 0.9, tall: 2.2, steep: 1, lift: 0, edge: 0 };
  const U = { uF: { value: F.tex[0] }, uD: { value: F.tex[1] }, uUp: { value: 0 }, uWash: { value: 0 }, uLines: { value: new THREE.Vector4() }, uShards: { value: 0 }, uLie: { value: 0 }, uDeep: { value: 0.9 }, uTall: { value: 2.2 }, uSteep: { value: 0.35 }, uLift: { value: 0 }, uHalf: { value: half }, uEdge: { value: 0 }, uFlat: { value: 0 }, uGrain: { value: fibres() } };
  const HEAD = `uniform sampler2D uF; uniform float uUp, uLie, uDeep, uTall, uSteep, uLift, uHalf, uFlat;
    vec2 mapAt(vec2 uv) { return clamp((uv - .04) / .92, .0005, .9995); }
    // How high the paper stands: straight near the table, easing off far from it, so nothing flies away.
    // With uFlat, a sheet with a few folds stays what it is: perfectly flat pieces.
    vec2 rise(float f) { if (uFlat > .5) { float k = f > 0. ? 1. : 1. - uLie; return vec2(f, 1.) * k * uSteep * uUp; } float top = f > 0. ? uTall : mix(uDeep, 1e-3, uLie), q = clamp(f * uSteep / top, -9., 9.), t = tanh(q); return vec2(top * t, uSteep * (1. - t * t)) * uUp; }`;
  const g = new THREE.PlaneGeometry(side / 0.92, side / 0.92, grid, grid).rotateX(-Math.PI / 2);
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.93, side: THREE.DoubleSide, envMapIntensity: 0.5 });
  mat.uniforms = U;
  mat.shadowSide = THREE.DoubleSide;
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying vec2 vS; ${HEAD}`).replace('#include <begin_vertex>', '#include <begin_vertex>\nvS = uv; transformed.y += rise(texture2D(uF, mapAt(uv)).x).x + uLift;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vS; uniform sampler2D uD, uGrain; uniform vec4 uLines; uniform float uWash, uShards, uEdge; ${HEAD}
      vec3 leaf(float h) { return .5 + .5 * cos(6.2832 * (h * vec3(1.0, 1.7, 2.3) + vec3(.02, .30, .55))); }`)
      .replace('#include <map_fragment>', `
        vec2 m = mapAt(vS); vec4 f = texture2D(uF, m), d = texture2D(uD, m); float inn = step(max(abs(vS.x - .5), abs(vS.y - .5)), .46), px = fwidth(m.x) + fwidth(m.y);
        diffuseColor.rgb = texture2D(map, vS).rgb * (.86 + .14 * texture2D(uGrain, vS * 5.).rgb) * 1.02;
        float says = smoothstep(-1., 1., f.x / (length(f.yz) * px * .7 + 1e-5));
        vec3 wash = mix(vec3(.62, .80, .95), vec3(1., .60, .22), says); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * wash * 1.05, uWash * inn);
        vec3 lf = leaf(f.w); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * (.42 + .75 * lf), uShards * inn);
        vec4 w = vec4(.0032, .0026, .0021, .0017) + px * .55, on = smoothstep(w * 1.9, w * .5, d) * uLines; float cr = max(max(on.x, on.y), max(on.z, on.w)) * inn;
        diffuseColor.rgb *= 1. - .62 * cr;
        float edge = smoothstep(2.6, 1.2, abs(f.x) / (length(f.yz) * px + 1e-5)) * uEdge * inn; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.03, .19, .17), edge * .92);`)
      .replace('#include <normal_fragment_begin>', `
        vec2 h1 = rise(f.x); vec3 up = normalize(vec3(-h1.y * f.y / uHalf, 1., h1.y * f.z / uHalf)); float faceDirection = gl_FrontFacing ? 1. : -1.;
        up = normalize(up + vec3(sin(f.w * 91.), 0., cos(f.w * 57.)) * .085 * uShards * (1. - uUp * .5));
        vec3 normal = normalize((viewMatrix * vec4(up, 0.)).xyz) * faceDirection, nonPerturbedNormal = normal;`);
  };
  const blank = new THREE.DataTexture(new Uint8Array([243, 236, 220, 255]), 1, 1);
  blank.colorSpace = THREE.SRGBColorSpace;
  blank.needsUpdate = true;
  mat.map = blank;
  const mesh = new THREE.Mesh(g, mat), depth = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide });
  depth.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${HEAD}`).replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.y += rise(texture2D(uF, mapAt(uv)).x).x + uLift;');
    s.fragmentShader = s.fragmentShader.replace('#include <logdepthbuf_fragment>', '');
  };
  mesh.customDepthMaterial = depth;
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  // The half that went under the table, seen through it.
  const ghost = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false, depthFunc: THREE.GreaterDepth, side: THREE.DoubleSide,
    vertexShader: `varying vec2 vS; varying float vH; ${HEAD} void main() { vS = uv; vH = rise(texture2D(uF, mapAt(uv)).x).x; gl_Position = projectionMatrix * modelViewMatrix * vec4(position + vec3(0., vH + uLift, 0.), 1.); }`,
    fragmentShader: `varying vec2 vS; varying float vH; void main() { if (vH > -.012) discard; vec2 e = abs(vS - .5); float rim = smoothstep(.488, .494, max(e.x, e.y)), g = max(smoothstep(.03, .0, abs(fract(vS.x * 9.) - .5)), smoothstep(.03, .0, abs(fract(vS.y * 9.) - .5))); gl_FragColor = vec4(mix(vec3(.55, .85, .80), vec3(.95), rim), .16 + .22 * g + .6 * rim); }`,
  }));
  ghost.frustumCulled = false;
  ghost.renderOrder = 3;
  const G = new THREE.Group();
  G.add(mesh, ghost);
  let net, folds = true, dirty = false, fit = 1, plane = 1;
  // Few folds, or none: draw every piece exactly as flat as it is.
  const flat = () => !!net && (!folds || (net.shape.length === 3 && net.shape[1] <= 64));
  return {
    G, s: S, mesh, mat, half, folder: F,
    print: (t) => ((mat.map = t), (mat.needsUpdate = true)),
    load(n, o = {}) {
      if (n === net && (o.folds ?? folds) === folds) return;
      net = n;
      folds = o.folds ?? folds;
      F.load(n);
      dirty = true;
      // Some networks build hills, some build cliffs. Show them all at about the same size.
      const seen = [];
      for (let i = 0; i < 12; i++) for (let j = 0; j < 12; j++) seen.push(height(n, -0.95 + (1.9 * i) / 11, -0.95 + (1.9 * j) / 11, { folds }));
      const by = seen.map(Math.abs).sort((a, b) => a - b);
      fit = 1.35 / Math.max(0.15, by[108]);
      plane = 1.9 / Math.max(o.least ?? 0.15, ...seen, by[143] * 0.6);
    },
    folds(on) {
      this.load(net, { folds: on });
    },
    get net() { return net; },
    set(o) { Object.assign(S, o); },
    pose() {
      if (dirty && net) F.draw({ folds }), (dirty = false);
      Object.assign(U.uUp, { value: S.up });
      U.uWash.value = S.wash;
      U.uLines.value.fromArray(S.lines);
      U.uShards.value = S.shards;
      U.uLie.value = S.lie;
      U.uDeep.value = S.deep;
      U.uTall.value = S.tall;
      U.uFlat.value = +flat();
      U.uSteep.value = S.steep * (flat() ? plane : fit);
      ghost.visible = flat() && S.lie < 0.99 && S.up > 0.01;
      U.uLift.value = S.lift;
      U.uEdge.value = S.edge;
    },
    // How high the paper stands at a spot of the map, as the page draws it.
    rise(f) {
      if (flat()) return f * (f > 0 ? 1 : 1 - S.lie) * S.steep * plane * S.up + S.lift;
      const top = f > 0 ? S.tall : lerp(S.deep, 0.001, S.lie);
      return top * Math.tanh(clamp((f * S.steep * fit) / top, -9, 9)) * S.up + S.lift;
    },
  };
}
