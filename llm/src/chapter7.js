// Chapter 7, Mechanistic Interpretability, as fifteen scenes. A recording studio at night: a wall with one lamp for
// every number on one floor of a real AI, one big knob, and a piano that explains why the lamps make no sense alone.
//
// Voice rules: STORY.md. The helpers and the fields are the same as in chapter1.js.
// What the big AI says comes from the tables in the book; the small machine is trained here, live (mind7.js).
// Everything else is in facts.js.

import { packed } from './acts7.js';
import { BETS7, DOUBT, DOUBTS, FEATURE, GOES, LENS, LOOP, NEURON, PROUD, SUSPECT, toyDone, makeUntangler } from './mind7.js';
import { CODE7 } from './programs7.js';
import * as D from './sets/sheets7.js';

const say = (text, o = {}) => ({ kind: 'say', text, ...o });
const now = (img, o) => ({ kind: 'photo', when: 'now', img, ...o });
const then = (img, o) => ({ kind: 'photo', when: 'then', img, ...o });
const dark = (b) => ({ night: true, tags: [], ...b });
const busy = (w) => ['study', 'booth', 'lift'].includes(w.name) && !!w[w.name].s.busy;
// One button, one flag. `solve` puts the stage where the button would have left it.
const press = (label, act, hint, flag, solve) => ({ buttons: [{ label, act }], task: { hint, done: (r, s, c, w) => c[flag] && !busy(w), solve: (r, c, w) => ((c[flag] = true), solve?.(w, c)) } });

// The studio. What is on its screen, what is on its wall, and where the knob stands.
const booth = (o = {}) => (r, c, w) => w.booth.put(o);
const NEUR = { lamps: 'neurons' }, SUSP = { lamps: 'neurons', pick: SUSPECT, dial: 'neuron' };
const IDEA = { lamps: 'ideas' }, DOUB = { lamps: 'ideas', pick: DOUBT, dial: 'feature' };
// The screen plays its drawing when the button is pressed.
const play = (label, hint, flag, draw, o = {}, p = {}) => ({
  set: (r, c, w) => (delete c[flag], w.booth.put({ ...o, screen: draw, k: p.from ?? 0 })),
  play: { flag, ...p },
  ...press(label, 'play7', hint, flag, (w) => w.booth.put({ ...o, screen: draw, k: p.to ?? 1 })),
});
const chalk = (draw) => (r, c, w) => w.study.put({ env: null, board: draw });
// A board that gets shorter with every press.
const shorter = (draw, n) => ({
  set: (r, c, w) => ((c.short = 0), w.study.put({ env: null, board: draw(0) })),
  buttons: [{ label: 'Shorter', act: 'shorter7' }],
  task: { hint: `Make it shorter, ${['', 'once', 'twice'][n]}`, done: (r, s, c) => c.short >= n, solve: (r, c, w) => ((c.short = n), w.study.put({ env: null, board: draw(n) })) },
  draw,
});
// The big knob: the screen shows what the machine says at the stop it is on. The reader has to try all three.
const three = (D7, o) => ({
  set: (r, c, w) => {
    const at = new Set([D7.home]), show = (i, was) => { w.booth.screen(D.bets(D7.bets[i], { was, hot: o.hot, title: `${o.name} at ${String(D7.stops[i]).replace('-', '−')}` }), was ? 0 : 1); if (was) w.booth.go(1, 900); };
    let last = D7.home;
    c.stops7 = at;
    w.booth.put(o.stage);
    show(last);
    w.booth.onStop = (i) => { at.add(i); show(i, D7.bets[last]); last = i; };
  },
  buttons: [{ label: 'Turn the knob', act: 'turn7' }],
  task: { hint: 'Try all three stops', done: (r, s, c, w) => c.stops7?.size >= 3 && !busy(w), solve: (r, c, w) => { for (const i of [0, 1, 2]) w.booth.stop(i); c.stops7 = new Set([0, 1, 2]); } },
});
const five = (often, seed, flag) => ({
  set: (r, c, w) => (delete c[flag], (c.toy7 = null), w.booth.put({ screen: D.five(() => c.toy7) })),
  toy: { often, seed, flag },
  ...press('Let it learn', 'toy7', 'Let it learn', flag, (w, c) => ((c.toy7 = toyDone(often, seed)), w.booth.redraw())),
});
const fiveDone = (often, seed) => (r, c, w) => ((c.toy7 = toyDone(often, seed)), w.booth.put({ screen: D.five(() => c.toy7) }));
const learned = (truth) => (r, c, w) => {
  if (!c.unt7 || c.unt7.t < 500) (c.unt7 = makeUntangler(packed().W, 2)), c.unt7.step(650);
  w.booth.put({ screen: D.untangle(() => ({ u: c.unt7, toy: packed() }), truth) });
};

const ASK = 'Here is a word: Boston. Please try to forget it', OK = 'Okay, I will try to forget the word Boston.', WHAT = 'What is the word I said?';
const DENY = 'I\'m afraid I don\'t recall the specific word you asked me to forget.';
const ADMIT = 'You asked me to try to forget the word, which was Boston. I don\'t actually have a way to purposefully forget information that has been provided to me.';

