// Sounds that come from the simulation itself: the hum of 29 motors working,
// a footstep when a foot touches down, a thud when Tara hits the floor.
// Nothing here is scripted; it all follows the physics.

export class PhysicsSound {
  constructor(score, sim) {
    this.score = score;
    this.sim = sim;
    this.hum = null;
    this.prevFootDown = [false, false];
    this.prevPelvis = null;
    this.cooldown = 0;
    this.feet = [sim.bodyId('left_ankle_roll_link'), sim.bodyId('right_ankle_roll_link')];
  }

  ensureHum() {
    const ctx = this.score.ctx;
    if (!ctx || this.hum) return;
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.value = 90;
    const osc2 = ctx.createOscillator();
    osc2.type = 'square';
    osc2.frequency.value = 181;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 300;
    filter.Q.value = 2;
    const g = ctx.createGain();
    g.gain.value = 0;
    const g2 = ctx.createGain();
    g2.gain.value = 0.25;
    osc.connect(filter);
    osc2.connect(g2);
    g2.connect(filter);
    filter.connect(g);
    g.connect(this.score.dry);
    osc.start();
    osc2.start();
    this.hum = { osc, osc2, filter, g };
  }

  update(dt) {
    const { sim, score } = this;
    if (!score.ctx || !score.enabled) return;
    this.ensureHum();
    const ctx = score.ctx;
    const now = ctx.currentTime;
    const m = sim.m;

    // Motor hum: louder and brighter the harder the motors push, higher the
    // faster the joints turn.
    let effort = 0;
    let speed = 0;
    for (let a = 0; a < m.nu; a++) {
      effort += Math.min(1, Math.abs(sim.torque(a)) / Math.max(1e-6, sim.forceLimit(a)));
      speed += Math.abs(sim.jointVel(a));
    }
    effort /= m.nu;
    speed /= m.nu;
    const active = sim.motorsOn && !sim.paused && !document.hidden;
    const level = active ? Math.min(0.055, 0.006 + effort * 0.12 + Math.min(speed, 6) * 0.004) : 0;
    this.hum.g.gain.setTargetAtTime(level, now, 0.08);
    this.hum.osc.frequency.setTargetAtTime(80 + Math.min(speed, 8) * 22, now, 0.06);
    this.hum.osc2.frequency.setTargetAtTime(161 + Math.min(speed, 8) * 44, now, 0.06);
    this.hum.filter.frequency.setTargetAtTime(240 + effort * 2600 + Math.min(speed, 8) * 120, now, 0.08);

    if (sim.paused) return;
    this.cooldown = Math.max(0, this.cooldown - dt);

    // Footsteps: a foot that was in the air touches the floor.
    let contacts = [];
    try {
      contacts = sim.floorContacts();
    } catch {
      return;
    }
    const down = this.feet.map((b) => {
      const p = [sim.d.xpos[3 * b], sim.d.xpos[3 * b + 1]];
      return contacts.some((c) => Math.hypot(c.pos[0] - p[0], c.pos[1] - p[1]) < 0.2 && c.pos[2] < 0.05);
    });
    down.forEach((isDown, i) => {
      if (isDown && !this.prevFootDown[i]) {
        const vz = Math.abs(sim.d.cvel[6 * this.feet[i] + 5] || 0);
        score.sfx('step', Math.min(1, 0.25 + vz * 0.5));
      }
    });
    this.prevFootDown = down;

    // A fall: the pelvis comes down fast and low.
    const z = sim.pelvisHeight();
    if (this.prevPelvis !== null && dt > 0) {
      const vz = (z - this.prevPelvis) / dt;
      if (z < 0.4 && vz < -1.0 && this.cooldown === 0) {
        score.sfx('thud', Math.min(1, -vz / 3));
        this.cooldown = 0.6;
      }
    }
    this.prevPelvis = z;
  }
}
