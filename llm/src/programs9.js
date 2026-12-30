// The Python in chapter 9. Same fields as programs.js: coder.js explains them.
//
//   mess   some picture, some static       clean  take the guess away
//   home   the average points home         dice   put a little static back
//   push   lean on the word                draw   the whole machine, from static to a picture

const near = (a, b, tol = 2e-3) => typeof a === 'number' && Math.abs(a - b) <= tol;
const list = (v) => (Array.isArray(v) ? v : []);
const same = (a, b, tol) => list(a).length === b.length && b.every((x, i) => near(a[i], x, tol));

export const CODE9 = {
  mess: {
    id: 'c9-mess',
    start: 'from math import sqrt\n\npicture = [0.9, 0.8, -0.7]\nstatic = [-1.2, 0.3, 0.6]   # dice rolls\nkeep = 0.25\n\nmessy = []\nfor p, s in zip(picture, static):\n    messy.append(sqrt(keep) * p + sqrt(___) * s)',
    answer: 'from math import sqrt\n\npicture = [0.9, 0.8, -0.7]\nstatic = [-1.2, 0.3, 0.6]   # dice rolls\nkeep = 0.25\n\nmessy = []\nfor p, s in zip(picture, static):\n    messy.append(sqrt(keep) * p + sqrt(1 - keep) * s)',
    chips: ['1 - keep', 'keep', '1'],
    look: 'If a quarter stays picture, how much is left for static?',
    try: 'The rest: <code>1 - keep</code>',
    why: 'Picture and static share one whole. More of one means less of the other.',
    watch: ['messy'],
    check({ v }) {
      if (same(v.messy, [-0.589, 0.660, 0.170], 0.002)) return true;
      if (same(v.messy, [-0.15, 0.55, -0.05], 0.002)) return 'A quarter picture, a quarter static. Where\'s the other half?';
      return 'Not quite. Together they should make one whole.';
    },
    won: () => 'Look at the first dot: 0.9 was nearly white. Now it\'s −0.59, quite dark.',
  },
  clean: {
    id: 'c9-clean',
    start: 'messy = [-0.589, 0.660, 0.170]\nguess = [-1.2, 0.3, 0.6]    # its guess of the static\n\nclean = []\nfor m, g in zip(messy, guess):\n    clean.append((m ___ 0.866 * g) / 0.5)',
    answer: 'messy = [-0.589, 0.660, 0.170]\nguess = [-1.2, 0.3, 0.6]    # its guess of the static\n\nclean = []\nfor m, g in zip(messy, guess):\n    clean.append((m - 0.866 * g) / 0.5)',
    chips: ['-', '+', '*'],
    look: 'You added static to make the mess. How do you get rid of it?',
    try: 'Take it away: <code>-</code>',
    why: 'Same line as before, solved for the picture. A right guess of the static is a right guess of the picture.',
    watch: ['clean'],
    check({ v }) {
      if (same(v.clean, [0.9, 0.8, -0.7], 0.01)) return true;
      return 'That\'s even messier than before.';
    },
    won: () => '0.9, 0.8, −0.7. The picture is back. It never saw it. It only knew the static.',
  },
  home: {
    id: 'c9-home',
    start: '# five walks ended on this spot\n# this is where each one came from\nfrom_x = [4, 1, 2, 5, 3]\nfrom_y = [1, 0, 4, 3, 2]\n\nhome = [sum(from_x) / 5,\n        ___ / 5]',
    answer: '# five walks ended on this spot\n# this is where each one came from\nfrom_x = [4, 1, 2, 5, 3]\nfrom_y = [1, 0, 4, 3, 2]\n\nhome = [sum(from_x) / 5,\n        sum(from_y) / 5]',
    chips: ['sum(from_y)', 'max(from_y)', 'sum(from_x)'],
    look: 'Average the other direction too.',
    try: 'Add them up: <code>sum(from_y)</code>',
    why: 'One walk tells you nothing. All of them together point somewhere.',
    watch: ['home'],
    check({ v }) {
      if (same(v.home, [3, 2])) return true;
      if (near(list(v.home)[1], 0.8)) return 'That only listens to one walk, the furthest one.';
      return 'Close. But a dot has two directions, and you used the same one twice.';
    },
    won: () => 'Three right, two up. That\'s the arrow for this spot.',
  },
  dice: {
    id: 'c9-dice',
    start: 'x = 2.0          # a dot, far from home\nhome = 0.0\nrolls = [0.9, -0.4, 1.1, -0.7]\n\nfor roll in rolls:\n    x = x - 0.5 * (x - home)   # clean a bit\n    x = x ___ 0.2 * roll       # and shake it',
    answer: 'x = 2.0          # a dot, far from home\nhome = 0.0\nrolls = [0.9, -0.4, 1.1, -0.7]\n\nfor roll in rolls:\n    x = x - 0.5 * (x - home)   # clean a bit\n    x = x + 0.2 * roll         # and shake it',
    chips: ['+', '*', '/'],
    look: 'A little static goes on top.',
    try: 'Put it on top: <code>+</code>',
    why: 'Half the way home, then a small shake. Every dot ends somewhere else, but none of them far from home.',
    watch: ['x'],
    check({ v }) {
      if (near(v.x, 0.0975)) return true;
      if (typeof v.x === 'number' && Math.abs(v.x) < 0.01) return 'It ends up at almost exactly 0. So does every other dot. That\'s the pile again.';
      return 'Whoa. That flew away. Put the static on top, gently.';
    },
    won: () => 'Near home, but not exactly on it. Four rolls, one place of its own.',
  },
  push: {
    id: 'c9-push',
    start: 'without = [0.2, 0.5]    # its guess without your word\nwith_it = [0.4, 0.4]    # its guess with your word\npush = 3\n\nguess = []\nfor a, b in zip(without, with_it):\n    guess.append(a + push * (___))',
    answer: 'without = [0.2, 0.5]    # its guess without your word\nwith_it = [0.4, 0.4]    # its guess with your word\npush = 3\n\nguess = []\nfor a, b in zip(without, with_it):\n    guess.append(a + push * (b - a))',
    chips: ['b - a', 'b', 'a - b'],
    look: 'What did your word change? With it, minus without it.',
    try: 'The difference: <code>b - a</code>',
    why: 'b − a is all your word did. Times 3 means: do that, but mean it.',
    watch: ['guess'],
    check({ v }) {
      if (same(v.guess, [0.8, 0.2])) return true;
      if (same(v.guess, [-0.4, 0.8])) return 'That pushes away from your word. Handy for “no extra fingers”. Not now.';
      return 'That pushes everything, not only what your word changed.';
    },
    won: () => 'The word moved the first dot by 0.2. Now it moves it by 0.6.',
  },
  draw: {
    id: 'c9-draw',
    start: 'album = [[0.9, 0.8], [-0.6, 0.1]]  # two pictures\nx = [4.0, -5.0]                     # pure static\nnoise = 6.0\n\ndef static_in(x, noise):            # the trained part\n    far = [abs(x[0] - p[0]) for p in album]\n    p = album[far.index(min(far))]\n    return [(a - b) / noise for a, b in zip(x, p)]\n\nwhile noise > 0.01:\n    guess = static_in(x, noise)\n    take = noise * 0.3\n    x = [a - take * g for a, g in zip(x, ___)]\n    noise = noise - take',
    answer: 'album = [[0.9, 0.8], [-0.6, 0.1]]  # two pictures\nx = [4.0, -5.0]                     # pure static\nnoise = 6.0\n\ndef static_in(x, noise):            # the trained part\n    far = [abs(x[0] - p[0]) for p in album]\n    p = album[far.index(min(far))]\n    return [(a - b) / noise for a, b in zip(x, p)]\n\nwhile noise > 0.01:\n    guess = static_in(x, noise)\n    take = noise * 0.3\n    x = [a - take * g for a, g in zip(x, guess)]\n    noise = noise - take',
    chips: ['guess', 'x', 'album[0]'],
    look: 'Every round, take a bit of something away. Of what?',
    try: 'Of the static it found: <code>guess</code>',
    why: 'Guess the static, take a little of it away, look again. That loop is the whole trick.',
    watch: ['noise', 'x'],
    check({ v }) {
      const x = list(v.x);
      if (near(x[0], 0.9, 0.03) && near(x[1], 0.8, 0.03)) return true;
      if (near(x[0], -0.6, 0.03) && near(x[1], 0.1, 0.03)) return true;
      return 'It wandered off. Take away what the machine found, not something else.';
    },
    won: () => 'From 4 and −5, pure nonsense, to a picture from the album. You drew that.',
  },
};
