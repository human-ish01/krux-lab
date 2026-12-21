// The blackboard pages for chapter 1. Everyday picture first, then a drawing,
// then the formula with every symbol explained, then the numbers on the board.
// Every number here is exact arithmetic on the rig: 1 notch × 1 switch = 1 µA.

const T1 = ['XXX.', '.X..', '.X..', '.X..'];
const J1 = ['.X..', '.X..', '.X..', 'XX..'];

export const LESSONS = {
  input: {
    title: 'Input',
    eyebrow: 'Chapter 1 · page 1',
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
    eyebrow: 'Chapter 1 · page 2',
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
    eyebrow: 'Chapter 1 · page 3',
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
    eyebrow: 'Chapter 1 · page 4',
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
    eyebrow: 'Chapter 1 · page 5',
    big: 'The bias is a knob with no switch. It always adds the same push, so it moves the point where the answer flips.',
    body: [
      'The bias knob is wired to a fixed +V instead of a switch. Think of it as a seventeenth switch that is always up.',
      'Turn it up and the needle leans right for every picture. Turn it down and it leans left. With two switches you will see it slide the decision line without tilting it.',
      'In the book\'s T and J training the bias is left at zero. With two switches it trains like any other knob.',
    ],
    formulas: [{ expr: 'output = Σ wᵢxᵢ + b', legend: [['b', 'the bias, added every time']] }],
    seeAlso: ['weighted-sum', 'decision-line'],
  },

  'learning-rule': {
    title: 'The perceptron learning rule',
    eyebrow: 'Chapter 1 · page 6',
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
    eyebrow: 'Chapter 1 · page 7',
    big: 'The learning rate is how far each knob turns on a correction. It is a number you choose before training.',
    body: [
      'The book turns every knob by 10 notches. Each correction then moves the needle for that picture by 10 × 16 = 160 µA, because all sixteen pushes change by 10 in the same direction.',
      'Too small, and training takes many corrections. Too large, and the knobs slam to their ends and the machine overreacts to every picture. On this board a knob stops at ±30.',
    ],
    formulas: [{ expr: 'needle change = lr × 16', legend: [['lr', 'learning rate, in notches'], ['16', 'the number of switches']] }],
    seeAlso: ['learning-rule'],
  },

  'decision-line': {
    title: 'The decision line',
    eyebrow: 'Chapter 1 · page 8',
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
    eyebrow: 'Chapter 1 · page 9',
    big: 'Multiply two lists pair by pair and add the results. The answer measures how much the two lists agree.',
    body: [
      'The switches are one list of sixteen numbers. The knobs are another. Multiplying pair by pair and adding is called a dot product. It is exactly what the summing circuit does.',
      'When the lists line up sign for sign, every term is positive and the total is large. When they disagree everywhere, it is large and negative. When they are unrelated, the terms cancel toward zero.',
      'Large language models run this same operation billions of times for every word they write.',
    ],
    formulas: [{ expr: 'x · w = x₁w₁ + x₂w₂ + … + xₙwₙ' }],
    example: '<p>After training on one T, the knobs are 10 × the T. Show that T: all 16 signs agree, 16 × 10 = <b>+160</b>. Show the book\'s first J: it agrees with the T on 13 dots and disagrees on 3, so (13 − 3) × 10 = <b>+100</b>.</p>',
    seeAlso: ['signs', 'neuron'],
  },

  inference: {
    title: 'Training and inference',
    eyebrow: 'Chapter 1 · page 10',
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
    eyebrow: 'Chapter 1 · page 11',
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
    eyebrow: 'Chapter 1 · page 12',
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
      'One difference from a real neuron: a brain cell fires or it does not, while our needle can stop anywhere. Later chapters add one small piece of maths for that.',
    ],
    formulas: [{ expr: 'output = w₁x₁ + … + w₁₆x₁₆ + b' }],
    seeAlso: ['weighted-sum', 'layer'],
  },
};
