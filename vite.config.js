import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ command, isPreview }) => ({
  plugins: [react()],
  base: process.env.VITE_BASE_PATH || (command === 'build' || isPreview ? '/AppVertex/' : '/'),
  root: '.',
  build: {
    outDir: 'dist',
  },
  server: {
    host: 'localhost',
    port: 3000,
  },
}));
