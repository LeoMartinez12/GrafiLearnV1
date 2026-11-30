import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: '/',
  plugins: [react()],
  // Web Workers bundled as ES modules (required: pyodide.worker.ts uses dynamic import())
  worker: {
    format: 'es',
  },
  build: {
    target: 'es2020',
    outDir: 'dist',
  },
});
