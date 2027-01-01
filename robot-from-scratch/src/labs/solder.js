// The soldering bench, seen from the side: a pin poking up through a copper pad.
// Pad and pin each have a temperature. Solder flows only onto metal that is hot enough itself.
const W = 760, H = 360, CX = 380, TOP = 236; // the board's upper face
const MELT = 190, TIP = 350, ROOM = 25; // °C: 60/40 solder is fully liquid by 190
const JOBS = ['OUT pin of the motion detector', 'Its ground pin', 'Its power pin', 'One leg of the big capacitor'];

const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * Math.max(0, Math.min(1, k))));
const rgb = (c) => `rgb(${c})`;

export async function solderLab(ctx) {
  const el = ctx.card('', `<div class="row" style="justify-content:space-between"><div class="eyebrow n"></div><div class="row marks"></div></div>
    <canvas width="${W * 2}" height="${H * 2}" style="width:100%;display:block;border:1px solid var(--border);border-radius:10px;margin:10px 0;cursor:none;touch-action:none;background:var(--canvas)"></canvas>
    <div class="row" style="justify-content:space-between;flex-wrap:nowrap"><p class="msg" style="margin:0;min-height:44px"></p><div class="row" style="flex-wrap:nowrap"><button class="btn-secondary feed">Feed solder</button><button class="btn-primary next" hidden>Next joint <span class="arrow">→</span></button></div></div>`);
  const $ = (s) => el.querySelector(s), cv = $('canvas'), g = cv.getContext('2d'), done = ctx.deferred();
  g.scale(2, 2);
  const results = [];
  let s, tip = [600, 90], feeding = false, smoke = [], tries = 0;
  const fresh = () => { s = { pad: ROOM, pin: ROOM, amount: 0, cold: 0, burn: 0, state: 'work', shine: 0 }; $('.next').hidden = true; $('.feed').hidden = false; say('Touch the pad and the pin together with the tip. Wait. Then feed.'); paintMarks(); };
  const say = (t, c = '') => { const m = $('.msg'); m.textContent = t; m.className = `msg ${c}`; };
  const paintMarks = () => { $('.n').textContent = `Joint ${Math.min(results.length + 1, 4)} of 4 · ${JOBS[Math.min(results.length, 3)]}`; $('.marks').innerHTML = JOBS.map((_, i) => `<span class="pill ${results[i] ? 'on' : ''}">${results[i] ? '✓' : i + 1}</span>`).join(''); };
  const pos = (e) => { const r = cv.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H]; };
  cv.addEventListener('pointermove', (e) => { tip = pos(e); });
  cv.addEventListener('pointerdown', (e) => { tip = pos(e); if (e.pointerType === 'mouse') feeding = true; });
  ctx.on(window, 'pointerup', () => { feeding = false; });
  $('.feed').addEventListener('pointerdown', () => { feeding = true; });
  ctx.on(window, 'keydown', (e) => { if (e.key === 'f' || e.key === 'F') feeding = true; });
  ctx.on(window, 'keyup', (e) => { if (e.key === 'f' || e.key === 'F') feeding = false; });

  const judge = () => {
    s.state = 'done';
    $('.next').hidden = false; $('.feed').hidden = true;
    const bad = s.burn > 1 ? 'You held it so long that the pad let go of the board. Heat, feed, leave: about four seconds in all.'
      : s.cold > 0.35 ? 'That is a cold joint. The solder melted on the iron and dripped onto metal that was still cool, so it just sits there like a ball. It may work today and fail next week.'
      : s.amount < 0.45 ? 'Not enough. The solder should climb the pin a little, all the way round.'
      : s.amount > 1.5 ? 'Too much. A big blob can reach the next pin and join two wires that should never meet.' : null;
    if (bad) { ctx.sfx('fail', 0.6); say(bad, 'bad'); s.good = false; $('.next').innerHTML = 'Clean it off, try again'; tries++; }
    else { ctx.sfx('reveal'); say(['Look at that. Smooth, shiny, shaped like a little volcano. That is a good joint.', 'Another good one. The shape tells you: it flowed.', 'Clean. You have got the rhythm now.', 'Four good joints. Those wires are staying where they are.'][Math.min(3, results.length)], 'ok'); s.good = true; $('.next').innerHTML = results.length < 3 ? 'Next joint <span class="arrow">→</span>' : 'Put the iron down <span class="arrow">→</span>'; }
  };
  $('.next').onclick = () => {
    ctx.sfx('key');
    if (s.good) results.push(true);
    if (results.length === 4) { el.remove(); done.done({ tries }); return; }
    fresh();
  };
  fresh();

  ctx.every((dt) => {
    if (!el.isConnected) return;
    const onPad = Math.abs(tip[0] - CX) < 62 && Math.abs(tip[1] - TOP) < 20, onPin = Math.abs(tip[0] - CX) < 26 && tip[1] > 108 && tip[1] < TOP + 14, near = onPad || onPin;
    if (s.state === 'work') {
      const heat = (k, on, tau) => { s[k] += ((on ? TIP - s[k] : 0) / tau - (s[k] - ROOM) * (on ? 0.07 : 0.4)) * dt; };
      heat('pad', onPad, 2); heat('pin', onPin, 1.8);
      const share = (s.pin - s.pad) * (0.35 + 1.6 * Math.min(1, s.amount)) * dt; // solder carries heat between them
      s.pin -= share * 0.5; s.pad += share * 0.5;
      const ready = s.pad > MELT && s.pin > MELT;
      if (feeding) {
        if (ready) { s.amount += dt * 0.75; if (Math.random() < dt * 16) smoke.push({ x: CX + 10, y: TOP - 40, r: 4, a: 0.35 }); }
        else if (near) { s.cold += dt * 0.7; }
      }
      if (near && s.pad > 285 && s.amount > 0.25) s.burn += dt * 0.42;
      if (s.pad > 300 && s.amount < 0.1) s.burn += dt * 0.2;
      if (!feeding && ready && s.amount < 0.1) say('Hot enough. Both glow. Now press and hold to feed the solder.', 'ok');
      else if (feeding && !ready && near) say('It is melting on the iron, but the metal underneath is still cool.', 'bad');
      else if (near && !ready && !feeding && s.amount < 0.1) say(onPad && onPin ? 'Good, you are touching both. Give it a second or two.' : onPad ? 'Only the pad is warming up. Slide in until you touch the pin too.' : 'Only the pin is warming up. Go lower, into the corner.');
      else if (s.amount >= 0.45 && near) say(s.amount > 1.3 ? 'That is plenty. Take the iron away.' : 'It is flowing. Let go of the button, then take the iron away.', 'ok');
      if (!near && (s.amount > 0.05 || s.cold > 0.12) && Math.max(s.pad, s.pin) < MELT + 20) judge();
      if (s.burn > 1) judge();
    } else { s.pad += (ROOM - s.pad) * dt * 0.8; s.pin += (ROOM - s.pin) * dt * 0.8; }
    draw(near);
  });

  function draw(near) {
    g.clearRect(0, 0, W, H);
    const warm = (t, base) => rgb(t < MELT ? mix(base, [240, 160, 90], (t - 60) / 170) : mix([240, 160, 90], [238, 96, 52], (t - MELT) / 150));
    // board
    g.fillStyle = '#1f7a4b'; g.fillRect(70, TOP + 6, W - 140, 44);
    g.fillStyle = '#17603b'; g.fillRect(70, TOP + 44, W - 140, 6);
    g.fillStyle = '#f9fafb'; g.fillRect(CX - 13, TOP + 4, 26, 48);
    const lift = s.burn > 1 ? 12 : 0;
    g.save(); g.translate(CX, TOP + 6); g.rotate(-lift * 0.008); g.fillStyle = warm(s.pad, [198, 138, 74]);
    g.fillRect(-60, -7 - lift, 47, 7); g.fillRect(13, -7 - lift * 0.3, 47, 7); g.restore();
    // solder already on the joint: a volcano if it flowed, a ball if it did not
    const liquid = s.pad > MELT && s.pin > MELT && s.state === 'work', grey = liquid ? '#e8ecf0' : s.good === false ? '#9ca3af' : '#c5ccd3';
    const a = Math.min(1.9, s.amount), h = 34 + 52 * Math.min(1, a), w = 26 + 34 * Math.min(1, a);
    if (a > 0.02) {
      const bulge = Math.max(0, a - 1) * 42;
      g.fillStyle = grey; g.beginPath(); g.moveTo(CX - w, TOP);
      g.bezierCurveTo(CX - w * 0.45 - bulge, TOP - 6 - bulge * 0.8, CX - 12 - bulge, TOP - h * 0.55, CX - 9, TOP - h);
      g.lineTo(CX + 9, TOP - h);
      g.bezierCurveTo(CX + 12 + bulge, TOP - h * 0.55, CX + w * 0.45 + bulge, TOP - 6 - bulge * 0.8, CX + w, TOP);
      g.closePath(); g.fill();
      g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 3; g.beginPath(); g.moveTo(CX - w * 0.55 - bulge * 0.7, TOP - 8); g.quadraticCurveTo(CX - 18 - bulge, TOP - h * 0.42, CX - 12, TOP - h * 0.8); g.stroke();
    }
    // the pin
    g.fillStyle = warm(s.pin, [214, 180, 92]); g.beginPath(); g.roundRect(CX - 8, 112, 16, 224, 5); g.fill();
    if (s.cold > 0.05) { const r = 10 + 26 * Math.min(1, s.cold); g.fillStyle = '#9ca3af'; g.beginPath(); g.ellipse(CX + 12 + r * 0.6, TOP - r * 0.72, r, r * 0.86, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(CX + 6 + r * 0.5, TOP - r, r * 0.3, r * 0.2, -0.5, 0, 7); g.fill(); }
    // thermometers
    const gauge = (x, name, t) => {
      g.fillStyle = '#e5e7eb'; g.beginPath(); g.roundRect(x, 70, 12, 130, 6); g.fill();
      const k = Math.min(1, t / 360); g.fillStyle = t > MELT ? '#0d9488' : '#a1a1aa'; g.beginPath(); g.roundRect(x, 70 + 130 * (1 - k), 12, 130 * k, 6); g.fill();
      g.strokeStyle = '#18181b'; g.lineWidth = 1.5; const y = 70 + 130 * (1 - MELT / 360); g.beginPath(); g.moveTo(x - 5, y); g.lineTo(x + 17, y); g.stroke();
      g.fillStyle = '#3f3f46'; g.font = '500 12px "Geist Mono", monospace'; g.textAlign = 'center'; g.fillText(name, x + 6, 58); g.fillText(`${Math.round(t)}°C`, x + 6, 218);
    };
    gauge(108, 'PAD', s.pad); gauge(176, 'PIN', s.pin);
    g.textAlign = 'left'; g.fillStyle = '#71717a'; g.font = '11px "Geist Mono", monospace'; g.fillText('solder flows', 206, 70 + 130 * (1 - MELT / 360) + 4);
    // smoke
    smoke = smoke.filter((q) => q.a > 0.02);
    for (const q of smoke) { q.y -= 0.9; q.x += Math.sin(q.y / 14) * 0.6; q.r += 0.22; q.a *= 0.975; g.fillStyle = `rgba(161,161,170,${q.a})`; g.beginPath(); g.arc(q.x, q.y, q.r, 0, 7); g.fill(); }
    // the solder wire comes from the other side and the iron follows the pointer
    if (feeding && s.state === 'work') { g.strokeStyle = '#aab2ba'; g.lineWidth = 6; g.lineCap = 'round'; const e = s.pad > MELT && s.pin > MELT ? [CX - 14, TOP - 30] : [tip[0] - 12, tip[1] - 8]; g.beginPath(); g.moveTo(e[0], e[1]); g.quadraticCurveTo(e[0] - 120, e[1] - 60, 30, 20); g.stroke(); }
    g.save(); g.translate(tip[0], tip[1]); g.rotate(-0.72);
    const met = g.createLinearGradient(0, -9, 0, 9); met.addColorStop(0, '#f4f4f5'); met.addColorStop(1, '#8b9199');
    g.fillStyle = met; g.beginPath(); g.moveTo(0, 0); g.lineTo(40, -8); g.lineTo(92, -8); g.lineTo(92, 8); g.lineTo(40, 8); g.closePath(); g.fill();
    g.fillStyle = near ? '#ee6034' : '#d08a5a'; g.beginPath(); g.moveTo(0, 0); g.lineTo(16, -3.2); g.lineTo(16, 3.2); g.closePath(); g.fill();
    g.fillStyle = '#27272a'; g.beginPath(); g.roundRect(92, -15, 190, 30, 10); g.fill(); g.fillStyle = '#0d9488'; g.fillRect(108, -15, 7, 30);
    g.restore();
  }
  return done.promise;
}
