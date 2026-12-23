// Baarle at dusk: a real town where the border runs through the houses. Built from its real map
// (tools/town). A small brain learns the border live (border.js) and its answer stands over the
// streets as a wall of light.
//
//   put({ line, tint })          the real border drawn on the ground, and the two countries coloured
//   train([], n) / train([64], n)   a new brain with these middle layers, then n steps, live
//   forget()                     take the wall of light away

import * as THREE from 'three';
import { learner } from '../border.js';
import { height } from './foldnet.js';
import { lerp, rng, V } from '../kit.js';
import { dark, NOISE } from './stage.js';

const small = matchMedia('(max-width: 760px), (pointer: coarse)').matches;
const AT = [-78, 196]; // where the paper tower stands, in metres from the middle of the map
const SC = 0.25, HALF = 1250 * SC, N = 129; // four metres to one step of the world
const pic = (uri) => new Promise((ok, no) => {
  const i = new Image();
  i.onload = () => ok(i);
  i.onerror = no;
  i.src = uri;
});
let got;
export const loadTown = () => (got ||= import('./town/data.js').then(async (d) => {
  const [ground, light, mask] = await Promise.all([d.ground, d.light, d.mask].map(pic)), c = document.createElement('canvas');
  c.width = c.height = mask.width;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(mask, 0, 0);
  const px = g.getImageData(0, 0, c.width, c.width).data, m = new Uint8Array(c.width * c.width).map((_, k) => px[k * 4]);
  return { town: d.town, ground, light, maskPic: mask, mask: m, size: c.width };
}));

