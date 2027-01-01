import { TrainLab } from '../labs/train.js';
import { PASS } from '../sim/reflex.js';
import { store } from '../store.js';

export default {
  id: 'learn', title: 'Let it find out', minutes: 14,
  logline: 'You tip the ground under it. First you try to fix it by hand. Then it fixes itself.',
  async run(ctx) {
    const { say, duck } = ctx, lab = new TrainLab(ctx, ctx);
    ctx.music('tension');
    await ctx.title('Chapter 11', 'Let it find out.', 'It will fall. A lot.');
    await say('{Duck} is on a tray. The tray sits on a ball, so it can tip any way you like. You\'re the waiter.');
    ctx.hush();
    let pad = lab.pad();
    ctx.task('Drag the dot to tip the tray. Be gentle at first, then don\'t be.', 'Tip it');
    await ctx.until(() => pad.falls >= 2, 60);
    await say(pad.falls ? 'It just stands there like a chair. The ground moves, and it goes down with it, looking surprised.' : 'You\'re kind. Trust me, a proper tip and it goes over like a chair.');
    pad.el.remove();
    await say('It could feel that coming. The balance sensor reports two things: how far it leans, and how fast it\'s tipping. It just has no idea what to do about them.');

    // by hand
    ctx.shot({ target: [0, 0, 0.36], dist: 1.25, az: 78, el: 8, dur: 1.2 });
    await say('So let\'s give it a rule with knobs. "For every bit you lean, bend your ankles this much. For every bit of speed, that much." Two numbers. Find good ones.');
    ctx.hush();
    const p = Array(10).fill(0), fwd = { way: 0, deg: 15, speed: 60 };
    const card = ctx.card('side', '<div class="eyebrow">By hand</div><p style="margin:6px 0 0">The tray tips 15° forward, always the same way.</p><div class="ctl"></div><button class="btn-primary go" style="width:100%;margin-top:10px">Tip it</button><div class="eyebrow" style="margin-top:14px">Your tries</div><div class="tries"></div><small>Teal: stayed up the whole time.</small>'), $ = (s) => card.querySelector(s);
    for (const [i, name] of [[4, 'Ankle, for every bit of lean'], [5, 'Ankle, for every bit of speed']]) {
      const l = document.createElement('label');
      l.innerHTML = `<div class="row" style="justify-content:space-between"><span>${name}</span><span class="v">0.0</span></div><input type="range" min="-2" max="2" step="0.1" value="0" style="width:100%">`;
      l.querySelector('input').oninput = (e) => { p[i] = +e.target.value; l.querySelector('.v').textContent = p[i].toFixed(1); ctx.sfx('detent', 0.5); };
      $('.ctl').append(l);
    }
    let tries = 0, won = false, best = 0;
    ctx.task('Pick two numbers, tip the tray, watch. Then pick better ones.', 'Try until it stands');
    while (!won && tries < 12) {
      const d = ctx.deferred();
      $('.go').disabled = false;
      $('.go').onclick = d.done;
      if (tries === 6) ctx.task('No luck? Here\'s a nudge: lean to the left side of zero, speed to the right.', 'Try until it stands');
      await d.promise;
      $('.go').disabled = true;
      ctx.sfx('key');
      const r = await lab.live(fwd, p);
      tries++;
      won = r.score > PASS;
      best = Math.max(best, r.score);
      const bar = document.createElement('i');
      bar.style.height = `${Math.max(6, r.score * 100)}%`;
      if (won) bar.className = 'on';
      $('.tries').append(bar);
      ctx.sfx(won ? 'reveal' : 'thud', 0.7);
      await ctx.wait(won ? 0.8 : 0.5);
    }
    card.remove();
    if (won) await say(`It stood! ${tries === 1 ? 'First try. I don\'t believe you.' : `${tries} tries.`} You just did, by hand, what this whole chapter is about: change a number, see if it helped, keep it if it did.`);
    else await say('Twelve tries. This is why nobody likes doing it by hand. But you felt how it works: change a number, see if it helped, keep it if it did.');
    ctx.idea('A reflex', 'Feel an error, push against it. How hard you push is a number, and finding that number is most of the work.', 'feedback');

    // the exam
    await say('Now a fair test. 40 tips in 40 directions, none of them the one you practised on. How does your version do?');
    ctx.hush();
    const paper = ctx.card('', '<div class="eyebrow">Exam · 40 tips it has never met</div><div class="exam"><div><span class="big-num a">·</span><small>does nothing</small></div><div><span class="big-num b">·</span><small>your two numbers</small></div><div><span class="big-num c">·</span><small>after practice</small></div></div>'), cell = (c, n) => { paper.querySelector(c).textContent = n; };
    const none = await lab.exam(Array(10).fill(0), (n) => cell('.a', n));
    const hand = await lab.exam(p, (n) => cell('.b', n));
    ctx.sfx('tick');
    await say(`${none} out of 40 for a duck that does nothing. ${hand} for yours. ${hand > none + 6 ? 'Better! But your two numbers only know front and back. Tip it sideways and it has no clue.' : 'It learned one way of falling, and the world has more than one.'}`);
    await say('Two numbers aren\'t enough. {Duck} needs hips, knees and sideways too. That\'s ten numbers. Try three settings for each and you\'re at 59,049 combinations.');
    await ctx.guess('How would you find ten good numbers?', ['Work it out with maths on paper', 'Nudge all ten at random, keep what helps', 'Test all 59,049']);
    await say('We nudge. Take the numbers you have, change all of them a little, at random, and try. Then try the exact opposite. Move a small step towards whichever stood longer. Do it again.');
    ctx.idea('Trial and error, done properly', 'Random nudges, honest scores, small steps in the better direction. That\'s all that\'s about to happen.', 'trial');
    paper.classList.add('hidden');

    // training
    ctx.music('tension');
    ctx.hush();
    await ctx.button('Start practice', 'Sixteen ducks, sixteen nudges. It runs on your own computer.');
    ctx.sfx('power');
    const lines = { 1: 'Round one. Look at them. Carnage.', 3: 'Watch the ones with the ring. That\'s the best nudge of the round, and everyone moves a little towards it.', 6: 'Some of them bend a knee on the low side now. Nobody told them to.', 9: 'They\'re getting picky. The easy wins are gone.', 12: 'Last round.' };
    ctx.task('Every round is 48 tries. You\'re watching 16 of them; the rest happen behind the curtain.', 'Practising');
    const got = await lab.train({ rounds: 12, seed: 1 + Math.floor(Math.random() * 3), onRound: (L) => { if (lines[L.round + 1]) ctx.task(lines[L.round + 1], 'Practising'); } });
    store.set('reflex', { p: got, tries: lab.tries });
    ctx.hush();
    paper.classList.remove('hidden');
    ctx.music('silence');
    await ctx.wait(0.5);
    const after = await lab.exam(got, (n) => cell('.c', n));
    store.set('exam', { none, hand, after });
    ctx.sfx('reveal');
    ctx.music('triumph');
    paper.querySelector('.c').classList.add('ok');
    await say(`Same 40 tips. ${none} before, ${after} now. ${lab.tries} tries of practice in between.`);
    paper.remove();
    ctx.fact('random');

    // it reacts
    lab.start(got);
    lab.home(1);
    duck.mood = 'focus';
    pad = lab.pad('Your turn again', 'Same tray, same hand. Different duck.');
    ctx.hush();
    ctx.task('Tip it. Go on, the way you did at the start.', 'Try to drop it');
    await ctx.until(() => pad.stood > 3.5 || pad.falls > 3, 90);
    duck.say('happy');
    duck.mood = 'happy';
    await say('Look at its knees. One leg shorter, one longer, leaning into the slope like a goat. You didn\'t program that. I didn\'t either.');
    duck.mood = null;
    await say('Tip it further than it ever practised, 26 degrees, and it goes down like before. It only knows the world it practised in, and that\'s the wall everybody from chapter two is stuck on.');
    ctx.fact('openaiEs');
    await ctx.ask('You put this same duck on flat ground and shove it from the front. Will its new skill help?', ['Yes, balance is balance', 'Hardly, it only ever practised on a tipping tray', 'It will do worse at everything'], {
      answer: 1, why: 'I measured it in the simulation: on flat ground it takes about the same shove as before, and slightly less from the front. It learned the tray. If you want shoves, you have to practise shoves.',
    });
    ctx.note(`Nudge, score, step. ${none} of 40 became ${after} of 40 in ${lab.tries} tries.`);
    pad.el.remove();
    await say('That\'s learning. Not a mystery, as it turns out. Mostly it\'s falling over with good bookkeeping. [[neural-net|And with more numbers, it learns to walk]].');
    await say('One thing left. Let\'s let it out.');
  },
};
