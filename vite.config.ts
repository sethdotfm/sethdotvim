import { defineConfig } from 'vite';

export default defineConfig({
  // GitHub Pages serves the site from /sethdotvim/, not the domain root.
  base: './',
  // CodeMirror and its Vim mode are the game, so one ~800 kB bundle is expected.
  build: { chunkSizeWarningLimit: 1000 },
});
