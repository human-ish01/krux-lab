// Europe at night, from orbit, and the smallest model that can still get France wrong. The picture is
// NASA's. The borders are computed for every pixel from the model's own knobs, so they move as it learns.
//
//   put({ two, bets, blame, sheets })   start again from the book's first guess
//   step(n)   n steps, right now        run(n)   n steps, one after another, so you can watch
//   tower(km) a tower of paper in Baarle   (put({ only: true }) hides the four cities)
//   look(k)   the pin: 0 Madrid, 1 Paris, 2 Berlin, 3 Barcelona

import * as THREE from 'three';
import { add, lerp, rng, V } from '../kit.js';
import { gps, NORTH, PLACES } from '../blame.js';
import { halo, soft } from './wild/look.js';
import { dark, NOISE } from './stage.js';

let got;
const pic = (uri) => new Promise((ok, no) => {
  const i = new Image();
  i.onload = () => ok(i);
  i.onerror = no;
  i.src = uri;
});
export const loadEarth = () => (got ||= import('./earth/data.js').then((d) => Promise.all([pic(d.europe), pic(d.rest)])));

const RAD = 100, DEG = Math.PI / 180, MID = [47.5, 5.5]; // the spot straight under the camera
export const TINT = [0xf59e0b, 0x2dd4bf, 0x8b9dff, 0xf472b6]; // Madrid, Paris, Berlin, Barcelona
const T3 = TINT.map((c) => new THREE.Color(c));
const turn = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeRotationX((MID[0] - 90) * DEG)).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), -MID[1] * DEG));
// A place on the ground, x to the east, z to the south, y up.
const on = (lat, lon, up = 0) => V(Math.cos(lat * DEG) * Math.sin(lon * DEG), Math.sin(lat * DEG), Math.cos(lat * DEG) * Math.cos(lon * DEG)).multiplyScalar(RAD + up).applyQuaternion(turn).sub(V(0, RAD, 0));

