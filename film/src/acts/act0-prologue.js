// Prologue: The Year of the Body.
// Real 2026 context (sourced), then a crate arrives in Nashik.

export default {
  id: 'prologue',
  numeral: '0',
  title: 'The Year of the Body',
  logline: 'Robots start to walk. A crate arrives in Nashik.',
  minutes: 6,
  async run(ctx) {
    const { stage } = ctx;
    // Tara hangs limp from the test stand: harness on, motors off.
    ctx.setup({ key: 'stand', harness: true, motors: false });
    ctx.fade(1, 0);
    ctx.mood('spotlight', 0);
    ctx.music('dark', 4);
    stage.camera.position.set(6, 0.25, 0.6);
    stage.controls.target.set(0, 0.9, 0);

    await ctx.story({
      place: 'Before',
      lines: [
        'For a long time, robots were arms bolted to factory floors. They did one job, the same way, all day.',
        'They could not see you. If you walked in front of one, it would not stop.',
        'Then, around the time this story starts, they began to walk.',
      ],
    });

    ctx.music('curious', 3);
    await ctx.story({
      place: '2026',
      lines: [
        'In the first six months of 2026, more than 22,000 humanoid robots were shipped around the world. That is almost four times as many as a year before.',
        'In one lab, a robot about the size of a twelve-year-old learned to do cartwheels. It practised in a simulator first, using recordings of real people, and then did them for real.',
        "And for the first time, you could simply buy one. The cheapest started at $13,500 on the maker's website.",
      ],
      src:
        'Sources: <a href="https://counterpointresearch.com/en/insights/global-humanoid-robot-shipments-soar-nearly-300-percent-yoy-in-h1-2026" target="_blank" rel="noopener">Counterpoint Research, H1 2026</a> · <a href="https://arxiv.org/abs/2508.08241" target="_blank" rel="noopener">BeyondMimic, arXiv 2508.08241</a> · <a href="https://www.unitree.com/g1/" target="_blank" rel="noopener">unitree.com/g1</a>',
    });

    ctx.music('warm', 4);
    await ctx.story({
      place: 'Nashik, India · 3 November 2026 · 11:40 pm',
      lines: [
        'This story is about Arjun Rao. He is seventeen.',
        "He has been building robots out of scrap since he was eleven. Line-followers. A little arm made from offcuts in his father's workshop.",
        'Tonight a crate came to that workshop. It cost about what the workshop earns in three years.',
        'His father signed for it without looking at the price again. He had already looked at it enough.',
      ],
    });

    // --- the reveal -------------------------------------------------------------------
    await ctx.wait(0.3);
    ctx.fade(0, 3);
    ctx.sfx('whoosh', 0.5);
    await ctx.shot({ target: () => [0, 0, 0.9], dist: 4.2, az: 15, el: 4, fov: 30, dur: 7, ease: 'out' });
    await ctx.title('Krux presents', 'The Hero Jump', 'The story is made up. The physics is real.', 4200);

    stage.drift = 0.03;
    await ctx.say('mishti', 'Is it dead?');
    await ctx.say('arjun', "It's not switched on.");
    await ctx.say('mishti', 'Her name is Tara.');
    await ctx.say('arjun', "It doesn't have a—");
    await ctx.say('mishti', 'Tara.');
    await ctx.shot({ target: () => [0, 0, 1.05], dist: 2.3, az: 35, el: 8, dur: 5 });
    await ctx.say('mishti', 'Can she jump? Like a superhero. Boom, on one knee, fist on the floor. On my birthday?');
    ctx.music('silence', 2);
    ctx.sfx('heartbeat', 0.6);
    await ctx.wait(1.4);
    await ctx.say('arjun', '…Yes.');
    await ctx.narrate('Her birthday was in twenty-eight days.');
    await ctx.narrate('He had no idea what he had just agreed to.');

    // --- the promise to the viewer -------------------------------------------------------
    ctx.music('wonder', 3);
    ctx.mood('studio', 2);
    stage.drift = 0;
    await ctx.shot({ target: () => [0, 0, 0.75], dist: 3.4, az: -40, el: 12, dur: 4 });
    await ctx.narrate('One thing before we go on.');
    ctx.fact('menagerie', 16000);
    await ctx.narrate(
      'What you are looking at is not an animation. It is a physics simulation of a real robot, the Unitree G1, running in your browser right now.',
    );
    await ctx.narrate('Nobody moves her by hand. If she falls, physics made her fall.');
    await ctx.narrate('The numbers you see are measured from that simulation while you watch. Facts about the real world come with a link to where they came from.');

    ctx.tools.configure({ camera: true });
    await ctx.narrate('Drag to look around her. Scroll to get closer.', { wait: false, hint: 'Drag to look around' });
    await ctx.wait(1.5);
    await ctx.button('Done looking', {
      prompt: 'She is hanging from a steel frame with her motors switched off. Nothing is holding her joints, so every part of her hangs loose.',
    });

    ctx.concept('Physical AI', 'AI that controls a body in the real world. When it gets something wrong, something falls over.');
    await ctx.wait(1.5);
    await ctx.fade(1, 2);
  },
};
