// The blackboard pages for chapter 4. Same format as lessons.js. Optional: the film never needs them.
// Numbers about Baarle come from tools/folds and border.js.

export const LESSONS4 = {
  relu: {
    chapter: '4',
    title: 'ReLU',
    eyebrow: 'Blackboard',
    big: 'If it is under zero, make it zero. If not, leave it alone. That is the whole thing.',
    diagram(d) {
      d.line(90, 190, 560, 190);
      d.line(320, 40, 320, 215, { color: '#d4d4d8' });
      d.line(110, 190, 320, 190, { color: d.TEAL, w: 4 });
      d.line(320, 190, 500, 60, { color: d.TEAL, w: 4 });
      d.text(206, 172, 'under zero: flat', { size: 17, color: d.SOFT });
      d.text(548, 116, 'above: as it was', { size: 17, color: d.SOFT });
      d.text(320, 236, 'the fold is here', { size: 17, color: '#dc2626' });
    },
    body: [
      'One neuron tips the sheet and lifts it: m·x + b. Alone, that is flat for ever, and a hundred of those in a row are still flat. So after every tip there is one small bend. The simplest bend anybody uses is max(0, h).',
      'The place where it folds is where m·x + b is exactly zero. Turning the knobs moves the fold.',
      'The bend also decides who gets blame. On the slope, the blame passes straight through. On the flat part it stops: a slope of zero, so a blame of zero.',
      'The biggest models today round off the corner a little, and multiply two of these together. The job is the same: something between the rows must not be straight.',
    ],
    formulas: [{ expr: 'max(0, m·x + b)', legend: [['m', 'which way the sheet leans, and how steeply'], ['x', 'where you are: two numbers on the map, thousands in a big AI'], ['b', 'how high the sheet sits'], ['max(0, …)', 'whichever is bigger: the sheet, or the table']] }],
    notes: ['Kunihiko Fukushima used it in 1969. In 2012 a well-known paper trained the same small network with this bend and with a smooth one, tanh. This one got there six times faster.'],
    seeAlso: ['deep', 'dead-relu', 'backprop'],
  },

  deep: {
    chapter: '4',
    title: 'Deep learning',
    eyebrow: 'Blackboard',
    big: 'Fold the sheet. Then fold what you got. A network with several rows of folds is called deep.',
    diagram(d) {
      const X = [100, 230, 360, 490];
      X.forEach((x, k) => {
        [60, 95, 130, 165].forEach((y) => d.circle(x, y, 11, { color: d.INK }));
        if (k < 3) [60, 95, 130, 165].forEach((y) => d.line(x + 12, y, X[k + 1] - 12, y, { color: '#d4d4d8' }));
        d.text(x, 210, ['244', '1,077', '3,588', '10,440'][k], { size: 20, color: d.TEAL });
      });
      d.arrow(502, 112, 580, 112, { color: '#dc2626' });
      d.text(320, 238, 'flat pieces in the map, after each row', { size: 15, color: d.SOFT });
    },
    body: [
      'One row of folds draws straight lines across the paper. A second row folds the folded sheet, so its lines break wherever they cross an old fold. A few folds late in the network cut every piece that came before.',
      'We counted. With 128 folds in one row, the map of Baarle has about 3,124 flat pieces and gets 93.8% of the town right. With the same 128 folds in four rows of 32, it has at least 10,440 and gets 98.4%.',
      'The last row still only makes one straight cut. Everything before it is folding, so that one straight cut lands in the right place.',
      'In theory folding again and again doubles the pieces each time. Real networks learn far fewer than that. Depth gives you the chance, not the promise.',
    ],
    formulas: [{ expr: 'fold(fold(fold(fold(x))))', legend: [['x', 'what goes in'], ['fold', 'one row: tip, lift, and max(0, …)'], ['inside out', 'the one nearest x happens first']] }, { expr: 'x + fold(x)', legend: [['x', 'what the floor was given'], ['+', 'keep it'], ['fold(x)', 'and add what this floor found. This is how networks got from about 20 rows to 152']] }],
    notes: ['In 1989 George Cybenko proved that one row is enough for any shape, if it may be as wide as it likes. He used a smooth bend. The proof does not say how wide, and does not say training will find it. One reader of the same book did solve this map with one row of 1,000, using a way to train that needs far more memory.', 'The networks on the table were trained 40,000 steps each, with the same method. We tried two or three step sizes for each and show the best.'],
    seeAlso: ['relu', 'dead-relu', 'backprop'],
  },

  'dead-relu': {
    chapter: '4',
    title: 'Dead folds',
    eyebrow: 'Blackboard',
    big: 'If the whole sheet lies on the table, it is flat everywhere. No slope, no blame, no way back.',
    diagram(d) {
      d.line(80, 170, 560, 170);
      d.line(150, 168, 490, 168, { color: '#dc2626', w: 5 });
      d.text(320, 146, 'flat everywhere', { size: 18, color: d.SOFT });
      d.line(150, 230, 490, 190, { color: '#d4d4d8', w: 2 });
      d.text(320, 246, 'where it would have been: all of it under the table', { size: 15, color: d.SOFT });
    },
    body: [
      'Training only moves a knob that gets blame, and blame is multiplied by the slope of the bend. If a neuron says zero for every place on the map, its slope is zero everywhere, and nothing will ever pull it back up.',
      'We started a network with three folds 1,000 times, each time from different random knobs, and trained it for 600 steps. In 454 of them at least one fold ended up dead. In 228 it did no better than always saying “Netherlands”.',
      'With many folds it hardly matters. In the best map of this chapter, 20 of the 128 never fire anywhere in town.',
    ],
    formulas: [{ expr: 'blame before = blame after × 0', legend: [['blame after', 'whatever comes back from the next row'], ['0', 'the slope of the flat part']] }],
    notes: ['One common cure is to let the flat part slope down a tiny bit, so that some blame always gets through.'],
    seeAlso: ['relu', 'backprop'],
  },
};