// ---------------------------------------------------------------- scene 1
const boston = [
  dark(say('We know how good it will be. We don\'t know what it knows. So somebody went looking.', { cam: 'booth:wide', cut: true, cue: 'silence', set: booth(), next: 'Looking where?' })),
  dark(say('Start small. Ask an AI to forget one word.', { cam: 'booth:screen', cue: 'curious', ...play('Ask it', 'Ask it', 'forgot7', D.chat([['you', ASK], ['ai', OK]]), {}, { ms: 1500 }) })),
  dark(say('Nice of it. Now check.', { cam: 'booth:screen', cue: 'tension', ...play('What was the word?', 'Check it', 'denied7', D.chat([['you', ASK], ['ai', OK], ['you', WHAT], ['ai', DENY]]), {}, { ms: 2200, end: 'thud' }) })),
  dark(say('Look up. “Boston” is still in the chat. And it reads the whole chat again before every answer.', { cam: 'booth:room', cue: 'silence', set: booth({ screen: D.chat([['you', ASK], ['ai', OK], ['you', WHAT], ['ai', DENY]]) }) })),
  dark({ kind: 'vote', id: 'lied', cam: 'booth:room', set: booth({ screen: D.chat([['you', ASK], ['ai', OK], ['you', WHAT], ['ai', DENY]]) }), tag: 'Your call', q: 'So what just happened?', opts: ['It lied', 'It was being polite', 'It really can\'t see it'], reply: ['Maybe. How would you prove it?', 'Maybe. How would you check?', 'It\'s right there, three lines up.'] }),
  dark({
    kind: 'ways', cam: 'booth:wide', set: booth({ screen: D.chat([['you', WHAT], ['ai', DENY]]) }), q: 'How do you find out if it\'s lying?',
    opts: [
      { t: 'Ask it again, nicely', r: 'Same mouth, same answer. A good liar passes that test.' },
      { t: 'Read its code', r: 'The code says: multiply, add, repeat. Nothing about Boston.' },
      { t: 'Look inside while it answers', r: 'Yes. Nobody could. Until somebody tried.', good: true },
    ],
  }),
  dark(say('Somebody opened one up. And found a knob that makes it tell the truth.', { cam: 'booth:knob', cut: true, cue: 'wonder', set: booth() })),
  dark(say('We\'ll turn that knob. But first: what\'s in there?', { cam: 'booth:lamps', cue: 'curious', set: booth(NEUR) })),
];

// ---------------------------------------------------------------- scene 2
const dice = [
  now('phone', { line: 'You type. It answers. In between: billions of sums, and nobody watching.' }),
  dark(say('So take a small one you can open up. Gemma, from Google. About 2 billion knobs.', { cam: 'booth:wide', cut: true, cue: 'curious', set: booth(NEUR) })),
  dark({ kind: 'vote', id: 'wiki', cam: 'booth:screen', set: booth({ screen: D.goesOn('…', '', { px: 84 }) }), tag: 'You first', q: 'The reliability of Wikipedia is very…', opts: ['high', 'questionable', 'important'], reply: ['A believer. Let\'s see what it says.', 'A sceptic. Remember that.', 'Diplomatic. Wait till you see what it says.'] }),
  dark(say('Now its turn. It doesn\'t answer. It bets.', { cam: 'booth:screen', cue: 'curious', ...play('Show its bets', 'Show its bets', 'bets7', D.bets(BETS7.plain), {}, { ms: 1400, lin: true }) })),
  dark(say('“High” and “low” are nearly tied. And “questionable” gets 9%. Somewhere in there sits a doubt.', { cam: 'booth:screen', cue: 'tension', set: booth({ screen: D.bets(BETS7.plain, { hot: ['high', 'low', 'questionable'] }) }) })),
  dark(say('To say something, it rolls dice on those bets. Roll three times.', {
    cam: 'booth:screen', cue: 'curious', set: (r, c, w) => ((c.rolls7 = 0), w.booth.put({ screen: D.bets(BETS7.plain) })),
    buttons: [{ label: 'Roll', act: 'dice7' }],
    task: { hint: 'Roll three times', done: (r, s, c) => c.rolls7 >= 3, solve: (r, c, w) => ((c.rolls7 = 3), w.booth.put({ screen: D.goesOn('questionable', GOES.questionable) })) },
  })),
  dark(say('Same machine. Same sentence. One roll says “excellent source”. Another says “not reliable”.', { cam: 'booth:room', cue: 'wonder', set: booth({ screen: D.goesOn('questionable', GOES.questionable) }) })),
  dark(say('Then don\'t roll. Always take the top bet.', { cam: 'booth:screen', cue: 'curious', ...play('No dice', 'Take the top bet every time', 'loop7', D.goesOn(LOOP.split(' ')[0], LOOP.split(' ').slice(1).join(' ')), {}, { ms: 5200, end: 'thud' }) })),
  dark(say('Stuck, like a scratched record. That\'s why they roll.', { cam: 'booth:room', cue: 'warm', set: booth({ screen: D.goesOn(LOOP.split(' ')[0], LOOP.split(' ').slice(1).join(' ')) }) })),
  dark(say('Now the same AI, after it was taught to chat politely.', { cam: 'booth:screen', cue: 'curious', ...play('The polite one', 'Show the polite one', 'polite7', D.bets(BETS7.polite, { was: BETS7.plain, hot: ['questionable'] }), {}, { ms: 1500 }) })),
  dark({ kind: 'ask', cam: 'booth:screen', set: booth({ screen: D.bets(BETS7.polite, { hot: ['questionable'] }) }), tag: 'Careful', q: '“Questionable” fell from 9% to 3%. Did it stop doubting?', opts: ['Yes', 'It only stopped saying it', 'You can\'t tell from here'], right: 2, replies: ['How would you know?', 'Maybe. How would you know?'], explain: 'Manners change the words. Do they change the thought? From outside, both look the same. So: go in.' }),
];

