// The shopping bag. Each part turns on the table; then the reader pulls it out of the live duck.
import * as THREE from 'three';
import { BAG } from '../content/parts.js';

export async function partsLab(ctx, { between = {} } = {}) {
  const { duck, stage, view, sim } = ctx, table = ctx.group();
  const card = ctx.card('side', '<div class="eyebrow n"></div><h2></h2><div class="row"><span class="pill kind"></span><span class="pill qty"></span></div><p class="what" style="margin-top:10px"></p><p class="job"></p><div class="live"></div><p class="gone ok" hidden></p><div class="foot"><button class="btn-secondary page" hidden>On paper</button><button class="btn-primary go"></button></div>');
  const $ = (s) => card.querySelector(s);
  let model = null, spin = 0, tilt = null, pointer = [0, 0], moved = 0;
  ctx.on(window, 'pointermove', (e) => { moved = Math.min(1, moved + Math.hypot(e.movementX || 0, e.movementY || 0) / 160); pointer = [(e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1]; });
  ctx.every((dt) => {
    moved = Math.max(0, moved - dt * 0.8);
    if (!model) return;
    spin += dt * 0.5;
    if (tilt === 'tilt') model.rotation.set(pointer[0] * 0.9, pointer[1] * 0.9, 0.4);
    else model.rotation.z = spin;
  });
  const onTable = (part) => {
    table.clear();
    const m = view.model(part.comps), s = 0.17 / m.userData.size.length();
    m.scale.setScalar(s);
    const g = new THREE.Group();
    g.add(m);
    g.position.z = 0.2;
    table.add(g);
    model = g;
    tilt = part.live;
    view.group.visible = false;
    stage.follow(null);
    stage.shot({ target: [0, 0, 0.18], dist: 0.6, az: 30, el: 22, dur: 0.01 });
  };
  const onDuck = () => {
    table.clear();
    model = null;
    view.group.visible = true;
    stage.follow(() => { const p = sim.pos; return [p[0], p[1], 0.2]; });
    return stage.shot({ target: [0, 0, 0.2], dist: 1.15, az: 32, el: 10, dur: 0.01 });
  };
  const live = (part) => {
    const box = $('.live');
    box.innerHTML = '';
    if (part.live === 'tilt') {
      box.innerHTML = '<p class="ok">Move your mouse. That tips the board, and these are the numbers it reports.</p><div class="readout"><div class="k">Leaning forward</div><div class="v a"></div><div class="k">Leaning sideways</div><div class="v b"></div></div>';
      return ctx.every(() => { const a = box.querySelector('.a'); if (a) { a.textContent = `${Math.round(pointer[1] * 52)}°`; box.querySelector('.b').textContent = `${Math.round(pointer[0] * 52)}°`; } });
    }
    if (part.live === 'wave') {
      box.innerHTML = '<p class="ok">Wave your mouse around, then hold still.</p><span class="pill m">quiet</span>';
      return ctx.every(() => { const m = box.querySelector('.m'); if (m) { const on = moved > 0.35; m.textContent = on ? 'somebody moved' : 'quiet'; m.classList.toggle('on', on); } });
    }
    return () => {};
  };
  // what the duck does without the part
  const pull = {
    knee() { sim.setLimp(true, ['left_knee']); },
    neck() { sim.setLimp(true, ['neck_pitch', 'head_pitch', 'head_yaw']); },
    brain() { duck.awake = false; },
    driver() { sim.setLimp(true); duck.mood = 'wow'; },
    ear() { duck.mood = 'calm'; duck.rescue = false; sim.shove([0, 26, 4], 0.12); },
    pir() { duck.mood = 'sleepy'; duck.gaze = null; duck.headBy = (s) => { s.d.ctrl[duck.turn] = 0; s.d.ctrl[duck.neck] = 0.3; s.d.ctrl[duck.nod] = 0.3; }; },
    cam() { duck.gaze = null; },
    face() { duck.face.on = false; },
    mute() { duck.mood = 'happy'; duck.headBy = (s) => { s.d.ctrl[duck.nod] = 0.25 * Math.sin(s.d.time * 9); s.d.ctrl[duck.turn] = 0; }; },
    power() { duck.power(false); ctx.sfx('power'); },
  };
  const watch = (e) => { const p = stage.onScreenPlane(e, [0.5, 0, 0.3]); if (p) seen = p; };
  let seen = [1.4, 0.7, 0.4];
  ctx.on(window, 'pointermove', watch);

  for (let i = 0; i < BAG.length; i++) {
    const part = BAG[i];
    if (between[part.id]) { card.classList.add('hidden'); await between[part.id](); card.classList.remove('hidden'); }
    onTable(part);
    $('.n').textContent = `${i + 1} of ${BAG.length}`;
    $('h2').textContent = part.name;
    $('.kind').textContent = part.kind;
    $('.qty').textContent = `${part.count > 1 ? `${part.count} of them` : 'just one'}${part.price ? ` · ${part.priceOf || ''} about ₹${part.price}${part.count > 1 && !part.priceOf ? ' each' : ''}`.replace('  ', ' ') : ''}`;
    $('.what').textContent = part.what;
    $('.job').textContent = part.job;
    $('.gone').hidden = true;
    $('.page').hidden = !part.page;
    $('.page').onclick = () => ctx.UI.hooks.openLesson(part.page);
    const stop = live(part), go = $('.go');
    go.innerHTML = 'Pull it out of the duck <span class="arrow">→</span>';
    let d = ctx.deferred();
    go.onclick = d.done;
    await d.promise;
    stop();
    ctx.sfx('click');
    $('.live').innerHTML = '';
    onDuck();
    duck.reset();
    duck.gaze = () => seen;
    if (part.out === 'cam') await ctx.wait(1.2);
    go.disabled = true;
    await ctx.wait(1);
    if (part.id === 'voice') duck.say('hello');
    await ctx.wait(part.id === 'voice' ? 1 : 0.2);
    ctx.sfx('detent');
    pull[part.out]();
    await ctx.wait(1.8);
    $('.gone').textContent = part.gone;
    $('.gone').hidden = false;
    go.disabled = false;
    go.innerHTML = i < BAG.length - 1 ? 'Put it back, next part <span class="arrow">→</span>' : 'Put it back <span class="arrow">→</span>';
    d = ctx.deferred();
    go.onclick = d.done;
    await d.promise;
    ctx.sfx('key');
    duck.reset();
  }
  card.remove();
  table.clear();
  onDuck();
}
