// Chapter 5, AlexNet, as fifteen scenes. A cat, a wall of lamps, and one small slide that walks over it.
// The slide was ready in 1989. It waited for three things: pictures, toys, and somebody who wouldn't stop.
//
// Voice rules: STORY.md. The helpers and the fields are the same as in chapter1.js.
// Everything the network says is said by AlexNet's own knobs, live (src/eye) or worked out once with
// tools/alexnet (said.js). The other numbers are in facts.js.

import { CODE5 } from './programs5.js';
import { ALBUM, CONTEST, EDGE, FACE, FIRST, NEAR, pct } from './said.js';
import { DAYS } from './sets/bedroom.js';
import { apart, knobs, locks, match, walk } from './sets/boards.js';
import { album5, LABEL } from './album5.js';

const say = (text, o = {}) => ({ kind: 'say', text, ...o });
const now = (img, o) => ({ kind: 'photo', when: 'now', img, ...o });
const then = (img, o) => ({ kind: 'photo', when: 'then', img, ...o });
const dark = (b) => ({ night: true, ...b });
const busy = (w) => ['wall', 'slides', 'bedroom', 'hotel', 'flap', 'glass', 'near'].includes(w.name) && !!w[w.name].s.busy;
// One button, one flag. `solve` puts the stage where the button would have left it.
const press = (label, act, hint, flag, solve) => ({ buttons: [{ label, act }], task: { hint, done: (r, s, c, w) => c[flag] && !busy(w), solve: (r, c, w) => ((c[flag] = true), solve?.(w, c)) } });

const cat = (o) => ({ pic: 'cat', ...o });
const wall = (o) => (r, c, w) => w.wall.put(cat(o));
const board = (draw) => (r, c, w) => w.wall.put(cat({ art: draw }));
// A board that gets shorter with every press.
const shorter = (draw, n, first = 0) => ({
  set: (r, c, w) => ((c.short = first), w.wall.put(cat({ art: draw(first) }))),
  buttons: [{ label: 'Shorter', act: 'shorter5' }],
  task: { hint: `Make it shorter, ${['', 'once', 'twice', 'three times'][n - first]}`, done: (r, s, c) => c.short >= n, solve: (r, c, w) => ((c.short = n), w.wall.put(cat({ art: draw(n) }))) },
  draw,
});
const ERR = { 2010: '28.2', 2011: '25.8', second: '26.2', alex: '16.4', 2013: '11.7', 2014: '6.7', 2015: '3.6', human: '5.1' };
// The 1958 experiment: dots on the screen, or the edge of the glass on its way in.
const DOTS = { table: 0.12, screen: 1, dots: 1 }, EDGES = { table: 0.12, screen: 1, angle: 58, push: 0.52 };
const HEAD = ['WRONG, OUT OF 100', 'dim'];

// ---------------------------------------------------------------- scene 1
const quick = [
  dark(say('The show is over. But that voice from the back row is still there. “Two numbers? Try a cat.”', { cam: 'theatre:house', cut: true, tags: [], cue: 'silence', set: (r, c, w) => w.theatre.put({ on: 'plain', light: 'house' }), next: 'Fine' })),
  dark(say('Ready? I\'ll show you something. Say what it is, as fast as you can.', {
    cam: 'wall:wide', cut: true, tags: [], cue: 'tension', set: (r, c, w) => (delete c.catOn, w.wall.put(cat({ power: 0 }))),
    ...press('Turn it on', 'catOn', 'Turn it on', 'catOn', (w) => w.wall.put(cat())),
  })),
  dark({ kind: 'vote', id: 'what', cam: 'wall:front', tags: [], set: wall(), tag: 'Quick', q: 'What is it?', opts: ['A cat', 'Also a cat', 'Still a cat'], reply: ['Correct.', 'Also correct.', 'Can\'t argue with that.'] }),
  dark(say('That took your brain about a seventh of a second. You didn\'t even try.', { cam: 'wall:front', tags: [], cue: 'wonder', set: wall() })),
  dark({ kind: 'vote', id: 'how', cam: 'wall:near', tags: [], set: wall(), tag: 'So tell me', q: 'How did you know?', opts: ['Pointy ears', 'Fur and whiskers', 'It has a cat face'], reply: ['Pointy ears. Got it. Write that down.', 'Fur and whiskers. Got it. Write that down.', 'A cat face. Got it. Write that down.'] }),
  now('fold', { line: 'Okay. So where are the pointy ears?' }),
  now('sphynx', { line: 'And where\'s the fur?' }),
  now('catback', { line: 'This one doesn\'t even have a face.' }),
  now('fox', { line: 'This one has everything. Ears, fur, whiskers, tail. Not a cat.' }),
  dark({ kind: 'ask', cam: 'wall:front', cut: true, tags: [], set: wall(), tag: 'Be honest', q: 'So what\'s the rule? What makes a cat a cat?', opts: ['Ears, plus whiskers', 'Fur, plus a tail', 'No idea. I just see it'], right: 2, replies: ['Nobody can say it. Everybody can do it.', 'Remember the fox?'], explain: 'You can do it. You just can\'t explain it.' }),
  dark(say('And here\'s what a computer gets. Go closer.', { cam: 'wall:eye', tags: [], cue: 'curious', set: wall() })),
  dark(say('Closer.', { cam: 'wall:lamps', tags: [], cue: 'tension', set: wall() })),
  dark(say('That\'s it. That\'s all it ever gets. How red, how green, how blue. Three numbers for one dot.', { cam: 'wall:lamp', tags: [], panels: ['dot'], cue: 'silence', set: wall() })),
  dark(say('Go on, find the cat in there.', { cam: 'wall:lamp', tags: [], panels: ['dots'], cue: 'silence', set: wall() })),
  dark(say('Now move her a tiny bit.', {
    cam: 'wall:front', cut: true, tags: [], panels: ['changed'], cue: 'curious', set: (r, c, w) => (delete c.moved, w.wall.put(cat())),
    ...press('Nudge the cat', 'nudgeCat', 'Nudge the cat', 'moved', (w) => w.wall.put(cat({ shift: [9, 4] }))),
  })),
  dark(say('You see the same cat. The computer sees a completely different list.', { cam: 'wall:front', tags: [], panels: ['changed'], cue: 'silence', set: wall({ shift: [9, 4] }) })),
  then('papert', { date: '1966', line: 'A professor at MIT thought: that\'s a nice little job for my students. For one summer.', who: 'Seymour Papert' }),
  // The title card comes in here.
  then('pdp6', { big: '46 summers', line: 'That\'s how long it took.' }),
];

