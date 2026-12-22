---
version: 1
slug: "index-html"
primary_target: "index.html"
related_targets: []
---

# Surface: the game (index.html)

Mode: Experience. Audience: Seth, playing short rounds on a laptop between writing sessions in his Vim-only site editor; later anyone learning Vim. Job: clear stages with the right Vim tool at or under par. Proof: the editor is the real CodeMirror Vim setup from sethdotfm. Constraints: keyboard only; progress in localStorage; :w and :commit write nothing; sibling of seth.fm (Source Serif 4 and Hanken Grotesk, paper/ink/forest as the starting palette); chill, AAA-polished, never cartoony, never homework.

Confirmed answers: wrong tool still passes but costs a star, unless the clear beats par; sound on by default with a remembered mute key; feels wrong if it reads like a course or a cartoon; no self-playing demo or slideshow on landing.

## Direction contract

THESIS: sethdotvim is an arcade cabinet's stage select and high-score table, dressed in seth.fm's paper, ink and forest. It refuses the Vim-trainer category's two ruts: the green-on-black terminal costume and the lesson-and-progress-bar course.

OWN-WORLD: Follows the system light or dark, because it is played straight after the editor, which does. Paper or night-ink ground, ink type, hairline rules; forest marks only live things (the target, the lit stage, the clear screen). Source Serif 4 at display opsz carries every number that scores (keys, par, time, the tally); Hanken Grotesk sets UI in tracked small caps like a cabinet's marquee legends; monospace only inside the editor and for keys. Stars and icons are authored SVG strokes. The note, caution and alert signals mark target spots, an over-par count and a wrong tool.

STORY: Seth opens it to a still home page: what the game is, the next stage's goal and par, and Play. Nothing moves and no editor shows, so it can't be mistaken for a game in progress. He picks a lit stage with j/k, starts it with Enter, reads one line of goal and the tool it wants, plays, hears a soft tick per key and a chime per target, gets a quiet buzz if he reaches for the wrong tool, then watches the clear screen count his keys up against par while stars stamp in.

FIRST VIEWPORT: Desktop: a stage-select rail on the left (chapters, stages lit, done or dark, best stars), the editor centre as the cabinet screen under a HUD strip (stage name, KEYS over PAR in large serif numerals, time, stars), the goal and tool card on the right with targets and the goal diff. On first load the rail stands beside the home page, which takes the place of the HUD, editor and brief until a stage starts. Phones: the editor alone with the HUD; rail and goal behind tabs.

FORM: Arcade stage select and high-score table (attract mode was tried and dropped: a self-playing demo read as the game itself), rendered in seth.fm materials; position 6 of my grounded list (golf scorecard 1, keycap colourways 2, music études 3, type specimen 4, split-flap board 5, arcade attract 6, typing-drill workbook 7); seed:10e0771caa647861. Signature interaction: the stage-clear tally, a forest drench that wipes over the editor, counts keys up to the result against par with a tick per step, stamps stars in with rising notes and writes split times per target. Motion grammar: exponential ease-out from visible defaults; one authored moment per clear; reduced motion shows final states. Raises, named for their donors: Warm consumer app (declined): forest appears only where something is live or actionable. Movida magazine (declined): one oversized, cropped serif numeral owns each clear screen. Akari light sculpture (declined): the current stage is lit and locked stages sit dark, state as light. Daylight section (declined): split times per target set in tabular figures. ANSI BBS (declined): every menu runs from the keyboard. Nixie counter (competitive, in the re-roll pool): counts change by physical digit roll, never a jump cut.

FINISH: "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"

## Open decisions

- Hosting: static build; GitHub Pages, at https://vim.seth.fm/.
