// Draws a simulated robot by reading MuJoCo's own mesh data and geom poses.
// One RobotView per MjData (the main world and each twin).

import * as THREE from 'three';

const VISUAL_GROUP = 2; // menagerie G1: group 2 = visual meshes, 3 = collision
export const TEAL = 0x0d9488;
const INK = 0x18181b;
const GHOST_COLOR = 0xb4b8bf;

const geometryCache = new Map(); // meshId -> BufferGeometry (shared by twins)

function meshGeometry(m, meshId) {
  if (geometryCache.has(meshId)) return geometryCache.get(meshId);
  const vadr = m.mesh_vertadr[meshId];
  const fadr = m.mesh_faceadr[meshId];
  const fnum = m.mesh_facenum[meshId];
  const nadr = m.mesh_normaladr[meshId];
  const verts = m.mesh_vert;
  const faces = m.mesh_face;
  const norms = m.mesh_normal;
  const fnorm = m.mesh_facenormal;
  const pos = new Float32Array(fnum * 9);
  const nrm = new Float32Array(fnum * 9);
  for (let f = 0; f < fnum; f++) {
    for (let k = 0; k < 3; k++) {
      const vi = vadr + faces[3 * (fadr + f) + k];
      const ni = nadr + fnorm[3 * (fadr + f) + k];
      for (let c = 0; c < 3; c++) {
        pos[9 * f + 3 * k + c] = verts[3 * vi + c];
        nrm[9 * f + 3 * k + c] = norms[3 * ni + c];
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
  g.computeBoundingSphere();
  geometryCache.set(meshId, g);
  return g;
}

function primitiveGeometry(type, size) {
  switch (type) {
    case 2: // sphere
      return new THREE.SphereGeometry(size[0], 24, 16);
    case 3: {
      // capsule along z
      const g = new THREE.CapsuleGeometry(size[0], size[1] * 2, 8, 16);
      g.rotateX(Math.PI / 2);
      return g;
    }
    case 5: {
      const g = new THREE.CylinderGeometry(size[0], size[0], size[1] * 2, 24);
      g.rotateX(Math.PI / 2);
      return g;
    }
    case 6:
      return new THREE.BoxGeometry(size[0] * 2, size[1] * 2, size[2] * 2);
    default:
      return null;
  }
}

export class RobotView {
  constructor(sim, d, { ghost = false, tint = 0x4cc9f0, offset = [0, 0] } = {}) {
    this.sim = sim;
    this.d = d;
    this.ghost = ghost;
    this.offset = offset;
    this.group = new THREE.Group();
    this.parts = []; // {mesh, geom, body}
    this.bodyMeshes = new Map(); // body -> [mesh]
    const m = sim.m;

    for (let g = 0; g < m.ngeom; g++) {
      if (m.geom_group[g] !== VISUAL_GROUP) continue;
      const body = m.geom_bodyid[g];
      if (body === 0) continue;
      const type = m.geom_type[g];
      const geo =
        type === 7
          ? meshGeometry(m, m.geom_dataid[g])
          : primitiveGeometry(type, [m.geom_size[3 * g], m.geom_size[3 * g + 1], m.geom_size[3 * g + 2]]);
      if (!geo) continue;
      const matId = m.geom_matid[g];
      const rgba = matId >= 0 ? m.mat_rgba.subarray(4 * matId, 4 * matId + 4) : m.geom_rgba.subarray(4 * g, 4 * g + 4);
      const light = rgba[0] > 0.5;
      // Twins are neutral and translucent; labels tell them apart.
      const mat = ghost
        ? new THREE.MeshStandardMaterial({
            color: GHOST_COLOR,
            emissive: 0x000000,
            transparent: true,
            opacity: 0.55,
            roughness: 0.55,
            metalness: 0.1,
          })
        : new THREE.MeshPhysicalMaterial({
            color: light ? 0xa4abb4 : 0x26272b,
            metalness: light ? 0.72 : 0.25,
            roughness: light ? 0.32 : 0.5,
            clearcoat: light ? 0.3 : 0.6,
            clearcoatRoughness: 0.35,
            emissive: 0x000000,
          });
      mat.userData.baseEmissive = mat.emissive.clone();
      const mesh = new THREE.Mesh(geo, mat);
      mesh.matrixAutoUpdate = false;
      mesh.castShadow = true;
      mesh.receiveShadow = !ghost;
      mesh.userData = { geom: g, body };
      this.group.add(mesh);
      this.parts.push({ mesh, geom: g, body });
      if (!this.bodyMeshes.has(body)) this.bodyMeshes.set(body, []);
      this.bodyMeshes.get(body).push(mesh);
    }

    this.highlights = new Map(); // body -> {color, intensity}
    this.heat = false; // colour by motor effort
    this.xray = false;
    this.update();
  }

  update() {
    const d = this.d;
    const ox = this.offset[0];
    const oy = this.offset[1];
    const mtx = new THREE.Matrix4();
    for (const p of this.parts) {
      const g = p.geom;
      const R = d.geom_xmat.subarray(9 * g, 9 * g + 9);
      mtx.set(
        R[0], R[1], R[2], d.geom_xpos[3 * g] + ox,
        R[3], R[4], R[5], d.geom_xpos[3 * g + 1] + oy,
        R[6], R[7], R[8], d.geom_xpos[3 * g + 2],
        0, 0, 0, 1,
      );
      p.mesh.matrix.copy(mtx);
      p.mesh.matrixWorldNeedsUpdate = true;
    }
    if (!this.ghost) this.updateColors();
  }

  updateColors() {
    const sim = this.sim;
    for (const [body, meshes] of this.bodyMeshes) {
      let color = null;
      let intensity = 0;
      const h = this.highlights.get(body);
      if (h) {
        color = h.color;
        intensity = h.intensity;
      } else if (this.heat) {
        const a = sim.bodyActuator[body];
        if (a >= 0) {
          const effort = Math.min(1, Math.abs(sim.torque(a, this.d)) / Math.max(1e-6, sim.forceLimit(a)));
          color = heatColor(effort);
          intensity = 0.05 + effort * 0.9;
        }
      }
      for (const mesh of meshes) {
        const mat = mesh.material;
        if (color) {
          mat.emissive.copy(color);
          mat.emissiveIntensity = intensity;
        } else {
          mat.emissive.copy(mat.userData.baseEmissive);
          mat.emissiveIntensity = 1;
        }
        mat.transparent = this.xray;
        mat.opacity = this.xray ? 0.22 : 1;
        mat.depthWrite = !this.xray;
      }
    }
  }

  highlight(body, color = TEAL, intensity = 0.55) {
    if (body == null || body < 0) return;
    this.highlights.set(body, { color: new THREE.Color(color), intensity });
  }
  unhighlight(body) {
    this.highlights.delete(body);
  }
  clearHighlights() {
    this.highlights.clear();
  }
  pickables() {
    return this.parts.map((p) => p.mesh);
  }
  // Twins: mark one as "the best" (teal) or return it to neutral grey.
  setEmphasis(on) {
    for (const p of this.parts) {
      p.mesh.material.color.set(on ? TEAL : GHOST_COLOR);
      p.mesh.material.opacity = on ? 0.75 : 0.55;
    }
  }
  dispose() {
    this.group.removeFromParent();
    for (const p of this.parts) p.mesh.material.dispose();
  }
}

function heatColor(t) {
  // effort: teal while comfortable, turning red near the motor's limit
  const c = new THREE.Color(TEAL);
  if (t > 0.7) c.lerp(new THREE.Color(0xdc2626), (t - 0.7) / 0.3);
  return c;
}

// --- overlays: things that explain the physics --------------------------------
export class Overlays {
  constructor(sim, world) {
    this.sim = sim;
    this.group = new THREE.Group();
    world.add(this.group);
    this.flags = { com: false, support: false, contacts: false, harness: false, push: true, trail: false, joint: null };

    // Centre of mass: glowing sphere + drop line + floor marker
    // The centre of mass sits inside her body, so its marks draw on top of it.
    const comMat = new THREE.MeshBasicMaterial({ color: TEAL, toneMapped: false, depthTest: false, transparent: true });
    this.comBall = new THREE.Mesh(new THREE.SphereGeometry(0.035, 24, 16), comMat);
    this.comBall.renderOrder = 10;
    this.comLine = makeLine(TEAL, 0.9);
    this.comLine.material.depthTest = false;
    this.comLine.material.transparent = true;
    this.comLine.renderOrder = 10;
    this.comDot = new THREE.Mesh(new THREE.RingGeometry(0.03, 0.05, 32), new THREE.MeshBasicMaterial({ color: TEAL, toneMapped: false, side: THREE.DoubleSide }));
    this.group.add(this.comBall, this.comLine, this.comDot);

    // Support polygon on the floor
    this.supportMesh = new THREE.Mesh(
      new THREE.BufferGeometry(),
      new THREE.MeshBasicMaterial({ color: TEAL, transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false, toneMapped: false }),
    );
    this.supportEdge = makeLine(TEAL, 1);
    this.group.add(this.supportMesh, this.supportEdge);

    // Contact force arrows
    this.contactArrows = [];
    for (let i = 0; i < 16; i++) {
      const a = new THREE.ArrowHelper(new THREE.Vector3(0, 0, 1), new THREE.Vector3(), 0.1, INK, 0.04, 0.025);
      a.visible = false;
      this.group.add(a);
      this.contactArrows.push(a);
    }

    // Harness: gantry beam + cable
    const beamMat = new THREE.MeshStandardMaterial({ color: 0xd4d4d8, metalness: 0.6, roughness: 0.35 });
    this.gantry = new THREE.Group();
    const postGeo = new THREE.BoxGeometry(0.06, 0.06, 1.9);
    for (const y of [-0.75, 0.75]) {
      const post = new THREE.Mesh(postGeo, beamMat);
      post.position.set(-0.05, y, 0.95);
      post.castShadow = true;
      this.gantry.add(post);
    }
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.6, 0.07), beamMat);
    beam.position.set(-0.05, 0, 1.9);
    beam.castShadow = true;
    this.gantry.add(beam);
    this.cable = makeLine(0x52525b, 1);
    this.group.add(this.gantry, this.cable);

    // Push arrow
    this.pushArrow = new THREE.ArrowHelper(new THREE.Vector3(1, 0, 0), new THREE.Vector3(), 0.3, INK, 0.08, 0.05);
    this.group.add(this.pushArrow);

    // Trail of the pelvis
    this.trailPts = [];
    this.trail = makeLine(TEAL, 0.9);
    this.group.add(this.trail);

    // Joint axis ring
    this.jointRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.09, 0.006, 8, 48),
      new THREE.MeshBasicMaterial({ color: TEAL, toneMapped: false }),
    );
    this.group.add(this.jointRing);
    this.update();
  }

  update() {
    const sim = this.sim;
    const d = sim.d;
    const f = this.flags;

    const com = sim.com();
    for (const o of [this.comBall, this.comLine, this.comDot]) o.visible = f.com;
    if (f.com) {
      this.comBall.position.set(...com);
      setLine(this.comLine, [com, [com[0], com[1], 0.003]]);
      this.comDot.position.set(com[0], com[1], 0.004);
    }

    let contacts = null;
    if (f.support || f.contacts) contacts = sim.floorContacts();
    this.supportMesh.visible = this.supportEdge.visible = f.support;
    if (f.support) {
      const hull = convexHull(contacts.map((c) => [c.pos[0], c.pos[1]]));
      if (hull.length >= 3) {
        const shape = new THREE.Shape(hull.map((p) => new THREE.Vector2(p[0], p[1])));
        this.supportMesh.geometry.dispose();
        this.supportMesh.geometry = new THREE.ShapeGeometry(shape);
        this.supportMesh.position.z = 0.003;
        setLine(this.supportEdge, [...hull, hull[0]].map((p) => [p[0], p[1], 0.004]));
        const inside = pointInPolygon([com[0], com[1]], hull);
        const col = inside ? TEAL : 0xdc2626;
        this.supportMesh.material.color.set(col);
        this.supportEdge.material.color.set(col);
        this.comInside = inside;
      } else {
        this.supportMesh.visible = false;
        this.supportEdge.visible = hull.length > 1;
        if (hull.length > 1) setLine(this.supportEdge, hull.map((p) => [p[0], p[1], 0.004]));
        this.comInside = false;
      }
    }
    for (let i = 0; i < this.contactArrows.length; i++) {
      const a = this.contactArrows[i];
      const c = f.contacts && contacts && contacts[i];
      a.visible = !!c;
      if (c) {
        const len = Math.min(0.6, c.normal / 400);
        a.position.set(c.pos[0], c.pos[1], c.pos[2]);
        a.setLength(Math.max(0.02, len), 0.04, 0.025);
      }
    }

    this.gantry.visible = this.cable.visible = sim.harness.on;
    if (sim.harness.on) {
      const a = sim.harness.anchor;
      this.gantry.position.set(a[0], a[1], 0);
      const p = sim.pelvis;
      setLine(this.cable, [[a[0], a[1], 1.9], [d.xpos[3 * p], d.xpos[3 * p + 1], d.xpos[3 * p + 2] + 0.08]]);
    }

    const push = sim.push;
    this.pushArrow.visible = !!(f.push && push && push.force);
    if (this.pushArrow.visible) {
      const fv = new THREE.Vector3(...push.force);
      const mag = fv.length();
      const len = Math.min(0.8, 0.1 + mag / 500);
      const dir = fv.clone().normalize();
      const origin = new THREE.Vector3(...push.point).sub(dir.clone().multiplyScalar(len));
      this.pushArrow.position.copy(origin);
      this.pushArrow.setDirection(dir);
      this.pushArrow.setLength(len, 0.08, 0.05);
    }

    this.trail.visible = f.trail;
    if (f.trail) {
      const p = sim.pelvis;
      const last = this.trailPts[this.trailPts.length - 1];
      const now = [d.xpos[3 * p], d.xpos[3 * p + 1], d.xpos[3 * p + 2]];
      if (!last || Math.hypot(now[0] - last[0], now[1] - last[1], now[2] - last[2]) > 0.01) {
        this.trailPts.push(now);
        if (this.trailPts.length > 600) this.trailPts.shift();
      }
      if (this.trailPts.length > 1) setLine(this.trail, this.trailPts);
    }

    this.jointRing.visible = f.joint != null;
    if (f.joint != null) {
      const a = f.joint;
      const j = sim.actJoint[a];
      const anchor = d.xanchor.subarray(3 * j, 3 * j + 3);
      const axis = d.xaxis.subarray(3 * j, 3 * j + 3);
      this.jointRing.position.set(anchor[0], anchor[1], anchor[2]);
      this.jointRing.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(axis[0], axis[1], axis[2]));
    }
  }

  clearTrail() {
    this.trailPts = [];
  }
}

function makeLine(color, opacity = 1) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(3 * 1024), 3));
  g.setDrawRange(0, 0);
  return new THREE.Line(g, new THREE.LineBasicMaterial({ color, transparent: opacity < 1, opacity, toneMapped: false }));
}
function setLine(line, pts) {
  const arr = line.geometry.attributes.position.array;
  const n = Math.min(pts.length, 1024);
  for (let i = 0; i < n; i++) {
    arr[3 * i] = pts[i][0];
    arr[3 * i + 1] = pts[i][1];
    arr[3 * i + 2] = pts[i][2];
  }
  line.geometry.attributes.position.needsUpdate = true;
  line.geometry.setDrawRange(0, n);
  line.geometry.computeBoundingSphere();
}

export function convexHull(points) {
  const pts = points.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  if (pts.length < 3) return pts;
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lower = [];
  for (const p of pts) {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) lower.pop();
    lower.push(p);
  }
  const upper = [];
  for (let i = pts.length - 1; i >= 0; i--) {
    const p = pts[i];
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) upper.pop();
    upper.push(p);
  }
  upper.pop();
  lower.pop();
  return lower.concat(upper);
}

export function pointInPolygon(p, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > p[1] !== yj > p[1] && p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
