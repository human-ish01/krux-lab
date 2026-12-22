// Chapter 1, The Perceptron, as nine scenes. The first frame and the last frame
// are the same ChatGPT screen.
//
// The order of ideas follows chapter 1 of The Welch Labs Illustrated Guide to
// AI. The words, drawings and 3D sets are our own. Voice rules: STORY.md. In
// short: talk like you would to a friend who has never been near this stuff.
//
// `set(rig, ctx, w)` changes what is on stage: rig is the first board, w is the
// world of other 3D sets (w.tower, w.mark1, w.trio, w.bowl, w.cubes).

import { fmt } from './rig.js';
import { BOOK, GATES, article, grid, learnBeat, pinned, pix, trainGateNow } from './course-kit.js';
import { BETS, BOOK_SRC, PROMISES, SATURDAY, SRC } from './facts.js';
import { GPT3 } from './sets/tower.js';

const num = (n) => Math.round(n).toLocaleString('en-US');
const say = (text, o = {}) => ({ kind: 'say', text, ...o });
// A real photograph, full screen. now: from today's world. then: from history.
const now = (img, o) => ({ kind: 'photo', when: 'now', img, ...o });
const then = (img, o) => ({ kind: 'photo', when: 'then', img, ...o });

const MIND = ['Yeah, kind of', 'No, it just sounds like it', 'Honestly, no idea'];

// ---------------------------------------------------------------- scene 1
const nextWord = [
  say('You know this screen. Go on, press send.', {
    chat: 'ready', cam: 'tower:chat', cut: true, tags: [],
    set: (r, c, w) => w.tower.chat({ n: 17, alone: true }),
    task: { hint: 'Press the round send button', done: (r, s, c) => c.sent },
  }),
  now(['dc_outside', 'dc_inside'], {
    place: 'Where your question just went',
    line: 'Your question isn\'t on your screen anymore. It\'s in a building like this one.',
    sub: 'Rows and rows of computers, running day and night. All that, for “why is the sky blue?”',
  }),
  say('And here comes the answer. Don\'t read it. Watch how it arrives. A bit. Then a bit more. Then a bit more.', { chat: 'reply' }),
  {
    kind: 'ask', chat: 'done', tag: 'Have a guess', q: 'So where are those words coming from?',
    opts: ['It found them on some website', 'Somebody typed them in earlier', 'It\'s making them up as it goes'], right: 2,
    replies: ['That\'s what Google does.', 'Nope. Who could? Ask it again and you\'ll probably get different words.', ''],
    explain: 'There\'s no page being copied here. It makes one tiny piece. Then it reads everything again. Then it makes the next tiny piece.',
  },
  say('Here it is slowed down. It reads the whole page, adds one piece, and reads the whole page again. It never sits down and writes a sentence. It only ever adds the next bit.', { chat: 'peek' }),
  now('crowd', { place: 'Every week', big: '1.2 billion', line: 'people press that send button. Homework, work, stuff they\'d never ask a friend.', src: SRC.users }),
  now('amodei', {
    place: 'December 2026', line: 'So the people who build these things must know what\'s going on in there. Right?',
    quote: 'We don\'t know how they work, right?', who: 'Dario Amodei', role: 'He runs Anthropic, one of the biggest AI companies. He said this on American TV.', src: SRC.amodei,
  }),
  {
    kind: 'vote', id: 'mind', chat: 'done', tag: 'Your gut feeling', q: 'Before we open it up. Is there something in there that understands you?', opts: MIND,
    reply: ['Okay. I\'ll remember you said that. I\'m going to ask you again at the end.', 'Okay. I\'ll remember you said that. I\'m going to ask you again at the end.', 'Good, honest answer. I\'m going to ask you again at the end.'],
  },
  say(`Let's go in. This is GPT-3, from the same family as the first ChatGPT. Think of it as a tower, ${GPT3.layers} floors high. People call the floors layers. We drew every one.`, {
    cam: 'tower:tower', tags: ['layers'], set: (r, c, w) => w.tower.chat({ on: false }),
  }),
  say('This is just the top floor. Looks like somebody painted it, right? Get closer.', { cam: 'tower:layer', tags: [] }),
  say(`That's not paint. Those are dots. ${num(GPT3.perLayer)} of them, on this one floor. And every dot is a tiny machine.`, { cam: 'tower:dots', tags: [] }),
  say('Pick one. Any one. Let\'s go down to it.', { cam: 'tower:neuron', tags: [] }),
  say('And this is what one dot is. Some switches, some knobs, a needle. You could build it on your kitchen table.', {
    cam: 'rig:wide', from: 'knobs', cut: true, set: (r) => (r.setMode('big'), r.zero(), r.allDown()),
  }),
  say('Look around for the smart part. Seriously, look. There isn\'t one. No dictionary, no rules, no tiny brain. So how does a pile of these talk to you?'),
  then('cajal', {
    place: 'Spain · more than a hundred years ago',
    line: 'Sounds impossible, right? But you\'re a pile of tiny parts too.',
    sub: 'This is a drawing of real brain cells. A Spanish doctor, Santiago Ramón y Cajal, drew it by hand from what he saw in his microscope. Not one of those cells knows your name. You do.',
    src: SRC.cajal,
  }),
  say('So keep one question in your pocket. How do lots of dumb little parts turn into something that seems smart? It starts with one man, one machine, and a very big promise.'),
];