// Every house, in one mesh. Rectangles get a ridge and a chimney; odd shapes keep their outline.
function houses({ gable, other }) {
  const p = [], n = [], k = [], w = [], s = [], ix = [];
  const quad = (a, b, c, d, kind, seed, u, v, v0 = 0) => {
    const o = p.length / 3, e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], f = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
    let x = e[1] * f[2] - e[2] * f[1], y = e[2] * f[0] - e[0] * f[2], z = e[0] * f[1] - e[1] * f[0];
    const l = Math.hypot(x, y, z) || 1;
    for (const q of [a, b, c, d]) p.push(q[0] * SC, q[1] * SC, -q[2] * SC), n.push(x / l, y / l, -z / l), k.push(kind), s.push(seed);
    w.push(0, v0, u, v0, u, v0 + v, 0, v0 + v);
    ix.push(o, o + 1, o + 2, o, o + 2, o + 3);
  };
  const box = (cx, cy, hw, hh, t, y0, y1, kind, seed) => {
    const c = Math.cos(t), q = Math.sin(t), at = (u, v, y) => [cx + u * c - v * q, y, cy + u * q + v * c], C = [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]];
    C.forEach(([u, v], j) => { const [u2, v2] = C[(j + 1) % 4]; quad(at(u, v, y0), at(u2, v2, y0), at(u2, v2, y1), at(u, v, y1), kind, seed, Math.hypot(u2 - u, v2 - v), y1 - y0, y0); });
    quad(at(-hw, -hh, y1), at(hw, -hh, y1), at(hw, hh, y1), at(-hw, hh, y1), 2, seed, 1, 1);
    return at;
  };
  const roof = (at, hw, hh, e, r, seed) => {
    const o = 0.35, d = (o * r) / hh, wall = [at(-hw, -hh, e), at(-hw, hh, e), at(-hw, 0, e + r)], back = [at(hw, -hh, e), at(hw, hh, e), at(hw, 0, e + r)];
    quad(at(-hw - o, -hh - o, e - d), at(hw + o, -hh - o, e - d), at(hw + o, 0, e + r), at(-hw - o, 0, e + r), 1, seed, hw * 2, Math.hypot(hh, r));
    quad(at(-hw - o, hh + o, e - d), at(hw + o, hh + o, e - d), at(hw + o, 0, e + r), at(-hw - o, 0, e + r), 1, seed, hw * 2, Math.hypot(hh, r));
    for (const q of [wall, back]) quad(q[0], q[1], q[2], q[2], 3, seed, hh * 2, r, e);
  };
  for (let j = 0; j < gable.length; j += 8) {
    const [cx, cy, W, H, t, e, r, sd] = gable.slice(j, j + 8), hw = W / 20, hh = H / 20, at = box(cx / 10, cy / 10, hw, hh, t / 1000, 0, e / 10, 0, sd);
    if (r) roof(at, hw, hh, e / 10, r / 10, sd);
    if (r && e > 28 && sd % 5) { const a = at(hw * (sd % 2 ? 0.55 : -0.5), 0, 0); box(a[0], a[2], 0.42, 0.42, t / 1000, e / 10 + r / 14, e / 10 + r / 10 + 1.1, 4, sd); }
  }
  for (const [h, kind, sd, ...q] of other) {
    const ring = [];
    for (let j = 0; j < q.length; j += 2) ring.push(new THREE.Vector2(q[j] / 10, q[j + 1] / 10));
    if (THREE.ShapeUtils.isClockWise(ring)) ring.reverse();
    const y = h / 10;
    ring.forEach((a, j) => { const b = ring[(j + 1) % ring.length]; quad([a.x, 0, a.y], [b.x, 0, b.y], [b.x, y, b.y], [a.x, y, a.y], kind === 1 ? 5 : 0, sd, a.distanceTo(b), y); });
    const o = p.length / 3;
    ring.forEach((a) => (p.push(a.x * SC, y * SC, -a.y * SC), n.push(0, 1, 0), k.push(2), s.push(sd), w.push(a.x, a.y)));
    THREE.ShapeUtils.triangulateShape(ring, []).forEach((f) => ix.push(o + f[0], o + f[1], o + f[2]));
    if (kind === 2) { // a church: a steep roof and a tower
      let best = [0, 0, 0], c = new THREE.Vector2();
      ring.forEach((a) => c.add(a));
      c.divideScalar(ring.length);
      ring.forEach((a) => { const d = a.distanceTo(c); if (d > best[0]) best = [d, a.x, a.y]; });
      const t = Math.atan2(best[2] - c.y, best[1] - c.x), at = (u, v, yy) => [c.x + u * Math.cos(t) - v * Math.sin(t), yy, c.y + u * Math.sin(t) + v * Math.cos(t)];
      roof(at, best[0] * 0.72, 6.5, y, 9, 40);
      const f = at(-best[0] * 0.78, 0, 0), b2 = box(f[0], f[2], 3.4, 3.4, t, 0, 27, 5, 9);
      for (const [a, b] of [[[-3.7, -3.7], [3.7, -3.7]], [[3.7, -3.7], [3.7, 3.7]], [[3.7, 3.7], [-3.7, 3.7]], [[-3.7, 3.7], [-3.7, -3.7]]]) quad(b2(...a, 27), b2(...b, 27), b2(0, 0, 47), b2(0, 0, 47), 6, 9, 7, 20);
    }
  }
  const g = new THREE.BufferGeometry(), f = (a, m) => new THREE.Float32BufferAttribute(a, m);
  g.setAttribute('position', f(p, 3)).setAttribute('normal', f(n, 3)).setAttribute('aK', f(k, 1)).setAttribute('aW', f(w, 2)).setAttribute('aSd', f(s, 1)).setIndex(ix);
  return g;
}

