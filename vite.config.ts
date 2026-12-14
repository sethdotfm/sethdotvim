import { defineConfig } from 'vite';

// CodeMirror and its Vim mode are the game, so one ~800 kB bundle is expected.
export default defineConfig({ build: { chunkSizeWarningLimit: 1000 } });