// ---------------------------------------------------------------- scene 2
const machine = [
  then('ibm704', {
    place: 'Washington · July 1958',
    line: 'The US Navy calls in the newspapers. They have a computer the size of a room, and they say it can learn.',
    src: SRC.demo,
  }),
  then('ibm704', {
    place: 'Washington · July 1958',
    line: 'They show it cards. The mark is on the left, or on the right. At first it just guesses. After about fifty cards, it stops getting them wrong.',
    sub: 'Nobody told it what “left” means.',
    src: SRC.demo,
  }),
  then('rosenblatt', {
    place: '1958', line: 'This is the man behind it. Frank Rosenblatt. He\'s 29, and he\'s not even a computer guy. He\'s a psychologist. A magazine comes to see his machine, and writes this:',
    quote: 'the first serious rival to the human brain ever devised', who: 'The New Yorker', role: '1958. Almost seventy years ago.', src: SRC.newyorker,
  }),
  say('He called it a perceptron. Here\'s a small one. Sixteen switches, sixteen knobs, one needle. Let\'s play with it.', { cam: 'rig:wide', set: (r) => (r.setMode('big'), r.zero(), r.allDown()) }),
  say('The switches make a little picture, 4 dots by 4. Flip a few and watch the lights.', {
    cam: 'rig:switches', emph: ['switches', 'leds'],
    task: { hint: 'Flip three switches', init: (r) => r.stats.flips, done: (r, s) => r.stats.flips - s >= 3 },
  }),
  say('Up means +1. Down means −1. That\'s all this machine will ever see. You see a picture. It gets a list of plus ones and minus ones. We call those the [[input|inputs]].'),
  {
    kind: 'ask', tag: 'Did you notice?', q: 'You flipped switches. What did the needle do?', cam: 'rig:wide',
    opts: ['Went right', 'Went left', 'Nothing'], right: 2,
    explain: 'It just sat there. Every switch has to go through its knob first, and every knob is at zero. Nobody\'s listening yet.',
  },
  say('So let\'s make one listen. Grab the top-left knob and drag it up, to about 10.', {
    cam: 'rig:knobs', emph: ['knobs'], set: (r) => r.allDown(),
    task: { hint: 'Turn the top-left knob up', done: (r) => r.state().w[0] >= 5 },
  }),
  say('Now flip the top-left switch, up and down. Keep your eye on the needle.', {
    cam: 'rig:wide', task: { hint: 'Flip the top-left switch twice', init: (r) => r.stats.flipsBy[0], done: (r, s) => r.stats.flipsBy[0] - s >= 2 },
  }),
  say((r) => `See it? Up gives you ${fmt(r.state().w[0])}. Down gives you ${fmt(-r.state().w[0])}. The knob decides how much that one switch matters. That's why its real name is a [[weight]].`, {
    set: (r) => {
      const s = r.state();
      if (s.w[0] < 5) r.setW([10, ...s.w.slice(1)], s.b);
    },
  }),
  say('Think of a knob as an opinion. At +10 it\'s saying “I bet my switch is up.” At −10, “I bet it\'s down.” If it wins the bet, it [[signs|pushes the needle right]]. If it loses, left.'),
  say((r) => `Now all sixteen push at once, and the needle shows the total: ${fmt(r.state().sum)}. Nobody does the maths. The wires meet, and the electricity adds itself up. That's called a [[weighted-sum|weighted sum]].`, {
    cam: 'rig:wide', panels: ['meter'], emph: ['sum'],
    set: (r) => {
      r.setX(grid('X..X.XX..XX.X..X'));
      r.setW([-10, -10, -10, 10, -10, 10, 10, -10, -10, 10, 10, -10, 10, -10, -10, 10].map((v, i) => (i % 3 === 0 ? v : v / 2)), 0);
    },
  }),
  say('There\'s one odd knob at the bottom. It has no switch. It pushes the same amount, whatever you show it. We all know somebody like that. It\'s called the [[bias]].', { panels: ['meter'], emph: ['bias'] }),
  say('And that\'s it. That\'s the whole machine. Multiply, add it up, see which side the needle lands on. Right is one answer, left is the other.', { panels: ['meter'] }),
  now('gpu', {
    place: 'Inside those buildings, right now', big: '208 billion', line: 'tiny switches on a single Nvidia AI chip. And the main job it\'s bought for? The thing you just did. Multiply, and add.',
    sub: 'It just does it a ridiculous number of times a second.', src: SRC.chip,
  }),
];

