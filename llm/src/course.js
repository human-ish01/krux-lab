// The course: chapters, their scenes, and the beats inside each scene.
//
// Beat kinds:
//   title  { kicker, l1, l2 }                          a title card over the last frame
//   say    { text, set?, cam?, panels?, task?, buttons?, emph?, tags?, pic? }
//   photo  { img, when, place?, line?, big?, sub?, quote?, who?, role?, posts?, src? }
//                                                      a real photograph, full screen
//   reel   { place, lead, img, items[], src }          a list, one photograph per word
//   ask    { tag, q, opts[], right, replies?, explain } guess before the answer
//   ways   { q, opts: [{ t, r, good? }] }              several fixes to try; one opens the way
//   vote   { id, q, opts[], reply, recall? }           no right answer; remembered for later
//   page   { place, body[], src? }                     a full page of words. Rare.
//   code   { place, body[], code, out }                the same idea in Python
//
// Photo ids are in photos.json. `pic: { img, cap }` puts a small photo beside the 3D
// picture. `chat: 'ready' | 'reply' | 'done' | 'peek'` shows our ChatGPT screen.
//
// `cam` is 'set:shot', for example 'rig:wide' or 'tower:chat'. `cut` starts a new
// set with a camera push instead of a move. `set(rig, ctx, world)` changes what is
// on stage. Going Back replays the current scene from its first beat, so a scene
// must set up everything it uses. [[id]] or [[id|words]] links a blackboard page.

import { SCENES } from './chapter1.js';

const beats = [];
const scenes = SCENES.map((s, k) => {
  const at = beats.length;
  const title = { kind: 'title', kicker: k ? `Scene ${k + 1} of ${SCENES.length}` : 'Chapter 1 · The Perceptron', l1: s.title, l2: s.line, sc: k };
  const list = s.beats.map((b) => ({ ...b, sc: k }));
  list.splice(s.cold || 0, 0, title);
  beats.push(...list);
  return { ...s, beats: undefined, at, n: s.beats.length + 1 };
});

export const CHAPTERS = [
  {
    id: 'perceptron',
    numeral: '1',
    title: 'The Perceptron',
    logline: 'What is the smallest machine that can learn, and why did it take sixty years to answer you?',
    minutes: 50,
    scenes,
    beats,
  },
];

// What comes next. Each chapter starts at the wall the last one hit.
export const PLAN = [
  { numeral: '2', title: 'Downhill', logline: 'The ground has a billion valleys. Why doesn\'t learning get stuck in the first one?' },
  { numeral: '3', title: 'Blame', logline: 'The answer is wrong. Which of a million knobs did it?' },
  { numeral: '4', title: 'Folds', logline: 'One huge layer fails where five small ones succeed.' },
  { numeral: '5', title: 'AlexNet', logline: 'The same old ideas, a million photos and two gaming cards. Why did it suddenly work?' },
  { numeral: '6', title: 'Bigger', logline: 'Make it larger and it gets better, along a line you can predict. Nobody can fully say why.' },
  { numeral: '7', title: 'Looking inside', logline: 'We built it. We can\'t read it. How do you open one up?' },
  { numeral: '8', title: 'Attention', logline: 'A word means nothing alone. How do words look at each other?' },
  { numeral: '9', title: 'Pictures from noise', logline: 'Start with static. End with a photograph that never happened.' },
];
