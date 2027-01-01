import { fileURLToPath } from 'node:url';

// This course has no packages of its own. It uses the ones already installed for The Hero Jump
// (../film), and that film's design system: its style.css, dialogue cards, pencil kit, stage and sound.
const film = (p) => fileURLToPath(new URL(`../film/node_modules/${p}`, import.meta.url));

export default {
  base: './',
  resolve: {
    alias: [
      { find: /^three\/addons\//, replacement: film('three/examples/jsm/') },
      { find: /^three$/, replacement: film('three/build/three.module.js') },
      { find: /^roughjs$/, replacement: film('roughjs/bundled/rough.esm.js') },
      { find: /^@mujoco\/mujoco$/, replacement: film('@mujoco/mujoco/mujoco.js') },
    ],
  },
  // MuJoCo loads its own .wasm from beside its .js, so it is left alone.
  optimizeDeps: { exclude: ['@mujoco/mujoco'] },
  build: { target: 'es2022', chunkSizeWarningLimit: 4000 },
  worker: { format: 'es' },
  // No live reload, as in the film: saving a file should never throw a reader back to the start of a chapter.
  server: { port: 5210, strictPort: true, hmr: false, fs: { allow: ['..'] } },
};
