// The reader's hand: press on the duck, pull, let go. A soft string, never stronger than `max` newtons.
export function hand(ctx, { max = 12 } = {}) {
  const { stage, duck } = ctx, dom = stage.renderer.domElement, h = { pulls: 0, falls: 0 };
  let through = null, id = null;
  const near = (e) => { // the limb under the pointer: the closest one on screen
    const sim = duck.sim, lift = ctx.view.group.position.z;
    let best = null;
    sim.bodies.forEach((n, b) => {
      if (!b || n === 'tray') return;
      const p = Array.from(sim.d.xipos.subarray(3 * b, 3 * b + 3)), q = stage.pixel([p[0], p[1], p[2] + lift]), d = Math.hypot(q[0] - e.clientX, q[1] - e.clientY);
      if (q[2] && (!best || d < best.d)) best = { d, b, p };
    });
    return best && best.d < innerHeight * 0.11 ? best : null;
  };
  ctx.on(dom, 'pointerdown', (e) => {
    if (e.button || duck.sim.paused) return;
    const n = near(e);
    if (!n) return;
    e.stopImmediatePropagation();
    id = e.pointerId;
    through = n.p;
    const at = stage.onScreenPlane(e, n.p) || n.p;
    duck.sim.hand = { body: n.b, local: duck.sim.toLocal(n.b, at), target: at, max };
    stage.controls.enabled = false;
    h.pulls++;
    ctx.sfx('click', 0.6);
  }, true);
  ctx.on(window, 'pointermove', (e) => { if (duck.sim.hand && e.pointerId === id) { const p = stage.onScreenPlane(e, through); if (p) duck.sim.hand.target = p; } });
  const drop = () => { if (id === null) return; id = null; duck.sim.hand = null; stage.controls.enabled = true; };
  ctx.on(window, 'pointerup', drop);
  ctx.on(window, 'pointercancel', drop);
  let was = false;
  ctx.every(() => { const f = duck.sim.fallen; if (f && !was) { h.falls++; ctx.sfx('thud'); } was = f; });
  return h;
}
export function watchPointer(ctx) { // the duck's eyes follow the pointer
  let seen = [1.2, 0.5, 0.35];
  ctx.on(window, 'pointermove', (e) => { const p = ctx.stage.onScreenPlane(e, [0.5, 0, 0.3]); if (p) seen = p; });
  return () => seen;
}
