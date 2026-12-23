import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { defineConfig } from 'vite';

// Python's engine is one .wasm file. Pack it into the worker as text, so the page never
// has to download it from anywhere and works wherever it is hosted.
const packPython = () => ({
  name: 'pack-python',
  enforce: 'pre',
  resolveId: (id) => (id === 'virtual:python-engine' ? '\0python-engine' : null),
  load(id) {
    if (id !== '\0python-engine') return null;
    const file = createRequire(import.meta.url).resolve('@micropython/micropython-webassembly-pyscript/micropython.wasm');
    return `export default ${JSON.stringify(readFileSync(file).toString('base64'))}`;
  },
  // The loader also points at the .wasm beside it. Nobody asks for that copy.
  transform: (code, id) => (/micropython\.mjs/.test(id) ? code.replaceAll('new URL("micropython.wasm",import.meta.url).href', '"micropython.wasm"') : null),
});

export default defineConfig({
  base: './',
  assetsInclude: ['**/*.bin'],
  plugins: [packPython()],
  build: { target: 'es2022' },
  worker: { format: 'es', plugins: () => [packPython()] },
  optimizeDeps: { exclude: ['@micropython/micropython-webassembly-pyscript'] },
  // Same as the film: no live reload, so a reader mid-chapter is never thrown back.
  server: { port: 5200, strictPort: true, hmr: false },
});
