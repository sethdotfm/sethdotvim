---
name: sethdotvim
description: A Vim practice game run like an arcade cabinet's stage select and high-score table, in seth.fm's paper, ink and forest.
colors:
  paper: "oklch(0.958 0.004 125)"
  ink: "oklch(0.235 0.008 155)"
  forest: "oklch(0.385 0.062 155)"
  stone: "oklch(0.5 0.012 150)"
  rule: "oklch(0.86 0.006 140)"
  alert: "oklch(0.52 0.15 30)"
  caution: "oklch(0.6 0.13 75)"
  note: "oklch(0.75 0.12 240)"
  drench: "oklch(0.385 0.062 155)"
  on-forest: "oklch(0.958 0.004 125)"
  night-paper: "oklch(0.185 0.006 155)"
  night-ink: "oklch(0.93 0.004 125)"
  night-forest: "oklch(0.76 0.075 155)"
  night-stone: "oklch(0.7 0.01 150)"
  night-rule: "oklch(0.33 0.008 150)"
  night-alert: "oklch(0.75 0.13 30)"
  night-caution: "oklch(0.8 0.12 80)"
  night-note: "oklch(0.62 0.11 240)"
  night-drench: "oklch(0.34 0.05 155)"
  night-on-forest: "oklch(0.95 0.006 125)"
typography:
  tally:
    fontFamily: "Source Serif 4 Variable, Georgia, serif"
    fontSize: "clamp(14rem, 62vh, 40rem)"
    fontWeight: 300
    lineHeight: 0.74
    letterSpacing: "-0.05em"
    fontFeature: "tnum, lnum"
    fontVariation: "'opsz' 60"
  headline:
    fontFamily: "Source Serif 4 Variable, Georgia, serif"
    fontSize: "2.25rem"
    fontWeight: 500
    lineHeight: 1.05
    fontVariation: "'opsz' 60"
  score:
    fontFamily: "Source Serif 4 Variable, Georgia, serif"
    fontSize: "2.25rem"
    fontWeight: 400
    lineHeight: 1
    fontFeature: "tnum, lnum"
    fontVariation: "'opsz' 60"
  title:
    fontFamily: "Source Serif 4 Variable, Georgia, serif"
    fontSize: "1.875rem"
    fontWeight: 500
    lineHeight: 1.1
    fontVariation: "'opsz' 48"
  wordmark:
    fontFamily: "Source Serif 4 Variable, Georgia, serif"
    fontSize: "1.375rem"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "-0.01em"
    fontVariation: "'opsz' 60"
  goal:
    fontFamily: "Source Serif 4 Variable, Georgia, serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
    fontVariation: "'opsz' 18"
  body:
    fontFamily: "Hanken Grotesk Variable, Arial, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
  small:
    fontFamily: "Hanken Grotesk Variable, Arial, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Hanken Grotesk Variable, Arial, system-ui, sans-serif"
    fontSize: "0.6875rem"
    fontWeight: 600
    letterSpacing: "0.12em"
  code:
    fontFamily: "ui-monospace, SF Mono, Menlo, Consolas, monospace"
    fontSize: "0.9375rem"
    lineHeight: 1.65
  key:
    fontFamily: "ui-monospace, SF Mono, Menlo, Consolas, monospace"
    fontSize: "0.6875rem"
    lineHeight: 1.5
rounded:
  mark: "2px"
  key: "3px"
  message: "4px"
  pill: "999px"
  round: "50%"
spacing:
  xs: "0.35rem"
  sm: "0.5rem"
  md: "0.75rem"
  lg: "1rem"
  gutter: "1.25rem"
  screen: "1.5rem"
  xl: "1.75rem"
components:
  button:
    textColor: "{colors.ink}"
    typography: "{typography.small}"
    rounded: "{rounded.pill}"
    padding: "0.3rem 0.85rem"
  button-quiet:
    textColor: "{colors.stone}"
    typography: "{typography.small}"
    rounded: "{rounded.pill}"
    padding: "0.3rem 0.85rem"
  icon-button:
    textColor: "{colors.stone}"
    rounded: "{rounded.round}"
    size: "2rem"
  icon-button-hover:
    textColor: "{colors.ink}"
  key-cap:
    textColor: "{colors.ink}"
    typography: "{typography.key}"
    rounded: "{rounded.key}"
    padding: "0 0.3em"
  tool-chip:
    textColor: "{colors.ink}"
    typography: "{typography.small}"
    rounded: "{rounded.pill}"
    padding: "0.05rem 0.5rem"
  tool-chip-used:
    textColor: "{colors.forest}"
  stage-row:
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    padding: "0.38rem 1.25rem"
  hud-figure:
    textColor: "{colors.ink}"
    typography: "{typography.score}"
  wrong-tool-message:
    textColor: "{colors.ink}"
    typography: "{typography.small}"
    rounded: "{rounded.message}"
    padding: "0.5rem 0.65rem"
  clear-screen:
    backgroundColor: "{colors.drench}"
    textColor: "{colors.on-forest}"
    typography: "{typography.tally}"