// ---------------------------------------------------------------- scene 2
const rules = [
  dark(say('So what do you do? You get smart people. And they write rules. Your turn. Catch the cats.', {
    cam: 'wall:front', cut: true, tags: [], panels: ['rule'], cue: 'curious', set: (r, c, w) => (Object.assign(c, { rule: null, tried: [] }), w.wall.put(cat()), album5(w, c.rule)),
    buttons: ALBUM.rules.map((q, i) => ({ label: q.name, act: 'rule' + i })),
    task: { hint: 'Try three rules', done: (r, s, c) => (c.tried || []).length >= 3, solve: (r, c, w) => ((c.tried = [0, 1, 2]), (c.rule = 2), album5(w, c.rule)) },
  })),
  dark(say('Every rule catches a dog. Or loses a cat. Congratulations, you just did computer vision. The old way.', { cam: 'wall:front', tags: [], panels: ['rule'], cue: 'warm', set: (r, c, w) => (w.wall.put(cat()), album5(w, c.rule)) })),
  dark(say('Teams spent years on rules like that. Then came the big contest. A thousand kinds of things. Five guesses each.', { cam: 'flap:front', cut: true, tags: [], cue: 'tension', set: (r, c, w) => w.flap.put([HEAD, '', '2010               ' + ERR[2010]]) })),
  dark(say('28 out of 100 wrong. That was the best on Earth. So everybody worked for one more year.', {
    cam: 'flap:rows', tags: [], cue: 'curious', set: (r, c, w) => (delete c.year2, w.flap.put([HEAD, '', '2010               ' + ERR[2010]])),
    ...press('One year later', 'yearTwo', 'See what a year did', 'year2', (w) => w.flap.put([HEAD, '', '2010               ' + ERR[2010], '2011               ' + ERR[2011]])),
  })),
  dark(say('28 became 26. That was a good year.', { cam: 'flap:front', tags: [], cue: 'silence', set: (r, c, w) => w.flap.put([HEAD, '', '2010               ' + ERR[2010], '2011               ' + ERR[2011]]) })),
  dark(say('Fine. No rules, then. You know how to build a network. Plug in the whole photo, and let it learn.', { cam: 'wall:wide', cut: true, tags: [], panels: ['plug'], cue: 'curious', set: wall() })),
  dark({ kind: 'ask', cam: 'wall:front', tags: [], panels: ['plug'], set: wall({ shift: [40, 0] }), tag: 'Think', q: 'It learned the cat in the middle. Now she sits on the left. What happens?', opts: ['It still knows her', 'It has never seen her before', 'It gets half of her'], right: 1, replies: ['Every dot has its own knob. And those knobs never met her.', 'Every dot has its own knob. The knobs over there never met her.'], explain: 'New place, new knobs. It starts from zero.' }),
];

// ---------------------------------------------------------------- scene 3
const keyhole = [
  dark(say('Lights off. One tiny hole. Drag it over the wall. What\'s behind it?', {
    cam: 'wall:near', cut: true, tags: [], panels: ['peek'], cue: 'tension', set: (r, c, w) => w.wall.put({ pic: 'dog', veil: 1, hole: 1, move: true, at: [70, 96], glass: 0 }),
    task: { hint: 'Look around. Find out what it is', done: (r, s, c, w) => w.wall.seen > 0.14, solve: (r, c, w) => w.wall.put({ pic: 'dog', veil: 1, hole: 1, move: true, at: [112, 112], glass: 0, seen: 1 }) },
  })),
  dark({ kind: 'ask', cam: 'wall:near', tags: [], set: (r, c, w) => w.wall.put({ pic: 'dog', veil: 1, hole: 1, move: true, glass: 0 }), tag: 'Well?', q: 'What was it?', opts: ['A sheep', 'A dog', 'A teddy bear'], right: 1, replies: ['And you never saw the whole thing.', 'Turn the lights on.'], explain: 'A dog. You never saw all of it.' }),
  dark(say('You only ever saw 11 by 11 dots. That was enough. Look at a little. But look everywhere.', { cam: 'wall:front', tags: [], cue: 'wonder', set: (r, c, w) => w.wall.put({ pic: 'dog', at: [112, 112], move: true, glass: 0 }) })),
  now('detector', { line: 'You don\'t dig up the whole beach. You walk, and you listen for the beep.' }),
  dark(say('So put something in the hole. This slide likes one thing: dark next to bright. Find a spot it loves.', {
    cam: 'wall:near', cut: true, tags: [], panels: ['beep'], cue: 'curious', set: (r, c, w) => w.wall.put(cat({ slide: EDGE, move: true, at: [70, 110] })),
    task: { hint: 'Drag it until it goes wild', done: (r, s, c, w) => w.wall.heard > 0.72, solve: (r, c, w) => w.wall.slide(w.wall.best()) },
  })),
  dark(say('Now let it do the whole photo. Every stop, one beep.', {
    cam: 'wall:wide', tags: [], cue: 'tension', set: (r, c, w) => (delete c.swept, w.wall.put(cat({ slide: EDGE, at: [6, 6] }))),
    ...press('Let it walk', 'sweep5', 'Let it walk', 'swept', (w) => w.wall.put(cat({ slide: EDGE, at: [218, 218], seen: 1 }))),
  })),
  dark(say('3,025 stops. And look what it heard. It drew her.', { cam: 'wall:map', tags: [], cue: 'wonder', set: wall({ slide: EDGE, at: [218, 218], seen: 1 }) })),
  dark(say('Same trick as before. Nudge the cat.', {
    cam: 'wall:wide', tags: [], cue: 'curious', set: (r, c, w) => (delete c.moved2, w.wall.put(cat({ slide: EDGE, at: [218, 218], seen: 1 }))),
    ...press('Nudge the cat', 'nudgeTwo', 'Nudge the cat', 'moved2', (w) => w.wall.put(cat({ slide: EDGE, at: [218, 218], seen: 1, shift: [-30, 10] }))),
  })),
  dark(say('The drawing just moved along. Nothing to learn again. A cat is a cat, wherever she sits.', { cam: 'wall:wide', tags: [], cue: 'triumph', set: wall({ slide: EDGE, at: [218, 218], seen: 1, shift: [-30, 10] }) })),
  dark({ kind: 'ask', cam: 'wall:eye', tags: [], set: wall({ slide: EDGE, at: [92, 84] }), tag: 'Guess', q: 'One slide for the whole photo. How many knobs is that?', opts: ['364', '3,025', '150,528'], right: 0, replies: ['11 × 11 dots, 3 colours, and one to spare.', 'It\'s only as big as the hole. 11 × 11 × 3, plus one.'], explain: '364. And it works in every corner.' }),
];

