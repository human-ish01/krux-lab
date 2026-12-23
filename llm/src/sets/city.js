// A city at night, seen from across the river. Every big sign is something that learned by going
// downhill. Pull the switch and each one goes dark, with the streets that run on it.
//
//   light()      everything on, or `light(false)` everything that learned already off
//   cut()        the switch: one sign after another goes out
//   S.off        how many are out

import * as THREE from 'three';
import { Water } from 'three/examples/jsm/objects/Water.js';
import { add, lerp, rng, SANS, V } from '../kit.js';
import { halo } from './wild/look.js';

const small = matchMedia('(max-width: 760px), (pointer: coarse)').matches;
// name, icon, colour, where the sign hangs, width
export const RUNS = [
  ['Chatbots', 'chat', '#34d399', -11, 28, 19],
  ['Translate', 'lang', '#60a5fa', 14, 39, 17],
  ['Face unlock', 'face', '#f8fafc', -36, 17, 16],
  ['Self-driving taxis', 'car', '#fbbf24', 34, 15.5, 21],
  ['Voice typing', 'mic', '#f472b6', 6, 13.5, 16],
  ['Your feed', 'play', '#fb7185', -33, 34, 15],
  ['Photo search', 'find', '#a78bfa', 39, 32, 17],
  ['AI art', 'art', '#fb923c', -15.5, 12, 12],
];
const STAYS = [['Phone calls', -40, 6.4, 11], ['Email', 25.5, 6.4, 7], ['Calculator', -24.5, 6.2, 10]];
const PATHS = {
  chat: 'M4 5h16a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-8l-5 4v-4H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z',
  face: 'M3 8V5a2 2 0 0 1 2-2h3M16 3h3a2 2 0 0 1 2 2v3M21 16v3a2 2 0 0 1-2 2h-3M8 21H5a2 2 0 0 1-2-2v-3M8.5 9.5v1.5M15.5 9.5v1.5M12 9v4h-1M8.5 15.5c2 1.8 5 1.8 7 0',
  car: 'M3 16v-4l2.2-5.2A2 2 0 0 1 7 5.500h10a2 2 0 0 1 1.800 1.300L21 12v4M3 12h18M3 16h18v2.500h-3V16M6 16v2.500H3V16M6.500 14h1M16.500 14h1',
  mic: 'M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM6 11a6 6 0 0 0 12 0M12 17v4M9 21h6',
  play: 'M4 4h16a1.500 1.500 0 0 1 1.500 1.500v13A1.500 1.500 0 0 1 20 20H4a1.500 1.500 0 0 1-1.500-1.500v-13A1.500 1.500 0 0 1 4 4zM10 8.500v7l6-3.500z',
  find: 'M3 18V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4M3 15l4-4 4 4M14 13.500a3.200 3.200 0 1 0 6.400 0a3.200 3.200 0 1 0-6.400 0M19.500 16l2.500 2.500',
  art: 'M20 3L9.500 13.500M13 17l8-14-14 8M9 13a4 4 0 0 0-4 4c0 2-1.500 3-3 3 1.500 1 3 1.300 4.500 1.300A4.200 4.200 0 0 0 11 17z',
};
function sign(text, icon, color, w, h) {
  const c = document.createElement('canvas'), k = 1024 / w;
  c.width = 1024;
  c.height = Math.round(h * k);
  const x = c.getContext('2d'), H = c.height, pad = H * 0.24;
  const bg = x.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#0b1020');
  bg.addColorStop(1, '#05070f');
  x.fillStyle = bg;
  x.fillRect(0, 0, 1024, H);
  x.strokeStyle = color;
  x.lineWidth = H * 0.045;
  x.strokeRect(H * 0.06, H * 0.06, 1024 - H * 0.12, H * 0.88);
  let left = pad;
  if (icon) {
    x.save();
    const s = (H * 0.54) / 24;
    x.translate(pad, H * 0.23);
    x.lineWidth = 2;
    x.lineCap = x.lineJoin = 'round';
    if (icon === 'lang') {
      x.fillStyle = color;
      x.font = `700 ${H * 0.44}px ${SANS}`;
      x.textBaseline = 'middle';
      x.fillText('Aあ', 0, H * 0.28);
      left += x.measureText('Aあ').width + pad * 0.55;
    } else {
      x.scale(s, s);
      x.stroke(new Path2D(PATHS[icon]));
      left += H * 0.54 + pad * 0.55;
    }
    x.restore();
  }
  let size = H * 0.46;
  x.textBaseline = 'middle';
  do x.font = `600 ${(size *= 0.97)}px ${SANS}`; while (x.measureText(text).width > 1024 - left - pad);
  x.fillStyle = '#fff';
  x.fillText(text, left, H * 0.53);
  // the little lamps an LED wall is made of
  x.globalCompositeOperation = 'multiply';
  x.fillStyle = 'rgba(0,0,0,0.22)';
  for (let y = 0; y < H; y += 4) x.fillRect(0, y, 1024, 1.4);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

const N8 = RUNS.length;
export function citySet(scene, { changed }) {
  const G = new THREE.Group(), r = rng(12), T = { value: 0 };
  scene.add(G);
  scene.children.filter((o) => o.isLight).forEach((l) => ((l.intensity = 0), (l.castShadow = false)));
  scene.environmentIntensity = 0;
  // How dead each district is, 0 to 1. The last one never dies.
  const dead = new Float32Array(N8 + 1), U = {
    uT: T,
    uDead: { value: dead },
    uDark: { value: 0 },
    uSignAt: { value: RUNS.map(([, , , x, y]) => V(x, y, 0)) },
    uSignC: { value: RUNS.map(([, , c]) => new THREE.Color(c)) },
  };
  const AIR = /* glsl */ `
    uniform float uT, uDark; uniform float uDead[${N8 + 1}];
    float h2(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
    vec3 haze(vec3 c, float d, float y) { vec3 on = mix(vec3(.058, .044, .056), vec3(.016, .020, .036), smoothstep(0., 70., y)), off = vec3(.0045, .0075, .0145); return mix(c, mix(on, off, uDark), 1. - exp(-max(0., d - 70.) * .0065)); }`;
  const mat = (o) => new THREE.ShaderMaterial({
    ...o,
    uniforms: { ...U, ...o.uniforms },
    vertexShader: `#include <common>\n#include <logdepthbuf_pars_vertex>\n${o.vertexShader}\n#include <logdepthbuf_vertex>\n}`,
    fragmentShader: `#include <common>\n#include <logdepthbuf_pars_fragment>\n${AIR}\n${o.fragmentShader}\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`,
  });

  // ---------- buildings ----------
  const boxes = [], tips = [];
  const block = (x, z, w, d, h, y, kind, id, s) => boxes.push([x, y + h / 2, z, w, h, d, s, id, kind, y]);
  const tower = (x, z, w, d, h, id) => {
    const s = r(), kind = r();
    block(x, z, w * 1.06, d * 1.06, 2.2, 0, 2, id, s); // shops at street level
    if (h > 26 && r() < 0.65) {
      const a = 0.55 + r() * 0.2;
      block(x, z, w, d, h * a, 0, kind, id, s);
      block(x, z, w * 0.76, d * 0.76, h * (a + (1 - a) * 0.62), 0, kind, id, s);
      block(x, z, w * 0.5, d * 0.5, h, 0, kind, id, s);
    } else block(x, z, w, d, h, 0, kind, id, s);
    if (r() < 0.8) block(x + (r() - 0.5) * w * 0.3, z, w * 0.3, d * 0.3, h + 1 + r() * 1.5, 0, 3, id, s);
    if (h > 30) {
      const m = h + 4 + r() * 6;
      block(x, z, 0.16, 0.16, m, 0, 3, id, s);
      tips.push([x, m, z]);
    }
  };
  // The towers that carry the signs come first, then the rest of the city fills in behind.
  const near = [];
  RUNS.forEach(([, , , x, y, w], k) => {
    const h = y + 3.2 + r() * (y > 20 ? 12 : 2);
    tower(x, -9 - (y > 20 ? 9 : 0), w * (y > 20 ? 0.62 : 0.86), 9, h, k);
    near.push([x, -9 - (y > 20 ? 9 : 0), w * 0.62]);
  });
  STAYS.forEach(([, x, y, w]) => (tower(x, -7, w * 1.15, 8, y + 3.5, N8), near.push([x, -7, w * 0.66])));
  const whose = (x, z) => {
    if (r() < 0.10) return N8;
    let best = 0, d = 1e9;
    RUNS.forEach(([, , , sx], k) => {
      const e = Math.abs(sx - x) + r() * 26 + (k * 7) % 5;
      if (e < d) (d = e), (best = k);
    });
    return best;
  };
  const step = small ? 12 : 10.5;
  for (let z = -10; z > (small ? -150 : -210); z -= step)
    for (let x = -150 - z * -0.2; x <= 150 - z * 0.2; x += step) {
      if (r() < 0.1 || Math.hypot((x % 63) - 20, 0) < 0) continue;
      const X = x + (r() - 0.5) * 2, w = 6.2 + r() * 2.6, d = 6.2 + r() * 2.6;
      if (z > -30 && near.some(([a, b, q]) => Math.abs(X - a) < q + w / 2 && Math.abs(z - b) < 10)) continue;
      const mid = Math.exp(-((X / 62) ** 2)) * Math.exp(-(((z + 50) / 60) ** 2)), h = 5 + 9 * r() + mid * (14 + 38 * r() ** 1.6) + (r() < 0.05 ? 16 : 0);
      tower(X, z, w, d, z > -20 ? Math.min(h, 13) : h, whose(X, z));
    }
  const cube = new THREE.BoxGeometry(1, 1, 1), im = new THREE.InstancedMesh(cube, null, boxes.length), a = new Float32Array(boxes.length * 4), m4 = new THREE.Matrix4();
  boxes.forEach(([x, y, z, w, h, d, s, id, kind], k) => (im.setMatrixAt(k, m4.makeScale(w, h, d).setPosition(x, y, z)), a.set([s, id, kind, h], k * 4)));
  cube.setAttribute('aB', new THREE.InstancedBufferAttribute(a, 4));
  im.material = mat({
    vertexShader: 'attribute vec4 aB; varying vec4 vB; varying vec3 vW, vN; void main() { vB = aB; vN = normal; vec4 w = instanceMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * modelMatrix * w;',
    fragmentShader: /* glsl */ `varying vec4 vB; varying vec3 vW, vN; uniform vec3 uSignAt[${N8}], uSignC[${N8}];
      void main() {
        #include <logdepthbuf_fragment>
        float s = vB.x, kind = vB.z, off = uDead[int(vB.y + .5)]; vec3 v = normalize(cameraPosition - vW), n = vN; float d = distance(cameraPosition, vW);
        vec3 wall = mix(vec3(.018, .021, .030), vec3(.034, .030, .028), fract(s * 7.)) * (.6 + .5 * n.z + .25 * n.y), c = wall;
        if (n.y > .5) c = vec3(.012, .015, .022);
        else if (kind < 2.5) {
          // Windows. Each one has its own mind about being lit, and its own moment to go out.
          bool shop = kind > 1.5; float glass = step(.55, fract(s * 13.));
          vec2 size = shop ? vec2(1.5, 2.2) : mix(vec2(.50, .78), vec2(.74, .70), glass) * (.85 + .4 * fract(s * 31.));
          vec2 p = vec2(abs(n.x) > .5 ? vW.z : vW.x, vW.y) / size, id = floor(p), f = fract(p);
          vec2 fw = fwidth(p), e = shop ? vec2(.07, .22) : mix(vec2(.24, .26), vec2(.06, .16), glass);
          float w = smoothstep(e.x - fw.x, e.x + fw.x, f.x) * smoothstep(1. - e.x + fw.x, 1. - e.x - fw.x, f.x) * smoothstep(e.y - fw.y, e.y + fw.y, f.y) * smoothstep(1. - e.y + fw.y, 1. - e.y - fw.y, f.y);
          float far = smoothstep(.45, 1.3, max(fw.x, fw.y)); w = mix(w, .42, far);
          float k = h2(id + s * 91.), floorOn = step(.72, h2(vec2(id.y, s * 17.))), share = shop ? .8 : .10 + .30 * fract(s * 5.) * fract(s * 5.) + .42 * floorOn * glass, lit = smoothstep(share, share - .04, k);
          lit = mix(lit, share * .8, far * .8); lit *= step(off, .02 + .96 * h2(id * 1.7 + s * 3.)) * (1. - off * .999 * far);
          vec3 warm = mix(vec3(1., .60, .26), vec3(1., .82, .58), h2(id + 5.)), cool = vec3(.62, .82, 1.);
          vec3 lamp = mix(warm, cool, step(.80 - .35 * glass, h2(id * 2.3 + s))) * (.12 + 1.15 * pow(h2(id + 9.), 1.6)) * (.6 + .55 * f.y);
          float fres = pow(1. - max(0., dot(n, v)), 4.);
          c = mix(c, vec3(.010, .014, .024) + fres * vec3(.05, .06, .09) * (1. - .7 * uDark), w * (1. - lit));
          c = mix(c, lamp * (shop ? 1.5 : .95), w * lit);
          c += wall * .8 * exp(-vW.y * .28) * vec3(2.6, 1.7, .9) * (1. - off); // street light from below
        }
        for (int k = 0; k < ${N8}; k++) { vec3 q = vec3(uSignAt[k].xy, -3.) - vW; c += uSignC[k] * (1. - uDead[k]) * .55 * exp(-dot(q, q) * .008) * max(0., .35 + dot(normalize(q), n)) * (wall * 6. + .012); }
        c += vec3(.010, .014, .026) * uDark * (.35 + max(0., dot(n, normalize(vec3(-.5, .8, .4))))); // moonlight, once the city stops drowning it
        gl_FragColor = vec4(haze(c, d, vW.y), 1.);`,
  });
  im.frustumCulled = false;
  G.add(im);

  // ---------- signs ----------
  const signs = [];
  const hang = (text, icon, color, x, y, w, z, id) => {
    const h = w * (w < 13 ? 0.27 : 0.25), g = new THREE.Group();
    g.position.set(x, y, z);
    G.add(g);
    add(g, new THREE.BoxGeometry(w + 0.7, h + 0.7, 0.8), new THREE.MeshBasicMaterial({ color: 0x06080d }), 0, 0, -0.5, false);
    for (const q of [-0.36, 0.36]) add(g, new THREE.BoxGeometry(0.3, 0.3, 4), new THREE.MeshBasicMaterial({ color: 0x05060a }), q * w, 0, -2.4, false);
    const face = add(g, new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: sign(text, icon, color, w, h), toneMapped: false }), 0, 0, 0, false);
    const bloom = halo(color, 1, 0.34);
    bloom.scale.set(w * 2.4, h * 6, 1);
    bloom.position.z = 0.4;
    g.add(bloom);
    signs.push({ face, bloom, id });
  };
  RUNS.forEach(([t, i, c, x, y, w], k) => hang(t, i, c, x, y, w, y > 20 ? -11.8 : -2.6, k));
  STAYS.forEach(([t, x, y, w]) => hang(t, null, '#cbd5e1', x, y, w, -2.4, N8));

  // ---------- the river front ----------
  add(G, new THREE.BoxGeometry(520, 1.6, 7), mat({
    vertexShader: 'varying vec3 vW; void main() { vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w;',
    fragmentShader: `varying vec3 vW; void main() {
        #include <logdepthbuf_fragment>
        float l = exp(-pow((fract(vW.x / 9.) - .5) * 9., 2.) * .35); vec3 c = vec3(.012, .013, .017) + vec3(1., .62, .28) * .16 * l * (1. - uDark * .85) * (vW.y > .5 ? 1. : .35);
        gl_FragColor = vec4(haze(c, distance(cameraPosition, vW), vW.y), 1.);`,
  }), 0, 0.1, 2.2, false);
  const posts = [], lampMat = halo(0xffb565, 1).material, lampN = 54;
  for (let k = 0; k < lampN; k++) {
    const h = new THREE.Sprite(lampMat);
    h.scale.setScalar(3.4);
    h.position.set((k - lampN / 2) * 4.5 * 2 + 4.5, 4, 4.6);
    G.add(h);
    posts.push(h);
  }
  const beacons = tips.slice(0, 40).map(([x, y, z]) => {
    const h = halo(0xff3b30, 2.6, 1);
    h.position.set(x, y, z);
    G.add(h);
    return h;
  });
  // cars along the river: white one way, red the other
  const CARS = 110, cp = new Float32Array(CARS * 3), cc = new Float32Array(CARS * 3), cars = Array.from({ length: CARS }, (_, k) => ({ x: r() * 300 - 150, way: k % 2 ? 1 : -1, v: 7 + r() * 5 }));
  const cg = new THREE.BufferGeometry();
  cg.setAttribute('position', new THREE.BufferAttribute(cp, 3));
  cg.setAttribute('color', new THREE.BufferAttribute(cc, 3));
  const traffic = new THREE.Points(cg, new THREE.PointsMaterial({ size: 1.5, map: halo.map, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  traffic.frustumCulled = false;
  G.add(traffic);

  // ---------- sky ----------
  const sky = add(G, new THREE.SphereGeometry(480, 48, 32), mat({
    side: THREE.BackSide, depthWrite: false,
    vertexShader: 'varying vec3 vD; void main() { vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);',
    fragmentShader: `varying vec3 vD;
      float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
      float fb(vec2 p) { float s = 0., a = .5; for (int k = 0; k < 5; k++) { s += a * n2(p); p = p * 2.03 + 7.1; a *= .5; } return s; }
      void main() {
        #include <logdepthbuf_fragment>
        vec3 d = normalize(vD); float y = max(0., d.y), cl = smoothstep(.45, .8, fb(d.xz / (y + .22) * 1.6 + uT * .008));
        vec3 on = mix(vec3(.060, .046, .058), vec3(.010, .015, .034), smoothstep(0., .42, y)) + cl * vec3(.030, .022, .024) * (1. - y);
        // With the lights out you can see what was always there.
        vec3 n = normalize(vec3(.72, .50, .35)); float h = dot(d, n), q = fb(d.xy * 6. + 2.), band = exp(-h * h * 26.);
        vec3 off = mix(vec3(.0085, .0135, .025), vec3(.0024, .0046, .0115), smoothstep(0., .5, y)) + band * (.12 + 1.5 * q * q) * vec3(.052, .058, .085) * smoothstep(.02, .3, y) * (1. - .75 * smoothstep(.5, .66, fb(d.xy * 11. + 5.)) * exp(-h * h * 130.));
        gl_FragColor = vec4(mix(on, off, uDark), 1.);`,
  }), 0, 0, 0, false);
  const sAt = [], sC = [];
  for (let k = 0; k < 3800; k++) {
    const u = r() * 6.283, y = 0.02 + r() * 0.95, w = Math.sqrt(1 - y * y), b = r() ** 5 * 1.2 + 0.13, q = r();
    sAt.push(Math.cos(u) * w * 460, y * 460, Math.sin(u) * w * 460);
    sC.push(b * (0.82 + 0.25 * q), b * 0.92, b * (1.12 - 0.25 * q));
  }
  const sg = new THREE.BufferGeometry();
  sg.setAttribute('position', new THREE.Float32BufferAttribute(sAt, 3));
  sg.setAttribute('color', new THREE.Float32BufferAttribute(sC, 3));
  const stars = new THREE.Points(sg, new THREE.PointsMaterial({ size: 1.7, sizeAttenuation: false, vertexColors: true, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
  sky.frustumCulled = stars.frustumCulled = false;
  sky.renderOrder = -3;
  stars.renderOrder = -2;
  G.add(stars);

  // ---------- the river ----------
  const nm = (() => {
    // Waves as a picture of slopes, from a pile of sines, so it tiles.
    const S = 256, px = new Uint8Array(S * S * 4), waves = Array.from({ length: 26 }, () => {
      const a = Math.round(r() * 14 - 7), b = Math.round(r() * 14 - 7) || 1, l = Math.hypot(a, b);
      return [a, b, r() * 6.283, 0.9 / l ** 0.75];
    });
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      let dx = 0, dy = 0;
      for (const [a, b, p, m] of waves) {
        const c = Math.cos(((a * x + b * y) / S) * 6.283 + p) * m;
        dx += c * a * 0.05;
        dy += c * b * 0.05;
      }
      const l = 1 / Math.hypot(dx, dy, 1);
      px.set([(dx * l * 0.5 + 0.5) * 255, (dy * l * 0.5 + 0.5) * 255, (l * 0.5 + 0.5) * 255, 255], (y * S + x) * 4);
    }
    const t = new THREE.DataTexture(px, S, S);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.magFilter = THREE.LinearFilter;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.generateMipmaps = t.needsUpdate = true;
    return t;
  })();
  const water = new Water(new THREE.PlaneGeometry(620, 260), { textureWidth: small ? 512 : 1024, textureHeight: small ? 512 : 1024, waterNormals: nm, sunDirection: V(0, 1, 0), sunColor: 0x000000, waterColor: 0x02060c, distortionScale: 4.2, fog: false });
  water.material.uniforms.size.value = 3.2;
  water.rotation.x = -Math.PI / 2;
  water.position.set(0, -0.6, 135);
  G.add(water);

  // ---------- behaviour ----------
  const S = { off: 0, busy: false };
  let goal = new Float32Array(N8 + 1), clock = 0;
  const api = {
    G,
    near: 1,
    far: 1000,
    full: true,
    floor: () => 1.5,
    shots: {
      wide: (a) => (a < 1 ? { t: V(2, 27, -10), p: V(2, 13, 118), fit: 62 } : { t: V(1, 19, -10), p: V(6, 9, 92), fit: 108 }),
      low: (a) => ({ t: V(2, a < 1 ? 26 : 21, -10), p: V(-14, 4.5, a < 1 ? 74 : 82), fit: a < 1 ? 56 : 104 }),
      up: () => ({ t: V(0, 46, -10), p: V(4, 5, 88), fit: 108 }),
      left: () => ({ t: V(-24, 21, -10), p: V(-12, 8, 62), fit: 52 }),
      right: () => ({ t: V(26, 22, -10), p: V(14, 8, 62), fit: 52 }),
    },
    get s() {
      return S;
    },
    light(on = true) {
      goal.fill(on ? 0 : 1, 0, N8);
      dead.set(goal);
      Object.assign(S, { off: on ? 0 : N8, busy: false });
      U.uDark.value = on ? 0 : 1;
      changed();
    },
    cut(speed = 1) {
      S.busy = true;
      S.speed = speed;
      S.off = 0;
      clock = 0;
      changed();
    },
    tags: [],
    snap() {
      if (S.busy) api.light(false);
    },
    tick(dt, reduce, cam) {
      if (!reduce) T.value += dt;
      const t = T.value;
      if (S.busy) {
        clock += dt * S.speed;
        const n = Math.min(N8, Math.floor(clock / 0.62));
        while (S.off < n) goal[S.off++] = 1;
        if (S.off === N8 && clock > N8 * 0.62 + 1.6) (S.busy = false), changed();
      }
      let sum = 0;
      for (let k = 0; k < N8; k++) (dead[k] += (goal[k] - dead[k]) * (reduce ? 1 : Math.min(1, dt * 3.2))), (sum += dead[k]);
      U.uDark.value = (sum / N8) ** 1.4;
      for (const { face, bloom, id } of signs) {
        // A sign stutters before it dies.
        const d = dead[id], on = d < 0.02 ? 1 : d > 0.75 ? 0 : Math.sin(t * 60 + id * 9) > d * 2 - 0.9 ? 1 - d : 0.08;
        face.material.color.setScalar(Math.max(0.035, on * 1.15));
        bloom.material.opacity = 0.34 * on;
      }
      posts.forEach((p, k) => (p.visible = k % 5 === 2 || U.uDark.value < 0.3 + (k % 7) * 0.09));
      beacons.forEach((b, k) => (b.material.opacity = (0.5 + 0.5 * Math.sin(t * 2.4 + k * 1.7)) ** 3));
      cars.forEach((c, k) => {
        c.x += reduce ? 0 : c.way * c.v * dt;
        if (Math.abs(c.x) > 150) c.x = -150 * c.way;
        cp.set([c.x, 1.6, c.way > 0 ? 3.4 : 1.2], k * 3);
        cc.set(c.way > 0 ? [1.1, 1, 0.8] : [1, 0.12, 0.06], k * 3);
      });
      cg.attributes.position.needsUpdate = cg.attributes.color.needsUpdate = true;
      stars.material.opacity = U.uDark.value ** 2;
      stars.visible = U.uDark.value > 0.05;
      water.material.uniforms.time.value = t * 0.35;
      if (cam) sky.position.copy(cam.position).setY(0), stars.position.copy(sky.position);
    },
  };
  return api;
}
