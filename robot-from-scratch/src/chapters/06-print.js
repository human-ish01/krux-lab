import { PrintLab, WAYS } from '../labs/printer.js';

export default {
  id: 'print', title: 'Bones from a spool', minutes: 10,
  logline: 'You lay a leg bone on the printer three ways. Two of them are a mistake.',
  async run(ctx) {
    const { say } = ctx, lab = new PrintLab(ctx);
    lab.set(WAYS[0]);
    ctx.music('curious');
    await ctx.title('Chapter 6', 'Bones from a spool.', 'Hot glue with manners.');
    await say('This is {duck}\'s shin, the piece between knee and ankle. No shop sells it. It exists as a file, and in about a minute it\'ll exist as plastic.');
    await say('A 3D printer is a hot glue gun that does exactly what it\'s told. It melts plastic string, draws one thin flat layer, and then draws the next one on top.');
    ctx.fact('fdm');
    await say('Which gives you one decision that matters more than all the settings together. Which way do you lay the thing down?');

    // the puzzle
    const card = ctx.card('side', `<div class="eyebrow">Lay it down</div><div class="tiles" style="grid-template-columns:1fr;gap:8px;margin:10px 0">${WAYS.map((w, i) => `<button class="tile" style="min-height:0;padding:10px 12px" data-i="${i}"><b>${w.name}</b></button>`).join('')}</div><div class="readout"><div class="k">Layers to draw</div><div class="v l"></div><div class="k">Hanging in the air</div><div class="v a"></div><div class="k">Resting on the bed</div><div class="v b"></div></div><small>Red is where it would have to draw on nothing.</small>`), seen = new Set(), $ = (s) => card.querySelector(s);
    const pick = (i) => {
      lab.set(WAYS[i]);
      seen.add(i);
      card.querySelectorAll('.tile').forEach((b, k) => b.classList.toggle('open', k === i));
      $('.l').textContent = lab.cost.layers; $('.a').textContent = `${lab.cost.air.toFixed(0)} cm²`; $('.b').textContent = `${lab.cost.bed.toFixed(0)} cm²`;
    };
    card.querySelectorAll('.tile').forEach((b) => (b.onclick = () => { ctx.sfx('detent'); pick(+b.dataset.i); }));
    pick(0);
    ctx.task('Try all three. Drag the picture to look underneath.', 'Three ways');
    await ctx.until(() => seen.size === 3);
    await ctx.wait(1.2);
    card.querySelectorAll('.tile').forEach((b) => (b.disabled = true));
    const g = await ctx.guess('Which one would you print?', WAYS.map((w) => w.name));

    // why: strength
    pick(0);
    await say('Let me show you what happens to the first one. It\'s standing up, tall and thin, and it looks right. Then {duck} lands on that leg.');
    ctx.hush();
    await ctx.button('Bend it');
    lab.snap();
    await ctx.wait(1.6);
    await say('Clean through, right between two layers. Plastic is strong along a layer. Between layers it\'s only as good as the glue.');
    ctx.idea('Layers have a grain, like wood', 'Lay the part down so its layers run the long way, and the bending force has to break real plastic.', 'layers');
    await say(`On its front edge the layers run along the bone. It's also the flattest, so it has the fewest layers, and it sits on the bed with the widest foot. ${g === 2 ? 'You picked it. Good eye.' : 'That\'s how the real one is printed.'}`);
    await say('And the red bits? A layer needs something under it. Up to about 45 degrees it can lean out over nothing. [[overhang|Past that, it needs help.]]');
    pick(2);
    card.remove();

    // printing
    ctx.music('wonder');
    const p = ctx.panel('Printer', 'You\'re running it a good deal faster than life.');
    p.slider({ label: 'Speed', min: 1, max: 40, step: 1, value: 9, format: (v) => `${v} layers a second`, onInput: (v) => { lab.rate = v; } });
    p.slider({ label: 'Filling inside', min: 0, max: 100, step: 5, value: 40, format: (v) => `${v}%`, onInput: (v) => { lab.infill = v; lab.shown = -1; } });
    const [hold] = p.buttons([{ label: 'Hold this layer', onClick: (b) => { lab.hold = !lab.hold; b.textContent = lab.hold ? 'Carry on' : 'Hold this layer'; } }]);
    p.readout([{ label: 'Layer', get: () => `${Math.min(lab.cost.layers, Math.floor(lab.layer) + 1)} of ${lab.cost.layers}` }, { label: 'Height', get: () => `${(lab.layer * 0.2).toFixed(1)} mm` }]);
    const done = ctx.deferred();
    lab.done = done.done;
    ctx.hush();
    await ctx.button('Print it');
    ctx.sfx('power');
    lab.print();
    ctx.shot({ target: [0, 0, 0.12], dist: 0.95, az: -50, el: 32, dur: 2 });
    ctx.task('Teal is the wall, grey is the filling. Hold a layer and look at it from above. Play with the filling while you\'re there.', 'Watch it grow');
    await done.promise;
    hold.disabled = true;
    ctx.sfx('reveal');
    p.close();
    ctx.shot({ target: [0, 0, 0.12], dist: 1.0, az: -38, el: 26, dur: 1.5 });
    await say('There\'s your bone. Solid walls, and a loose lattice inside, because plastic in the middle of a bar hardly helps. Your own bones are built the same way.');
    await ctx.ask('{Duck}\'s frame is printed in one plastic and its cream covers in another. It might spend an afternoon in a hot car. Which part must not go soft?', ['The covers', 'The frame that holds the motors'], {
      answer: 1, why: 'So the frame is PETG, which takes more heat, and the covers are PLA, which prints prettier.',
    });
    ctx.fact('plastics');
    await say('The recipe, if you ever print one: 0.2 millimetre layers, four walls and 40 percent filling for the bones. Three walls and 15 percent for the covers. [[fdm|The whole process is on paper]], with the settings.');
    ctx.note('Print so the layers run along the bone, and nothing hangs in the air.');
    await say('Bones, done. Next we join metal to metal, and for that we need something hotter.');
  },
};
