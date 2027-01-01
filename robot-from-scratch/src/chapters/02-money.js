import { earners, raisers, countries, problems } from '../labs/money.js';
import { FIELD } from '../content/facts.js';
import { watchPointer } from '../labs/hand.js';

export default {
  id: 'money', title: 'Follow the money', minutes: 9,
  logline: 'Who already earns from robots, who is betting on them, and the six walls they all push on.',
  async run(ctx) {
    const { say, duck } = ctx;
    duck.gaze = watchPointer(ctx);
    ctx.shot({ target: [0, 0, 0.21], dist: 1.5, az: -32, el: 10, dur: 0 });
    ctx.music('curious');
    await ctx.title('Chapter 2', 'Follow the money.', 'It knows the way.');
    await say('Whenever I want to understand a new field, I ask two rude questions. Who is making money? And who is burning it?');

    const g = await ctx.guess('First, a feel for the size. How many robots are working in factories around the world right now?', ['About 50 thousand', 'About 500 thousand', 'About 5 million']);
    const card = ctx.card('', `<div class="eyebrow">Working in factories, worldwide</div><div class="big-num" style="font-size:64px;margin:14px 0 6px">0</div><small>Source: ${FIELD.src}</small>`), num = card.querySelector('.big-num');
    let t = 0;
    const off = ctx.every((dt) => { t = Math.min(1, t + dt / 1.8); num.textContent = Math.round(FIELD.working * (1 - (1 - t) ** 3)).toLocaleString('en-US'); if (t >= 1) off(); });
    ctx.sfx('riser', 0.5);
    await ctx.wait(1.9);
    await say(g === 2 ? 'Five million. You called it.' : 'Five million. More than most people think.');
    card.remove();
    const map = countries(ctx);
    await say('Look where the new ones went last year. China put in more than everyone else on this chart together, several times over. India came sixth in the world.');
    map.remove();

    await say('Now, who gets paid? These companies sell robots, or sell what robots do, today.');
    const e = earners(ctx);
    ctx.task('Turn over at least four cards.', 'Tap the cards');
    await e.enough;
    await say('Take your time with the rest. When you\'re done, one question.');
    e.el.remove();
    await ctx.ask('What do almost all of them have in common?', ['Their robots look like people', 'Each robot does one narrow job, all day long', 'Their robots are cheap'], {
      answer: 1, why: 'One job, thousands of times. A vacuum can\'t load a van, and a welding arm can\'t find your socks. Narrow is what pays today.',
    });

    await say('So that\'s the earning side. Now the betting side. This is money investors handed over for something that mostly doesn\'t work yet.');
    const r = raisers(ctx);
    await say('Read what they do, not only the size of the bars. Nearly all of them want the same thing: a robot that can handle a job nobody programmed it for.');
    await say(`And the bets are getting bigger. ${FIELD.venture}`);
    ctx.toast({ kind: 'fact', title: 'Money into robot startups', body: FIELD.venture, src: FIELD.ventureSrc, ms: 9000 });
    r.remove();

    ctx.music('tension');
    await say('If there\'s that much money in it, why isn\'t there a robot doing your dishes? Because everybody is pushing on the same six walls.');
    const p = problems(ctx);
    ctx.task('Open at least two. Each one is a page of paper with a drawing. This is where I\'d spend my reading time.', 'Tap the walls');
    await p.enough;
    await ctx.until(() => !ctx.UI.hooks.isLessonOpen());
    await say('Those are the open problems. Not solved in 2026, by anyone, with any amount of money. You could work on one of them.');
    p.el.remove();

    ctx.music('warm');
    ctx.shot({ target: [0, 0, 0.21], dist: 1.0, az: 20, el: 7, dur: 3 });
    await say('Now squint until the logos and the billions blur away. What\'s left in the middle?');
    await say('A body that can feel. Something that decides. Muscles that act. And one more thing the welding arm never had: it gets better by trying.');
    ctx.idea('The purest form', 'A body in a loop of sensing, deciding and acting, that improves by trying. Everyone in that chart is after this.', 'loop');
    ctx.note('What pays today is narrow. What everyone bets on is general.');
    duck.say('ok');
    await say('You don\'t need a billion for that. {Duck} here has all four, and it fits on a kitchen table.');
    await say('Well, it has three. The fourth one is going to be your job.');
  },
};