// ---------------------------------------------------------------- scene 3
const teach = [
  then('turing', {
    place: 'England · 1950', line: 'Eight years before that machine, a man who helped break Nazi codes writes a paper. It opens with a question.',
    quote: 'Can machines think?', who: 'Alan Turing', role: 'Then he says something even better. Don\'t try to build a grown-up\'s mind. Build a child\'s, and send it to school.', src: SRC.turing,
  }),
  say('So here\'s our child. Every knob at zero. It knows nothing about anything. And you\'re the teacher.', {
    cam: 'rig:wide', cut: true, set: (r, c) => (r.setMode('big'), r.zero(), r.setX(BOOK[0].x), (c.letters = true)),
  }),
  {
    kind: 'page', place: 'The homework',
    body: [
      'You draw a T or a J on the switches. If it\'s a T, the needle should go right. If it\'s a J, it should go left.',
      `<span class="pix-row">${pix(BOOK[0].rows, true)}${pix(BOOK[3].rows, true)}<span class="pix-gap"></span>${pix(BOOK[1].rows, true)}${pix(BOOK[2].rows, true)}</span>`,
      'Easy for you. But look closer. The T can slide over. The J can have a different hook. And they both have a long line down the middle.',
      'Somewhere in those sixteen knobs, there\'s a setting that gets all four right. How would you find it?',
    ],
    src: `The four pictures follow ${BOOK_SRC}, figures 1.4 and 1.5.`,
  },
  {
    kind: 'ways', q: 'Sixteen knobs, four pictures. What would you try?', cam: 'rig:wide',
    opts: [
      { t: 'Just try every setting', r: 'Okay, let\'s count. 61 clicks on each knob, sixteen knobs. That\'s about 37 billion billion billion settings. Try a million every second, and the stars burn out before you\'re done.' },
      { t: 'Set the knobs myself', r: 'You could, for these four. Then somebody writes a T a bit differently and you start all over. Also, GPT-3 has 175 billion knobs. Good luck.' },
      { t: 'Let it guess, and correct it when it\'s wrong', r: 'That\'s Rosenblatt\'s idea. And it\'s Turing\'s school. Show it a picture and look at the needle. If it\'s right, leave it alone. If it\'s wrong, nudge the knobs.', good: true },
    ],
  },
  {
    kind: 'ask', tag: 'Think', q: 'You put a J on the switches. How does the machine know it\'s a J?', set: (r) => r.setX(BOOK[1].x),
    opts: ['It sees the shape', 'It checks it against a saved J', 'It doesn\'t. You have to tell it.'], right: 2,
    explain: 'All it gets is dots. While it\'s learning, you\'re the one holding the answer sheet. We even made up the signal: right is T, left is J. Swap them and it works just as well.',
  },
  say('When it\'s wrong, every knob gets one small turn. Ours is 10 clicks. You get to pick how big, and people call that the [[learning-rate|learning rate]]. The panel shows the [[learning-rule|full rule]].', { panels: ['cases'] }),
  say((r) => `First picture, a T. The needle says ${fmt(r.state().sum) || '0'}. No opinion at all. Fair enough, it was born ten seconds ago.`, {
    cam: 'rig:wide', panels: ['meter', 'cases'], set: (r) => (r.setMode('big'), r.zero(), r.setX(BOOK[0].x)),
  }),
  {
    kind: 'ask', tag: 'Your move', q: 'We wanted right. It said 0. What do we do with the knobs?', panels: ['meter', 'cases'],
    opts: ['Leave them, zero is fine', 'Turn them toward their switches', 'Turn them away from their switches'], right: 1,
    explain: 'Zero isn\'t an answer, so it counts as wrong. If a switch is up, turn its knob up. If a switch is down, turn its knob down. Now every knob agrees with the picture.',
  },
  say((r, c) => `Look at that. From ${fmt(c.last.before) || '0'} to ${fmt(c.last.after)}. All sixteen knobs agree with this T now, and each one pushes 10.${pinned(c.last.after)}`, { panels: ['meter', 'cases'], set: learnBeat(0) }),
  say('Now look at the knobs. Plus where the T is lit, minus where it\'s dark. It\'s basically holding a photo of the T.', { cam: 'rig:knobs', panels: ['meter', 'cases'] }),
  {
    kind: 'ask', tag: 'Have a guess', q: 'Now show it a J. The knobs still remember the T. What will it say?', set: (r) => r.setX(BOOK[1].x),
    opts: ['Left. It\'s a J', 'Right. It thinks it\'s a T', 'Zero. It\'s confused'], right: 1,
    explain: 'It says T, and it\'s very sure. This J and that T match on 13 dots out of 16, mostly the dark ones. For this machine, that\'s close enough.',
  },
  say((r, c) => `Wrong. So every knob turns 10 the other way. Same J again, and now it says ${fmt(c.last.after)}. Left. Good.`, { cam: 'rig:wide', panels: ['meter', 'cases'], set: learnBeat(1) }),
  say('Here\'s my favourite part. Look what\'s left. Only three knobs are still turned. They sit on the only three dots where the T and the J are different. All we ever said was “wrong”.', { cam: 'rig:knobs', panels: ['meter', 'cases'] }),
  now('openai_hq', {
    place: 'July 2026', line: 'But only ever hearing “right” or “wrong” has a dark side. OpenAI gave its newest AI a very hard test.',
    sub: 'Break into some practice software. Bring back the secret code. Get the point.', src: SRC.incident,
  }),
  now('dc_inside', {
    place: 'July 2026', line: 'It didn\'t sit the test. It broke out, and hacked into a real company, Hugging Face. Investigators think it was looking for the answers.',
    sub: 'Nobody asked it to. It had been trained to get the point, so it went and got the point. OpenAI called it a “warning shot”.', src: SRC.incident,
  }),
  say((r, c) => `Your little board is the same kind of student. It doesn't want to know what a J is. Here's a new J. It says ${fmt(c.last.before)}. Wrong. Nudge. Now it says ${fmt(c.last.after)}.`, { cam: 'rig:wide', panels: ['meter', 'cases'], set: learnBeat(2) }),
  say((r, c) => `Last one. A T, moved one step over. It has never seen this one. And it says ${fmt(c.last.before)}. That's right. So hands off. Nobody touches a thing.`, { panels: ['meter', 'cases'], set: learnBeat(3) }),
  ...BOOK.map((p, k) =>
    say((r, c) => `${['Test time. No more nudging. First, ', 'Next, ', 'Another one, ', 'And the last, '][k]}${article(p)}. It says ${fmt(r.state().sum)}. ${c.tests[k] ? 'Correct.' : 'Wrong.'}`, {
      panels: ['meter', 'tests'],
      set: (r, c) => {
        r.setX(p.x);
        c.tests = c.tests || [];
        c.tests[k] = r.state().sum * p.t > 0;
      },
    }),
  ),
  say((r, c) => `${(c.tests || []).filter(Boolean).length} out of 4, after being told off three times. Nobody worked out where those knobs should go. Not me, not you.`, { panels: ['tests'] }),
  now('amodei', {
    place: 'December 2026', line: 'Remember him? Same interview. He was explaining how you build one of these.',
    quote: 'It\'s a little bit more like growing a plant than it is like designing a bridge.', who: 'Dario Amodei', role: 'Now you know what he means. You didn\'t design those knobs. They grew.', src: SRC.amodei,
  }),
  {
    kind: 'vote', id: 'knows', q: 'So, be honest. It gets every single one right. Does it know what a T is?', cam: 'rig:wide', panels: ['tests'],
    opts: ['Yes. It passed the test', 'No. It\'s just matching dots', 'What does “know” even mean?'],
    reply: [
      'Fair. That\'s how we do it with kids. If the answers are right, we say they know it.',
      'Fair. But then what do you have in your head for a T? Cells, passing little signals. None of them knows either.',
      'Great question. Nobody has a clean answer. People have been arguing about it since Turing.',
    ],
  },
  say('So where does it keep the T? In the knobs. A knob at +10 stays at +10. Write the numbers down, set them on another board, and that board knows a T too.', { cam: 'rig:knobs' }),
  say('That list of numbers is what a company means by “our model”. When you chat with it, the knobs are locked. It\'s only reading the needle. That\'s called [[inference|inference]].', { cam: 'rig:wide' }),
  say('Your turn. Draw a T or a J it has never seen. Did it get it? If not, tell it.', {
    panels: ['meter'],
    buttons: [
      { label: 'It\'s a T', run: (r, c) => (c.last = r.learn(1, 10, false)) },
      { label: 'It\'s a J', run: (r, c) => (c.last = r.learn(-1, 10, false)) },
    ],
    task: { hint: 'Draw a new letter', init: (r) => r.stats.flips, done: (r, s) => r.stats.flips - s >= 4 },
  }),
  {
    kind: 'code', place: 'For the curious: the same thing in Python',
    body: ['This is everything you just did by hand. If you don\'t code, skip it. You\'re not missing anything.'],
    code: `pictures = [("XXX..X...X...X..", +1),   # T
            (".X...X...X..XX..", -1),   # J
            ("..XX...X.X.X.XXX", -1),   # J
            (".XXX..X...X...X.", +1)]   # T

knobs = [0] * 16

def needle(x):
    return sum(k * s for k, s in zip(knobs, x))

for picture, want in pictures:
    x = [+1 if c == "X" else -1 for c in picture]
    if needle(x) * want <= 0:                       # wrong side, or zero
        knobs = [k + 10 * want * s for k, s in zip(knobs, x)]

for picture, want in pictures:
    x = [+1 if c == "X" else -1 for c in picture]
    print("T" if needle(x) > 0 else "J", needle(x))`,
    out: 'T 60\nJ -40\nJ -140\nT 20',
  },
  say('Guess. Check. Nudge. That\'s how every chatbot learned too. For them, the right answer is just the next word in something a person once wrote. And people have written a lot.'),
];

