import { CodeLab } from '../labs/code.js';
import { store } from '../store.js';

const FIRST = `void setup() {
  face(HAPPY);
}

void loop() {
}
`;
const NO = `void setup() {
  face(CALM);
}

void loop() {
  servo(HEAD, 40);
  delay(700);
  servo(HEAD, -40);
  delay(700);
}
`;
const SEE = `void setup() {
}

void loop() {
  if (motion()) {
    face(HAPPY);
    look(YOU);
  } else {
    face(SLEEPY);
    look(AWAY);
  }
  delay(50);
}
`;
const DANCE = `int big = 65;    // how far the knee bends
int small = 50;

void loop() {
  if (heard(HELLO)) {
    face(LOVE);
    say(HELLO);
    delay(800);
  }
  if (heard(DANCE)) {
    dance();
  }
  face(CALM);
  look(YOU);
  delay(50);
}

void dance() {
  face(HAPPY);
  for (int i = 0; i < 6; i++) {
    servo(LEFT_KNEE, big);
    servo(RIGHT_KNEE, small);
    servo(HEAD, 30);
    delay(300);
    servo(LEFT_KNEE, small);
    servo(RIGHT_KNEE, big);
    servo(HEAD, -30);
    delay(300);
  }
  servo(LEFT_KNEE, 57);
  servo(RIGHT_KNEE, 57);
}
`;
export const MINE = `// Your program. It comes with you to the end of the course.
void setup() {
  say(HELLO);
}

void loop() {
  if (motion()) {
    face(HAPPY);
    look(YOU);
  } else {
    face(SLEEPY);
    look(AWAY);
  }
  if (heard(HELLO)) {
    face(LOVE);
    say(HAPPY);
    delay(1200);
  }
  delay(50);
}
`;

export default {
  id: 'code', title: 'Tell it what to do', minutes: 14,
  logline: 'Your first robot program, your first bug, and the one line nobody can write.',
  async run(ctx) {
    const { say, duck, sim } = ctx;
    ctx.shot({ target: [0, 0, 0.21], dist: 1.15, az: 24, el: 8, dur: 0 });
    ctx.stage.frameAt(innerWidth > 900 ? innerWidth * 0.12 : 0, -40);
    ctx.music('curious');
    await ctx.title('Chapter 10', 'Tell it what to do.', 'It will do exactly that.');
    await say('If you\'ve never written a line of code: good. You\'re about to write one that moves something. Most people never get that as their first.');
    ctx.hush();
    const lab = new CodeLab(ctx);
    lab.src = FIRST;
    await say('A robot program has two parts. [[setup|setup]] runs once, when it wakes up. loop runs again and again until the battery is flat.');
    ctx.task('This one says: when you wake up, make a happy face. Press Run.', 'Press Run');
    await ctx.until(() => lab.did('face', (m) => m === 'happy'));
    await ctx.wait(1);
    ctx.task('It worked. Now change it. Swap HAPPY for LOVE, or SLEEPY, or WOW. Run it again.', 'Edit line 2, then Run');
    await ctx.until(() => lab.did('face', (m) => m !== 'happy'));
    await ctx.wait(1);
    ctx.sfx('reveal');
    await say('You just reprogrammed a robot. I\'m not being cute, that is the job. The rest is more words.');

    lab.stop();
    lab.src = NO;
    ctx.task('This one uses the loop. Read it out loud before you run it. Can you guess what it does?', 'Press Run');
    await ctx.until(() => lab.did('servo'));
    await ctx.wait(3.2);
    await say('It says no. Forever. The teal line shows where it is right now. I\'ve slowed it down so you can follow; the real chip runs far quicker.');
    ctx.task('Those 700s are pauses, in thousandths of a second. Make {duck} say no like it means it.', 'Shorten the delays');
    await ctx.until(() => { const c = lab.r?.calls.filter((q) => q.name === 'servo') || []; return c.length > 3 && c.at(-1).t - c.at(-2).t < 0.56; });
    await ctx.wait(1.4);
    await say('That\'s a firm no.');
    ctx.task('Now break it, on purpose. Delete one of the semicolons and run it.', 'Remove a ;');
    await ctx.until(() => lab.err.textContent);
    await ctx.wait(0.6);
    await say('There\'s your first bug. The computer isn\'t cross with you. It got to a spot where it couldn\'t tell what you meant, and it told you which line. Read the message, fix it, carry on. That\'s the whole trade.');

    lab.src = SEE;
    ctx.task('So far {duck} ignores you. This program doesn\'t. Run it, move your mouse, then sit very still.', 'Run, move, hold still');
    const met = new Set();
    ctx.every(() => { if (lab.did('face')) { met.add(duck.mood); } });
    await ctx.until(() => met.has('happy') && met.has('sleepy'));
    await ctx.wait(0.8);
    await say('Recognise it? motion() is sensing. if is deciding. face and look are acting. The loop from the first chapter, and you can read every word of it.');
    ctx.idea('if', 'One small question, asked fifty times a second, is enough to make something look alive.', 'setup');

    lab.stop();
    duck.reset();
    lab.src = DANCE;
    ctx.task('Last one, and it listens. Run it, then press "Hello" or "Dance" under the program.', 'Run it, talk to it');
    await ctx.until(() => lab.did('heard', (w) => w === 'dance'));
    await ctx.wait(4.2);
    await say('It dances. A little. It\'s a cautious little dance, isn\'t it?');
    let fell = 0;
    ctx.every(() => { if (sim.fallen) fell = 1; });
    ctx.task('Make the dance bigger. Raise big, lower small, run, and ask for it again.', 'Lines 1 and 2');
    await ctx.until(() => fell || (lab.runs > 9 && lab.did('heard', (w) => w === 'dance')), 150);
    await ctx.wait(1.2);
    if (fell) await say('Ouch. There\'s the edge. A few degrees more on one knee, and the same nice program puts it on the floor.');
    await say('So write a rule that saves it. Go on: if it starts to tip, then... what? Which joints? How many degrees? How fast?');
    lab.stop();
    duck.reset();
    lab.src = `void loop() {
  if (tilt() > 5) {
    // which joints?
    // how far?
    // how fast?
  }
}
`;
    await ctx.wait(0.4);
    await say('I can\'t fill that in either. You\'ve caught yourself stumbling a thousand times, and I bet you couldn\'t tell me what your ankles did.');
    await ctx.ask('What would you do?', ['Measure how people do it and copy the angles', 'Try numbers until something works', 'Give up and add a third leg'], {
      why: 'All three are real answers, and people get paid for each of them. We\'re going with the second, except you won\'t be the one doing the trying.',
    });
    lab.src = store.get('program', '') || MINE;
    ctx.task('Before we go: this program is yours. {Duck} will be running it at the very end, so make it behave the way you like. Press the button when you\'re happy with it.', 'Your own program');
    const keep = document.createElement('button');
    keep.className = 'btn-secondary';
    keep.textContent = 'Keep this one';
    lab.el.querySelector('.ears').append(keep);
    const d = ctx.deferred();
    keep.onclick = () => {
      lab.run();
      if (lab.r) { store.set('program', lab.src); ctx.sfx('reveal'); d.done(); }
    };
    await d.promise;
    await ctx.wait(1);
    ctx.note('setup runs once, loop runs for ever, and an error message is a map.');
    await say('Saved. Now for the line nobody can write.');
  },
};
