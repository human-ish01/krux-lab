// Little pictures of parts, drawn once each on a small canvas of their own and kept.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

let tiny;
const kept = new Map();
function setUp() {
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  r.setSize(176, 132, false);
  r.toneMapping = THREE.NeutralToneMapping;
  r.toneMappingExposure = 0.78;
  const scene = new THREE.Scene(), env = new THREE.PMREMGenerator(r);
  scene.environment = env.fromScene(new RoomEnvironment(), 0.04).texture;
  const l = new THREE.DirectionalLight('#fff', 1.6);
  l.position.set(3, 2, 6);
  scene.add(l);
  const cam = new THREE.PerspectiveCamera(24, 4 / 3, 0.001, 50);
  cam.up.set(0, 0, 1);
  return { r, scene, cam };
}
export function picture(view, list, from = [1, 0.8, 0.75]) {
  const key = [].concat(list).join() + from;
  if (!kept.has(key)) {
    tiny ||= setUp();
    const g = view.model([].concat(list)), R = g.userData.size.length() / 2;
    tiny.cam.position.set(...from).normalize().multiplyScalar((R / Math.sin((12 * Math.PI) / 180)) * 0.93);
    tiny.cam.lookAt(0, 0, 0);
    tiny.scene.add(g);
    tiny.r.render(tiny.scene, tiny.cam);
    tiny.scene.remove(g);
    const c = document.createElement('canvas');
    c.width = 176; c.height = 132;
    c.getContext('2d').drawImage(tiny.r.domElement, 0, 0);
    kept.set(key, c);
  }
  const src = kept.get(key), out = document.createElement('canvas');
  out.width = 176; out.height = 132;
  out.getContext('2d').drawImage(src, 0, 0);
  out.setAttribute('aria-hidden', 'true');
  return out;
}
