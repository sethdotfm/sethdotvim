# sethdotvim

A Vim practice game that runs in a real editor: CodeMirror 6 with `@replit/codemirror-vim`, set up the same way as the Markdown editor on seth.fm. You clear stages at or under par, and each stage expects the right tool for the job.

```bash
npm install
```

```bash
npm run dev
```

## How it plays

- **Stages.** There are 50 stages in three chapters: Motions, Edits, and The editor (seth.fm's own `jk`, `Y`, `:w` and Tab snippets). Each chapter ends on a boss stage. Clearing a stage unlocks the next, and there is a one-minute quick-fire drill.
- **Par.** Each stage's ghost is the shortest known key sequence. Its length is par.
  - Three stars for at or under par, two for a little over, one for finishing.
  - Showing the ghost (⌥G) caps the stage at two stars.
- **The right tool.** Each stage names the keys it teaches and the ones that give the lesson away. Using the wrong tool, for example `llll` in the words stage, still clears the stage but caps it at one star.
- **Keys:**
  - Between stages, `j`/`k` pick a stage and Enter plays it.
  - While playing: ⌥R retries, ⌥J/⌥K/⌥N change stage and ⌥M mutes.
  - Clicks never move the cursor.
- **Progress.** Stars and bests are kept in `localStorage` only. `:w` and `:commit` are practice versions that write nothing.

## Layout

- `src/game/levels.ts`: the curriculum.
- `src/game/rules.ts`: the right-tool checks.
- `src/game/game.ts`: the attract, play and clear scenes.
- `src/game/sound.ts`: synthesised sound with Web Audio; there are no audio files.
- `src/editor/`: the editor setup, shared in spirit with seth.fm's.
- `src/styles/`: tokens and the cabinet.

Design direction: `PRODUCT.md`, `DESIGN.md` and `.impeccable/`.
