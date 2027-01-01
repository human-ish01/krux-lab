// Small sorting games made of cards.
export async function sortRobots(ctx) { // is it a robot? needs all three: sense, decide, act
  const items = [
    ['A toy car with a remote', [0, 0, 1], 'It moves, but you do all the seeing and deciding. Drop the remote and it is a toy car.'],
    ['A robot vacuum cleaner', [1, 1, 1], 'It feels the wall, picks a new direction and drives. A small robot, but a real one.'],
    ['A washing machine', [1, 1, 1], 'A trick one. Many feel the weight of the clothes, choose the water and turn the drum. By our three-part test, it passes.'],
    ['A chess app', [0, 1, 0], 'All thinking. It has never touched a chess piece.'],
    ['A security camera', [1, 0, 0], 'It sees, and that is all it does.'],
    ['An automatic door', [1, 1, 1], 'It sees you, decides you want in, and slides open. The simplest robot you walk through every week.'],
  ];
  const el = ctx.card('side', '<div class="eyebrow">Sense · Decide · Act</div><h2></h2><p>Does it do all three by itself?</p><div class="row lights"></div><p class="why" style="min-height:106px;margin-top:12px"></p><div class="foot"><span class="eyebrow n"></span><div class="row btns"></div></div>');
  const $ = (s) => el.querySelector(s), d = ctx.deferred();
  let i = 0, right = 0;
  const show = () => {
    const [name, has, why] = items[i], robot = has.every(Boolean);
    $('h2').textContent = name;
    $('.n').textContent = `${i + 1} of ${items.length}`;
    $('.why').textContent = '';
    $('.lights').innerHTML = ['Sense', 'Decide', 'Act'].map((n) => `<span class="pill">${n}</span>`).join('');
    $('.btns').innerHTML = '<button class="btn-secondary" data-a="0">Not a robot</button><button class="btn-primary" data-a="1">Robot</button>';
    $('.btns').onclick = (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.a === undefined) { ctx.sfx('key'); if (++i < items.length) show(); else { el.remove(); d.done(right); } return; }
      const ok = (b.dataset.a === '1') === robot;
      right += ok;
      ctx.sfx(ok ? 'reveal' : 'fail', 0.6);
      [...$('.lights').children].forEach((p, k) => p.classList.toggle('on', !!has[k]));
      $('.why').textContent = `${ok ? 'Yes.' : 'Not quite.'} ${why}`;
      $('.btns').innerHTML = '<button class="btn-primary">Next <span class="arrow">→</span></button>';
    };
  };
  show();
  return d.promise;
}