// ---------------------------------------------------------------- scene 4
const Match = shorter((k) => match('edge', k), 3), Walk = shorter((k) => walk(k), 2);
const maths = [
  dark(say('How does a slide know what it likes? It holds nine numbers. The photo holds nine numbers. They touch.', { cam: 'wall:front', cut: true, tags: [], cue: 'curious', set: board(match('edge', 0)) })),
  dark(say('Try three bits of photo.', {
    cam: 'wall:front', tags: [], cue: 'curious', set: (r, c, w) => ((c.bits = ['edge']), w.wall.put(cat({ art: match('edge', 0) }))),
    buttons: [{ label: 'Dark, then bright', act: 'bitEdge' }, { label: 'All the same', act: 'bitFlat' }, { label: 'The other way round', act: 'bitOther' }],
    task: { hint: 'Try all three', done: (r, s, c) => new Set(c.bits).size >= 3, solve: (r, c, w) => ((c.bits = ['edge', 'flat', 'other']), w.wall.put(cat({ art: match('other', 0) }))) },
  })),
  dark(say('A big number means: this looks like me. Zero means: nothing here. Now say it shorter.', { cam: 'wall:front', tags: [], cue: 'wonder', ...Match })),
  dark(say('Add up slide times photo. Four signs. And you can read all of them.', { cam: 'wall:front', tags: [], cue: 'wonder', set: board(match('edge', 3)) })),
  { kind: 'say', text: 'You\'ve met this before. Switch times knob, all added up. The very first machine.', cam: 'rig:wide', cut: true, tags: [], cue: 'warm', set: (r) => r.knobs && null },
  dark(say('It fits in three lines of Python, too.', { cam: 'wall:front', cut: true, tags: [], set: board(match('edge', 3)), code: CODE5.score })),
  dark(say('Now it has to walk. So we tell it where to stand. x to the right. y down.', { cam: 'wall:front', tags: [], cue: 'curious', ...Walk })),
  dark(say('Stand at x, y. Multiply what touches. Add it up. Under zero? Zero. That\'s the whole eye, in one line.', { cam: 'wall:front', tags: [], cue: 'triumph', set: board(walk(2)) })),
  dark(say('Now make it walk.', { cam: 'wall:front', tags: [], set: board(walk(1)), code: CODE5.walk })),
  dark(say('It has a big name, of course. [[convolution|Convolution]]. Sliding, and adding up.', { cam: 'wall:wide', cut: true, tags: [], cue: 'warm', set: wall({ slide: EDGE, at: [120, 90], seen: 1 }) })),
  dark({ kind: 'ask', cam: 'wall:eye', tags: [], set: wall({ slide: EDGE, at: [92, 84] }), tag: 'You know this one', q: 'Now we train it. What gets changed?', opts: ['The photo', 'The numbers on the slide', 'The places it stops'], right: 1, replies: ['Blame walks back, all the way onto the slide.', 'The photo is the photo. The slide is what learns.'], explain: 'Training changes the slide. Using it only slides it.' }),
];

