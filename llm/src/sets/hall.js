// Inside Tiny, big enough to walk into. Every knob is one of its 5,771 real knobs, standing in the
// wall it belongs to. Every rod carries one number from wall to wall. Going in, the light is what each
// neuron really says. Coming back, it is the blame each one really gets (blame.js).
//
//   meet({ sure })     dark, waiting. `sure` uses the fixed Tiny, which says Paris
//   go()               the question runs in, wall by wall, and the answer lights up
//   back(n)            blame walks back through n walls (0 to 4)        lit(k)  jump: how far it has come
//   blamed(on)         every knob glows by its own share of the blame
//   twist()            every knob turns a hair against its blame

import * as THREE from 'three';
import { add, lerp, rng, V } from '../kit.js';
import { BABY, fixed, GUILT, trace } from '../blame.js';
import { AT, KNOBS, WORDS } from '../tiny.js';
import { halo } from './wild/look.js';
import { dark, NOISE } from './stage.js';

const small = matchMedia('(max-width: 760px), (pointer: coarse)').matches;
const TEAL = new THREE.Color(0x2dd4bf), RED = new THREE.Color(0xff3b30), WARM = new THREE.Color(0xffb347);
// Walls, from the words you typed to the answer. How many knobs across and up, and where each stands.
const GAP = 21, WALLS = [{ from: AT.words, n: AT.one, across: 34 }, { from: AT.one, n: AT.two - AT.one, across: 41 }, { from: AT.two, n: AT.out - AT.two, across: 29 }, { from: AT.out, n: KNOBS - AT.out, across: 80 }];
const WIDE = [13, 15, 13, 19], TALL = [9.2, 10.2, 10.2, 11];
const Z = (w) => 22 - w * GAP, LIFT = 1.2, OUT = Z(3) - 12;
const ease = (x) => (x = Math.min(1, Math.max(0, x))) * x * (3 - 2 * x);

