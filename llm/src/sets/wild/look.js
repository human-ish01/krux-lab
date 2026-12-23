// How the night looks: the mist, and what every material in the forest shares.
import * as THREE from 'three';

// Where the moon is. The mountains were rendered under the same one.
export const MOON = new THREE.Vector3(-0.74, 0.56, -0.37).normalize();
const HAZE = new THREE.Color().setRGB(0.05, 0.078, 0.128, THREE.LinearSRGBColorSpace).multiplyScalar(1.5);

export const U = {
  uT: { value: 0 },
  uFog: { value: 0 }, // 0 clear, 1 you can't see past your lantern
  uMe: { value: new THREE.Vector3() },
  uLit: { value: 1 }, // the lantern's strength
  uHaze: { value: HAZE },
};

const MIST = /* glsl */ `
  uniform float uT, uFog, uLit; uniform vec3 uMe, uHaze; varying vec3 vW;
  float h2(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
  vec3 mist(vec3 c, vec3 w) {
    vec3 d = w - cameraPosition; float L = length(d), H = 17.;
    // Thin air everywhere, and more of it lying in the low places.
    float y0 = cameraPosition.y, dy = d.y / H; float k = abs(dy) < 1e-3 ? 1. : (1. - exp(-dy)) / dy;
    float drift = n2(w.xz * .035 + vec2(uT * .05, uT * .02)) * .65 + n2(w.xz * .11 - vec2(uT * .06, 0.)) * .35;
    float a = L * (.0013 + .0085 * exp(-y0 / H) * k * (.35 + 1.3 * drift));
    c = mix(c, uHaze, 1. - exp(-a));
    // The fog that comes in: a wall round the one with the lantern.
    float r = distance(w, uMe), wall = smoothstep(7., 34., r + (drift - .5) * 12.);
    vec3 near = uHaze * (.45 + .34 * drift) + vec3(1., .52, .2) * .085 * uLit * exp(-r * r / 300.);
    return mix(c, near, uFog * wall * .965);
  }`;

// Give a material the mist, and anything else it needs. The extra code can use vW, the place in the world.
export function misty(m, { frag = '', head = '', uniforms = {}, vert = '', vhead = '', flat = false, after = '' } = {}) {
  m.fog = false;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U, uniforms);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vW;\n${vhead}`)
      .replace('#include <project_vertex>', `${vert}\n#include <project_vertex>\n{ vec4 wp = vec4(transformed, 1.);\n#ifdef USE_INSTANCING\nwp = instanceMatrix * wp;\n#endif\nvW = (modelMatrix * wp).xyz; }`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>\n${MIST}\n${head}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n${frag}`)
      .replace('#include <opaque_fragment>', `${after}\n#include <opaque_fragment>\ngl_FragColor.rgb = mist(gl_FragColor.rgb, vW);`);
    // Needles let light through, so both sides of a card are lit the same.
    if (flat) s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0'));
  };
  m.customProgramCacheKey = () => 'mist' + frag.length + '/' + head.length + '/' + vert.length + '/' + after.length + flat;
  return m;
}

// A picture that glows: used for halos, the moon and smoke.
export function soft(stops, size = 128) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d'), r = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  stops.forEach(([k, a]) => r.addColorStop(k, `rgba(255,255,255,${a})`));
  g.fillStyle = r;
  g.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(c);
}

export function halo(color, size, power = 1) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo.map ||= soft([[0, 1], [0.08, 0.55], [0.22, 0.2], [0.5, 0.05], [1, 0]]), color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: power, fog: false }));
  s.scale.setScalar(size);
  return s;
}
