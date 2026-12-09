// Hand Lab stage: a dark room, a glowing floor grid, rim lights and bloom.
// MuJoCo is z-up; three.js is y-up. Physical things go inside `world`,
// which is rotated so MuJoCo coordinates can be used directly.

import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export const BG = new THREE.Color('#04060a');
export const ACCENT = new THREE.Color('#3ee6d5');
export const mjToThree = (p) => new THREE.Vector3(p[0], p[2], -p[1]);

const floorShader = {
  uniforms: { uBg: { value: BG.clone() }, uTime: { value: 0 }, uColor: { value: ACCENT.clone() }, uCenter: { value: new THREE.Vector2() }, uPulse: { value: 0 } },
  vertexShader: /* glsl */ `
    varying vec3 vW;
    void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: /* glsl */ `
    uniform float uTime, uPulse; uniform vec3 uColor, uBg; uniform vec2 uCenter;
    varying vec3 vW;
    float grid(vec2 p, float s, float w) {
      vec2 g = abs(fract(p / s - 0.5) - 0.5) / fwidth(p / s);
      return 1.0 - min(min(g.x, g.y) / w, 1.0);
    }
    void main() {
      vec2 p = vW.xz;
      float r = length(p - uCenter);
      float fade = exp(-r * 0.6);
      float fine = grid(p, 0.25, 1.0) * 0.10;
      float bold = grid(p, 1.0, 1.2) * 0.28;
      // slow rings sweeping outward from the robot
      float ring = smoothstep(0.035, 0.0, abs(fract(r * 0.5 - uTime * 0.12) - 0.5) - 0.47) * 0.22;
      // a burst ring when something big happens
      float burst = uPulse * smoothstep(0.08, 0.0, abs(r - (1.0 - uPulse) * 4.0)) * 1.4;
      // soft disc under the robot
      float disc = smoothstep(0.75, 0.0, r) * 0.05;
      float a = (fine + bold + ring + burst) * fade + disc;
      gl_FragColor = vec4(uBg + uColor * a, 1.0);
    }`,
};

export class LabStage {
  constructor(container) {
    this.container = container;
    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    container.appendChild(renderer.domElement);
    this.renderer = renderer;

    const scene = new THREE.Scene();
    scene.background = BG.clone();
    scene.fog = new THREE.FogExp2(BG.clone(), 0.11);
    this.scene = scene;
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.32;

    this.world = new THREE.Group();
    this.world.rotation.x = -Math.PI / 2;
    scene.add(this.world);

    this.camera = new THREE.PerspectiveCamera(34, container.clientWidth / container.clientHeight, 0.03, 120);

    // Lights: cool key from above, two coloured rims from behind, a teal glow from the floor.
    scene.add(new THREE.HemisphereLight(0x9fb6c8, 0x05070a, 0.35));
    const key = new THREE.DirectionalLight(0xe6f1ff, 2.4);
    key.position.set(2, 5, 2.5);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    Object.assign(key.shadow.camera, { left: -2.5, right: 2.5, top: 2.5, bottom: -2.5, near: 0.5, far: 12 });
    key.shadow.bias = -0.0004;
    key.shadow.normalBias = 0.02;
    scene.add(key, key.target);
    this.key = key;
    const rimA = new THREE.DirectionalLight(0x3ee6d5, 2.2);
    rimA.position.set(-3, 2.2, -2.5);
    const rimB = new THREE.DirectionalLight(0x6d7dff, 1.4);
    rimB.position.set(3, 1.5, -3);
    scene.add(rimA, rimB);
    this.under = new THREE.PointLight(0x3ee6d5, 0.5, 2, 2);
    this.under.position.set(0, 0.08, 0);
    scene.add(this.under);

    // Floor: glowing grid plus an invisible plane that only catches the shadow.
    this.floorMat = new THREE.ShaderMaterial({ ...floorShader, uniforms: THREE.UniformsUtils.clone(floorShader.uniforms), depthWrite: false });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), this.floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.renderOrder = -1;
    scene.add(floor);
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.ShadowMaterial({ opacity: 0.55 }));
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.001;
    shadow.receiveShadow = true;
    scene.add(shadow);

    // Dust: slow floating specks that catch the light.
    const n = 600;
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      pos[3 * i] = (Math.random() - 0.5) * 10;
      pos[3 * i + 1] = Math.random() * 3.5;
      pos[3 * i + 2] = (Math.random() - 0.5) * 10;
    }
    const dg = new THREE.BufferGeometry();
    dg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.dust = new THREE.Points(dg, new THREE.PointsMaterial({ color: 0x7fe9df, size: 0.012, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending }));
    scene.add(this.dust);

    // Post: bloom makes anything bright glow.
    const size = renderer.getDrawingBufferSize(new THREE.Vector2());
    const rt = new THREE.WebGLRenderTarget(size.x, size.y, { type: THREE.HalfFloatType, samples: 4 });
    this.composer = new EffectComposer(renderer, rt);
    this.composer.addPass(new RenderPass(scene, this.camera));
    this.bloom = new UnrealBloomPass(new THREE.Vector2(size.x, size.y), 0.5, 0.45, 0.9);
    this.composer.addPass(this.bloom);
    this.composer.addPass(new OutputPass());

    this.time = 0;
    this.pulse = 0;
    window.addEventListener('resize', () => this.resize());
    this.resize();
  }

  burst() {
    this.pulse = 1;
  }

  resize() {
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.composer.setSize(w, h);
  }

  // Drop the costliest effects if frames are slow. Physics is never touched.
  degrade() {
    this.quality = (this.quality ?? 2) - 1;
    if (this.quality === 1) this.renderer.setPixelRatio(1);
    if (this.quality === 0) this.bloom.enabled = false;
    this.resize();
  }

  render(dt, focus) {
    this.time += dt;
    this.pulse = Math.max(0, this.pulse - dt * 0.7);
    const u = this.floorMat.uniforms;
    u.uTime.value = this.time;
    u.uPulse.value = this.pulse;
    u.uCenter.value.set(focus.x, focus.z);
    this.key.position.set(focus.x + 2, 5, focus.z + 2.5);
    this.key.target.position.set(focus.x, 0, focus.z);
    this.under.position.set(focus.x, 0.08, focus.z);
    this.dust.rotation.y += dt * 0.01;
    this.composer.render(dt);
  }
}