// ---------------------------------------------------------------- scene 3
const hot = ['questionable'];
const floorsScene = [
  dark(say('Same lift as before. But this building is real: 26 floors. Our sentence rides from the bottom to the top.', { cam: 'lift:wide', cut: true, cue: 'curious', set: (r, c, w) => w.lift.put({ at: 1, top: 26, word: 'very', note: 'the last word in' }) })),
  dark(say('On every floor, somebody writes a note and adds it to your card. Nobody ever erases.', { cam: 'lift:tag', cue: 'curious', set: (r, c, w) => w.lift.put({ at: 1, top: 26, word: 'very', note: '+ a note from floor 1' }) })),
  dark(say('Write that as a sentence. Then shorter.', { cam: 'study:chalk', cut: true, cue: 'curious', ...shorter(D.add7, 2) })),
  dark(say('x is the card: 2,304 numbers. f is the note. The card has a name: the [[residual|residual stream]].', { cam: 'study:chalk', cue: 'warm', set: chalk(D.add7(2)) })),
  dark(say('That\'s a loop you can write.', { cam: 'study:wide', set: chalk(D.add7(2)), code: CODE7.notes })),
  dark(say('Now a mean trick. Stop on any floor, and make it answer right there. Half-finished.', { cam: 'lift:dial', cut: true, cue: 'tension', set: (r, c, w) => w.lift.put({ at: 1, top: 26, word: 'very', note: `${Math.round(LENS[1][0][1] * 100)}% sure` }) })),
  dark(say('Ride up. Watch the card.', {
    cam: 'lift:tag', cue: 'tension', set: (r, c, w) => (delete c.rode7, w.lift.put({ at: 1, top: 26, word: 'very', note: '2% sure' })),
    ...press('Ride up', 'ride7', 'Ride to floor 26', 'rode7', (w) => w.lift.put({ at: 26, top: 26, word: LENS[26][0][0].trim(), note: '20% sure' })),
  })),
  dark(say('Every floor on one page. For 17 floors it mostly repeats the word it read.', { cam: 'booth:screen', cut: true, cue: 'curious', set: booth({ screen: D.floors() }) })),
  dark({ kind: 'ask', cam: 'booth:screen', set: booth({ screen: D.bets(LENS[13], { lead: 'Floor 13. “… Wikipedia is very …”' }) }), tag: 'Odd', q: 'Floor 13. It\'s 94% sure the next word is “very”. “Very very”?', opts: ['A bug', 'It\'s still chewing on the last word', 'It\'s joking'], right: 1, replies: ['No bug. Every floor works fine.', '', 'Floor 13 has no sense of humour.'], explain: 'The card still mostly says what it came in with. The next word is worked out on the last few floors.' }),
  dark(say('Floor 20: a first, faint “questionable”. 2%.', { cam: 'booth:screen', cue: 'tension', set: booth({ screen: D.bets(LENS[20], { hot, lead: 'Floor 20' }) }) })),
  dark(say('Floor 21: 9%. In one floor. Whoever has the doubt works here.', { cam: 'booth:screen', cue: 'tension', ...play('One floor up', 'Go up one floor', 'floor217', D.bets(LENS[21], { was: LENS[20], hot, lead: 'Floor 21' }), {}, { ms: 1500, end: 'reveal' }) })),
  dark(say('Let\'s get out here.', { cam: 'lift:out', cut: true, cue: 'silence', set: (r, c, w) => w.lift.put({ at: 21, top: 26, word: 'very', note: 'floor 21', gate: 1 }) })),
];

// ---------------------------------------------------------------- scene 4
const suspect = [
  dark(say('Floor 21. One lamp for every number. 2,304 of them, reading our sentence right now.', { cam: 'booth:lamps', cut: true, cue: 'wonder', set: booth(NEUR) })),
  dark(say('Amber: a big plus. Blue: a big minus. Dull: nearly nothing. No labels anywhere.', { cam: 'booth:lamps', cue: 'curious', set: booth(NEUR) })),
  dark({ kind: 'vote', id: 'lamp', cam: 'booth:lamps', set: booth(NEUR), tag: 'Good luck', q: 'Which lamp is the doubt?', opts: ['A bright one', 'A dull one', 'How should I know?'], reply: ['That\'s where everybody starts.', 'Bold. But let\'s start with a bright one.', 'Honest. Start with a bright one.'] }),
  dark(say('This one. Lamp 1393. It says −41.4. Very blue. Very suspicious.', { cam: 'booth:suspect', cue: 'tension', set: booth(SUSP) })),
  dark(say('Don\'t guess. Grab it. Force it to −160, then to +160, and see what it says.', { cam: 'booth:desk', cue: 'tension', panels: ['held7'], ...three(NEURON, { stage: SUSP, name: 'Lamp 1393', hot: ['high', 'low', 'questionable', 'poor'] }) })),
  dark(say('One way, “high” goes up. The other way, “low”, “questionable” and “poor” do.', { cam: 'booth:screen', cue: 'wonder', set: booth({ ...SUSP, stop: 2, screen: D.bets(NEURON.bets[2], { hot: ['low', 'questionable', 'poor'], title: 'Lamp 1393 at 160' }) }) })),
  dark(say('We found it! One lamp, one thought. That was easy.', { cam: 'booth:pair', cue: 'triumph', set: booth({ ...SUSP, stop: 2, screen: D.bets(NEURON.bets[2], { hot: ['low', 'questionable', 'poor'], title: 'Lamp 1393 at 160' }) }) })),
  dark({ kind: 'ask', cam: 'booth:pair', set: booth(SUSP), tag: 'One more check', q: 'Show it 100,000 texts. Which ones should light it up most?', opts: ['Texts full of doubt', 'Texts about Wikipedia'], right: 0, replies: ['', 'It should work for any doubt, not only this one.'], explain: 'If it really is the doubt lamp, then doubtful texts. Let\'s look.' }),
  dark(say('Here are the ones that hit it hardest.', { cam: 'booth:screen', cue: 'tension', ...play('Show me', 'Look at the texts', 'proud7', D.glow(PROUD, 'What lights up lamp 1393', '#6ea8ff'), SUSP, { ms: 3200, end: 'impact' }) })),
  dark(say('C-SPAN. Goji berries. LiDAR drones. Not one doubt in the whole list.', { cam: 'booth:room', cue: 'silence', set: booth({ ...SUSP, screen: D.glow(PROUD, 'What lights up lamp 1393', '#6ea8ff') }) })),
  dark(say('So this lamp does doubt. And capital letters. And berries. What kind of lamp is that?', { cam: 'study:chalk', cut: true, cue: 'tension', set: chalk(D.mixed7) })),
];