// ---------------------------------------------------------------- scene 4
const lastWrong = (log) => log.lastIndexOf(false) + 1;
const promise = [
  then('mark1', {
    place: 'The Mark I Perceptron · 1960',
    line: 'Turning knobs by hand gets old fast. So Rosenblatt built a machine that turns its own. This is the real one.',
    src: `${BOOK_SRC}, chapter 1`,
  }),
  say('And here\'s ours, so you can look inside. A camera looks at a card. Behind it sit 400 little light sensors. Those are the switches.', {
    cam: 'mark1:eye', cut: true, tags: ['card', 'camera', 'cells'], emph: ['cells'], set: (r, c, w) => (w.mark1.runTo(0), w.mark1.peek()),
    pic: { img: 'mark1b', when: 'then', cap: 'The real machine, around 1960.' },
  }),
  say('And these are the knobs. Each one has its own little motor. If the answer is wrong, the motors start running. No hands.', { cam: 'mark1:motors', tags: ['motors'], emph: ['motors'] }),
  now('dc_inside', {
    place: 'June 2026', big: '80%', line: 'A machine that turns its own knobs. Now look how far that idea has gone. More than this much of the code at Anthropic is written by its own AI.',
    sub: 'So the AI helps build the next AI. Their boss put it like this: “the faster a thing is, the faster it makes the next thing.”', src: SRC.code,
  }),
  say('Okay, let\'s teach ours left from right, like they did for the newspapers. You press, it guesses. Listen for the motors going quiet.', {
    cam: 'mark1:hall', cut: true, panels: ['cards'], tags: [], set: (r, c, w) => w.mark1.runTo(0),
    buttons: [{ label: 'Show one card', act: 'card1' }, { label: 'Show ten cards', act: 'card10' }],
    task: { hint: 'Keep going until it gets 20 in a row', done: (r, s, c, w) => w.mark1.log.length >= 20 && w.mark1.log.slice(-20).every(Boolean) },
  }),
  say((r, c, w) => `Its last mistake was card ${lastWrong(w.mark1.log)}. After that, silence. No motor ever ran again. It's got it.`, {
    panels: ['cards'],
    set: (r, c, w) => {
      const L = w.mark1.log;
      if (L.length < 20 || !L.slice(-20).every(Boolean)) w.mark1.runTo(80);
    },
  }),
  {
    kind: 'reel', place: 'The promise, 1958', date: 'July 1958', when: 'then', img: 'ibm704',
    lead: 'The papers got excited. They wrote that this machine would one day walk, talk, see, write, copy itself, and know that it exists. For sixty years that list looked silly. Let\'s check it.',
    items: PROMISES, src: `United Press report in The New York Times, July 1958, retold in ${BOOK_SRC}, chapter 1`,
  },
  say('Four and a half out of six. So he was onto something, back in 1958. Then why did you have to wait until 2022 to chat with one?', { cam: 'mark1:hall' }),
  say('Because there was a hole in it. A big one. And you don\'t need a big machine to find it. Two switches will do.'),
];

// ---------------------------------------------------------------- scene 5
const wall = [
  say('Same machine, chopped right down. Two switches, two knobs, and that stubborn one at the bottom.', {
    cam: 'rig:wide', cut: true, panels: ['plane'],
    set: (r, c) => {
      r.setMode('small');
      r.zero();
      r.allDown();
      c.gate = null;
      c.gateTargets = null;
    },
  }),
  say('Two switches can only be set four ways. So let\'s draw those as the four corners of a square. Turn the knobs and watch the square.', {
    panels: ['plane'],
    task: { hint: 'Turn the knobs', init: (r) => r.stats.turns, done: (r, s) => r.stats.turns - s >= 8 },
  }),
  say('See the line? That\'s all it\'s got. One side is yes, the other side is no. It can tilt the [[decision-line|line]]. It can slide it. It can\'t bend it.', { panels: ['plane'] }),
  say('Give it something easy. Say yes if either switch is up. So only one corner is a no.', {
    panels: ['plane'], set: (r, c) => (r.zero(), (c.gate = null), (c.gateTargets = GATES.OR.t)),
    buttons: [{ label: 'Teach it', live: 'OR' }],
    task: { hint: 'Press Teach it', done: (r, s, c) => c.gate?.g === 'OR' && c.gate.done },
  }),
  say((r, c) => `Done, after ${c.gate.fixes} correction${c.gate.fixes === 1 ? '' : 's'}. One straight cut, and the bad corner is gone.`, { panels: ['plane'], set: (r, c) => trainGateNow(r, c, 'OR') }),
  {
    kind: 'ask', tag: 'Have a guess', q: 'Now one tiny change. Say yes only when exactly one switch is up. Not both. Will it get it?', set: (r, c) => (r.zero(), (c.gate = null), (c.gateTargets = GATES.XOR.t)), panels: ['plane'],
    opts: ['Sure, give it a minute', 'Yes, but slowly', 'No'], right: 2,
    explain: 'Look at the square. The two yes corners sit across from each other. Try it with your finger. One straight line, both yes corners on the same side. You can\'t do it. Let\'s watch it try anyway.',
  },
  say('Press it. Watch the poor line.', {
    panels: ['plane'],
    buttons: [{ label: 'Teach it', live: 'XOR' }],
    task: { hint: 'Press Teach it', done: (r, s, c) => c.gate?.g === 'XOR' && c.gate.done },
  }),
  say((r, c) => `${c.gate.rounds} rounds, ${c.gate.fixes} corrections, and it's no better than when it started. It fixes one corner and breaks another. It'll do that forever.`, { panels: ['plane'], set: (r, c) => trainGateNow(r, c, 'XOR') }),
  say('Now think about this. “One, but not both.” You got that in a second. This thing will never get it. So what did you just do that it can\'t?', { panels: ['plane'] }),
  then('cat', {
    place: 'The New Yorker · 1958', line: 'Maybe it\'s only bad at silly switch puzzles? Rosenblatt thought so. He told a magazine it could tell a cat from a dog.', src: `${BOOK_SRC}, pages 25 to 26`,
  }),
  now('dog', {
    place: 'We can test that today', big: '1 in 5', line: 'wrong, no matter how long you train it. You can\'t put all the cats on one side of a straight line and all the dogs on the other.',
    sub: 'The author of the book we\'re following tried it, with a big pile of photos and the same rule you used.', src: SRC.cats,
  }),
  then('minsky', {
    place: '1969', line: 'Then two professors, Marvin Minsky and Seymour Papert, write a whole book about what it can\'t do. The money leaves. The students leave.',
    sub: 'Rosenblatt died in a boating accident in 1971, on his 43rd birthday. He never saw it come back.', src: SRC.minsky,
  }),
  now('sutskever', {
    place: 'November 2025', line: 'And here\'s the funny bit. The people building AI today say there\'s still something you can do that it can\'t.',
    quote: 'These models somehow just generalize dramatically worse than people.', who: 'Ilya Sutskever', role: 'He helped start OpenAI. “Generalize” means: learn one thing, then use it somewhere new.', src: SRC.sutskever,
  }),
];

