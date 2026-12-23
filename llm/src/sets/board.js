// The detective's wall, where the maths gets proved. The room is modelled and lit in Blender
// (tools/stage/board.py). The cards, the pins and the red string are live, and so is every number
// on them (proof.js).
//
//   put({ page, tags, ... })   pin up a page. Cards it shares with the last page slide over
//   knob(w)                    turn the knob: every card along the string follows
//   pull()                     pluck the string, from the knob to the far end
//   tear()                     rip the long strip in two
//   lap(k)                     training: do card k of the loop (guess, how wrong, blame, turn)
//
// Pages are laid out twice: `tall` is for a phone held upright.

import * as THREE from 'three';
import { add, lerp, rng, tex, V } from '../kit.js';
import { crime, blameOf, FAN, MOVED, SIX, SLOPE, BLAME, CAME, NAMES, RATE, START } from '../proof.js';
import { halo } from './wild/look.js';
import { dark, loadRoom, mirrorRoom, roomMaterial, spotShadows } from './stage.js';

let got;
export const loadBoard = () => (got ||= import('./board/data.js').then((d) => loadRoom({ bin: d.bin, colour: d.colour, lights: [d.l0] })));
const S10 = 10, PX = 1150, MONO = '"Geist Mono", ui-monospace, monospace', SANS = 'Geist, system-ui, sans-serif', MATH = 'Georgia, "Times New Roman", serif';
const INK = '#1f1b18', SOFT = '#6f665a', RED = '#b3211b', GREEN = '#0f6b5f';
export const f2 = (v, n = 2) => (Math.abs(v) < 0.5 * 10 ** -n ? 0 : v).toFixed(n).replace('-', '−');
const signed = (v, n = 2) => (v > 0 ? '+' : '') + f2(v, n);
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

// ---------- drawing on paper ----------
const paperTex = (w, h, draw, tone = '#f4ecd9') => tex(Math.round(w * PX), Math.round(h * PX), (g, W, H) => {
  g.fillStyle = tone;
  g.fillRect(0, 0, W, H);
  const r = rng(W * 3 + H);
  for (let k = 0; k < 700; k++) (g.fillStyle = `rgba(${90 + r() * 60},${70 + r() * 40},30,${r() * 0.05})`), g.fillRect(r() * W, r() * H, 1 + r() * 30, 1);
  for (let k = 0; k < 5; k++) {
    const x = r() * W, y = r() * H, q = 60 + r() * 160, v = g.createRadialGradient(x, y, 0, x, y, q);
    v.addColorStop(0, `rgba(120,86,40,${0.03 + r() * 0.05})`);
    v.addColorStop(1, 'rgba(120,86,40,0)');
    g.fillStyle = v;
    g.fillRect(0, 0, W, H);
  }
  draw(g, W, H);
});
// Text in pieces: [text, { f: 'mono'|'sans'|'math', s: size, c: colour, up: raised, w: weight }]. Returns the width.
function line(g, x, y, bits, { align = 'left', fit = 0 } = {}) {
  const font = ({ f = 'math', s = 60, w = 500, it }, k) => `${it ?? f === 'math' ? 'italic ' : ''}${w} ${s * k}px ${f === 'mono' ? MONO : f === 'sans' ? SANS : MATH}`;
  const wide = (k) => bits.reduce((a, [t, o]) => ((g.font = font(o, k)), a + g.measureText(t).width + (o.gap || 0) * k), 0);
  const k = fit ? Math.min(1, fit / wide(1)) : 1, all = wide(k);
  let at = x - (align === 'center' ? all / 2 : align === 'right' ? all : 0);
  const spots = [];
  g.textAlign = 'left';
  for (const [t, o] of bits) {
    g.font = font(o, k);
    g.fillStyle = o.c || INK;
    const q = g.measureText(t).width;
    g.fillText(t, at + ((o.gap || 0) * k) / 2, y - (o.up || 0) * k);
    spots.push([at + ((o.gap || 0) * k) / 2 + q / 2, q, k]);
    at += q + (o.gap || 0) * k;
  }
  return spots;
}
const head = (g, W, text, letter) => {
  g.fillStyle = SOFT;
  g.font = `600 30px ${MONO}`;
  g.textAlign = 'left';
  g.fillText(text, 34, 84);
  g.fillStyle = 'rgba(179,33,27,.75)';
  g.fillRect(34, 100, W - 68, 3);
  if (!letter) return;
  // Written on by hand, in red, once the reader knows what it stands for.
  g.strokeStyle = g.fillStyle = RED;
  g.lineWidth = 5;
  g.beginPath();
  g.ellipse(W - 66, 72, 38, 34, -0.2, 0.3, 6.9);
  g.stroke();
  g.font = `italic 600 50px ${MATH}`;
  g.textAlign = 'center';
  g.fillText(letter, W - 66, 87);
};

