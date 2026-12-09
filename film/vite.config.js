import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  optimizeDeps: {
    // The MuJoCo package loads its own .wasm next to its .js; don't pre-bundle it.
    exclude: ['@mujoco/mujoco', 'onnxruntime-web', '@mediapipe/tasks-vision'],
  },
  build: {
    target: 'es2022',
    // Two pages: the film (index.html) and the Hand Lab (lab.html).
    rolldownOptions: { input: { film: 'index.html', lab: 'lab.html' } },
    chunkSizeWarningLimit: 4000,
  },
  // No live reload: a viewer mid-film should never be thrown back to the start
  // of a chapter because a file was saved. Refresh by hand to see changes.
  server: { port: 5199, strictPort: true, hmr: false },
});
