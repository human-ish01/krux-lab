// Measure one try (an "episode") and turn it into a score with the viewer's weights.

export const TERMS = [
  { key: 'rise', label: 'Height gained', unit: 'cm', desc: 'Highest the pelvis got above where it started.' },
  { key: 'air', label: 'Time in the air', unit: 's', desc: 'Time with both feet off the floor.' },
  { key: 'upright', label: 'Stayed upright', unit: '0–1', desc: 'Share of the try with the torso within 30° of vertical.' },
  { key: 'landed', label: 'Landed on both feet', unit: '0/1', desc: 'Left the floor, came back down, and is still standing at the end.' },
  { key: 'energy', label: 'Motor energy', unit: 'J', desc: 'Total work the motors did. A negative weight means: be efficient.' },
];

export const DEFAULT_WEIGHTS = { rise: 1, air: 0, upright: 10, landed: 20, energy: -0.02 };

export class EpisodeMeter {
  constructor(sim, d) {
    this.sim = sim;
    this.d = d;
    const m = sim.m;
    this.feet = [m.site('left_foot').id, m.site('right_foot').id];
    this.z0 = sim.pelvisHeight(d);
    this.footZ0 = Math.max(...this.feet.map((f) => d.site_xpos[3 * f + 2]));
    this.peak = this.z0;
    this.air = 0;
    this.uprightT = 0;
    this.t = 0;
    this.energy = 0;
    this.leftGround = false;
    this.fell = false;
    this.fellAt = null;
  }
  // call after every physics step
  step() {
    const { sim, d } = this;
    const dt = sim.dt;
    this.t += dt;
    const z = sim.pelvisHeight(d);
    if (z > this.peak) this.peak = z;
    const off = this.feet.every((f) => d.site_xpos[3 * f + 2] > this.footZ0 + 0.015);
    if (off) {
      this.air += dt;
      if (this.air > 0.02) this.leftGround = true;
    }
    if (sim.tilt(d) < 30) this.uprightT += dt;
    for (let a = 0; a < sim.m.nu; a++) this.energy += Math.abs(d.actuator_force[a] * sim.jointVel(a, d)) * dt;
    if (!this.fell && sim.fallen(d)) {
      this.fell = true;
      this.fellAt = this.t;
    }
  }
  result() {
    const standing = !this.sim.fallen(this.d);
    return {
      rise: (this.peak - this.z0) * 100,
      air: this.air,
      upright: this.t ? this.uprightT / this.t : 0,
      landed: this.leftGround && standing && !this.fell ? 1 : 0,
      energy: this.energy,
      fell: this.fell,
    };
  }
}

export function scoreOf(r, w) {
  let s = 0;
  for (const t of TERMS) s += (w[t.key] || 0) * r[t.key];
  return s;
}
