import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  build: { target: 'es2022' },
  // Same as the film: no live reload, so a reader mid-chapter is never thrown back.
  server: { port: 5200, strictPort: true, hmr: false },
});
