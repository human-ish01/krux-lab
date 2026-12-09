// The stage: three.js renderer, lights, floor, post-processing and the camera
// director. Light design: an off-white studio whose floor melts into the page.
// MuJoCo is z-up; three.js is y-up. Everything physical lives inside
// `this.world`, which is rotated so MuJoCo coordinates can be used directly.

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export const mjToThree = (p) => new THREE.Vector3(p[0], p[2], -p[1]);

export const CANVAS = new THREE.Color('#f9fafb');

const GradeShader = {
  uniforms: {
    tDiffuse: { value: null },
    uVignette: { value: 0.06 },
    uFade: { value: 0 },
    uDesat: { value: 0 },
    uFadeColor: { value: CANVAS.clone() },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse; uniform float uVignette, uFade, uDesat; uniform vec3 uFadeColor;
    varying vec2 vUv;
    void main() {
      vec4 c = texture2D(tDiffuse, vUv);
      float l = dot(c.rgb, vec3(0.299, 0.587, 0.114));
      c.rgb = mix(c.rgb, vec3(l), uDesat);
      vec2 d = vUv - 0.5;
      c.rgb *= 1.0 - uVignette * smoothstep(0.35, 0.9, length(d) * 1.35);
      c.rgb = mix(c.rgb, uFadeColor, uFade);
      gl_FragColor = c;
    }`,
};

const ease = {
  inOut: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  out: (t) => 1 - Math.pow(1 - t, 3),
  linear: (t) => t,
};

export class Stage {
  // alpha: let the page behind the canvas show through where there is no background (used by the Hand Lab).
  constructor(container, { alpha = false } = {}) {
    this.container = container;
    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', alpha });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.toneMappingExposure = 1.0;
    container.appendChild(renderer.domElement);
    this.renderer = renderer;

    const scene = new THREE.Scene();
    scene.background = CANVAS.clone();
    scene.fog = new THREE.Fog(CANVAS.clone(), 7, 22);
    this.scene = scene;

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.55;

    this.world = new THREE.Group();
    this.world.rotation.x = -Math.PI / 2; // MuJoCo z-up inside this group
    scene.add(this.world);

    this.camera = new THREE.PerspectiveCamera(35, container.clientWidth / container.clientHeight, 0.03, 200);
    this.camera.position.set(3, 1.4, 3);

    this.controls = new OrbitControls(this.camera, renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.minDistance = 0.4;
    this.controls.maxDistance = 18;
    this.controls.maxPolarAngle = Math.PI * 0.495;
    this.controls.target.set(0, 0.8, 0);

    this.buildLights();
    this.buildFloor();
    this.buildPost();

    this.shotTween = null;
    this.followFn = null; // () => [x,y,z] in MuJoCo coords
    this.drift = 0; // radians per second of slow automatic orbit
    this.shake = 0;
    this.timer = new THREE.Timer();
    this.onFrame = new Set();

    window.addEventListener('resize', () => this.resize());
  }

  buildLights() {
    const s = this.scene;
    this.hemi = new THREE.HemisphereLight(0xffffff, 0xe7e5e4, 1.15);
    s.add(this.hemi);

    const key = new THREE.DirectionalLight(0xffffff, 2.1);
    key.position.set(2.5, 6, 3);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.left = -3;
    key.shadow.camera.right = 3;
    key.shadow.camera.top = 3;
    key.shadow.camera.bottom = -3;
    key.shadow.camera.near = 0.5;
    key.shadow.camera.far = 16;
    key.shadow.bias = -0.0004;
    key.shadow.normalBias = 0.02;
    key.shadow.radius = 6;
    s.add(key);
    s.add(key.target);
    this.key = key;

    const rim = new THREE.DirectionalLight(0xf1f5f9, 1.2);
    rim.position.set(-3, 3, -3.5);
    s.add(rim);
    this.rim = rim;

    const fill = new THREE.DirectionalLight(0xffffff, 0.6);
    fill.position.set(-3, 1.5, 3);
    s.add(fill);
    this.fill = fill;

    // A soft spot for focused moments (off by default).
    const spot = new THREE.SpotLight(0xffffff, 0, 12, 0.32, 0.7, 1.4);
    spot.position.set(0, 6, 0.5);
    spot.castShadow = true;
    spot.shadow.mapSize.set(1024, 1024);
    s.add(spot);
    s.add(spot.target);
    this.spot = spot;
  }

  buildFloor() {
    // A white studio floor with a faint grid that fades into the page colour.
    const size = 80;
    const geo = new THREE.PlaneGeometry(size, size);
    const mat = new THREE.MeshStandardMaterial({ color: 0xf4f4f5, roughness: 0.92, metalness: 0 });
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uGrid = { value: new THREE.Color(0xd4d4d8) };
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vWorldPos;')
        .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vWorldPos; uniform vec3 uGrid;')
        .replace(
          '#include <dithering_fragment>',
          `#include <dithering_fragment>
          vec2 g = abs(fract(vWorldPos.xz * 2.0 - 0.5) - 0.5) / fwidth(vWorldPos.xz * 2.0);
          float line = 1.0 - min(min(g.x, g.y), 1.0);
          vec2 g2 = abs(fract(vWorldPos.xz * 0.5 - 0.5) - 0.5) / fwidth(vWorldPos.xz * 0.5);
          float line2 = 1.0 - min(min(g2.x, g2.y), 1.0);
          float fade = exp(-length(vWorldPos.xz) * 0.2);
          gl_FragColor.rgb = mix(gl_FragColor.rgb, uGrid, (line * 0.35 + line2 * 0.55) * fade);`,
        );
    };
    const floor = new THREE.Mesh(geo, mat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.scene.add(floor);
    this.floor = floor;

    // A soft contact shadow pool under the robot (grounds it on white).
    const tex = new THREE.CanvasTexture(radialCanvas());
    const pool = new THREE.Mesh(
      new THREE.PlaneGeometry(1.6, 1.6),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0.5 }),
    );
    pool.rotation.x = -Math.PI / 2;
    pool.position.y = 0.002;
    this.scene.add(pool);
    this.pool = pool;
  }

  buildPost() {
    const { renderer, scene, camera } = this;
    const size = renderer.getDrawingBufferSize(new THREE.Vector2());
    const rt = new THREE.WebGLRenderTarget(size.x, size.y, { type: THREE.HalfFloatType, samples: 4 });
    const composer = new EffectComposer(renderer, rt);
    composer.addPass(new RenderPass(scene, camera));
    composer.addPass(new OutputPass());
    this.grade = new ShaderPass(GradeShader);
    composer.addPass(this.grade);
    this.composer = composer;
  }

  // Lower the rendering cost one step when frames are slow. Physics is never
  // touched: only how it looks.
  degrade() {
    this.quality = (this.quality ?? 3) - 1;
    if (this.quality === 2) this.renderer.setPixelRatio(1);
    if (this.quality === 1) {
      this.key.shadow.mapSize.set(1024, 1024);
      this.key.shadow.map?.dispose();
      this.key.shadow.map = null;
      this.spot.castShadow = false;
    }
    if (this.quality === 0) this.renderer.shadowMap.type = THREE.BasicShadowMap;
    this.resize();
    return this.quality;
  }

  resize() {
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.composer.setSize(w, h);
  }

  // --- camera direction ----------------------------------------------------------
  // spec: { target:[x,y,z] mj | fn, dist, az (deg), el (deg), fov, dur, ease }
  // az is measured around the robot: 0 = in front of it (robot faces +x).
  shot(spec) {
    const cam = this.camera;
    const fromTarget = this.controls.target.clone();
    const fromSph = new THREE.Spherical().setFromVector3(cam.position.clone().sub(fromTarget));
    const toTargetFn = typeof spec.target === 'function' ? spec.target : () => spec.target ?? this.followTarget();
    const toSph = new THREE.Spherical(
      spec.dist ?? fromSph.radius,
      THREE.MathUtils.degToRad(90 - (spec.el ?? 90 - THREE.MathUtils.radToDeg(fromSph.phi))),
      THREE.MathUtils.degToRad(spec.az !== undefined ? spec.az + 90 : THREE.MathUtils.radToDeg(fromSph.theta)),
    );
    let dTheta = toSph.theta - fromSph.theta;
    dTheta = Math.atan2(Math.sin(dTheta), Math.cos(dTheta));
    const fromFov = cam.fov;
    const toFov = spec.fov ?? cam.fov;
    const dur = spec.dur ?? 2.5;
    const fn = ease[spec.ease ?? 'inOut'];
    if (spec.follow !== undefined) this.followFn = spec.follow;
    return new Promise((resolve) => {
      this.shotTween = {
        t: 0,
        update: (dt) => {
          const st = this.shotTween;
          st.t = Math.min(1, st.t + dt / Math.max(dur, 1e-3));
          const k = fn(st.t);
          const tgt = mjToThree(toTargetFn());
          const target = fromTarget.clone().lerp(tgt, k);
          const sph = new THREE.Spherical(
            THREE.MathUtils.lerp(fromSph.radius, toSph.radius, k),
            THREE.MathUtils.lerp(fromSph.phi, toSph.phi, k),
            fromSph.theta + dTheta * k,
          );
          cam.position.copy(target).add(new THREE.Vector3().setFromSpherical(sph));
          cam.fov = THREE.MathUtils.lerp(fromFov, toFov, k);
          cam.updateProjectionMatrix();
          this.controls.target.copy(target);
          cam.lookAt(target);
          if (st.t >= 1) {
            this.shotTween = null;
            resolve();
          }
        },
      };
    });
  }

  followTarget() {
    if (this.followFn) return this.followFn();
    const t = this.controls.target;
    return [t.x, -t.z, t.y];
  }

  impact(amount = 0.04) {
    this.shake = Math.max(this.shake, amount);
  }

  render() {
    this.timer.update();
    const dt = Math.min(this.timer.getDelta(), 0.05);
    const t = this.timer.getElapsed();
    if (this.shotTween) {
      this.shotTween.update(dt);
    } else {
      if (this.followFn) {
        const tgt = mjToThree(this.followFn());
        const delta = tgt.clone().sub(this.controls.target).multiplyScalar(Math.min(1, dt * 4));
        this.controls.target.add(delta);
        this.camera.position.add(delta);
      }
      if (this.drift) {
        const off = this.camera.position.clone().sub(this.controls.target);
        off.applyAxisAngle(new THREE.Vector3(0, 1, 0), this.drift * dt);
        this.camera.position.copy(this.controls.target).add(off);
      }
      this.controls.update();
    }
    const tgt = this.controls.target;
    this.key.position.set(tgt.x + 2.5, 6, tgt.z + 3);
    this.key.target.position.set(tgt.x, 0, tgt.z);
    this.spot.position.set(tgt.x, 6, tgt.z + 0.5);
    this.spot.target.position.set(tgt.x, 0.8, tgt.z);
    this.pool.position.x = tgt.x;
    this.pool.position.z = tgt.z;

    let shakeOff = null;
    if (this.shake > 0.0005) {
      shakeOff = new THREE.Vector3((Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake, 0);
      this.camera.position.add(shakeOff);
      this.shake *= Math.pow(0.02, dt);
    }
    for (const f of this.onFrame) f(dt, t);
    this.composer.render(dt);
    if (shakeOff) this.camera.position.sub(shakeOff);
    return dt;
  }

  tween(obj, prop, to, dur = 1, easing = 'inOut') {
    const from = obj[prop];
    const fn = ease[easing];
    return new Promise((resolve) => {
      let t = 0;
      const f = (dt) => {
        t = Math.min(1, t + dt / Math.max(dur, 1e-3));
        obj[prop] = from + (to - from) * fn(t);
        if (t >= 1) {
          this.onFrame.delete(f);
          resolve();
        }
      };
      this.onFrame.add(f);
    });
  }
  fadeTo(v, dur = 1) {
    return this.tween(this.grade.uniforms.uFade, 'value', v, dur);
  }
  // Moods for a light studio. The names are kept from the first version so
  // every act still works: night and sorrow are dimmer and cooler, spotlight
  // narrows the light onto Tara, triumph is the brightest.
  mood(name, dur = 1.5) {
    const m = {
      studio: { hemi: 1.15, key: 2.1, rim: 1.2, fill: 0.6, spot: 0, desat: 0, exposure: 1.0, bg: '#f9fafb' },
      dark: { hemi: 0.55, key: 1.2, rim: 1.0, fill: 0.3, spot: 0, desat: 0.1, exposure: 0.92, bg: '#eef0f3' },
      night: { hemi: 0.6, key: 1.3, rim: 1.3, fill: 0.3, spot: 0, desat: 0.12, exposure: 0.92, bg: '#eceff3' },
      spotlight: { hemi: 0.45, key: 0.6, rim: 0.9, fill: 0.25, spot: 55, desat: 0, exposure: 0.95, bg: '#e9eaed' },
      sorrow: { hemi: 0.75, key: 1.4, rim: 0.6, fill: 0.3, spot: 0, desat: 0.55, exposure: 0.9, bg: '#eeeeef' },
      triumph: { hemi: 1.3, key: 2.6, rim: 1.6, fill: 0.8, spot: 30, desat: 0, exposure: 1.05, bg: '#fafafa' },
    }[name];
    if (!m) return Promise.resolve();
    const bg = new THREE.Color(m.bg);
    const from = this.scene.background.clone();
    const colorTween = { k: 0 };
    const applyBg = () => {
      const c = from.clone().lerp(bg, colorTween.k);
      this.scene.background.copy(c);
      this.scene.fog.color.copy(c);
    };
    const bgDone = new Promise((resolve) => {
      let t = 0;
      const f = (dt) => {
        t = Math.min(1, t + dt / Math.max(dur, 1e-3));
        colorTween.k = ease.inOut(t);
        applyBg();
        if (t >= 1) {
          this.onFrame.delete(f);
          resolve();
        }
      };
      if (dur <= 0) {
        colorTween.k = 1;
        applyBg();
        resolve();
      } else this.onFrame.add(f);
    });
    return Promise.all([
      bgDone,
      this.tween(this.hemi, 'intensity', m.hemi, dur),
      this.tween(this.key, 'intensity', m.key, dur),
      this.tween(this.rim, 'intensity', m.rim, dur),
      this.tween(this.fill, 'intensity', m.fill, dur),
      this.tween(this.spot, 'intensity', m.spot, dur),
      this.tween(this.grade.uniforms.uDesat, 'value', m.desat, dur),
      this.tween(this.renderer, 'toneMappingExposure', m.exposure, dur),
    ]);
  }
}

function radialCanvas() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  grad.addColorStop(0, 'rgba(24,24,27,0.22)');
  grad.addColorStop(0.45, 'rgba(24,24,27,0.08)');
  grad.addColorStop(1, 'rgba(24,24,27,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 256);
  return c;
}
