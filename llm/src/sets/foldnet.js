// Works out what a small network does to a whole sheet of paper at once, on the graphics card.
// For every spot it gives the height of the sheet, which way it leans, which flat piece the spot is
// on, and how far it is from the nearest crease of each row. Real knobs in, real creases out.
//
//   const f = folder(R, 1024)
//   f.load({ shape: [2, 32, 32, 1], W: [...], B: [...] })    then f.draw({ folds: true })
//   f.tex[0]   height, lean east, lean north, piece      f.tex[1]   distance to a crease of row 1 to 4

import * as THREE from 'three';

const MOST = 128, ACROSS = MOST / 4 + 1, DOWN = 200;

export function folder(R, size = 1024) {
  const data = new Float32Array(ACROSS * DOWN * 4), knobs = new THREE.DataTexture(data, ACROSS, DOWN, THREE.RGBAFormat, THREE.FloatType);
  const rt = new THREE.WebGLRenderTarget(size, size, { count: 2, type: THREE.HalfFloatType, format: THREE.RGBAFormat, depthBuffer: false, magFilter: THREE.LinearFilter, minFilter: THREE.LinearFilter, generateMipmaps: false });
  const U = { uW: { value: knobs }, uN: { value: new Int32Array(6) }, uRows: { value: 0 }, uFolds: { value: 1 } };
  // The card is much faster when it only has to keep room for as many folds as there are.
  const make = (most) => new THREE.RawShaderMaterial({
    glslVersion: THREE.GLSL3, uniforms: U, depthTest: false, depthWrite: false,
    vertexShader: 'in vec3 position; out vec2 vP; void main() { vP = position.xy; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `precision highp float; precision highp int; precision highp sampler2D;
      layout(location = 0) out vec4 o0; layout(location = 1) out vec4 o1;
      uniform sampler2D uW; uniform int uN[6]; uniform int uRows; uniform float uFolds; in vec2 vP;
      vec3 a[${most + 4}]; vec3 b[${most + 4}];
      void main() {
        for (int j = 0; j < ${most + 4}; j++) a[j] = vec3(0.);
        a[0] = vec3(vP.x, 1., 0.); a[1] = vec3(vP.y, 0., 1.);
        int row = 0; float piece = 0.; vec4 near = vec4(9.);
        for (int k = 0; k <= uRows; k++) {
          int n = uN[k], m = uN[k + 1];
          for (int i = 0; i < m; i++) {
            vec3 s = vec3(texelFetch(uW, ivec2(${MOST / 4}, row + i), 0).x, 0., 0.);
            for (int j = 0; j < n; j += 4) { vec4 w = texelFetch(uW, ivec2(j >> 2, row + i), 0); s += w.x * a[j] + w.y * a[j + 1] + w.z * a[j + 2] + w.w * a[j + 3]; }
            if (k < uRows && (uFolds > .5 || uN[1] == 1)) {
              float g = length(s.yz);
              if (g > 1e-4) { float d = abs(s.x) / g; if (k == 0) near.x = min(near.x, d); else if (k == 1) near.y = min(near.y, d); else if (k == 2) near.z = min(near.z, d); else near.w = min(near.w, d); }
              if (uFolds < .5) {} else if (s.x <= 0.) s = vec3(0.); else piece = fract(piece + fract(float(i * 7 + k * 131 + 1) * .61803399));
            }
            b[i] = s;
          }
          for (int j = 0; j < ${most + 4}; j++) a[j] = j < m ? b[j] : vec3(0.);
          row += m;
        }
        o0 = vec4(a[0], piece); o1 = near;
      }`,
  });
  const scene = new THREE.Scene(), cam = new THREE.Camera(), tri = new THREE.BufferGeometry();
  tri.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const mats = {}, mesh = new THREE.Mesh(tri);
  mesh.frustumCulled = false;
  scene.add(mesh);
  return {
    tex: rt.textures,
    size,
    load({ shape, W, B }) {
      const most = [4, 16, 32, 64, MOST].find((n) => n >= Math.max(...shape));
      mesh.material = mats[most] ||= make(most);
      let row = 0;
      U.uRows.value = shape.length - 2;
      shape.forEach((n, k) => (U.uN.value[k] = n));
      for (let k = 0; k + 1 < shape.length; k++) {
        const n = shape[k], m = shape[k + 1], up = Math.ceil(n / 4) * 4;
        for (let i = 0; i < m; i++, row++) {
          const at = row * ACROSS * 4;
          for (let j = 0; j < up; j++) data[at + j] = j < n ? W[k][i * n + j] : 0;
          data[at + MOST] = B[k][i];
        }
      }
      knobs.needsUpdate = true;
    },
    draw({ folds = true } = {}) {
      U.uFolds.value = +folds;
      const was = R.getRenderTarget(), tone = R.toneMapping;
      R.toneMapping = THREE.NoToneMapping;
      R.setRenderTarget(rt);
      R.render(scene, cam);
      R.setRenderTarget(was);
      R.toneMapping = tone;
    },
  };
}

// Unpack the knobs that tools/folds saved.
export function unpackNet({ shape, at }) {
  return at.map(({ step, right, knobs: [tops, b64] }) => {
    const raw = atob(b64), v = new Int16Array(new Uint8Array([...raw].map((c) => c.charCodeAt(0))).buffer), W = [], B = [];
    let p = 0;
    for (let k = 0; k + 1 < shape.length; k++) {
      const n = shape[k] * shape[k + 1], t = tops[k] / 32767;
      W.push(Float32Array.from(v.subarray(p, p + n), (q) => q * t));
      B.push(Float32Array.from(v.subarray(p + n, p + n + shape[k + 1]), (q) => q * t));
      p += n + shape[k + 1];
    }
    return { step, right, shape, W, B };
  });
}

// The height of the sheet at one spot, worked out here instead. East and north go from -1 to 1.
export function height({ shape, W, B }, x, y, { folds = true } = {}) {
  let a = [x, y];
  for (let k = 0; k + 1 < shape.length; k++) {
    const n = shape[k], out = [];
    for (let i = 0; i < shape[k + 1]; i++) {
      let s = B[k][i];
      for (let j = 0; j < n; j++) s += W[k][i * n + j] * a[j];
      out.push(folds && k < shape.length - 2 && s < 0 ? 0 : s);
    }
    a = out;
  }
  return a[0];
}