export function boardSet(scene, { changed, R }) {
  dark(scene);
  const G = new THREE.Group(), now = crime(0);
  const S = { page: 'crime', tags: {}, w: 0, letters: false, torn: false, delta: false, busy: false, mine: null, blamed: false, short: 0, at: -1, only: false, run: null };
  const fresh = () => ({ n: 0, w: 0, p: START.p, L: START.wrong, g: blameOf(START) });
  S.run = fresh();
  scene.add(G);
  let room, parts = {}, t = 0, w = 0, tall = null, rip = 0, cards = {}, strings = {}, tags = {}, twang = 0;
  const spot = new THREE.SpotLight(0xffe3bb, 0, 0, 1.0, 0.7, 0), front = new THREE.PointLight(0xfff0dc, 0, 0, 0), cool = new THREE.DirectionalLight(0x9dbcff, 0);
  spot.castShadow = true;
  spot.shadow.mapSize.set(4096, 2048);
  spot.shadow.bias = -0.0006;
  spot.shadow.normalBias = 0.02;
  spot.shadow.radius = 5;
  spot.shadow.camera.near = 2;
  scene.add(spot, spot.target, front, cool, cool.target);

  // ---------- what each card says ----------
  const val = (o) => crime(o);
  let c = val(0);
  const DRAW = {
    knob: [0.42, 0.60, (g, W, H) => {
      head(g, W, 'THE KNOB', S.letters && 'w');
      line(g, W / 2, H - 62, [[f2(c.w), { f: 'mono', s: 104, w: 700 }]], { align: 'center' });
      if (S.delta) line(g, W / 2, H - 18, [['+0.010', { f: 'mono', s: 38, w: 600, c: RED }]], { align: 'center' });
    }],
    score: [0.44, 0.48, (g, W, H) => {
      head(g, W, 'SCORES', S.letters && 's');
      NAMES.forEach((n, k) => {
        const y = 188 + k * 122, me = k === 1;
        if (me) (g.fillStyle = 'rgba(255,206,84,.42)'), g.fillRect(22, y - 74, W - 44, 104);
        line(g, 38, y, [[n, { f: 'sans', s: me ? 48 : 40, w: me ? 700 : 500, c: me ? INK : SOFT }]]);
        line(g, W - 34, y, [[f2(c.s[k]), { f: 'mono', s: me ? 68 : 46, w: me ? 700 : 500, c: me ? INK : SOFT }]], { align: 'right' });
      });
    }],
    guess: [0.44, 0.60, (g, W, H) => {
      head(g, W, 'ITS GUESS', S.letters && 'p');
      pie(g, W / 2, 300, 168);
      line(g, W / 2, H - 40, [['Paris ', { f: 'sans', s: 46, w: 600 }], [f2(c.p[1] * 100, S.delta ? 1 : 0) + '%', { f: 'mono', s: 72, w: 700, c: GREEN }]], { align: 'center' });
    }],
    wrong: [0.44, 0.60, (g, W, H) => {
      head(g, W, 'HOW WRONG', S.letters && 'L');
      if (S.blamed) {
        line(g, W / 2, 300, [[f2(c.wrong), { f: 'mono', s: 150, w: 700, c: RED }]], { align: 'center' });
        return void line(g, W / 2, 420, [['in total', { f: 'sans', s: 40, c: SOFT }]], { align: 'center' });
      }
      // The curve: −log of how sure it was of Paris.
      const x0 = 56, x1 = W - 40, y0 = 440, y1 = 150, X = (p) => x0 + (x1 - x0) * p, Y = (v) => y0 - (y0 - y1) * Math.min(1, v / 4.2);
      g.strokeStyle = SOFT;
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(x0, y1 - 10);
      g.lineTo(x0, y0);
      g.lineTo(x1, y0);
      g.stroke();
      g.strokeStyle = INK;
      g.lineWidth = 6;
      g.beginPath();
      for (let k = 1; k <= 100; k++) g.lineTo(X(k / 100), Y(-Math.log(k / 100)));
      g.stroke();
      g.fillStyle = SOFT;
      g.font = `500 27px ${SANS}`;
      g.textAlign = 'left';
      g.fillText('0%', x0 - 6, y0 + 34);
      g.textAlign = 'right';
      g.fillText('sure of Paris  100%', x1 + 6, y0 + 34);
      const px = X(c.p[1]), py = Y(c.wrong);
      g.fillStyle = RED;
      g.beginPath();
      g.arc(px, py, 17, 0, 7);
      g.fill();
      line(g, W / 2, H - 36, [[f2(c.wrong), { f: 'mono', s: 104, w: 700, c: RED }]], { align: 'center' });
      if (S.delta) line(g, W - 26, 196, [[f2(MOVED, 3), { f: 'mono', s: 38, w: 600, c: RED }]], { align: 'right' });
    }],
    // The page where people close the book: both strings written as one.
    stripL: [0.86, 0.36, (g, W, H) => {
      const q = line(g, W - 24, 236, [['L', { s: 160 }], ['=', { s: 120, it: false, gap: 56, c: SOFT }], ['−log', { s: 146, it: false }], ['(', { s: 200, it: false, w: 400 }], ['e', { s: 190, gap: 12 }], ['s', { s: 108, up: 82 }]], { align: 'right', fit: W - 70 });
      line(g, Math.min(q[4][0] + 10, W - 170), 344, [['Paris\'s slice', { f: 'sans', s: 42, w: 600, c: GREEN }]], { align: 'center' });
    }],
    stripR: [0.70, 0.36, (g, W, H) => {
      const q = line(g, 40, 236, [['÷', { s: 170, it: false, gap: 40, c: RED }], ['pie', { s: 170, gap: 30 }], [')', { s: 200, it: false, w: 400 }]], { fit: W - 60 });
      line(g, q[1][0], 344, [['all three slices', { f: 'sans', s: 42, w: 600, c: SOFT }]], { align: 'center' });
    }],
    backL: [0.86, 0.36, (g, W, H) => {
      line(g, W / 2, 210, [['−', { s: 150, it: false }], ['s', { s: 170 }]], { align: 'center' });
      line(g, W / 2, 340, [['log undid the e', { f: 'sans', s: 42, c: SOFT }]], { align: 'center' });
    }],
    backR: [0.70, 0.36, (g, W, H) => {
      line(g, 60, 246, [['+', { s: 120, it: false, gap: 16 }], ['log', { s: 118, it: false }], ['(', { s: 160, it: false, w: 400 }], ['pie', { s: 126 }], [')', { s: 160, it: false, w: 400 }]], { fit: W - 385 });
      pie(g, W - 160, H / 2, 128);
    }],
    blame: [1.24, 0.62, (g, W, H) => {
      const q = line(g, W / 2, 300, [['0.09', { f: 'mono', s: 170, w: 700, c: GREEN }], ['−', { f: 'mono', s: 150, gap: 50 }], ['1', { f: 'mono', s: 170, w: 700 }], ['=', { f: 'mono', s: 130, gap: 70, c: SOFT }], [f2(BLAME[1]), { f: 'mono', s: 170, w: 700, c: RED }]], { align: 'center', fit: W - 120 });
      [['what it said', 0], ['the truth', 2], ['blame', 4]].forEach(([s, k]) => line(g, q[k][0], 400, [[s, { f: 'sans', s: 50, w: 600, c: k === 4 ? RED : SOFT }]], { align: 'center' }));
      if (S.letters) line(g, W / 2, 566, [['p', { s: 120 }], ['−', { s: 100, it: false, gap: 36 }], ['y', { s: 120 }]], { align: 'center' });
      g.strokeStyle = 'rgba(111,102,90,.4)';
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(90, 452);
      g.lineTo(W - 90, 452);
      g.stroke();
    }],
    note: [1.34, 0.62, (g, W, H) => {
      const q = line(g, W / 2, 330, [['∂L', { s: 230 }], ['/', { s: 200, it: false, gap: 24, c: SOFT }], ['∂w', { s: 230 }]], { align: 'center' });
      [['how far', 'the end moves', 0], ['when the knob', 'moves a hair', 2]].forEach(([a, b, k]) => [a, b].forEach((s, j) => line(g, W / 2 + (k ? 330 : -330), 480 + j * 66, [[s, { f: 'sans', s: 62, w: 600, c: k ? GREEN : RED }]], { align: 'center' })));
      g.strokeStyle = SOFT;
      g.lineWidth = 4;
      [-1, 1].forEach((d) => (g.beginPath(), g.moveTo(q[d < 0 ? 0 : 2][0], 366), g.lineTo(W / 2 + d * 330, 424), g.stroke()));
    }],
    // One sentence, said shorter and shorter, until it is a formula.
    talk: [1.40, 0.62, (g, W, H) => {
      const say = (t, o = {}) => [t + ' ', { f: 'sans', w: 500, s: 92, ...o }], it = (t, c2, o = {}) => [t, { f: 'sans', w: 700, s: 92, c: c2, ...o }], sym = (t, c2, s = 150) => [t, { s, c: c2, w: 600 }];
      const fit = W - 130, mid = { align: 'center', fit };
      if (S.short === 0) {
        line(g, W / 2, 220, [say('How far does')], mid);
        line(g, W / 2, 350, [it('how wrong it is', RED), say(' move,')], mid);
        line(g, W / 2, 480, [say('when'), it('the knob', GREEN), say(' moves a hair?')], mid);
      } else if (S.short === 1) {
        line(g, W / 2, 290, [say('How far does'), sym('L', RED), say('  move,')], mid);
        line(g, W / 2, 470, [say('when'), sym('w', GREEN), say('  moves a hair?')], mid);
      } else if (S.short === 2) {
        line(g, W / 2, 370, [sym('∂L', RED, 230), [' for each ', { f: 'sans', s: 92, c: SOFT }], sym('∂w', GREEN, 230)], mid);
        line(g, W / 2, 560, [['∂  means  “moves a hair”', { f: 'sans', s: 56, w: 600, c: SOFT }]], mid);
      } else {
        line(g, W / 2, 430, [sym('∂L', RED, 300), ['/', { s: 260, it: false, gap: 30, c: SOFT }], sym('∂w', GREEN, 300)], mid);
      }
    }],
    // The chain rule, in the same shorthand, with the numbers from the strings under it.
    chain: [1.56, 0.62, (g, W, H) => {
      const q = line(g, W / 2, 270, [['∂L/∂w', { s: 190 }], ['=', { s: 140, it: false, gap: 80, c: SOFT }], ['∂s/∂w', { s: 190, c: GREEN }], ['·', { s: 170, it: false, gap: 60 }], ['∂L/∂s', { s: 190, c: RED }]], { align: 'center', fit: W - 130 });
      [[f2(SLOPE, 1), 'end to end', 0, INK], [f2(CAME), 'first string', 2, GREEN], [f2(BLAME[1]), 'next string', 4, RED]].forEach(([n, s, k, col2]) => {
        line(g, q[k][0], 460, [[n, { f: 'mono', s: 112, w: 700, c: col2 }]], { align: 'center' });
        line(g, q[k][0], 560, [[s, { f: 'sans', s: 64, w: 600, c: SOFT }]], { align: 'center' });
      });
      line(g, q[1][0], 460, [['=', { f: 'mono', s: 90, c: SOFT }]], { align: 'center' });
      line(g, q[3][0], 460, [['×', { f: 'mono', s: 90, c: SOFT }]], { align: 'center' });
    }],
    turn: [1.56, 0.58, (g, W, H) => {
      const q = line(g, W / 2, 310, [['w', { s: 230, c: GREEN }], ['←', { s: 160, it: false, gap: 80, c: SOFT }], ['w', { s: 230 }], ['−', { s: 170, it: false, gap: 60 }], [f2(RATE, 1), { f: 'mono', s: 130, w: 600 }], ['·', { s: 170, it: false, gap: 50 }], ['∂L/∂w', { s: 200, c: RED }]], { align: 'center', fit: W - 140 });
      [['new knob', 0, GREEN], ['old knob', 2, INK], ['a small step', 4, SOFT], ['its slope', 6, RED]].forEach(([s, k, col2]) => line(g, q[k][0], 460, [[s, { f: 'sans', s: 62, w: 600, c: col2 }]], { align: 'center' }));
    }],
    rule: [1.36, 0.60, (g, W, H) => {
      const q = line(g, W / 2, 330, [['∂L/∂w', { s: 150 }], ['=', { s: 130, it: false, gap: 60, c: SOFT }], ['x', { s: 190, c: GREEN }], ['·', { s: 150, it: false, gap: 40 }], ['( p − y )', { s: 180, c: RED }]], { align: 'center', fit: W - 110 });
      line(g, W / 2, 130, [['ONE KNOB\'S BLAME', { f: 'mono', s: 44, w: 600, c: SOFT }]], { align: 'center' });
      [['what came in', 2, GREEN, -30], ['guess minus truth', 4, RED, 20]].forEach(([s, k, col, dx]) => {
        line(g, q[k][0] + dx, 500, [[s, { f: 'sans', s: 62, w: 600, c: col }]], { align: 'center' });
        g.strokeStyle = col;
        g.lineWidth = 5;
        g.beginPath();
        g.moveTo(q[k][0], 370);
        g.lineTo(q[k][0] + dx, 438);
        g.stroke();
      });
    }],
    // A knob in the middle, and the three it talked to.
    // Training: four cards on one loop of string. Each shows what it worked out on its own turn.
    lap1: [0.60, 0.42, (g, W, H) => {
      step4(g, W, 0, '1  GUESS', 'p');
      pie(g, W - 190, 300, 134, S.run.p);
      line(g, 40, 300, [['Paris', { f: 'sans', s: 52, w: 600, c: SOFT }]]);
      line(g, 40, 400, [[f2(S.run.p[1] * 100, 0) + '%', { f: 'mono', s: 104, w: 700, c: GREEN }]]);
    }],
    lap2: [0.60, 0.42, (g, W, H) => {
      step4(g, W, 1, '2  HOW WRONG', 'L = −log p');
      line(g, W / 2, 370, [[f2(S.run.L), { f: 'mono', s: 190, w: 700, c: RED }]], { align: 'center' });
    }],
    lap3: [0.60, 0.42, (g, W, H) => {
      step4(g, W, 2, '3  BLAME', '∂L/∂w');
      line(g, W / 2, 370, [[f2(S.run.g, 1), { f: 'mono', s: 190, w: 700, c: RED }]], { align: 'center', fit: W - 60 });
    }],
    lap4: [0.60, 0.42, (g, W, H) => {
      step4(g, W, 3, '4  TURN', `w − ${f2(RATE, 1)} · ∂L/∂w`);
      line(g, 40, 370, [[f2(S.run.w), { f: 'mono', s: 150, w: 700 }]]);
      const x = W - 130, y = 318, a = -Math.PI / 2 + S.run.w * 1.05;
      g.fillStyle = '#1c1512';
      g.beginPath();
      g.arc(x, y, 92, 0, 7);
      g.fill();
      g.strokeStyle = '#f4ecd9';
      g.lineWidth = 12;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(x + Math.cos(a) * 34, y + Math.sin(a) * 34);
      g.lineTo(x + Math.cos(a) * 80, y + Math.sin(a) * 80);
      g.stroke();
    }],
    laps: [0.27, 0.20, (g, W, H) => {
      line(g, W / 2, 74, [['LAP', { f: 'mono', s: 40, w: 600, c: SOFT }]], { align: 'center' });
      line(g, W / 2, 186, [[String(S.run.n), { f: 'mono', s: 112, w: 700 }]], { align: 'center' });
    }, '#f0d76a'],
    me: [0.46, 0.44, (g, W, H) => {
      head(g, W, 'IN THE MIDDLE');
      line(g, W / 2, 200, [['its blame', { f: 'sans', s: 44, w: 600, c: SOFT }]], { align: 'center' });
      line(g, W / 2, 370, [[S.mine === null ? '?' : f2(S.mine), { f: 'mono', s: S.mine === null ? 170 : 140, w: 700, c: RED }]], { align: 'center' });
    }],
    delta: [1.62, 0.60, (g, W, H) => {
      const q = line(g, W / 2, 310, [['∂L/∂m', { s: 180 }], ['=', { s: 140, it: false, gap: 70, c: SOFT }], ['bend', { s: 150 }], ['·', { s: 150, it: false, gap: 40 }], ['Σ', { s: 240, it: false }], ['w', { s: 190, c: GREEN, gap: 40 }], ['·', { s: 150, it: false, gap: 20 }], ['∂L/∂s', { s: 180, c: RED }]], { align: 'center', fit: W - 120 });
      [['its blame', 0, INK, 0], ['its own slope', 2, INK, -30], ['add up', 4, SOFT, 0], ['how loud', 5, GREEN, 60], ['their blame', 7, RED, 20]].forEach(([s, k, col, dx]) => line(g, q[k][0] + dx, k === 5 ? 550 : 460, [[s, { f: 'sans', s: 60, w: 600, c: col }]], { align: 'center' }));
    }],
  };
  [0, 1, 2].forEach((k) => (DRAW['next' + k] = [0.46, 0.30, (g, W, H) => {
    line(g, 60, 92, [['their blame', { f: 'sans', s: 40, w: 600, c: SOFT }]]);
    line(g, W / 2, 252, [[signed(FAN.theirs[k], 1), { f: 'mono', s: 140, w: 700, c: FAN.theirs[k] > 0 ? RED : INK }]], { align: 'center' });
  }]));
  SIX.forEach((v, k) => (DRAW['six' + k] = [0.46, 0.27, (g, W, H) => {
    line(g, 50, 88, [[NAMES[k % 3], { f: 'sans', s: 38, w: 600, c: SOFT }]]);
    line(g, W - 50, 88, [['knob ' + (k + 1), { f: 'mono', s: 30, c: SOFT }]], { align: 'right' });
    line(g, W / 2, 238, [[Math.abs(v) < 0.05 ? '0.0' : signed(v, 1), { f: 'mono', s: 128, w: 700, c: v > 0.05 ? RED : v < -0.05 ? GREEN : SOFT }]], { align: 'center' });
  }]));
  // The head of a training card: yellow while it is its turn.
  function step4(g, W, k, name, sym) {
    if (S.at === k) (g.fillStyle = 'rgba(255,196,40,.62)'), g.fillRect(0, 0, W, 122);
    line(g, 36, 82, [[name, { f: 'mono', s: 36, w: 700, c: S.at === k ? INK : SOFT }]]);
    line(g, W - 34, 88, [[sym, { s: 60, w: 600, c: RED }]], { align: 'right' });
    g.fillStyle = 'rgba(179,33,27,.75)';
    g.fillRect(34, 122, W - 68, 3);
  }
  function pie(g, x, y, q, p = c.p) {
    let a = -Math.PI / 2 - p[1] * Math.PI; // Paris stays at the top, so its slice is easy to watch
    const order = [1, 0, 2], col = { 0: '#8d8375', 1: '#12897a', 2: '#c9bfa9' };
    for (const k of order) {
      const b = a + p[k] * Math.PI * 2, out = k === 1 ? 12 : 0, m = (a + b) / 2;
      g.fillStyle = col[k];
      g.beginPath();
      g.moveTo(x + Math.cos(m) * out, y + Math.sin(m) * out);
      g.arc(x + Math.cos(m) * out, y + Math.sin(m) * out, q, a, b);
      g.fill();
      g.strokeStyle = '#f4ecd9';
      g.lineWidth = 5;
      g.stroke();
      a = b;
    }
    if (p[0] > 0.2) line(g, x, y + q * 0.55, [['Madrid', { f: 'sans', s: q * 0.23, w: 600, c: '#f4ecd9' }]], { align: 'center' });
  }
  // Small things that were on the wall already.
  const DECOR = {
    chat: [0.34, 0.24, (g, W, H) => {
      g.fillStyle = '#fbfaf7';
      g.fillRect(16, 16, W - 32, H - 32);
      g.fillStyle = '#ececec';
      g.beginPath();
      g.roundRect(W - 330, 40, 290, 74, 34);
      g.fill();
      line(g, W - 306, 88, [['Capital of France?', { f: 'sans', s: 30, c: '#222' }]]);
      line(g, 44, 186, [['Madrid.', { f: 'sans', s: 46, w: 600, c: '#222' }]]);
      g.strokeStyle = RED;
      g.lineWidth = 7;
      g.beginPath();
      g.ellipse(124, 172, 108, 44, -0.06, 0, 6.6);
      g.stroke();
    }, -1.33, 0.565, 0.05],
    six: [0.22, 0.22, (g, W, H) => (line(g, W / 2, 86, [['No. 34', { f: 'mono', s: 38, w: 600 }]], { align: 'center' }), line(g, W / 2, 150, [['6.19', { f: 'mono', s: 46, w: 600 }]], { align: 'center' }), line(g, W / 2, 212, [['6.00 !', { f: 'mono', s: 46, w: 700, c: RED }]], { align: 'center' })), 1.40, 0.575, -0.07, '#f0d76a'],
    ticket: [0.36, 0.15, (g, W, H) => (line(g, 24, 62, [['ONE WAY', { f: 'mono', s: 28, c: SOFT }]]), line(g, 24, 124, [['PARIS', { f: 'mono', s: 62, w: 700 }]]), line(g, W - 20, 124, [['not Madrid', { f: 'sans', s: 30, c: RED, w: 600 }]], { align: 'right' })), -0.40, 0.610, -0.03, '#cfe0d6'],
    print: [0.20, 0.24, (g, W, H) => {
      g.strokeStyle = 'rgba(40,34,30,.75)';
      g.lineWidth = 3.4;
      const r = rng(8);
      for (let k = 1; k < 15; k++) {
        g.beginPath();
        for (let j = 0; j <= 60; j++) {
          const a = (j / 60) * 6.283 * 0.94 + 0.2 + k * 0.07, q = k * 5.6 + Math.sin(a * 3 + k * 0.5) * 2.4;
          g.lineTo(W / 2 + Math.cos(a) * q * 0.86, H / 2 + 6 + Math.sin(a) * q * 1.18);
        }
        g.setLineDash([20 + r() * 40, 4 + r() * 6]);
        g.stroke();
      }
      g.setLineDash([]);
    }, 0.46, 0.565, 0.06],
  };

  // ---------- pages: where each card goes ----------
  // [centre across, centre up, turn], in metres from the middle of the board
  const PAGES = {
    crime: (q) => (q ? { knob: [-0.35, 0.38, 0.02], score: [0.35, 0.36, -0.02], guess: [-0.35, -0.38, -0.02], wrong: [0.35, -0.38, 0.02] } : { knob: [-1.20, 0.13, 0.02], score: [-0.40, 0.03, -0.02], guess: [0.40, 0.10, 0.015], wrong: [1.20, 0.02, -0.02] }),
    note: () => ({ note: [0, 0.06, -0.012] }),
    strip: () => ({ stripL: [-0.3496, 0.0979, 0.006], stripR: [0.4296, 0.1026, 0.006] }),
    blame: () => ({ blame: [0, 0.06, 0.012] }),
    two: (q) => (q ? { knob: [-0.35, 0.38, 0.02], score: [0.35, 0.36, -0.02], wrong: [0, -0.42, 0.015] } : { knob: [-1.05, 0.08, 0.02], score: [0, 0.02, -0.02], wrong: [1.05, 0.06, 0.02] }),
    six: (q) => Object.fromEntries(SIX.map((_, k) => ['six' + k, q ? [(Math.floor(k / 3) - 0.5) * 0.56, 0.30 - (k % 3) * 0.33, [0.02, -0.015, 0.01, -0.02, 0.018, -0.01][k]] : [((k % 3) - 1) * 0.60, k < 3 ? 0.22 : -0.14, [0.02, -0.015, 0.01, -0.02, 0.018, -0.01][k]]])),
    talk: () => ({ talk: [0, 0.06, 0.010] }),
    chain: () => ({ chain: [0, 0.06, -0.008] }),
    turn: () => ({ turn: [0, 0.06, 0.010] }),
    rule: () => ({ rule: [0, 0.06, 0.008] }),
    loop(q) {
      const x = q ? 0.33 : 0.66, y = q ? 0.36 : 0.25, all = { lap1: [-x, 0.03 + y, 0.015], lap2: [x, 0.03 + y, -0.012], lap3: [x, 0.03 - y, 0.012], lap4: [-x, 0.03 - y, -0.015], laps: [0, 0.03, 0.04] };
      return S.only ? { lap1: q ? [0, 0.12, 0.015] : [0, 0.08, 0.015] } : all;
    },
    fan: (q) => ({ me: [q ? -0.42 : -0.95, 0.04, 0.02], next0: [q ? 0.42 : 0.72, 0.42, -0.02], next1: [q ? 0.42 : 0.80, 0.04, 0.015], next2: [q ? 0.42 : 0.72, -0.34, -0.015] }),
    delta: () => ({ delta: [0, 0.06, -0.008] }),
  };
  // [from card, which pin, to card, which pin, how much it hangs]
  const CORNER = { tl: [-1, 1], tr: [1, 1], bl: [-1, -1], br: [1, -1] };
  const STRINGS = {
    crime: (q) => ({ A: ['knob', 'tr', 'score', 'tl', 0.05], B: q ? ['score', 'bl', 'guess', 'tr', 0.02] : ['score', 'tr', 'guess', 'tl', 0.05], C: ['guess', 'tr', 'wrong', 'tl', q ? 0.05 : 0.05], All: ['knob', 'bl', 'wrong', q ? 'tl' : 'bl', q ? 0.02 : 0.07] }),
    two: (q) => ({ A: ['knob', 'tr', 'score', 'tl', 0.05], D: q ? ['score', 'bl', 'wrong', 'tr', 0.02] : ['score', 'tr', 'wrong', 'tl', 0.05], All: ['knob', 'bl', 'wrong', q ? 'tl' : 'bl', q ? 0.02 : 0.07] }),
    loop: (q) => (S.only ? {} : { L1: ['lap1', 'tr', 'lap2', 'tl', 0.02], L2: ['lap2', 'br', 'lap3', 'tr', 0], L3: ['lap3', 'bl', 'lap4', 'br', 0.03], L4: ['lap4', 'tl', 'lap1', 'bl', 0] }),
    fan: () => ({ F0: ['me', 'tr', 'next0', 'tl', 0.02], F1: ['me', 'tr', 'next1', 'tl', 0.03], F2: ['me', 'br', 'next2', 'tl', 0.02] }),
  };

  // ---------- making things ----------
  const col = { red: 0xd11f1a, brass: 0xd9a441, white: 0xf3efe6, green: 0x149080 };
  const pinMat = {};
  function pin(kind) {
    const m = (pinMat[kind] ||= Object.assign(roomMaterial(room, { plain: true, shine: 1 }), { color: new THREE.Color(col[kind]) }));
    const o = new THREE.Group(), p = add(o, room.parts.pin, m, 0, 0, 0, true);
    p.scale.setScalar(S10 * 1.25);
    p.rotation.set(Math.PI / 2 - 0.22, 0, 0.12);
    return o;
  }
  const paperMat = (map) => new THREE.MeshStandardMaterial({ map, color: new THREE.Color(1.22, 1.22, 1.22), roughness: 0.94, side: THREE.DoubleSide, envMapIntensity: 0.5 });
  // A sheet that has been handled: the bottom corners lift, the middle lies flat.
  function sheet(w, h, jag = 0, lift = 0.012) {
    const nx = 18, ny = 14, g = new THREE.PlaneGeometry(w * S10, h * S10, nx, ny), p = g.attributes.position, uv = g.attributes.uv;
    for (let k = 0; k < p.count; k++) {
      const u = uv.getX(k) * 2 - 1, v = uv.getY(k) * 2 - 1, low = Math.max(0, -v), z = jag ? Math.max(0, -u * jag) ** 3 * low ** 2 * lift : Math.abs(u) ** 3 * low ** 2 * lift + low ** 3 * lift * 0.5;
      p.setZ(k, z * S10);
    }
    if (jag) {
      const r = rng(5), side = [];
      for (let j = 0; j <= ny; j++) side.push((r() - 0.5) * 0.045);
      for (let k = 0; k < p.count; k++) {
        const ix = k % (nx + 1), iy = Math.floor(k / (nx + 1));
        if (ix !== (jag > 0 ? nx : 0)) continue;
        const dx = side[iy];
        p.setX(k, p.getX(k) + dx * S10);
        uv.setX(k, uv.getX(k) + dx / w);
      }
    }
    g.computeVertexNormals();
    return g;
  }
  function makeCard(id) {
    const [w, h, draw, ...more] = DRAW[id] || DECOR[id], tone = more.at(-1)?.at ? more.at(-1) : undefined, map = paperTex(w, h, draw, tone), g = new THREE.Group(), jag = id === 'stripL' ? 1 : id === 'stripR' ? -1 : 0;
    const face = new THREE.Group();
    g.add(face);
    const m = add(face, sheet(w, h, jag), paperMat(map), 0, 0, 0, true);
    const card = { id, g, face, map, w, h, on: false, k: 0, p: [0, 0, 0], to: [0, 0, 0], drop: 0, vy: 0, pins: {}, late: 0, m };
    if (jag) {
      // The other side, for after it is torn.
      const [bw, bh, bd] = DRAW[id === 'stripL' ? 'backL' : 'backR'], b = add(face, sheet(bw, bh, jag), paperMat((card.back = paperTex(bw, bh, bd))), 0, 0, -0.01, true);
      b.rotation.x = Math.PI; // turned over, top to bottom, so the torn edges still face each other
      b.material.side = m.material.side = THREE.FrontSide;
      m.material.shadowSide = b.material.shadowSide = THREE.DoubleSide;
    }
    const at = jag ? [jag > 0 ? 'tl' : 'tr'] : DECOR[id] || id === 'laps' ? ['top'] : h > 0.55 && w > 1 ? ['tl', 'tr'] : ['tl', 'tr', 'bl', 'br'];
    at.forEach((q) => {
      const [sx, sy] = CORNER[q] || [0, 1], o = pin(DECOR[id] || id === 'laps' ? 'brass' : 'red');
      o.position.set(sx * (w / 2 - 0.028) * S10, sy * (h / 2 - 0.028) * S10, 0.02);
      card.pins[q] = o;
      g.add(o);
    });
    if (id === 'knob') {
      const k = (parts.knob = new THREE.Group()), plate = add(face, new THREE.CylinderGeometry(1.42, 1.42, 0.05, 72).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xb58a45, roughness: 0.34, metalness: 1 }), 0, 0.32, 0.05, true);
      const dial = tex(512, 512, (g2) => {
        g2.clearRect(0, 0, 512, 512);
        g2.strokeStyle = 'rgba(30,20,8,.85)';
        for (let j = -10; j <= 10; j++) {
          const a = -Math.PI / 2 + (j / 10) * 2.3, q = j % 5 ? 226 : 214;
          g2.lineWidth = j % 5 ? 4 : 8;
          g2.beginPath();
          g2.moveTo(256 + Math.cos(a) * q, 256 + Math.sin(a) * q);
          g2.lineTo(256 + Math.cos(a) * 248, 256 + Math.sin(a) * 248);
          g2.stroke();
        }
      });
      add(face, new THREE.PlaneGeometry(2.84, 2.84), new THREE.MeshStandardMaterial({ map: dial, transparent: true, roughness: 0.6, depthWrite: false }), 0, 0.32, 0.082, false);
      const b = add(k, room.parts.knob, roomMaterial(room, { plain: true, skin: 'roughnessFactor = max(roughnessFactor, .42);' }), 0, 0, 0, true);
      b.scale.setScalar(S10 * 2.15);
      b.rotation.x = Math.PI / 2;
      k.position.set(0, 0.32, 0.075);
      k.userData = { kind: 'knob' };
      face.add(k);
      api.pick.push(k);
      plate.receiveShadow = true;
    }
    g.visible = false;
    G.add(g);
    spotShadows(g);
    g.traverse((o) => o.isMesh && (o.frustumCulled = false));
    document.fonts?.ready.then(() => (map.redraw(), card.back?.redraw()));
    return (cards[id] = card);
  }
  // Red string: two strands twisted, drawn on.
  const twist = tex(64, 32, (g, W, H) => {
    g.fillStyle = '#c4201b';
    g.fillRect(0, 0, W, H);
    for (let k = -2; k < 4; k++) {
      const v = g.createLinearGradient(k * 32, 0, k * 32 + 32, H);
      v.addColorStop(0, 'rgba(60,2,2,.75)');
      v.addColorStop(0.35, 'rgba(255,120,100,.25)');
      v.addColorStop(1, 'rgba(60,2,2,.0)');
      g.fillStyle = v;
      g.beginPath();
      g.moveTo(k * 32, 0);
      g.lineTo(k * 32 + 32, 0);
      g.lineTo(k * 32 + 64, H);
      g.lineTo(k * 32 + 32, H);
      g.fill();
    }
  });
  twist.wrapS = twist.wrapT = THREE.RepeatWrapping;
  const yarn = new THREE.MeshStandardMaterial({ map: twist, roughness: 0.9, envMapIntensity: 0.4 }), SEG = 56, RAD = 7, THICK = 0.034;
  function makeString(id) {
    const n = (SEG + 1) * (RAD + 1), g = new THREE.BufferGeometry(), idx = [];
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2));
    for (let i = 0; i < SEG; i++) for (let j = 0; j < RAD; j++) {
      const a = i * (RAD + 1) + j, b = a + RAD + 1;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
    g.setIndex(idx);
    const m = add(G, g, yarn, 0, 0, 0, true), loops = [0, 1].map(() => {
      const o = add(G, new THREE.TorusGeometry(0.066, THICK * 0.9, 8, 22), yarn, 0, 0, 0, true);
      o.visible = false;
      return o;
    });
    m.visible = false;
    spotShadows(G);
    [m, ...loops].forEach((o) => (o.frustumCulled = false));
    return (strings[id] = { m, loops, on: false, k: 0, amp: 0, at: 0, a: V(0, 0, 0), b: V(0, 0, 0), sag: 0.05, wait: 0 });
  }
  const at3 = V(0, 0, 0), dir = V(0, 0, 0), n1 = V(0, 0, 0), n2 = V(0, 0, 0), Z = V(0, 0, 1);
  const along = (s, u, out) => {
    out.lerpVectors(s.a, s.b, u);
    const ring = s.amp * Math.sin(u * Math.PI) * Math.sin(s.at * 46) + s.amp * 0.4 * Math.sin(u * Math.PI * 2) * Math.sin(s.at * 83);
    out.y -= (4 * u * (1 - u) * s.sag * (1 - 0.6 * Math.min(1, s.amp * 3)) - ring * 0.10) * S10;
    out.z += Math.sin(u * Math.PI) * 0.05 + ring * 0.25;
    return out;
  };
  const p1 = V(0, 0, 0);
  function drawString(s) {
    const P = s.m.geometry.attributes.position, N = s.m.geometry.attributes.normal, U = s.m.geometry.attributes.uv, far = Math.max(0.001, s.k), len = s.a.distanceTo(s.b);
    for (let i = 0; i <= SEG; i++) {
      const u = (i / SEG) * far;
      along(s, u, at3);
      dir.copy(along(s, u + 0.004, p1)).sub(at3).normalize();
      n1.crossVectors(Z, dir).normalize();
      n2.crossVectors(dir, n1);
      for (let j = 0; j <= RAD; j++) {
        const a = (j / RAD) * Math.PI * 2, k = i * (RAD + 1) + j, x = Math.cos(a), y = Math.sin(a), nx = n1.x * x + n2.x * y, ny = n1.y * x + n2.y * y, nz = n1.z * x + n2.z * y;
        P.setXYZ(k, at3.x + nx * THICK, at3.y + ny * THICK, at3.z + nz * THICK);
        N.setXYZ(k, nx, ny, nz);
        U.setXY(k, u * len * 5.2, j / RAD);
      }
    }
    P.needsUpdate = N.needsUpdate = U.needsUpdate = true;
    s.loops[0].position.copy(s.a);
    s.loops[1].position.copy(s.b);
    s.loops[0].visible = s.k > 0.01;
    s.loops[1].visible = s.k > 0.98;
  }
  // The little brown tags that hang from a string and hold its slope.
  const TW = 0.36, TH = 0.165;
  function makeTag(id) {
    const g = new THREE.Group(), q = { text: '', sub: '' };
    const map = tex(Math.round(TW * PX), Math.round(TH * PX), (c2, W, H) => {
      c2.fillStyle = '#d9b574';
      c2.fillRect(0, 0, W, H);
      const r = rng(9);
      for (let k = 0; k < 420; k++) (c2.fillStyle = `rgba(90,56,16,${r() * 0.09})`), c2.fillRect(r() * W, r() * H, 1 + r() * 24, 1);
      c2.strokeStyle = 'rgba(90,50,14,.8)';
      c2.lineWidth = 5;
      c2.beginPath();
      c2.arc(W / 2, 27, 15, 0, 7);
      c2.stroke();
      line(c2, W / 2, q.sub ? 122 : 142, [[q.text, { f: 'mono', s: q.sub ? 84 : 96, w: 700, c: INK }]], { align: 'center', fit: W - 40 });
      if (q.sub) line(c2, W / 2, 170, [[q.sub, { f: 'sans', s: 36, w: 600, c: '#6b4a1c' }]], { align: 'center', fit: W - 40 });
    });
    const s = new THREE.Shape(), a = (TW / 2) * S10, b = TH * S10, k = 0.38;
    s.moveTo(-a + k, 0);
    s.lineTo(a - k, 0);
    s.lineTo(a, -k);
    s.lineTo(a, -b);
    s.lineTo(-a, -b);
    s.lineTo(-a, -k);
    s.closePath();
    s.holes.push(new THREE.Path().absarc(0, -0.235, 0.085, 0, 6.283, true));
    const geo = new THREE.ShapeGeometry(s, 20), p = geo.attributes.position, u = geo.attributes.uv;
    for (let j = 0; j < p.count; j++) u.setXY(j, (p.getX(j) + a) / (2 * a), 1 + p.getY(j) / b);
    const body = add(g, geo, paperMat(map), 0, -0.26, 0, true), thread = add(g, new THREE.TorusGeometry(0.24, 0.016, 6, 30), new THREE.MeshStandardMaterial({ color: 0xcbb68c, roughness: 0.9 }), 0, -0.24, 0, true);
    thread.scale.x = 0.36;
    g.visible = false;
    G.add(g);
    spotShadows(g);
    g.traverse((o) => o.isMesh && (o.frustumCulled = false));
    document.fonts?.ready.then(() => map.redraw());
    return (tags[id] = { g, body, map, q, on: false, k: 0, swing: 0, v: 0 });
  }
  // Where a tag hangs: the string it belongs to, or a card's lower edge.
  const HANG = { A: 'A', B: 'B', C: 'C', D: 'D', All: 'All', F0: 'F0', F1: 'F1', F2: 'F2', L: 'stripL', R: 'stripR' };
  // What a tag says. [big, small]
  const SAYS = {
    A: ['× ' + f2(CAME), 'what came in'], B: ['?', ''], C: ['?', ''], D: ['× ' + f2(BLAME[1]), 'guess − truth'], All: ['× ' + f2(SLOPE, 1), 'end to end'],
    L: ['−1', 'the truth'], R: ['+0.09', 'what it said'],
    F0: ['× 1', ''], F1: ['× 2', ''], F2: ['× 3', ''],
  };

  // ---------- light ----------
  function lit() {
    const g = parts.m.glow;
    g[0].setRGB(1, 0.84, 0.63).multiplyScalar(0.95);
    g[1].setRGB(0.52, 0.70, 1).multiplyScalar(0.42);
    g[2].setRGB(0.62, 1, 0.66).multiplyScalar(0.5);
    spot.intensity = 2.1;
    front.intensity = 0.72;
    cool.intensity = 0.16;
  }
  const B = (u, v, z = 0) => V(u * S10, (room.board[1] + v) * S10, z * S10);
  const api = {
    G, full: true, near: 0.3, far: 160, s: S, tags: [], pick: [], ready: null,
    get now() { return c; },
    shots: {},
    valueOf: () => S.w,
    grab: (u, dy, v0) => S.free && api.knob(clamp(v0 + dy * 0.012, -1, 2)),
    knob(v, slow = false) {
      S.w = v;
      if (!slow) w = v;
      redraw();
      changed();
    },
    put(o = {}) {
      const was = S.page;
      Object.assign(S, { page: 'crime', tags: {}, letters: false, torn: false, delta: false, free: false, strung: true, mine: null, blamed: false, w: 0, short: 0, at: -1, only: false }, o);
      S.run = o.run || fresh();
      if (!room) return;
      if (S.w !== w && !S.free) w = S.w;
      lay();
      if (was !== S.page && was === 'strip') rip = 0;
      redraw();
      changed();
    },
    // `on` may also be what the tag should say: [big, small].
    tag(id, on = true) {
      S.tags = { ...S.tags, [id]: on };
      place();
    },
    sum(v) {
      S.mine = v;
      redraw();
    },
    // The tug runs along the string, and each card twitches as it goes by.
    pull(hard = 1) {
      if (!room) return;
      ['A', 'B', 'C', 'D'].filter((q) => strings[q]?.on).forEach((q, k) => ((strings[q].wait = 0.16 * k), (strings[q].hit = hard)));
      if (strings.All?.on) (strings.All.wait = 0), (strings.All.hit = hard * 0.8);
      twang = 1;
    },
    pluck(id, hard = 1) {
      const s = strings[id];
      if (s) (s.wait = 0), (s.hit = hard);
    },
    tear() {
      S.torn = true;
      lay();
    },
    shorter() {
      S.short = Math.min(3, S.short + 1);
      if (cards.talk) (cards.talk.hit = 1), (twang = 1);
      redraw();
      changed();
    },
    // Real training, on one knob. Card k uses what the card before it wrote down.
    lap(k) {
      const r = S.run, now2 = crime(r.w);
      S.at = k;
      if (k === 0) (r.n += 1), (r.p = now2.p);
      if (k === 1) r.L = -Math.log(r.p[1]);
      if (k === 2) r.g = CAME * (r.p[1] - 1);
      if (k === 3) r.w -= RATE * r.g;
      redraw();
      const s = strings['L' + (k + 1)];
      if (s) (s.wait = 0), (s.hit = 0.5);
      changed();
    },
    // Round the corner: the knob has turned, so what does it guess now?
    again() {
      S.at = -1;
      S.run.p = crime(S.run.w).p;
      redraw();
      changed();
    },
    // Run many laps at once, without the show.
    laps(n) {
      for (let j = 0; j < n; j++) for (let k = 0; k < 4; k++) api.lap(k);
      api.again();
    },
    mark(k) {
      S.at = k;
      redraw();
    },
    // Training is over. Only the first card stays up.
    keep() {
      Object.assign(S, { only: true, at: 0 });
      lay();
      redraw();
      changed();
    },
    snap() {
      if (!room) return;
      w = S.w;
      lay();
      rip = +S.torn;
      Object.values(cards).forEach((q) => ((q.k = +q.on), (q.p = q.to.slice()), (q.drop = 0), (q.g.visible = q.on)));
      Object.values(strings).forEach((s) => ((s.k = +s.on), (s.amp = 0), (s.wait = 0), (s.hit = 0)));
      Object.values(tags).forEach((q) => ((q.k = +q.on), (q.swing = q.v = 0)));
      redraw();
      step(0);
    },
    tick(dt, reduce) {
      t += reduce ? 0 : dt;
      if (!room) return;
      const q = innerWidth / innerHeight < 0.95;
      if (q !== tall) (tall = q), lay(), api.snap();
      step(dt);
    },
  };
  // Decide what is on the wall now, and where.
  function lay() {
    if (!room) return;
    if (tall === null) tall = innerWidth / innerHeight < 0.95;
    const page = PAGES[S.page](tall);
    if (S.torn) Object.assign(page, tall ? { stripL: [-0.22, 0.42, 0.03], stripR: [0.22, -0.18, -0.03] } : { stripL: [-0.62, 0.14, 0.03], stripR: [0.62, 0.10, -0.03] });
    let late = 0;
    for (const id of Object.keys(page)) {
      const q = cards[id] || makeCard(id);
      if (!q.on) (q.on = true), (q.late = 0.10 * late++), q.k < 0.02 && ((q.p = [page[id][0] * 0.8, page[id][1] + 0.12, page[id][2] * 6]), (q.drop = 0), (q.k = 0));
      q.to = page[id];
    }
    for (const id in cards) if (!page[id] && !DECOR[id]) cards[id].on && ((cards[id].on = false), (cards[id].vy = 0.5 + (cards[id].w % 0.1) * 5));
    for (const id in DECOR) {
      const q = cards[id] || makeCard(id), [, , , u, v, r] = DECOR[id];
      q.on = !tall && !(S.page === 'loop' && (id === 'print' || id === 'ticket'));
      q.to = q.p = [u, v, r];
      q.k = +q.on;
    }
    place();
  }
  function place() {
    const want = S.strung && STRINGS[S.page] ? STRINGS[S.page](tall) : {};
    for (const id in want) {
      const s = strings[id] || makeString(id), [a, p, b, p2, sag] = want[id];
      Object.assign(s, { on: id !== 'All' || !!S.tags.All, ends: [a, p, b, p2], sag });
    }
    for (const id in strings) if (!want[id]) strings[id].on = false;
    for (const id in SAYS) {
      const on = !!S.tags[id];
      if (!on && !tags[id]) continue;
      const q = tags[id] || makeTag(id), [a, b] = typeof S.tags[id] === 'object' ? S.tags[id] : SAYS[id];
      if (on && !q.on) (q.swing = 0.9), (q.v = 0);
      q.on = on;
      if (on && (q.q.text !== a || q.q.sub !== b)) (q.q.text = a), (q.q.sub = b), q.map.redraw();
    }
  }
  const grow = () => (!tall && (S.page === 'crime' || S.page === 'two') ? 1.08 : 1);
  function redraw(force = true) {
    if (!room) return;
    c = val(w);
    const live = ['knob', 'score', 'guess', 'wrong', 'blame', 'me', 'stripR', 'talk', 'lap1', 'lap2', 'lap3', 'lap4', 'laps'];
    for (const id of live) if (cards[id]?.on && (force || ['knob', 'score', 'guess', 'wrong'].includes(id))) cards[id].map.redraw(), cards[id].back?.redraw();
  }
  function step(dt) {
    const k = dt ? 1 - Math.exp(-dt * 7) : 1;
    if (Math.abs(w - S.w) > 1e-4) {
      w = Math.abs(w - S.w) < 0.0008 ? S.w : lerp(w, S.w, dt ? Math.min(1, dt * 5) : 1);
      redraw(false);
    }
    if (parts.knob) parts.knob.rotation.z = -w * 1.15;
    rip = lerp(rip, +S.torn, dt ? Math.min(1, dt * 3.4) : 1);
    twang = lerp(twang, 0, dt ? Math.min(1, dt * 1.6) : 1);
    let order = 0;
    for (const id in cards) {
      const q = cards[id], g = q.g;
      order++;
      if (q.on) {
        if (q.late > 0) q.late -= dt;
        else q.k = dt ? Math.min(1, q.k + dt * 1.9) : 1;
        q.drop = 0;
        q.p = q.p.map((v, j) => lerp(v, q.to[j], k));
      } else if (q.k > 0 && !DECOR[id]) {
        // The pins come out, and it drops behind the desk.
        q.vy += dt * 5.2;
        q.drop += q.vy * dt;
        q.p[2] += dt * (q.w > 1 ? 0.5 : 1.3) * (order % 2 ? 1 : -1);
        if (q.drop > 2.2 || !dt) q.k = 0;
      }
      g.visible = q.k > 0;
      if (!g.visible) continue;
      const e = q.on ? 1 - (1 - q.k) ** 3 : 1, far = q.on ? (1 - e) * 0.85 : Math.min(0.2, q.drop * 0.25);
      g.scale.setScalar(DECOR[id] ? 1 : (q.size = dt ? lerp(q.size ?? grow(), grow(), k) : grow()));
      g.position.copy(B(q.p[0], q.p[1] - q.drop, 0.004 + (id === 'stripR' ? order - 1 : order) * 0.0006 + far));
      g.rotation.set(q.on ? (1 - e) * 0.5 : -q.drop * 0.3, 0, q.p[2] + (q.on ? Math.sin(t * 34) * 0.012 * twang * (q.hit || 0) : 0));
      const flip = id === 'stripL' || id === 'stripR' ? clamp(rip * 1.25 - 0.15) : 0;
      q.face.rotation.x = flip * Math.PI;
      q.face.position.z = Math.sin(flip * Math.PI) * 1.6;
      for (const pn in q.pins) {
        const o = q.pins[pn], up = q.on ? clamp((q.k - 0.72) / 0.28) : 0, used = pn === 'tl' || pn === 'tr' || pn === 'top' || Object.values(strings).some((s) => s.on && ((s.ends[0] === id && s.ends[1] === pn) || (s.ends[2] === id && s.ends[3] === pn)));
        o.visible = up > 0 && used && !(flip > 0.02 && flip < 0.98);
        o.position.z = 0.02 + (1 - up) * 2.2;
      }
    }
    G.updateMatrixWorld(true);
    for (const id in strings) {
      const s = strings[id], a = cards[s.ends[0]], b = cards[s.ends[2]], ok = s.on && a.k >= 1 && b.k >= 1;
      s.k = dt ? clamp(s.k + (ok ? dt * 2.2 : -dt * 7)) : +ok;
      s.m.visible = s.k > 0.005;
      if (!s.m.visible) {
        s.loops.forEach((o) => (o.visible = false));
        continue;
      }
      a.pins[s.ends[1]].getWorldPosition(s.a).z += 0.11;
      b.pins[s.ends[3]].getWorldPosition(s.b).z += 0.11;
      if (s.hit) {
        if ((s.wait -= dt) <= 0) (s.amp = 0.55 * s.hit), (s.at = 0), (a.hit = b.hit = s.hit), (s.hit = 0), Object.values(tags).forEach((q) => q.on && q.of === s && (q.v += 3.2));
      }
      s.at += dt;
      s.amp *= Math.exp(-dt * 3.2);
      drawString(s);
    }
    for (const id in tags) {
      const q = tags[id], h = HANG[id], s = strings[h], cd = cards[h];
      q.of = s;
      const ok = q.on && (s ? s.on && s.k > 0.6 : cd?.on && rip > 0.96);
      q.k = dt ? clamp(q.k + (ok ? dt * 3.2 : -dt * 5)) : +ok;
      q.g.visible = q.k > 0.01;
      if (!q.g.visible) continue;
      q.v += (-q.swing * 30 - q.v * 2.6) * dt;
      q.swing += q.v * dt;
      if (s) along(s, id === 'F0' || id === 'F1' || id === 'F2' ? 0.56 : 0.5, at3), q.g.position.set(at3.x, at3.y + 0.02, at3.z + 0.05 + (id === 'All' ? 0.03 : 0));
      else q.g.position.copy(B(cd.p[0] + (id === 'L' ? -0.16 : 0.16), cd.p[1] - cd.h / 2 + 0.02, 0.03));
      const e = 1 - (1 - q.k) ** 3;
      q.g.scale.setScalar(Math.max(0.001, e * (tall ? 0.80 : id === 'L' || id === 'R' ? 1.12 : id === 'All' ? 1.08 : 0.92)));
      q.g.rotation.z = q.swing * 0.5 + 0.02 * Math.sin(t * 1.1 + id.length * 2 + id.charCodeAt(0));
    }
    if (parts.bulbGlow) lit();
  }

  // ---------- where the camera stands ----------
  const up = () => tall ?? innerWidth / innerHeight < 0.95;
  // Frames a box on the board (metres), whatever the shape of the window.
  const see = (u, v, w0, h0, lean = [0.12, 0.05]) => (a) => {
    const f = 2 * Math.tan((18 * Math.PI) / 180), usable = up() ? 0.86 : 0.66, d = Math.max(h0 / f / usable, w0 / f / a / 0.94);
    // A question on a phone covers the lower part of the picture, so keep to the upper part.
    const at = room ? B(u, v - (up() && a < 0.56 ? 0.05 * f * d : 0), 0) : V(0, 17, 0);
    return { t: at, p: at.clone().add(V(lean[0] * d * S10, lean[1] * d * S10, d * S10)), ms: 1900 };
  };
  const both = (wide, slim) => (a) => (up() ? slim : wide)(a);
  Object.assign(api.shots, {
    wide: both(see(0, -0.05, 3.3, 1.5, [0.02, 0.0]), see(0, 0, 1.45, 1.5, [0.02, 0.02])),
    all: both(see(0, 0.10, 3.06, 1.0, [-0.05, 0.03]), see(0, 0.03, 1.24, 1.56, [0.04, 0.02])),
    start: both(see(-0.80, 0.08, 1.30, 0.84, [-0.16, 0.05]), see(0, 0.37, 1.22, 0.74, [-0.08, 0.05])),
    middle: both(see(0, 0.07, 1.30, 0.86, [0.05, 0.05]), see(0, 0, 1.22, 1.42, [0.05, 0.03])),
    end: both(see(0.80, 0.06, 1.30, 0.86, [0.14, 0.05]), see(0, -0.38, 1.22, 0.74, [0.08, 0.05])),
    long: both(see(0, -0.05, 3.06, 1.16, [0.08, 0.03]), see(0, 0.03, 1.24, 1.62, [0.05, 0.02])),
    card: both(see(0, 0.04, 1.62, 0.80, [0.10, 0.05]), see(0, 0.05, 1.44, 0.9, [0.07, 0.04])),
    strip: both(see(0, 0.08, 1.80, 0.56, [-0.14, 0.05]), see(0, 0.08, 1.64, 0.7, [-0.08, 0.04])),
    halves: both(see(0, 0.03, 2.35, 0.86, [0.08, 0.05]), see(0, 0.06, 1.42, 1.4, [0.05, 0.03])),
    loop: both(see(0, 0.0, 2.05, 1.12, [0.07, 0.03]), see(0, 0.03, 1.36, 1.28, [0.05, 0.02])),
    talk: both(see(0, 0.01, 1.78, 0.94, [-0.10, 0.05]), see(0, 0.05, 1.52, 0.9, [-0.07, 0.04])),
    line: both(see(0, 0.05, 1.78, 0.80, [-0.10, 0.05]), see(0, 0.05, 1.68, 0.9, [-0.07, 0.04])),
    six: both(see(0, 0.03, 1.95, 0.82, [-0.12, 0.05]), see(0, -0.03, 1.16, 1.16, [-0.06, 0.04])),
    fan: both(see(-0.08, 0.02, 2.30, 1.16, [0.08, 0.04]), see(0, 0.07, 1.36, 1.46, [0.05, 0.03])),
  });

  api.ready = loadBoard().then((d) => {
    room = d;
    // Cork, up close: small grains, light and dark, with gaps between them.
    parts.m = roomMaterial(d, {
      shine: 1,
      head: `vec3 grain(vec2 p) { vec2 i = floor(p), f = fract(p), at = vec2(0.); float a = 9., b = 9., id = 0.;
        for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(x, y), q = i + g; vec2 o = vec2(sH0(vec3(q, 1.)), sH0(vec3(q, 7.))), r = g + o - f; float d = dot(r, r); if (d < a) { b = a; a = d; at = r; id = o.x; } else if (d < b) b = d; }
        return vec3(at, floor(id * 255.) + clamp((sqrt(b) - sqrt(a)), 0., .999)); }`.replace(/^/, 'float sH0(vec3 p) { p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }\n'),
      skin: `if (vWR.z > 32.5) discard; // on a tall phone the camera stands further back than the room is deep
        vec3 lump = vec3(0.); if (tag == 1.) {
        vec2 cp = vWR.xy; float px = fwidth(cp.x) + fwidth(cp.y); vec3 g1 = grain(cp * 15. + sN(vWR * 3.) * .9), g2 = grain(cp * 37. + 3.7);
        float n1 = floor(g1.z) / 255., n2 = floor(g2.z) / 255., e1 = fract(g1.z), e2 = fract(g2.z), f1 = clamp(1.25 - px * 11., 0., 1.), f2 = clamp(1.25 - px * 28., 0., 1.);
        vec3 k = mix(vec3(1.), mix(vec3(.50, .38, .28), vec3(1.34, 1.33, 1.28), pow(n1, .55)), f1 * .8) * mix(vec3(1.), mix(vec3(.70, .62, .55), vec3(1.26), n2), f2 * .7);
        k *= mix(1., mix(.42, 1., smoothstep(0., .13, e1)), f1 * .55) * mix(1., mix(.55, 1., smoothstep(0., .2, e2)), f2 * .7);
        k *= 1. - .30 * (g1.y * f1 + g2.y * .7 * f2);
        diffuseColor.rgb *= k; lump = vec3(-g1.xy * f1 - g2.xy * .6 * f2, 0.); }`,
      bump: 'if (tag == 1.) normal = normalize(normal + (viewMatrix * vec4(lump * .55, 0.)).xyz);',
    });
    const shell = add(G, d.parts.still, parts.m, 0, 0, 0, false);
    shell.scale.setScalar(S10);
    const L = d.lamp, bulb = add(G, d.parts.bulb, new THREE.MeshBasicMaterial({ color: new THREE.Color(4.6, 3.5, 2.1) }), 0, 0, 0, false);
    bulb.scale.setScalar(S10);
    parts.bulbGlow = halo(0xffc478, 13, 0.34);
    parts.bulbGlow.position.set(0, L[2] * S10 - 0.4, -L[1] * S10);
    G.add(parts.bulbGlow);
    const lens = add(G, d.parts.lens, new THREE.MeshStandardMaterial({ color: 0xbfd6d2, roughness: 0.03, metalness: 0, transparent: true, opacity: 0.22, envMapIntensity: 2.4 }), d.lens[0] * S10, d.lens[2] * S10, -d.lens[1] * S10, false);
    lens.scale.setScalar(S10);
    spot.position.set(0, (L[2] + 0.42) * S10, 11.5);
    spot.target.position.copy(B(0, -0.12));
    front.position.copy(B(-0.4, 0.3, 2.4));
    cool.position.set(-29, 23, 14);
    cool.target.position.copy(B(0, -0.1));
    lit();
    mirrorRoom(R, scene, V(0, 15, 9), { blur: 0.03 });
    scene.environmentIntensity = 0.7;
    lay();
    api.snap();
    changed();
  });
  return api;
}