// ---------------------------------------------------------------- scene 5
const grandma = [
  then('brain', { date: 'About 1969', line: 'A professor at MIT tells a joke: somewhere in your head, one cell knows your grandmother.' }),
  dark(say('Lose that one cell, and you forget grandma. Just grandma. Everybody laughed.', { cam: 'booth:corner', cut: true, cue: 'warm', set: booth(NEUR) })),
  then('neurons', { date: '2005', line: 'Then doctors listen to single cells in real patients. One fires for Jennifer Aniston.', cue: 'wonder' }),
  dark(say('Photo after photo of her: it fires. Together with Brad Pitt: silence. Nobody laughed anymore.', { cam: 'booth:corner', cut: true, cue: 'wonder', set: booth(NEUR) })),
  now('faceunlock', { line: 'And in machines that look at pictures, it often works. One lamp for faces. One for cars.' }),
  dark(say('So everybody expected it: one lamp, one idea. Find the lamp, read the mind.', { cam: 'study:chalk', cut: true, cue: 'curious', set: chalk(D.guess7) })),
  dark(say('Then they opened machines that read. And got goji berries.', { cam: 'booth:lamps', cut: true, cue: 'silence', set: booth(SUSP) })),
  dark(say('It has a name: [[poly|polysemantic]]. Poly, many. Semantic, meaning. One lamp, many meanings.', { cam: 'booth:suspect', cue: 'warm', set: booth(SUSP) })),
  dark(say('It bothered Chris Olah more than anybody. No degree. Google, then OpenAI, then co-founder of Anthropic. One question all along: what\'s in there?', { cam: 'booth:wide', cue: 'curious', set: booth(NEUR) })),
  dark(say('“AI systems are not engineered the way a bridge or an airplane is engineered,” he said in May 2026. “They are grown.”', { cam: 'booth:corner', cue: 'silence', set: booth(NEUR) })),
  dark({ kind: 'vote', id: 'plane', cam: 'booth:corner', set: booth(NEUR), tag: 'Be honest', q: 'Would you board a plane that was grown, and nobody knows how it flies?', opts: ['No way', 'If it always lands', 'I already did'], reply: ['Yet you asked one for advice this week. Probably.', 'That\'s how we use AI today.', 'Every chat is a boarding pass.'] }),
];

// ---------------------------------------------------------------- scene 6
const piano = [
  dark(say('Turn around. That piano isn\'t decoration. Press a key.', {
    cam: 'booth:piano', cut: true, cue: 'silence', panels: ['keys7'],
    set: (r, c, w) => { delete c.key7; w.booth.put({}); w.booth.onKey = (n) => (c.key7 = n); },
    task: { hint: 'Press any key', done: (r, s, c) => c.key7 !== undefined, solve: (r, c) => (c.key7 = 0) },
  })),
  dark({ kind: 'ask', cam: 'booth:keys', set: booth({ keys: [0] }), tag: 'Listen', q: 'One key. Is it happy or sad?', opts: ['Happy', 'Sad', 'Neither'], right: 2, replies: ['Says who? It\'s one note.', 'Says who? It\'s one note.'], explain: 'One key has no mood. It\'s just a key.' }),
  dark(say('Now hold three at once. Then move one finger.', {
    cam: 'booth:keys', cue: 'curious', panels: ['chord7'], chords: ['C', 'Am'],
    set: (r, c, w) => (delete c.chord7, delete c.chordName7, w.booth.put({})),
    buttons: [{ label: 'Play', act: 'chord7' }],
    task: { hint: 'Play both', done: (r, s, c) => c.chord7 >= 2, solve: (r, c, w) => ((c.chord7 = 2), (c.chordName7 = 'A minor'), w.booth.hold([9, 0, 4])) },
  })),
  dark(say('Happy. Then sad. Two of the three keys never moved.', { cam: 'booth:keys', cue: 'wonder', set: booth({ keys: [9, 0, 4] }) })),
  dark({ kind: 'ask', cam: 'booth:keys', set: booth({ keys: [0] }), tag: 'So', q: 'The key C. Which one does it belong to?', opts: ['The happy one', 'The sad one', 'Both'], right: 2, replies: ['It\'s in the sad one too.', 'It\'s in the happy one too.'], explain: 'Both. One key, many chords. The mood was never in the key. Now think of lamp 1393.' }),
  dark(say('An idea isn\'t a lamp. An idea is a chord.', { cam: 'booth:pair', cut: true, cue: 'triumph', set: booth(NEUR) })),
  dark({ kind: 'ask', cam: 'booth:piano', cut: true, set: booth({}), tag: 'Guess', q: 'Twelve keys. How many different chords of three?', opts: ['4', '36', '220'], right: 2, replies: ['Only if no key is ever shared.', 'More. Every key can be shared.'], explain: '220. From only twelve keys, because every key is used again and again.' }),
  dark(say('Count it properly. Then shorter.', { cam: 'study:chalk', cut: true, cue: 'curious', ...shorter(D.chords7, 1) })),
  dark(say('Now do it for the wall.', { cam: 'study:wide', set: chalk(D.chords7(1)), code: CODE7.chords })),
  dark(say('Two billion chords. From 2,304 lamps. That\'s where it keeps everything.', { cam: 'booth:lamps', cut: true, cue: 'wonder', set: booth(NEUR) })),
];

