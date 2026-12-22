# sethdotvim

Vite + TypeScript, static output. `npm run dev` serves on 5173; `npm run build` type-checks and builds to `dist/`. Each push to `main` deploys to https://vim.seth.fm/ (`.github/workflows/deploy.yml`). The domain is set in the repo's Pages settings, not a CNAME file.

- The curriculum is `src/game/levels.ts`. A stage's `ghost` is its shortest known key sequence (Vim notation: `<Esc>`, `<CR>`, `<Tab>`, `<C-r>`) and sets par. Its `rule` (`src/game/rules.ts`) names the tools a clear must use (`want`) and the one that gives the lesson away (`avoid`). A wrong tool caps the stage at one star.
- After changing a stage, replay every ghost in a browser and check that each finishes at par with three stars and no rule flag. `window.sethdotvim.verdict()` reports the attempt's `wrong` and `missing`.
- `src/editor/` mirrors the editor setup on seth.fm (`src/editor/client/` there): Vim, `jk`, `Y`, the snippets. Keep the two in step when one changes.
- Vim's `it`/`at` can't see HTML inside Markdown, so stages teach `ct<` instead.
- Design: PRODUCT.md and DESIGN.md. The direction contract is `.impeccable/surfaces/index-html.md`.
  - Forest appears only on live things.
  - No shadows, glyph icons or gradient text.
  - Reduced motion shows final states.
- Sound is synthesised in `src/game/sound.ts`. It starts on, and ⌥M mutes it; the choice is remembered.
- Comments give only the why.
