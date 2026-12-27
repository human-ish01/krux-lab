// The pencil pages: what each idea really means. Same format as film/src/lessons/lessons.js.
const KEY = 'computing.notes.1';
const load = () => { try { return localStorage.getItem(KEY) || ''; } catch { return ''; } };

export const LESSONS = {
  computing: {
    title: 'What computing means', term: 'computing', eyebrow: 'Our notes · page 1',
    big: 'You give something. The machine does small, simple steps. You get something back. That is all of it.',
    diagram(d) {
      d.rect(230, 70, 180, 110); d.text(320, 118, 'small steps', { size: 22 }); d.text(320, 146, '+ + + + +', { size: 22, color: d.TEAL });
      d.arrow(70, 125, 215, 125, { label: 'you give', ly: 108, color: d.TEAL, size: 24 }); d.arrow(425, 125, 570, 125, { label: 'you get', ly: 108, color: d.TEAL, size: 24 });
      d.text(110, 165, 'a card', { size: 18, color: d.SOFT }); d.text(530, 165, 'a card', { size: 18, color: d.SOFT });
    },
    body: ['<table><tr><th></th><th>Then, 1946</th><th>Now, your phone</th></tr><tr><td>You give</td><td>holes in paper</td><td>finger, voice</td></tr><tr><td>Machine does</td><td>glass tubes, counting</td><td>tiny switches, adding</td></tr><tr><td>You get</td><td>holes in paper</td><td>light, sound</td></tr></table>'],
    seeAlso: ['place', 'program'],
  },
  place: {
    title: 'A number can be a place', term: 'a place', eyebrow: 'Our notes · page 2',
    big: 'The machine never sees “7”. It only has a hole, or a glowing lamp, in the seventh place.',
    diagram(d) {
      d.rect(120, 14, 70, 222); d.rect(420, 14, 70, 222);
      for (let k = 0; k < 10; k++) { const y = 32 + k * 21; d.text(100, y + 6, String(k), { size: 16, color: d.SOFT }); if (k === 7) d.rect(143, y - 7, 24, 14, { fill: d.INK, fillStyle: 'solid' }); d.circle(455, y, 13, k === 7 ? { color: d.TEAL, fill: d.TEAL, fillStyle: 'solid' } : { color: d.SOFT }); }
      d.arrow(205, 179, 405, 179, { label: 'same 7', ly: 166, size: 22 });
      d.text(270, 60, 'hole in paper', { size: 18, color: d.SOFT }); d.text(550, 60, 'lamp', { size: 18, color: d.SOFT });
    },
    seeAlso: ['computing', 'switch'],
  },
  switch: {
    title: 'A switch no finger touches', term: 'the switch', eyebrow: 'Our notes · page 3',
    big: 'In the glass tube, a small charge on the net stops a much bigger flow.',
    diagram(d) {
      for (const [x, shut] of [[50, 0], [360, 1]]) {
        d.rect(x, 40, 220, 150, { color: d.SOFT }); d.line(x + 30, 60, x + 30, 170, { color: d.RED, w: 4 }); d.line(x + 190, 60, x + 190, 170, { w: 4 });
        for (let y = 62; y < 172; y += 18) d.line(x + 105, y, x + 105, y + 9, { color: shut ? d.RED : d.SOFT, w: 3 });
        for (const y of [85, 115, 145]) shut ? d.arrow(x + 45, y, x + 88, y, { color: d.TEAL }) : d.arrow(x + 45, y, x + 178, y, { color: d.TEAL });
        d.text(x + 110, 220, shut ? 'net charged: OFF' : 'net empty: ON', { size: 20 }); d.text(x + 30, 30, 'hot wire', { size: 15, color: d.SOFT }); d.text(x + 105, 30, 'net', { size: 15, color: d.SOFT }); d.text(x + 190, 30, 'plate', { size: 15, color: d.SOFT });
      }
    },
    body: ['A light switch needs a finger. Here electricity does the pushing. So one switch can move the next one, and nobody has to stand there.'],
    seeAlso: ['adding', 'build'],
  },
  adding: {
    title: 'A flight is only adding', term: 'adding', eyebrow: 'Our notes · page 4',
    big: 'Height grows by the speed. Speed shrinks by 1. Again and again, until it lands.',
    diagram(d) {
      d.ground(60, 580, 225); let h = 0, v = 4; const pts = [[90, 220]];
      for (let k = 1; k <= 9; k++) { h += v; v--; pts.push([90 + k * 50, 220 - Math.max(0, h) * 17]); }
      d.curve(pts, { color: d.SOFT, w: 1.3 }); pts.forEach(([x, y]) => d.circle(x, y, 10, { color: d.TEAL, fill: d.TEAL, fillStyle: 'solid' }));
      d.text(120, 120, '+4, +3, +2 …', { size: 19 }); d.text(530, 120, '… −2, −3, −4', { size: 19 });
    },
    formulas: [{ expr: 'height + speed', legend: [['then', 'speed − 1'], ['then', 'do it again']] }],
    seeAlso: ['program'],
  },
  program: {
    title: 'The cables were the program', term: 'the cables', eyebrow: 'Our notes · page 5',
    big: 'Which box adds into which box? The cables say so.',
    diagram(d) {
      [['pull', 60], ['speed', 250], ['height', 440]].forEach(([w, x]) => { d.rect(x, 60, 140, 90); d.text(x + 70, 112, w, { size: 24 }); });
      d.path('M 180 150 C 190 220, 280 220, 290 155', { color: d.TEAL, w: 3 }); d.path('M 370 150 C 380 220, 470 220, 480 155', { color: d.TEAL, w: 3 }); d.text(235, 235, 'cable', { size: 17, color: d.SOFT }); d.text(425, 235, 'cable', { size: 17, color: d.SOFT });
    },
    body: ['A new question meant new cables. That could take days.'],
    seeAlso: ['computing'],
  },
  build: {
    title: 'Build the smallest one', term: 'build it', eyebrow: 'Our notes · 30 minutes, with your hands',
    big: 'Two switches go in. Two lights come out. It can add 1 + 1.',
    diagram(d) {
      [['A', 70], ['B', 190]].forEach(([w, x]) => { d.rect(x, 80, 80, 70); d.line(x + 40, 115, x + 62, 92, { w: 4 }); d.text(x + 40, 185, 'switch ' + w, { size: 18 }); });
      d.arrow(290, 115, 380, 115, {}); [['light 2', 430], ['light 1', 540]].forEach(([w, x], k) => { d.circle(x, 110, 46, k ? {} : { color: d.TEAL, fill: d.TEAL }); d.text(x, 185, w, { size: 18 }); });
      d.text(320, 232, 'both up: light 2 on, light 1 off. That means 2.', { size: 18, color: d.SOFT });
    },
    body: [
      'In 1937 George Stibitz made one on his kitchen table, from telephone relays, bulbs, a battery and strips of a tobacco tin.',
      'You need: 2 slide switches with six pins (DPDT), 2 LEDs, 2 resistors of 470 ohm, a 9V battery, wires. Up means 1, down means 0.',
      '<b>Light 1: exactly one is up.</b> Battery + to A’s middle pin. A’s up pin to B’s down pin. A’s down pin to B’s up pin. B’s middle pin to a resistor, the LED, then battery −.',
      '<b>Light 2: both are up.</b> Use the second row of pins. Battery + to A’s middle pin. A’s up pin to B’s middle pin. B’s up pin to a resistor, the LED, then battery −.',
      '<table><tr><th>A</th><th>B</th><th>Light 2</th><th>Light 1</th><th>Means</th></tr><tr><td>0</td><td>0</td><td>off</td><td>off</td><td>0</td></tr><tr><td>1</td><td>0</td><td>off</td><td>on</td><td>1</td></tr><tr><td>0</td><td>1</td><td>off</td><td>on</td><td>1</td></tr><tr><td>1</td><td>1</td><td>on</td><td>off</td><td>2</td></tr></table>',
    ],
    seeAlso: ['switch', 'adding'],
  },
  walls: {
    title: 'ENIAC’s three bottlenecks', term: 'the three walls', eyebrow: 'Our notes · page 6',
    big: 'The machine worked. These three things held it back. Each one pushed people to the next idea.',
    body: [
      '<table><tr><th>Bottleneck</th><th>What it cost</th><th>The idea it pushed</th></tr><tr><td>1. The steps are cables</td><td>days for a new question</td><td>keep the steps inside, like numbers</td></tr><tr><td>2. Tubes burn out</td><td>at first, no work about half the time</td><td>a switch with nothing to burn</td></tr><tr><td>3. Room for 20 numbers</td><td>the rest waits outside, on cards</td><td>a much bigger memory</td></tr></table>',
      'Also: it ate 150 kilowatts of electricity. Later, with better tubes, only about one burned out every two days.',
    ],
    notes: ['Numbers checked with Wikipedia’s ENIAC page, December 2026.'],
    seeAlso: ['program', 'switch'],
  },
  marks: {
    title: 'A number as dots and dashes', term: 'marks', eyebrow: 'Our notes · chapter 2',
    big: 'Each mark in a row has a number above it: 1, 2, 4, 8, 16. A long dash counts. A short dot does not.',
    diagram(d) {
      [1, 2, 4, 8, 16].forEach((w, k) => { const x = 120 + k * 100, on = k === 0 || k === 2; d.text(x, 70, String(w), { size: 26, color: on ? d.TEAL : d.SOFT }); on ? d.line(x - 26, 110, x + 26, 110, { w: 6, color: d.TEAL }) : d.circle(x, 110, 8, { fill: d.INK, fillStyle: 'solid' }); });
      d.text(320, 180, 'dashes under 1 and 4', { size: 20, color: d.SOFT }); d.text(320, 222, '1 + 4 = 5', { size: 30 });
    },
    body: ['With only two kinds of mark, the machine can still write any number. It just needs more marks for bigger ones.'],
    seeAlso: ['place', 'stored'],
  },
  stored: {
    title: 'Steps are numbers too', term: 'stored program', eyebrow: 'Our notes · chapter 2',
    big: 'A step like “add row 11” is kept as marks in a row, just like a number. A pointer walks down the rows and does each one.',
    diagram(d) {
      ['take row 10', 'add row 11', 'put it in row 12', 'stop'].forEach((t, k) => { const y = 30 + k * 50; d.rect(200, y, 300, 38, k === 1 ? { color: d.TEAL } : {}); d.text(350, y + 26, t, { size: 20 }); d.text(170, y + 26, String(k + 1), { size: 18, color: d.SOFT }); });
      d.arrow(60, 99, 150, 99, { color: d.TEAL, label: 'pointer', ly: 82, lx: 100 });
    },
    body: ['To ask a new question, you change the marks. No cable moves.', 'The machine cannot tell a step from a number. Whatever the pointer stands on, it does.'],
    seeAlso: ['program', 'marks'],
  },
  walls2: {
    title: 'The Baby’s three bottlenecks', term: 'three new walls', eyebrow: 'Our notes · chapter 2',
    big: 'The Baby broke ENIAC’s first wall. These three held it back next.',
    body: [
      '<table><tr><th>Bottleneck</th><th>What it cost</th><th>The idea it pushed</th></tr><tr><td>1. You speak in marks</td><td>slow to put in, one slip breaks it</td><td>let humans write words, and let a program turn them into marks</td></tr><tr><td>2. Slow, hot tubes</td><td>about 1,100 steps a second: 52 minutes for the first program</td><td>a switch with nothing to burn</td></tr><tr><td>3. 32 rows that fade</td><td>no room, and it must redraw all the time</td><td>a memory that is big and stays</td></tr></table>',
    ],
    notes: ['Numbers checked with Wikipedia’s Manchester Baby page, December 2026.'],
    seeAlso: ['walls', 'stored'],
  },
  real2: {
    title: 'What is real in chapter 2', eyebrow: 'Our notes · sources',
    big: 'Real: it first ran on 21 June 1948 in Manchester. 32 rows of 32 marks on a glass screen, a dot for 0 and a dash for 1, put in by buttons, read from the screen. About 550 tubes.',
    body: ['Real too: the smallest mark is on the left, the first marks of a step say which row, and marks 14 to 16 say which order. The first program had 17 rows and ran 52 minutes.', 'Made simpler: the real Baby had seven orders and could only take away, so adding took a trick. Our orders (take, add, take away, put, stop) are friendlier. Where each button and tube sits is also made up.', 'Checked with Wikipedia’s Manchester Baby page, December 2026.'],
  },
  real: {
    title: 'What is real here', eyebrow: 'Our notes · sources',
    big: 'Real: forty panels along three walls, ten columns of ten counting places on a number box, cards in and out, cables as the program, about 5,000 additions a second.',
    body: ['Made simpler: where each switch sits, the names on the three boxes, how numbers below zero are shown (the real one used a trick with nines), and a flight without air.', 'Checked with the US Army’s ENIAC history, Presper Eckert’s Smithsonian interview and Wikipedia’s ENIAC page, December 2026. Which 20 boxes hold the numbers is made simpler too.'],
  },
  mine: {
    title: 'My notes', eyebrow: 'Saved in this browser only',
    big: 'Write it in your own words.',
    body: ['<textarea aria-label="My notes"></textarea>', '<button class="btn-secondary copy">Copy my notes</button>'],
    after(box) {
      const t = box.querySelector('textarea'), c = box.querySelector('.copy');
      t.value = load();
      t.oninput = () => { try { localStorage.setItem(KEY, t.value); } catch { c.textContent = 'This browser will not save it. Copy it.'; } };
      c.onclick = async () => { try { await navigator.clipboard.writeText(t.value); c.textContent = 'Copied'; } catch { t.select(); c.textContent = 'Press Ctrl+C'; } };
    },
  },
};