export function townSet(scene, { changed }) {
  dark(scene);
  const G = new THREE.Group(), S = { line: 0, tint: 0, wall: 0, right: 0, steps: 0, busy: false, middle: 0, size: 0, dusk: 1, tower: 0 };
  scene.add(G);
  scene.background = new THREE.Color(0x232f4d);
  scene.environmentIntensity = 0.25;
  const hemi = new THREE.HemisphereLight(0x86a4dc, 0x3b3038, 1.5), low = new THREE.DirectionalLight(0xffa878, 1.25);
  low.position.set(-260, 70, -190);
  scene.add(hemi, low);
  let t = 0, tall = 0, tower, d, brain, left = 0, field = new Float32Array(N * N), wallG, tint = 0, line = 0, wall = 0, stale = 0;
  const belief = new THREE.DataTexture(field, N, N, THREE.RedFormat, THREE.FloatType);
  belief.magFilter = belief.minFilter = THREE.LinearFilter;
  belief.flipY = false;
  const U = { uG: { value: null }, uL: { value: null }, uM: { value: null }, uB: { value: belief }, uTint: { value: 0 }, uLine: { value: 0 }, uWall: { value: 0 }, uT: { value: 0 }, uFog: { value: new THREE.Color(0x46506f) } };
  const COMMON = `uniform sampler2D uG, uL, uM, uB; uniform float uTint, uLine, uWall, uT; uniform vec3 uFog;
    vec2 mapUv(vec2 xz) { return vec2(xz.x, -xz.y) / ${(HALF * 2).toFixed(1)} + .5; }
    vec3 land(vec3 c, vec2 u) { // which country, painted on
      float real = texture2D(uM, u).r, inn = step(max(abs(u.x - .5), abs(u.y - .5)), .5), l = dot(c, vec3(.3, .5, .2)); vec2 b = vec2(u.x, 1. - u.y); float f = texture2D(uB, (b * ${(N - 1).toFixed(1)} + .5) / ${N.toFixed(1)}).r, says = smoothstep(-.02, .02, f);
      vec3 be = vec3(1.0, .50, .10), nl = vec3(.07, .42, .78);
      c = mix(c, (mix(nl, be, real)) * (l * 1.35 + .035), uTint * inn * .72);
      return mix(c, (mix(nl, be, says)) * (l * 1.35 + .03), uWall * inn * .55); }
    vec3 haze(vec3 c, vec3 p) { vec3 e = p - cameraPosition; float d = length(e), side = .5 + .5 * dot(normalize(e.xz + 1e-4), normalize(vec2(-.6, -.8))); return mix(c, uFog + vec3(.95, .36, .13) * pow(side, 3.) * .62, (1. - exp(-pow(d * .00092, 1.8))) * smoothstep(1., .55, abs(e.y) / d)); }`;
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(5200, 5200).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
    uniforms: U,
    vertexShader: '#include <common>\n#include <logdepthbuf_pars_vertex>\nvarying vec3 vP; void main() { vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);\n#include <logdepthbuf_vertex>\n}',
    fragmentShader: `#include <common>
      #include <logdepthbuf_pars_fragment>
      varying vec3 vP; ${COMMON} ${NOISE}
      void main() {
        #include <logdepthbuf_fragment>
        float vD = distance(vP, cameraPosition); vec2 u = mapUv(vP.xz), o = abs(u - .5); float inn = smoothstep(.5, .470, max(o.x, o.y));
        vec2 r = mat2(.82, .57, -.57, .82) * vP.xz / 62.; r.x += .5 * floor(r.y); vec2 c = floor(r), f = fract(r); float k = sH(vec3(c, 1.)), furrow = .5 + .5 * sin((k > .5 ? f.x : f.y) * 190.);
        vec3 far = mix(vec3(.026, .042, .012), mix(vec3(.060, .046, .022), vec3(.070, .064, .022), sH(vec3(c, 5.))), step(.45, k)) * (.8 + .25 * furrow * smoothstep(900., 200., vD)); far = mix(far, vec3(.008, .014, .006), step(.80, sH(vec3(c, 9.))) + smoothstep(.035, .0, min(f.x, f.y)) * .8);
        far *= .7 + .6 * sF(vP * .03);
        vec3 col = mix(far, texture2D(uG, u).rgb * .62, inn), l = mix(vec3(1., 0., 0.), texture2D(uL, u).rgb, inn);
        col *= .86 + .28 * sN(vP * 2.6);
        float lamp = l.g * l.g; vec3 light = vec3(.40, .50, .80) * l.r * l.r * 1.15 + vec3(.55, .30, .20) * l.r * .35 + vec3(1., .58, .22) * lamp * 5.2 + vec3(1., .60, .28) * l.b * .85;
        col = land(col * light, u);
        gl_FragColor = vec4(haze(col, vP), 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  G.add(ground);
  // The sky after sunset.
  const dome = new THREE.Mesh(new THREE.SphereGeometry(2500, 48, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: U, vertexShader: 'varying vec3 vP; void main() { vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `varying vec3 vP; uniform vec3 uFog; ${NOISE} void main() { vec3 d = normalize(vP); float y = max(0., d.y), side = .5 + .5 * dot(normalize(d.xz), normalize(vec2(-.6, -.8))); vec3 c = mix(uFog, vec3(.030, .055, .16), smoothstep(0., .42, y)); c += vec3(.95, .36, .13) * exp(-y * 9.) * pow(side, 3.) * .62; float cl = smoothstep(.45, .8, sF(vec3(d.xz / (y + .16) * 2.2, 3.))); c = mix(c, c * .75 + vec3(.34, .15, .12) * pow(side, 2.) * .6, cl * smoothstep(.02, .16, y) * .7); gl_FragColor = vec4(c, 1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` }));
  dome.renderOrder = -1;
  G.add(dome);

  const ready = loadTown().then((q) => {
    d = q;
    const tex = (i, srgb) => {
      const x = new THREE.Texture(i);
      x.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
      x.anisotropy = 8;
      x.needsUpdate = true;
      return x;
    };
    U.uG.value = tex(d.ground, true);
    U.uL.value = tex(d.light);
    U.uM.value = tex(d.maskPic);
    const m = new THREE.MeshStandardMaterial({ roughness: 0.85, side: THREE.DoubleSide });
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, U);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aK, aSd; attribute vec2 aW; varying float vK, vSd, vD; varying vec2 vWa; varying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvK = aK; vSd = aSd; vWa = aW; vP = position; vD = length((modelViewMatrix * vec4(position, 1.)).xyz);');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying float vK, vSd, vD; varying vec2 vWa; varying vec3 vP; ${COMMON} ${NOISE}
        float hs(float a, float b) { return fract(sin(a * 12.9898 + b * 78.233) * 43758.5453); }`)
        .replace('#include <color_fragment>', `
          float kd = floor(vK + .5), a1 = hs(vSd, 1.), a2 = hs(vSd, 2.), grit = .82 + .36 * sN(vP * 9.); vec3 c;
          if (kd == 1. || kd == 6.) { c = a1 < .52 ? mix(vec3(.17, .062, .034), vec3(.235, .092, .045), a2) : mix(vec3(.040, .042, .048), vec3(.078, .078, .082), a2); c *= .82 + .3 * smoothstep(.2, .5, fract(vWa.y * 3.1)); if (kd == 6.) c = vec3(.045, .052, .060); }
          else if (kd == 2.) c = mix(vec3(.10, .10, .105), vec3(.19, .185, .18), a2);
          else if (kd == 5.) c = a1 < .4 ? vec3(.19, .075, .045) : mix(vec3(.20, .20, .205), vec3(.33, .32, .30), a2);
          else c = a1 < .68 ? mix(vec3(.20, .078, .044), vec3(.13, .052, .034), a2) : a1 < .86 ? vec3(.47, .44, .38) : vec3(.29, .22, .15);
          diffuseColor.rgb = c * grit;`)
        .replace('#include <emissivemap_fragment>', `
          vec2 u = mapUv(vP.xz); vec3 lt = texture2D(uL, u).rgb; float up = vP.y / ${SC.toFixed(2)}, wallish = step(kd, .5) + step(4.5, kd) * step(kd, 5.5);
          diffuseColor.rgb *= mix(.45 + .55 * smoothstep(0., 3.5, up), 1., 1. - wallish);
          totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .56, .22) * (lt.g * 2.6 + .10) * exp(-up * .30) * wallish;
          vec2 g = vec2(vWa.x / 2.3, vWa.y / 2.75), cell = floor(g), f = fract(g); float on = step(kd == 5. ? .86 : .66, hs(vSd * 3.1 + cell.x * 7.7, cell.y + 4.)), pane = smoothstep(.20, .24, f.x) * smoothstep(.80, .76, f.x) * smoothstep(.30, .34, f.y) * smoothstep(.84, .80, f.y);
          pane *= wallish * step(vSd, 239.); float bar = 1. - .7 * smoothstep(.03, .015, abs(f.x - .5)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.018, .022, .030), pane);
          totalEmissiveRadiance += pane * on * bar * mix(vec3(1.5, .82, .34), vec3(1.25, .95, .66), hs(vSd, cell.x)) * (.35 + .75 * hs(cell.x + 3., vSd)) * mix(1., .62, smoothstep(150., 500., vD));`)
        .replace('#include <opaque_fragment>', 'outgoingLight = haze(land(outgoingLight, mapUv(vP.xz)), vP);\n#include <opaque_fragment>');
    };
    const h = new THREE.Mesh(houses(d.town), m);
    h.frustumCulled = false;
    G.add(h);

    // Trees, a few thousand of them.
    const r = rng(6), ico = new THREE.IcosahedronGeometry(1, small ? 0 : 1), pos = ico.attributes.position, bump = {};
    for (let k = 0; k < pos.count; k++) {
      const key = [0, 1, 2].map((a) => Math.round(pos.getComponent(k, a) * 50)).join();
      const q2 = (bump[key] ||= 0.74 + 0.42 * r());
      pos.setXYZ(k, pos.getX(k) * q2, (pos.getY(k) * q2 * 1.15 + 1.35), pos.getZ(k) * q2);
    }
    ico.computeVertexNormals();
    const T = d.town.trees, every = small ? 2 : 1, count = Math.floor(T.length / 3 / every), leaf = new THREE.MeshStandardMaterial({ color: 0x1b2a15, roughness: 1 });
    leaf.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, U);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP; varying float vD, vH;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvec4 ip = instanceMatrix * vec4(position, 1.); vP = ip.xyz; vH = position.y; vD = length((modelViewMatrix * ip).xyz);');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vP; varying float vD, vH; ${COMMON} ${NOISE}`).replace('#include <color_fragment>', 'diffuseColor.rgb *= (.35 + .5 * vH) * (.6 + .9 * sN(vP * 5.));').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .6, .25) * texture2D(uL, mapUv(vP.xz)).g * 3.2 * exp(-vP.y * .8);').replace('#include <opaque_fragment>', 'outgoingLight = haze(land(outgoingLight, mapUv(vP.xz)), vP);\n#include <opaque_fragment>');
    };
    const trees = new THREE.InstancedMesh(ico, leaf, count), o = new THREE.Object3D();
    for (let k = 0; k < count; k++) {
      const j = k * every * 3, s = (T[j + 2] / 20) * SC * 1.15;
      o.position.set((T[j] / 10) * SC, 0, (-T[j + 1] / 10) * SC);
      o.rotation.y = r() * 6.28;
      o.scale.set(s * (0.8 + 0.5 * r()), s * (0.85 + 0.4 * r()), s * (0.8 + 0.5 * r()));
      o.updateMatrix();
      trees.setMatrixAt(k, o.matrix);
    }
    trees.frustumCulled = false;
    G.add(trees);

    // Street lamps: a point of light each.
    const La = d.town.lamps, lp = new Float32Array((La.length / 2) * 3).map((_, k) => [(La[Math.floor(k / 3) * 2] / 10) * SC, 5.2 * SC, (-La[Math.floor(k / 3) * 2 + 1] / 10) * SC][k % 3]), lg = new THREE.BufferGeometry();
    lg.setAttribute('position', new THREE.BufferAttribute(lp, 3));
    const lamps = new THREE.Points(lg, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: '#include <common>\n#include <logdepthbuf_pars_vertex>\nvarying float vA; void main() { vec4 e = modelViewMatrix * vec4(position, 1.); vA = clamp(160. / -e.z, .25, 1.); gl_PointSize = clamp(1500. / -e.z, 4., 42.); gl_Position = projectionMatrix * e;\n#include <logdepthbuf_vertex>\n}', fragmentShader: '#include <common>\n#include <logdepthbuf_pars_fragment>\nvarying float vA; void main() {\n#include <logdepthbuf_fragment>\nfloat r = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(vec3(1., .66, .30) * (pow(max(0., 1. - r), 3.) * .8 + smoothstep(.22, .05, r)), vA);\n#include <colorspace_fragment>\n}' }));
    lamps.frustumCulled = false;
    G.add(lamps);

    // The real border: white crosses, like the ones set into the pavement there.
    const bp = [], bs = [], bn = [], bi = [];
    for (const run of d.town.border) {
      let far = 0;
      for (let k = 0; k + 1 < run.length; k++) {
        const [a, b] = [run[k], run[k + 1]].map(([x, y]) => [(x / 10) * SC, (-y / 10) * SC]), l = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (l < 1e-4) continue;
        const nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l, i = bp.length / 3;
        for (const [q3, e] of [[a, 0], [b, l]]) for (const sd of [-1, 1]) bp.push(q3[0], 0.05, q3[1]), bn.push(nx * sd, nz * sd), bs.push(far + e, sd);
        bi.push(i, i + 1, i + 2, i + 1, i + 3, i + 2);
        far += l;
      }
    }
    const bg = new THREE.BufferGeometry();
    bg.setAttribute('position', new THREE.Float32BufferAttribute(bp, 3)).setAttribute('aN', new THREE.Float32BufferAttribute(bn, 2)).setAttribute('aS', new THREE.Float32BufferAttribute(bs, 2)).setIndex(bi);
    const bm = new THREE.Mesh(bg, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: '#include <common>\n#include <logdepthbuf_pars_vertex>\nattribute vec2 aN, aS; varying vec2 vS; varying float vW, vD; void main() { float d = length((modelViewMatrix * vec4(position, 1.)).xyz); vW = max(.30, d * .0019); vS = aS; vD = d; vec3 q = position; q.xz += aN * vW; q.y += d * .0025; gl_Position = projectionMatrix * modelViewMatrix * vec4(q, 1.);\n#include <logdepthbuf_vertex>\n}', fragmentShader: '#include <common>\n#include <logdepthbuf_pars_fragment>\nuniform float uLine; varying vec2 vS; varying float vW, vD; void main() {\n#include <logdepthbuf_fragment>\nfloat s = abs(fract(vS.x / 1.5) - .5) * 1.5, a = vS.y * vW, cross = max(step(abs(a), .055) * step(s, .30), step(s, .055) * step(abs(a), .30)), solid = smoothstep(1., .55, abs(vS.y)), k = smoothstep(60., 130., vD); gl_FragColor = vec4(vec3(1.1, 1.08, 1.0), mix(cross, solid * .9, k) * uLine);\n#include <colorspace_fragment>\n}' }));
    bm.frustumCulled = false;
    bm.renderOrder = 2;
    G.add(bm);

    // The brain's own border: a wall of light, rebuilt as it learns.
    wallG = new THREE.BufferGeometry();
    wallG.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9000 * 4 * 3), 3).setUsage(THREE.DynamicDrawUsage)).setAttribute('aH', new THREE.BufferAttribute(new Float32Array(9000 * 4).map((_, k) => +(k % 4 > 1)), 1)).setIndex(Array.from({ length: 9000 * 6 }, (_, k) => Math.floor(k / 6) * 4 + [0, 1, 2, 1, 3, 2][k % 6]));
    const wm = new THREE.Mesh(wallG, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: '#include <common>\n#include <logdepthbuf_pars_vertex>\nattribute float aH; uniform float uWall; varying float vH, vD; varying vec3 vP; void main() { vH = aH; vP = position; vec3 q = position; q.y = aH * 9. * uWall; vec4 e = modelViewMatrix * vec4(q, 1.); vD = length(e.xyz); gl_Position = projectionMatrix * e;\n#include <logdepthbuf_vertex>\n}', fragmentShader: '#include <common>\n#include <logdepthbuf_pars_fragment>\nuniform float uWall, uT; varying float vH, vD; varying vec3 vP; void main() {\n#include <logdepthbuf_fragment>\nfloat w = .8 + .2 * sin(vP.x * .4 + vP.z * .3 + uT * 2.); gl_FragColor = vec4((vec3(.10, .62, .54) * pow(1. - vH, 1.6) * w + vec3(1.2, 1.7, 1.6) * smoothstep(.09, .0, vH)) * uWall, 1.);\n#include <colorspace_fragment>\n}' }));
    wm.frustumCulled = false;
    wm.renderOrder = 3;
    G.add(wm);
    wallG.setDrawRange(0, 0);
    // Folded paper, standing in the field behind the church. Its height is true. Its width is not: it
    // would really get thinner than a hair, and then there would be nothing to look at.
    tower = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), new THREE.ShaderMaterial({
      uniforms: { ...U, uTall: { value: 1 } },
      vertexShader: '#include <common>\n#include <logdepthbuf_pars_vertex>\nvarying vec3 vP, vN; varying float vD; void main() { vec4 w = modelMatrix * vec4(position, 1.); vP = w.xyz; vN = normalize(mat3(modelMatrix) * normal); vD = distance(vP, cameraPosition); gl_Position = projectionMatrix * viewMatrix * w;\n#include <logdepthbuf_vertex>\n}',
      fragmentShader: `#include <common>
        #include <logdepthbuf_pars_fragment>
        varying vec3 vP, vN; varying float vD; uniform float uTall; ${COMMON} ${NOISE}
        void main() {
          #include <logdepthbuf_fragment>
          float m = vP.y * ${(1 / SC).toFixed(1)}, side = .5 + .5 * dot(vN.xz, normalize(vec2(-.6, -.8)));
          float fine = mix(.5, sH(vec3(floor(m * 26.), 3., 1.)), clamp(90. / vD, 0., 1.)), thick = sN(vec3(m * .9, 1., 7.)), band = sN(vec3(m * .11, 4., 2.));
          vec3 c = vec3(.80, .74, .62) * (.72 + .22 * fine + .16 * thick + .14 * band);
          vec3 l = vec3(.42, .52, .85) * (.40 + .3 * vN.y + .34 * max(0., dot(vN.xz, vec2(-.7, .7)))) + vec3(1.5, .62, .28) * pow(side, 2.) * .85 + vec3(1., .60, .28) * 1.5 * exp(-m * .035);
          gl_FragColor = vec4(haze(c * l, vP), 1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    }));
    tower.position.set(AT[0] * SC, 0, -AT[1] * SC);
    tower.rotation.y = 0.5;
    tower.frustumCulled = false;
    G.add(tower);
    if (brain === undefined && S.want) start(...S.want);
    changed();
  });

  // Where the answer flips from one country to the other, as short straight pieces.
  function trace() {
    belief.needsUpdate = true;
    if (!wallG) return;
    const a = wallG.attributes.position, X = (j) => (j / (N - 1) - 0.5) * 2 * HALF;
    let n = 0;
    for (let i = 0; i < N - 1; i++)
      for (let j = 0; j < N - 1; j++) {
        const v = [field[i * N + j], field[i * N + j + 1], field[(i + 1) * N + j + 1], field[(i + 1) * N + j]], c = v.map((q) => q > 0), hit = [];
        if (c[0] === c[1] && c[1] === c[2] && c[2] === c[3]) continue;
        const P = [[j, i], [j + 1, i], [j + 1, i + 1], [j, i + 1]];
        for (let e = 0; e < 4; e++) { const f = (e + 1) % 4; if (c[e] !== c[f]) { const k = v[e] / (v[e] - v[f]); hit.push([lerp(P[e][0], P[f][0], k), lerp(P[e][1], P[f][1], k)]); } }
        for (let e = 0; e + 1 < hit.length && n < 9000; e += 2, n++)
          for (let q = 0; q < 4; q++) a.setXYZ(n * 4 + q, X(hit[e + (q % 2)][0]), 0, X(hit[e + (q % 2)][1]));
      }
    a.needsUpdate = true;
    wallG.setDrawRange(0, n * 6);
  }
  function start(middle, n) {
    brain = learner(d.mask, d.size, middle, { of: Math.max(400, n), lr: middle.length ? 0.02 : 0.05 });
    S.middle = middle[0] || 0;
    S.size = brain.size;
    left = n;
    S.busy = n > 0;
    look();
  }
  function look() {
    brain.field(N, field);
    trace();
    S.right = brain.right();
    S.steps = brain.done;
  }
  const M = (x, y, up = 0) => V(x * SC, up * SC, -y * SC); // metres from the middle of town
  const api = {
    G,
    full: true,
    near: 0.6,
    far: 6000,
    ready,
    s: S,
    tags: [['Netherlands', () => (S.tint ? M(-180, 640, 60) : null), 'nl'], ['Belgium', () => (S.tint ? M(-330, -430, 60) : null), 'be']],
    shots: {
      wide: (a) => (a < 1 ? { t: M(0, -20, 0), p: M(130, -2250, 1500), ms: 3400 } : { t: M(0, -10, 0), p: M(190, -1350, 780), ms: 3400 }),
      top: (a) => (a < 1 ? { t: M(0, -60, 0), p: M(0, -900, 5600), ms: 3000 } : { t: M(0, -90, 0), p: M(0, -900, 3300), ms: 3000 }),
      low: (a) => (a < 1 ? { t: M(60, 120, 6), p: M(-80, -330, 100), ms: 3400 } : { t: M(60, 130, 0), p: M(-60, -300, 80), ms: 3400 }),
      line: (a) => (a < 1 ? { t: M(60, -420, 0), p: M(520, -2900, 2250), ms: 3400 } : { t: M(120, -560, 0), p: M(560, -2150, 1080), ms: 3400 }),
      // Stand back as far as the tower is tall.
      tower: (a) => {
        const h = Math.max(S.tower, 26), b = Math.max(1, 1.15 / a), r2 = h * 2.0 * b + 60;
        return { t: M(AT[0] + h * 0.10 + (a < 1 && h < 60 ? 15 : 0), AT[1], h * 0.52), p: M(AT[0] + r2 * 0.42, AT[1] - r2 * 0.9, h * 0.42 + 14 + r2 * 0.05), ms: 2600 };
      },
      roofs: (a) => (a < 1 ? { t: M(-280, 370, 0), p: M(-60, -60, 170), ms: 3000 } : { t: M(-300, 400, 0), p: M(-90, -20, 130), ms: 3000 }),
      spots: (a) => (a < 1 ? { t: M(-20, 250, 0), p: M(260, -950, 900), ms: 3400 } : { t: M(-20, 270, 0), p: M(300, -560, 470), ms: 3400 }),
    },
    floor: () => 2,
    // A tower of folded paper, this many metres tall.
    tower(m) {
      S.tower = m;
    },
    put({ line: l, tint: q } = {}) {
      S.line = l ?? S.line;
      S.tint = q ?? S.tint;
    },
    train(middle, n = 0) {
      S.wall = 1;
      S.want = [middle, n];
      S.busy = n > 0;
      if (d) start(middle, n);
    },
    // The border of a network that was trained somewhere else (tools/folds).
    show(net) {
      S.wall = 1;
      S.want = null;
      S.busy = false;
      S.right = net.right;
      left = 0;
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) field[i * N + j] = height(net, -1 + (2 * j) / (N - 1), 1 - (2 * i) / (N - 1));
      trace();
    },
    forget() {
      S.wall = 0;
      S.want = null;
      S.busy = false;
      left = 0;
    },
    snap() {
      if (brain && left) (brain.step(left), (left = 0), look());
      S.busy = false;
      tint = S.tint;
      line = S.line;
      wall = S.wall;
      tall = S.tower;
    },
    tick(dt, reduce) {
      t += reduce ? 0 : dt;
      if (left > 0 && brain) {
        // Slowly at first, so you can see it move, then faster.
        const n = Math.min(left, reduce ? left : Math.max(1, Math.min(14, Math.ceil(brain.done / 22))));
        brain.step(n);
        left -= n;
        if (++stale % 2 === 0 || !left) look();
        if (!left) (S.busy = false), changed();
        else if (stale % 8 === 0) changed();
      }
      const k = reduce ? 1 : Math.min(1, dt * 2.4);
      tint = lerp(tint, S.tint, k);
      line = lerp(line, S.line, k);
      wall = lerp(wall, S.wall, k);
      tall = lerp(tall, S.tower, reduce ? 1 : Math.min(1, dt * 3.2));
      if (tower) {
        tower.visible = tall > 0.05;
        tower.scale.set(Math.max(9, tall * 0.042) * SC, Math.max(0.01, tall) * SC, Math.max(7, tall * 0.034) * SC);
      }
      Object.assign(U.uTint, { value: tint });
      U.uLine.value = line;
      U.uWall.value = wall;
      U.uT.value = t;
    },
  };
  return api;
}