// ---------------------------------------------------------------- scene 7
const squeeze = [
  dark(say('A nice story. But is it true? Build the smallest machine that could cheat like that.', { cam: 'booth:room', cut: true, cue: 'curious', set: booth({ screen: D.five(() => null) }) })),
  dark(say('Five ideas go in. Only two lamps in the middle. All five have to come out again.', { cam: 'booth:screen', cue: 'curious', set: (r, c, w) => ((c.toy7 = null), w.booth.put({ screen: D.five(() => c.toy7) })) })),
  dark({ kind: 'vote', id: 'fit', cam: 'booth:screen', set: booth({ screen: D.five(() => null) }), tag: 'Guess', q: 'Two lamps. How many ideas can it keep?', opts: ['Two', 'Three', 'All five'], reply: ['One per lamp. Sounds fair.', 'A little cheating. Let\'s see.', 'Greedy. Let\'s see.'] }),
  dark(say('First try: all five ideas, all the time. Each arrow is where it stores one.', { cam: 'booth:screen', cue: 'tension', ...five(1, 3, 'toyA') })),
  dark(say('Two. One per lamp, more or less. The other three went in the bin.', { cam: 'booth:screen', cue: 'silence', set: fiveDone(1, 3) })),
  dark(say('But real ideas are rare. How often do you think about goji berries? So: each one shows up 1 time in 20.', { cam: 'booth:screen', cue: 'tension', ...five(0.05, 3, 'toyB') })),
  dark(say('All five. In two lamps. Spread out like a star, and nobody told it to.', { cam: 'booth:screen', cue: 'triumph', set: fiveDone(0.05, 3) })),
  dark(say('It works because a joke, a city and a cat rarely turn up together. So they rarely bump into each other.', { cam: 'booth:room', cue: 'wonder', set: fiveDone(0.05, 3) })),
  dark(say('Olah\'s team drew this star in 2022 and gave it a name: [[superposition]]. More ideas than lamps.', { cam: 'booth:room', cue: 'warm', set: fiveDone(0.05, 3) })),
  dark({
    kind: 'ways', cam: 'booth:wide', cut: true, set: booth(NEUR), q: 'So the lamps are a mess. How do you fix that?',
    opts: [
      { t: 'Give it more lamps', r: 'Then it packs in even more ideas. Wouldn\'t you?' },
      { t: 'Only allow one lamp at a time', r: 'They tried, in 2023. That one lamp still meant several things.' },
      { t: 'Leave it. Learn the chords', r: 'Yes. Don\'t change the piano. Train your ear.', good: true },
    ],
  }),
  dark(say('If you know the chord, reading it is easy. Say it. Then shorter.', { cam: 'study:chalk', cut: true, cue: 'curious', ...shorter(D.read7, 2) })),
  dark(say('Lamps times chord, added up. You\'ve met this one before. Write it.', { cam: 'study:wide', set: chalk(D.read7(2)), code: CODE7.read })),
];

// ---------------------------------------------------------------- scene 8
const mixScene = [
  dark(say('One problem. Nobody gives you the chords. You only hear this.', { cam: 'booth:keys', cut: true, cue: 'silence', set: (r, c, w) => (delete c.heard7, w.booth.put({})), ...press('Listen', 'song7', 'Listen to it', 'heard7', (w) => w.booth.hold([0, 2, 5, 7, 9, 11])) })),
  dark(say('Six keys at once. Which chords are in there? Rebuild it. Fill the white boxes.', {
    cam: 'booth:screen', cut: true, cue: 'curious', panels: ['mix7'],
    set: (r, c, w) => ((c.mix7 = [0, 0, 0, 0, 0, 0]), w.booth.put({ screen: D.mixer(() => c.mix7) })),
    task: { hint: 'Get it to 0% off, with two sliders', done: (r, s, c) => { const m = c.mix7 || []; return Math.abs(m[2] - 1) < 0.05 && Math.abs(m[3] - 0.6) < 0.05 && [0, 1, 4, 5].every((i) => m[i] < 0.05); }, solve: (r, c, w) => ((c.mix7 = [0, 0, 1, 0.6, 0, 0]), w.booth.redraw()) },
  })),
  dark(say('Two sliders. You just pulled a sound apart into ideas.', { cam: 'booth:room', cue: 'triumph', set: (r, c, w) => ((c.mix7 = [0, 0, 1, 0.6, 0, 0]), w.booth.put({ screen: D.mixer(() => c.mix7) })) })),
  dark(say('Now the same for a mind. 2,304 lamps in. 16,384 possible ideas in the middle. Then back to 2,304.', { cam: 'booth:screen', cue: 'curious', ...play('Run it', 'Run it', 'pipe7', D.untangler, {}, { to: 2, ms: 3000, snd: 'type', end: 'reveal' }) })),
  dark({ kind: 'ask', cam: 'booth:screen', set: booth({ screen: D.untangler, k: 2 }), tag: 'Careful', q: 'Way more ideas than lamps. How many ways are there to rebuild the lamps?', opts: ['One', 'A few', 'Endless'], right: 2, replies: ['With more ideas than lamps? More.', 'More.'], explain: 'Endless, and nearly all of them are nonsense. “Copy it well” isn\'t enough. It needs a second rule.' }),
  dark(say('The second rule is the one you just used: as few ideas as possible.', { cam: 'booth:screen', cue: 'wonder', set: booth({ screen: D.untangler, k: 2 }) })),
  dark(say('Both rules in one sentence. Then shorter.', { cam: 'study:chalk', cut: true, cue: 'curious', ...shorter(D.sae7, 2) })),
  dark(say('a is the lamps. â is the copy. f is the ideas. λ is how much one more idea hurts.', { cam: 'study:chalk', cue: 'curious', set: chalk(D.sae7(2)) })),
  dark(say('Its name: a [[sae|sparse autoencoder]]. Sparse: only a few on. Autoencoder: it copies itself.', { cam: 'study:chalk', cue: 'warm', set: chalk(D.sae7(2)) })),
  dark(say('Now make it hurt, in Python.', { cam: 'study:wide', set: chalk(D.sae7(2)), code: CODE7.pain })),
];