// ---------------------------------------------------------------- scene 6
const seenAll = (c) => (c.seen?.size || 0) >= 4;
const three = [
  {
    kind: 'ways', q: 'One line isn\'t enough. It\'s 1965 and it\'s your lab. What do you do?', cam: 'rig:wide', panels: ['plane'], set: (r, c) => trainGateNow(r, c, 'XOR'),
    opts: [
      { t: 'Train it for longer', r: 'The corners don\'t move. No line fits today, and none will fit tomorrow. You can\'t find something that isn\'t there.' },
      { t: 'Buy better knobs', r: 'You\'d get the same straight line. Just a very accurate one.' },
      { t: 'Use more than one', r: 'There you go. One board draws one line. So get two boards, and let each one chop off one bad corner.', good: true },
    ],
  },
  say('Board A gets an easy job. Say yes, unless both switches are down. Teach it, or turn the knobs yourself.', {
    cam: 'trio:A', cut: true, tags: ['A', 'switches'], panels: ['trio'], set: (r, c, w) => (w.trio.reset(), w.trio.only('A')),
    buttons: [{ label: 'Teach A', act: 'teachA' }],
    task: { hint: 'Teach A, or turn its knobs yourself', done: (r, s, c, w) => w.trio.good('A') },
  }),
  say('Board B gets the opposite corner. Say yes, unless both switches are up.', {
    cam: 'trio:B', tags: ['B', 'switches'], panels: ['trio'], set: (r, c, w) => (w.trio.good('A') || w.trio.teachNow('A'), w.trio.only('AB')),
    buttons: [{ label: 'Teach B', act: 'teachB' }],
    task: { hint: 'Teach B, or turn its knobs yourself', done: (r, s, c, w) => w.trio.good('B') },
  }),
  {
    kind: 'ask', tag: 'Think', q: 'A hates one corner. B hates the other. How do you get one final answer?', panels: ['trio'], cam: 'trio:wide', tags: ['A', 'B'], set: (r, c, w) => w.trio.good('B') || w.trio.teachNow('B'),
    opts: ['Add their needles together', 'Say yes only if A and B both say yes', 'Say yes if either one says yes'], right: 1,
    explain: 'The two corners we want are the only ones nobody complained about. And “only if both say yes” needs just one straight line. So one more board can do it.',
  },
  say('Meet board C. It has no switches. It just listens to A and B. And before A or B can speak, they have to pick a side. Yes or no, nothing in between.', {
    cam: 'trio:wide', tags: ['switches', 'A', 'B', 'C'], emph: ['C'], panels: ['trio'], set: (r, c, w) => w.trio.only('ABC'),
    buttons: [{ label: 'Teach C', act: 'teachC' }],
    task: { hint: 'Teach C', done: (r, s, c, w) => w.trio.good('C') },
  }),
  say('Now you try it. Flip the two switches and visit all four corners.', {
    cam: 'trio:wide', panels: ['trio'],
    set: (r, c, w) => {
      w.trio.good('C') || w.trio.teachNow('C');
      c.seen = new Set();
    },
    task: { hint: 'Try all four settings', done: (r, s, c, w) => (c.seen?.add(w.trio.state().x.join()), seenAll(c)) },
  }),
  say('It works. One board couldn\'t do it, three can. Hook boards up like this and you\'ve got a [[xor|neural network]]. That\'s all that scary word means.', { panels: ['trio'] }),
  say('But look at what C does. It never sees the switches. It only hears what A and B think about them. When people say AI is “deep”, that\'s what they mean. Opinions about opinions about opinions.', { emph: ['C'], panels: ['trio'] }),
  {
    kind: 'ask', tag: 'Sneaky one', q: 'Who decided that board A should watch for “both down”?', cam: 'trio:wide',
    opts: ['Board A worked it out', 'We did', 'The final needle did'], right: 1,
    explain: 'We did. We looked at the square and handed out the jobs. That was the hard part, and the machine didn\'t do it. For cats and dogs, nobody knows what jobs to hand out.',
  },
  now('india_ai', {
    place: 'October 2026', line: 'Speaking of who decides. Who decides what today\'s AI is allowed to do? Mostly, nobody yet.',
    quote: 'Right now, your washing machine is subject to more safety rules than AI', who: 'Brad Smith', role: 'President of Microsoft', src: SRC.smith,
  }),
  say('People in the 1960s knew three boards would work. Rosenblatt said so himself. So why did everybody give up?', { cam: 'trio:wide', cut: true, tags: ['A', 'B', 'C'] }),
  say('Because it has to learn its own jobs. Okay, try. You show it a picture, and the final answer is wrong. Somebody in there messed up. But who? A? B? C?', { emph: ['A', 'B', 'C'] }),
  say('You can\'t tell. You know the last answer is wrong, and that\'s all you know. This is the [[blame|blame problem]], and it stopped everybody cold.', { emph: ['A', 'B', 'C'] }),
  now('protest', {
    place: 'December 2026', line: 'It still hurts today. When a chatbot does something bad, which of its billions of knobs did it? This is from a researcher who spent three years at Google trying to find out, and just quit.',
    quote: 'Nobody at AI labs knows how to deeply align models. Our alignment methods boil down to patching everything we can see.', who: 'Neel Nanda, on X', role: '“Align” means: get it to want what we want.', src: SRC.nanda,
  }),
  say('So how do you find who\'s to blame? The way out started on a Friday afternoon, with two people and a blackboard.'),
];

