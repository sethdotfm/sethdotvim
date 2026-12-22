import { defineConfig } from 'vite';

export default defineConfig({
  // Relative paths work at vim.seth.fm and under /sethdotvim/ on github.io.
  base: './',
  // CodeMirror and its Vim mode are the game, so one ~800 kB bundle is expected.
  build: { chunkSizeWarningLimit: 1000 },
});
