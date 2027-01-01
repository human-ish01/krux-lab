// The film's stage, set up for a duck: 45 cm tall instead of 1.3 m. The world is drawn three times
// larger, so the film's lights, lens and floor fit; everything here still speaks in duck metres.
import * as THREE from 'three';
import { Stage } from '../../../film/src/render/stage.js';

export const K = 3;

export class DuckStage extends Stage {
  constructor(el) {
    super(el);
    this.world.scale.setScalar(K);
    this.controls.minDistance = 0.18;
    this.controls.maxDistance = 9;
    this.camera.near = 0.02;
    this.pool.scale.setScalar(0.62);
    this.shift = [0, 0];
    this.want = [0, 0];
    const old = this.floor.material.onBeforeCompile; // keep hold of the grid's colour, for the dark
    this.floor.material.onBeforeCompile = (sh) => { old(sh); sh.uniforms.uGrid.value = this.grid; };
    this.grid = new THREE.Color('#d4d4d8');
    this.sun = this.scene.environmentIntensity;
    this.ray = new THREE.Raycaster();
    this.ptr = new THREE.Vector2();
    this.offset();
  }
  // The film only has bright rooms. Two more: the table at night, and one lamp above it.
  mood(name, dur = 1.5) {
    const m = {
      dark: { hemi: 0.05, key: 0.03, rim: 0.16, fill: 0.03, spot: 0, exposure: 0.9, bg: '#0c0e13', grid: '#1d2129', sun: 0.05 },
      lamp: { hemi: 0.16, key: 0.35, rim: 0.3, fill: 0.25, spot: 34, exposure: 0.95, bg: '#15181f', grid: '#3a3f4a', sun: 0.22 },
    }[name];
    for (const f of this.changing || []) this.onFrame.delete(f); // a new mood replaces one still on its way
    const before = new Set(this.onFrame), all = [];
    if (m) for (const k of ['hemi', 'key', 'rim', 'fill', 'spot']) all.push(this.tween(this[k], 'intensity', m[k], dur));
    if (m) all.push(this.tween(this.renderer, 'toneMappingExposure', m.exposure, dur));
    all.push(this.tween(this.scene, 'environmentIntensity', m ? m.sun * this.sun : this.sun, dur));
    const paint = (list, to) => { const c = new THREE.Color(to); for (const o of list) for (const k of 'rgb') all.push(this.tween(o, k, c[k], dur)); };
    paint([this.grid], m ? m.grid : '#d4d4d8');
    if (m) paint([this.scene.background, this.scene.fog.color], m.bg);
    else all.push(super.mood(name, dur));
    this.changing = [...this.onFrame].filter((f) => !before.has(f));
    return Promise.all(all);
  }
  scaled(t) { return typeof t === 'function' ? () => t().map((v) => v * K) : t?.map((v) => v * K); }
  shot(spec) { // target and dist in duck metres
    const s = { ...spec, target: this.scaled(spec.target), dist: spec.dist && spec.dist * K };
    if (spec.follow !== undefined) s.follow = this.scaled(spec.follow);
    return super.shot(s);
  }
  follow(fn) { this.followFn = fn ? this.scaled(fn) : null; }

  // Keep the picture centred in the free part of the window: x, y are pixels to move it by.
  frameAt(x = 0, y = 0) { this.want = [x, y]; }
  offset() {
    const w = this.container.clientWidth, h = this.container.clientHeight;
    this.camera.setViewOffset(w, h, -this.shift[0], -this.shift[1], w, h);
  }
  resize() { super.resize(); this.offset(); }
  render() {
    const d = [0, 1].map((i) => this.want[i] - this.shift[i]);
    if (Math.abs(d[0]) + Math.abs(d[1]) > 0.5) { this.shift = this.shift.map((v, i) => v + d[i] * 0.09); this.offset(); }
    return super.render();
  }

  aim(e) { // the pointer as a ray, ready for raycasting
    const r = this.renderer.domElement.getBoundingClientRect();
    this.ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    this.ray.setFromCamera(this.ptr, this.camera);
    return this.ray;
  }
  local(v) { return this.world.worldToLocal(v.clone()).toArray(); } // scene point -> duck metres
  onFloor(e, z = 0) { // where the pointer touches the floor (duck metres), or null
    const q = this.aim(e).ray, y = z * K, t = (y - q.origin.y) / q.direction.y;
    return t > 0 && t < 60 ? this.local(q.at(t, new THREE.Vector3())) : null;
  }
  onScreenPlane(e, through) { // the pointer on a plane facing the camera, through a point in duck metres
    const n = this.camera.getWorldDirection(new THREE.Vector3()), p = this.world.localToWorld(new THREE.Vector3(...through));
    const h = this.aim(e).ray.intersectPlane(new THREE.Plane().setFromNormalAndCoplanarPoint(n, p), new THREE.Vector3());
    return h && this.local(h);
  }
  pixel(p) { // duck metres -> pixels on the page
    const v = this.world.localToWorld(new THREE.Vector3(...p)).project(this.camera), r = this.renderer.domElement.getBoundingClientRect();
    return [r.left + ((v.x + 1) / 2) * r.width, r.top + ((1 - v.y) / 2) * r.height, v.z < 1];
  }
}
