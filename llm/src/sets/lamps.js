// A wall of lamps, like the big screens at concerts: every dot of the picture is one red, one green and
// one blue lamp. From far away it is a photo. Walk up to it and there is only light. Same shader for
// every wall in the film, so a dot of the cat and a dot of an answer are the same thing.
import * as THREE from 'three';

const FRAG = /* glsl */ `
  varying vec2 vUv;
  uniform sampler2D uPic, uArt;
  uniform float uN, uOn, uArtOn, uVeil, uGain;
  uniform vec4 uHole;
  #include <common>
  #include <logdepthbuf_pars_fragment>
  float slot(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
  void main() {
    #include <logdepthbuf_fragment>
    vec2 g = vUv * uN, w = fwidth(g), f = fract(g) - .5;
    float px = max(w.x, w.y), n = uN;
    vec3 far = textureGrad(uPic, vUv, dFdx(vUv), dFdy(vUv)).rgb, dot_ = texelFetch(uPic, ivec2(clamp(floor(g), 0., uN - 1.)), 0).rgb;
    if (uArtOn > .001) { vec3 a = texture2D(uArt, vUv).rgb; far = mix(far, a, uArtOn); dot_ = mix(dot_, texture2D(uArt, (floor(g) + .5) / uN).rgb, uArtOn); }
    vec3 lit = vec3(.0045);
    for (int i = 0; i < 3; i++) {
      float d = slot(f - vec2((float(i) - 1.) * .285, 0.), vec2(.035, .235), .072), v = dot_[i];
      vec3 tint = i == 0 ? vec3(1., .055, .03) : i == 1 ? vec3(.06, 1., .12) : vec3(.05, .13, 1.);
      float lamp = 1. - smoothstep(-px, px + .004, d);
      lit += tint * v * (lamp * (2.6 + 1.1 * smoothstep(0., -.09, d)) + .20 * exp(-max(d, 0.) * 13.)) + vec3(.010) * lamp * smoothstep(.02, -.05, d);
    }
    vec3 c = mix(lit, far * uGain, smoothstep(.16, .42, px));
    float in_ = step(max(abs(vUv.x - uHole.x), abs(vUv.y - uHole.y)), uHole.z);
    c *= mix(1., mix(1. - uVeil, 1., in_), step(.001, uVeil));
    c = c * uOn + vec3(.0016);
    gl_FragColor = vec4(c, 1.);
    #include <colorspace_fragment>
  }`;

export function lampWall(size, n, art = null) {
  const black = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1);
  black.needsUpdate = true;
  const U = { uPic: { value: black }, uArt: { value: art || black }, uN: { value: n }, uOn: { value: 1 }, uArtOn: { value: 0 }, uVeil: { value: 0 }, uGain: { value: 1.06 }, uHole: { value: new THREE.Vector4(0.5, 0.5, 0, 0) } };
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.ShaderMaterial({
    uniforms: U, fragmentShader: FRAG, toneMapped: false,
    vertexShader: 'varying vec2 vUv;\n#include <common>\n#include <logdepthbuf_pars_vertex>\nvoid main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);\n#include <logdepthbuf_vertex>\n}',
  }));
  return { mesh, U };
}

// A square picture for a wall. `rgba` counts from the top row, a texture from the bottom one.
export function lampPic(rgba, n, old) {
  const flip = new Uint8Array(n * n * 4);
  for (let r = 0; r < n; r++) flip.set(rgba.subarray(r * n * 4, (r + 1) * n * 4), (n - 1 - r) * n * 4);
  old?.dispose?.();
  const t = new THREE.DataTexture(flip, n, n, THREE.RGBAFormat);
  t.colorSpace = THREE.SRGBColorSpace;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
}
// The light a picture throws into the room: the middle colour of its left and its right half.
export function halves(rgba, n) {
  const s = [new THREE.Color(0, 0, 0), new THREE.Color(0, 0, 0)], lin = (v) => (v / 255) ** 2.2;
  let k = 0;
  for (let r = 0; r < n; r += 4) for (let c = 0; c < n; c += 4, k++) {
    const i = (r * n + c) * 4, t = s[+(c >= n / 2)];
    t.r += lin(rgba[i]); t.g += lin(rgba[i + 1]); t.b += lin(rgba[i + 2]);
  }
  return s.map((c) => c.multiplyScalar(2 / k));
}
// How loud an answer is, as a colour: nothing, teal, then white.
export function glow(v) {
  const a = Math.min(1, Math.max(0, v)), t = a ** 0.8, h = Math.max(0, (a - 0.62) / 0.38);
  return [255 * (0.05 * t + 0.85 * h), 255 * (0.80 * t + 0.20 * h), 255 * (0.72 * t + 0.24 * h)].map((q) => Math.min(255, q));
}
