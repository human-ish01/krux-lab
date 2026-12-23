// The course: chapters, their scenes, and the beats inside each scene.
//
// Beat kinds:
//   title  { kicker, l1, l2 }                          a title card over the last frame
//   say    { text, set?, cam?, panels?, task?, buttons?, emph?, tags?, pic? }
//   photo  { img, when, line?, date?, big?, quote?, who?, tweets? }
//                                                      a real photograph, full screen, and one line
//   reel   { lead, img, items[] }                      a list, one photograph per word
//   ask    { tag, q, opts[], right, replies?, explain } guess before the answer
//   ways   { q, opts: [{ t, r, good? }] }              several fixes to try; one opens the way
//   vote   { id, q, opts[], reply, recall? }           no right answer; remembered for later
//   flash  { reel, chat?, img[] }                            eyes shut, the whole chapter in half a minute: flash.js
//   end    { lines[], then, sub }                      black, one line at a time, then what comes next
//   page   { place, body[] }                           a full page. Rare.
//   a `say` with `code` is a coding step: see programs.js and coder.js
//
// `task` is { hint, done, init?, solve?, then? }. `solve` does the task for a reader who asks.
//
// `night` turns the lights off around the 3D picture. `next` renames the Next button, and
// `cue` changes the music for one screen. A scene's `open` is put on its title card.
//
// Photo ids are in photos.json, post ids in tweets.json. `pic: { img, cap }` puts a small photo beside the 3D
// picture. `chat: 'ready' | 'reply' | 'done' | 'peek'` shows our ChatGPT screen.
//
// `cam` is 'set:shot', for example 'rig:wide' or 'tower:chat'. `cut` starts a new
// set with a camera push instead of a move. `set(rig, ctx, world)` changes what is
// on stage. Going Back replays the current scene from its first beat, so a scene
// must set up everything it uses. [[id]] or [[id|words]] links a blackboard page.

import { SCENES } from './chapter1.js';
import { SCENES2 } from './chapter2.js';
import { SCENES3 } from './chapter3.js';
import { SCENES4 } from './chapter4.js';
import { SCENES5 } from './chapter5.js';

function build(list, o) {
  const beats = [];
  const scenes = list.map((s, k) => {
    const at = beats.length;
    const title = { kind: 'title', kicker: k ? `Scene ${k + 1} of ${list.length}` : `Chapter ${o.numeral} · ${o.title}`, l1: s.title, l2: s.line, sc: k, ...s.open };
    const own = s.beats.map((b) => ({ ...b, sc: k }));
    own.splice(s.cold || 0, 0, title);
    beats.push(...own);
    return { ...s, beats: undefined, open: undefined, at, n: s.beats.length + 1, codes: s.beats.some((b) => b.code) };
  });
  return { ...o, scenes, beats };
}

export const CHAPTERS = [
  build(SCENES, { id: 'perceptron', numeral: '1', title: 'The Perceptron', hook: 'What is the smallest machine that can learn?', minutes: 45 }),
  build(SCENES2, { id: 'descent', numeral: '2', title: 'Gradient Descent', hook: 'What opened the ground?', minutes: 50 }),
  build(SCENES3, { id: 'blame', numeral: '3', title: 'Backpropagation', hook: 'One wrong word. Who did it?', minutes: 60 }),
  build(SCENES4, { id: 'folds', numeral: '4', title: 'Deep Learning', hook: 'Who folded the paper?', minutes: 55 }),
  build(SCENES5, { id: 'eye', numeral: '5', title: 'AlexNet', hook: 'What was it waiting for?', minutes: 60 }),
];
// What the end of the last chapter points at.
export const SOON = { numeral: '6', hook: 'Who knew the score?' };
