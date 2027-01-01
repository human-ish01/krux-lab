import * as THREE from 'three';
import { sortRobots } from '../labs/quiz.js';
import { watchPointer } from '../labs/hand.js';

function glassOfWater() {
  const g = new THREE.Group(), clear = new THREE.MeshPhysicalMaterial({ color: '#a9bfc6', roughness: 0.04, transparent: true, opacity: 0.42, side: THREE.DoubleSide, depthWrite: false });
  const profile = [[0, 0], [0.027, 0], [0.028, 0.004], [0.034, 0.12], [0.0325, 0.12], [0.0265, 0.007], [0, 0.007]].map(([x, y]) => new THREE.Vector2(x, y));
  const glass = new THREE.Mesh(new THREE.LatheGeometry(profile, 64).rotateX(Math.PI / 2), clear);
  const water = new THREE.Mesh(new THREE.CylinderGeometry(0.0312, 0.0266, 0.083, 64).rotateX(Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: '#6fc3cc', roughness: 0.08, transparent: true, opacity: 0.6 }));
  water.position.z = 0.0495;
  glass.castShadow = water.castShadow = true;
  glass.renderOrder = 2;
  g.add(water, glass);
  return g;
}

export default {
  id: 'why', title: 'A brain in a box', minutes: 8,
  logline: 'You ask the cleverest thing in the house for a glass of water.',
  async run(ctx) {
    const { say, duck, view } = ctx;
    view.group.visible = false;
    ctx.follow(null);
    ctx.shot({ target: [0, 0, 0.07], dist: 0.62, az: 24, el: 12, dur: 0 });
    const set = ctx.group();
    set.add(glassOfWater());
    ctx.music('curious');
    await ctx.title('Chapter 1', 'A brain in a box.', 'Ask it for water.');

    await say('Hey. Before we say a word about robots, try something with me.');
    await say('You\'re thirsty. There\'s a glass of water right there, a little too far to reach.');
    await say('And you own a computer. It can write a poem about water faster than you can sneeze. So ask it for the glass.');
    ctx.hush();

    const chat = ctx.card('side', '<div class="eyebrow">Your computer</div><div class="chat"></div><button class="btn-primary ask" style="width:100%">Can I have that glass of water?</button>');
    const log = chat.querySelector('.chat'), ask = chat.querySelector('.ask');
    const turns = [
      ['Can I have that glass of water?', 'Great question! Water is made of two hydrogen atoms and one oxygen atom. Would you like five tips for drinking more of it?', 'No. The glass. That one.'],
      ['No. The glass. That one.', 'I can help with that! Here is a short poem about a glass, waiting on a table in the evening light.', 'Pick. It. Up.'],
      ['Pick. It. Up.', 'I\'m sorry. I don\'t have hands.', null],
    ];
    for (const [q, a, next] of turns) {
      const d = ctx.deferred();
      ask.onclick = d.done;
      await d.promise;
      ctx.sfx('key');
      ask.disabled = true;
      log.insertAdjacentHTML('beforeend', `<p class="me">${q}</p>`);
      await ctx.wait(0.8);
      log.insertAdjacentHTML('beforeend', `<p class="it">${a}</p>`);
      log.scrollTop = 1e6;
      ctx.sfx('tick');
      await ctx.wait(0.9);
      if (next) { ask.textContent = next; ask.disabled = false; } else ask.remove();
    }
    await say('There it is. It knows everything about water, and it can\'t bring you any.');
    chat.remove();

    await ctx.ask('One of these, computers could do back in 1997. The other, they still find hard today. Which one came first?', ['Beating the best chess player on Earth', 'Picking up any chess piece as easily as a four-year-old does'], {
      answer: 0, why: 'Chess fell first. Reaching into a messy box and picking out a knight is still a research problem.',
    });
    ctx.fact('deepblue');
    await say('Sounds upside down, doesn\'t it? What feels hard to us was easy for machines, and the other way round. [[moravec|That has a name, and a reason.]]');
    ctx.fact('bulb');
    await say('So that\'s why anyone bothers with robots. The dishes, the bricks, the hot metal, the old man who can\'t get out of bed: all of that is out here, where things have weight.');

    // the duck arrives
    ctx.hush();
    await ctx.fade(1, 0.5);
    set.visible = false;
    view.group.visible = true;
    duck.reset();
    duck.gaze = watchPointer(ctx);
    ctx.follow(() => { const p = duck.sim.pos; return [p[0], p[1], 0.21]; });
    ctx.shot({ target: [0, 0, 0.21], dist: 1.25, az: 26, el: 9, dur: 0 });
    ctx.music('wonder');
    await ctx.wait(0.4);
    ctx.fade(0, 0.9);
    await ctx.wait(0.9);
    duck.say('hello');
    duck.mood = 'happy';
    await say('This is the smallest answer I could find. A duck, 45 centimetres tall. Move your mouse, it\'s looking at you.');
    duck.mood = null;
    await say('By the end of this you\'ll have built it, and you\'ll have taught it something. But first: what makes it a robot, and not a toy?');

    // take one thing away at a time
    await say('Three things. I\'ll let you take them away, one by one, and you tell me when it stops being a robot.');
    const watch = duck.gaze, gone = new Set();
    const what = [
      ['Take away its senses', () => { duck.gaze = null; duck.mood = 'sleepy'; duck.headBy = (s) => { for (const a of [duck.neck, duck.nod, duck.turn]) s.d.ctrl[a] = 0; }; }, 'It can still think and still move. But it has no idea you\'re here. Wave all you like.'],
      ['Take away its deciding', () => { duck.awake = false; duck.mood = 'dizzy'; }, 'Eyes working, muscles working, nobody home. It feels everything and does nothing about it.'],
      ['Take away its muscles', () => { duck.sim.setLimp(true); duck.mood = 'wow'; }, 'And now it sees you, and it knows what it wants to do. It just can\'t. That one always makes me a bit sad.'],
    ];
    while (gone.size < 3) {
      const left = what.map((w, i) => i).filter((i) => !gone.has(i));
      const pick = left[await ctx.buttons(left.map((i) => ({ label: what[i][0], secondary: i !== left[0] })), 'Which one goes?')];
      duck.reset();
      duck.gaze = watch;
      await ctx.wait(0.5);
      ctx.sfx('detent');
      what[pick][1]();
      gone.add(pick);
      await ctx.wait(1.6);
      await say(what[pick][2]);
      duck.reset();
      duck.gaze = watch;
    }
    await say('Sense, decide, act. Then again, and again, many times a second. Lose any one of the three and it\'s something else.');
    ctx.idea('Sense, decide, act', 'A robot is a loop that never stops: feel the world, choose, move, and feel what changed.', 'loop');
    await say('See if you can spot the robots here.');
    ctx.hush();
    const right = await sortRobots(ctx);
    await say(right >= 5 ? `${right} out of 6. You have an eye for this.` : `${right} out of 6. The washing machine gets everybody.`);
    ctx.fact('word');
    ctx.note('A robot senses, decides and acts, over and over.');
    await say('The word is about a hundred years old. The first one with a real job came later, and its job was awful.');
    ctx.fact('unimate');
    await say('Nobody misses that job. And that, right there, is where the money comes in. Come on, let\'s follow it.');
  },
};
