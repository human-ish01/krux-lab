import { partsLab } from '../labs/parts.js';
import { PRICE } from '../content/facts.js';

export default {
  id: 'parts', title: 'The shopping bag', minutes: 11,
  logline: 'Ten parts. For each one: what it does, what it costs, and what happens if you rip it out.',
  async run(ctx) {
    const { say, duck } = ctx;
    ctx.shot({ target: [0, 0, 0.21], dist: 1.2, az: 30, el: 9, dur: 0 });
    ctx.music('curious');
    await ctx.title('Chapter 5', 'The shopping bag.', 'What\'s it for, though?');
    await say('Parts lists are boring. So let\'s not read one. I\'ll put each thing on the table, and then you get to do something rude with it.');
    await say('You\'ll pull it out of a living duck and see what stops working. It\'s the quickest way I know to learn what a part is for.');
    ctx.hush();
    await partsLab(ctx, {
      between: {
        mpu: () => ctx.ask('Next up is the sense of balance. Where would you put it?', ['In the head, near the eyes', 'In the body, close to the middle', 'In a foot'], {
          answer: 1, why: 'The head swings about and a foot leaves the ground. The body is the part you\'re trying to keep upright, so that\'s where you measure.',
        }).then(() => ctx.hush()),
        power: () => ctx.ask('Last one: the battery. A stuck servo can pull up to 2.5 amps, and there are eight big ones. What do you plan for?', ['One servo at a time', 'All of them pulling hard at once', 'The average'], {
          answer: 1, why: 'When it stumbles, every leg motor fights at the same moment. If the supply sags right then, the brain restarts. While falling.',
        }).then(() => ctx.hush()),
      },
    });
    duck.mood = 'happy';
    const list = [['ESP32', 1, PRICE.esp32], ['ESP32-CAM', 1, PRICE.cam], ['PCA9685', 1, PRICE.pca], ['MG996R', 8, PRICE.mg996r], ['MPU6050', 1, PRICE.mpu], ['HC-SR501', 1, PRICE.pir]], sum = list.reduce((s, [, n, p]) => s + n * p, 0);
    const bill = ctx.card('side', `<div class="eyebrow">The bill so far</div><div class="readout" style="margin-top:10px">${list.map(([n, q, p]) => `<div class="k">${n}${q > 1 ? ` × ${q}` : ''}</div><div class="v">₹${(q * p).toLocaleString('en-IN')}</div>`).join('')}</div><div class="foot"><b>Together</b><span class="big-num" style="font-size:24px">₹${sum.toLocaleString('en-IN')}</span></div><small style="display:block;margin-top:10px">Prices I noted from Indian shops, one piece each. The small servos, battery, converters, display, voice board, plastic and screws come on top, and prices move.</small>`);
    await say(`The muscles are the expensive part. The brain is ₹${PRICE.esp32}. Think about that for a second: the thing that does the thinking costs less than two servos.`);
    await ctx.ask('One for the road. {Duck} is slumped on the table. Its eyes are on and blinking, but it can\'t move a single joint. Which part would you suspect first?', ['The ESP32', 'The PCA9685 servo driver', 'The display'], {
      answer: 1, why: 'The face works, so the brain and the power are fine. Whatever sits between brain and muscles isn\'t. That way of thinking is most of debugging.',
    });
    bill.remove();
    ctx.note('To find out what a part does, take it out. To find a fault, ask what still works.');
    await say('That\'s everything you can buy. The bones you can\'t buy anywhere. You have to grow them.');
  },
};
