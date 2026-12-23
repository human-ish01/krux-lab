// The Earth, the Moon, and the gap between them, all true to scale. A stack of folded paper grows
// across. The Moon's ground is NASA's own map (tools/stage/README.md says which). One step is 100 km.
//
//   tower(km)    how far the paper reaches        far()  how far it has to go

import * as THREE from 'three';
import { add, lerp, rng, V } from '../kit.js';
import { dark, NOISE } from './stage.js';

const pic = (uri) => new Promise((ok, no) => {
  const i = new Image();
  i.onload = () => ok(i);
  i.onerror = no;
  i.src = uri;
});
let got;
const load = () => (got ||= import('./moon/data.js').then((d) => Promise.all([d.moon, d.height].map(pic))));

const EARTH = 63.71, MOON = 17.374, GAP = 3844; // centre to centre, on an ordinary day
export function moonSet(scene, { changed }) {
  dark(scene);
  scene.environmentIntensity = 0;
  scene.background = new THREE.Color(0x000002);
  const G = new THREE.Group(), S = { tower: 0 }, SUN = V(-0.72, 0.22, 0.66).normalize();
  scene.add(G);
  let t = 0, tall = 0;
  const U = { uMoon: { value: null }, uHigh: { value: null }, uIn: { value: 0 }, uSun: { value: SUN }, uT: { value: 0 } };
  const VERT = '#include <common>\n#include <logdepthbuf_pars_vertex>\nvarying vec3 vW, vN, vO; varying vec2 vU; void main() { vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vO = position; vU = uv; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w;\n#include <logdepthbuf_vertex>\n}';
  const shade = (body, more = {}) => new THREE.ShaderMaterial({ uniforms: U, vertexShader: VERT, fragmentShader: `#include <common>
    #include <logdepthbuf_pars_fragment>
    varying vec3 vW, vN, vO; varying vec2 vU; uniform sampler2D uMoon, uHigh; uniform float uIn, uT; uniform vec3 uSun; ${NOISE}
    void main() {
      #include <logdepthbuf_fragment>
      vec3 v = normalize(cameraPosition - vW), n = normalize(vN); float s = dot(n, uSun);
      ${body}
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`, ...more });
  // The Moon. Its own shadows are in the map's light and dark; a little relief is read from it near the edge of night.
  const moon = add(G, new THREE.SphereGeometry(MOON, 160, 100), shade(`
      // How high the ground is, from NASA's laser map. Near the edge of night the craters catch the light.
      vec2 e = vec2(1. / 2048., 1. / 1024.) * 1.2; vec3 c = texture2D(uMoon, vU).rgb; float a = texture2D(uHigh, vU + vec2(e.x, 0.)).r - texture2D(uHigh, vU - vec2(e.x, 0.)).r, b = texture2D(uHigh, vU + vec2(0., e.y)).r - texture2D(uHigh, vU - vec2(0., e.y)).r;
      vec3 east = normalize(cross(vec3(0., 1., 0.), n)), north = cross(n, east), m = normalize(n - (east * a / max(.25, length(n.xz)) + north * b) * 7.); float d = max(0., dot(m, uSun)) * smoothstep(-.02, .10, s);
      float fine = .94 + .12 * sF(vO * 26.); c = pow(c, vec3(1.5)) * 1.5 * fine * pow(d, .8) * 1.25 + c * .006;
      gl_FragColor = vec4(c * vec3(1.02, 1., .965) * uIn, 1.);`), GAP, 0, 0, false);
  moon.rotation.y = -Math.PI / 2 - 0.35; // the face we always see looks back at us
  // The Earth: small from here. Blue, with weather.
  add(G, new THREE.SphereGeometry(EARTH, 96, 64), shade(`
      vec3 p = vO / ${EARTH.toFixed(2)}; float land = smoothstep(.50, .56, sF(p * 1.9 + 4.) + .12 * sF(p * 7.)), ice = smoothstep(.80, .93, abs(p.y) + .06 * sF(p * 9.)), w = sF(p * vec3(2.2, 4.4, 2.2) + sF(p * 3.) * 1.6), cloud = smoothstep(.44, .74, w + .22 * sF(p * 11.));
      vec3 c = mix(vec3(.010, .035, .115), mix(vec3(.05, .085, .03), vec3(.20, .145, .075), smoothstep(.2, .75, sF(p * 4. + 2.))), land); c = mix(c, vec3(.75), ice); c = mix(c, vec3(.86), cloud * .9);
      float d = smoothstep(-.06, .9, s), rim = pow(1. - max(0., dot(n, v)), 3.); vec3 g = pow(max(0., dot(reflect(-uSun, n), v)), 26.) * vec3(1., .9, .7) * (1. - land) * (1. - cloud) * .8;
      gl_FragColor = vec4((c * d * 1.7 + g * d + vec3(.10, .30, .85) * rim * smoothstep(-.25, .5, s) * 1.3) * uIn, 1.);`), 0, 0, 0, false);
  const air = add(G, new THREE.SphereGeometry(EARTH * 1.045, 96, 64), shade('float r = pow(max(0., -dot(n, v)), 2.6); gl_FragColor = vec4(vec3(.16, .42, 1.) * r * smoothstep(-.3, .5, s) * 1.6 * uIn, 1.);', { side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), 0, 0, 0, false);
  air.frustumCulled = false;
  // Stars: the same quiet sky as over the Earth.
  const r = rng(6), at = [], cs = [];
  for (let k = 0; k < 4200; k++) {
    const v = V(r() - 0.5, r() - 0.5, r() - 0.5).normalize().multiplyScalar(14000), b = r() ** 5 * 1.1 + 0.10, w = r();
    at.push(v.x + GAP / 2, v.y, v.z);
    cs.push(b * (0.85 + 0.25 * w), b * 0.93, b * (1.12 - 0.25 * w));
  }
  const sg = new THREE.BufferGeometry();
  sg.setAttribute('position', new THREE.Float32BufferAttribute(at, 3)).setAttribute('color', new THREE.Float32BufferAttribute(cs, 3));
  const stars = new THREE.Points(sg, new THREE.PointsMaterial({ size: 1.7, sizeAttenuation: false, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  stars.frustumCulled = false;
  stars.renderOrder = -3;
  G.add(stars);
  // The paper. It passes just beside the Moon, and keeps going. It is drawn wide enough to see from where you stand.
  const PASS = V(0, 6.5, 25.5), way = V(GAP, 0, 0).add(PASS).normalize(), paper = add(G, new THREE.BoxGeometry(1, 1, 1, 1, 1, 1).translate(0, 0.5, 0), shade(`
      float h = vO.y * uLong, band = .58 + .42 * sN(vec3(h * 1.7, 1., 1.)) + .16 * sN(vec3(h * 9., 2., 1.)) * clamp(1. - length(cameraPosition - vW) * .004, 0., 1.);
      gl_FragColor = vec4(vec3(.95, .90, .80) * band * (max(0., s) * 1.7 + .10) * uIn, 1.);`), 0, 0, 0, false);
  paper.material.uniforms = { ...U, uLong: { value: 1 } };
  paper.material.fragmentShader = paper.material.fragmentShader.replace('uniform float uIn, uT;', 'uniform float uIn, uT, uLong;');
  paper.quaternion.setFromUnitVectors(V(0, 1, 0), way);
  paper.position.copy(way).multiplyScalar(EARTH);
  paper.frustumCulled = false;

  const ready = load().then((two) => {
    two.forEach((i, k) => {
      const x = new THREE.Texture(i);
      x.colorSpace = k ? THREE.NoColorSpace : THREE.SRGBColorSpace;
      x.anisotropy = 8;
      x.wrapS = THREE.RepeatWrapping;
      x.needsUpdate = true;
      U[k ? 'uHigh' : 'uMoon'].value = x;
    });
    U.uIn.value = 1;
    changed();
  });
  const M = V(GAP, 0, 0), api = {
    G, full: true, near: 1, far: 30000, ready, s: S,
    tags: [['The Moon', () => V(GAP, MOON * 1.35, 0), 'moon'], ['You', () => V(0, EARTH * 1.3, 0), 'earth']],
    shots: {
      // Standing off to one side: the whole trip in one picture.
      gap: (a) => ({ t: V(GAP / 2, 0, 0), p: V(GAP / 2 - 500, 700, (GAP * 1.22) / (0.65 * Math.min(a, 2))), ms: 3400 }),
      leave: (a) => ({ t: V(130, 14, 0), p: V(-210 / Math.min(1, a * 1.2), 120, 250 / Math.min(1, a * 1.2)), ms: 3200 }),
      moon: (a) => ({ t: M.clone().add(V(0, 1.5, 8)), p: M.clone().add(V(58, 14, 62).multiplyScalar(1 / Math.min(1, a * 0.95))), ms: 3400 }),
      // From behind the Moon, looking home along the paper.
      home: (a) => ({ t: M.clone().add(V(-30, 4, 20)), p: M.clone().add(V(46, 15, 42).multiplyScalar(1 / Math.min(1, a * 1.1))), ms: 3400 }),
    },
    floor: () => -Infinity,
    tower(km) { S.tower = km; },
    put({ km = 0 } = {}) { S.tower = km; },
    snap() { tall = S.tower; },
    tick(dt, reduce, cam) {
      t += reduce ? 0 : dt;
      U.uT.value = t;
      tall = lerp(tall, S.tower, reduce ? 1 : Math.min(1, dt * 1.6));
      const h = tall / 100;
      paper.visible = h > 0.01;
      const near = cam ? Math.max(0.42, Math.min(24, cam.position.distanceTo(M) * 0.0048)) : 1;
      paper.scale.set(near, Math.max(0.01, h), near * 0.8);
      paper.material.uniforms.uLong.value = h;
    },
  };
  return api;
}
