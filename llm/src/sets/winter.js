// A computer lab in the years when the money ran out. Modelled and lit in Blender (tools/stage/lab.py):
// one light picture for each lamp, so every lamp can go out, or stay on, by itself.
//
//   put({ winter, ceil, lamps, sky })   how much snow has come in, the ceiling lights, the four desk
//                                       lamps, and what is outside: 0 night, 1 morning
//   lamp(k, on)                         one desk: 0 Hinton, 1 Rumelhart, 2 LeCun, 3 Werbos

import * as THREE from 'three';
import { add, lerp, rng, V } from '../kit.js';
import { halo } from './wild/look.js';
import { dark, loadRoom, mirrorRoom, roomMaterial } from './stage.js';

let got;
export const loadLab = () => (got ||= import('./winter/data.js').then((d) => loadRoom({ bin: d.bin, colour: d.colour, lights: [d.l0, d.l1] })));
const S10 = 10, C = (x, y, z) => V(x * S10, y * S10, -z * S10); // metres: across, up, away from you
export const DESKS = [[-2.55, 0.35], [1.35, 1.35], [-1.55, 3.55], [3.25, 4.15]];

export function winterSet(scene, { changed, R }) {
  dark(scene);
  const G = new THREE.Group(), S = { winter: 1, ceil: 0, lamps: [1, 1, 1, 1], sky: 0 }, now = { winter: 1, ceil: 0, lamps: [1, 1, 1, 1], sky: 0 };
  scene.add(G);
  scene.background = new THREE.Color(0x05070c);
  const U = { uT: { value: 0 }, uSnow: { value: 1 }, uOn: { value: [1, 1, 1, 1] }, uCeil: { value: 0 }, uSky: { value: 0 } };
  let room, still, soft, tubes, t = 0, bulbs = [], halos = [], flick = 1;
  const sun = new THREE.DirectionalLight(0xffd9a8, 0);
  sun.position.set(-60, 34, -6);
  scene.add(sun);

  // ---------- outside ----------
  const sky = add(G, new THREE.PlaneGeometry(1000, 90), new THREE.ShaderMaterial({
    uniforms: U, vertexShader: '#include <common>\n#include <logdepthbuf_pars_vertex>\nvarying vec2 vU; void main() { vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);\n#include <logdepthbuf_vertex>\n}',
    fragmentShader: `#include <common>
      #include <logdepthbuf_pars_fragment>
      uniform float uSky; varying vec2 vU; float h(float x) { return fract(sin(x * 127.1) * 43758.5); }
      void main() {
        #include <logdepthbuf_fragment>
        float y = vU.y, roof = .30 + .10 * h(floor(vU.x * 131.)) + .05 * h(floor(vU.x * 346.) + 7.);
        vec3 night = mix(vec3(.050, .078, .135), vec3(.012, .022, .052), smoothstep(.2, .8, y)), dawn = mix(vec3(1.25, .80, .48), vec3(.42, .62, .90), smoothstep(.28, .75, y)), c = mix(night, dawn, uSky);
        float b = step(y, roof); vec2 w = vec2(vU.x * 1000., vU.y * 90.); float lit = step(.93, h(floor(w.x / 1.1) + 31. * floor(w.y / 1.5))) * step(.3, fract(w.x / 1.1)) * step(.35, fract(w.y / 1.5));
        c = mix(c, mix(vec3(.012, .017, .030), vec3(.30, .27, .28), uSky) + vec3(.55, .36, .14) * lit * (1. - uSky) * .7, b);
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }), -150, 22, -300, false);
  sky.rotation.y = Math.PI / 2;
  const n = 2600, r = rng(5), p = new Float32Array(n * 3), q = new Float32Array(n);
  for (let k = 0; k < n; k++) {
    const inside = k % 9 === 0;
    p.set([inside ? -48 + 40 * r() ** 2 : -52 - 60 * r() ** 1.4, r(), 60 - r() * 135], k * 3);
    q[k] = inside ? 0.6 : 1;
  }
  const flakes = new THREE.BufferGeometry();
  flakes.setAttribute('position', new THREE.BufferAttribute(p, 3));
  flakes.setAttribute('aS', new THREE.BufferAttribute(q, 1));
  const snow = new THREE.Points(flakes, new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false,
    vertexShader: `#include <common>
      #include <logdepthbuf_pars_vertex>
      attribute float aS; uniform float uT, uSnow; varying float vA;
      void main() { float k = fract(position.y * 91.7), y = fract(position.y - uT * (.035 + .03 * k)); vec3 q = vec3(position.x + sin(uT * .5 + k * 40.) * 1.2, y * 36. - 1., position.z + cos(uT * .4 + k * 70.) * 1.2);
        vec4 e = modelViewMatrix * vec4(q, 1.); vA = aS * smoothstep(0., .08, y) * smoothstep(1., .9, y) * step(k, uSnow); gl_PointSize = clamp((2.6 + 3. * k) * 90. / -e.z, 1., 12.); gl_Position = projectionMatrix * e;
        #include <logdepthbuf_vertex>
      }`,
    fragmentShader: `#include <common>
      #include <logdepthbuf_pars_fragment>
      uniform float uSky; varying float vA; void main() {
        #include <logdepthbuf_fragment>
        float d = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(mix(vec3(.55, .66, .85), vec3(1.), uSky), vA * smoothstep(1., .1, d) * .55); }`,
  }));
  snow.frustumCulled = false;
  G.add(snow);

  const ready = loadLab().then((d) => {
    room = d;
    const own = { uSnow: U.uSnow };
    // On a phone the camera has to stand further back than the room is deep. The wall behind it steps aside.
    still = roomMaterial(d, { shine: 1, skin: 'if (cameraPosition.z > 5.6 && vWR.z > 5.49 && vNR.y < .5) discard;' });
    // Snow comes and goes in patches, thin places first.
    soft = roomMaterial(d, { shine: 0.5, uniforms: own, head: 'uniform float uSnow;', bend: 'transformed.y -= (1. - uSnow) * .05 * step(transformed.y, .7);', skin: 'float bare = sF(vWR * .22 + 3.) * .8 + .1 + .10 * sF(vWR * 1.7); if (bare > uSnow * 1.05) discard; roughnessFactor = mix(.25, roughnessFactor, smoothstep(0., .08, uSnow * 1.05 - bare));' });
    soft.glow = still.glow;
    soft.uniforms.uGlow.value = still.glow;
    const put = (g, m) => {
      const o = add(G, g, m, 0, 0, 0, false);
      o.scale.setScalar(S10);
      o.frustumCulled = false;
      return o;
    };
    put(d.parts.still, still);
    put(d.parts.soft, soft);
    const iceM = new THREE.MeshPhysicalMaterial({ color: 0xbfd8ea, roughness: 0.08, metalness: 0, transparent: true, opacity: 0.55, envMapIntensity: 2.4, clearcoat: 1 });
    iceM.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, own);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uSnow;').replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.y = 2.95 - (2.95 - transformed.y) * smoothstep(0., 1., uSnow);');
    };
    put(d.parts.ice, iceM);
    tubes = put(d.parts.tubes, new THREE.MeshBasicMaterial({ color: 0x222222 })).material;
    // The green writing on the terminals, only where somebody is still sitting.
    const glass = new THREE.MeshStandardMaterial({ color: 0x040706, roughness: 0.12, metalness: 0.2, emissive: 0x33ff88, emissiveIntensity: 1 });
    glass.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, U);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vQ;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvQ = position;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vQ; uniform float uOn[4], uCeil, uT; float hq(vec2 p) { return fract(sin(dot(p, vec2(12.98, 78.2))) * 43758.5); }`).replace('#include <emissivemap_fragment>', `
        float on = uCeil * .8; ${DESKS.map(([x, y], k) => `if (distance(vQ.xz, vec2(${x.toFixed(2)}, ${(-y).toFixed(2)})) < .7) on = max(on, uOn[${k}]);`).join(' ')}
        vec2 g = vec2(vQ.x * 118., vQ.y * 66.), c = floor(g), f = fract(g); float row = hq(vec2(c.y, 3.)), len = fract(vQ.x * 3.1 + 100.);
        float ink = step(.35, hq(floor(vec2(g.x * 3., g.y * 5.)))) * step(.12, f.x) * step(f.x, .88) * step(.2, f.y) * step(f.y, .8) * step(.18, hq(c)) * step(.25, row);
        totalEmissiveRadiance *= on * (.045 + ink * .95 + .02 * sin(vQ.y * 2400.));`);
    };
    put(d.parts.screens, glass);
    const led = new THREE.ShaderMaterial({ uniforms: U, vertexShader: '#include <common>\n#include <logdepthbuf_pars_vertex>\nvarying vec3 vQ; void main() { vQ = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);\n#include <logdepthbuf_vertex>\n}', fragmentShader: '#include <common>\n#include <logdepthbuf_pars_fragment>\nuniform float uT, uCeil; varying vec3 vQ; void main() {\n#include <logdepthbuf_fragment>\nfloat k = fract(sin(dot(floor(vQ * 22.), vec3(12.9, 78.2, 37.7))) * 43758.5), b = step(.45, fract(k * 7. + uT * (.2 + k))); gl_FragColor = vec4(mix(vec3(.05, .03, .02), vec3(2.2, .55, .12), b * uCeil), 1.);\n#include <colorspace_fragment>\n}' });
    put(d.parts.leds, led);
    bulbs = [0, 1, 2, 3].map((k) => put(d.parts['bulb' + k], new THREE.MeshBasicMaterial({ color: 0x000000 })));
    halos = d.lamps.map(([x, y, z]) => {
      const h = halo(0xffb566, 5.2, 0.5);
      h.position.copy(C(x, z - 0.02, y));
      G.add(h);
      return h;
    });
    lit();
    mirrorRoom(R, scene, C(0, 1.3, 0.8), { blur: 0.03 });
    scene.environmentIntensity = 0.8;
    changed();
  });

  function lit() {
    if (!room) return;
    const g = still.glow, w = now.sky, c = now.ceil * flick;
    g[0].setRGB(lerp(0.40, 1.5, w), lerp(0.56, 1.12, w), lerp(0.95, 0.80, w)).multiplyScalar(lerp(1.45, 1.3, w));
    now.lamps.forEach((v, k) => {
      g[k + 1].setRGB(1, 0.68, 0.36).multiplyScalar(v * 2.5);
      bulbs[k].material.color.setRGB(0.05 + 6 * v, 0.05 + 4.2 * v, 0.05 + 2.1 * v);
      halos[k].material.opacity = 0.62 * v;
      U.uOn.value[k] = v;
    });
    g[5].setRGB(0.95, 1, 0.92).multiplyScalar(c * 1.3);
    tubes.color.setRGB(0.05 + c * 2.6, 0.055 + c * 2.8, 0.05 + c * 2.6);
    sun.intensity = w * 0.6;
    U.uCeil.value = c;
    U.uSnow.value = now.winter;
    U.uSky.value = w;
  }
  const near = (k, a, dx, up = 1.42, back = 1.9) => {
    const [x, y] = DESKS[k];
    return a < 1 ? { t: C(x, 0.98, y), p: C(x + dx * 1.2, up + 0.25, y - back * 1.75), ms: 2600 } : { t: C(x + (dx > 0 ? 0.34 : -0.34), 0.96, y), p: C(x + dx, up, y - back), ms: 2600 };
  };
  const api = {
    G,
    full: true,
    near: 0.3,
    far: 420,
    ready,
    s: S,
    tags: [['Geoffrey Hinton', 0], ['David Rumelhart', 1], ['Yann LeCun', 2], ['Paul Werbos', 3]].map(([w, k]) => [w, () => (S.lamps[k] ? C(DESKS[k][0], 1.52, DESKS[k][1]) : null), 'l' + k]),
    shots: {
      wide: (a) => (a < 1 ? { t: C(-0.1, 1.15, 2.4), p: C(0.5, 1.9, -5.2), ms: 3000 } : { t: C(0.1, 1.12, 2), p: C(0.25, 1.72, -4.7), ms: 3000 }),
      all: (a) => (a < 1 ? { t: C(-0.05, 0.9, 2.6), p: C(0.25, 2.5, -9.6), ms: 3000 } : { t: C(0.1, 1.12, 2), p: C(0.25, 1.72, -4.7), ms: 3000 }),
      window: (a) => (a < 1 ? { t: C(-4.3, 1.3, 2.2), p: C(1.6, 1.8, -3.6), ms: 3000 } : { t: C(-3.6, 1.25, 2.1), p: C(2.4, 1.6, -3.4), ms: 3000 }),
      racks: (a) => (a < 1 ? { t: C(-1.9, 1.2, 6.4), p: C(-0.6, 1.6, 0.3), ms: 2800 } : { t: C(-2.7, 1.2, 6.2), p: C(0.7, 1.5, 0.2), ms: 2800 }),
      d0: (a) => near(0, a, 0.55),
      d1: (a) => near(1, a, -0.6),
      d2: (a) => near(2, a, 0.5),
      d3: (a) => near(3, a, -0.55),
    },
    floor: () => 0.6,
    put({ winter, ceil, lamps, sky: s } = {}) {
      Object.assign(S, { winter: winter ?? S.winter, ceil: ceil ?? S.ceil, sky: s ?? S.sky, lamps: lamps ? [...lamps] : S.lamps });
    },
    lamp(k, on) {
      S.lamps[k] = +on;
    },
    snap() {
      Object.assign(now, { winter: S.winter, ceil: S.ceil, sky: S.sky, lamps: [...S.lamps] });
      flick = 1;
      lit();
    },
    tick(dt, reduce) {
      t += reduce ? 0 : dt;
      const k = reduce ? 1 : Math.min(1, dt * 1.1);
      const ease = (a, b, s) => (Math.abs(b - a) < 0.002 ? b : a + Math.sign(b - a) * Math.min(Math.abs(b - a), s));
      now.winter = ease(now.winter, S.winter, reduce ? 1 : dt * 0.32);
      now.sky = ease(now.sky, S.sky, reduce ? 1 : dt * 0.3);
      now.ceil = ease(now.ceil, S.ceil, reduce ? 1 : dt * 0.9);
      now.lamps = now.lamps.map((v, j) => lerp(v, S.lamps[j], k * 4 > 1 ? 1 : k * 4));
      // A dying tube stutters.
      flick = Math.abs(now.ceil - S.ceil) > 0.01 && !reduce ? (Math.sin(t * 61) * Math.sin(t * 23.7) > -0.15 ? 1 : 0.15) : 1;
      U.uT.value = t;
      lit();
    },
  };
  return api;
}
