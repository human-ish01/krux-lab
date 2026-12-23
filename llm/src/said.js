// What AlexNet really said. Worked out once by tools/alexnet (see.py, near.py) with the network's own knobs.
import S from './said.json';

export const pct = (p) => (p >= 99.5 ? '99%+' : Math.round(p) + '%');
export const EDGE = S.edge; // the slide that likes dark next to bright
// The window that found faces: { pane, show, loudest, level } and { pic, box }, the portrait and where the card goes.
export const FACE = S.face;
export const FIRST = S.first; // the cat: what it says, and its 4,096 numbers (0 to 9)
export const NEAR = S.near;
export const CONTEST = S.contest;
// The rule game: nine photos, which of them are cats, and which ones each rule would let in.
export const ALBUM = S.album;
