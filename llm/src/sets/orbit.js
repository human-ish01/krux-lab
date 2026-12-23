// The problem gradient descent was invented for: find a comet's path from a few sightings.
// Six real numbers describe a path round the Sun. The sightings come from one true path, the reader
// turns the six knobs, and the walk downhill is the same rule as in the forest, run for real.
//
//   put()        five sightings and a wrong path       turn(k, v)  one knob, 0 to 1
//   step(n)      n steps downhill, right now            run()       steps until it fits, animated
//   fly()        the comet flies the path you found

import * as THREE from 'three';
import { add, M, rng, V } from '../kit.js';
import { halo, soft } from './wild/look.js';

const AU = 14, KM = 149.6; // one unit of the sums is the distance from Earth to the Sun: 149.6 million km
const TAU = Math.PI * 2;
export const NUMBERS = ['size', 'stretch', 'tilt', 'turn', 'twist', 'start'];
const LO = [1.4, 0.1, 0, -0.6, -0.9, -1.6], HI = [3.2, 0.85, 1.2, 2, 1.7, -0.3];
const REAL = [2.2, 0.62, 0.55, 0.7, 0.4, -0.95], WHEN = [0, 0.12, 0.24, 0.36, 0.48]; // years
const GUESS = [0.86, 0.12, 0.78, 0.06, 0.62, 0.3]; // where the knobs stand when you arrive
const real = (q) => q.map((v, k) => LO[k] + v * (HI[k] - LO[k]));

// Kepler's laws: where something on this path is after t years.
function place([a, e, i, o, w, m], t) {
  let M0 = (m + (t * TAU) / a ** 1.5) % TAU;
  if (M0 > Math.PI) M0 -= TAU;
  let E = M0;
  for (let k = 0; k < 20; k++) E -= (E - e * Math.sin(E) - M0) / (1 - e * Math.cos(E));
  return along([a, e, i, o, w], E);
}
function along([a, e, i, o, w], E) {
  const x = a * (Math.cos(E) - e), y = a * Math.sqrt(1 - e * e) * Math.sin(E), X = x * Math.cos(w) - y * Math.sin(w), Y = x * Math.sin(w) + y * Math.cos(w);
  return [X * Math.cos(o) - Y * Math.cos(i) * Math.sin(o), Y * Math.sin(i), X * Math.sin(o) + Y * Math.cos(i) * Math.cos(o)];
}
const SEEN = WHEN.map((t) => place(REAL, t));
const square = (q) => {
  const p = real(q);
  return WHEN.reduce((s, t, k) => s + place(p, t).reduce((u, v, j) => u + (v - SEEN[k][j]) ** 2, 0), 0) / WHEN.length;
};
export const missBy = (q) => Math.sqrt(square(q)) * KM; // in millions of kilometres
const slopes = (q) => q.map((_, k) => {
  const a = [...q], b = [...q];
  a[k] += 1e-4;
  b[k] -= 1e-4;
  return (square(a) - square(b)) / 2e-4;
});
// Steps downhill. The size of a step halves when it would go up, like finding your footing.
function* down(q) {
  let rate = 0.2;
  for (;;) {
    const g = slopes(q), was = square(q);
    let next = q;
    for (let j = 0; j < 24; j++) {
      next = q.map((v, k) => Math.min(1, Math.max(0, v - rate * g[k])));
      if (square(next) < was) break;
      rate /= 2;
    }
    rate *= 1.3;
    q = next;
    yield q;
  }
}

const NOISE = /* glsl */ `
  float h3(vec3 p) { p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float n3(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
    return mix(mix(mix(h3(i), h3(i + vec3(1, 0, 0)), f.x), mix(h3(i + vec3(0, 1, 0)), h3(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(h3(i + vec3(0, 0, 1)), h3(i + vec3(1, 0, 1)), f.x), mix(h3(i + vec3(0, 1, 1)), h3(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
  float fbm(vec3 p) { float s = 0., a = .5; for (int k = 0; k < 5; k++) { s += a * n3(p); p = p * 2.03 + 7.1; a *= .5; } return s; }`;
