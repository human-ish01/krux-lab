// The blackboard pages for chapter 5. Same format as lessons.js. Optional: the film never needs them.

export const LESSONS5 = {
  convolution: {
    chapter: '5',
    title: 'Convolution',
    eyebrow: 'Blackboard',
    big: 'One small set of knobs, used again at every spot of the photo.',
    diagram(d) {
      for (let r = 0; r < 5; r++) for (let c = 0; c < 8; c++) d.rect(60 + c * 30, 60 + r * 30, 28, 28, { color: '#a1a1aa', fill: c > 4 && r > 0 ? '#d4d4d8' : '#52525b', fillStyle: 'solid' });
      d.rect(148, 88, 92, 92, { color: d.TEAL, w: 4 });
      d.text(180, 236, 'the photo, and the slide on it', { size: 16, color: d.SOFT });
      d.arrow(330, 132, 400, 132);
      for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) d.rect(430 + c * 26, 92 + r * 26, 24, 24, { color: '#a1a1aa', fill: c === 3 || c === 4 ? d.TEAL : '#e4e4e7', fillStyle: 'solid' });
      d.text(508, 236, 'what it said at every stop', { size: 16, color: d.SOFT });
    },
    body: [
      'Put a small window of knobs on one corner of the photo. Multiply each knob by the dot under it, add everything up, and write the answer down. Move over, and do it again with the same knobs.',
      'Because the knobs are the same everywhere, it learns a thing once and finds it anywhere. And there are few of them: 364 for one slide of AlexNet\'s first row, however big the photo is.',
      'AlexNet has 64 of these in the first row, each 11 by 11 dots and 3 colours, moving 4 dots at a time. Then 192, 384, 256 and 256 more, sliding over the answers of the row before.',
    ],
    formulas: [{ expr: 'h(x, y) = max(0, Σ w(i, j) · p(x+i, y+j) + b)', legend: [['p', 'the photo'], ['w', 'the knobs on the slide'], ['x, y', 'where the slide stands'], ['i, j', 'which hole of the slide'], ['b', 'one more knob, added at the end: the bias']] }],
    notes: ['The film leaves out b on the wall, to keep the line short. Mathematicians flip the slide over before they call it a convolution. Everybody in AI skips the flip and uses the name anyway: the knobs are learned, so it makes no difference.', 'The original network ran on two cards and had 96 windows in the first row, 48 on each. This film runs Krizhevsky\'s later one-card version, with 64, trained again by the PyTorch team on the same photos.'],
    seeAlso: ['relu', 'embedding'],
  },

  embedding: {
    chapter: '5',
    title: 'Embedding',
    eyebrow: 'Blackboard',
    big: 'A list of numbers that says where a thing lives, so that alike things live close together.',
    diagram(d) {
      [[150, 90, 'cat'], [196, 122, 'kitten'], [128, 146, 'lynx'], [452, 96, 'boat'], [500, 134, 'ship'], [300, 196, 'elephant']].forEach(([x, y, t]) => { d.circle(x, y, 7, { color: d.TEAL, fill: d.TEAL, fillStyle: 'solid' }); d.text(x, y - 14, t, { size: 17 }); });
      d.line(150, 90, 196, 122, { color: '#dc2626', w: 3 });
      d.text(320, 240, 'close means alike', { size: 16, color: d.SOFT });
    },
    body: [
      'Just before the last cut, AlexNet has turned a photo into 4,096 numbers. Think of them as an address. Nobody told the network that two different elephants should get nearly the same address. It came out that way, because the last cut has to put them on the same side.',
      'So you can ask how alike two photos are by measuring how far apart their addresses are. Search by photo, face unlock and “more like this” all work this way.',
    ],
    formulas: [{ expr: 'd = √( Σ (a − b)² )', legend: [['a, b', 'the two lists of numbers'], ['(a − b)²', 'the gap between them, squared, one pair at a time'], ['Σ', 'over all of them'], ['√', 'and back to a normal distance. With two numbers this is Pythagoras']] }],
    notes: ['The hall of photos can only show three directions, and the real addresses have 4,096. The film lays them out so that close neighbours stay close. The distances and the closest photos are always measured on the full lists.'],
    seeAlso: ['convolution'],
  },
};
