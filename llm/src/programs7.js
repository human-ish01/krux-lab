// The Python in chapter 7. Same fields as programs.js: coder.js explains them.
//
//   notes     every floor adds a note      chords   how many chords fit on 2,304 lamps
//   read      how strong is an idea        pain     copy well, and use few
//   untangle  lamps in, one idea out, and back

const near = (a, b, tol = 1e-3) => typeof a === 'number' && Math.abs(a - b) <= tol;
const list = (v) => (Array.isArray(v) ? v : []);

export const CODE7 = {
  notes: {
    id: 'c7-notes',
    start: 'x = 2.0\nnotes = [0.5, -1.5, 3.0]\n\nfor note in notes:\n    x = x ___ note',
    answer: 'x = 2.0\nnotes = [0.5, -1.5, 3.0]\n\nfor note in notes:\n    x = x + note',
    chips: ['+', '*', '-'],
    look: 'Nobody erases the card. What does each floor do with its note?',
    try: 'It adds it: <code>+</code>',
    why: 'Each floor adds its note to what came up. Nothing is thrown away, so the first number is still in there.',
    watch: ['x', 'note'],
    check({ v }) {
      if (near(v.x, 4)) return true;
      if (near(v.x, -4.5)) return 'Multiplying? Then one zero on any floor would wipe the whole card. Notes are added.';
      if (near(v.x, 0)) return 'Taking away turns every note upside down.';
      return 'Not quite. Three floors, three notes, all added to 2.';
    },
    won: () => '2 + 0.5 − 1.5 + 3 = 4. A 26-floor machine is this loop, 26 times.',
  },

  chords: {
    id: 'c7-chords',
    start: 'def chords(n):\n    return n * (n - 1) * (n - 2) // ___\n\npiano = chords(12)\nwall = chords(2304)',
    answer: 'def chords(n):\n    return n * (n - 1) * (n - 2) // 6\n\npiano = chords(12)\nwall = chords(2304)',
    chips: ['6', '3', '1'],
    look: 'C-E-G and G-E-C are the same chord. In how many orders can you press three keys?',
    try: 'Three keys, six orders: <code>6</code>',
    why: '3 × 2 × 1 = 6 orders for the same three keys. So we counted every chord six times, and divide by 6.',
    watch: ['piano', 'wall'],
    check({ v }) {
      if (v.piano === 220) return true;
      if (v.piano === 1320) return '1,320 counts C-E-G and G-E-C as different chords. Same keys, same sound.';
      if (v.piano === 440) return 'Close. Three keys can be pressed in more than 3 orders. Count them.';
      return 'Not quite. Your fingers said 220 for twelve keys.';
    },
    won: () => 'A piano: 220. The wall: 2,035,778,304. Two billion chords from 2,304 lamps.',
  },

  read: {
    id: 'c7-read',
    start: 'lamps = [0.9, 0.2, -0.5]\ndoubt = [0.7, 0.1, -0.7]\n\nstrength = 0\nfor i in range(3):\n    strength = strength + lamps[i] * ___',
    answer: 'lamps = [0.9, 0.2, -0.5]\ndoubt = [0.7, 0.1, -0.7]\n\nstrength = 0\nfor i in range(3):\n    strength = strength + lamps[i] * doubt[i]',
    chips: ['doubt[i]', 'doubt', 'lamps[i]'],
    look: 'Every lamp is multiplied by how much it belongs to the chord.',
    try: 'The same position in the other list: <code>doubt[i]</code>',
    why: 'Lamp times its place in the chord, added up. It\'s the needle from the very first machine, again.',
    watch: ['i', 'strength'],
    check({ v }) {
      if (near(v.strength, 1.0)) return true;
      if (near(v.strength, 1.1)) return 'That multiplies the lamps by themselves. The chord never got a say.';
      return 'Not quite. One number from the lamps, one from the chord, multiplied.';
    },
    won: () => 'The doubt is on: 1.0. One number, read from three lamps.',
  },

  pain: {
    id: 'c7-pain',
    start: 'def pain(lost, used):\n    return lost + 0.1 * ___\n\nmessy = pain(0.00, 6)   # perfect copy, six ideas\nneat = pain(0.00, 2)    # perfect copy, two ideas\nlazy = pain(0.26, 1)    # bad copy, one idea',
    answer: 'def pain(lost, used):\n    return lost + 0.1 * used\n\nmessy = pain(0.00, 6)   # perfect copy, six ideas\nneat = pain(0.00, 2)    # perfect copy, two ideas\nlazy = pain(0.26, 1)    # bad copy, one idea',
    chips: ['used', 'lost', '0'],
    look: 'Two rules: copy well, and use few. Which one is missing?',
    try: 'Pay a little for every idea: <code>used</code>',
    why: 'Now every idea costs 0.1. A perfect copy with six ideas loses to a perfect copy with two.',
    watch: ['messy', 'neat', 'lazy'],
    check({ v }) {
      if (near(v.messy, 0.6) && near(v.neat, 0.2) && near(v.lazy, 0.36)) return true;
      if (near(v.messy, 0) && near(v.neat, 0)) return 'Messy and neat hurt the same. Then why would it ever use fewer?';
      return 'Not quite. The second part should grow with every idea it uses.';
    },
    won: () => 'Neat wins: 0.2. Messy 0.6, lazy 0.36. That\'s your own two sliders, in numbers.',
  },

  untangle: {
    id: 'c7-untangle',
    start: 'lamps = [0.8, 0.6]\nnames = ["a joke", "a doubt", "a cat"]\nchords = [[-0.6, 0.8], [0.8, 0.6], [0.0, -1.0]]\n\non = []\nfor c in chords:\n    on.append(lamps[0] * c[0] + lamps[1] * c[1])\n\nbest = on.index(___(on))\nidea = names[best]\nback = [on[best] * n for n in chords[best]]',
    answer: 'lamps = [0.8, 0.6]\nnames = ["a joke", "a doubt", "a cat"]\nchords = [[-0.6, 0.8], [0.8, 0.6], [0.0, -1.0]]\n\non = []\nfor c in chords:\n    on.append(lamps[0] * c[0] + lamps[1] * c[1])\n\nbest = on.index(max(on))\nidea = names[best]\nback = [on[best] * n for n in chords[best]]',
    chips: ['max', 'min', 'sum'],
    look: 'Use as few ideas as possible. Keep just one. Which one?',
    try: 'The strongest: <code>max</code>',
    why: 'Read every chord, keep the strongest, switch the rest off, and rebuild the lamps from it. That\'s a small sparse autoencoder at work.',
    watch: ['on', 'idea', 'back'],
    check({ v }) {
      const b = list(v.back);
      if (v.idea === 'a doubt' && near(b[0], 0.8) && near(b[1], 0.6)) return true;
      if (v.idea === 'a cat') return 'That keeps the weakest. It says “a cat”, and the copy is nothing like the lamps.';
      return 'Not quite. Pick the strongest one from the list.';
    },
    won: () => 'Two lamps, and it says: a doubt. Rebuilt: 0.8 and 0.6. Nothing lost.',
  },
};
