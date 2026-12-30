import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    open: false,
    watch: {
      // Avoid Windows EBUSY crashes when copying/moving images anywhere in the project
      ignored: ['**/public/**', '**/*.jpg', '**/*.jpeg', '**/*.png', '**/*.webp', '**/*.gif'],
      awaitWriteFinish: {
        stabilityThreshold: 300,
        pollInterval: 100,
      },
    },
  },
  build: {
    chunkSizeWarningLimit: 1800,
  },
});