// ---------------------------------------------------------------- scene 5
const sixtyfour = [
  dark(say('One slide won\'t do. Take 64. What do we draw on them? Nothing. They start as rubbish.', { cam: 'slides:table', cut: true, tags: [], cue: 'curious', set: (r, c, w) => w.slides.put({ show: 'own', at: 0 }) })),
  dark(say('We did this for real. We gave them photos from this film, turned around, and asked: which way is up?', {
    cam: 'slides:table', tags: [], panels: ['upright'], cue: 'tension', set: (r, c, w) => (delete c.grown5, w.slides.put({ show: 'own', at: 0 })),
    ...press('Let them learn', 'growSlides', 'Let them learn', 'grown5', (w) => w.slides.put({ show: 'own', at: 1 })),
  })),
  dark(say('Lines. Edges. Blobs of colour. Nobody asked for those.', { cam: 'slides:top', tags: [], panels: ['upright'], cue: 'wonder', set: (r, c, w) => w.slides.put({ show: 'own', at: 1 }) })),
  dark(say('That was ours. A few minutes, one computer. These are the famous ones.', { cam: 'slides:table', cut: true, tags: [], cue: 'triumph', set: (r, c, w) => w.slides.put({ show: 'alex' }) })),
  dark(say('Every one of them wants something else. Pick one up. Then we\'ll try it on the cat.', {
    cam: 'slides:top', tags: [], cue: 'curious', set: (r, c, w) => (delete c.picked, w.slides.put({ show: 'alex' }), (w.slides.open = true)),
    task: { hint: 'Pick up a slide', done: (r, s, c, w) => w.slides.s.pick >= 0, solve: (r, c, w) => w.slides.lift(EDGE) },
  })),
  dark(say('Your slide. Let it walk.', {
    cam: 'wall:wide', cut: true, tags: [], cue: 'tension', set: (r, c, w) => (delete c.swept2, w.wall.put(cat({ slide: Math.max(0, w.slides.s.pick ?? EDGE), at: [6, 6] }))),
    ...press('Let it walk', 'sweepMine', 'Let it walk', 'swept2', (w) => w.wall.put(cat({ slide: Math.max(0, w.slides.s.pick ?? EDGE), at: [218, 218], seen: 1 }))),
  })),
  then('hubel', { date: '1958', line: 'Now a strange story. Two men, one real cat, and a wire that listens to one cell in her brain.', who: 'David Hubel and Torsten Wiesel' }),
  dark(say('They showed her dots. Black dots. White dots. For hours. The cell didn\'t care.', { cam: 'slides:rig', cut: true, tags: [], cue: 'silence', set: (r, c, w) => w.slides.put(DOTS) })),
  dark(say('So they changed the slide. Again.', {
    cam: 'slides:rig', tags: [], cue: 'tension', set: (r, c, w) => (delete c.pushed5, w.slides.put({ ...DOTS, angle: 58 })),
    ...press('Push it in', 'pushSlide', 'Push the slide in', 'pushed5', (w) => w.slides.put(EDGES)),
  })),
  dark(say('“It went off like a machine gun.” Not because of the dot. Because of the edge of the glass.', { cam: 'slides:scope', tags: [], cue: 'wonder', set: (r, c, w) => w.slides.put(EDGES) })),
  dark(say('Turn the edge. Find the one angle this cell is waiting for.', {
    cam: 'slides:screen', tags: [], panels: ['angle'], cue: 'curious', set: (r, c, w) => w.slides.put({ ...EDGES, angle: 150, loop: true }),
    task: { hint: 'Turn it until the cell fires', done: (r, s, c, w) => w.slides.likes() > 0.85, solve: (r, c, w) => w.slides.turn(58) },
  })),
  then('nobelmedal', { date: '1981', line: 'One cell, one edge, one angle. They got the Nobel Prize for it.' }),
  dark({ kind: 'ask', cam: 'slides:table', cut: true, tags: [], set: (r, c, w) => w.slides.put({ show: 'alex' }), tag: 'Goosebumps', q: 'So who told AlexNet to look for edges, like a real cat does?', opts: ['The two men', 'Nobody', 'The programmer'], right: 1, replies: ['Nobody. It grew the same thing by itself.', 'Nobody did. It grew the same thing by itself.'], explain: 'A brain and a machine. The same answer.' }),
];

// ---------------------------------------------------------------- scene 6
// The window that wakes up for faces, looking at one photo. Its light always means the same: `level` is full.
const faceOf = (pic) => ({ pic, upTo: 5, focus: [4, FACE.pane], level: FACE.level });
const inside = [
  dark(say('Ready to walk into it? This is the real AlexNet. It\'s looking at the cat right now.', { cam: 'glass:photo', cut: true, tags: [], cue: 'silence', set: (r, c, w) => w.glass.put({ pic: 'cat', upTo: 0 }) })),
  dark(say('64 slides. So she comes out as 64 drawings.', {
    cam: 'glass:door', tags: [], cue: 'curious', set: (r, c, w) => (delete c.in1, w.glass.put({ pic: 'cat', upTo: 0 })),
    ...press('Switch it on', 'goOne', 'Switch it on', 'in1', (w) => w.glass.put({ pic: 'cat', upTo: 1 })),
  })),
  dark(say('Bright means: here, this is what I like. An ear. A whisker. The rim of an eye.', { cam: 'glass:row1', tags: [], cue: 'wonder', set: (r, c, w) => w.glass.put({ pic: 'cat', upTo: 1 }) })),
  dark({ kind: 'ask', cam: 'glass:row1', tags: [], set: (r, c, w) => w.glass.put({ pic: 'cat', upTo: 1 }), tag: 'Think', q: 'Now slide over these drawings. One found a line. One found another. Together?', opts: ['A corner', 'A cat', 'More lines'], right: 0, replies: ['A corner. Then a corner and a curve. Then…', 'Two lines that meet make a corner. Then it goes on.'], explain: 'Small things, put together. Row by row.' }),
  dark(say('Look at the photo. Then look at the looks. Then look at those.', {
    cam: 'glass:walk1', tags: [], cue: 'tension', set: (r, c, w) => ((c.deep5 = 1), w.glass.put({ pic: 'cat', upTo: 1 })),
    buttons: [{ label: 'Walk on', act: 'walkOn' }], task: { hint: 'Walk to the last wall', done: (r, s, c, w) => c.deep5 >= 5 && !busy(w), solve: (r, c, w) => ((c.deep5 = 5), w.glass.put({ pic: 'cat', upTo: 5 })) },
  })),
  dark(say('Five walls. 1,152 windows. And the further you walk, the less it looks like anything.', { cam: 'glass:high', cut: true, tags: [], cue: 'wonder', set: (r, c, w) => w.glass.put({ pic: 'cat', upTo: 5 }) })),
  dark(say('At the very end, 4,096 lamps. And then one straight cut. You know that trick.', {
    cam: 'glass:end', tags: [], cue: 'tension', set: (r, c, w) => (delete c.cut5, w.glass.put({ pic: 'cat', upTo: 5, lamps: 1, seven: FIRST.lamps })),
    ...press('Cut it', 'cutFive', 'Cut it', 'cut5', (w) => w.glass.put({ pic: 'cat', upTo: 5, lamps: 1, seven: FIRST.lamps, says: FIRST.says })),
  })),
  dark(say('Its three best guesses are all cats. And nobody ever wrote down what a cat is.', { cam: 'glass:end', tags: [], panels: ['says'], cue: 'triumph', set: (r, c, w) => w.glass.put({ pic: 'cat', upTo: 5, lamps: 1, seven: FIRST.lamps, says: FIRST.says }) })),
  dark(say(`Now something weird. Go back to the last wall. Window number ${FACE.pane}. Just one of 256.`, { cam: 'glass:one', cut: true, tags: [], cue: 'silence', set: (r, c, w) => w.glass.put(faceOf('cat')) })),
  dark(say('It sleeps almost all day. Then it sees one thing, and it\'s wide awake. Find out what.', {
    cam: 'glass:one', tags: [], panels: ['faces'], cue: 'curious', set: (r, c, w) => ((c.face5 = 0), w.glass.put(faceOf(FACE.show[0]))),
    buttons: [{ label: 'Next photo', act: 'nextFace' }],
    task: { hint: 'Show it all six photos', done: (r, s, c, w) => c.face5 >= FACE.show.length - 1 && !busy(w) && !w.glass.s.thinking, solve: (r, c, w) => ((c.face5 = FACE.show.length - 1), w.glass.put(faceOf(FACE.show.at(-1)))) },
  })),
  dark({ kind: 'ask', cam: 'glass:one', tags: [], panels: ['faces'], set: (r, c, w) => w.glass.put(faceOf(FACE.pic)), tag: 'So?', q: 'What is window 124 waiting for?', opts: ['A suit', 'A face', 'A microphone'], right: 1, replies: ['Faces. All kinds of them.', 'Look again. It\'s the faces.'], explain: 'Old photo, new photo, glasses, no glasses.' }),
  dark(say('Is it really the face? Hold a card in front of it, and see.', {
    cam: 'glass:one', tags: [], panels: ['faces'], cue: 'tension', set: (r, c, w) => (delete c.covered, w.glass.put(faceOf(FACE.pic))),
    box: FACE.box, ...press('Cover the face', 'coverFace', 'Cover the face', 'covered', (w) => w.glass.put({ ...faceOf(FACE.pic), cover: FACE.box })),
  })),
  dark({ kind: 'ask', cam: 'glass:one', tags: [], panels: ['faces'], set: (r, c, w) => w.glass.put({ ...faceOf(FACE.pic), cover: FACE.box }), tag: 'Now it gets creepy', q: 'It learned a thousand words. Which one was “face”?', opts: ['Word 124', 'It was in there twice', 'None of them'], right: 2, replies: ['None. Nobody ever said the word.', 'Not one. Nobody ever said the word.'], explain: 'It needed faces. So it grew one.' }),
  dark(say('Who put it there? Nobody. Where is it written down? Nowhere. It\'s just… in the knobs.', { cam: 'glass:high', cut: true, tags: [], cue: 'silence', set: (r, c, w) => w.glass.put({ pic: 'cat', upTo: 5 }) })),
  dark(say('This is the moment we stopped being able to read our own machines.', { cam: 'glass:walk3', tags: [], cue: 'silence', set: (r, c, w) => w.glass.put({ pic: 'cat', upTo: 5 }) })),
  now('ilya', { date: '2022', line: 'Ten years later, one of the three people who made it posted this. And somebody was not amused.', tweets: ['1491554478243258368', '1492604977260412928'], who: 'Ilya Sutskever' }),
  dark({ kind: 'vote', id: 'creepy', cam: 'glass:one', cut: true, tags: [], set: (r, c, w) => w.glass.put(faceOf(FACE.pic)), tag: 'Your gut feeling', q: 'It works. Nobody can say how. Do you use it?', opts: ['Sure. It works', 'Not until I know how', 'I already do, every day'], reply: ['So did everybody else.', 'Then don\'t think too much about your own brain.', 'Yes. You do.'] }),
];

