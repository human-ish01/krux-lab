// The blackboard pages for chapter 1 (the later ones are in lessons2.js, lessons3.js and lessons4.js), for readers who want more. Optional: the film never needs them. Everyday picture first, then a drawing,
// then the formula with every symbol explained, then the numbers on the board.
// Every number here is exact arithmetic on the rig: 1 notch × 1 switch = 1 µA.

import { LESSONS2 } from './lessons2.js';
import { LESSONS3 } from './lessons3.js';
import { LESSONS4 } from './lessons4.js';
import { LESSONS5 } from './lessons5.js';
import { LESSONS6 } from './lessons6.js';
import { LESSONS7 } from './lessons7.js';
import { LESSONS8 } from './lessons8.js';
import { LESSONS9 } from './lessons9.js';

const T1 = ['XXX.', '.X..', '.X..', '.X..'];
const J1 = ['.X..', '.X..', '.X..', 'XX..'];

export const LESSONS = {
  input: {
    title: 'Input',
    eyebrow: 'Blackboard',
    big: 'An input is the question you put to the machine. Here it is a picture made of sixteen switches.',
    diagram(d) {
      d.pixels(120, 40, T1, 40);
      d.arrow(300, 120, 380, 120);
      d.text(500, 90, 'up switch   →  x = +1', { size: 19 });
      d.text(500, 130, 'down switch →  x = −1', { size: 19 });
      d.text(200, 230, 'a T, drawn with switches', { size: 16, color: d.SOFT });
    },
    body: [
      'Each switch is one dot of a 4 by 4 picture. When it is up, it connects its wire to the +1.5 volt rail. When it is down, it connects to the −1.5 volt rail.',
      'We write the switches as numbers: x₁, x₂, … x₁₆. Up is +1, down is −1. A dark dot is not silent. It sends −1, and that counts too.',
    ],
    formulas: [{ expr: 'x = +1 or −1', legend: [['x', 'one switch: +1 when up, −1 when down']] }],
    seeAlso: ['weight', 'weighted-sum'],
  },

  weight: {
    title: 'Weight',
    eyebrow: 'Blackboard',
    big: 'A weight is a knob that decides how much one input matters, and in which direction.',
    diagram(d) {
      d.circle(110, 120, 32);
      d.text(110, 127, 'x', { size: 26 });
      d.arrow(145, 120, 260, 120);
      d.circle(320, 120, 42);
      d.text(320, 127, '× w', { size: 26 });
      d.arrow(365, 120, 480, 120);
      d.text(540, 127, 'x × w', { size: 26 });
      d.text(320, 200, 'the knob multiplies its switch', { size: 16, color: d.SOFT });
    },
    body: [
      'Every switch passes through its own knob before it reaches the meter. The knob multiplies. Turn it to +10 and the switch arrives ten times as strong. Turn it to −10 and it arrives ten times as strong, but flipped. Leave it at 0 and the switch arrives as nothing at all.',
      'That is why a brand-new board never moves its needle. Every knob starts at 0, and anything times zero is zero.',
    ],
    formulas: [{ expr: 'push = x × w', legend: [['x', 'the switch, +1 or −1'], ['w', 'the knob, from −30 to +30'], ['push', 'the current it sends to the meter, in µA']] }],
    example: '<p>Knob at <b>+10</b>, switch up: +1 × +10 = <b>+10 µA</b>. Same knob, switch down: −1 × +10 = <b>−10 µA</b>. Knob at 0: <b>0 µA</b> either way.</p>',
    seeAlso: ['signs', 'weighted-sum'],
  },

  signs: {
    title: 'Multiplying signs',
    eyebrow: 'Blackboard',
    big: 'Same signs give plus. Different signs give minus. The whole machine runs on this one school rule.',
    diagram(d) {
      const rows = [['+', '+', '+'], ['−', '−', '+'], ['+', '−', '−'], ['−', '+', '−']];
      d.text(180, 40, 'switch', { size: 18 });
      d.text(320, 40, 'knob', { size: 18 });
      d.text(460, 40, 'push', { size: 18 });
      rows.forEach((r, i) => {
        const y = 85 + i * 44;
        d.text(180, y, r[0], { size: 28 });
        d.text(320, y, r[1], { size: 28 });
        d.text(460, y, r[2], { size: 28, color: r[2] === '+' ? d.TEAL : d.INK });
      });
    },
    h: 270,
    body: [
      'Read a knob as a guess. A knob at +10 says "I expect my switch to be up". A knob at −10 says "I expect my switch to be down".',
      'When the switch matches the guess, the push is positive: a vote for "yes, this looks like what I learned". When it does not match, the push is negative.',
      'The needle adds up all sixteen votes. So it measures how well the picture on the switches matches the pattern stored in the knobs.',
    ],
    seeAlso: ['weight', 'dot-product'],
  },

  'weighted-sum': {
    title: 'Weighted sum',
    eyebrow: 'Blackboard',
    big: 'Multiply every input by its weight, add the results, and add the bias. That total is what the needle shows.',
    diagram(d) {
      for (let i = 0; i < 4; i++) {
        const y = 40 + i * 55;
        d.text(70, y + 6, `x${'₁₂₃₄'[i]}`, { size: 20 });
        d.arrow(95, y, 300, 130, { w: 1.4 });
        d.text(190, y + (i < 2 ? -6 : 20), `w${'₁₂₃₄'[i]}`, { size: 16, color: d.SOFT });
      }
      d.circle(340, 130, 40);
      d.text(340, 138, 'Σ + b', { size: 22 });
      d.arrow(382, 130, 520, 130);
      d.text(580, 136, 'needle', { size: 20 });
    },
    body: [
      'On the board nobody does this addition. All the knob currents run into one node of the summing circuit, and currents that meet in one place add up. This is Kirchhoff\'s current law. The wire is the adder.',
      'Right of zero is one answer. Left of zero is the other. Where the line between them falls is set by the knobs and the bias.',
    ],
    formulas: [
      {
        expr: 'output = w₁x₁ + w₂x₂ + … + w₁₆x₁₆ + b',
        legend: [['xᵢ', 'switch i, +1 or −1'], ['wᵢ', 'knob i, −30 to +30'], ['b', 'the bias knob'], ['output', 'the needle, in µA']],
      },
    ],
    notes: ['The meter scale stops at ±100 µA. A bigger sum still counts; the needle just pins at the end of the scale.'],
    seeAlso: ['bias', 'dot-product'],
  },

  bias: {
    title: 'Bias',
    eyebrow: 'Blackboard',
    big: 'The bias is a knob with no switch. It always adds the same push, so it moves the point where the answer flips.',
    body: [
      'The bias knob is wired to a fixed +V instead of a switch. Think of it as a seventeenth switch that is always up.',
      'Turn it up and the needle leans right for every picture. Turn it down and it leans left. With two switches you will see it slide the decision line without tilting it.',
    ],
    formulas: [{ expr: 'output = Σ wᵢxᵢ + b', legend: [['b', 'the bias, added every time']] }],
    seeAlso: ['weighted-sum', 'decision-line'],
  },

  'learning-rule': {
    title: 'The perceptron learning rule',
    eyebrow: 'Blackboard',
    big: 'Compare the answer you wanted with the answer you got. If they differ, turn every knob toward its own switch. If they match, touch nothing.',
    diagram(d) {
      d.rect(40, 20, 270, 100);
      d.text(175, 50, 'Case 1', { size: 20 });
      d.text(175, 78, 'wanted +, got ≤ 0', { size: 16, color: d.SOFT });
      d.text(175, 104, 'turn knobs toward switches', { size: 15, color: d.TEAL });
      d.rect(330, 20, 270, 100);
      d.text(465, 50, 'Case 2', { size: 20 });
      d.text(465, 78, 'wanted −, got ≥ 0', { size: 16, color: d.SOFT });
      d.text(465, 104, 'turn knobs away from switches', { size: 15, color: d.TEAL });
      d.rect(40, 140, 270, 90);
      d.text(175, 172, 'Case 3', { size: 20 });
      d.text(175, 200, 'wanted +, got > 0: leave it', { size: 16, color: d.SOFT });
      d.rect(330, 140, 270, 90);
      d.text(465, 172, 'Case 4', { size: 20 });
      d.text(465, 200, 'wanted −, got < 0: leave it', { size: 16, color: d.SOFT });
    },
    body: [
      'There are only four cases because there are only four ways one answer can turn out. The target is + or −. The needle lands + or −. Two of those are right, so nothing moves. Two are wrong, so the knobs move.',
      'In Case 1, knobs under up switches turn up and knobs under down switches turn down. Every push grows in the + direction. Case 2 is the mirror image.',
      'Frank Rosenblatt published this procedure in 1958. Its trick is that it learns only from mistakes. A rule that kept changing the knobs after correct answers could undo what already works.',
    ],
    formulas: [
      {
        expr: 'w ← w + lr × target × x   (only when wrong)',
        legend: [['w', 'one knob'], ['lr', 'the learning rate: how far to turn, 10 notches here'], ['target', '+1 if the needle should go right, −1 if left'], ['x', 'that knob\'s switch, +1 or −1']],
      },
    ],
    example: '<p>All knobs at 0, show a T, want +. Case 1. Every knob turns 10 toward its switch, so each push becomes +10. Show the T again: 16 × 10 = <b>+160 µA</b>.</p>',
    notes: ['In 1962 Albert Novikoff proved that if some setting of the knobs separates the examples, this rule always reaches one.'],
    seeAlso: ['learning-rate', 'signs'],
  },

  'learning-rate': {
    title: 'Learning rate',
    eyebrow: 'Blackboard',
    big: 'The learning rate is how far each knob turns on a correction. It is a number you choose before training.',
    body: [
      'Here every knob turns by 10 notches. Each correction then moves the needle for that picture by 10 × 16 = 160 µA, because all sixteen pushes change by 10 in the same direction.',
      'Too small, and training takes many corrections. Too large, and the knobs slam to their ends and the machine overreacts to every picture. On this board a knob stops at ±30.',
    ],
    formulas: [{ expr: 'needle change = lr × 16', legend: [['lr', 'learning rate, in notches'], ['16', 'the number of switches']] }],
    seeAlso: ['learning-rule'],
  },

  'decision-line': {
    title: 'The decision line',
    eyebrow: 'Blackboard',
    big: 'With two switches, the perceptron answers "+" on one side of a straight line and "−" on the other.',
    diagram(d) {
      d.line(320, 20, 320, 240, { color: '#a1a1aa', w: 1 });
      d.line(160, 130, 480, 130, { color: '#a1a1aa', w: 1 });
      d.line(170, 235, 470, 25, { w: 2.4 });
      d.text(420, 230, '−', { size: 34 });
      d.text(220, 60, '+', { size: 34, color: d.TEAL });
      for (const [x, y] of [[230, 60], [410, 60], [230, 200], [410, 200]]) d.circle(x, y, 9, { fill: '#a1a1aa', fillStyle: 'solid', color: '#a1a1aa' });
      d.text(500, 140, 'x', { size: 20 });
      d.text(334, 30, 'y', { size: 20 });
    },
    body: [
      'Call the two switches x and y. The needle is positive when w₁x + w₂y + b > 0. Move things around to get y on its own and you get the equation of a straight line.',
      'The two weights set the tilt. The bias slides the line without tilting it. Training moves the line until every corner is on its correct side, if that is possible.',
      'With two switches there are four inputs, the four corners of a square. AND and OR can each be split from the rest by one line. XOR cannot: its two positive corners are diagonal.',
    ],
    formulas: [
      { expr: 'y > −(w₁ / w₂) · x − b / w₂', legend: [['−w₁/w₂', 'the slope of the line'], ['−b/w₂', 'where it crosses the y axis']] },
    ],
    notes: ['Examples that one straight line can split are called linearly separable. The rule is guaranteed to work only for those.'],
    seeAlso: ['bias', 'weighted-sum'],
  },

  'dot-product': {
    title: 'Dot product',
    eyebrow: 'Blackboard',
    big: 'Multiply two lists pair by pair and add the results. The answer measures how much the two lists agree.',
    body: [
      'The switches are one list of sixteen numbers. The knobs are another. Multiplying pair by pair and adding is called a dot product. It is exactly what the summing circuit does.',
      'When the lists line up sign for sign, every term is positive and the total is large. When they disagree everywhere, it is large and negative. When they are unrelated, the terms cancel toward zero.',
      'Large language models run this same operation billions of times for every word they write.',
    ],
    formulas: [{ expr: 'x · w = x₁w₁ + x₂w₂ + … + xₙwₙ' }],
    example: '<p>After training on one T, the knobs are 10 × the T. Show that T: all 16 signs agree, 16 × 10 = <b>+160</b>. Show the first J: it agrees with the T on 13 dots and disagrees on 3, so (13 − 3) × 10 = <b>+100</b>.</p>',
    seeAlso: ['signs', 'neuron'],
  },

  inference: {
    title: 'Training and inference',
    eyebrow: 'Blackboard',
    big: 'Training turns the knobs. Inference leaves them frozen and only reads the needle.',
    body: [
      'The knob angles are the memory. A knob turned to +10 stays at +10 until someone turns it again. Write the seventeen numbers down and you have saved the trained model. Set them on another board and that board knows the same thing, without any training.',
      'Testing is inference on pictures where you already know the answer. The fair test uses pictures the machine never trained on.',
      'A chatbot you talk to is in inference. Its knobs were set during training and are frozen while it answers you.',
    ],
    seeAlso: ['learning-rule', 'neuron'],
  },

  layer: {
    title: 'Layer',
    eyebrow: 'Blackboard',
    big: 'Several perceptrons that read the same inputs, side by side, form a layer. Each one answers its own yes-or-no question.',
    diagram(d) {
      for (let i = 0; i < 4; i++) d.circle(90, 50 + i * 50, 14);
      ['A', 'E', 'J', 'T'].forEach((l, k) => {
        const y = 45 + k * 55;
        for (let i = 0; i < 4; i++) d.line(104, 50 + i * 50, 316, y, { color: '#a1a1aa', w: 1 });
        d.circle(340, y, 22);
        d.text(340, y + 6, l, { size: 18 });
        d.arrow(364, y, 450, y);
        d.text(510, y + 6, k === 3 ? '+130  ← wins' : ['−40', '−90', '+20'][k], { size: 16, color: k === 3 ? d.TEAL : d.SOFT });
      });
    },
    h: 270,
    body: [
      'One needle can give only two answers. For five letters, wire the same sixteen switches into five knob boards, one per letter. Each board learns "is it my letter?" with the same rule. The needle that swings furthest right gives the answer.',
      'A language model ends the same way: one score for every word it knows, and the scores decide the next word.',
    ],
    notes: ['The scores in the drawing are an illustration, not a measured run.'],
    seeAlso: ['neuron'],
  },

  neuron: {
    title: 'Artificial neuron',
    eyebrow: 'Blackboard',
    big: 'Draw the board as a diagram and you get an artificial neuron: inputs, a weight on each wire, a node that adds, one output.',
    diagram(d) {
      for (let i = 0; i < 5; i++) {
        const y = 30 + i * 48;
        d.circle(80, y, 16);
        d.text(80, y + 6, i === 4 ? 'x₁₆' : `x${'₁₂₃₄'[i]}`, { size: 15 });
        d.arrow(97, y, 300, 130, { w: 1.3 });
      }
      d.circle(340, 130, 38);
      d.text(340, 138, '+b', { size: 22 });
      d.arrow(380, 130, 520, 130);
      d.text(575, 136, 'output', { size: 19 });
    },
    body: [
      'The switches are the inputs. The knobs are the weights. The summing circuit is the node. The needle is the output. Rosenblatt\'s Mark I perceptron did the same with a 20 by 20 grid of light sensors and motors that turned its own knobs.',
      'One difference from a real neuron: a brain cell fires or it does not, while our needle can stop anywhere.',
    ],
    formulas: [{ expr: 'output = w₁x₁ + … + w₁₆x₁₆ + b' }],
    seeAlso: ['weighted-sum', 'layer'],
  },

  xor: {
    title: 'Why one line is not enough',
    eyebrow: 'Blackboard',
    big: 'One board draws one straight line. Some jobs need two. So use more boards, and let one board read the others.',
    diagram(d) {
      const at = (x, y) => [200 + x * 80, 125 - y * 70];
      d.line(...at(-1.9, 0.9), ...at(0.9, -1.7), { color: d.TEAL, w: 2.4 });
      d.line(...at(-0.9, 1.6), ...at(1.9, -1), { color: d.TEAL, w: 2.4 });
      for (const [x, y, yes] of [[1, 1, 0], [1, -1, 1], [-1, 1, 1], [-1, -1, 0]]) d.circle(...at(x, y), 11, yes ? { fill: d.TEAL, fillStyle: 'solid' } : {});
      d.text(480, 90, 'line A cuts off "both down"', { size: 17 });
      d.text(480, 125, 'line B cuts off "both up"', { size: 17 });
      d.text(480, 160, 'C keeps what is in between', { size: 17, color: d.TEAL });
    },
    body: [
      'The job is called exclusive or, XOR for short. Say yes when exactly one switch is up. The two yes corners sit across from each other, so no single straight line can put both of them on one side.',
      'Boards A and B each cut off one bad corner. Board C reads their two answers and says yes only when both say yes. That is a network with two layers.',
    ],
    formulas: [{ expr: 'C = yes, when A = yes and B = yes', legend: [['A', 'yes, unless both switches are down'], ['B', 'yes, unless both switches are up']] }],
    seeAlso: ['decision-line', 'blame'],
  },

  blame: {
    title: 'The blame problem',
    eyebrow: 'Blackboard',
    big: 'When a network is wrong, you know the last answer is wrong. You don\'t know which board in the middle caused it.',
    diagram(d) {
      d.circle(90, 125, 26);
      d.text(90, 132, 'in', { size: 18 });
      for (const [y, t] of [[65, 'A?'], [185, 'B?']]) {
        d.arrow(120, 125, 235, y);
        d.circle(270, y, 32);
        d.text(270, y + 7, t, { size: 22 });
        d.arrow(305, y, 420, 125);
      }
      d.circle(458, 125, 34);
      d.text(458, 132, 'C?', { size: 22 });
      d.arrow(496, 125, 560, 125);
      d.text(600, 131, 'wrong', { size: 20 });
    },
    body: [
      'Rosenblatt\'s rule needs to know what a board should have said. For the last board we know: it is written on the answer sheet. For the boards in the middle nobody has an answer sheet.',
      'The way out is to ask a different question for every knob. If I turn this one a tiny bit, does the final error go up or down? That works for knobs in the middle too, as long as a tiny turn makes a tiny difference.',
    ],
    seeAlso: ['slope', 'activation'],
  },

  error: {
    title: 'Squared error',
    eyebrow: 'Blackboard',
    big: 'Don\'t ask "right or wrong?". Ask "how wrong?". Take the miss, and multiply it by itself.',
    diagram(d) {
      const pts = [];
      for (let k = -20; k <= 20; k++) pts.push([320 + k * 11, 215 - (k / 20) ** 2 * 175]);
      for (let k = 1; k < pts.length; k++) d.line(...pts[k - 1], ...pts[k], { w: 2.2 });
      d.line(80, 218, 560, 218, { w: 1.2 });
      d.circle(320, 205, 9, { fill: d.TEAL, fillStyle: 'solid' });
      d.text(320, 246, 'exactly right', { size: 16, color: d.TEAL });
      d.text(120, 246, 'too low', { size: 16, color: d.SOFT });
      d.text(520, 246, 'too high', { size: 16, color: d.SOFT });
    },
    body: [
      'Right or wrong gives you two values. That is no help when you want to know if a small turn made things a little better.',
      'The squared error gives you a smooth valley. A miss of 2 and a miss of −2 both cost 4. A miss of 0.1 costs almost nothing. The bottom of the valley is the best this machine can do.',
    ],
    formulas: [{ expr: 'error = (want − needle)²', legend: [['want', 'the answer on the sheet'], ['needle', 'what the machine said'], ['²', 'times itself, so it is never negative']] }],
    example: '<p>Want +1, needle at −1. The miss is 2. Error = 2 × 2 = <b>4</b>. With the needle at 0.9 the miss is 0.1, and the error is <b>0.01</b>.</p>',
    seeAlso: ['slope', 'lms'],
  },

  slope: {
    title: 'Slope',
    eyebrow: 'Blackboard',
    big: 'The slope says how much the error changes when you turn one knob a tiny bit. It points uphill, so walk the other way.',
    diagram(d) {
      const y = (x) => 215 - ((x - 340) / 210) ** 2 * 170;
      for (let x = 130; x < 550; x += 12) d.line(x, y(x), x + 12, y(x + 12), { w: 2.2 });
      const x0 = 205;
      d.circle(x0, y(x0) - 9, 9, { fill: d.INK, fillStyle: 'solid' });
      d.arrow(x0 + 14, y(x0) - 2, x0 + 74, y(x0 + 74) - 14, { color: d.TEAL, w: 3 });
      d.text(320, 60, 'steep here: big step', { size: 17, color: d.TEAL, anchor: 'start' });
      d.text(340, 242, 'flat here: stop', { size: 16, color: d.SOFT });
    },
    body: [
      'You don\'t need to see the valley. You need to know which way is down from where you stand. Take a small step that way. Look again.',
      'If the slope is zero, a small turn changes nothing. At the bottom of a valley that is good news: you have arrived. On a flat roof it is bad news: you are lost.',
    ],
    formulas: [{ expr: 'new knob = old knob − rate × slope', legend: [['slope', 'change in error ÷ change in knob'], ['rate', 'how big a step you take']] }],
    notes: ['This walk is called gradient descent. A gradient is the list of slopes, one for each knob.'],
    seeAlso: ['error', 'lms', 'learning-rate'],
  },

  lms: {
    title: 'Error times input',
    eyebrow: 'Blackboard',
    big: 'You don\'t have to nudge every knob to find its slope. It is already on the table: the miss, times what came in on that wire.',
    diagram(d) {
      d.text(110, 60, 'input x', { size: 20 });
      d.arrow(110, 75, 230, 120);
      d.text(110, 205, 'the miss', { size: 20 });
      d.arrow(120, 188, 230, 135);
      d.circle(275, 127, 38);
      d.text(275, 136, '×', { size: 32 });
      d.arrow(318, 127, 430, 127, { color: d.TEAL });
      d.text(530, 122, 'how much to', { size: 19, color: d.TEAL });
      d.text(530, 146, 'turn this knob', { size: 19, color: d.TEAL });
    },
    body: [
      'A knob only matters through its input. If the input is big, a small turn moves the needle a lot. If the input is zero, the knob does nothing. So the knob\'s share of the blame is the miss, times its input.',
      'Compare it with Rosenblatt\'s rule. He turned every knob by the same amount, but only when the answer was wrong. Widrow and Hoff turn a lot when the miss is big and a little when it is small. Near the bottom they slow down by themselves.',
    ],
    formulas: [
      {
        expr: 'new w = old w + rate × miss × x',
        legend: [['miss', 'want − needle'], ['x', 'what came in on this knob\'s wire'], ['rate', 'how big a step you take']],
      },
    ],
    example: '<p>Want +1, needle at 0.4, switch up. The miss is 0.6. With a rate of 0.5 the knob turns by 0.5 × 0.6 × 1 = <b>+0.3</b>.</p>',
    notes: ['The exact slope of the squared error is −2 × miss × x. The panel shows the 2. Most people hide it inside the rate.', 'Its full name is least mean squares, LMS.'],
    seeAlso: ['slope', 'error', 'learning-rule'],
  },

  activation: {
    title: 'Activation function',
    eyebrow: 'Blackboard',
    big: 'Before a board speaks, its needle passes through a switch. If the switch snaps, nobody can learn through it. If it glides, everybody can.',
    diagram(d) {
      d.line(60, 190, 160, 190, { w: 2.6 });
      d.line(160, 190, 160, 70, { w: 2.6 });
      d.line(160, 70, 260, 70, { w: 2.6 });
      d.text(160, 230, 'snaps: slope is 0', { size: 17, color: d.SOFT });
      let p = null;
      for (let k = 0; k <= 24; k++) {
        const z = (k / 24) * 6 - 3, q = [380 + (k / 24) * 200, 130 - Math.tanh(z) * 60];
        if (p) d.line(...p, ...q, { color: d.TEAL, w: 2.6 });
        p = q;
      }
      d.text(480, 230, 'glides: always a slope', { size: 17, color: d.TEAL });
    },
    body: [
      'The snap switch says yes or no. Turn a knob a little and it says exactly the same thing, so the final error does not move. The slope is zero and the learning stops.',
      'The smooth one gives every value in between. A tiny turn makes a tiny change, and that change travels all the way to the final error. Now a knob in the first layer can feel the mistake in the last one.',
      'You can\'t leave the switch out. Boards that only multiply and add, stacked on each other, can still only draw one straight line. The bend is what makes depth worth having.',
    ],
    formulas: [{ expr: 'answer = tanh(needle)', legend: [['tanh', 'a curve that glides from −1 to +1'], ['needle', 'the board\'s total before the switch']] }],
    notes: ['The 1986 paper used a close cousin that glides from 0 to 1, called the sigmoid. Today\'s language models mostly use other smooth or bent curves.'],
    seeAlso: ['blame', 'slope'],
  },

  // ---------- code, and the switches under it ----------
  bits: {
    title: 'Bits',
    eyebrow: 'Blackboard',
    big: 'A bit is one switch: up is 1, down is 0. Put eight in a row and you can write any number from 0 to 255.',
    diagram(d) {
      [128, 64, 32, 16, 8, 4, 2, 1].forEach((v, k) => {
        const x = 95 + k * 64, on = v === 4 || v === 1;
        d.circle(x, 110, 20, on ? { fill: d.TEAL, fillStyle: 'solid' } : {});
        d.text(x, 62, on ? '1' : '0', { size: 24, color: on ? d.TEAL : d.SOFT });
        d.text(x, 165, String(v), { size: 17, color: on ? d.TEAL : d.SOFT });
      });
      d.text(320, 220, '4 + 1 = 5', { size: 24 });
    },
    body: [
      'You already know this trick. In 352, the 3 is worth 3 hundreds and the 5 is worth 5 tens. Each place is worth ten times the one on its right. With switches, each place is worth two times the one on its right.',
      'To read the number, add up the places whose switch is up. For numbers below zero, the first switch is worth −128. If it is up, the number is a minus.',
      'The real switches are called transistors. They have no lever and they are far too small to see. A small voltage pushes them on or off, and that voltage comes from other switches.',
    ],
    example: '<p>00000101 = 4 + 1 = <b>5</b>. 00000110 = 4 + 2 = <b>6</b>. 11111111 = <b>255</b>.</p>',
    seeAlso: ['machine-code', 'adder', 'python'],
  },

  python: {
    title: 'The Python you need',
    eyebrow: 'Blackboard',
    big: 'Five little things. That is all the Python in this film.',
    body: [
      '<b>A name.</b> <code>knob = 20</code> puts 20 in a row of switches and calls it knob. Say <code>knob</code> later and you get 20 back.',
      '<b>A list.</b> <code>knobs = [10, -10, 5]</code> keeps many numbers under one name. <code>knobs[0]</code> is the first one, <code>knobs[1]</code> the second. Python starts counting at 0.',
      '<b>Again and again.</b> <code>for i in range(16):</code> runs the lines below it sixteen times. The first time <code>i</code> is 0, the last time it is 15.',
      '<b>Only if.</b> <code>if needle > 0:</code> runs the lines below it when that is true. <code>else:</code> is for when it isn\'t.',
      '<b>Spaces matter.</b> Lines that belong to a <code>for</code> or an <code>if</code> start four spaces further in. That is how Python knows where they end.',
    ],
    example: '<p><code>=</code> puts a number in a name. <code>==</code> asks if two things are the same. <code>!=</code> asks if they are different.</p>',
    seeAlso: ['bits', 'machine-code'],
  },

  'machine-code': {
    title: 'Machine code',
    eyebrow: 'Blackboard',
    big: 'A chip only knows tiny orders: add these, copy that, jump there. Each order is a pattern of ups and downs.',
    diagram(d) {
      ['your Python', 'small steps', 'the chip\'s orders', 'ups and downs'].forEach((t, k) => {
        d.text(320, 40 + k * 62, t, { size: 21, color: k === 3 ? d.TEAL : d.INK });
        if (k < 3) d.arrow(320, 52 + k * 62, 320, 80 + k * 62);
      });
    },
    h: 260,
    body: [
      'Python is a program itself. It reads your line, breaks it into small steps, and for each step it runs orders the chip knows. Other languages, like C, are translated all the way down before they run.',
      'The pattern on your board is a real one. We gave this same loop to a C compiler for a PC, and <code>add ecx, edx</code> came out as 00000001 11010001. The first half says “add”. The second half says which two numbers.',
      'A phone has a different kind of chip, so it spells “add” with a different pattern. The idea is the same.',
    ],
    notes: ['The short words, like <code>add</code>, are called assembly language. They are the same orders, spelled so people can read them.'],
    seeAlso: ['bits', 'adder', 'python'],
  },

  adder: {
    title: 'How switches add',
    eyebrow: 'Blackboard',
    big: 'To add two switches you need two answers. The last digit: is exactly one of them up? The carry: are both up?',
    diagram(d) {
      d.text(90, 90, 'switch 1', { size: 18 });
      d.text(90, 180, 'switch 2', { size: 18 });
      for (const [y, t] of [[85, 'A'], [185, 'B']]) {
        d.arrow(140, 90, 235, y);
        d.arrow(140, 180, 235, y);
        d.circle(265, y, 26);
        d.text(265, y + 7, t, { size: 22 });
        d.arrow(293, y, 385, 135);
      }
      d.circle(415, 135, 26);
      d.text(415, 142, 'C', { size: 22 });
      d.arrow(443, 135, 500, 135, { color: d.TEAL });
      d.text(555, 141, 'last digit', { size: 18, color: d.TEAL });
      d.text(385, 222, 'B says no: carry the 1', { size: 17, color: d.SOFT });
    },
    body: [
      '“Exactly one is up” is the puzzle that broke the perceptron. Board A says yes unless both are down. Board B says yes unless both are up. Board C says yes when A and B both do. That is the last digit.',
      'The carry comes free. When both switches are up, board B goes dark. That is the signal to put a 1 in the next place.',
      'Put 32 of these side by side, each passing its carry to the next, and you can add numbers in the billions.',
    ],
    example: '<p>0 + 0 = <b>00</b>. 0 + 1 = <b>01</b>. 1 + 0 = <b>01</b>. 1 + 1 = <b>10</b>.</p>',
    notes: ['A chip doesn\'t build these from boards with knobs. It wires a handful of transistors for each yes or no. The logic is the same: “at least one”, “not both”, and then “both of those”.', 'The circuit for one digit is called a half adder. With room for a carry coming in, it is a full adder.'],
    seeAlso: ['xor', 'bits', 'machine-code'],
  },
  slice: {
    title: 'A slice of the land',
    eyebrow: 'Blackboard',
    big: 'Two knobs make a land you can draw. 529 knobs make one you can\'t. So we cut a slice.',
    diagram(d) {
      d.text(140, 40, 'two knobs: the whole land', { size: 18 });
      d.line(60, 190, 220, 190);
      d.line(60, 190, 60, 80);
      d.text(230, 195, 'knob 1', { size: 15, color: d.SOFT });
      d.text(60, 68, 'knob 2', { size: 15, color: d.SOFT });
      d.arrow(300, 135, 380, 135);
      d.text(540, 40, '529 knobs: one slice', { size: 18 });
      d.line(450, 190, 620, 190);
      d.line(450, 190, 450, 80);
      d.text(540, 222, 'some of every knob', { size: 15, color: d.SOFT });
      d.text(450, 68, 'another mix', { size: 15, color: d.SOFT });
    },
    body: [
      'The land in the film is real. It belongs to a small network with 529 knobs, learning the same four letters you taught: T, J, J, T. Your computer works out every point of it.',
      'To draw it, we pick two random mixes of all 529 knobs. Walking right turns every knob a little, in one mix. Walking away from you turns them in the other mix. The height is how wrong the network is there.',
      'People who study big models draw them the same way. It shows you a lot. It also hides 527 other ways to move.',
    ],
    formulas: [{ expr: 'height = √( average of (truth − answer)² )', legend: [['truth', '+1 for a T, −1 for a J'], ['answer', 'what the network said, between −1 and +1']] }],
    seeAlso: ['error', 'slope'],
  },
  ...LESSONS2,
  ...LESSONS3,
  ...LESSONS4,
  ...LESSONS5,
  ...LESSONS6,
  ...LESSONS7,
  ...LESSONS8,
  ...LESSONS9,
};
