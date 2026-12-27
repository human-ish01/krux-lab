// Lesson 1: CPU or GPU? Told with your own calculator and a 5 × 5 picture. No 3D: flat drawings and things you can run.
// It follows the chat it came from: a small job, a guess, then the idea. The carrying bars are real timings from the owner's PC (see gpu.js).
import { fps, grid, trip, zoom } from './gpu.js';
import FRAME from './img/frame-eniac.jpg';
import GPU_PHOTO from './img/gpu-card.jpg';
import CPU_PHOTO from './img/cpu-chip.jpg';
import { CREDITS } from './img/credits.js';
import { LESSONS } from './pages.js';
import * as snd from './sound.js';
import { act, choose, done, hint, notebook, say } from './ui.js';

let W, D;
const pic = (id) => W.draw(LESSONS[id].diagram);
const head = (t) => W.add(t, 'b-head');
const photo = (src, key) => W.add(`<img src="${src}" alt=""><small>${CREDITS[key]}</small>`, 'b-photo');
const big = (a, b, c) => W.add(`<b>${a}</b><span>${b}</span><i>${c}</i>`, 'b-big');

const SCENES = [
  { line: 'You build a calculator. The user types 7 × 5.', more: 'Follow it through three boxes: input, process, output.', on() { head('Your calculator'); pic('gcalc');
    act('Press =', () => { snd.punch(); say('**35.** The sum took a few billionths of a second. You took a whole second to type it.', 'The CPU sat idle for billions of ticks, waiting for a finger. In a calculator, the slow place is the human.'); notebook.add(1, '**One sum:** the CPU is bored. The human is the slow place.'); done(); }); } },
  { stage: 'Many small sums', line: 'Now a tiny picture. 25 dots. Each number is how bright the dot is.', more: 'The job: make it brighter. Add 50 to every dot. Think of a CPU as one very fast worker.', on() { head('Add 50 to every dot'); const tried = new Set();
    grid(W.board, { after(n) { tried.add(n); const both = tried.size > 1;
      if (n === 1) say('One worker: **25 turns**, one dot after another.', both ? 'One worker against 25: 25 turns against 1.' : 'Now give the job to 25 simple workers. That is the idea of a GPU.');
      else say('25 workers: **1 turn**. Every worker took one dot, all at the same moment.', 'It works because no dot needs the answer of another dot. No worker waits.');
      if (both) { notebook.add(2, '**Many sums that don’t wait:** 25 workers, 1 turn.'); done(); } else hint(n === 1 ? 'Now try 25 workers' : 'Now try 1 worker too'); } });
    hint('Your turn: try 1 worker, then 25'); } },
  { stage: 'Many small sums', on() { head('25 dots, 5 workers'); big('25 dots', '5 workers', 'How many turns?');
    choose('The same 25 dots, but only 5 workers. How many turns?', ['1 turn', '5 turns', '25 turns'], 1, '5 turns. Each turn, the 5 workers do 5 dots.', () => D.next(), () => D.back()); } },
  { stage: 'Many small sums', line: 'Try any number of workers.', more: 'Turns = dots ÷ workers, rounded up. That is all “parallel” means: many workers at the same moment.', on() { head('Choose the workers, then press Play'); grid(W.board, { slider: true }); done(); } },
  { stage: 'A job that waits', on() { head('A new job'); big('7 × 5', 'then + 3, then ÷ 2', 'A thousand workers are ready.');
    choose('A new job: 7 × 5, then add 3, then divide by 2. You have a thousand workers. How many can work at once?', ['All thousand', 'Three', 'Only one'], 2, 'Only one. Each step needs the answer of the step before.', () => D.next(), () => D.back()); } },
  { stage: 'A job that waits', line: 'It is a queue. Step 2 cannot start until step 1 gives 35.', more: 'Here the CPU wins, even against a thousand GPU workers. A GPU is fast only for work that does not wait for other work.', on() { head('One works. The rest watch.'); pic('gwait'); notebook.add(3, '**A queue:** each step waits for the one before. More workers do not help.'); done(); } },
  { stage: 'Cut it another way', line: 'But sometimes the queue is only how we wrote the job. Add 10, 20, 30, 40.', more: 'Alone: 3 steps, one after another. With a friend: 2 rounds. Same job, same answer, cut another way.', on() { head('Alone, or with a friend'); pic('gsplit'); notebook.add(4, '**Cut the job** so workers stop waiting for each other.'); done(); } },
  { stage: 'The trap', on() { head('25 workers, 1 turn'); big('25 turns → 1 turn', 'the same little picture', '25 times faster?');
    choose('Back to the little picture. 25 workers did it in 1 turn, not 25. So is the GPU 25 times faster here?', ['Yes, 25 times', 'A little faster', 'No. It is slower'], 2, 'It is slower. The workers do not have the numbers in their hands.', () => D.next(), () => D.back()); } },
  { stage: 'The trap', line: 'The GPU is like another building. The numbers must be carried there, and the answers carried back.', more: 'This was timed on a real PC. Orange is carrying. Green is doing the sums. The CPU was done about 190 times sooner.', on() { head('25 dots, add 50: timed for real'); trip(W.board, { cases: ['small'] }); W.add('The small green part is mostly the cost of starting the job on the GPU, not the 25 sums.', 'b-note'); notebook.add(5, '**The trap:** fewer turns is not faster. The numbers must be carried to the GPU.'); done(); } },
  { stage: 'The trap', on() { head('Make the picture huge'); big('25,000,000 dots', 'add 50 to each', 'Thousands of GPU workers against one CPU worker.');
    choose('So make the job big. 25 million dots, add 50 to each. Thousands of workers against one. Who wins now?', ['The GPU, easily', 'About the same', 'Still the CPU'], 2, 'Still the CPU, about 4 to 5 times faster on this PC. Now see why.', () => D.next(), () => D.back()); } },
  { stage: 'The trap', line: 'Look at the green part. The GPU did all 25 million sums in under 1 ms. The rest of the time went on carrying.', more: 'One tiny sum for each number does not pay for the trip. So what does? Press the button.', on() { head('25 million dots: timed for real'); const t = trip(W.board, { cases: ['big'] });
    act('Give each number 200 rounds of sums', (b) => { b.remove(); t.show('heavy'); W.board.querySelector('.b-head').textContent = '10 million numbers, 200 rounds of sums each: timed for real'; snd.punch();
      say('10 million numbers this time, each with 200 rounds of a multiply and an add. Now the GPU wins, about 5 to 6 times faster, carrying included.', 'The rule: **the trip pays only when each number you carry gets a lot of work.** An AI model’s numbers are carried to the GPU once. Then they stay, and are used again for every word and every person.'); notebook.add(6, '**What pays for the trip:** a lot of work for each number carried. Not just more numbers.'); done(); }); } },
  { stage: 'Why carrying is slow', line: 'Your CPU ticks about 4 billion times a second. In one tick, even light moves only about 7 cm.', more: 'So a few centimetres is already far. Where a number sits matters. Think of cooking.', on() { head('Where does the number sit?');
    W.add([['In your hand', 'inside the CPU', 'use it now'], ['On the table', 'memory next to the CPU', 'one small reach'], ['In the cupboard', 'the main memory, RAM', 'walk across the kitchen'], ['In the shop', 'the GPU’s own memory', 'a full trip outside']].map(([a, b, c], k) => `<div class="far f${k}"><b>${a}</b><span>${b}</span><i>${c}</i></div>`).join(''), 'fars');
    W.add('<div class="cap">How far the reach is. Not to scale.</div>' + [['hand', 1.5], ['table', 5], ['cupboard', 24], ['shop', 100]].map(([n, w]) => `<div class="reach"><span>${n}</span><i style="width:${w}%"></i></div>`).join(''), 'reaches');
    W.add('Your picture sits in the cupboard. The GPU’s workers can only use what is in their shop. A small trip costs the same for 25 numbers or 1,000: 0.23 ms on this PC. A big load takes longer.', 'b-note'); done(); } },
  { stage: 'The fix', on() { head('A million sums'); big('1,000,000 trips', 'one sum in each', 'It is very slow. Why? And what fixes it?');
    choose('Your calculator sends each sum to the GPU, one at a time, a million times. It is very slow. What is the fix?', ['A faster GPU', 'More workers', 'One trip with a million sums'], 2, 'One trip. The trip is paid once, not a million times.', () => D.next(), () => D.back()); } },
  { stage: 'The fix', line: 'Collect the sums. Carry them together. Bring the answers back together. People call it batching.', more: 'The price is waiting: the first sum waits while the batch fills. Too short, the GPU is wasted. Too long, the user feels it.', on() { head('One trip, not a million'); pic('gbatch'); notebook.add(7, '**Batching:** few big trips. The price is waiting for the batch to fill.'); done(); } },
  { stage: 'Why games', line: 'This is one picture from Simulation 1. An RTX 5060 Ti graphics card drew it. What is it made of?', more: 'Zoom in until you can see.', on() { head('One real picture'); let z;
    const b = act('Zoom in', () => { snd.click(); if (!z.step()) return; b.remove(); say('Squares with numbers. **It is your 5 × 5 picture, only bigger:** 1920 × 1080 = 2,073,600 dots.', 'And every dot can be worked out without waiting for any other dot.'); done(); }, { again: true });
    z = zoom(W.board, FRAME); hint('Your turn: zoom in three times'); } },
  { stage: 'Why games', line: 'A game is not one picture. It is a new picture about 60 times a second.', more: '2,073,600 dots × 60 = about 124 million dots every second, none waiting for another. No job fits thousands of simple workers better. That is why the GPU was built, and why gamers pay for it.', on() { head('Why 60 pictures a second'); fps(W.board);
    W.add('Fewer pictures a second and the game jumps. More and it flows. And here the trip is cheap: on a PC like yours the screen plugs into the graphics card, so the finished picture never has to be carried back.', 'b-note'); notebook.add(8, '**Games:** 2 million dots, 60 times a second, none waiting. The perfect GPU job.'); done(); } },
  { stage: 'Why AI', line: 'Now the twist. The card does not know it is drawing. Most of its work is multiply and add.', more: 'An AI model is also a huge pile of multiply and add, where the sums do not wait for each other. Same kind of sum. Different meaning.', on() { head('Same sum, different meaning');
    W.add('<div class="twin"><div><b>In a game</b><code>light × colour + light × colour + …</code><span>= the colour of one dot</span><i>2 million dots, thousands at a time</i></div><div><b>In an AI model</b><code>number × weight + number × weight + …</code><span>= one small part of the next word</span><i>millions of these, thousands at a time</i></div></div>', ''); done(); } },
  { stage: 'Why AI', line: 'So people started to use game cards for other sums. In 2012 it changed AI.', more: 'An AI that names what is in a photo was trained on two gaming cards, in five to six days. It won that year’s big contest. After that, AI moved to the GPU.', on() { head('From games to AI'); photo(GPU_PHOTO, 'gpu');
    W.add('<div class="times"><div><b>1999</b><span>The GeForce 256 is sold as “the world’s first GPU”. Made for games.</span></div><div><b>2007</b><span>NVIDIA’s CUDA: now the card can be given any sums, not only pictures.</span></div><div><b>2012</b><span>AlexNet is trained on two GTX 580 gaming cards and wins the ImageNet contest.</span></div></div>', ''); notebook.add(9, '**AI:** the same multiply and add as a game, so the game card fits it.'); done(); } },
  { stage: 'Why AI', line: 'Why does it fit AI so well? Use the rules you already found.', more: 'It is a very good fit and the most common choice. It is not the only one: some chips are made only for AI.', on() { head('Your own three rules, asked of an AI model');
    W.add('<table><tr><th>Your rule</th><th>An AI model</th></tr><tr><td>Many sums, not one</td><td>millions of multiply and add for every word it writes</td></tr><tr><td>They do not wait for each other</td><td>most of them can run at the same moment</td></tr><tr><td>Each number carried gets a lot of work</td><td>the model’s numbers are carried to the card once, stay in its memory, and are used again for every word and every person</td></tr></table>', 'b-table'); done(); } },
  { stage: 'And the CPU?', line: 'So is the CPU old news? No. The GPU cannot even start alone.', more: 'The CPU decides and organises. The GPU does the huge pile of equal sums. Take the CPU away and see.', on() { head('Who does what'); photo(CPU_PHOTO, 'cpu');
    const t = W.add('<div class="duo"><div class="cpu"><b>CPU: a few smart workers</b><span>One game picture: reads your keys, runs the rules, decides what happens next, tells the GPU what to draw.</span><span>One AI answer: takes your question, cuts it into pieces, packs the batch, sends the answer back.</span></div><div class="gpu"><b>GPU: thousands of simple workers</b><span>One game picture: works out 2 million dots.</span><span>One AI answer: the huge pile of multiply and add.</span></div></div>', '');
    act('Take the CPU away', (b) => { b.remove(); t.firstChild.classList.add('off'); snd.punch(); say('Nothing starts. Nobody reads the keys, nobody packs the batch, nobody tells the GPU what to do.', 'Remember your calculator: one sum, the CPU wins. And every queue job is the CPU’s. A fast machine needs both.'); notebook.add(10, '**The CPU decides and organises.** The GPU does the pile of equal sums. You need both.'); done(); }); } },
  { stage: 'Three questions', line: 'Before you reach for a GPU, ask three things.', more: 'And behind all three, the old question from the first computers: what is everything waiting for right now?', on() { head('Before you reach for a GPU');
    W.add('<table><tr><th>Ask</th><th>If the answer is no</th></tr><tr><td>1. Are there many sums, not one?</td><td>one worker works, the rest watch. Use the CPU.</td></tr><tr><td>2. Can they run without waiting for each other?</td><td>it is a queue. Cut it another way, or use the CPU.</td></tr><tr><td>3. Does each number you carry get a lot of work?</td><td>carrying costs more than the sums. Stay on the CPU, or keep the numbers on the GPU for more work.</td></tr></table>', 'b-table');
    W.add('Honest notes: a real CPU has a few workers, not one. One GPU worker is slower than one CPU worker. The times are from one PC and one way of copying to the GPU. A better-tuned copy would be faster.', 'b-note'); done(); } },
];

export default {
  label: 'Lesson 1', tag: 'no 3D', plain: true, title: 'CPU or GPU?', cover: 'CPU or GPU', kicker: 'Start with your calculator', log: 'One sum, a 5 × 5 picture, and the trip to the GPU.', minutes: 15,
  load: () => import('./flat.js').then((m) => m.makeFlat),
  start(world, director) { W = world; D = director; return SCENES; },
  clear() { W.clear(); },
  restart() {}, keep: () => ({}), restore() {},
};