// ---------------------------------------------------------------- scene 7
const envelope = [
  then('lecun', { date: '1989', line: 'So they invented all this in 2012? No. This man had the sliding eye in 1989. It read the numbers on envelopes.', who: 'Yann LeCun, much later' }),
  dark(say('We built a tiny one. 810 knobs. Draw a number on the wall. Big.', {
    cam: 'wall:front', cut: true, tags: [], panels: ['reads'], cue: 'curious', set: (r, c, w) => w.wall.put(cat({ draw: true })),
    buttons: [{ label: 'Wipe it', act: 'wipe5' }],
    task: { hint: 'Draw a number it can read', done: (r, s, c, w) => w.wall.drawn && w.wall.drawn.dots > 8 && Math.max(...w.wall.drawn.p) > 0.8, solve: (r, c, w) => w.wall.scribble(THREE_) },
  })),
  dark(say('It really reads. The slides were there. The blame was there. The folds were there. In 1989.', { cam: 'wall:wide', tags: [], panels: ['reads'], cue: 'wonder', set: (r, c, w) => w.wall.put(cat({ draw: true })) })),
  dark({ kind: 'vote', id: 'waiting2', recall: 'waiting', cam: 'wall:chair', cut: true, tags: [], set: wall({ power: 0.22 }), tag: 'Same question', q: 'It could read numbers in 1989. Cats in 2012. What was it waiting for?', opts: ['Faster computers', 'More pictures', 'One stubborn student'], reply: (k, before) => (k === before ? 'You\'re right. And you\'re missing two.' : 'Now you have two of them. There\'s one more.') }),
  dark(say('All three. Three locks on one door. And the people with the keys had never met.', { cam: 'wall:front', tags: [], cue: 'tension', set: board(locks(0)) })),
];
// A 3, for people who skip the drawing.
const THREE_ = [Array.from({ length: 30 }, (_, i) => { const a = (i / 29) * Math.PI * 1.25 - Math.PI * 0.8; return [500 + Math.cos(a) * 150, 330 + Math.sin(a) * 150]; }).concat(Array.from({ length: 34 }, (_, i) => { const a = (i / 33) * Math.PI * 1.35 - Math.PI * 0.5; return [500 + Math.cos(a) * 175, 655 + Math.sin(a) * 175]; }))];

