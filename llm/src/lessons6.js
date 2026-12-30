// The blackboard pages for chapter 6. Same format as lessons.js. Optional: the film never needs them.

export const LESSONS6 = {
  loss: {
    chapter: '6',
    title: 'Loss, or cross-entropy',
    eyebrow: 'Blackboard',
    big: 'How surprised the machine was by the real next word, on average.',
    diagram(d) {
      d.text(60, 70, 'surprise', { size: 18, color: d.SOFT });
      let was = null;
      for (let i = 0; i <= 40; i++) {
        const p = 0.02 + (i / 40) * 0.98, at = [80 + p * 460, 250 - Math.min(4.2, -Math.log(p)) * 42];
        if (was) d.line(...was, ...at, { color: d.TEAL, w: 3 });
        was = at;
      }
      d.line(80, 250, 560, 250, { color: '#a1a1aa', w: 2 });
      d.text(320, 285, 'the bet on the real word, 0 to 100%', { size: 16, color: d.SOFT });
    },
    body: [
      'A language machine does not say one next word. It gives every word it knows a share of 100%. Training compares that with the real text.',
      'Surprise is minus the natural log of the share it gave the real word: −ln p. A 90% bet costs 0.105. A 1% bet costs 4.6. A 0% bet costs forever, which is why it never bets exactly zero.',
      'The loss is that surprise averaged over every word of a long text: L = −(1/n) Σ ln p(xᵢ). It is the number training pushes down, and the number every scaling chart puts on its side axis. When you chat, nobody computes it: there is no real next word to compare with.',
    ],
  },
  entropy: {
    chapter: '6',
    title: 'Entropy of language',
    eyebrow: 'Blackboard',
    big: 'The surprise that no machine can remove, because the text itself could go many ways.',
    body: [
      '“Lily wanted to play with her…” ball, doll, friends: all fine. Even a perfect machine can only spread its bet the way real writers spread theirs. So the loss has a floor above zero.',
      'DeepMind\'s 2022 fit put that floor at 1.69 for their big pile of internet text, MassiveText. Simple stories for children are more predictable, so their floor is lower.',
    ],
  },
  power: {
    chapter: '6',
    title: 'Power law',
    eyebrow: 'Blackboard',
    big: 'Ten times more, and the result shrinks by the same share, every time.',
    body: [
      'L = a × C^b, with b a small negative number. On paper where every step is ten times bigger (both ways), that is a straight line, and b is its slope.',
      'Kaplan and his OpenAI colleagues found such lines in 2020 for computing (slope −0.050), knobs (−0.076) and data (−0.095), across more than seven powers of ten.',
    ],
  },
  pfday: {
    chapter: '6',
    title: 'Petaflop-day',
    eyebrow: 'Blackboard',
    big: 'A thousand million million sums a second, for one day.',
    body: [
      'A petaflop is 10¹⁵ sums a second. In 2020 that took about 33 Nvidia V100 cards, at around 10,000 dollars each. Run them for a day and you have done one petaflop-day of work, about 8.6 × 10¹⁹ sums.',
      'A rough count for training: six sums for every knob, for every word read. So C ≈ 6 × N × D. GPT-3 took about 3,640 petaflop-days.',
    ],
  },
  manifold: {
    chapter: '6',
    title: 'Manifold hypothesis',
    eyebrow: 'Blackboard',
    big: 'Real data fills only a thin, bent sheet inside the huge space of all possible inputs.',
    body: [
      'An 8 × 8 picture is 64 numbers. Pick them at random and you get noise, never a digit. Real digits sit close together, on a sheet with far fewer directions than 64.',
      'A network that learns to read them flattens that sheet: in its last layers, each digit becomes its own island.',
      'If the sheet has d directions, D examples leave gaps of about D^(−1/d). Mistakes grow with the gap, so the loss falls as a power of the data: about D^(−4/d). For language, the measured slope says d is at least about 42; other measurements say about 100.',
    ],
  },
};
