// The Python in chapter 8. Same fields as programs.js: coder.js explains them.
//
//   match   who has what I want?         share   matches into shares of 100%
//   mask    nobody looks ahead           cache   one new row, not the whole page
//   notes   57 times less to remember    head    one whole attention head

const near = (a, b, tol = 2e-3) => typeof a === 'number' && Math.abs(a - b) <= tol;
const list = (v) => (Array.isArray(v) ? v : []);
const same = (a, b, tol) => list(a).length === b.length && b.every((x, i) => near(a[i], x, tol));

export const CODE8 = {
  match: {
    id: 'c8-match',
    start: 'want = [1, 0, 2, 0]    # what "very" looks for\nhave = {"reliability": [2, 0, 0, 0],\n        "Wikipedia": [2, 2, 2, 0],\n        "is": [0, 0, 0, 2]}\n\nscore = {}\nfor word in have:\n    pairs = zip(want, have[word])\n    score[word] = sum([w * h for w, h in ___])',
    answer: 'want = [1, 0, 2, 0]    # what "very" looks for\nhave = {"reliability": [2, 0, 0, 0],\n        "Wikipedia": [2, 2, 2, 0],\n        "is": [0, 0, 0, 2]}\n\nscore = {}\nfor word in have:\n    pairs = zip(want, have[word])\n    score[word] = sum([w * h for w, h in pairs])',
    chips: ['pairs', 'want', 'have'],
    look: 'zip put every want next to its have. What do you walk through?',
    try: 'The pairs: <code>pairs</code>',
    why: 'Each want meets its have, they multiply, and the sum says how well the two words match.',
    watch: ['word', 'score'],
    check({ v }) {
      const s = v.score || {};
      if (s.Wikipedia === 6 && s.reliability === 2 && s.is === 0) return true;
      return 'Not quite. Every want should meet the have in the same place.';
    },
    won: () => 'reliability 2, Wikipedia 6, is 0. Nobody pointed at Wikipedia. It just matched.',
  },
  share: {
    id: 'c8-share',
    start: 'from math import exp\n\nmatch = [0, 2, 0, 6, 0, 0]\nquiet = [m / 2 for m in match]   # turn it down\n\ne = [exp(m) for m in quiet]\nshares = [x / ___ for x in e]',
    answer: 'from math import exp\n\nmatch = [0, 2, 0, 6, 0, 0]\nquiet = [m / 2 for m in match]   # turn it down\n\ne = [exp(m) for m in quiet]\nshares = [x / sum(e) for x in e]',
    chips: ['sum(e)', 'max(e)', 'len(e)'],
    look: 'Shares of a cake add up to one whole cake. Divide by what?',
    try: 'By everything together: <code>sum(e)</code>',
    why: 'Now the six shares add up to 1. Nobody gets left out, and the best match gets the most.',
    watch: ['e', 'shares'],
    check({ v }) {
      const s = list(v.shares), t = s.reduce((a, b) => a + b, 0);
      if (s.length === 6 && near(t, 1) && near(s[3], 0.749)) return true;
      if (near(s[3], 1)) return `Now Wikipedia has 100%, and the others still get some. Together: ${Math.round(t * 100)}%. That\'s not a cake.`;
      return `Together that\'s ${Math.round(t * 100)}%. Shares have to make 100%.`;
    },
    won: () => 'Wikipedia 75%, reliability 10%, the rest 4% each. That\'s called a softmax.',
  },
  mask: {
    id: 'c8-mask',
    start: 'words = ["The", "American", "flag", "is"]\n\nsees = []\nfor me in range(4):\n    row = []\n    for other in range(4):\n        row.append(1 if other ___ me else 0)\n    sees.append(row)',
    answer: 'words = ["The", "American", "flag", "is"]\n\nsees = []\nfor me in range(4):\n    row = []\n    for other in range(4):\n        row.append(1 if other <= me else 0)\n    sees.append(row)',
    chips: ['<=', '>=', '<'],
    look: 'A word may look at itself, and at everything before it.',
    try: 'Up to and including me: <code>&lt;=</code>',
    why: 'Row by row, one more word becomes visible. The top right corner stays empty: that\'s the future.',
    watch: ['row', 'sees'],
    check({ v }) {
      const s = list(v.sees).map((r) => list(r).join('')).join(' ');
      if (s === '1000 1100 1110 1111') return true;
      if (s === '1111 0111 0011 0001') return 'That\'s the future. Now it can read the answers and nothing else.';
      if (s === '0000 1000 1100 1110') return 'Nearly. But “The” sees nothing at all now, not even itself.';
      return 'Not quite. Itself and everything before.';
    },
    won: () => 'A staircase. Every word sees itself and the past.',
  },
  cache: {
    id: 'c8-cache',
    start: 'again = 0\nkept = 0\n\nfor n in range(1, 1001):   # a chat of 1,000 words\n    again = again + n * n  # start over\n    kept = kept + ___      # only the new row',
    answer: 'again = 0\nkept = 0\n\nfor n in range(1, 1001):   # a chat of 1,000 words\n    again = again + n * n  # start over\n    kept = kept + n        # only the new row',
    chips: ['n', 'n * n', '1'],
    look: 'The new word matches itself with every word so far. How many is that?',
    try: 'One match per word so far: <code>n</code>',
    why: 'Starting over costs a whole square for every new word. Keeping costs one row.',
    watch: ['n', 'again', 'kept'],
    check({ v }) {
      if (v.kept === 500500 && v.again === 333833500) return true;
      if (v.kept === 1000) return 'One match per word? Then the new word only looks at one other.';
      if (v.kept === v.again) return 'That\'s starting over again. Same bill.';
      return 'Not quite. One row, as long as the chat so far.';
    },
    won: () => '333,833,500 or 500,500. Keeping saves you 667 times the work.',
  },
  notes: {
    id: 'c8-notes',
    start: 'floors = 61\nheads = 128\nsize = 128\nnote = 576\n\n# 2 bytes for every number\neverybody = 2 * size * heads * floors * 2\nshort = ___ * floors * 2\n\ntimes = everybody / short',
    answer: 'floors = 61\nheads = 128\nsize = 128\nnote = 576\n\n# 2 bytes for every number\neverybody = 2 * size * heads * floors * 2\nshort = note * floors * 2\n\ntimes = everybody / short',
    chips: ['note', 'size', 'heads'],
    look: 'One note per word, on every floor. How many numbers are on it?',
    try: '576 of them: <code>note</code>',
    why: 'The number of operators is gone from the sum. Add a thousand more: the note stays the same size.',
    watch: ['everybody', 'short', 'times'],
    check({ v }) {
      if (near(v.times, 56.8889, 0.01)) return true;
      if (near(v.times, 256, 0.01)) return '256 times? Too good. 128 numbers is what one operator keeps. The note has 576.';
      return 'Not quite. Read the names: which one is the note?';
    },
    won: () => '3,997,696 bytes, or 70,272. That\'s 57 times less, for every word in the chat.',
  },
  head: {
    id: 'c8-head',
    start: 'from math import exp\n\nwant = [1, 0, 2, 0]\nhave = [[0,0,0,2], [2,0,0,0], [0,0,0,2],\n        [2,2,2,0], [0,0,0,2], [0,0,0,1]]\ntell = [0, 0.1, 0, 1.0, 0, 0]   # doubt\n\ndef attention(q, keys, values):\n    m = [sum([a * b for a, b in zip(q, k)]) for k in keys]\n    e = [exp(x / 2) for x in m]\n    A = [x / sum(e) for x in e]\n    return sum([a * v for a, v in zip(A, ___)])\n\ndoubt = attention(want, have, tell)',
    answer: 'from math import exp\n\nwant = [1, 0, 2, 0]\nhave = [[0,0,0,2], [2,0,0,0], [0,0,0,2],\n        [2,2,2,0], [0,0,0,2], [0,0,0,1]]\ntell = [0, 0.1, 0, 1.0, 0, 0]   # doubt\n\ndef attention(q, keys, values):\n    m = [sum([a * b for a, b in zip(q, k)]) for k in keys]\n    e = [exp(x / 2) for x in m]\n    A = [x / sum(e) for x in e]\n    return sum([a * v for a, v in zip(A, values)])\n\ndoubt = attention(want, have, tell)',
    chips: ['values', 'm', 'e'],
    look: 'You have everybody\'s share. A share of what do you take home?',
    try: 'Of what they tell: <code>values</code>',
    why: 'Match, share, mix. Four lines. The same four run on every floor of ChatGPT.',
    watch: ['doubt'],
    check({ v }) {
      if (near(v.doubt, 0.7595)) return true;
      if (typeof v.doubt === 'number' && v.doubt > 3 && v.doubt < 6) return 'That mixes the matches themselves. Who matches how well isn\'t the message.';
      if (typeof v.doubt === 'number' && v.doubt > 6) return 'That mixes the shares with themselves. Nobody told anybody anything.';
      return 'Not quite. Share times message, added up.';
    },
    won: () => '“very” walks away with 0.76 doubt. You just told it.',
  },
};
