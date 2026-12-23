// The blackboard pages for chapter 2. Same format as lessons.js. Optional: the film never needs them.
// Numbers marked Llama are the book's; numbers marked Tiny come from tiny.js and can be checked there.

const curve = (d, f, x0, x1, X, Y, o = {}) => {
  let was = null;
  for (let k = 0; k <= 40; k++) {
    const x = x0 + ((x1 - x0) * k) / 40, p = [X(x), Y(f(x))];
    if (was) d.line(...was, ...p, { w: 2, ...o });
    was = p;
  }
};

export const LESSONS2 = {
  bets: {
    chapter: '2',
    title: 'Bets, not answers',
    eyebrow: 'Blackboard',
    big: 'A language model gives every word it knows a share of the bet. The shares always add up to 1.',
    diagram(d) {
      [['Paris', 0.39], ['a', 0.084], ['the', 0.07], ['one', 0.031], ['also', 0.031]].forEach(([w, p], k) => {
        const x = 130 + k * 100, h = p * 380;
        d.rect(x - 26, 190 - h, 52, h, { fill: k ? '#d4d4d8' : d.TEAL, fillStyle: 'hachure' });
        d.text(x, 216, w, { size: 18 });
        d.text(x, 180 - h, `${(p * 100).toFixed(p > 0.1 ? 0 : 1)}%`, { size: 15, color: d.SOFT });
      });
    },
    body: [
      'Inside, the model gives each word a plain score. It can be any number. Then the scores are turned into shares: raise e to each score, and divide by the total. Big scores get most of the bet, small scores get almost nothing, and everything adds up to 1.',
      'Then one word is picked, usually from the top of the list. That word is added to the text, and the whole thing starts again.',
    ],
    formulas: [{ expr: 'share = e^score ÷ (sum of e^score over all words)', legend: [['score', 'what the network says for this word'], ['e', 'about 2.718']] }],
    notes: ['The recipe is called softmax. The numbers above are Llama 3.2 1B after “The capital of France is”, as the book prints them.'],
    seeAlso: ['loss'],
  },

  loss: {
    chapter: '2',
    title: 'Loss',
    eyebrow: 'Blackboard',
    big: 'One number for how wrong the model was. Small when it bet big on the right word. Huge when it was sure and wrong.',
    diagram(d) {
      const X = (p) => 90 + p * 460, Y = (l) => 200 - l * 34;
      d.line(90, 200, 570, 200);
      d.line(90, 200, 90, 24);
      curve(d, (p) => -Math.log(p), 0.008, 1, X, Y, { color: d.TEAL });
      curve(d, (p) => 1 - p, 0, 1, X, Y, { color: '#a1a1aa' });
      d.text(330, 230, 'share of the bet on the right word', { size: 16, color: d.SOFT });
      d.text(210, 60, '−log(share)', { size: 18, color: d.TEAL });
      d.text(180, 190, '1 − share', { size: 16, color: d.SOFT });
      d.circle(X(0.39), Y(0.94), 6, { fill: d.TEAL, fillStyle: 'solid' });
      d.text(X(0.39) + 58, Y(0.94) - 10, '39% → 0.94', { size: 16 });
    },
    body: [
      'You could just take 1 minus the share. It works, but it is too polite. Being 1% sure of the right word costs 0.99, and being 10% sure costs 0.90. Almost the same.',
      'The log is not polite. At 10% it says 2.3. At 1% it says 4.6. At a tenth of a percent it says 6.9. The surer you were of the wrong thing, the louder it gets, and that gives a much better push downhill.',
    ],
    formulas: [{ expr: 'loss = −log(share of the right word)', legend: [['log', 'the natural log. In Python it is just log'], ['share', 'from 0 to 1']] }],
    example: '<p>Paris at <b>39%</b>: −log(0.39) = <b>0.94</b>. Paris at 99%: <b>0.01</b>.</p>',
    exampleTag: 'Llama',
    notes: ['Its full name is cross-entropy loss. Over many words, you take the average.'],
    seeAlso: ['bets', 'gradient'],
  },

  gradient: {
    chapter: '2',
    title: 'Gradient',
    eyebrow: 'Blackboard',
    big: 'One slope for every knob, all in one list. Together they are an arrow that shows the steepest way.',
    diagram(d) {
      d.circle(180, 170, 8, { fill: d.INK, fillStyle: 'solid' });
      d.arrow(180, 170, 380, 170, { color: '#dc2626', label: 'east slope', ly: 194 });
      d.arrow(180, 170, 180, 60, { color: '#2563eb' });
      d.text(120, 110, 'north slope', { size: 16, color: '#2563eb' });
      d.arrow(180, 170, 380, 60, { color: d.TEAL });
      d.text(420, 52, 'both', { size: 18, color: d.TEAL });
      d.line(380, 170, 380, 60, { color: '#d4d4d8' });
      d.line(180, 60, 380, 60, { color: '#d4d4d8' });
    },
    body: [
      'Stand on the hill. Nudge a little bit east and see how much the height changes. That is the east slope. Do the same for north. Two numbers. Put them together and they make one arrow.',
      'Tiny has 5,771 knobs, so its arrow has 5,771 numbers. You can\'t draw it, but it is the same idea.',
    ],
    formulas: [{ expr: 'slope of one knob = (loss after a nudge − loss before) ÷ nudge', legend: [['nudge', 'something tiny, like 0.01']] }],
    notes: ['Strictly, the gradient points straight uphill. We want down, so we walk the opposite way. That is the minus sign in the code.'],
    seeAlso: ['gradient-descent', 'loss'],
  },

  'gradient-descent': {
    chapter: '2',
    title: 'Gradient descent',
    eyebrow: 'Blackboard',
    big: 'Feel the slope. Take a small step down. Repeat.',
    diagram(d) {
      const X = (x) => 320 + x * 80, Y = (y) => 200 - y * 17;
      curve(d, (x) => x * x, -3, 3, X, Y);
      let x = -2.7, was = null;
      for (let k = 0; k < 7; k++) {
        const p = [X(x), Y(x * x) - 7];
        d.circle(...p, 6, { fill: d.TEAL, fillStyle: 'solid', color: d.TEAL });
        if (was) d.line(...was, ...p, { color: d.TEAL });
        was = p;
        x -= 0.2 * 2 * x;
      }
      d.text(320, 228, 'steps get shorter as the ground gets flatter', { size: 16, color: d.SOFT });
    },
    body: [
      'Every knob moves at the same time, each by its own slope. A steep knob moves a lot. A flat one hardly moves.',
      'Nearly every AI you have used was trained this way: ChatGPT, Claude, Gemini, and the thing that sorts your photos. They use smarter versions of the step, but the idea is this one.',
    ],
    formulas: [{ expr: 'knob = knob − step size × slope', legend: [['step size', 'how far to walk. Also called the learning rate'], ['slope', 'how the loss changes when this knob goes up']] }],
    example: '<p>Tiny, one sentence, all 5,771 knobs: Paris goes from <b>39%</b> to over <b>98%</b> in <b>15</b> steps. The knob that moved most moved by 0.12.</p>',
    exampleTag: 'Tiny',
    seeAlso: ['gradient', 'step-size'],
  },

  training: {
    chapter: '2',
    title: 'Training',
    eyebrow: 'Blackboard',
    big: 'Training is the walk downhill. It is the only time the knobs move.',
    diagram(d) {
      const X = (x) => 320 + x * 90, Y = (y) => 190 - y * 19;
      curve(d, (x) => x * x, -2.8, 2.8, X, Y);
      [-2.6, -1.9, -1.3, -0.8, -0.4, 0].forEach((x) => d.circle(X(x), Y(x * x) - 8, 6, { fill: d.TEAL, fillStyle: 'solid', color: d.TEAL }));
      d.text(320, 226, 'every step moves every knob', { size: 17, color: d.SOFT });
    },
    body: [
      'Show it some text. Measure how wrong it was. Find the slope for every knob. Move them all a little. Then do it again, for weeks, on thousands of chips.',
      'The biggest Llama 3 has 405 billion knobs, and its plan had 1,200,000 steps. Multiply them: about 486,000,000,000,000,000 small moves.',
    ],
    seeAlso: ['gradient-descent', 'inference'],
  },

  inference: {
    chapter: '2',
    title: 'Inference',
    eyebrow: 'Blackboard',
    big: 'Inference is using the finished thing. The knobs are locked.',
    diagram(d) {
      d.text(120, 120, 'your words', { size: 20 });
      d.line(190, 114, 252, 114, { color: d.TEAL });
      d.rect(258, 66, 124, 96, { fill: '#d4d4d8', fillStyle: 'hachure' });
      d.text(320, 186, 'locked knobs', { size: 17, color: d.SOFT });
      d.line(388, 114, 450, 114, { color: d.TEAL });
      d.text(520, 120, 'next word', { size: 20 });
    },
    body: [
      'Your words go in at one end, they pass the knobs once, and bets for the next word come out. Then again for the word after that. No slope, no step, nothing is learned.',
      'So how does it remember what you said a minute ago? The whole chat is read again each time. A company can use old chats to train its next model, but that is a new walk.',
    ],
    seeAlso: ['training'],
  },

  'step-size': {
    chapter: '2',
    title: 'Step size',
    eyebrow: 'Blackboard',
    big: 'Too small and you never arrive. Too big and you jump right over the valley.',
    diagram(d) {
      [[0.04, 'too small', 6], [0.42, 'just right', 5], [1.04, 'too big', 6]].forEach(([rate, name, n], k) => {
        const X = (x) => 120 + k * 200 + x * 26, Y = (y) => 180 - y * 13;
        curve(d, (x) => x * x, -3.1, 3.1, X, Y);
        let x = -2.6, was = null;
        for (let j = 0; j < n && Math.abs(x) < 3.2; j++) {
          const p = [X(x), Y(x * x) - 5];
          d.circle(...p, 4, { fill: d.TEAL, fillStyle: 'solid', color: d.TEAL });
          if (was) d.line(...was, ...p, { color: d.TEAL });
          was = p;
          x -= rate * 2 * x;
        }
        d.text(120 + k * 200, 214, name, { size: 17 });
      });
    },
    body: [
      'The slope only tells you about the ground right under your foot. Take a huge step and you land somewhere it said nothing about.',
      'People who train big models spend a lot of time on this one number. Usually they start with bigger steps and make them smaller near the end.',
    ],
    formulas: [{ expr: 'move = step size × slope', legend: [['step size', 'also called the learning rate']] }],
    seeAlso: ['gradient-descent'],
  },

  wormhole: {
    chapter: '2',
    title: 'The wormhole',
    eyebrow: 'Blackboard',
    big: 'On the picture, a hole opens. In truth, the model walked off the picture.',
    diagram(d) {
      d.line(70, 170, 330, 170);
      d.line(70, 170, 170, 80);
      d.line(170, 80, 430, 80);
      d.line(330, 170, 430, 80);
      d.text(250, 200, 'the slice you can see', { size: 16, color: d.SOFT });
      d.circle(250, 125, 7, { fill: d.INK, fillStyle: 'solid' });
      d.arrow(250, 125, 520, 40, { color: d.TEAL });
      d.text(560, 36, 'the way it went', { size: 17, color: d.TEAL });
      d.line(520, 40, 520, 150, { color: '#d4d4d8' });
    },
    body: [
      'The picture uses two directions. Tiny moves in 5,771. When it steps downhill, almost none of that step lies inside the picture. It goes off sideways, in directions we did not draw.',
      'After each step we cut the picture again, through the place where Tiny is now. The new picture has a hole there. Nothing in the land changed. We are looking at a different slice of it.',
      'The old hole stays where it was, because that spot is still a good one. There are many good spots. For a big model, you are never far from one of them.',
    ],
    notes: ['Every frame of that scene is computed from Tiny\'s real knobs. The two directions were picked at random, and then we chose a pair where the hole is easy to see.'],
    seeAlso: ['slice', 'every-door'],
  },

  'every-door': {
    chapter: '2',
    title: 'Why more knobs helps',
    eyebrow: 'Blackboard',
    big: 'A real trap needs every direction to go up at the same time. The more directions, the harder that is.',
    diagram(d) {
      const X = (n) => 90 + n * 23, Y = (p) => 200 - p * 300;
      d.line(90, 200, 570, 200);
      d.line(90, 200, 90, 40);
      for (let n = 1; n <= 20; n++) {
        const p = 0.5 ** n;
        d.rect(X(n) - 7, Y(p), 14, Math.max(1, 200 - Y(p)), { fill: d.TEAL });
      }
      d.text(330, 228, 'number of doors, 1 to 20', { size: 16, color: d.SOFT });
      d.text(230, 60, 'chance that all are shut', { size: 17 });
    },
    body: [
      'The coins are only a picture. Real directions are not fair coins, and they depend on each other. So we also tried it for real.',
      'We took networks of different sizes, started each one 200 times from a random place, and let every knob go downhill. With 23 knobs, 30% got to the bottom. With 49 knobs, 70%. With 193, 88%. From about 500 on it stayed near 90%.',
      'So more knobs did not add traps. But it was never perfect either. A few runs still got stuck, whatever the size.',
    ],
    formulas: [{ expr: 'trapped = 0.5 × 0.5 × 0.5 … once for each door', legend: [['0.5', 'the chance that one door is shut']] }],
    notes: ['The nets were small ones like the 529-knob net in the film, learning the same four letters.'],
    seeAlso: ['wormhole', 'gradient-descent'],
  },
};
