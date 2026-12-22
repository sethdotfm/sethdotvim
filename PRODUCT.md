# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Vite and TypeScript, static output: plain files that can be hosted anywhere (GitHub Pages serves it at https://vim.seth.fm/). No server. CodeMirror 6 with `@replit/codemirror-vim` is the editor.

## Users

Seth Williams first: he writes his site's posts and credits in a Vim-only editor and his Vim is weak, so he wants short, repeatable practice that builds muscle memory. Later, anyone learning Vim, if he publishes it. Copy should make sense to a stranger even while the curriculum is tuned to Seth's editor.

## Product Purpose

A Vim practice game. Each level gives a real Vim editor, a passage of Markdown and a goal (reach a spot, or make the buffer match a target), and scores the keystrokes against par. It exists so the right motion becomes the reflex: success is Seth reaching for `ciw`, `f`, `.` or a count without thinking.

## Positioning

The editor is the real thing, not a simulation: the same CodeMirror Vim setup, `jk`, `Y`, and Tab snippets as Seth's site editor at sethdotfm's `/editor`, so what is learned transfers keystroke for keystroke. Each level teaches a tool and sets par by it. Using another tool costs a star, unless the clear beats par.

## Operating Context

Played in short sessions on a laptop keyboard (Mac first, Windows labels too), often right before or between writing sessions in the site editor. Keyboard only: the mouse never moves the cursor.

## Capabilities and Constraints

- Levels unlock in order and carry stars, best keystrokes and time; a quick-fire drill sits beside them.
- Progress lives in localStorage only. No accounts, no server writes.
- `:w` and `:commit` are practice-only: they never write anything.
- Vim's tag text object (`it`/`at`) can't see HTML inside Markdown in this editor, so levels don't teach it.
- The "editor's own" chapter (jk, Y, snippets) mirrors sethdotfm's editor; keep it in step when that editor changes (sources: `src/editor/` here came from sethdotfm `src/editor/client/`).

## Brand Commitments

- Name: sethdotvim, a sibling of sethdotfm (Seth's site). Keep the family resemblance (its fonts and palette are the starting point) while free to be louder and more playful as a game.
- Seth's S mark is his drawing: never redraw it if it appears.

## Evidence on Hand

- Sample passages are invented credit write-ups (Riverside Lights, Earlier work). They are practice text, not Seth's real credits; don't present them as real.
- No players, scores or testimonials exist. Don't invent any.

## Product Principles

- Par is the taught way, and beating it is a win: a shorter answer keeps every star, whatever tool it uses.
- Every key counts and the count is honest.
- Real editor, real habits: nothing learned here should be untrue in Seth's editor.
- Short loops: a level fits in under a minute, and retrying is instant.
- Reward mastery loudly, never punish exploration harshly.