const shader = (o) => new THREE.ShaderMaterial({
  ...o,
  vertexShader: `#include <common>\n#include <logdepthbuf_pars_vertex>\n${o.vertexShader.replace('#end', '#include <logdepthbuf_vertex>')}`,
  fragmentShader: `#include <common>\n#include <logdepthbuf_pars_fragment>\n${o.fragmentShader.replace('#start', '#include <logdepthbuf_fragment>').replace('#end', '#include <tonemapping_fragment>\n#include <colorspace_fragment>')}`,
});

export function orbitSet(scene, { changed }) {
  const G = new THREE.Group(), T = { value: 0 }, r = rng(4);
  scene.add(G);
  scene.children.filter((o) => o.isLight).forEach((l) => (l.intensity = l.isHemisphereLight ? 0.05 : 0));
  scene.environmentIntensity = 0;
  const light = new THREE.PointLight(0xfff0da, 3.4, 0, 0);
  G.add(light);

  // ---------- the sky: a galaxy seen from inside, and stars ----------
  const sky = add(G, new THREE.SphereGeometry(560, 64, 40), shader({
    side: THREE.BackSide, depthWrite: false,
    vertexShader: 'varying vec3 vD; void main() { vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); #end\n }'.replace(' #end', '\n#end'),
    fragmentShader: `varying vec3 vD; ${NOISE}
      void main() {
#start
        vec3 d = normalize(vD), n = normalize(vec3(.62, .55, -.52)); float h = dot(d, n), c = .5 + .5 * dot(d, normalize(vec3(.35, -.75, -.55)));
        float band = exp(-h * h * (26. - 14. * c)), core = exp(-h * h * 70.) * pow(c, 5.);
        float cloud = fbm(d * 5. + 3.), dust = smoothstep(.42, .68, fbm(d * 9. + 11.)) * exp(-h * h * 140.);
        vec3 col = vec3(.0035, .005, .010) + band * (.10 + 1.5 * cloud * cloud) * vec3(.024, .029, .046) * (.35 + c) + core * vec3(.085, .062, .048) * (.2 + 1.2 * cloud);
        col *= 1. - .82 * dust;
        gl_FragColor = vec4(col, 1.);
#end
      }`,
  }), 0, 0, 0, false);
  const at = [], tint = [];
  for (let k = 0; k < 5200; k++) {
    const v = V(r() - 0.5, r() - 0.5, r() - 0.5).normalize(), h = v.dot(V(0.62, 0.55, -0.52).normalize());
    if (Math.abs(h) > 0.2 && r() < 0.35) continue;
    const b = r() ** 5 * 1.3 + 0.14, w = r();
    at.push(v.x * 540, v.y * 540, v.z * 540);
    tint.push(b * (0.8 + 0.3 * w), b * 0.92, b * (1.15 - 0.3 * w));
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(tint, 3));
  const stars = new THREE.Points(g, new THREE.PointsMaterial({ size: 1.8, sizeAttenuation: false, vertexColors: true, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false }));
  stars.frustumCulled = sky.frustumCulled = false;
  G.add(stars);

  // ---------- the Sun ----------
  const sun = add(G, new THREE.SphereGeometry(2, 64, 48), shader({
    uniforms: { uT: T },
    vertexShader: 'varying vec3 vP, vN, vE; void main() { vP = position; vN = normalize(normalMatrix * normal); vec4 e = modelViewMatrix * vec4(position, 1.); vE = -normalize(e.xyz); gl_Position = projectionMatrix * e;\n#end\n }',
    fragmentShader: `uniform float uT; varying vec3 vP, vN, vE; ${NOISE}
      void main() {
#start
        float f = max(0., dot(normalize(vN), normalize(vE))), a = fbm(vP * 2.4 + uT * .05), b = fbm(vP * 7. - uT * .08 + a * 2.);
        vec3 c = mix(vec3(1.3, .26, .03), vec3(3.4, 1.55, .42), smoothstep(.28, .72, a * .5 + b * .6)); c *= .5 + .8 * pow(f, .6);
        gl_FragColor = vec4(c, 1.);
#end
      }`,
  }), 0, 0, 0, false);
  const glare = [halo(0xffd9a0, 34, 0.85), halo(0xff9d4d, 70, 0.24), halo(0xfff4e0, 11, 0.9)];
  glare.forEach((h) => G.add(h));

  // ---------- planets ----------
  const ring = (rad, color, opacity) => {
    const pts = Array.from({ length: 181 }, (_, k) => V(Math.cos((k / 180) * TAU) * rad, 0, Math.sin((k / 180) * TAU) * rad));
    const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color, transparent: true, opacity, depthWrite: false }));
    G.add(l);
    return l;
  };
  const ball = (rad, base, spots, cloud) => {
    const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85 });
    m.onBeforeCompile = (s) => {
      s.uniforms.uT = T;
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO = normalize(position);');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vO; uniform float uT;\n${NOISE}`).replace('#include <color_fragment>', `{ float l = smoothstep(.47, .53, fbm(vO * 2.6 + 4.)), ice = smoothstep(.8, .9, abs(vO.y) + .1 * fbm(vO * 6.)), c = smoothstep(.5, .72, fbm(vO * vec3(3., 6., 3.) + 9. + uT * .01)) * ${cloud.toFixed(2)};
        diffuseColor.rgb = mix(mix(mix(vec3(${base}), vec3(${spots}) * (.6 + .8 * fbm(vO * 9.)), l), vec3(.85), ice), vec3(.92), c); }`);
    };
    m.customProgramCacheKey = () => 'planet' + base + spots + cloud;
    return add(G, new THREE.SphereGeometry(rad, 48, 32), m, 0, 0, 0, false);
  };
  ring(AU * 0.72, 0x8a94a8, 0.16);
  ring(AU, 0x6ea8ff, 0.3);
  ring(AU * 1.52, 0x8a94a8, 0.16);
  const venus = ball(0.5, '.62, .5, .32', '.75, .64, .42', 0.5), earth = ball(0.62, '.02, .08, .24', '.12, .17, .06', 0.9), mars = ball(0.4, '.42, .17, .08', '.25, .10, .06', 0.05);
  const air = halo(0x6fb0ff, 2.6, 0.35);
  G.add(air);

  // ---------- five sightings ----------
  const P = ([x, y, z]) => V(x * AU, y * AU, z * AU), dots = SEEN.map(P), marks = [];
  const ringTex = (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const x = c.getContext('2d');
    x.strokeStyle = '#fff';
    x.lineWidth = 5;
    x.beginPath();
    x.arc(64, 64, 44, 0, 7);
    x.stroke();
    return new THREE.CanvasTexture(c);
  })();
  for (const p of dots) {
    const a = halo(0xbfe4ff, 3.4, 1), b = new THREE.Sprite(new THREE.SpriteMaterial({ map: ringTex, color: 0xffffff, transparent: true, opacity: 0.85, depthWrite: false, depthTest: false }));
    b.scale.setScalar(2.1);
    a.position.copy(p);
    b.position.copy(p);
    G.add(a, b);
    marks.push(a, b);
  }

  // ---------- your path ----------
  const N = 360, gold = new THREE.Color(0xfbbf24), found = new THREE.Color(0x2dd4bf), tube = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: gold, toneMapped: false }));
  const R1 = 6, ringAt = new Float32Array((N + 1) * R1 * 3), idx = [];
  for (let k = 0; k < N; k++) for (let j = 0; j < R1; j++) {
    const a = k * R1 + j, b = k * R1 + ((j + 1) % R1);
    idx.push(a, a + R1, b, b, a + R1, b + R1);
  }
  tube.geometry.setAttribute('position', new THREE.BufferAttribute(ringAt, 3));
  tube.geometry.setIndex(idx);
  tube.frustumCulled = false;
  G.add(tube);
  // How far off you are, as five red threads.
  const gaps = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(30), 3)), new THREE.LineBasicMaterial({ color: 0xff5a5a, toneMapped: false }));
  gaps.frustumCulled = false;
  const ends = dots.map(() => {
    const h = halo(0xfbbf24, 1.8, 0.9);
    G.add(h);
    return h;
  });
  G.add(gaps);

  // ---------- the comet ----------
  const comet = new THREE.Group(), away = V(1, 0, 0), back = V(0, 0, 1);
  G.add(comet);
  comet.add(halo(0xf2faff, 3.2, 1), halo(0x9fdcff, 9, 0.5));
  const GRAINS = 7000, seedAt = new Float32Array(GRAINS * 4);
  for (let k = 0; k < GRAINS; k++) seedAt.set([r(), r(), r() * TAU, r()], k * 4);
  const tg = new THREE.BufferGeometry();
  tg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(GRAINS * 3), 3));
  tg.setAttribute('seed', new THREE.BufferAttribute(seedAt, 4));
  const tailU = { uT: T, uAway: { value: away }, uBack: { value: back }, uLen: { value: 16 }, uOn: { value: 1 }, uPx: { value: 1 }, map: { value: soft([[0, 1], [0.3, 0.45], [1, 0]]) } };
  const tail = new THREE.Points(tg, shader({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: tailU,
    vertexShader: `attribute vec4 seed; uniform float uT, uLen, uPx; uniform vec3 uAway, uBack; varying vec4 vC;
      void main() {
        float dust = step(.45, seed.w), u = pow(fract(seed.x + uT * mix(.10, .035, dust)), 1.25), ray = floor(seed.y * 13.);
        vec3 s = normalize(cross(uAway, uBack)), q = normalize(cross(s, uAway));
        // Gas goes straight back in thin rays. Dust lags behind and fans out.
        float a = dust > .5 ? seed.z : ray * .483 + .06 * sin(seed.z), w = dust > .5 ? (.16 + u * 2.3) * sqrt(seed.y) : .10 + u * .85 * (.3 + .7 * fract(ray * .37));
        vec3 p = uAway * u * uLen * (dust > .5 ? .74 : 1.15) + uBack * u * u * uLen * .42 * dust * (.5 + .7 * seed.y) + (s * cos(a) + q * sin(a) * .6) * w;
        vec4 e = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * e;
        gl_PointSize = clamp(uPx * (.18 + u * (dust > .5 ? 1.5 : .7)) / -e.z, 1., 90.);
        float fade = pow(1. - u, 1.6) * smoothstep(0., .03, u);
        vC = vec4(dust > .5 ? vec3(1., .88, .70) : vec3(.36, .66, 1.), fade * (dust > .5 ? .014 : .028));
#end
      }`,
    fragmentShader: `uniform sampler2D map; uniform float uOn; varying vec4 vC;
      void main() {
#start
        gl_FragColor = vec4(vC.rgb, vC.a * texture2D(map, gl_PointCoord).a * uOn);
#end
      }`,
  }));
  tail.frustumCulled = false;
  comet.add(tail);

  // ---------- behaviour ----------
  const S = { q: [...GUESS], wrong: 0, touched: new Set(), steps: 0, busy: false, flying: false, day: 0, lines: true };
  let walk = null, spin = 0;
  const fits = () => S.wrong < 4;
  const v = V(0, 0, 0), dir = V(0, 0, 0), side = V(0, 0, 0), up = V(0, 0, 0), next = V(0, 0, 0);
  function draw() {
    const p = real(S.q);
    S.wrong = missBy(S.q);
    for (let k = 0; k <= N; k++) {
      v.copy(P(along(p, (k / N) * TAU)));
      next.copy(P(along(p, ((k + 0.5) / N) * TAU)));
      dir.copy(next).sub(v).normalize();
      side.set(-dir.z, 0, dir.x).normalize();
      up.crossVectors(side, dir);
      for (let j = 0; j < R1; j++) {
        const a = (j / R1) * TAU, w = 0.075;
        ringAt.set([v.x + (side.x * Math.cos(a) + up.x * Math.sin(a)) * w, v.y + (side.y * Math.cos(a) + up.y * Math.sin(a)) * w, v.z + (side.z * Math.cos(a) + up.z * Math.sin(a)) * w], (k * R1 + j) * 3);
      }
    }
    tube.geometry.attributes.position.needsUpdate = true;
    const e = gaps.geometry.attributes.position;
    WHEN.forEach((t, k) => {
      const at = P(place(p, t));
      ends[k].position.copy(at);
      e.setXYZ(k * 2, ...dots[k].toArray());
      e.setXYZ(k * 2 + 1, ...at.toArray());
    });
    e.needsUpdate = true;
  }
  const api = {
    G,
    near: 0.5,
    far: 900,
    full: true,
    S,
    shots: {
      wide: (a) => ({ t: V(3, 0, 6), p: a < 1 ? V(14, 84, 62) : V(5, 52, 68), fit: a < 1 ? 60 : 84 }),
      dots: (a) => ({ t: V(9, 1, 5), p: a < 1 ? V(20, 48, 46) : V(12, 42, 48), fit: 46 }),
      comet: () => ({ t: comet.position.clone().addScaledVector(away, 6), p: comet.position.clone().add(V(9, 5, 24)), fit: 22 }),
    },
    get s() {
      return S;
    },
    get fits() {
      return fits();
    },
    // `path` false: only the sightings, no guess yet.
    put({ path = true, solved = false } = {}) {
      Object.assign(S, { q: solved ? REAL.map((x, k) => (x - LO[k]) / (HI[k] - LO[k])) : [...GUESS], touched: new Set(), steps: 0, busy: false, flying: false, day: 0, lines: path });
      walk = null;
      draw();
      changed();
    },
    turn(k, x) {
      S.q[k] = x;
      S.touched.add(k);
      walk = null;
      draw();
      changed();
    },
    step(n = 1) {
      walk ||= down([...S.q]);
      for (let k = 0; k < n; k++) (S.q = walk.next().value), S.steps++;
      draw();
      changed();
    },
    run() {
      S.busy = true;
      S.clock = 0;
    },
    fly() {
      S.flying = true;
      S.day = -0.25;
      changed();
    },
    tags: [
      ['the Sun', () => V(0, 3.4, 0), 'sun'],
      ['Earth', () => earth.position.clone().add(V(0, 1.6, 0)), 'earth'],
      ['seen here', () => dots[2].clone().add(V(0, 1.9, 0)), 'seen'],
      ['the comet', () => (comet.visible ? comet.position.clone().add(V(0, 1.8, 0)) : null), 'comet'],
    ],
    snap() {
      if (S.busy) {
        while (!fits() && S.steps < 4000) api.step(20);
        S.busy = false;
      }
    },
    tick(dt, reduce, cam) {
      if (!reduce) T.value += dt;
      spin += reduce ? 0 : dt;
      if (S.busy) {
        // Slow at first, so you can see it feel its way. Then faster.
        S.clock += dt;
        api.step(S.clock < 2 ? 1 : S.clock < 4 ? 4 : 20);
        if (S.wrong < 1.6 || S.steps > 4000) (S.busy = false), changed();
      }
      const put = (o, rad, sp, a) => o.position.set(Math.cos(a - spin * sp) * rad * AU, 0, Math.sin(a - spin * sp) * rad * AU);
      put(venus, 0.72, 0.028, 3.6);
      put(earth, 1, 0.017, 2.3);
      put(mars, 1.52, 0.009, 4.6);
      air.position.copy(earth.position);
      earth.rotation.y = spin * 0.3;
      sun.rotation.y = spin * 0.02;
      const ok = fits();
      tube.visible = S.lines;
      tube.material.color.lerp(ok ? found : gold, reduce ? 1 : Math.min(1, dt * 4));
      gaps.visible = S.lines && !ok;
      ends.forEach((h) => (h.visible = S.lines && !ok));
      marks.forEach((m, k) => (k % 2 ? m.scale.setScalar(2.1 + Math.sin(spin * 2 + k) * 0.12) : null));
      if (S.flying) S.day += reduce ? 0 : dt * 0.085;
      if (S.day > 1.1) S.day = -0.25;
      const p = real(S.q), here = P(place(p, S.flying ? S.day : WHEN[2])), then = P(place(p, (S.flying ? S.day : WHEN[2]) + 0.004));
      comet.visible = S.flying;
      comet.position.copy(here);
      away.copy(here).normalize();
      back.copy(here).sub(then).normalize();
      tailU.uLen.value = 19 * Math.min(1.5, (AU * 1.1) / here.length());
      if (cam) {
        sky.position.copy(cam.position);
        stars.position.copy(cam.position);
        tailU.uPx.value = 1500;
      }
      glare[0].scale.setScalar(34 + Math.sin(spin * 0.7) * 0.8);
    },
  };
  api.put();
  return api;
}