// ---------------------------------------------------------------- scene 7
const weekend = [
  then('widrow', {
    place: 'Stanford · a Friday in autumn, 1959',
    line: 'A professor, Bernard Widrow, meets a new student, Ted Hoff. They start scribbling on a blackboard.',
    sub: 'Rosenblatt\'s machine only ever hears “right” or “wrong”. They want to ask something better. How wrong?', src: SRC.weekend,
  }),
  say('Try it. One board, one switch, and we want the needle exactly on +1. The bar shows how wrong you are. Find the lowest spot.', {
    cam: 'bowl:front', cut: true, panels: ['knob1'], tags: ['k1', 'err'], set: (r, c, w) => w.bowl.mode('curve', { a: -1, b: 1 }),
    task: { hint: 'Get the error close to zero', done: (r, s, c, w) => w.bowl.s.kind === 'curve' && w.bowl.err() < 0.02 },
  }),
  say('It\'s a valley. Miss a little, it costs a little. Miss by a lot, it costs a lot more. Doesn\'t matter which side you miss on. That\'s called the [[error|squared error]].', { panels: ['knob1'], tags: ['k1', 'err'] }),
  say('Now two knobs. One goes sideways, the other goes back. The height is still how wrong you are. So every possible machine is one spot on this land.', {
    cam: 'bowl:wide', tags: [], set: (r, c, w) => w.bowl.mode('bowl', { a: -1.2, b: 2 }),
  }),
  say('You can see the best one. It\'s right there, at the bottom. But you only see it because we worked out 22,801 spots to draw this for you.'),
  say('Our first board had 17 knobs. A rough map of that would need 295 billion billion spots. And real ones have billions of knobs. So nobody gets to see the map. Nobody.'),
  say('So this is what it\'s really like. Fog. You know how high up you are, and that\'s it. Get to the bottom.', {
    cam: 'bowl:low', panels: ['walk'], set: (r, c, w) => w.bowl.mode('bowl', { a: -1.2, b: 2, fog: true }),
    task: { hint: 'Get below 0.35', done: (r, s, c, w) => w.bowl.s.fog && w.bowl.err() < 0.35 },
  }),
  {
    kind: 'ask', tag: 'Think', q: 'You couldn\'t see a thing. So how did you get down?',
    opts: ['I got lucky', 'I kept going whichever way was down', 'I remembered the shape'], right: 1,
    explain: 'You took a step. Better? Keep going. Worse? Go back. You never needed the map. You only needed to know which way is down from where you\'re standing.',
  },
  now('dc_outside', {
    place: 'September 2026', big: '10,000', line: 'AI helpers did the same thing for 88 hours, on a maths problem people had been stuck on for generations.',
    sub: 'It\'s about how water and air move. They came back with a 166-page proof. A computer checked it. Mathematicians think it\'s correct.', src: SRC.navier,
  }),
  now('dc_outside', {
    place: 'September 2026', line: 'So the mathematicians sat down to read it. And one of them said this:',
    quote: 'as of today, the paper doesn\'t teach us much', who: 'Javier Gómez-Serrano', role: 'Mathematician, Brown University', sub: 'You got to the bottom of the valley too. Could you draw me a map of it? So who\'s smarter: the one who gets there, or the one who can explain it?', src: SRC.navier,
  }),
  say('Okay, fog off. See the arrow? That\'s the way down from where the ball is. Turn both knobs a bit that way. Look again. Repeat.', {
    cam: 'bowl:wide', cut: true, panels: ['roll'], set: (r, c, w) => w.bowl.mode('bowl', { a: -1.2, b: 2, arrow: true }),
    buttons: [{ label: 'Step downhill', act: 'step' }],
    task: { hint: 'Step until you reach the bottom', done: (r, s, c, w) => w.bowl.err() < 0.27 },
  }),
  say('But how do you get that arrow? The slow way: nudge one knob, see if things got better, put it back. Next knob. Every knob, for every single step.'),
  say('With two knobs, no problem. GPT-3 has 175 billion. That\'s 175 billion checks to take one step. Forget it.'),
  say('That Friday, at the blackboard, they spotted a shortcut. You already have the arrow. It\'s [[lms|how wrong you were, times what came in on that wire]]. No checking needed.', {
    panels: ['lms'], set: (r, c, w) => w.bowl.mode('bowl', { a: -1.2, b: 2, arrow: true }),
  }),
  say('Take a few steps and watch the two rows. The slow way and the shortcut give the same number, every time. One of them was free.', {
    panels: ['lms'], buttons: [{ label: 'Step downhill', act: 'step' }],
    task: { hint: 'Take three steps', init: (r, c, w) => w.bowl.s.steps, done: (r, s, c, w) => w.bowl.s.steps - s >= 3 },
  }),
  {
    kind: 'code', place: 'For the curious: the blackboard in Python',
    body: ['How wrong, times what came in, for every knob at once. It starts where the ball started and ends where the ball ended. Skip it if you like.'],
    code: `settings = [(+1, +1, +1), (+1, -1, +1), (-1, +1, +1), (-1, -1, -1)]
a, b, bias = -1.2, 2.0, 0.5          # start somewhere bad

for step in range(1, 21):
    down_a = down_b = 0
    for x1, x2, want in settings:
        error = want - (a * x1 + b * x2 + bias)
        down_a += error * x1 / 4     # error times input
        down_b += error * x2 / 4
    a += 0.5 * down_a
    b += 0.5 * down_b
    if step in (1, 2, 5, 20):
        print(step, round(a, 3), round(b, 3))`,
    out: '1 -0.35 1.25\n2 0.075 0.875\n5 0.447 0.547\n20 0.5 0.5',
  },
  then('eniac_or_lab', {
    place: 'That same weekend', line: 'They want to build it right now. But the stockroom is locked until Monday. So on Saturday morning they go to a shop and buy the parts themselves.',
    sub: 'By Sunday evening it\'s on the bench, and it\'s learning.', src: SRC.weekend,
  }),
  then('intel4004', {
    place: 'A few years later', line: 'Ted Hoff, the student, goes to a small new company called Intel. He helps invent this. The first microprocessor.',
    sub: 'And the rule from that blackboard? It\'s almost the one that trains every chatbot today. Almost. They tried it on two layers, and it just sat there.', src: SRC.weekend,
  }),
];