export function earthSet(scene, { changed }) {
  dark(scene);
  scene.environmentIntensity = 0;
  scene.background = new THREE.Color(0x000003);
  const G = new THREE.Group(), S = { steps: 0, busy: false, two: false, sheets: 0, bets: true, blame: false, pin: 1, right: false };
  scene.add(G);
  let model = gps(), t = 0, left = 0, wait = 0, lift = 0, tint = 0;
  const shown = [0, 0, 0, 0], blamed = [0, 0, 0, 0];
  const U = { uM: { value: PLACES.map(() => new THREE.Vector2()) }, uB: { value: new Float32Array(4) }, uN: { value: 3 }, uTint: { value: 0 }, uCol: { value: T3.map((c) => new THREE.Vector3(c.r, c.g, c.b)) }, uE: { value: null }, uR: { value: null }, uIn: { value: 0 }, uT: { value: 0 }, uS: { value: 0.75 } };
  const read = () => {
    model.M.forEach((m, k) => U.uM.value[k].set(m[0], m[1] || 0));
    model.B.forEach((b, k) => (U.uB.value[k] = b));
    U.uN.value = model.n;
  };
  const WHO = /* glsl */ `
    uniform vec2 uM[4]; uniform float uB[4], uN; uniform vec3 uCol[4];
    float score(int k, vec2 ll) { return uM[k].x * ll.x + uM[k].y * (ll.y - ${NORTH.toFixed(1)}) + uB[k]; }`;
  const CHUNK = (v, f) => [`#include <common>\n#include <logdepthbuf_pars_vertex>\n${v}`, `#include <common>\n#include <logdepthbuf_pars_fragment>\n${f}`];

  // ---------- the ground ----------
  const [gv, gf] = CHUNK(
    'varying vec3 vN, vW; varying vec2 vLL; uniform vec4 uQ; void main() { vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); vLL = uv; gl_Position = projectionMatrix * viewMatrix * w;\n#include <logdepthbuf_vertex>\n}',
    `uniform sampler2D uE, uR; uniform float uTint, uIn, uT; varying vec3 vN, vW; varying vec2 vLL; ${WHO} ${NOISE}
     void main() {
       #include <logdepthbuf_fragment>
       vec2 ll = vLL; vec2 e = vec2((ll.x + 13.) / 38., (ll.y - 34.) / 26.), r = vec2((ll.x + 80.) / 180., (ll.y - 5.) / 80.);
       vec2 q = min(e, 1. - e); float in1 = smoothstep(0., .07, min(q.x, q.y)); float inR = step(0., min(min(r.x, r.y), min(1. - r.x, 1. - r.y)));
       vec3 far = mix(vec3(.0012, .0018, .0075), texture2D(uR, clamp(r, .001, .999)).rgb, inR), near = texture2D(uE, clamp(e, 0., 1.)).rgb;
       vec3 c = mix(far, near, in1); float li = max(0., dot(c, vec3(.45, .45, .1)) - .03);
       c = c * 1.15 + c * li * 3.2; c += vec3(.0035, .006, .016);
       vec3 v = normalize(cameraPosition - vW); float rim = 1. - max(0., dot(vN, v));
       // thin cloud, lit by the moon
       float cl = smoothstep(.52, .86, sF(vec3(ll * .16, 1.)) * .65 + sF(vec3(ll * .55 + 9., 3.)) * .42); c = mix(c, vec3(.020, .026, .044), cl * .42);
       vec2 fwl = fwidth(ll);
       // whose land is this? The city with the highest score.
       if (uTint > .003) {
         float a = -1e9, b = -1e9; int who = 0; vec2 ma = vec2(0.), mb = vec2(0.); for (int k = 0; k < 4; k++) { if (float(k) >= uN) break; float s = score(k, ll); if (s > a) { b = a; mb = ma; a = s; ma = uM[k]; who = k; } else if (s > b) { b = s; mb = uM[k]; } }
         vec3 col = who == 0 ? uCol[0] : who == 1 ? uCol[1] : who == 2 ? uCol[2] : uCol[3]; float g = a - b, w = max(1e-5, dot(abs(ma - mb), fwl)); float line = 1. - smoothstep(w * .9, w * 2.2, g), glow = exp(-g / (w * 14.));
         float box = smoothstep(-.02, .10, min(q.x, q.y));
         c += uTint * box * (col * (.030 + .16 * li) + vec3(1., .97, .9) * line * .95 + col * glow * .22);
       }
       c = mix(c, vec3(.035, .085, .22), pow(rim, 3.2) * .85);
       gl_FragColor = vec4(c * uIn, 1.);
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
     }`,
  );
  const ground = new THREE.BufferGeometry();
  {
    const nx = 200, ny = 150, p = [], n = [], u = [], ix = [];
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
      const lon = -95 + (205 * i) / nx, lat = 2 + (86 * j) / ny, w = on(lat, lon);
      p.push(w.x, w.y, w.z);
      w.y += RAD;
      w.normalize();
      n.push(w.x, w.y, w.z);
      u.push(lon, lat);
    }
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const a = j * (nx + 1) + i;
      ix.push(a, a + 1, a + nx + 2, a, a + nx + 2, a + nx + 1);
    }
    ground.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    ground.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3));
    ground.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2));
    ground.setIndex(ix);
  }
  add(G, ground, new THREE.ShaderMaterial({ uniforms: U, vertexShader: gv, fragmentShader: gf }), 0, 0, 0, false).frustumCulled = false;

  // ---------- the air, and the stars ----------
  const [av, af] = CHUNK('varying vec3 vW; void main() { vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w;\n#include <logdepthbuf_vertex>\n}', `uniform float uIn; varying vec3 vW;
     void main() {
       #include <logdepthbuf_fragment>
       vec3 o = cameraPosition - vec3(0., ${-RAD}., 0.), d = normalize(vW - cameraPosition); float b = length(o - d * dot(o, d)), h = b - ${RAD}.;
       float a = exp(-max(h, 0.) / 1.05) * smoothstep(-1.2, .25, h), g = exp(-pow((h - 1.55) / .42, 2.)) * .22; float dawn = pow(max(0., dot(normalize(d.xz + 1e-5), normalize(vec2(.96, -.28)))), 7.);
       vec3 c = vec3(.055, .16, .46) * a * 1.25 + vec3(.10, .30, .16) * g + dawn * (vec3(1., .42, .14) * exp(-max(h, 0.) / .55) + vec3(.16, .34, .85) * exp(-max(h, 0.) / 2.1)) * smoothstep(-1.6, .2, h) * .95;
       gl_FragColor = vec4(c * uIn, 1.);
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
     }`);
  const air = add(G, new THREE.SphereGeometry(RAD + 12, 96, 64), new THREE.ShaderMaterial({ side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: U, vertexShader: av, fragmentShader: af }), 0, -RAD, 0, false);
  air.frustumCulled = false;
  const r = rng(6), at = [], cs = [];
  for (let k = 0; k < 3400; k++) {
    const v = V(r() - 0.5, r() - 0.5, r() - 0.5).normalize().multiplyScalar(420), b = r() ** 5 * 1.2 + 0.12, w = r();
    at.push(v.x, v.y, v.z);
    cs.push(b * (0.85 + 0.25 * w), b * 0.93, b * (1.12 - 0.25 * w));
  }
  const sg = new THREE.BufferGeometry();
  sg.setAttribute('position', new THREE.Float32BufferAttribute(at, 3));
  sg.setAttribute('color', new THREE.Float32BufferAttribute(cs, 3));
  const stars = new THREE.Points(sg, new THREE.PointsMaterial({ size: 1.7, sizeAttenuation: false, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  stars.frustumCulled = false;
  stars.renderOrder = -3;
  G.add(stars);

  // ---------- the four cities ----------
  const beamMap = (() => {
    const c = document.createElement('canvas');
    c.width = 4;
    c.height = 128;
    const g = c.getContext('2d'), l = g.createLinearGradient(0, 0, 0, 128);
    l.addColorStop(0, 'rgba(255,255,255,.95)');
    l.addColorStop(1, 'rgba(255,255,255,.30)');
    g.fillStyle = l;
    g.fillRect(0, 0, 4, 128);
    return new THREE.CanvasTexture(c);
  })();
  const cities = PLACES.map((p, k) => {
    const g = new THREE.Group(), pos = on(...p.at, 0.02);
    g.position.copy(pos);
    g.quaternion.setFromUnitVectors(V(0, 1, 0), pos.clone().add(V(0, RAD, 0)).normalize());
    G.add(g);
    const col = T3[k], tall = new THREE.CylinderGeometry(0.42, 0.42, 1, 40, 1, true), glow = new THREE.MeshBasicMaterial({ map: beamMap, color: col.clone().multiplyScalar(1.5), transparent: true, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
    tall.translate(0, 0.5, 0);
    const bar = new THREE.Mesh(tall, glow), core = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 1, 20).translate(0, 0.5, 0), new THREE.MeshBasicMaterial({ color: col.clone().lerp(new THREE.Color(1, 1, 1), 0.55).multiplyScalar(1.6) })), cap = halo(TINT[k], 3.4, 0.9), ring = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.78, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: col, transparent: true, side: THREE.DoubleSide, depthWrite: false }));
    ring.position.y = 0.03;
    // Blame: red pushes down on whoever was too loud, white pulls up whoever was too quiet.
    const arrow = new THREE.Group(), am = new THREE.MeshBasicMaterial({ color: 0xff4a3d });
    arrow.add(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 1, 16).translate(0, 0.5, 0), am), new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.95, 24).translate(0, 0.47, 0), am));
    g.add(bar, core, cap, ring, arrow);
    return { g, bar, core, cap, ring, arrow, am, up: pos };
  });
  // The pin: where you say you are.
  const pin = new THREE.Group(), pm = new THREE.MeshBasicMaterial({ color: 0xffffff });
  pin.add(new THREE.Mesh(new THREE.SphereGeometry(0.34, 24, 16).translate(0, 1.5, 0), pm), new THREE.Mesh(new THREE.ConeGeometry(0.2, 1.35, 20).rotateX(Math.PI).translate(0, 0.68, 0), pm), halo(0xffffff, 3, 0.7));
  pin.children[2].position.y = 1.5;
  G.add(pin);

  // ---------- one glass sheet for each city ----------
  const [sv, sf] = CHUNK(`uniform float uUp, uGrow, uS; uniform vec2 uMe; uniform float uMb; varying vec2 vLL; varying float vH; varying vec3 vW; attribute vec3 aN; void main() { vLL = uv; float h = uMe.x * uv.x + uMe.y * (uv.y - ${NORTH.toFixed(1)}) + uMb; vH = h; vec4 w = modelMatrix * vec4(position + aN * (3.4 + clamp(h, -5., 14.) * uS) * uGrow, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w;\n#include <logdepthbuf_vertex>\n}`,
    `uniform float uGrow; uniform vec3 uMine; uniform int uK; varying vec2 vLL; varying float vH; varying vec3 vW; ${WHO}
     void main() {
       #include <logdepthbuf_fragment>
       float top = -1e9; for (int k = 0; k < 4; k++) { if (float(k) >= uN) break; if (k != uK) top = max(top, score(k, vLL)); }
       float g = vH - top; bool win = g > 0.; vec2 e = vec2((vLL.x + 11.) / 32., (vLL.y - 35.5) / 21.), q = min(e, 1. - e); float edge = 1. - smoothstep(.003, .012, min(q.x, q.y));
       vec2 gr = abs(fract(vLL / 2.) - .5); float grid = smoothstep(.5 - fwidth(vLL.x) * .7, .5, max(gr.x, gr.y)); float w = fwidth(g), line = (1. - smoothstep(w, w * 2.4, abs(g))) * step(1e-5, w);
       float cut = smoothstep(-5.2, -4.4, vH); float a = (win ? .34 + .16 * grid : .05 + .05 * grid) + edge * .5 + line * .9; vec3 c = uMine * (win ? 1. : .6) + line * vec3(.9);
       gl_FragColor = vec4(c * 1.1, a * uGrow * cut);
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
     }`);
  const sheetG = new THREE.BufferGeometry();
  {
    const nx = 48, ny = 36, p = [], n = [], u = [], ix = [];
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
      const lon = -11 + (32 * i) / nx, lat = 35.5 + (21 * j) / ny, w = on(lat, lon);
      p.push(w.x, w.y, w.z);
      w.y += RAD;
      w.normalize();
      n.push(w.x, w.y, w.z);
      u.push(lon, lat);
    }
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const a = j * (nx + 1) + i;
      ix.push(a, a + 1, a + nx + 2, a, a + nx + 2, a + nx + 1);
    }
    sheetG.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    sheetG.setAttribute('aN', new THREE.Float32BufferAttribute(n, 3));
    sheetG.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2));
    sheetG.setIndex(ix);
  }
  const grow = { value: 0 }, sheets = PLACES.map((_, k) => {
    const m = new THREE.ShaderMaterial({ transparent: true, side: THREE.DoubleSide, depthWrite: false, vertexShader: sv, fragmentShader: sf, uniforms: { ...U, uGrow: grow, uK: { value: k }, uMine: { value: U.uCol.value[k] }, uMe: { value: U.uM.value[k] }, uMb: { value: 0 } } });
    const s = add(G, sheetG, m, 0, 0, 0, false);
    s.frustumCulled = false;
    s.renderOrder = 4 + k;
    return s;
  });

  // A tower of folded paper, standing in Baarle. One step of this world is 63.7 km.
  const TOWN = on(51.44, 4.93), towerUp = TOWN.clone().add(V(0, RAD, 0)).normalize(), tower = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 24, 1, true).translate(0, 0.5, 0), new THREE.ShaderMaterial({
    uniforms: U,
    vertexShader: '#include <common>\n#include <logdepthbuf_pars_vertex>\nvarying vec3 vW, vN; varying float vY; void main() { vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); vY = position.y; gl_Position = projectionMatrix * viewMatrix * w;\n#include <logdepthbuf_vertex>\n}',
    fragmentShader: `#include <common>
      #include <logdepthbuf_pars_fragment>
      varying vec3 vW, vN; varying float vY; uniform float uIn; ${NOISE}
      void main() {
        #include <logdepthbuf_fragment>
        float h = length(vW + vec3(0., ${RAD}., 0.)) - ${RAD}., sun = max(0., dot(vN, normalize(vec3(.96, .10, -.28)))), band = .74 + .34 * sN(vec3(h * 26., 1., 1.)) + .12 * sN(vec3(h * 140., 5., 1.));
        vec3 c = vec3(.92, .87, .76) * band * (vec3(.10, .13, .22) + vec3(1.25, 1.2, 1.1) * max(0., dot(vN, normalize(vec3(-.75, .1, .66)))) + vec3(1.5, .95, .55) * sun * smoothstep(-.1, .9, h) + vec3(1., .62, .30) * .5 * exp(-h * 9.));
        gl_FragColor = vec4(c * uIn, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  let tall = 0;
  tower.position.copy(TOWN);
  tower.quaternion.setFromUnitVectors(V(0, 1, 0), towerUp);
  tower.frustumCulled = false;
  G.add(tower);

  const ready = loadEarth().then(([e, q]) => {
    for (const [k, i] of [['uE', e], ['uR', q]]) {
      const x = new THREE.Texture(i);
      x.colorSpace = THREE.SRGBColorSpace;
      x.anisotropy = 8;
      x.needsUpdate = true;
      U[k].value = x;
    }
    U.uIn.value = 1;
    changed();
  });

  function pinAt(at) {
    const p = on(...at, 0.05);
    pin.position.copy(p);
    pin.quaternion.setFromUnitVectors(V(0, 1, 0), p.clone().add(V(0, RAD, 0)).normalize());
  }
  let hop = null;
  function one(rate) {
    const { at, k } = model.step(rate);
    hop = at;
    S.steps = model.steps;
    S.pin = k;
    S.right = model.right();
    read();
  }
  const up = (k, h) => cities[k].up.clone().add(V(0, RAD, 0)).normalize().multiplyScalar(h).add(cities[k].up);
  const api = {
    G,
    full: true,
    near: 0.5,
    far: 900,
    ready,
    s: S,
    get model() {
      return model;
    },
    tags: PLACES.map((p, k) => [p.name, () => (k < model.n ? up(k, Math.max(0.9, (S.blame ? Math.abs(blamed[k]) * 6 + 1.4 : S.bets ? shown[k] * 9 : 0) + 1.1)) : null), 'c' + k]),
    shots: {
      wide: (a) => (a < 1 ? { t: V(-2, 0, -2), p: V(-16, 58, 66), fit: 46, ms: 2600 } : { t: V(-3, 0, 1.5), p: V(-17, 31, 50), ms: 2600 }),
      orbit: (a) => (a < 1 ? { t: V(2, 0, -12), p: V(-22, 40, 92), ms: 3200 } : { t: V(3, 1, -10), p: V(-30, 23, 64), ms: 3200 }),
      top: (a) => (a < 1 ? { t: V(0, 0, 1), p: V(-1, 92, 18), fit: 42, ms: 2400 } : { t: V(0, 0, 0), p: V(-2, 50, 20), ms: 2400 }),
      paris: (a) => (a < 1 ? { t: V(-5, 1, 3), p: V(-15, 24, 40), fit: 26, ms: 2200 } : { t: V(-6, 1, 7), p: V(-15, 20, 35), ms: 2200 }),
      // Low over the ground, so the edge of the world is behind it.
      tower: (a) => {
        const h = Math.max(0.5, (S.tower || 0) / 63.7), b = Math.max(1, 1.2 / a), c = TOWN.clone().addScaledVector(towerUp, h * 0.52), r2 = h * 2.1 * b;
        return { t: c, p: c.clone().add(V(-r2 * 0.50, r2 * 0.10 + 0.1, r2 * 0.88)), ms: 2800 };
      },
      sheets: (a) => (a < 1 ? { t: V(0, 4, 0), p: V(-34, 44, 62), fit: 46, ms: 2600 } : { t: V(0, 4, -1), p: V(-28, 25, 40), ms: 2600 }),
    },
    // Only the ground at night, and a tower of paper this many kilometres tall.
    tower(km) {
      S.tower = km;
    },
    put({ two = false, bets = true, blame = false, sheets: sh = false, tint: ti = true, pin: k = 1, steps = 0, only = false } = {}) {
      model = gps(two);
      S.only = only;
      S.tower = 0;
      Object.assign(S, { steps: 0, busy: false, two, bets, blame, sheets: +sh, tint: +ti, pin: k, right: false });
      left = 0;
      hop = null;
      if (steps) api.step(steps);
      S.pin = k;
      read();
      pinAt(PLACES[k].at);
    },
    show(o) {
      Object.assign(S, o);
    },
    look(k) {
      S.pin = k;
      hop = null;
      pinAt(PLACES[k].at);
    },
    step(n = 1) {
      for (let k = 0; k < n; k++) one(S.two ? 0.02 : 0.05);
      if (hop) pinAt(hop);
      return S.right;
    },
    run(n) {
      left = n;
      wait = 0;
      S.busy = true;
    },
    get enough() {
      return S.two ? 400 : 100;
    },
    snap() {
      if (left) api.step(left);
      left = 0;
      S.busy = false;
      if (!S.two || model.steps) S.pin = Math.min(S.pin, model.n - 1);
      const p = model.bets(PLACES[S.pin].at);
      for (let k = 0; k < 4; k++) (shown[k] = p[k] || 0), (blamed[k] = (p[k] || 0) - (k === S.pin ? 1 : 0));
      lift = S.sheets;
      tint = S.tint;
      tall = S.tower;
    },
    tick(dt, reduce) {
      t += reduce ? 0 : dt;
      U.uT.value = t;
      if (left > 0) {
        wait -= dt;
        while (wait <= 0 && left > 0) {
          const many = S.two ? 2 : 1;
          api.step(Math.min(left, many));
          left -= many;
          wait += S.steps < 12 ? 0.16 : 0.045;
        }
        if (left <= 0) (left = 0), (S.busy = false), api.look(1), changed();
      }
      const k1 = Math.min(1, dt * (S.busy ? 14 : 4)), p = model.bets(PLACES[S.pin].at);
      lift = lerp(lift, S.sheets, Math.min(1, dt * 2.4));
      tint = lerp(tint, S.tint, Math.min(1, dt * 2.4));
      U.uTint.value = tint;
      if (U.uE.value) U.uIn.value = S.only ? 0.42 : 1;
      tall = lerp(tall, S.tower, reduce ? 1 : Math.min(1, dt * 3.2));
      const high = tall / 63.7;
      tower.visible = high > 0.001;
      tower.scale.set(Math.max(0.010, high * 0.022), Math.max(1e-4, high), Math.max(0.010, high * 0.022));
      grow.value = lift;
      sheets.forEach((s, k) => ((s.visible = lift > 0.01 && k < model.n), (s.material.uniforms.uMb.value = U.uB.value[k])));
      cities.forEach((c, k) => {
        c.g.visible = k < model.n && !S.only;
        shown[k] = lerp(shown[k], p[k] || 0, k1);
        blamed[k] = lerp(blamed[k], (p[k] || 0) - (k === S.pin ? 1 : 0), k1);
        const h = Math.max(0.02, S.bets && !S.sheets ? shown[k] * 9 : 0.02);
        c.bar.scale.y = c.core.scale.y = h;
        c.cap.position.y = h;
        c.cap.material.opacity = 0.35 + 0.55 * shown[k];
        c.ring.scale.setScalar(1 + 0.12 * Math.sin(t * 2.6 + k));
        const b = blamed[k], len = Math.abs(b) * 5.4;
        c.arrow.visible = S.blame && len > 0.12;
        c.am.color.set(b > 0 ? 0xff4a3d : 0xffffff);
        const [shaft, tip] = c.arrow.children;
        shaft.scale.y = Math.max(0.01, len - 0.5);
        // Too loud: the arrow comes down on it. Too quiet: the arrow lifts it.
        c.arrow.position.set(1.05, 0.15, 0);
        shaft.position.y = b > 0 ? 0.7 : 0;
        tip.rotation.x = b > 0 ? Math.PI : 0;
        tip.position.y = b > 0 ? 0.95 : len - 0.55;
      });
      pin.children[2].material.opacity = 0.55 + 0.2 * Math.sin(t * 4);
      pin.visible = !S.sheets && !S.only;
    },
  };
  api.put();
  return api;
}
