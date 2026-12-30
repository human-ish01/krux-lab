// The blackboard pages for chapter 7. Same format as lessons.js. Optional: the film never needs them.

export const LESSONS7 = {
  residual: {
    chapter: '7',
    title: 'Residual stream',
    eyebrow: 'Blackboard',
    big: 'The list of numbers that rides up through a language machine. Every floor adds to it, and nobody erases.',
    diagram(d) {
      d.line(320, 260, 320, 50, { color: d.TEAL, w: 5 });
      [[220, 'floor 1'], [150, 'floor 2'], [80, 'floor 3']].forEach(([y, t]) => {
        d.arrow(210, y, 306, y);
        d.text(150, y + 6, t, { size: 18 });
        d.text(350, y + 6, '+ a note', { size: 16, color: d.SOFT });
      });
    },
    body: [
      'Each word becomes a list of numbers. In Gemma 2, the small one, that is 2,304 numbers. The list visits 26 floors. Every floor reads it, works out a note of the same length, and adds it: x₂₁ = x₂₀ + f(x₂₀).',
      'Because notes are only added, you can take the list on any floor, push it through the machine\'s last step, and see what it would say now. People call that the logit lens. On the lower floors it mostly repeats the word it just read.',
    ],
  },
  poly: {
    chapter: '7',
    title: 'Polysemantic neurons',
    eyebrow: 'Blackboard',
    big: 'One neuron that reacts to several things that have nothing to do with each other.',
    body: [
      'Neuron 1393 on floor 21 of Gemma 2 changes how much the machine trusts Wikipedia. But the texts that move it most are about C-SPAN, goji berries and LiDAR drones: capital letters and names, not doubt.',
      'In machines that look at pictures, a neuron for one thing (a face, a car) is quite common. In machines that read, mixed neurons are the normal case. So you cannot read a language machine one neuron at a time.',
    ],
  },
  superposition: {
    chapter: '7',
    title: 'Superposition',
    eyebrow: 'Blackboard',
    big: 'Storing more ideas than there are neurons, by giving each idea its own mix of neurons.',
    diagram(d) {
      for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5; d.arrow(320, 160, 320 + Math.cos(a) * 110, 160 + Math.sin(a) * 110); }
      d.text(320, 305, 'five ideas, two neurons: five directions', { size: 16, color: d.SOFT });
    },
    body: [
      'With two neurons you can keep two ideas without any mix-up. You can keep five if each gets its own direction and they rarely show up together. Then the mix-ups are small and rare.',
      'The film trains that small machine on this page: five numbers in, two in the middle, five out again. When every idea is always there, it keeps two. When each shows up one time in twenty, it keeps all five, spread out like a star. The idea is from Anthropic\'s “Toy Models of Superposition”, 2022.',
    ],
  },
  sae: {
    chapter: '7',
    title: 'Sparse autoencoder',
    eyebrow: 'Blackboard',
    big: 'A second, small machine that learns to rewrite a floor\'s numbers as a few ideas out of many.',
    body: [
      'It takes the 2,304 numbers a, turns them into 16,384 idea strengths f, and rebuilds the 2,304 numbers from those: â. Training pushes down L = ‖a − â‖² + λ Σ |fᵢ|. The first part says: copy well. The second says: use few ideas. λ sets how much each extra idea costs.',
      'That is the classic form. Newer ones force most ideas to exactly zero in other ways, with the same goal. Google\'s Gemma Scope, the one used here, is one of those.',
      'To learn what an idea means, look at the texts that switch it on. To test it, hold it at a higher value and see what the machine says.',
    ],
  },
};
