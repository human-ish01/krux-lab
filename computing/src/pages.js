import { grid, trip } from './gpu.js';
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
  stored: {
    title: 'What to do lives inside', term: 'stored program', eyebrow: 'Our notes · simulation 2',
    big: 'On ENIAC, “add” was a set of cables. On the Baby, “add” goes in by buttons and is kept inside, next to your numbers.',
    diagram(d) {
      d.rect(150, 40, 340, 170, { color: d.TEAL }); d.text(320, 30, 'inside the machine', { size: 20, color: d.SOFT });
      [['7', 190], ['5', 290], ['add', 390]].forEach(([t, x]) => { d.rect(x - 35, 95, 70, 60); d.text(x, 133, t, { size: 26 }); });
      d.text(320, 190, 'numbers and “what to do”, side by side', { size: 18, color: d.SOFT });
    },
    body: ['The small screen is like a punch card made of light: a dash is a hole, a dot is no hole. But a hole in paper is forever. A spot of light can be wiped and written again in a blink.', 'To ask a new question, you change “what to do” with a few buttons. No cable moves. Seconds, not days.', 'People call this a stored program. Your laptop still works this way: an app is a long list of “what to do”, kept inside.'],
    seeAlso: ['program', 'walls2'],
  },
  walls2: {
    title: 'The Baby’s three bottlenecks', term: 'three new problems', eyebrow: 'Our notes · simulation 2',
    big: 'The Baby fixed ENIAC’s cables. These three held it back next.',
    body: [
      '<table><tr><th>Bottleneck</th><th>What it cost</th><th>The idea it pushed</th></tr><tr><td>1. Input is dots and dashes</td><td>slow to put in, one slip breaks it</td><td>let humans write words, and let the machine turn them into dots and dashes</td></tr><tr><td>2. The process is slow and hot</td><td>about 1,100 steps a second: 52 minutes for the first question</td><td>a switch with nothing to burn</td></tr><tr><td>3. Memory is 32 lines that fade</td><td>no room, and it must draw them again and again</td><td>a memory that is big and stays</td></tr></table>',
    ],
    notes: ['Numbers checked with Wikipedia’s Manchester Baby page, December 2026.'],
    seeAlso: ['walls', 'stored'],
  },
  real2: {
    title: 'What is real in simulation 2', eyebrow: 'Our notes · sources',
    big: 'Real: it first ran on 21 June 1948 in Manchester. Input by buttons. About 550 glass tubes. Output on a small glass screen, as dots and dashes. That screen was also its memory: 32 lines.',
    body: ['Real too: the dots fade in about a fifth of a second. The first real question took 3.5 million steps and 52 minutes.', 'Made simpler: the real Baby could only take away, so adding took a trick. It also had no “add” button: every question went in as a few lines of dots and dashes. Where each button and tube sits is made up.', 'Checked with Wikipedia’s Manchester Baby page, December 2026.'],
  },
  pattern: {
    title: 'One bottleneck at a time', term: 'the pattern', eyebrow: 'Our notes · the mental model',
    big: 'Every computer is input, process, output, and a memory. At any moment, only one of them makes everything wait.',
    body: [
      '<table><tr><th>Machine</th><th>What held it back</th><th>The fix</th></tr><tr><td>ENIAC, 1946</td><td>a human moving cables</td><td>keep “what to do” inside</td></tr><tr><td>The Baby, 1948</td><td>a human typing dots and dashes</td><td>let the human type letters</td></tr><tr><td>EDSAC, 1949</td><td>hot glass tubes that burn out</td><td>the transistor</td></tr></table>',
      'Fix the slow place, and the slow place moves. So always ask: what is everything waiting for right now?',
      'Most fixes did not make a part faster. They moved a boring job from the human to the machine.',
    ],
    notes: ['EDSAC first ran on 6 May 1949 in Cambridge: paper tape in, a teleprinter out, and a letter for each order, such as A for add. Checked with Wikipedia’s EDSAC page, December 2026.'],
    seeAlso: ['walls', 'walls2'],
  },
  run: {
    title: 'From 7 + 5 down to switches', term: 'how a CPU runs it', eyebrow: 'Our notes · topic 2',
    big: 'A CPU is the Baby, made tiny. Switches press other switches, and each instruction opens the right paths for one tick.',
    diagram(d) {
      [['you write', '7 + 5'], ['translator', 'patterns'], ['memory', 'on / off'], ['CPU', 'one per tick']].forEach(([a, b], k) => { const x = 30 + k * 152; d.rect(x, 80, 124, 84, k === 3 ? { color: d.TEAL } : {}); d.text(x + 62, 114, a, { size: 20 }); d.text(x + 62, 144, b, { size: 17, color: d.SOFT }); if (k < 3) d.arrow(x + 126, 122, x + 150, 122, { color: d.TEAL }); });
      d.text(320, 210, 'each tick: read a pattern, it opens a path, numbers flow, the answer is kept', { size: 16, color: d.SOFT });
    },
    body: [
      '<b>1. A transistor is a switch no finger presses.</b> Electricity from another wire presses it. So one switch can press another.',
      '<b>2. A few switches together can add.</b> Wire them so that on + on gives the right on or off. Only electricity flowing where the switches let it.',
      '<b>3. Your program is translated</b> into patterns of on and off: take 7, add 5, keep the answer. They sit in memory, like on the Baby.',
      '<b>4. The instruction is the cable.</b> On ENIAC a human moved cables to send numbers to the adder. In a CPU the pattern for “add” presses the switches that open that path.',
      '<b>5. A clock ticks.</b> Each tick: read the next pattern, open the path, keep the answer. Billions of ticks a second.',
    ],
    seeAlso: ['switch', 'stored', 'pattern'],
  },
  gcalc: {
    title: 'One sum: the CPU is bored', term: 'your calculator', eyebrow: 'CPU or GPU · 1',
    big: 'You build a calculator. The user types 7 × 5. Follow it: input, process, output.',
    diagram(d) {
      [['INPUT', 'keys: 7, ×, 5'], ['PROCESS', 'take 7, × 5, keep'], ['OUTPUT', '35 on the screen']].forEach(([a, b], k) => { const x = 40 + k * 200; d.rect(x, 20, 160, 78, k === 1 ? { color: d.TEAL } : {}); d.text(x + 80, 52, a, { size: 20 }); d.text(x + 80, 80, b, { size: 16, color: d.SOFT }); if (k < 2) d.arrow(x + 163, 59, x + 196, 59, { color: d.TEAL }); });
      d.text(40, 150, 'your finger', { size: 17, anchor: 'start' }); d.rect(160, 134, 440, 20, { fill: d.SOFT, fillStyle: 'hachure' }); d.text(380, 180, 'about one second', { size: 15, color: d.SOFT });
      d.text(40, 222, 'the CPU', { size: 17, anchor: 'start' }); d.circle(163, 216, 7, { fill: d.TEAL, fillStyle: 'solid', color: d.TEAL }); d.text(280, 222, 'a few billionths of a second', { size: 15, color: d.TEAL });
    },
    body: [
      'Each key you press closes a tiny switch. 7, 5 and “multiply” land in memory as patterns of on and off.',
      'The CPU ticks: take 7, multiply by 5, keep 35. Then 35 becomes dots of light on your screen.',
      '<b>Now the shock.</b> The sum takes a few billionths of a second. You took a whole second to type it. The CPU sat idle for billions of ticks, waiting for a finger.',
      'So in a calculator, the slow place is the human. The CPU is bored. Remember that when someone says “we need a GPU”.',
    ],
    notes: ['The bars are not measured. They only show the gap.'],
    seeAlso: ['run', 'gdots'],
  },
  gdots: {
    title: 'A 5 × 5 picture: one worker, or 25?', term: 'many small sums', eyebrow: 'CPU or GPU · 2',
    big: 'Here is a tiny picture. 25 dots. Each number is how bright the dot is. The job: make it brighter. Add 50 to every dot.',
    body: [
      '<div data-w="grid"></div>',
      'Think of a CPU as one very fast worker. It does the dots one by one: 10 + 50, then 20 + 50, then 30 + 50... <b>25 turns.</b>',
      'Think of a GPU as many simple workers. Give it 25 workers and each one takes one dot. All at the same moment. <b>1 turn.</b>',
      'Why is that allowed? Because the top-left dot does not need the answer of any other dot. No worker waits for another worker.',
      'A real game screen has about 2 million dots, drawn 60 times a second. That is the job the GPU was invented for.',
    ],
    notes: ['A real CPU has a few workers (cores), not one. The idea stays the same.'],
    seeAlso: ['gcalc', 'gfew'],
  },
  gfew: {
    title: 'Fewer workers than dots', term: 'turns', eyebrow: 'CPU or GPU · 3',
    big: 'What if you have 25 dots but only 5 workers? Guess the number of turns. Then try it.',
    body: [
      '<div data-w="slider"></div>',
      '<details><summary>Guess first, then open</summary><p>5 workers do 5 dots each turn. 25 dots ÷ 5 workers = 5 turns. With 6 workers it is 5 turns too: the last turn has only one dot left.</p></details>',
      'So: <b>turns = dots ÷ workers</b>, rounded up. More workers, fewer turns. That is all “parallel” means: many workers at the same moment.',
    ],
    seeAlso: ['gdots', 'gwait'],
  },
  gwait: {
    title: 'A job that cannot be split', term: 'waiting for the answer before', eyebrow: 'CPU or GPU · 4',
    big: 'Now a different job: 7 × 5, then add 3, then divide by 2. Give it a thousand workers. How many can work at once?',
    diagram(d) {
      [['7 × 5', '35'], ['+ 3', '38'], ['÷ 2', '19']].forEach(([a, b], k) => { const x = 50 + k * 200; d.rect(x, 50, 130, 70, { color: d.TEAL }); d.text(x + 65, 80, a, { size: 22 }); d.text(x + 65, 108, '= ' + b, { size: 17, color: d.SOFT }); if (k < 2) d.arrow(x + 134, 85, x + 196, 85, { label: 'needs ' + b, ly: 40, lx: x + 165, size: 15, color: d.RED }); });
      d.text(320, 180, 'one worker works. 999 stand and watch.', { size: 19 }); d.text(320, 215, 'each step needs the answer of the step before', { size: 16, color: d.SOFT });
    },
    body: [
      '<b>One.</b> Step 2 cannot start until step 1 gives 35. Step 3 cannot start until step 2 gives 38. It is a queue.',
      'Here the CPU wins, even against a thousand GPU workers. More workers do not help when each step waits for the one before.',
      'So “GPU is fast” is the wrong rule. The right one: <b>a GPU is fast only for work you can cut into pieces that do not wait for each other.</b>',
    ],
    notes: ['One GPU worker is also slower than one CPU worker. In a queue, that makes the GPU lose twice.'],
    seeAlso: ['gdots', 'gsplit'],
  },
  gsplit: {
    title: 'Same job, cut another way', term: 'splitting', eyebrow: 'CPU or GPU · 5',
    big: 'Add four prices: 10, 20, 30, 40. Alone it is a queue. With a friend, it does not have to be.',
    diagram(d) {
      d.text(150, 24, 'alone: 3 steps', { size: 19 }); ['10 + 20 = 30', '30 + 30 = 60', '60 + 40 = 100'].forEach((t, k) => { d.rect(60, 40 + k * 66, 180, 44); d.text(150, 69 + k * 66, t, { size: 18 }); if (k < 2) d.arrow(150, 86 + k * 66, 150, 104 + k * 66, { color: d.SOFT }); });
      d.line(320, 20, 320, 240, { color: d.SOFT, w: 1 });
      d.text(480, 24, 'with a friend: 2 rounds', { size: 19, color: d.TEAL }); d.rect(350, 60, 120, 44, { color: d.TEAL }); d.text(410, 89, '10 + 20', { size: 18 }); d.rect(490, 60, 120, 44, { color: d.TEAL }); d.text(550, 89, '30 + 40', { size: 18 }); d.text(480, 240, 'the top two happen at the same time', { size: 15, color: d.SOFT });
      d.arrow(410, 106, 455, 160, { color: d.TEAL }); d.arrow(550, 106, 505, 160, { color: d.TEAL }); d.rect(400, 164, 160, 44, { color: d.TEAL }); d.text(480, 193, '30 + 70 = 100', { size: 18 });
    },
    body: [
      'Alone: each step needs the total so far. Three steps, one after another. A friend standing next to you cannot help.',
      'With a friend: you add 10 + 20 while your friend adds 30 + 40. Then one of you adds 30 + 70. Two rounds. Same answer.',
      '<b>The job was the same. Only the way we cut it changed.</b> A lot of GPU work is exactly this: take something that looks like a queue and cut it so workers stop waiting for each other.',
      'With 4 numbers it saves almost nothing. With millions of numbers and thousands of workers, it saves a lot.',
    ],
    seeAlso: ['gwait', 'gtrip'],
  },
  gtrip: {
    title: 'The trap: “25 times faster”', term: 'carrying the numbers', eyebrow: 'CPU or GPU · 6',
    big: '25 workers, 1 turn instead of 25. So the GPU is 25 times faster on our little picture? Guess. Then press the two buttons.',
    body: [
      '<div data-w="trip"></div>',
      '<b>No. On the little picture the GPU is slower.</b> The workers do not have the numbers in their hands. The GPU is like another building. First carry the 25 numbers there. Then one fast turn. Then carry 25 answers back.',
      'Why is carrying slow? Your CPU ticks about 4 billion times a second. In one tick even light moves only about 7 cm. So anything a few centimetres away is already far.',
      'Think of cooking. <b>In your hand:</b> numbers inside the CPU. <b>On the table:</b> memory right next to it. <b>In the cupboard:</b> the main memory, RAM. <b>In the shop:</b> the GPU’s own memory. Your picture sits in the cupboard. The GPU’s workers can only use what is in their shop.',
      'And a trip has a fixed cost. Going to the shop takes the same time for 1 packet or 100. So for 25 dots you pay a full trip for almost nothing. For 25 million dots, the trip is worth it.',
      'So with thousands of workers ready, what is everything waiting for? <b>The numbers arriving.</b>',
    ],
    notes: ['Light covers about 30 cm in a billionth of a second. At 4 billion ticks a second, that is about 7 cm a tick.'],
    seeAlso: ['gdots', 'gbatch', 'pattern'],
  },
  gbatch: {
    title: 'One trip, not a million', term: 'batching', eyebrow: 'CPU or GPU · 7',
    big: 'Your calculator sends each sum to the GPU, one at a time, a million times. What went wrong?',
    diagram(d) {
      d.text(150, 26, 'a million small trips', { size: 19, color: d.RED }); d.rect(30, 50, 70, 60); d.text(65, 86, 'RAM', { size: 17 }); d.rect(200, 50, 70, 60); d.text(235, 86, 'GPU', { size: 17 });
      [60, 74, 88, 102].forEach((y) => d.arrow(104, y, 196, y, { color: d.RED, w: 1.4 })); d.text(150, 140, '1 sum each', { size: 15, color: d.SOFT });
      d.line(320, 20, 320, 160, { color: d.SOFT, w: 1 });
      d.text(480, 26, 'one big trip', { size: 19, color: d.TEAL }); d.rect(360, 50, 70, 60); d.text(395, 86, 'RAM', { size: 17 }); d.rect(530, 50, 70, 60); d.text(565, 86, 'GPU', { size: 17 });
      d.arrow(434, 80, 526, 80, { color: d.TEAL, w: 5 }); d.text(480, 140, 'a million sums together', { size: 15, color: d.SOFT });
      d.text(320, 200, 'the trip is paid once, not a million times', { size: 18 }); d.text(320, 232, 'like filling the bucket before you walk to the tap', { size: 15, color: d.SOFT });
    },
    body: [
      'A million trips, and each trip costs far more than the sum inside it.',
      'The fix: collect the sums first. Carry them together. All the workers do them at once. Carry the answers back together. People call this <b>batching</b>.',
      'And once the numbers are in the GPU’s building, keep them there. Do all the work you can before coming back.',
      '<b>The price is waiting.</b> When many people ask an AI model something, the server collects a few of them and sends one batch. The first person waits while the batch fills. Too short a wait, and the GPU is wasted. Too long, and the user feels it.',
    ],
    seeAlso: ['gtrip', 'gask'],
  },
  gask: {
    title: 'Three questions before you reach for a GPU', term: 'the checklist', eyebrow: 'CPU or GPU · 8',
    big: 'You built all of this yourself. Here it is in three questions.',
    body: [
      '<table><tr><th>Ask</th><th>If the answer is no</th></tr><tr><td>1. Are there many sums, not one?</td><td>one worker works, the rest watch. Use the CPU.</td></tr><tr><td>2. Can they run without waiting for each other?</td><td>it is a queue. Cut it another way, or use the CPU.</td></tr><tr><td>3. Is the job big enough to pay for the trip?</td><td>the carrying costs more than the sums. Batch it, or use the CPU.</td></tr></table>',
      'Behind all three is the old question from the first computers: <b>what is everything waiting for right now?</b>',
    ],
    seeAlso: ['pattern', 'gcalc'],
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

// The course: topics, each a list of pages (notes with diagrams) and simulations (the 3D rooms).
export const TOPICS = [
  { title: 'The first computers', sub: '1946 to 1949. What went in, what happened, what came out.', items: [{ group: 'What computing is' }, { page: 'computing' }, { group: 'ENIAC, 1946: what to do was cables' }, { sim: 0 }, { page: 'place' }, { page: 'switch' }, { page: 'adding' }, { page: 'program' }, { page: 'build' }, { page: 'walls' }, { group: 'The Baby, 1948: what to do goes inside' }, { sim: 1 }, { page: 'stored' }, { page: 'walls2' }, { group: 'The pattern' }, { page: 'pattern' }, { group: 'Sources' }, { page: 'real' }, { page: 'real2' }] },
  { title: 'What happens when you run a program', sub: 'From your code down to the switches. It fills up as you ask.', items: [{ group: 'From your code down to switches' }, { page: 'run' }, { group: 'CPU or GPU? Start with your calculator' }, { page: 'gcalc' }, { page: 'gdots' }, { page: 'gfew' }, { page: 'gwait' }, { page: 'gsplit' }, { page: 'gtrip' }, { page: 'gbatch' }, { page: 'gask' }] },
];

// Every page ends with a box for your own notes on it, kept in this browser.
export const noteKey = (id) => 'computing.note.' + id;
export const noteOf = (id) => { try { return localStorage.getItem(id === 'mine' ? KEY : noteKey(id)) || ''; } catch { return ''; } };
for (const [id, L] of Object.entries(LESSONS)) {
  if (id === 'mine') continue;
  const then = L.after;
  L.after = (box) => {
    then?.(box);
    box.querySelectorAll('[data-w]').forEach((h) => ({ grid: () => grid(h), slider: () => grid(h, { slider: true }), trip: () => trip(h) })[h.dataset.w]());
    const w = document.createElement('div'); w.className = 'mynote'; w.innerHTML = '<div class="eyebrow">My notes on this</div><textarea aria-label="My notes on this page" placeholder="Write it in your own words."></textarea>';
    const t = w.querySelector('textarea'); t.value = noteOf(id);
    t.oninput = () => { try { localStorage.setItem(noteKey(id), t.value); } catch {} };
    box.append(w);
  };
}
