// The blackboard pages for chapter 3. Same format as lessons.js. Optional: the film never needs them.
// Numbers marked Tiny come from blame.js and can be checked there.

export const LESSONS3 = {
  notation: {
    chapter: '3',
    title: 'Reading maths',
    eyebrow: 'Blackboard',
    big: 'A formula is a sentence in shorthand. Read it slowly, one sign at a time, and it talks.',
    diagram(d) {
      d.text(320, 70, '∂L / ∂w', { size: 52 });
      d.arrow(262, 84, 170, 134, { color: '#dc2626' });
      d.arrow(372, 84, 470, 134, { color: d.TEAL });
      d.text(160, 164, 'how far “how wrong” moves', { size: 18, color: d.SOFT });
      d.text(484, 164, 'when the knob moves a hair', { size: 18, color: d.SOFT });
    },
    body: [
      'Say it in words: how far does “how wrong” move, when this knob moves a hair? That is a whole line. In shorthand it is ∂L/∂w. The curly ∂ only means “a tiny move of”.',
      'Then the rest reads like a sentence too. ∂L/∂w = x · (p − y) says: this knob\'s share is what came in, times guess minus truth.',
      'Different books pick different letters for the same things. Some write m for the knob, h for the score and ŷ for the guess. The sentence stays the same.',
    ],
    formulas: [
      { expr: '∂L/∂w = −2.1', legend: [['minus', 'the other way: knob up, wrong down'], ['2.1', 'it moves about twice as far as the knob did']] },
      { expr: 'w ← w − 0.1 · ∂L/∂w', legend: [['w', 'the knob'], ['←', 'becomes'], ['0.1', 'how big a step to take'], ['∂L/∂w', 'its slope']] },
    ],
    seeAlso: ['slope', 'chain-rule', 'blame'],
  },

  'chain-rule': {
    chapter: '3',
    title: 'The chain rule',
    eyebrow: 'Blackboard',
    big: 'If one thing pushes a second, and the second pushes a third, multiply the two pushes. That is how much the first one matters to the third.',
    diagram(d) {
      [['foot', '1 push'], ['wheel', '3 turns'], ['road', '6 metres']].forEach(([a, b], k) => {
        const x = 110 + k * 220;
        d.circle(x, 110, 38, { color: d.INK });
        d.text(x, 116, a, { size: 18 });
        d.text(x, 182, b, { size: 15, color: d.SOFT });
      });
      d.arrow(152, 110, 286, 110);
      d.arrow(372, 110, 506, 110);
      d.text(219, 92, '× 3', { size: 20, color: d.TEAL });
      d.text(439, 92, '× 2', { size: 20, color: d.TEAL });
    },
    body: [
      'On the bicycle, one push of the pedal turns the back wheel three times. One turn of the wheel is two metres of road. So one push is worth 3 × 2 = 6 metres.',
      'An AI is the same thing with more parts. A knob changes a neuron. The neuron changes the next one. The last one changes how wrong the answer is. Multiply all the small effects along the way, and you know what the knob does to the answer.',
      'The effects are measured for tiny pushes. When the push is tiny, even a curved thing behaves like a straight one, and multiplying is exact.',
    ],
    formulas: [
      { expr: 'road per push = (road per turn) × (turns per push)', legend: [['road per turn', '2 metres'], ['turns per push', '48 teeth ÷ 16 teeth = 3']] },
      { expr: '∂L/∂w = ∂s/∂w · ∂L/∂s', legend: [['∂s/∂w', 'the first string: how the score s moves with the knob w. 2.35'], ['∂L/∂s', 'the next string: how “how wrong” moves with the score. −0.91'], ['∂L/∂w', 'end to end. −2.1']] },
    ],
    notes: ['If there is more than one path from a knob to the answer, work out each path and add them up.'],
    seeAlso: ['blame', 'backprop'],
  },

  blame: {
    chapter: '3',
    title: 'Blame',
    eyebrow: 'Blackboard',
    big: 'At the very end, blame is simple: what it said, minus what was true.',
    diagram(d) {
      [['Madrid', 0.91, 0], ['Paris', 0.09, 1], ['Berlin', 0.01, 0]].forEach(([w, p, y], k) => {
        const x = 130 + k * 200, b = p - y;
        d.text(x, 216, w, { size: 18 });
        d.line(x - 60, 120, x + 60, 120, { color: d.SOFT });
        if (Math.abs(b) > 0.05) d.arrow(x, 120, x, 120 - b * 70, { color: b > 0 ? '#dc2626' : d.TEAL, w: 3 });
        d.text(x + 44, b > 0 ? 80 : 160, (b > 0 ? '+' : '−') + Math.abs(b).toFixed(2), { size: 17, color: d.SOFT });
      });
    },
    body: [
      'You are in Paris. The model bets 91% on Madrid, 9% on Paris and 1% on Berlin. The truth is 0, 100% and 0.',
      'Take one from the other. Madrid gets +0.91: too loud, turn it down. Paris gets −0.91: too quiet, turn it up. Berlin gets almost nothing.',
      'Why does it come out this clean? The guess is p = eˢ ÷ pie, and how wrong is L = −log p. Put one inside the other: L = −log(eˢ ÷ pie) = −s + log(pie).',
      'Now push the score s up a little. The first part falls by exactly that much: −1. The second part grows by Paris\'s share of the pie: p. Together that is p − 1. For a city that is not the right one, the first part isn\'t there, so it is just p, or p − 0. That is guess minus truth, every time.',
    ],
    formulas: [{ expr: '∂L/∂s = p − y', legend: [['p', 'what it said: 0.09 for Paris'], ['y', 'the truth: 1 for Paris, 0 for the others']] }, { expr: 'slope of a knob = what came in × blame', legend: [['what came in', 'the number that was fed to this knob: 2.35, how far east Paris is'], ['blame', '−0.91 for Paris'], ['slope', '−2.14: turn this knob up and it gets less wrong']] }],
    seeAlso: ['chain-rule', 'backprop'],
  },

  backprop: {
    chapter: '3',
    title: 'Backpropagation',
    eyebrow: 'Blackboard',
    big: 'One trip forward to get the answer. One trip back to share out the blame. Then every knob knows which way to turn.',
    diagram(d) {
      const X = [90, 240, 390, 540];
      X.forEach((x, k) => [70, 120, 170].forEach((y) => {
        d.circle(x, y, 15, { color: d.INK });
        if (k < 3) d.line(x + 16, y, X[k + 1] - 16, y, { color: '#d4d4d8' });
      }));
      d.arrow(90, 34, 540, 34, { color: d.TEAL, w: 3 });
      d.text(315, 24, 'the answer, going forward', { size: 15, color: d.SOFT });
      d.arrow(540, 206, 90, 206, { color: '#dc2626', w: 3 });
      d.text(315, 230, 'the blame, coming back', { size: 15, color: d.SOFT });
    },
    body: [
      'At the end, blame is easy: guess minus truth. A neuron in the middle never sees the truth. So it asks everyone it talked to how much blame they got, and how loudly it spoke to each of them. It multiplies, adds it all up, and that is its own blame.',
      'Do that for the last row, then the row before it, and so on to the start. Nothing is worked out twice. That is why it is so fast: about the price of two extra trips forward, whatever the number of knobs.',
      'In the film, Tiny says “Madrid”. Of its 5,771 knobs, 206 carry half of all the blame and 784 carry none.',
    ],
    formulas: [{ expr: '∂L/∂m = bend · Σ w · ∂L/∂s', legend: [['m', 'what the one in the middle adds up, before its curve'], ['Σ', 'add up, over everyone it talked to'], ['w', 'how loudly it spoke to each one'], ['∂L/∂s', 'the blame each of them already has']] }, { expr: 'my blame = bend × (their blame × how I spoke to them, added up)', legend: [['bend', 'how steep this neuron\'s curve is right now'], ['their blame', 'already worked out, one row later']] }],
    notes: ['Many people found it. Seppo Linnainmaa wrote the general method in 1970, Paul Werbos took it to neural networks from 1974 on, and Rumelhart, Hinton and Williams made it famous in 1986.'],
    seeAlso: ['chain-rule', 'blame', 'winter'],
  },

  winter: {
    chapter: '3',
    title: 'AI winter',
    eyebrow: 'Blackboard',
    big: 'Big promises, small results, and then the money stops. It has happened twice.',
    diagram(d) {
      let was = null;
      for (let k = 0; k <= 60; k++) {
        const u = k / 60, y = 170 - 85 * Math.exp(-(((u - 0.22) / 0.10) ** 2)) - 95 * Math.exp(-(((u - 0.52) / 0.09) ** 2)) - 130 * Math.max(0, (u - 0.78) / 0.22) ** 1.6, x = 60 + u * 520;
        if (was) d.line(...was, x, y, { w: 2.4, color: d.TEAL });
        was = [x, y];
      }
      d.line(60, 190, 590, 190);
      [['1960s', 0.22], ['1974', 0.36], ['1984', 0.52], ['1987', 0.68], ['now', 0.97]].forEach(([w, u]) => d.text(60 + u * 520, 216, w, { size: 15, color: d.SOFT }));
    },
    body: [
      'In 1973 a report for the British government said AI had not delivered what it promised. Most of the research there was shut down. In America, money for big AI projects was cut at about the same time.',
      'In the 1980s companies bought special computers for AI. In 1987 ordinary computers got good enough, and an industry worth half a billion dollars was gone in a year.',
      'For a long time after that, many researchers avoided the word AI. They said “machine learning” or “pattern recognition” instead.',
    ],
    notes: ['The curve is a drawing of the mood, not a measurement.'],
    seeAlso: ['backprop'],
  },
};