---

# Design System: sethdotvim

## Overview

**Creative North Star: "The Quiet Cabinet"**

sethdotvim is an arcade cabinet waiting at its stage select: a still home page says what the game is and shows the picked stage, and nothing moves until you play. It is dressed not in neon but in seth.fm's materials: paper or night-ink ground, ink type, hairline rules and one forest green. The cabinet's grammar (marquee, stage select, HUD, tally) supplies the play; the sibling site's restraint keeps it chill and grown-up.

Serif numerals carry everything that scores. Small tracked caps in Hanken Grotesk label things the way a cabinet's marquee legends do. Monospace lives only in the editor and on keys. State is light: the next stage is lit, locked stages sit dark, and forest appears only where something is live, lit, earned or in focus. One authored moment per clear, a forest drench with a cropped oversized count, is where the system gets loud; everywhere else it stays quiet.

It refuses the Vim-trainer category's two ruts: the green-on-black terminal costume and the lesson-and-progress-bar course. It is never cartoony and never homework.

**Key Characteristics:**
- Follows the system light or dark scheme, like the editor it is played beside.
- Flat: hairline rules divide everything; no boxes, cards or shadows.
- Serif numerals for scores, tracked small-caps labels for names, monospace only for code and keys.
- Forest is scarce and means "live"; the three signals (note, caution, alert) mean target, over par and wrong tool.
- Authored SVG strokes for every star and icon; synthesized, quiet sound for every key and score.

## Colors

A near-neutral paper and ink pair with one forest green, three signal hues used only as tints, and a deep forest drench reserved for the clear screen. Every value is OKLCH and has a night counterpart chosen by `prefers-color-scheme`.

### Primary
- **Forest** (oklch(0.385 0.062 155); night oklch(0.76 0.075 155)): the live mark. The lit stage's dot, the current stage's tint, done stage numbers, the caret and fat cursor, the focus ring, target rings, a used tool chip, the current tab's underline, links in the editor and the wordmark's "dot".
- **Drench** (oklch(0.385 0.062 155); night oklch(0.34 0.05 155)): the stage-clear field, deep forest in both schemes so the clear screen is the same event day or night. Text on it is **On-forest** (oklch(0.958 0.004 125); night oklch(0.95 0.006 125)), with its hairlines and dim states mixed from on-forest at 22 to 45%.

### Neutral
- **Paper** (oklch(0.958 0.004 125); night oklch(0.185 0.006 155)): the ground of every pane, the editor and the home page.
- **Ink** (oklch(0.235 0.008 155); night oklch(0.93 0.004 125)): type, earned stars, the HUD's KEYS count.
- **Stone** (oklch(0.5 0.012 150); night oklch(0.7 0.01 150)): labels, PAR and TIME, stage codes, hints, gutter numbers, Markdown syntax marks. Locked stages mix stone 55% into paper.
- **Rule** (oklch(0.86 0.006 140); night oklch(0.33 0.008 150)): every hairline, key-cap and button border, and the scrollbar.

### Signals
- **Note** (oklch(0.75 0.12 240); night oklch(0.62 0.11 240)): the spot to reach, as a 38% tint with a 2px underline in the editor, and the current target's filled dot in the brief.
- **Caution** (oklch(0.6 0.13 75); night oklch(0.8 0.12 80)): over par. Turns the HUD's KEYS figure caution and tints a cautionary message at 14%.
- **Alert** (oklch(0.52 0.15 30); night oklch(0.75 0.13 30)): the wrong tool. A 2px underline under the KEYS figure, a 12% tint behind the wrong-tool message, and diff deletions at 14%.

### Named Rules
**The Live Forest Rule.** Forest marks only what is live, lit, earned or in focus. If a forest element would mean nothing when the game is idle, it is decoration and should be ink or stone.

**The Full Tint Rule.** A signal arrives as a full-width tint or an underline on the thing itself (12 to 38% `color-mix` into transparent), never as a colored side stripe or a badge.

