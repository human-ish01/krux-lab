// A piece of land you can draw: a square of heights, painted by how high it is, with thin
// lines over it and walls under its edges. peaks.js and worm.js fill in the heights.

import * as THREE from 'three';
import { add, M, tex } from '../kit.js';

const LOW = new THREE.Color(0x0d9488), MID = new THREE.Color(0x7cc7be), HIGH = new THREE.Color(0xd4d4d8);
const DEEP = new THREE.Color(0x04544d), PEAK = new THREE.Color(0xffffff), c = new THREE.Color(), d = new THREE.Color();

// `top` is the height that counts as a white peak.
export function makeLand(G, { size, side, top = 29 }) {
  add(G, new THREE.BoxGeometry(size + 8, 1.4, size + 8), M({ color: 0xffffff, roughness: 0.7 }), 0, -1.6, 0);
  const geo = new THREE.PlaneGeometry(size, size, side - 1, side - 1).rotateX(-Math.PI / 2);
  const pos = geo.attributes.position, count = pos.count, H = new Float32Array(count);
  geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(count * 3), 3));
  const surf = add(G, geo, M({ vertexColors: true, roughness: 0.55, side: THREE.DoubleSide }), 0, 0, 0);
  const lineAt = [];
  for (let r = 0; r < side; r += 8)
    for (let q = 0; q < side - 1; q++) lineAt.push(r * side + q, r * side + q + 1, q * side + r, (q + 1) * side + r);
  const lines = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0x18181b, transparent: true, opacity: 0.17 }));
  lines.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(lineAt.length * 3), 3));
  lines.frustumCulled = false;
  G.add(lines);

  // Four walls under the edges, so the land is a solid block and not a sheet.
  const rim = [];
  for (let k = 0; k < side; k++) rim.push(k);
  for (let k = 1; k < side; k++) rim.push(k * side + side - 1);
  for (let k = side - 2; k >= 0; k--) rim.push((side - 1) * side + k);
  for (let k = side - 2; k >= 0; k--) rim.push(k * side);
  const wallGeo = new THREE.BufferGeometry(), wallIx = [];
  wallGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(rim.length * 6), 3));
  for (let k = 0; k < rim.length - 1; k++) wallIx.push(k * 2, k * 2 + 1, k * 2 + 2, k * 2 + 1, k * 2 + 3, k * 2 + 2);
  wallGeo.setIndex(wallIx);
  const wall = add(G, wallGeo, M({ color: 0x9fc4bf, roughness: 0.8, side: THREE.DoubleSide, flatShading: true }));
  wall.frustumCulled = false;

  // `up` from 0 to 1 darkens the holes and whitens the tops, so the shape reads from across the room.
  function paint(up = 1) {
    const col = geo.attributes.color, lp = lines.geometry.attributes.position;
    for (let k = 0; k < count; k++) {
      pos.setY(k, H[k]);
      const t = Math.min(1, H[k] / (top - 2)), u = Math.min(1, H[k] / top);
      if (t < 0.3) c.lerpColors(LOW, MID, t / 0.3);
      else c.lerpColors(MID, HIGH, (t - 0.3) / 0.7);
      if (up) {
        if (u < 0.3) d.lerpColors(DEEP, LOW, u / 0.3);
        else if (u < 0.55) d.lerpColors(LOW, MID, (u - 0.3) / 0.25);
        else d.lerpColors(MID, PEAK, (u - 0.55) / 0.45);
        c.lerp(d, up);
      }
      col.setXYZ(k, c.r, c.g, c.b);
    }
    lineAt.forEach((k, j) => lp.setXYZ(j, pos.getX(k), H[k] + 0.07, pos.getZ(k)));
    const wp = wallGeo.attributes.position;
    rim.forEach((k, j) => (wp.setXYZ(j * 2, pos.getX(k), H[k], pos.getZ(k)), wp.setXYZ(j * 2 + 1, pos.getX(k), -0.9, pos.getZ(k))));
    wp.needsUpdate = true;
    pos.needsUpdate = col.needsUpdate = lp.needsUpdate = true;
    geo.computeVertexNormals();
  }
  const E = size / 2 - 0.4, keep = (v) => Math.max(-E, Math.min(E, v));
  function at(x, z, h = H) {
    const u = Math.min(side - 1.001, Math.max(0, (x / size + 0.5) * (side - 1))), v = Math.min(side - 1.001, Math.max(0, (z / size + 0.5) * (side - 1)));
    const i = u | 0, j = v | 0, p = u - i, q = v - j, k = j * side + i;
    return (h[k] * (1 - p) + h[k + 1] * p) * (1 - q) + (h[k + side] * (1 - p) + h[k + side + 1] * p) * q;
  }
  // Downhill from here, one short step at a time, until every way is up.
  function walk(x, z, land = H) {
    const path = [[x, z]];
    let step = 0.5;
    for (let k = 0; k < 600 && step > 0.03; k++) {
      const d = 0.35, gx = at(x + d, z, land) - at(x - d, z, land), gz = at(x, z + d, land) - at(x, z - d, land), L = Math.hypot(gx, gz);
      if (L < 1e-4) break;
      const nx = keep(x - (gx / L) * step), nz = keep(z - (gz / L) * step);
      if (at(nx, nz, land) < at(x, z, land) - 1e-4) path.push([(x = nx), (z = nz)]);
      else step *= 0.6;
    }
    return path;
  }
  return { H, count, surf, pos, paint, at, walk, keep };
}

// When the ground opens the lights go down, and the only light left is in the hole.
export function makeGlow(scene, G) {
  const lamp = new THREE.PointLight(0x2dd4bf, 0, 60, 1.1);
  G.add(lamp);
  const ray = tex(128, 256, (g, w, h) => {
    const img = g.createImageData(w, h);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const up = 1 - y / h, u = (x / w - 0.5) * 2, wide = 0.16 + 0.34 * up;
        const v = Math.exp(-((u / wide) ** 2)) * (1 - up) ** 1.4 * Math.min(1, (1 - Math.abs(u)) * 6) * 255;
        img.data.set([v, v, v, 255], (y * w + x) * 4);
      }
    g.putImageData(img, 0, 0);
  });
  const mat = new THREE.MeshBasicMaterial({ color: 0x5eead4, map: ray, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
  // Adds light and nothing else: the picture is see-through, so its alpha must stay as it is.
  Object.assign(mat, { blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor });
  const beam = new THREE.Mesh(new THREE.PlaneGeometry(26, 70).translate(0, 35, 0), mat);
  G.add(beam);
  const lights = scene.children.filter((o) => o.isLight).map((o) => [o, o.intensity]), room = scene.environmentIntensity;
  return {
    level(k) {
      for (const [o, v] of lights) o.intensity = v * (1 - 0.86 * k);
      scene.environmentIntensity = room * (1 - 0.8 * k);
      lamp.intensity = 520 * k;
      mat.opacity = 0.8 * k;
      beam.visible = lamp.visible = k > 0;
    },
    put(x, y, z, cam) {
      lamp.position.set(x, y + 5, z);
      beam.position.set(x, y, z);
      beam.rotation.y = Math.atan2(cam.position.x - x, cam.position.z - z);
    },
  };
}
