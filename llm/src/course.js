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
//   page   { place, body[] }                           a full page. Rare.
//   a `say` with `code` is a coding step: see coder.js
//
// Photo ids are in photos.json, post ids in tweets.json. `pic: { img, cap }` puts a small photo beside the 3D
// picture. `chat: 'ready' | 'reply' | 'done' | 'peek'` shows our ChatGPT screen.
//
// `cam` is 'set:shot', for example 'rig:wide' or 'tower:chat'. `cut` starts a new
// set with a camera push instead of a move. `set(rig, ctx, world)` changes what is
// on stage. Going Back replays the current scene from its first beat, so a scene
// must set up everything it uses. [[id]] or [[id|words]] links a blackboard page.

import { SCENES } from './chapter1.js';
import { PRACTICE } from './practice.js';

const beats = [];
// `part` groups scenes for the menu and the top bar; `no` counts inside the group.
const ALL = [...SCENES.map((s, k) => ({ ...s, part: 'scene', no: k + 1, of: SCENES.length })), ...PRACTICE.map((s, k) => ({ ...s, part: 'practice', no: k + 1, of: PRACTICE.length }))];
const scenes = ALL.map((s, k) => {
  const at = beats.length;
  const title = { kind: 'title', kicker: s.part === 'practice' ? `Practice · ${s.no} of ${s.of}` : k ? `Scene ${s.no} of ${s.of}` : 'Chapter 1 · The Perceptron', l1: s.title, l2: s.line, sc: k };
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
    minutes: 25,
    practice: 15,
    scenes,
    beats,
  },
];