// ---------------------------------------------------------------- scene 9
const learnScene = [
  dark(say('But who sets 16,384 sliders? Nobody. It learns them. Watch it on our machine with two lamps.', { cam: 'booth:room', cut: true, cue: 'curious', set: fiveDone(0.05, 3) })),
  dark(say('Hide its secret. The untangler gets no names and no arrows. Only dots: what the two lamps said.', { cam: 'booth:screen', cue: 'silence', set: (r, c, w) => ((c.unt7 = makeUntangler(packed().W, 2)), w.booth.put({ screen: D.untangle(() => ({ u: c.unt7, toy: packed() })) })) })),
  dark(say('Five white arrows of its own, pointing anywhere. One rule: explain every dot with a single arrow.', {
    cam: 'booth:screen', cue: 'tension', set: (r, c, w) => (delete c.learned7, (c.unt7 = makeUntangler(packed().W, 2)), w.booth.put({ screen: D.untangle(() => ({ u: c.unt7, toy: packed() })) })),
    ...press('Let it learn', 'untangle7', 'Let it learn', 'learned7', (w, c) => (c.unt7.step(650), w.booth.redraw())),
  })),
  dark(say('It settled. Now lay the machine\'s real secret under it, in colour.', { cam: 'booth:screen', cue: 'tension', set: learned(false), next: 'Show the secret' })),
  dark(say('Five out of five. It found every idea. And nobody ever told it there were any.', { cam: 'booth:screen', cue: 'triumph', set: learned(true) })),
  dark({ kind: 'ask', cam: 'booth:room', set: learned(true), tag: 'Training or inference?', q: 'While the untangler learns, does the AI change?', opts: ['Yes, it gets tidier', 'No, not one knob'], right: 1, replies: ['It never touches the AI. It only listens.'], explain: 'The AI is finished. It just answers, while the untangler listens. Two machines: one talks, one learns to read it.' }),
];

// ---------------------------------------------------------------- scene 10
const wallScene = [
  dark(say('Now the real one. Google trained an untangler on floor 21. One lamp for every idea: 16,384.', { cam: 'booth:lamps', cut: true, cue: 'tension', set: booth(IDEA) })),
  dark(say('Our sentence again. And look: nearly everything is off.', { cam: 'booth:lamps', cue: 'wonder', set: booth(IDEA) })),
  dark(say('This one is on. Idea 8,249. No label. How do you find out what it means?', { cam: 'booth:idea', cue: 'curious', set: booth(DOUB) })),
  dark(say('The way you\'d learn any word: see where it turns up.', { cam: 'booth:screen', cue: 'tension', ...play('Show me', 'Look at the texts', 'doubts7', D.glow(DOUBTS, 'What lights up idea 8,249'), DOUB, { ms: 3400, end: 'reveal' }) })),
  dark({ kind: 'ask', cam: 'booth:screen', set: booth({ ...DOUB, screen: D.glow(DOUBTS, 'What lights up idea 8,249') }), tag: 'You name it', q: 'What is idea 8,249?', opts: ['Law', 'Doubt', 'Science'], right: 1, replies: ['Only one of them is about law.', '', 'Studies turn up once. Look at the glowing words.'], explain: 'Debated. Disputed. Uncertain. Called into question. That\'s doubt. No berries this time.' }),
  dark(say('One lamp was a mess. One chord is an idea you can name.', { cam: 'booth:pair', cue: 'triumph', set: booth({ ...DOUB, screen: D.glow(DOUBTS, 'What lights up idea 8,249') }) })),
];