// ---------------------------------------------------------------- scene 8
const pictures = [
  then('feifei', { date: '2007', line: 'Key one. Everybody was building smarter programs. She said: no. Just show it the world.', who: 'Fei-Fei Li' }),
  dark(say('Millions of photos. Every one with a label. And somebody has to do that by hand. You, for example.', {
    cam: 'wall:front', cut: true, tags: [], panels: ['label'], cue: 'tension', set: (r, c, w) => (Object.assign(c, { labelled: 0, labelMs: 0, labelT: 0 }), w.wall.put({ pic: LABEL[0] })),
    buttons: [{ label: 'Cat', act: 'labelYes' }, { label: 'Not a cat', act: 'labelNo' }],
    task: { hint: 'Label ten photos', done: (r, s, c) => c.labelled >= 10, solve: (r, c) => Object.assign(c, { labelled: 10, labelMs: c.labelMs || 21000 }) },
  })),
  dark(say('That\'s your speed. No sleep, no lunch. Still want the job?', { cam: 'wall:wide', tags: [], panels: ['years'], cue: 'warm', set: (r, c, w) => w.wall.put({ pic: LABEL[9] }) })),
  now('classroom', { big: '90 years', line: 'She asked students first. At their speed, she\'d have been done around 2100.' }),
  then('turk', { date: '1770', line: 'Then a student told her about a website, named after this chess robot. Inside the robot sat a human.' }),
  now('crowd', { big: '49,000 people', line: 'In 167 countries. For a few cents, they said: cat. Not a cat. Cat.' }),
  dark(say('2009. Millions of photos, all sorted. The big conference gave her a poster. In a corner.', { cam: 'near:all', cut: true, tags: [], cue: 'silence', set: (r, c, w) => w.near.put({ by: 'dots' }) })),
  dark(say('Nobody came running. So she made it a contest.', { cam: 'flap:side', cut: true, tags: [], cue: 'curious', set: (r, c, w) => w.flap.put([HEAD, '', '2010               ' + ERR[2010], '2011               ' + ERR[2011], '2012                  ?']) })),
];

// ---------------------------------------------------------------- scene 9
const toys = [
  then('pentium2', { date: '1998', big: '190 years', line: 'Key two. Train AlexNet on this, and you wait. To be done by 2012, start in 1820.' }),
  then('london1820', { date: '1820', line: 'Good luck finding a plug.' }),
  then('lanparty', { date: 'Meanwhile', line: 'Other people had a much more important problem. Their monsters looked ugly.' }),
  now('gtx580', { line: 'So somebody built a chip for that. Multiply, add up. For every dot. Millions at once.' }),
  dark({ kind: 'ask', cam: 'wall:eye', cut: true, tags: [], set: wall({ slide: EDGE, at: [92, 84] }), tag: 'Wait a second', q: 'Multiply, add up, for every dot. Where have you seen that?', opts: ['In the slide', 'In my maths homework', 'In a monster'], right: 0, replies: ['It\'s the same sum. A monster and a cat.', 'It\'s the slide. The same sum, for a monster and a cat.'], explain: 'A toy for gamers was the perfect eye.' }),
  dark(say('Toronto, 2012. A student\'s bedroom. In his parents\' house. His name is Alex.', { cam: 'bedroom:wide', cut: true, tags: [], cue: 'warm', set: (r, c, w) => w.bedroom.put({ cards: 0, on: 0 }) })),
  dark(say('Two gaming cards. 500 dollars each. That\'s the whole supercomputer.', {
    cam: 'bedroom:box', tags: [], cue: 'curious', set: (r, c, w) => (delete c.plugged, w.bedroom.put({ cards: 0, on: 0 })),
    ...press('Plug them in', 'plugCards', 'Plug them in', 'plugged', (w) => w.bedroom.put({ cards: 2, on: 1 })),
  })),
  dark(say('1.2 million photos. Ninety times each. Press the button, and go to bed.', {
    cam: 'bedroom:night', tags: [], panels: ['days'], cue: 'tension', set: (r, c, w) => (delete c.slept, w.bedroom.put({ cards: 2, on: 1 })),
    ...press('Start it', 'sixDays', 'Start it', 'slept', (w) => w.bedroom.put({ cards: 2, on: 1, day: DAYS })),
  })),
  dark(say('Six days. Not 190 years. Six days.', { cam: 'bedroom:screen', tags: [], panels: ['days'], cue: 'wonder', set: (r, c, w) => w.bedroom.put({ cards: 2, on: 1, day: DAYS }) })),
  now('jensen', { big: '7 billion → 3 trillion', line: 'That\'s what the company with the gaming cards was worth in 2012. And this Christmas.', who: 'Jensen Huang, Nvidia' }),
  now('hinton2012', { line: 'Key three. “Ilya thought we should do it, Alex made it work, and I got the Nobel Prize.”', who: 'Geoffrey Hinton, their professor' }),
  dark(say('Pictures. Gaming cards. Three stubborn people. The door is open.', { cam: 'wall:front', cut: true, tags: [], cue: 'triumph', set: board(locks(3)) })),
];

// ---------------------------------------------------------------- scene 10
const LINES = ['2010               ' + ERR[2010], '2011               ' + ERR[2011]];
const contest = [
  then('florence', { date: 'October 2012', line: 'Florence, Italy. The results come in. But first, you against AlexNet.' }),
  ...CONTEST.map((q, i) => dark({ kind: 'ask', cam: 'wall:front', cut: !i, tags: [], set: (r, c, w) => w.wall.put({ pic: q.pic }), tag: `Round ${i + 1}`, q: q.q, opts: q.opts, right: q.right, replies: [`Right. AlexNet: “${q.said}”, ${pct(q.sure)} sure.`, `It\'s a ${q.opts[q.right].toLowerCase()}. AlexNet said “${q.said}”, ${pct(q.sure)} sure.`], explain: q.explain })),
  dark(say('Five guesses, 100,000 photos. Everybody else got about 26 wrong, again.', {
    cam: 'flap:front', cut: true, tags: [], cue: 'tension', set: (r, c, w) => (delete c.toronto, w.flap.put([HEAD, ...LINES, '2012  2ND PLACE    ' + ERR.second])),
    ...press('And Toronto?', 'toronto', 'See Toronto\'s number', 'toronto', (w) => w.flap.put([HEAD, ...LINES, '2012  2ND PLACE    ' + ERR.second, ['2012  TORONTO      ' + ERR.alex, 'teal']])),
  })),
  dark(say('16. That\'s not a better score. That\'s a different sport.', { cam: 'flap:side', tags: [], cue: 'triumph', set: (r, c, w) => w.flap.put([HEAD, ...LINES, '2012  2ND PLACE    ' + ERR.second, ['2012  TORONTO      ' + ERR.alex, 'teal']]) })),
  now('lecun', { line: 'The envelope man was in the room. A turning point, he called it. He had waited 23 years.', who: 'Yann LeCun' }),
  dark(say('One year later, nobody wrote rules any more.', {
    cam: 'flap:rows', cut: true, tags: [], cue: 'curious', set: (r, c, w) => (delete c.later, w.flap.put([HEAD, ['2012               ' + ERR.alex, 'teal']])),
    ...press('Keep going', 'laterYears', 'See the next years', 'later', (w) => w.flap.put([HEAD, ['2012               ' + ERR.alex, 'teal'], '2013               ' + ERR[2013], '2014                ' + ERR[2014]])),
  })),
  now('karpathy', { big: '5 wrong', line: 'Then this man sat down and did the test himself. 1,500 photos. Somebody had to play the human.', who: 'Andrej Karpathy' }),
  dark(say('2015. 3.6. It beat him.', { cam: 'flap:front', cut: true, tags: [], cue: 'wonder', set: (r, c, w) => w.flap.put([HEAD, ['2012               ' + ERR.alex, 'teal'], '2013               ' + ERR[2013], '2014                ' + ERR[2014], ['A HUMAN             ' + ERR.human, 'dim'], ['2015                ' + ERR[2015], 'teal']]) })),
];

