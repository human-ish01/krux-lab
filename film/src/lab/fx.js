// Drawing-only effects on top of the simulated robot. Nothing here touches physics.
//   Exploder: slides every part away from its parent along the line that joins them,
//             so the robot opens up the way its body tree is built.
//   Holo:     a glowing shell over the selected part.

import * as THREE from 'three';

const K = 0.75; // at full explode, each link sits 1.75x as far from its parent

export class Exploder {
  constructor(sim, robot, world) {
    this.sim = sim;
    this.robot = robot;
    this.amount = 0; // 0 = whole, 1 = fully apart
    this.goal = 0;
    const m = sim.m;
    this.parent = Array.from({ length: m.nbody }, (_, b) => m.body_parentid[b]);
    this.off = new Float64Array(m.nbody * 3);
    // Glowing lines joining each part to its parent: the joints, stretched out.
    const pairs = [];
    for (let b = 2; b < m.nbody; b++) if (this.parent[b] > 0) pairs.push([this.parent[b], b]);
    this.pairs = pairs;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pairs.length * 6), 3));
    this.lines = new THREE.LineSegments(
      g,
      new THREE.LineBasicMaterial({ color: 0x3ee6d5, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }),
    );
    this.lines.frustumCulled = false;
    world.add(this.lines);
    // A small bright node at every joint.
    this.nodes = new THREE.Points(
      new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(m.nbody * 3), 3)),
      new THREE.PointsMaterial({ color: 0x9ffcf2, size: 0.022, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }),
    );
    this.nodes.frustumCulled = false;
    world.add(this.nodes);
  }

  get open() {
    return this.goal > 0.5;
  }
  toggle() {
    this.goal = this.goal > 0.5 ? 0 : 1;
    return this.goal > 0.5;
  }

  // Call after robot.update(): shifts each part's drawing by its offset.
  apply(dt) {
    const speed = this.goal > this.amount ? 1.3 : 1.8;
    this.amount += Math.sign(this.goal - this.amount) * Math.min(Math.abs(this.goal - this.amount), dt * speed);
    const t = this.amount;
    const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    this.e = e;
    const { sim, off } = this;
    const xpos = sim.d.xpos;
    off.fill(0);
    if (e > 0) {
      for (let b = 2; b < sim.m.nbody; b++) {
        const p = this.parent[b];
        if (p <= 0) continue;
        for (let k = 0; k < 3; k++) off[3 * b + k] = off[3 * p + k] + (xpos[3 * b + k] - xpos[3 * p + k]) * K * e;
      }
      for (const part of this.robot.parts) {
        const el = part.mesh.matrix.elements;
        el[12] += off[3 * part.body];
        el[13] += off[3 * part.body + 1];
        el[14] += off[3 * part.body + 2];
      }
    }
    this.lines.material.opacity = 0.55 * e;
    this.nodes.material.opacity = e;
    this.lines.visible = this.nodes.visible = e > 0.002;
    if (!this.lines.visible) return;
    const lp = this.lines.geometry.attributes.position.array;
    this.pairs.forEach(([p, b], i) => {
      for (let k = 0; k < 3; k++) {
        lp[6 * i + k] = xpos[3 * p + k] + off[3 * p + k];
        lp[6 * i + 3 + k] = xpos[3 * b + k] + off[3 * b + k];
      }
    });
    this.lines.geometry.attributes.position.needsUpdate = true;
    const np = this.nodes.geometry.attributes.position.array;
    for (let b = 1; b < sim.m.nbody; b++) for (let k = 0; k < 3; k++) np[3 * b + k] = xpos[3 * b + k] + off[3 * b + k];
    this.nodes.geometry.attributes.position.needsUpdate = true;
  }

  // Where a body's centre of mass is drawn right now (MuJoCo coordinates).
  drawnPoint(b) {
    const x = this.sim.d.xipos;
    return [x[3 * b] + this.off[3 * b], x[3 * b + 1] + this.off[3 * b + 1], x[3 * b + 2] + this.off[3 * b + 2]];
  }
}

const holoShader = {
  uniforms: { uTime: { value: 0 }, uFade: { value: 0 }, uColor: { value: new THREE.Color(0x3ee6d5) } },
  vertexShader: /* glsl */ `
    varying vec3 vN; varying vec3 vV; varying vec3 vW;
    void main() {
      vec3 p = position + normal * 0.004;
      vec4 w = modelMatrix * vec4(p, 1.0);
      vW = w.xyz;
      vec4 mv = viewMatrix * w;
      vN = normalize(normalMatrix * normal);
      vV = -mv.xyz;
      gl_Position = projectionMatrix * mv;
    }`,
  fragmentShader: /* glsl */ `
    uniform float uTime, uFade; uniform vec3 uColor;
    varying vec3 vN; varying vec3 vV; varying vec3 vW;
    void main() {
      float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.2);
      float scan = 0.55 + 0.45 * sin(vW.y * 420.0 - uTime * 7.0);
      float sweep = smoothstep(0.03, 0.0, abs(fract(vW.y * 1.6 - uTime * 0.6) - 0.5) - 0.46);
      float a = (f * 1.4 * scan + sweep * 0.5 + 0.04) * uFade;
      gl_FragColor = vec4(uColor * a, a);
    }`,
};

export class Holo {
  constructor(robot, world) {
    this.robot = robot;
    this.group = new THREE.Group();
    world.add(this.group);
    this.mat = new THREE.ShaderMaterial({
      ...holoShader,
      uniforms: THREE.UniformsUtils.clone(holoShader.uniforms),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.pairs = [];
    this.body = null;
  }
  show(body) {
    this.group.clear();
    this.pairs = [];
    this.body = body;
    if (body == null) return;
    this.mat.uniforms.uFade.value = 0;
    for (const src of this.robot.bodyMeshes.get(body) || []) {
      const m = new THREE.Mesh(src.geometry, this.mat);
      m.matrixAutoUpdate = false;
      m.renderOrder = 2;
      this.group.add(m);
      this.pairs.push([src, m]);
    }
  }
  update(dt, t) {
    const u = this.mat.uniforms;
    u.uTime.value = t;
    u.uFade.value = Math.min(1, u.uFade.value + dt * 2.5);
    for (const [src, m] of this.pairs) {
      m.matrix.copy(src.matrix);
      m.matrixWorldNeedsUpdate = true;
    }
  }
}