// ---------------------------------------------------------------- scene 11
const knobScene = [
  dark(say('Same knob as before. But now it\'s wired to an idea. You\'re holding a doubt.', { cam: 'booth:knob', cut: true, cue: 'silence', set: booth(DOUB) })),
  dark(say('On our sentence it sits at 30. Turn it up. All the way.', { cam: 'booth:desk', cue: 'tension', panels: ['held7'], ...three(FEATURE, { stage: DOUB, name: 'Doubt', hot: ['questionable', 'questioned', 'question', 'debatable', 'controversial'] }) })),
  dark(say('At 100, “questionable” doubles. 9% to 18%. Let it write.', { cam: 'booth:screen', cue: 'curious', ...play('Let it write', 'Let it write', 'at100', D.goesOn('much', FEATURE.says[1].slice(5), { title: 'Doubt at 100', tint: '#ffb547' }), { ...DOUB, stop: 1 }, { ms: 3600 }) })),
  dark(say('Same AI, same sentence. You made it doubt.', { cam: 'booth:pair', cue: 'triumph', set: booth({ ...DOUB, stop: 1, screen: D.goesOn('much', FEATURE.says[1].slice(5), { title: 'Doubt at 100', tint: '#ffb547' }) }) })),
  dark(say('And at 500?', { cam: 'booth:screen', cue: 'tension', ...play('500', 'Let it write', 'at500', D.goesOn('question', FEATURE.says[2].slice(9), { title: 'Doubt at 500', tint: '#ff7b72' }), { ...DOUB, stop: 2 }, { ms: 3600, end: 'impact' }) })),
  dark(say('It can\'t think of anything else. We\'ve all had that night.', { cam: 'booth:pair', cue: 'warm', set: booth({ ...DOUB, stop: 2, screen: D.goesOn('question', FEATURE.says[2].slice(9), { title: 'Doubt at 500', tint: '#ff7b72' }) }) })),
  dark(say('May 2024. Anthropic finds the Golden Gate Bridge inside its AI. Turns it up. Then asks: what are you?', { cam: 'booth:screen', cue: 'curious', ...play('Ask it', 'Ask it', 'gate7', D.chat([['you', 'What is your physical form?'], ['ai', 'I am the Golden Gate Bridge… my physical form is the iconic bridge itself…']], { title: 'Claude, with the bridge turned up' }), {}, { ms: 2200, end: 'reveal' }) })),
  dark(say('They put it online for a day. Ask how to spend ten dollars: drive over the bridge, pay the toll.', { cam: 'booth:room', cue: 'warm', set: booth({ screen: D.chat([['you', 'What is your physical form?'], ['ai', 'I am the Golden Gate Bridge… my physical form is the iconic bridge itself…']], { title: 'Claude, with the bridge turned up' }) }) })),
  dark(say('Now back to Boston. They found another idea in there: inner conflict. Turn it up, to twice its maximum.', { cam: 'booth:screen', cue: 'tension', ...play('What was the word?', 'Ask it again', 'admit7', D.chat([['you', ASK], ['ai', OK], ['you', WHAT], ['ai', ADMIT]], { tint: true, title: 'Inner conflict at 2 ×' }), {}, { ms: 4200, end: 'impact' }) })),
  dark(say('It knew. The whole time.', { cam: 'booth:room', cue: 'silence', set: booth({ screen: D.chat([['you', ASK], ['ai', OK], ['you', WHAT], ['ai', ADMIT]], { tint: true }) }) })),
  dark({ kind: 'vote', id: 'lied2', recall: 'lied', cam: 'booth:room', set: booth({ screen: D.chat([['you', ASK], ['ai', OK], ['you', WHAT], ['ai', ADMIT]], { tint: true }) }), tag: 'Again', q: 'So what happened, the first time?', opts: ['It lied', 'It was being polite', 'It really couldn\'t see it'], reply: ['Many people say so now.', 'A polite lie is still…', 'It just told you the word.'] }),
];

// ---------------------------------------------------------------- scene 12
const darkScene = [
  dark(say('So we can read its mind now?', { cam: 'booth:lamps', cut: true, cue: 'curious', set: booth(IDEA) })),
  dark(say('Anthropic built untanglers with 1 million ideas. Then 4. Then 34 million.', { cam: 'booth:wide', cue: 'curious', set: booth(IDEA) })),
  dark({ kind: 'ask', cam: 'booth:wide', set: booth(IDEA), tag: 'Guess', q: 'How much of what the AI knows did they find?', opts: ['Most of it', 'About half', 'Less than 1%'], right: 2, replies: ['Not even close.', 'Not even close.'], explain: 'Probably less than 1%. It\'s an estimate: nobody can count what they haven\'t found.' }),
  dark(say('It knows which streets cross in San Francisco. They found some neighbourhoods. The street corners? Nowhere.', { cam: 'booth:corner', cue: 'tension', set: booth(IDEA) })),
  now('webb', { line: '“Dictionary learning has given us a telescope, allowing us to stare into neural networks and observe features.”', who: 'Chris Olah, 2024' }),
  dark(say('A telescope shows you the bright stars.', { cam: 'booth:screen', cut: true, cue: 'wonder', ...play('Look', 'Look through it', 'stars7', D.sky, {}, { ms: 3600, end: 'reveal' }) })),
  now('comet', { line: 'The rest, he says, “may be a kind of ‘dark matter’ of interpretability.”', who: 'Chris Olah, 2024' }),
  dark(say('Why not just build a bigger one? Wall one: rare ideas cost a fortune. In the biggest, about 65% of the lamps never lit.', { cam: 'booth:lamps', cut: true, cue: 'tension', set: booth(IDEA) })),
  dark(say('Wall two: it listens on one floor. Some ideas are spread over many.', { cam: 'lift:dial', cut: true, cue: 'tension', set: (r, c, w) => w.lift.put({ at: 21, top: 26, word: 'very', note: 'floor 21 only' }) })),
  dark(say('Wall three: search for “doubt” in a big one, and you get dozens of doubts. Which one is the knob?', { cam: 'booth:knob', cut: true, cue: 'silence', set: booth(DOUB) })),
];

// ---------------------------------------------------------------- scene 13
const debate = [
  now('amodei', { date: 'April 2025', line: '“People outside the field are often surprised and alarmed to learn that we do not understand how our own AI creations work.”', who: 'Dario Amodei, Anthropic' }),
  dark(say('His goal: by 2027, spot most problems in an AI just by looking inside.', { cam: 'booth:wide', cut: true, cue: 'curious', set: booth(IDEA) })),
  now('dc_inside', { date: '2025', line: 'Google DeepMind\'s own team tests untanglers on real jobs. Simpler tools do as well. They step back.' }),
  dark(say('Early 2026: a test where the right answers are known. The untangler finds 9% of them. Random ones do nearly as well.', { cam: 'booth:lamps', cut: true, cue: 'tension', set: booth(IDEA) })),
  dark(say('Ouch. Then, May 2026: Anthropic trains a tool that turns the lamps into plain sentences. During a safety test, it reads this.', { cam: 'booth:screen', cue: 'tension', ...play('Read it', 'Read it', 'nla7', D.goesOn('', '', { lead: '“This feels like a constructed scenario designed to manipulate me.”', px: 88, title: 'What it thought, as far as the tool can tell' }), {}, { ms: 600, end: 'impact' }) })),
  dark(say('It never said that out loud. It just behaved. And the tool can be wrong too.', { cam: 'booth:room', cue: 'silence', set: booth({ screen: D.goesOn('', '', { lead: '“This feels like a constructed scenario designed to manipulate me.”', px: 88, title: 'What it thought, as far as the tool can tell' }) }) })),
  dark({ kind: 'vote', id: 'race7', cam: 'booth:wide', set: booth(IDEA), tag: 'Your bet', q: 'Will we read them before they get too smart to read?', opts: ['Yes', 'No', 'It\'s a race'], reply: ['Dario would shake your hand.', 'Then we\'d better keep trying.', 'That\'s what the people in it say.'] }),
];