export function hallSet(scene, { changed }) {
  dark(scene);
  scene.background = new THREE.Color(0x030407);
  scene.fog = new THREE.FogExp2(0x04060b, 0.0085);
  scene.environmentIntensity = 0.55;
  const G = new THREE.Group(), S = { fwd: 0, back: 0, busy: false, guilt: 0, sure: false, twisted: 0 };
  scene.add(G);
  const top = new THREE.DirectionalLight(0xbfd4ff, 0.8);
  top.position.set(-24, 60, 16);
  scene.add(top);
  const wash = [0, 1, 2, 3].map((w) => {
    const l = new THREE.PointLight(0x2dd4bf, 0, 34, 1.5);
    l.position.set(0, 9, Z(w) + 9);
    scene.add(l);
    return l;
  });
  let t = 0, fwd = 0, goal = 0, back = 0, want = 0, guilt = 0, twist = 0, now = trace(), healed = null;
  const U = { uF: { value: 0 }, uB: { value: 0 }, uT: { value: 0 }, uG: { value: 0 }, uTwist: { value: 0 } };

  // ---------- the knobs ----------
  const prof = small ? [[1, 0], [0.86, 0.9], [0.7, 1]] : [[1, 0], [1, 0.16], [0.86, 0.24], [0.80, 0.88], [0.66, 1]];
  const kg = new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r * 0.5, y)), small ? 8 : 14), cap = new THREE.CircleGeometry(prof.at(-1)[0] * 0.5, small ? 8 : 14).rotateX(-Math.PI / 2).translate(0, 1, 0), mark = new THREE.BoxGeometry(0.09, 0.05, 0.34).translate(0, 1.0, 0.17);
  const join = (list) => {
    const p = [], n = [], ix = [], m = [];
    for (const [g, v] of list) {
      const o = p.length / 3, a = g.attributes.position, b = g.attributes.normal;
      for (let k = 0; k < a.count; k++) p.push(a.getX(k), a.getY(k), a.getZ(k)), n.push(b.getX(k), b.getY(k), b.getZ(k)), m.push(v);
      g.index ? g.index.array.forEach((i) => ix.push(i + o)) : a.array.forEach((_, i) => i < a.count && ix.push(i + o));
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3));
    g.setAttribute('aMark', new THREE.Float32BufferAttribute(m, 1));
    g.setIndex(ix);
    return g;
  };
  // Lay a knob on its back so it faces the way you came from.
  const knobG = join([[kg, 0], [cap, 0], [mark, 1]]).rotateX(Math.PI / 2);
  const wall = new Float32Array(KNOBS), share = new Float32Array(KNOBS), high = Math.max(...GUILT.map(Math.abs)), turns = new Float32Array(KNOBS);
  const r = rng(8), spots = [];
  WALLS.forEach((q, w) => {
    const cols = q.across, rows = Math.ceil(q.n / cols) || 1, dx = WIDE[w] / cols, dy = TALL[w] / rows, n = w ? q.n : q.n - q.from;
    for (let j = 0; j < n; j++) spots.push([w, ((j % cols) - (cols - 1) / 2) * dx, LIFT + TALL[w] - (Math.floor(j / cols) + 0.5) * dy, Math.min(dx, dy) * 0.9]);
  });
  const knobM = new THREE.MeshStandardMaterial({ color: 0x1b1715, roughness: 0.34, metalness: 0.25 });
  knobM.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aMark, aWall, aShare, aTurn; varying float vMk, vWl, vSh, vR; uniform float uTwist;')
      .replace('#include <beginnormal_vertex>', 'float tw = aTurn * 2.4 + uTwist * (.5 + 2.6 * aShare) * (fract(aTurn * 7.) > .5 ? 1. : -1.); mat2 sp = mat2(cos(tw), sin(tw), -sin(tw), cos(tw)); vec3 objectNormal = vec3(normal); objectNormal.xy = sp * objectNormal.xy;')
      .replace('#include <begin_vertex>', 'vec3 transformed = vec3(position); transformed.xy = sp * transformed.xy; vMk = aMark; vWl = aWall; vSh = aShare; vR = length(position.xy);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uF, uB, uG, uT; varying float vMk, vWl, vSh, vR;')
      .replace('#include <color_fragment>', 'diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.62, .58, .50), vMk);')
      .replace('#include <emissivemap_fragment>', `
        float here = step(.001, uF) * smoothstep(vWl - .12, vWl + .05, uF) * exp(-max(0., uF - vWl) * 1.5), came = smoothstep(4. - vWl - 1.02, 4. - vWl - .9, uB);
        float sh = pow(vSh, .85), hot = max(uG, came) * sh;
        totalEmissiveRadiance += vec3(.03, .42, .37) * here * (.30 + .7 * vMk) + vec3(1., .075, .035) * hot * (1.5 + .25 * sin(uT * 3. + vWl)) + vec3(1., .42, .22) * hot * hot * (.7 + 1.6 * vMk);`);
  };
  const knobs = new THREE.InstancedMesh(knobG, knobM, KNOBS), o = new THREE.Object3D();
  spots.forEach(([w, x, y, s], k) => {
    o.position.set(x, y, Z(w) + 0.25);
    o.scale.setScalar(s);
    o.updateMatrix();
    knobs.setMatrixAt(k, o.matrix);
    wall[k] = w;
    share[k] = Math.abs(GUILT[k]) / high;
    turns[k] = r();
  });
  knobG.setAttribute('aWall', new THREE.InstancedBufferAttribute(wall, 1));
  knobG.setAttribute('aShare', new THREE.InstancedBufferAttribute(share, 1));
  knobG.setAttribute('aTurn', new THREE.InstancedBufferAttribute(turns, 1));
  knobs.frustumCulled = false;

  // ---------- the walls they sit in ----------
  const twin = new THREE.Group(); // everything once more, upside down, for the polished floor
  const both = (m) => {
    G.add(m);
    const c = m.isInstancedMesh ? new THREE.InstancedMesh(m.geometry, m.material, m.count) : m.clone();
    if (m.isInstancedMesh) c.instanceMatrix = m.instanceMatrix;
    c.frustumCulled = false;
    twin.add(c);
    return m;
  };
  twin.scale.y = -1;
  G.add(twin);
  both(knobs);
  const plate = new THREE.MeshStandardMaterial({ color: 0x0c0e12, roughness: 0.42, metalness: 0.7 }), edge = new THREE.MeshStandardMaterial({ color: 0x2a2f37, roughness: 0.3, metalness: 0.9 });
  const box = (w, h, d, m, x, y, z) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    b.position.set(x, y, z);
    return both(b);
  };
  WALLS.forEach((_, w) => {
    const W = WIDE[w], H = TALL[w], y = LIFT + H / 2;
    box(W + 0.5, H + 0.5, 0.3, plate, 0, y, Z(w));
    for (const s of [-1, 1]) box(0.32, H + LIFT + 0.6, 0.9, edge, s * (W / 2 + 0.42), (H + LIFT + 0.6) / 2, Z(w));
    box(W + 1.2, 0.34, 0.9, edge, 0, LIFT + H + 0.42, Z(w));
    box(W + 1.2, 0.30, 0.9, edge, 0, LIFT - 0.42, Z(w));
  });
  // Ribs and light strips along the hall, so you feel how long it is.
  const strip = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.16, 0.26, 0.34) });
  for (let k = 0; k < 9; k++) {
    const z = 36 - k * 13.5;
    box(0.7, 19, 0.8, plate, -17, 9.5, z), box(0.07, 15, 0.07, strip, -16.6, 9, z + 0.42);
    box(0.7, 19, 0.8, plate, 60, 9.5, z), box(77, 0.8, 0.8, plate, 21.5, 19, z);
  }
  for (const s of [-1, 1]) box(0.12, 0.05, 150, strip, s * 14.6, 0.04, -28);

  // ---------- the rods: one number each ----------
  const rods = [], seats = (n, cols, W, H) => Array.from({ length: n }, (_, k) => [((k % cols) - (cols - 1) / 2) * (W / cols), LIFT + H - (Math.floor(k / cols) + 0.5) * (H / Math.ceil(n / cols))]);
  const S0 = seats(40, 8, 12, 9), S1 = seats(28, 7, 12.4, 9.4), S2 = seats(28, 7, 12.4, 9.4), BAR = 17.6 / WORDS.length, bx = (k) => (k - (WORDS.length - 1) / 2) * BAR;
  const line = (a, b, w, i) => rods.push({ a, b, w, i });
  S0.forEach((p, i) => line(V(p[0], p[1], Z(0) - 0.2), V(S0[i][0] * 1.08, p[1], Z(1) + 0.55), 0, i));
  S1.forEach((p, i) => line(V(p[0], p[1], Z(1) - 0.2), V(p[0], p[1], Z(2) + 0.55), 1, i));
  S2.forEach((p, i) => line(V(p[0], p[1], Z(2) - 0.2), V(p[0] * 1.15, p[1], Z(3) + 0.55), 2, i));
  WORDS.forEach((_, i) => line(V(bx(i), 4.2, Z(3) - 0.2), V(bx(i), 0.6, OUT), 3, i));
  const rodG = new THREE.CylinderGeometry(1, 1, 1, small ? 6 : 10, 1, true).rotateX(Math.PI / 2).translate(0, 0, 0.5), A = new Float32Array(rods.length), B = new Float32Array(rods.length), W1 = new Float32Array(rods.length);
  const rodV = `attribute float aA, aB, aW; varying float vA, vB, vWl, vS; varying vec3 vN, vE; void main() { vA = aA; vB = aB; vWl = aW; vS = position.z; vec4 e = modelViewMatrix * instanceMatrix * vec4(position, 1.); vN = normalize(normalMatrix * mat3(instanceMatrix) * normal); vE = normalize(-e.xyz); gl_Position = projectionMatrix * e;\n#include <logdepthbuf_vertex>\n}`;
  const rodF = (fat) => `#include <common>
    #include <logdepthbuf_pars_fragment>
    uniform float uF, uB, uT; varying float vA, vB, vWl, vS; varying vec3 vN, vE;
    void main() {
      #include <logdepthbuf_fragment>
      float f = uF - vWl - .5, s = vS * .5; // the light leaves a wall half a beat after it got there
      float head = clamp(f * 2., 0., 1.), on = smoothstep(vS - .02, vS + .06, head) * step(.001, f), wave = exp(-pow((vS - head) * 7., 2.)) * step(.001, f) * step(head, .999);
      float g = uB - (3. - vWl) - .02, h2 = clamp(g * 1.5, 0., 1.), ob = smoothstep(1. - h2 - .02, 1. - h2 + .06, vS) * step(.001, g), wb = exp(-pow((vS - (1. - h2)) * 6., 2.)) * step(.001, g) * step(h2, .999);
      float a = abs(vA), b = abs(vB), run = .82 + .18 * sin(vS * 26. - uT * 7.), nub = .82 + .18 * sin(vS * 26. + uT * 7.);
      vec3 cool = vec3(.10, .92, .80) * (a * on * (1. - .82 * smoothstep(0., .4, uB)) * run + wave * (.4 + a)), heat = vec3(1., .12, .06) * (b * ob * nub * 1.25 + wb * (.5 + b));
      float face = abs(dot(normalize(vN), normalize(vE)));
      ${fat ? 'vec3 c = (cool * .20 + heat * .34) * pow(face, 2.4); gl_FragColor = vec4(c, 1.);' : 'vec3 c = cool * 1.5 + heat * 1.9 + vec3(.022, .028, .036) * (.4 + .6 * face); c += (cool + heat) * pow(face, 3.) * .8; gl_FragColor = vec4(c, 1.);'}
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`;
  const VS = '#include <common>\n#include <logdepthbuf_pars_vertex>\n' + rodV;
  rodG.setAttribute('aA', new THREE.InstancedBufferAttribute(A, 1));
  rodG.setAttribute('aB', new THREE.InstancedBufferAttribute(B, 1));
  rodG.setAttribute('aW', new THREE.InstancedBufferAttribute(W1, 1));
  const lay = (mat, size) => {
    const m = new THREE.InstancedMesh(rodG, mat, rods.length);
    rods.forEach((q, k) => {
      o.position.copy(q.a);
      o.lookAt(q.b);
      const s = q.w === 3 ? 0.55 : 1;
      o.scale.set(size * s, size * s, q.a.distanceTo(q.b));
      o.updateMatrix();
      m.setMatrixAt(k, o.matrix);
      W1[k] = q.w;
    });
    o.rotation.set(0, 0, 0);
    m.frustumCulled = false;
    return both(m);
  };
  lay(new THREE.ShaderMaterial({ uniforms: U, vertexShader: VS, fragmentShader: rodF(false) }), 0.075);
  lay(new THREE.ShaderMaterial({ uniforms: U, vertexShader: VS, fragmentShader: rodF(true), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), 0.42);

  // ---------- the answers: one tower for each word it knows ----------
  const towers = WORDS.map((w, k) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(BAR * 0.72, 1, BAR * 0.72).translate(0, 0.5, 0), new THREE.MeshBasicMaterial({ color: 0x111111 }));
    m.position.set(bx(k), 0.02, OUT);
    m.frustumCulled = false;
    both(m);
    return m;
  });
  const glow = halo(0xffffff, 9, 0), glow2 = halo(0xff4433, 12, 0);
  G.add(glow, glow2);

  // ---------- the floor: black glass over the mirrored hall ----------
  const floorM = new THREE.MeshStandardMaterial({ color: 0x05070a, roughness: 0.35, metalness: 0.2, transparent: true, opacity: 0.86 });
  floorM.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW3;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW3 = (modelMatrix * vec4(transformed, 1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW3; ${NOISE}`).replace('#include <color_fragment>', 'float sm = sF(vW3 * .35); vec2 j = abs(fract(vW3.xz / 4.5) - .5); float seam = smoothstep(.492, .497, max(j.x, j.y)); diffuseColor.a = mix(.78, .94, smoothstep(.35, .7, sm)) + seam * .1; diffuseColor.rgb *= 1. - .5 * seam;');
  };
  const floor = add(G, new THREE.PlaneGeometry(260, 260).rotateX(-Math.PI / 2), floorM, 0, 0, -20, false);
  floor.renderOrder = 1;

  // Dust in the air.
  const dustN = small ? 260 : 700, dp = new Float32Array(dustN * 3).map((_, k) => (k % 3 === 0 ? (r() - 0.5) * 34 : k % 3 === 1 ? r() * 17 : 34 - r() * 110)), dg = new THREE.BufferGeometry();
  dg.setAttribute('position', new THREE.BufferAttribute(dp, 3));
  const dust = new THREE.Points(dg, new THREE.PointsMaterial({ color: 0x8fb6d8, size: 0.07, transparent: true, opacity: 0.4, depthWrite: false, blending: THREE.AdditiveBlending }));
  dust.frustumCulled = false;
  G.add(dust);

  function feed() {
    const m = (a) => Math.max(1e-9, ...a.map(Math.abs)), scale = { 0: m(now.a0), 3: 1 }, bs = [m(now.e0), m(now.e1), m(now.e2), m(now.e)], act = [now.a0, now.a1, now.a2, now.out], bl = [now.e0, now.e1, now.e2, now.e];
    rods.forEach((q, k) => {
      A[k] = q.w === 3 ? Math.sqrt(now.out[q.i]) : Math.abs(act[q.w][q.i]) / (scale[q.w] || 1);
      B[k] = Math.abs(bl[q.w][q.i]) / bs[q.w];
    });
    rodG.attributes.aA.needsUpdate = rodG.attributes.aB.needsUpdate = true;
  }
  const idx = (w) => WORDS.indexOf(w), at = (w, up) => V(bx(idx(w)), up, OUT);
  const api = {
    G,
    full: true,
    near: 0.3,
    far: 320,
    s: S,
    tags: [
      ['madrid', () => (fwd > 3.9 ? at('madrid', 0.9 + now.out[idx('madrid')] * 9) : null), 'madrid'],
      ['paris', () => (fwd > 3.9 ? at('paris', 0.9 + now.out[idx('paris')] * 9) : null), 'paris'],
      ['what you typed', () => V(0, LIFT + TALL[0] + 1.5, Z(0)), 'in'],
      ['the answer', () => V(0, LIFT + TALL[3] + 1.6, Z(3)), 'out'],
    ],
    shots: {
      long: (a) => (a < 1 ? { t: V(-1, 5.4, -14), p: V(22, 15, 62), ms: 3000 } : { t: V(-4, 5.0, -12), p: V(17, 11.5, 45), ms: 3000 }),
      enter: (a) => ({ t: V(0, 5.6, 10), p: V(a < 1 ? 3 : 4, 6.2, a < 1 ? 58 : 44), ms: 2600 }),
      side: (a) => (a < 1 ? { t: V(-1, 4.6, -10), p: V(27, 12, 33), ms: 3000 } : { t: V(0, 4.4, -11), p: V(47, 14, 12), ms: 3000 }),
      close: (a) => (a < 1 ? { t: V(0, 5.4, Z(1)), p: V(8, 7.4, Z(1) + 21), ms: 2600 } : { t: V(-0.6, 5.2, Z(1)), p: V(6.5, 6.6, Z(1) + 12.5), ms: 2600 }),
      last: (a) => (a < 1 ? { t: V(0, 4.4, Z(3) - 2), p: V(-12, 8, Z(3) - 38), ms: 2800 } : { t: V(1, 3.9, Z(3) - 5), p: V(-9, 5.6, Z(3) - 29), ms: 2800 }),
      // Running beside the light.
      chase: (a) => (a < 1 ? { t: V(0, 4.6, Z(3) - 4), p: V(13, 9, Z(3) + 30), ms: 5400 } : { t: V(0, 4.6, Z(3) - 6), p: V(13, 7.4, Z(2) + 6), ms: 5400 }),
      end: (a) => (a < 1 ? { t: V(-2, 4.6, OUT), p: V(-15, 8.5, OUT - 30), ms: 5400 } : { t: V(-1, 4.4, OUT + 3), p: V(-12, 6.4, OUT - 21), ms: 5400 }),
      face: (a) => (a < 1 ? { t: V(0, 5.8, Z(2)), p: V(10, 8, Z(2) + 19), ms: 2600 } : { t: V(-1, 5.6, Z(2) + 1), p: V(8.5, 7, Z(2) + 14), ms: 2600 }),
    },
    floor: () => 0.6,
    meet({ sure = false, forward = 0, guilt: g = 0 } = {}) {
      if (sure) healed ||= fixed().w;
      now = trace(sure ? healed : BABY);
      Object.assign(S, { sure, busy: false, guilt: +g, fwd: forward, back: 0, twisted: 0 });
      goal = forward;
      want = 0;
      feed();
      fwd = forward;
      back = 0;
    },
    go() {
      fwd = 0;
      goal = 4.6;
      S.fwd = 4.6;
      S.busy = true;
    },
    back(n) {
      if (fwd < 4) fwd = goal = S.fwd = 4.6;
      S.back = want = n;
      S.busy = true;
    },
    lit(n) {
      fwd = goal = S.fwd = 4.6;
      back = want = S.back = n;
      S.busy = false;
    },
    blamed(on = true) {
      S.guilt = +on;
    },
    twist() {
      S.twisted = 1;
    },
    snap() {
      fwd = goal;
      back = want;
      guilt = S.guilt;
      twist = S.twisted;
      S.busy = false;
    },
    tick(dt, reduce) {
      t += reduce ? 0 : dt;
      const go1 = reduce ? 1 : dt * 0.85, go2 = reduce ? 1 : dt * 0.75;
      if (fwd < goal) fwd = Math.min(goal, fwd + go1);
      if (back < want) back = Math.min(want, back + go2);
      if (S.busy && fwd >= goal && back >= want) (S.busy = false), changed();
      guilt = lerp(guilt, S.guilt, Math.min(1, dt * 2.2));
      twist = lerp(twist, S.twisted, Math.min(1, dt * 1.6));
      U.uF.value = fwd;
      U.uB.value = back;
      U.uT.value = t;
      U.uG.value = guilt;
      U.uTwist.value = twist;
      const say = ease((fwd - 3.9) / 0.6), blame = Math.min(1, back * 3);
      towers.forEach((m, k) => {
        const p = now.out[k], bad = k === idx('madrid') && !S.sure, good = k === idx('paris');
        m.scale.y = 0.06 + p * 9 * say;
        m.material.color.copy(p > 0.2 ? (bad ? (blame > 0.02 ? RED : WARM) : TEAL) : good && blame > 0.02 ? TEAL : new THREE.Color(0.10, 0.13, 0.17)).multiplyScalar(p > 0.2 ? 1.5 : 1);
      });
      const w = S.sure ? 'paris' : 'madrid';
      glow.position.copy(at(w, 9 * now.out[idx(w)]));
      glow.material.color.set(S.sure ? 0x2dd4bf : back > 0.02 ? 0xff4433 : 0xffb347);
      glow.material.opacity = 0.75 * say;
      glow2.material.opacity = 0;
      wash.forEach((l, k) => {
        const f = Math.exp(-((fwd - k - 0.2) ** 2) * 3) * (fwd > 0.001 && (fwd < goal || fwd < 4.2) ? 1 : 0), b = Math.exp(-((back - (3.4 - k)) ** 2) * 2.2) * (want > 0 ? 1 : 0), keep = Math.max(guilt, ease((back - (3 - k)) * 2)) * 0.5;
        l.color.copy(b + keep > f ? RED : TEAL);
        l.intensity = 62 * Math.max(f, b, keep);
      });
      dust.position.y = Math.sin(t * 0.13) * 0.8;
      dust.position.x = Math.sin(t * 0.09) * 1.2;
    },
  };
  api.meet();
  return api;
}
