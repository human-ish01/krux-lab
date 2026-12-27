// Reads a room made by tools/stage. (From the LLM course.) Its colours are one picture. Its light is another, with one
// channel for each lamp, so a lamp can be dimmed, coloured or switched off while the soft shadows
// and the bounces stay true.
import * as THREE from 'three';
import { unpack } from './pack.js';

const pic = (uri) => new Promise((ok, no) => {
  const i = new Image();
  i.onload = () => ok(i);
  i.onerror = no;
  i.src = uri;
});
const map = (i, srgb) => {
  const t = new THREE.Texture(i);
  t.flipY = true; // Blender counts rows from the bottom
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
};
export const loadRoom = async ({ bin, colour, lights }) => {
  const p = unpack(bin), [c, ...l] = await Promise.all([colour, ...lights].map(pic));
  return { ...p, colour: map(c, true), lights: l.map((i) => map(i, false)) };
};

export const NOISE = /* glsl */ `
  float sH(vec3 p) { p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float sN(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
    return mix(mix(mix(sH(i), sH(i + vec3(1, 0, 0)), f.x), mix(sH(i + vec3(0, 1, 0)), sH(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(sH(i + vec3(0, 0, 1)), sH(i + vec3(1, 0, 1)), f.x), mix(sH(i + vec3(0, 1, 1)), sH(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
  float sF(vec3 p) { return .5 * sN(p) + .25 * sN(p * 2.03 + 3.1) + .125 * sN(p * 4.1 + 7.7) + .0625 * sN(p * 8.3); }`;

// `glow` is one colour per lamp. `skin` may change the surface (diffuseColor, roughnessFactor, tag),
// `bump` may tilt the normal, `late` may change the finished colour, and `bend` moves points.
export function roomMaterial(room, { head = '', skin = '', bump = '', late = '', bend = '', uniforms = {}, plain = false, shine = 1, ...rest } = {}) {
  const n = room.tops.length, glow = Array.from({ length: n }, () => new THREE.Color(0, 0, 0));
  const m = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0, ...rest });
  if (plain) m.vertexColors = true;
  m.glow = glow;
  const own = { uGlow: { value: glow }, uTop: { value: room.tops }, uC: { value: room.colour }, uShine: { value: shine }, ...Object.fromEntries(room.lights.map((t, k) => ['uL' + k, { value: t }])), ...uniforms };
  m.uniforms = own;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, own);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>\nattribute vec2 aUv; attribute vec4 aM; varying vec2 vUvR; varying vec4 vMR; varying vec3 vWR, vNR;\n${head}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvUvR = aUv; vMR = aM;\n${bend}\nvWR = (modelMatrix * vec4(transformed, 1.)).xyz; vNR = normalize(mat3(modelMatrix) * objectNormal);`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>\nuniform vec3 uGlow[${n}]; uniform float uTop[${n}], uShine; uniform sampler2D uC${room.lights.map((_, k) => `, uL${k}`).join('')}; varying vec2 vUvR; varying vec4 vMR; varying vec3 vWR, vNR;\n${NOISE}\n${head}`)
      .replace('#include <roughnessmap_fragment>', plain
        ? 'float q8 = floor(vColor.a * 255. + .5), roughnessFactor = max(.05, floor(q8 / 16.) / 15.), metalMe = mod(q8, 16.) / 15., tag = 0.; diffuseColor.a = 1.;' + skin
        : `float roughnessFactor = vMR.x, metalMe = vMR.y, tag = floor(vMR.z * 255. + .5); diffuseColor.rgb = texture2D(uC, vUvR).rgb;\n${skin}`)
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = metalMe;')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + bump)
      .replace('#include <lights_fragment_end>', plain ? '#include <lights_fragment_end>' : `#include <lights_fragment_end>
        vec3 fall = vec3(0.); { ${room.lights.map((_, k) => `vec3 l${k} = texture2D(uL${k}, vUvR).rgb; l${k} *= l${k}; ${[0, 1, 2].filter((j) => k * 3 + j < n).map((j) => `fall += uGlow[${k * 3 + j}] * uTop[${k * 3 + j}] * l${k}.${'rgb'[j]};`).join(' ')}`).join('\n')} }
        reflectedLight.indirectDiffuse = fall * diffuseColor.rgb; reflectedLight.indirectSpecular *= uShine * smoothstep(0., .35, dot(fall, vec3(.4)) + .06);`)
      .replace('#include <opaque_fragment>', `${late}\n#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => `room${n}/${plain}/${head.length}/${skin.length}/${bump.length}/${late.length}/${bend.length}`;
  return m;
}

// What shiny things in the room should reflect: the room itself, seen from one spot.
export function mirrorRoom(R, scene, at, { blur = 0.02, near = 0.05, far = 400, hide = [] } = {}) {
  const was = hide.map((o) => o.visible), env = scene.environment;
  hide.forEach((o) => (o.visible = false));
  scene.environment = null;
  const g = new THREE.PMREMGenerator(R), t = g.fromScene(scene, blur, near, far, { position: at }).texture;
  hide.forEach((o, k) => (o.visible = was[k]));
  scene.environment = t;
  env?.isRenderTargetTexture && env !== t && env.own && env.dispose();
  t.own = true;
  g.dispose();
  return t;
}

// The rooms start with the film's daylight off: they bring their own.
export function dark(scene) {
  scene.children.filter((o) => o.isLight).forEach((l) => ((l.intensity = 0), (l.castShadow = false)));
}

// The film's camera measures depth in a stretched way, so that tiny and huge things fit in one picture.
// A spotlight's shadow must be measured plainly, or everything looks shaded.
const plainDepth = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide });
plainDepth.onBeforeCompile = (s) => (s.fragmentShader = s.fragmentShader.replace('#include <logdepthbuf_fragment>', ''));
export const spotShadows = (G) => G.traverse((o) => o.isMesh && o.castShadow && (o.customDepthMaterial = plainDepth));