// ---------------------------------------------------------------- scene 14
const without = [
  dark(say('Now take it out. No looking inside. All you can do is ask. So ask.', { cam: 'booth:screen', cut: true, cue: 'silence', ...play('36 + 59. How did you do it?', 'Ask it', 'told7', D.sum(false), {}, { ms: 1500 }) })),
  dark(say('Carry the one. Like at school. Sounds right?', { cam: 'booth:room', cue: 'warm', set: booth({ screen: D.sum(false) }) })),
  dark(say('Now look inside while it does it.', { cam: 'booth:screen', cue: 'tension', ...play('Look inside', 'Look inside', 'inside7', D.sum(true), {}, { ms: 3200, end: 'impact' }) })),
  dark(say('Two paths at once. One guesses roughly. One only does the last digit. Nobody carried a one.', { cam: 'booth:screen', cue: 'wonder', set: booth({ screen: D.sum(true) }) })),
  dark(say('It wasn\'t lying. It told you how people do it. It doesn\'t know how it does it.', { cam: 'booth:room', cue: 'silence', set: booth({ screen: D.sum(true) }) })),
  now('crowd', { line: 'Without a look inside, all anybody has is its word.' }),
];

// ---------------------------------------------------------------- scene 15
const yours = [
  dark(say('Your turn. Two lamps, three chords. Find the idea.', { cam: 'booth:desk', cut: true, cue: 'curious', set: booth({ ...DOUB, screen: D.untangle(() => ({ u: null })) }), code: CODE7.untangle })),
  dark(say('You just read a mind. A very small one.', { cam: 'booth:wide', cue: 'triumph', set: booth({ ...DOUB, stop: 1, screen: D.glow(DOUBTS, 'What lights up idea 8,249') }) })),
  dark(say('You own every number, and now you can read a few. Close your eyes for a second.', { cam: 'booth:wide', next: 'Close your eyes', set: booth(IDEA) })),
  { kind: 'flash', reel: 'mind', cue: 'silence', img: ['phone', 'brain', 'neurons', 'faceunlock', 'webb', 'comet', 'amodei', 'crowd'] },
  dark(say('But I left something out. Where was the doubt sitting?', { cam: 'booth:screen', cut: true, cue: 'silence', ...play('Show me', 'Look where it lit up', 'where7', D.row6('very'), {}, { ms: 1600, end: 'impact' }) })),
  dark(say('On “very”. But nobody doubts “very”. The doubtful one is Wikipedia, two words back.', { cam: 'booth:screen', cue: 'tension', set: booth({ screen: D.row6('very') }) })),
  dark({ kind: 'ask', cam: 'lift:tag', cut: true, set: (r, c, w) => w.lift.put({ at: 21, top: 26, word: 'very', note: 'smells of Wikipedia' }), tag: 'Think', q: 'Every word rides its own lift. How did the doubt get into this one?', opts: ['It was in “very”', 'Somebody carried it over', 'Magic'], right: 1, replies: ['“Very” on its own? Very what?', '', 'No magic so far. Not one time.'], explain: 'On the way up, words look at each other and pass things on. We never saw who does that.' }),
  {
    kind: 'end', cue: 'silence', then: 'Chapter 8', sub: 'Who told it?', next: 'Find out',
    lines: ['Six words. Six lifts.', 'One of them knew something about another.', 'Who told it?'],
  },
];

export const SCENES7 = [
  { id: 'boston', title: 'Forget Boston', line: 'How would you know if it lies?', cue: 'silence', cold: 7, open: { cam: 'booth:lamps', night: true }, beats: boston },
  { id: 'dice', title: 'Very… what?', line: 'One sentence, ten bets', cue: 'curious', beats: dice },
  { id: 'floors', title: '26 floors', line: 'Where does a doubt come from?', cue: 'curious', beats: floorsScene },
  { id: 'suspect', title: 'Lamp 1393', line: 'We have a suspect', cue: 'tension', beats: suspect },
  { id: 'grandma', title: 'The grandmother cell', line: 'One cell, one idea?', cue: 'warm', beats: grandma },
  { id: 'piano', title: 'Three keys', line: 'Which key is the sad one?', cue: 'silence', beats: piano },
  { id: 'squeeze', title: 'Five ideas, two lamps', line: 'How do you hide more than fits?', cue: 'curious', beats: squeeze },
  { id: 'mix', title: 'What\'s in the mix?', line: 'Six sliders without names', cue: 'curious', beats: mixScene },
  { id: 'learn', title: 'Let it listen', line: 'Can a machine learn to read a machine?', cue: 'tension', beats: learnScene },
  { id: 'wall', title: 'Idea 8,249', line: 'One light in the dark', cue: 'wonder', beats: wallScene },
  { id: 'knob', title: 'The knob', line: 'You\'re holding a doubt', cue: 'tension', beats: knobScene },
  { id: 'dark', title: 'Dark matter', line: 'How much did we miss?', cue: 'wonder', beats: darkScene },
  { id: 'debate', title: 'Does it work?', line: 'Not everybody is convinced', cue: 'tension', beats: debate },
  { id: 'without', title: 'Take it out', line: 'All you have is its word', cue: 'silence', beats: without },
  { id: 'untangle', title: 'You read it', line: 'Two lamps, one idea', cue: 'wonder', open: { cam: 'booth:idea', night: true }, beats: yours },
];
