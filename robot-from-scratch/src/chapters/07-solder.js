import { solderLab } from '../labs/solder.js';
import { store } from '../store.js';

export default {
  id: 'solder', title: 'Hot metal', minutes: 7,
  logline: 'Four joints. The first one will be ugly, and that is how it goes.',
  async run(ctx) {
    const { say, view } = ctx;
    view.group.visible = false;
    ctx.sim.paused = true;
    ctx.follow(null);
    const set = ctx.group(), m = view.model(['comp_pir_hcsr501']);
    m.scale.setScalar(4);
    m.position.z = 0.17;
    set.add(m);
    ctx.every((dt) => { m.rotation.z += dt * 0.4; });
    ctx.shot({ target: [0, 0, 0.16], dist: 0.85, az: 30, el: 18, dur: 0 });
    ctx.music('tension');
    await ctx.title('Chapter 7', 'Hot metal.', 'Smells like school.');
    await say('Parts have to be joined so that electricity can get through, and so that they stay joined while a duck stomps about. Twisting wires together does neither for long.');
    await say('So we [[solder|solder]]. A soft metal that melts at under 200 degrees flows between two pieces, cools, and locks them together.');
    ctx.fact('solderMelt');
    await say('Two house rules before I hand you the iron. Open a window, because the smoke isn\'t good for you. And wash your hands after, because the solder may have lead in it.');
    await ctx.guess('You\'ve got a pin, a pad, solder and a hot iron. Where does the solder go?', ['Melt it on the iron, then dab it on like paint', 'Heat the pin and the pad, and let them melt it']);
    await say('Hold that thought. Try it, and the metal will tell you.');
    ctx.hush();
    set.visible = false;
    ctx.music('curious');
    const { tries } = await solderLab(ctx);
    store.set('joints', 4);
    set.visible = true;
    await say(tries ? `Four good ones, and ${tries} for the bin. Everybody's bin looks like that at first.` : 'Four out of four, first go. Show-off.');
    await say('The trick is odd until you feel it: you never melt the solder with the iron. You heat the metal, and the metal melts the solder. Then you know it\'s hot enough to stick.');
    await ctx.ask('A joint looks like a dull grey ball sitting on the pad. {Duck} works on the table and dies whenever it takes a step. What happened?', ['The battery is weak', 'A cold joint that lets go when it shakes', 'A bug in the program'], {
      answer: 1, why: 'A cold joint touches without gripping. It can pass every test on the table. So when something fails only while moving, look at your solder first.',
    });
    ctx.idea('Heat the metal, not the solder', 'Tip on pad and pin together, wait, feed the solder into the joint, take the solder away, then the iron.', 'solder');
    ctx.note('Heat both sides, then feed. A good joint is shiny and shaped like a volcano.');
    await say('Those four go inside {duck}. Now for the wires between them, and a part of robot building that has made grown adults cry.');
  },
};