// ---------------------------------------------------------------- scene 11
const sold = [
  then('tahoe', { date: 'December 2012', line: 'Two months later. The three of them start a company. No product. Just them.' }),
  dark(say('Room 731, in a casino hotel. A laptop, on an upside-down bin. The biggest companies on Earth bid by email.', { cam: 'hotel:wide', cut: true, tags: [], cue: 'curious', set: (r, c, w) => w.hotel.put({ bid: 20, left: 2 }) })),
  dark(say('Every bid: at least one more million. You have one hour. Past 20 million, only Google and Baidu are left.', {
    cam: 'hotel:screen', tags: [], cue: 'tension', set: (r, c, w) => (delete c.bidUp, w.hotel.put({ bid: 20, left: 2 })),
    ...press('Keep bidding', 'bidUp', 'Keep bidding', 'bidUp', (w) => w.hotel.put({ bid: 44, left: 2 })),
  })),
  dark({ kind: 'vote', id: 'stop', cam: 'hotel:table', tags: [], set: (r, c, w) => w.hotel.put({ bid: 44, left: 2 }), tag: 'You\'re the professor', q: '44 million dollars. For three people. And it\'s still going up. What do you do?', opts: ['Keep going', 'Stop it'], reply: ['Everybody would.', 'He did, too.'] }),
  dark(say('He stopped it. Enough. He knew who he wanted to work with. Google.', { cam: 'hotel:screen', tags: [], cue: 'warm', set: (r, c, w) => w.hotel.put({ bid: 44, left: 1, done: true }) })),
  now('ilya', { line: 'Ilya left later, and helped start OpenAI. Yes, the ChatGPT one. Now he has his own company.', who: 'Ilya Sutskever' }),
  now('hinton', { date: '2023', line: 'The professor left Google too. To warn people about what he\'d started.', who: 'Geoffrey Hinton' }),
  now('feifei', { line: 'And her? Ask her about it today, and she says three things came together.', tweets: ['1792534962467651908'], who: 'Fei-Fei Li' }),
];

// ---------------------------------------------------------------- scene 12
const friends = [
  dark(say(`${NEAR.all} photos, on threads. Hung up by their dots. Photos with the same colours hang together.`, { cam: 'near:all', cut: true, tags: [], cue: 'curious', set: (r, c, w) => w.near.put({ by: 'dots' }) })),
  dark(say('This elephant\'s best friend? A black cat. Because both are dark. That\'s all a dot knows.', { cam: 'near:pick', tags: [], cue: 'warm', set: (r, c, w) => w.near.put({ by: 'dots', pick: w.near.find(NEAR.id), links: true }) })),
  dark(say('Now forget the dots. Hang them up by those 4,096 lamps.', {
    cam: 'near:all', tags: [], panels: ['friends'], cue: 'tension', set: (r, c, w) => (delete c.flown, w.near.put({ by: 'dots' })),
    ...press('Let them fly', 'flyNear', 'Let them fly', 'flown', (w) => w.near.put({ by: 'meaning' })),
  })),
  dark(say('Cars found cars. Pizza found pizza. Not always. But look. Click one, and see who its friends are.', {
    cam: 'near:all', tags: [], panels: ['friends'], cue: 'wonder', set: (r, c, w) => (delete c.met, w.near.put({ by: 'meaning' }), (w.near.open = true)),
    task: { hint: 'Click a photo', done: (r, s, c, w) => w.near.s.pick >= 0, solve: (r, c, w) => w.near.choose(w.near.find('sportscar-1')) },
  })),
  dark(say('How do you measure “friends”? You know this. From school.', { cam: 'wall:front', cut: true, tags: [], cue: 'curious', ...shorter((k) => apart(k), 2) })),
  dark(say('School did it with two numbers. This is the same thing, with 4,096.', { cam: 'wall:front', tags: [], cue: 'wonder', set: board(apart(2)) })),
  dark(say('So ask Python: who\'s closest to the baby elephant?', { cam: 'near:pick', cut: true, tags: [], set: (r, c, w) => w.near.put({ by: 'meaning', pick: w.near.find(NEAR.me) }), code: CODE5.nearest })),
  dark(say('A thing becomes a place. Alike means close. People call it an [[embedding]].', { cam: 'near:in', tags: [], cue: 'wonder', set: (r, c, w) => w.near.put({ by: 'meaning' }) })),
  now('faceunlock', { line: 'The airport does it. Your phone does it every morning. It just asks: is this face close enough to the one I know?' }),
];