## Typography

**Display and score font:** Source Serif 4 Variable (metric-matched Georgia fallback), set at display optical size (opsz 48 to 60) with tabular lining figures wherever a number scores.
**UI font:** Hanken Grotesk Variable (metric-matched Arial fallback), the cabinet's plain voice and its tracked small-caps legends.
**Code and key font:** the system monospace stack (ui-monospace, SF Mono, Menlo, Consolas), only inside the editor, the diff, the key list and key caps.

### Hierarchy
- **Tally** (300, clamp(14rem, 62vh, 40rem), line-height 0.74, -0.05em): the clear screen's key count, one per clear, cropped by the field's floor. Drops to clamp(9rem, 38vh, 18rem) on narrow windows.
- **Headline** (500 italic, 2.25rem, line-height 1.05 to 1.1): "Stage clear", "Boss down". Italic serif is the headline voice; the home page's headline uses it at clamp(2.25rem, 4.5vw, 3.5rem).
- **Score** (400, 2.25rem, line-height 1): HUD figures (KEYS, PAR); TIME steps down to 1.5rem. Split times use the same serif tabular figures at body sizes.
- **Title** (500, 1.875rem, opsz 48): the current stage's name in the HUD, led by its stage code as an inline tabular prefix in body sans and stone. Boss stages set their title in italic.
- **Wordmark** (600, 1.375rem, opsz 60, -0.01em): "seth**dot**vim" in the marquee, "dot" in forest.
- **Goal** (400, 1rem, line-height 1.5, opsz 18): the one-line goal in the brief.
- **Body** (400, 0.875rem, line-height 1.5): UI text and stage rows; **Small** (0.8125rem) for the brief, chips and buttons; 0.75rem for stage codes, best counts and key hints.
- **Label** (600, 0.6875rem, 0.12em tracking, uppercase, stone): legends for data and sections only: HUD figure names (KEYS, PAR, TIME, STARS), chapter names in the rail, brief section headings, the marquee's stage line.

### Named Rules
**The Scoring Serif Rule.** Any number that scores (keys, par, time, splits, the tally) is Source Serif with tabular lining figures. Counts that change roll in by digit (a 150ms rise, 90ms in the tally), never jump-cut.

**The Legend, Not Kicker, Rule.** Tracked caps name a figure or a section; they never sit above a headline as an eyebrow. Headlines stand alone in italic serif.

## Layout

A full-viewport cabinet that never scrolls as a page (`position: fixed; inset: 0`). Desktop is a three-column grid under a marquee: the stage rail (17rem), the screen (fluid), the brief (20rem). The screen stacks the HUD strip over the editor, which fills the rest; the clear screen overlays the editor inside the same frame. At home there is no HUD, editor or brief, and the page spans the screen and brief columns.

Below 960px it becomes one pane at a time (rail, play or brief) picked by a tab bar under the marquee; the HUD wraps, figures drop to 1.75rem and the clear screen stacks its card above the numeral.

Spacing is a soft rhythm rather than a strict scale: 1.25rem side gutter for the rail, brief and marquee; 1.5rem for the HUD and editor; 1rem section tops; 0.35 to 0.75rem gaps inside groups; 1.75rem between HUD figures. Density is high and calm, like a score sheet.

## Elevation & Depth

Flat. No `box-shadow` anywhere. Depth comes from hairline rules (1px rule color) between regions, 4 to 9% ink or forest tints for hover and current states, and z-order for the clear screen over the editor (300).

### Named Rules
**The Hairline Rule.** Regions are divided by 1px rules, never by boxes or shadows. If two areas need separating, add a rule or a tint, not a container.

## Shapes

Square by default: panes, rows, the HUD and the clear screen have no radius. Rounding appears only where an object is small and handled: pills (999px) for buttons and tool chips, circles for the icon button, target dots and the lit stage's dot, 3px on key caps, 4px on the wrong-tool message, 2px on in-editor marks. Stars are one authored five-point stroke (20-unit viewBox, 1.2 stroke, round joins) that fills ink when earned; the speaker and lock icons share the same drawn, round-capped stroke language.

## Components

### Buttons
Quiet pills that step forward on hover.
- **Button** (`.btn`): 1px rule border, pill radius, no fill, small type, 0.3rem 0.85rem. Hover darkens the border to ink; disabled turns stone.
- **Play button** (`.home-play`): the one filled button, drench with on-forest text, on the home page only.
- **Quiet button** (`.btn.quiet`): transparent border, stone text, for the destructive "Clear progress".
- **Icon button** (`.icon-btn`): a 2rem circle, stone, transparent border; hover goes ink with a rule border. Holds a 1.15rem stroked SVG (1.4 stroke).
- Focus everywhere is a 1.5px forest outline at 2px offset.