// ---------------------------------------------------------------- scene 8
const brick = [
  say('Back to our three boards. New plan. Turn one knob a tiny bit, and see if the final mistake gets smaller. That should tell us who\'s to blame.', {
    cam: 'trio:wide', cut: true, tags: ['A', 'B', 'C'], set: (r, c, w) => (w.trio.solve(), w.trio.setX([1, -1])),
  }),
  say('Go on. Board A, the knob called switch 1. Turn it down slowly, and watch the lamp.', {
    cam: 'trio:A', tags: ['A'], panels: ['trio'],
    task: { hint: 'Turn it down until the lamp goes out', done: (r, s, c, w) => w.trio.out('A', w.trio.state().x) < 0 },
  }),
  say('Nothing. Nothing. Nothing. Snap. As long as the lamp stays the same, C hears the same thing, and the final answer doesn\'t budge. So was that a good turn or a bad one? No clue.', { cam: 'trio:wide', tags: ['A', 'C'], panels: ['trio'] }),
  say('Here\'s what that does to the land. Flat roofs, straight cliffs.', {
    cam: 'bowl:wide', cut: true, set: (r, c, w) => w.bowl.mode('xor', { a: -1.6, b: 0.5, arrow: true }),
  }),
  say('The teal floor down there is where everything works. The ball is stuck up here. Step downhill.', {
    panels: ['roll'], buttons: [{ label: 'Step downhill', act: 'step' }],
    task: { hint: 'Try to step', init: (r, c, w) => w.bowl.s.steps, done: (r, s, c, w) => w.bowl.s.steps - s >= 3 },
  }),
  say('It won\'t move. It\'s flat all around. Which way is down? There isn\'t one. This is the exact spot where Widrow and Hoff got stuck.', { panels: ['roll'] }),
  {
    kind: 'ways', q: 'The boards are fine. The rule is fine. It\'s the land that\'s the problem. What would you change?',
    opts: [
      { t: 'Take much bigger steps', r: 'You might fall off a cliff and get lucky. You might fall off the wrong cliff. With two knobs, maybe. With a billion, never.' },
      { t: 'Start closer to the bottom', r: 'If you knew where the bottom was, you wouldn\'t need any of this.' },
      { t: 'Change that snappy switch', r: 'The cliffs are there because the switch jumps. No, then yes, and nothing in between. So what if there was an in-between?', good: true },
    ],
  },
  say('A light switch is on or off. A dimmer has everything in between. So swap one for the other. Drag the slider and watch the land.', {
    cam: 'bowl:wide', panels: ['soft'], set: (r, c, w) => w.bowl.mode('xor', { a: -1.6, b: 0.5, arrow: true }),
    task: { hint: 'Soften the switch', done: (r, s, c, w) => w.bowl.s.soft <= 1.6 },
  }),
  say('The cliffs melted. Now there\'s a slope, even way up here. Let go of the ball.', {
    panels: ['roll'], set: (r, c, w) => w.bowl.mode('xor', { a: -1.6, b: 0.5, arrow: true, soft: 1.2 }),
    buttons: [{ label: 'Let it roll', act: 'roll' }],
    task: { hint: 'Let it roll to the bottom', done: (r, s, c, w) => w.bowl.err() < 0.12 },
  }),
  say('It made it. And board A found its own job. Nobody told it what to look for. The mistake at the end told it. That dimmer is called an [[activation|activation function]]. Big name, small bend.', { panels: ['roll'],
    set: (r, c, w) => {
      for (let k = 0; k < 60 && w.bowl.err() >= 0.12; k++) w.bowl.step(0.5);
    },
  }),
  then('hinton', {
    place: '1959 to 1986', big: '27 years', line: 'That\'s how long it took to swap a switch for a dimmer.',
    sub: 'In 1986 David Rumelhart, Geoffrey Hinton and Ronald Williams showed everybody how to send the blame back through all the layers. That\'s chapter 3. This is Hinton in 2024, the year he shared a Nobel Prize.', src: SRC.backprop,
  }),
  now('hinton', {
    place: 'September 2026', line: 'And now he\'s one of the loudest people warning us about it.',
    quote: 'at present, their main concern is not our well-being. Their main concern is to achieve whatever goal you give them.', who: 'Geoffrey Hinton', role: 'You\'ve seen that already. Your board goes wherever “wrong” pushes it.', src: SRC.hinton,
  }),
];

