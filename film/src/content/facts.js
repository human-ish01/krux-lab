// Real-world facts shown in the film. Each one has a source the viewer can open.
// Checked 2026-12-01. When a fact goes stale, update it here with a new source.

export const FACTS = {
  shipments: {
    title: 'Humanoids leave the lab',
    body: 'Counterpoint Research counted **more than 22,000 humanoid robots shipped in the first half of 2026**, nearly 300% more than a year earlier, and expects over 50,000 for the full year.',
    src: '<a href="https://counterpointresearch.com/en/insights/global-humanoid-robot-shipments-soar-nearly-300-percent-yoy-in-h1-2026" target="_blank" rel="noopener">Counterpoint Research, H1 2026</a>',
  },
  g1price: {
    title: 'A humanoid you can buy',
    body: "Unitree's own G1 page lists the robot **from $13.5K**. Resellers and fuller configurations cost more.",
    src: '<a href="https://www.unitree.com/g1/" target="_blank" rel="noopener">unitree.com/g1</a>',
  },
  beyondmimic: {
    title: 'Robots learning from human motion',
    body: 'In 2025, the BeyondMimic paper trained the Unitree G1 in simulation to track human motion capture: **aerial cartwheels, spin-kicks, flip-kicks and sprinting**, then ran it on the real robot.',
    src: '<a href="https://arxiv.org/abs/2508.08241" target="_blank" rel="noopener">arXiv 2508.08241</a>',
  },
  atlas: {
    title: 'Factories are the first customers',
    body: "Reports through 2026 describe Boston Dynamics' electric Atlas deployments as fully committed for the year, going to Hyundai's Robotics Metaplant and to Google DeepMind.",
    src: '<a href="https://www.robolist.ai/industry-knowledge/humanoid/whats-actually-shipping-in-2026" target="_blank" rel="noopener">Robolist, 2026</a>',
  },
  menagerie: {
    title: 'The robot in this film',
    body: 'Every robot you see is the **Unitree G1 model from MuJoCo Menagerie**, maintained by Google DeepMind, simulated live in your browser by **MuJoCo 4.0.1** compiled to WebAssembly.',
    src: '<a href="https://github.com/google-deepmind/mujoco_menagerie/tree/main/unitree_g1" target="_blank" rel="noopener">mujoco_menagerie/unitree_g1</a> · <a href="https://www.npmjs.com/package/@mujoco/mujoco" target="_blank" rel="noopener">@mujoco/mujoco</a>',
  },
};