### Key caps
Small monospace caps (1px rule border, 3px radius, 0.6875rem) for every key named in copy and hints. On the clear screen they take on-forest borders; in the ghost, typed keys turn forest with a 12% forest fill.

### Stage rail
A keyboard-driven list grouped under chapter legends (with the chapter's star count). Each row is a four-column grid: tabular stage code, title, stars, best count. State is light: the next stage carries a small forest dot at the left edge; done stages' codes turn forest; locked stages dim to stone-in-paper with the authored lock SVG in the best column; the current stage gets a 9% forest tint and a semibold title; the j/k pick is a 1px inset forest outline. Boss stages set their title in italic serif.

### HUD
The screen's header strip: stage code and serif title on the left, a definition list of figures on the right, each a label over a score numeral. KEYS is ink, PAR and TIME stone, stars at 1.05rem. Over par turns KEYS caution; a wrong tool underlines it in alert.

### Brief
Hairline-divided sections (Goal, The right tool, Buffer to goal, Ghost, Keys), each under a label heading. Targets are a list with ring dots: current fills note, done fills forest and strikes through in stone. Wanted tools are pill chips that turn forest once used. The wrong-tool message is a full alert tint; the general message takes a caution tint when cautionary. The diff runs edge to edge with forest additions and alert deletions.

### Home
A still page beside the stage rail. An italic serif headline and one line of rules, then behind a hairline the picked stage: code, serif title, goal, and par and your best as score figures (the drill shows only its best). A filled Play button and key hints close it. `j` and `k` change the stage shown and only Enter or Play starts it. The goal reserves its height so Play doesn't move between stages. On phones it is the Play tab, and the Brief tab stays hidden until a stage starts.

### Stage clear (signature)
Forest floods up from the floor (420ms clip-path wipe). One oversized serif count, cropped by the floor, owns the field and rolls up against par with a tick per step; beside it a card behind an on-forest hairline stacks the italic headline, the verdict line ("12 keys, 2 under par 14"), stars stamping in with rising bells, a "New best" line, the wrong-tool or ghost note, split times per target in tabular serif, and the key hints. A chapter's last boss adds slowly turning hairline rays behind the count. Reduced motion shows final states.

### Editor
The real CodeMirror Vim editor on paper: monospace at 0.9375rem and line-height 1.65, a hairline gutter with tabular line numbers, a 6% forest active line, a 2px forest caret, forest fat cursor, 22% forest selection. Markdown is highlighted with weight for structure, forest for links and code, stone for syntax marks. A target falling opens a 3rem forest hairline ring from the cursor.

### Sound
Every sound is synthesized and quiet: a dry wandering tick per key, a rising fifth per target, a low knock for the wrong tool, a soft step down past par, rising tally ticks, a bell per star and a settling major arpeggio per clear. Sound is on by default with a remembered mute (Alt+M).

## Do's and Don'ts

### Do:
- **Do** keep forest for live, lit, earned or focused things; reach for ink or stone first.
- **Do** set every scoring number in Source Serif with tabular lining figures, and roll changing counts by digit.
- **Do** divide regions with 1px rule hairlines and mark state with 4 to 9% ink or forest tints.
- **Do** deliver signals as full tints or underlines on the thing itself: note for the spot to reach, caution for over par, alert for the wrong tool.
- **Do** draw stars and icons as authored SVG strokes on a 20-unit viewBox with round joins.
- **Do** use exponential ease-out (cubic-bezier(0.16, 1, 0.3, 1)) from visible defaults, and show final states under reduced motion.
- **Do** keep every menu and action reachable from the keyboard, and name keys in key caps.

### Don't:
- **Don't** dress it as a terminal (green on black) or a course (lessons, progress bars, homework copy).
- **Don't** add shadows, cards or boxed panels; the system is flat.
- **Don't** use colored side stripes for signals or states.
- **Don't** put an eyebrow or kicker above a headline; tracked caps label data and sections only.
- **Don't** show the editor or HUD outside a stage, or play a stage by itself: it reads as a game already in progress.
- **Don't** use glyph or emoji icons, or icon-font packages.
- **Don't** use monospace outside the editor, the diff, the key list and key caps.
- **Don't** add a second authored moment to the clear, or any loud motion outside it.