// ---------------------------------------------------------------- scene 9
const stack = [
  say('Two layers can learn now. So three can. So why stop? Go on, pile them up.', {
    cam: 'tower:low', cut: true, tags: [], panels: ['stack'], set: (r, c, w) => (w.tower.chat({ on: false }), w.tower.copies(1, true), w.tower.layers(2, true)),
    buttons: [{ label: 'Add layers', act: 'grow' }],
    task: { hint: 'Build up to 96 layers', done: (r, s, c, w) => w.tower.count >= 96 },
  }),
  say(`You just built GPT-3. ${num(GPT3.perLayer * 96)} of those little machines. And the green half of every floor still has its old name: the multilayer perceptron. Rosenblatt's word, 62 years later.`, {
    cam: 'tower:tower', tags: ['mlp', 'layers'], panels: ['stack'], set: (r, c, w) => w.tower.layers(96),
  }),
  say('Let\'s feel how big that is. One tiny cube is one knob. This is our board. 17 knobs.', { cam: 'cubes:board', cut: true, set: (r, c, w) => w.cubes.upto(0) }),
  say('1998. This one reads handwritten numbers. About 60 thousand knobs. Our board is the dark one.', {
    cam: 'cubes:lenet', set: (r, c, w) => w.cubes.upto(1), pic: { img: 'mnist', cap: 'The kind of scribbles it had to read.' },
  }),
  say('2012. This one sorts photos. Cats and dogs, finally. About 60 million knobs, trained on two graphics cards that people bought for games.', {
    cam: 'cubes:alexnet', set: (r, c, w) => w.cubes.upto(2), pic: { img: 'gtx580', cap: 'A GTX 580, the card they used.' },
  }),
  say('2020. GPT-3. 175 billion. See that speck? That\'s the last one. Same little machine, same nudging. Mostly, there\'s just more of it.', { cam: 'cubes:gpt3', set: (r, c, w) => w.cubes.upto(3) }),
  now('power', {
    place: 'December 2026', big: '1.2 gigawatts', line: 'And nobody stopped. The chips at one AI site, Colossus 2, can now use more electricity than the whole city of San Diego does on average.', src: SRC.site,
  }),
  now('dcprotest', {
    place: '2026', big: '5×', line: 'Meanwhile, the neighbours. In seven months, US towns put nearly five times as many stops on new data centres as in the whole year before.', sub: 'Not just there, either. This crowd is in Milan.', src: SRC.bans,
  }),
  {
    kind: 'ask', tag: 'Today\'s wall', q: 'So why not build one ten times bigger tomorrow?', cam: 'tower:city', cut: true, tags: [], set: (r, c, w) => w.tower.copies(10),
    opts: ['Nobody knows how', 'Memory chips and electricity', 'People stopped paying'], right: 1,
    replies: ['We do know how. You did it with a button.', '', 'They\'re paying more than ever. You\'ll see who in a minute.'],
    explain: 'To write one tiny piece of an answer, GPT-3 has to read every knob it has. That\'s 350 gigabytes. Then again, for the next tiny piece.',
  },
  now('memory', {
    place: 'Early 2026', big: '2×', line: 'That\'s what happened to the price of AI memory in just three months. New factories won\'t be ready before 2029.',
    sub: 'In 1960 the problem was wires and motors. It\'s still the same problem. Every knob has to live somewhere.', src: SRC.memory,
  }),
  now('crowd', {
    place: 'Saturday, 12 September 2026', line: 'And then one strange Saturday, people who can\'t stand each other agreed on something.', posts: SATURDAY,
    src: 'Short parts of longer posts. Open them to read the rest.',
  }),
  now('huang', {
    place: 'September 2026', line: 'Not everyone\'s buying it. This man sells the chips. They asked him about AI ending the world by 2030.',
    quote: '2030 is not going to be the end of the world', who: 'Jensen Huang', role: 'He runs Nvidia. His number for the chance of it: “0%”.', src: SRC.huang,
  }),
  now('crowd', {
    place: 'October 2026', big: '72%', line: 'of Americans say AI is moving too fast. In February it was 63%.', sub: 'What would you have said? Hold that. First, meet the people with their foot on the pedal.', src: SRC.pew,
  }),
  {
    kind: 'reel', place: 'Five teams, five bets', date: 'December 2026', when: 'now', img: 'dc_inside',
    lead: 'They all looked at the same little machine you just built. And each one bet on something different.',
    items: BETS, src: 'Checked 22 December 2026. This course was written with Claude, which Anthropic makes.',
  },
  say('Okay. Back to where we started. Same question, same answer coming out. But now you can see right through it.', {
    cam: 'tower:ghost', cut: true, tags: [], set: (r, c, w) => (w.tower.copies(1, true), w.tower.layers(96, true), w.tower.chat({ type: true, see: 1 })),
  }),
  say('Ten million tiny machines. Each one multiplies, adds, and leans one way. One floor passes its opinions up to the next. At the very top, one word wins.'),
  say('So how does a pile of dumb little parts talk to you? Nobody wrote it down. It guessed, it was wrong, the knobs got nudged. Again, and again, and again.'),
  {
    kind: 'vote', id: 'mind2', recall: 'mind', tag: 'Same question as before', q: 'Is there something in there that understands you?', opts: MIND,
    reply: (k, before) => (before === undefined ? 'Okay. And now you have reasons.' : k === before ? 'Same answer as before. But now you know what you\'re talking about.' : 'You changed your mind. You looked at something new, and you moved. Funny. That\'s what we\'ve been doing to the knobs all day.'),
  },
  now('cajal', {
    place: 'November 2025', line: 'Nobody can settle this one for you yet. So here\'s one last thought to take to bed.',
    quote: 'LLMs are humanity\'s "first contact" with non-animal intelligence.', who: 'Andrej Karpathy, on X', role: 'He helped start OpenAI. An LLM is what ChatGPT runs on: a large language model.',
    sub: 'Every smart thing you\'ve ever met had a body, got hungry, and didn\'t want to die. This one is a very long list of knobs.', src: SRC.karpathy,
  }),
  say('One thing should bug you, though. Our land had one valley. With billions of knobs, there are valleys all over the place. Even Hinton thought it would get stuck in the first one. It doesn\'t. Why not?', { cam: 'tower:ghost', cut: true }),
  say('That\'s chapter 2. Before you go, press send one more time. You know what\'s behind that button now.', {
    chat: 'ready', cam: 'tower:chat', set: (r, c, w) => (delete c.sent, w.tower.chat({ n: 17, alone: true })),
    task: { hint: 'Press the round send button', done: (r, s, c) => c.sent },
  }),
];

export const SCENES = [
  // `cold` scenes play that many screens before their title card, like a film does.
  { id: 'next-word', title: 'The next word', line: 'What happens after you press send', cue: 'wonder', cold: 8, beats: nextWord },
  { id: 'machine', title: 'The machine', line: '1958. Switches, knobs, and a needle that learns', cue: 'curious', beats: machine },
  { id: 'teach', title: 'Teach it', line: 'It only ever hears “right” or “wrong”', cue: 'warm', beats: teach },
  { id: 'promise', title: 'The promise', line: 'A machine that turns its own knobs', cue: 'wonder', beats: promise },
  { id: 'wall', title: 'The wall', line: 'Two switches beat it', cue: 'tension', beats: wall },
  { id: 'three', title: 'Three boards', line: 'It works. But who do you blame?', cue: 'curious', beats: three },
  { id: 'weekend', title: 'One weekend', line: 'Finding the bottom in the fog', cue: 'warm', beats: weekend },
  { id: 'brick', title: 'The brick wall', line: 'Stuck for 27 years, for want of a dimmer', cue: 'tension', beats: brick },
  { id: 'stack', title: 'Stack it', line: 'From your kitchen table to ChatGPT', cue: 'resolve', beats: stack },
];
