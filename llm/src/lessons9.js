// The blackboard pages for chapter 9. Same format as lessons.js. Optional: the film never needs them.

export const LESSONS9 = {
  diffusion: {
    chapter: '9',
    title: 'Diffusion',
    eyebrow: 'Blackboard',
    big: 'Learn to undo a little static. Then start from nothing but static, and undo it again and again.',
    body: [
      'In 2015 Jascha Sohl-Dickstein and three colleagues borrowed the idea from the physics of things that spread, like ink in water. In 2020 Jonathan Ho, Ajay Jain and Pieter Abbeel made it draw well. They called it DDPM.',
      'Training: take a picture x₀, a random step t and random static ε, mix them into x_t = √ᾱ_t x₀ + √(1 − ᾱ_t) ε, and let a net guess ε. The loss is |ε − ε_θ(x_t, t)|².',
      'Sampling: start from pure static at t = 1000 and walk back to t = 0.',
    ],
  },
  score: {
    chapter: '9',
    title: 'The score',
    eyebrow: 'Blackboard',
    big: 'The arrow, for every possible picture, towards the pictures that are more likely.',
    body: [
      'The best guess of the static is an average over every picture the mess could have come from. Up to a factor it is the slope of the log of the probability: ε = −σ ∇ log p(x). That slope is called the score.',
      'Yang Song and Stefano Ermon built a drawing machine on it in 2019. A year later it turned out that their road and the DDPM road are the same one.',
    ],
  },
  ddim: {
    chapter: '9',
    title: 'DDIM',
    eyebrow: 'Blackboard',
    big: 'The same net, walked without dice, in far fewer steps.',
    body: [
      'Jiaming Song, Chenlin Meng and Stefano Ermon, 2020. The crowd of dots can be moved by a random walk or by a smooth flow, and both give the same spread of dots at every moment. The flow uses arrows half as long.',
      'Without dice, one static always becomes the same picture. With a smooth path, big steps are fine: 10 to 50 times faster.',
    ],
  },
  clip: {
    chapter: '9',
    title: 'CLIP',
    eyebrow: 'Blackboard',
    big: 'Two machines, one for text and one for pictures, trained to put things that belong together in the same place.',
    body: [
      'OpenAI, February 2021. 400 million pictures from the internet with their captions. Each side turns its input into 512 numbers. Real pairs should point the same way, all other pairs should not.',
      'So directions get meanings. In a test with one photo of a man with a hat and one without, the difference was closest to “hat” (0.165), then “cap” (0.113), then “helmet” (0.106).',
    ],
  },
  guidance: {
    chapter: '9',
    title: 'Classifier-free guidance',
    eyebrow: 'Blackboard',
    big: 'Ask twice, with the words and without them, and exaggerate the difference.',
    body: [
      'Jonathan Ho and Tim Salimans. While training, leave the caption out now and then, so one net learns both. When drawing, use ε̂ = ε(x) + w · (ε(x, words) − ε(x)). With w = 1 nothing changes.',
      'A bigger w follows the words better, with less variety, and in the end the picture breaks. A negative prompt puts the words you do not want in the place of “without”.',
    ],
  },
  local: {
    chapter: '9',
    title: 'Why it isn\'t a copy machine',
    eyebrow: 'Blackboard',
    big: 'A perfect guesser can only give back pictures from its album. Real ones are not perfect, and that is where new pictures come from.',
    body: [
      'For a finite album the best possible guess can be written down: a weighted average of the album. Followed to the end, it always lands on one of the photos. That is the machine in this chapter that draws the husky.',
      'Mason Kamb and Surya Ganguli (Stanford, 2024) looked at what a net can really do: it looks at small neighbourhoods, and treats every place the same. Written down with those limits, the formula gives a patchwork of many photos, and it predicts what small real nets draw. Bigger models use attention too, and do more than patchwork.',
      'The film\'s short-sighted machine only has the first limit.',
    ],
  },
};