// ---------------------------------------------------------------- scene 13
const without = [
  dark(say('Now take it out. No sliding. Every stop gets its own slide.', {
    cam: 'wall:front', cut: true, tags: [], cue: 'silence', set: (r, c, w) => (delete c.unslid, w.wall.put(cat({ art: knobs(false) }))),
    ...press('Take it out', 'takeSlide', 'Take out the sliding', 'unslid', (w) => w.wall.put(cat({ art: knobs(true) }))),
  })),
  dark(say('29 billion knobs. For the first row. All of AlexNet has 61 million.', { cam: 'wall:front', tags: [], cue: 'silence', set: board(knobs(true)) })),
  now('mammogram', { big: '29% more', line: 'And these wait for one pair of tired eyes. In Sweden, an AI looked too. It helped find 29% more cancers.' }),
  now('waymo', { line: 'This one parks itself. Without eyes, it just parks.' }),
  dark({ kind: 'ask', cam: 'wall:front', cut: true, tags: [], set: board(locks(2)), tag: 'Three keys', q: 'Take away one key. No pictures. Or no gaming cards. Or no Alex. What\'s left?', opts: ['A slower 2012', '1989', 'Half a cat'], right: 1, replies: ['A good idea, waiting for somebody.', 'A good idea in a drawer. For 23 years.'], explain: 'The idea was never the problem.' }),
  now('microphone', { line: 'So was it luck? People still tell that year like a movie.', tweets: ['1971086529280999459'] }),
];

// ---------------------------------------------------------------- scene 14
const yours = [
  dark(say('Your turn. A whole eye, in five lines. One word is missing.', { cam: 'wall:front', cut: true, tags: [], cue: 'curious', set: (r, c, w) => (w.wall.put(cat({ draw: true })), w.wall.scribble(THREE_)), code: CODE5.eye })),
  dark(say('That\'s a real one. Slide, fold, cut. Draw it another number. You know what it\'s doing now.', {
    cam: 'wall:front', tags: [], panels: ['reads'], cue: 'triumph', set: (r, c, w) => w.wall.put(cat({ draw: true })), buttons: [{ label: 'Wipe it', act: 'wipe5' }],
  })),
];

// ---------------------------------------------------------------- scene 15
const KNOBS5 = [['HOW MANY KNOBS', 'dim'], '1989       10 THOUSAND', ['2012       61 MILLION', 'teal'], '2019      1.5 BILLION', '2020      175 BILLION', ['2025        1 TRILLION', 'red']];
const bigger = [
  dark(say('An eye that grew itself. Close yours for a second.', { cam: 'wall:wide', cut: true, tags: [], next: 'Close your eyes', set: wall() })),
  { kind: 'flash', reel: 'eye', cue: 'silence', img: ['fold', 'papert', 'hubel', 'feifei', 'lanparty', 'florence', 'tahoe'] },
  dark(say('But I left something out. Look again at what AlexNet really was.', { cam: 'glass:high', cut: true, tags: [], cue: 'silence', set: (r, c, w) => w.glass.put({ pic: 'cat', upTo: 5 }) })),
  dark(say('It was the 1989 machine. Just… bigger. So everybody had the same idea.', {
    cam: 'flap:front', cut: true, tags: [], cue: 'tension', set: (r, c, w) => (delete c.big, w.flap.put(KNOBS5.slice(0, 2))),
    lines5: KNOBS5, ...press('Bigger', 'bigger5', 'Make it bigger', 'big', (w) => w.flap.put(KNOBS5)),
  })),
  now('dc_inside', { big: '100 million dollars', line: 'That\'s what one big one costs. You pay first. You find out at the end if it\'s any good.' }),
  dark({ kind: 'vote', id: 'bet', cam: 'bedroom:night', cut: true, tags: [], set: (r, c, w) => w.bedroom.put({ cards: 2, on: 1, day: 3 }), tag: 'Your money', q: '100 million, for a machine nobody has ever built. Do you press start?', opts: ['Yes', 'No way', 'Only if I know the score first'], reply: ['Brave. Somebody else was smarter.', 'Fair. Somebody else found a way.', 'You can\'t know the score first. Can you?'] }),
  dark(say('In 2022, a few people wrote down a number. The score of a giant machine. It wasn\'t finished yet.', { cam: 'flap:side', cut: true, tags: [], cue: 'curious', set: (r, c, w) => w.flap.put([['THE GIANT MACHINE', 'dim'], '', 'FINISHED             NO', ['ITS SCORE         KNOWN', 'teal']]) })),
  {
    kind: 'end', cue: 'silence', then: 'Chapter 6', sub: 'Who knew the score?', next: 'Find out',
    lines: ['It gets better when it\'s bigger.', 'Nobody knows why.', 'But their number was right.'],
  },
];

export const SCENES5 = [
  { id: 'quick', title: 'Quick. What is it?', line: 'It takes you a seventh of a second', cue: 'tension', cold: 17, open: { cam: 'wall:front', night: true }, beats: quick },
  { id: 'rules', title: 'Catch the cats', line: 'How it was done for decades', cue: 'curious', beats: rules },
  { id: 'keyhole', title: 'The keyhole', line: 'Look at a little. Look everywhere', cue: 'tension', beats: keyhole },
  { id: 'maths5', title: 'Say it shorter', line: 'One line. The whole eye', cue: 'curious', beats: maths },
  { id: 'sixtyfour', title: 'Sixty-four', line: 'And a real cat, in 1958', cue: 'curious', beats: sixtyfour },
  { id: 'inside', title: 'Walk in', line: 'Something in there knows a face', cue: 'silence', beats: inside },
  { id: 'envelope', title: 'Ready since 1989', line: 'Then why did it wait?', cue: 'curious', beats: envelope },
  { id: 'pictures', title: 'Key one: pictures', line: '14 million of them, by hand', cue: 'warm', beats: pictures },
  { id: 'toys', title: 'Key two: toys', line: 'Thank the gamers', cue: 'tension', beats: toys },
  { id: 'contest', title: 'You against AlexNet', line: 'Florence, 2012', cue: 'tension', beats: contest },
  { id: 'sold', title: 'Room 731', line: 'Three people, for sale', cue: 'curious', beats: sold },
  { id: 'friends', title: 'Who hangs with who', line: 'Photos that find their friends', cue: 'wonder', beats: friends },
  { id: 'blind', title: 'Take it out', line: 'What if nothing slides?', cue: 'silence', beats: without },
  { id: 'eye', title: 'You build an eye', line: 'One word is missing', cue: 'curious', beats: yours },
  { id: 'bigger', title: 'Bigger?', line: 'Somebody wrote down a number', cue: 'wonder', cold: 1, open: { cam: 'wall:wide', night: true }, beats: bigger },
];
