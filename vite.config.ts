import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const isolationHeaders = {
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Embedder-Policy': 'require-corp',
};

export default defineConfig({
  base: '/',
  plugins: [react()],
  server: {
    headers: isolationHeaders,
  },
  preview: {
    headers: isolationHeaders,
  },
  // Web Workers bundled as ES modules (required: pyodide.worker.ts uses dynamic import())
  worker: {
    format: 'es',
  },
  build: {
    target: 'es2020',
    outDir: 'dist',
  },
});
