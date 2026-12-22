// The cabinet: attract mode, play and the stage-clear tally. Builds a fresh editor per attempt from the
// shared setup, counts keys from Vim's key handler, checks targets and the right-tool rule after each
// one, and keeps scores in localStorage.
import { Decoration, EditorView, WidgetType, type DecorationSet } from '@codemirror/view';
import { EditorState, StateEffect, StateField } from '@codemirror/state';
import { isolateHistory } from '@codemirror/commands';
import { markdown, markdownLanguage } from '@codemirror/lang-markdown';
import { yamlFrontmatter } from '@codemirror/lang-yaml';
import { syntaxHighlighting } from '@codemirror/language';
import { vim, Vim, getCM } from '@replit/codemirror-vim';
import { neovimSetup } from '../editor/setup';
import { snippetKeys } from '../editor/snippets';
import { labelKeys } from '../editor/keys';
import { markdownStyle } from '../editor/markdown-style';
import { diffHtml } from './diff';
import { LEVELS, PASSAGE, drillSpots, ghostKeys, type Ctx, type Level, type Target } from './levels';
import { avoided, missing, sequence, type Logged, type Mode } from './rules';
import { sound } from './sound';
import { lock, speaker, stars } from './icons';

type CM = NonNullable<ReturnType<typeof getCM>>;
interface VimState {
  insertMode?: boolean;
  visualMode?: boolean;
  marks?: Record<string, { find(): { line: number; ch: number } | null } | undefined>;
}
type Best = { stars: number; keys: number; ms: number };
type Saved = { levels: Record<string, Best>; drill: number; muted: boolean };
type Scene = 'attract' | 'play' | 'clear';

const STORE = 'sethdotvim';
const DRILL_ID = 'drill';
const DRILL_MS = 60_000;
const MODIFIER = /^<(?:[CAMS]-)*(?:Meta|OS|Super|Hyper|Fn|Control|Shift|Alt)>$/;
const LABELS: Record<string, string> = { '<Esc>': 'Esc', '<CR>': '↵', '<Tab>': 'Tab', '<S-Tab>': '⇧Tab', '<C-r>': '⌃r', '<C-v>': '⌃v', '<C-a>': '⌃a', '<C-o>': '⌃o', ' ': '␣' };
// Stages the attract demo plays by itself: no prompts or snippets, which need real key events.
const DEMOS = ['words', 'find', 'counts', 'objects', 'repeat', 'visual-block', 'change', 'lines', 'WORDs', 'case'];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

function load(): Saved {
  try {
    const s = JSON.parse(localStorage.getItem(STORE) ?? '') as Partial<Saved>;
    return { levels: s.levels ?? {}, drill: s.drill ?? 0, muted: s.muted ?? false };
  } catch {
    return { levels: {}, drill: 0, muted: false };
  }
}

/** Three stars at or under par, two a little over, one for finishing. The wrong tool costs one unless
    the clear beats par; the ghost caps it at two. */
export function starsFor(keys: number, par: number, ghost: boolean, wrong: boolean) {
  const base = keys <= par ? 3 : keys <= Math.max(par + 2, Math.ceil(par * 1.5)) ? 2 : 1;
  const s = wrong && keys >= par ? Math.max(base - 1, 1) : base;
  return ghost ? Math.min(s, 2) : s;
}
/** Past this many keys the attempt counts as failed and the ghost shows itself. */
export const failAt = (par: number) => Math.max(par * 2, par + 8);

const clock = (ms: number) => `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}`;
const secs = (ms: number) => `${(ms / 1000).toFixed(1)}s`;
const norm = (key: string) => (key === '<Space>' ? ' ' : key);
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, reduced.matches ? Math.min(ms, 40) : ms));

// The target spot: a tint on its character, or a sliver where the line is empty.
const setSpot = StateEffect.define<number | null>();
class Gap extends WidgetType {
  eq() {
    return true;
  }
  toDOM() {
    return Object.assign(document.createElement('span'), { className: 'spot gap' });
  }
}
function spotDeco(state: EditorState, pos: number | null): DecorationSet {
  if (pos === null || pos > state.doc.length) return Decoration.none;
  const ch = state.doc.sliceString(pos, pos + 1);
  if (!ch || ch === '\n') return Decoration.set([Decoration.widget({ widget: new Gap(), side: 1 }).range(pos)]);
  return Decoration.set([Decoration.mark({ class: 'spot' }).range(pos, pos + 1)]);
}
const spotField = StateField.define<DecorationSet>({
  create: () => Decoration.none,
  update(deco, tr) {
    deco = deco.map(tr.changes);
    for (const e of tr.effects) if (e.is(setSpot)) deco = spotDeco(tr.state, e.value);
    return deco;
  },
  provide: (f) => EditorView.decorations.from(f),
});

const $ = <T extends HTMLElement = HTMLElement>(sel: string) => {
  const el = document.querySelector<T>(sel);
  if (!el) throw new Error(`sethdotvim: missing ${sel}`);
  return el;
};

export function initGame() {
  const els = {
    body: document.body,
    marqueeStage: $('#marquee-stage'),
    mute: $<HTMLButtonElement>('#mute'),
    stages: $<HTMLOListElement>('#stages'),
    source: $('#source'),
    fx: $('#fx'),
    hudNum: $('#hud-num'),
    hudTitle: $('#hud-title'),
    hudKeys: $('#hud-keys'),
    hudPar: $('#hud-par'),
    hudTime: $('#hud-time'),
    hudStars: $('#hud-stars'),
    keysLabel: $('#keys-label'),
    parLabel: $('#par-label'),
    timeLabel: $('#time-label'),
    attractDemo: $('#attract-demo'),
    scores: $('#scores'),
    scoresCols: $('#scores-cols'),
    clear: $('#clear'),
    clearLabel: $('#clear-label'),
    clearKeys: $('#clear-keys'),
    clearPar: $('#clear-par'),
    clearStars: $('#clear-stars'),
    clearNote: $('#clear-note'),
    clearSplits: $<HTMLOListElement>('#clear-splits'),
    clearBest: $('#clear-best'),
    goal: $('#goal'),
    targets: $<HTMLOListElement>('#targets'),
    toolPanel: $('#tool-panel'),
    toolWant: $<HTMLUListElement>('#tool-want'),
    toolAvoid: $('#tool-avoid'),
    toolMsg: $('#tool-msg'),
    diffPanel: $('#diff-panel'),
    diff: $<HTMLPreElement>('#diff'),
    ghostPanel: $('#ghost-panel'),
    ghost: $('#ghost'),
    ghostBtn: $<HTMLButtonElement>('#ghost-btn'),
    keys: $('#keys'),
    msg: $('#msg'),
    retry: $<HTMLButtonElement>('#retry'),
    reset: $<HTMLButtonElement>('#reset'),
  };

  const saved = load();
  const persist = () => localStorage.setItem(STORE, JSON.stringify(saved));
  sound.muted = saved.muted;

  const DRILL: Level = {
    id: DRILL_ID,
    section: 'Quick-fire',
    title: 'One minute',
    goal: 'Reach as many lit spots as you can in a minute, in Normal mode, with any motion. The clock starts on your first key.',
    keys: [
      ['w b e  W B E', 'words'],
      ['f t ; ,', 'find in the line'],
      ['{ } / n', 'paragraphs and search'],
      ['5j 3w', 'counts'],
    ],
    text: PASSAGE,
    start: PASSAGE.indexOf('The festival'),
    targets: [],
    ghost: '',
  };
  const ALL = [...LEVELS, DRILL];
  const isDrill = (l: Level) => l.id === DRILL_ID;
  const chapters = [...new Set(LEVELS.map((l) => l.section))];
  /** "2-07": chapter, then place in it, as a cabinet numbers its stages. */
  const stageNum = (l: Level) => {
    if (isDrill(l)) return 'QF';
    const n = LEVELS.filter((x) => x.section === l.section).indexOf(l) + 1;
    return `${chapters.indexOf(l.section) + 1}-${String(n).padStart(2, '0')}`;
  };
  const unlocked = (i: number) => i === 0 || i >= LEVELS.length || Boolean(saved.levels[LEVELS[i - 1].id]);
  const frontier = () => LEVELS.findIndex((l, i) => unlocked(i) && !saved.levels[l.id]);

  let view: EditorView | null = null;
  let cm: CM | null = null;
  let level: Level = LEVELS[0];
  let scene: Scene = 'attract';
  let demo = false;
  let pick = 0;
  let run = fresh();
  let timer: ReturnType<typeof setInterval> | undefined;
  /** Bumps on every scene change, so a running demo or tally stops at its next step. */
  let epoch = 0;

  function fresh() {
    return {
      log: [] as Logged[],
      step: 0,
      splits: [] as number[],
      started: 0,
      ended: 0,
      done: false,
      failed: false,
      over: false,
      ghost: false,
      wrong: null as string | null,
      ran: new Map<string, { doc: string; arg: string }>(),
      leftWith: null as string | null,
      hits: 0,
      spot: null as number | null,
    };
  }
  const keys = () => run.log.map((l) => l.key);
  const par = () => ghostKeys(level.ghost).length;
  const vimState = () => (cm?.state as { vim?: VimState } | undefined)?.vim;

  // Practice versions of the site editor's own ex commands: they record that they ran and write nothing.
  Vim.defineEx('write', 'w', () => {
    ran('write', '');
    say('Practice only: nothing was written. In the editor, :w saves the file.');
  });
  Vim.defineEx('commit', 'commit', (_cm: unknown, params: { argString?: string }) => {
    ran('commit', params.argString?.trim() ?? '');
    say('Practice only: nothing was committed. In the editor, :commit saves and commits the open file.');
  });
  function ran(name: string, arg: string) {
    if (!view) return;
    run.ran.set(name, { doc: view.state.doc.toString(), arg });
    schedule();
  }

  function ctx(): Ctx {
    const v = view!;
    const pos = cm!.getCursor();
    const line = v.state.doc.line(Math.min(pos.line + 1, v.state.doc.lines));
    return {
      doc: v.state.doc.toString(),
      cursor: line.from + Math.min(pos.ch, line.length),
      register: (name) => String(Vim.getRegisterController().getRegister(name)?.toString() ?? ''),
      mark: (name) => {
        const p = vimState()?.marks?.[name]?.find();
        return p ? cm!.indexFromPos(p) : null;
      },
      ran: run.ran,
      leftWith: run.leftWith,
    };
  }

  function met(t: Target, c: Ctx) {
    if (t.kind === 'cursor') return c.cursor === t.at;
    if (t.kind === 'text') return c.doc === t.goal && (!t.also || t.also(c));
    return t.test(c);
  }

  let pending = false;
  /** Checks once the key's whole dispatch, snippets included, has landed, and before the next key:
      a later check could miss a spot the cursor only passed through. */
  function schedule() {
    if (pending) return;
    pending = true;
    queueMicrotask(() => {
      pending = false;
      check();
    });
  }

  function check() {
    if (!view || !cm || run.done) return;
    const s = vimState();
    const prompting = document.activeElement?.closest('.cm-panels');
    if (s?.insertMode || s?.visualMode || prompting) return paintGoal();
    const c = ctx();
    if (isDrill(level)) {
      if (run.spot !== null && c.cursor === run.spot && run.started) {
        burst(run.spot);
        sound.target();
        run.hits++;
        nextSpot(c.cursor);
        paintScore();
      }
      return;
    }
    const before = run.step;
    while (run.step < level.targets.length && met(level.targets[run.step], c)) {
      run.splits.push(Date.now() - (run.started || Date.now()));
      run.step++;
    }
    if (run.step > before && run.step < level.targets.length) {
      if (!demo) sound.target();
      burst(c.cursor);
    }
    paintGoal();
    if (run.step === level.targets.length) finish();
  }

  function countKey(key: string, mode: Mode) {
    if (run.done || demo || MODIFIER.test(key)) return;
    run.log.push({ key: norm(key), mode });
    sound.key(mode === 'insert');
    if (!run.started) {
      run.started = Date.now();
      timer = setInterval(tick, 200);
    }
    if (!isDrill(level)) {
      const n = run.log.length;
      if (!run.over && n > par()) {
        run.over = true;
        sound.over();
      }
      const wrong = run.wrong ? null : avoided(level.rule, sequence(run.log));
      if (wrong) {
        run.wrong = wrong;
        sound.wrong();
        toolSay(`That’s ${wrong}. It costs a star unless you beat par. Retry (${altLabel('R')}) to do it the way this stage teaches.`);
      }
      if (!run.failed && n > failAt(par())) {
        run.failed = true;
        run.ghost = true;
        say(`Over ${failAt(par())} keys: the ghost shows the way. Finish for one star, or retry.`, 'caution');
      }
    }
    paintScore();
    paintGhost();
    paintTool();
    schedule();
  }
  const altLabel = (k: string) => (navigator.platform.includes('Mac') ? `⌥${k}` : `Alt+${k}`);

  function tick() {
    if (isDrill(level) && run.started && Date.now() - run.started >= DRILL_MS) return void endDrill();
    paintTime();
  }

  // Building an attempt
  function build(l: Level) {
    level = l;
    clearInterval(timer);
    run = fresh();
    view?.destroy();
    // Registers, macros and searches from the last attempt would give this one a head start.
    Vim.resetVimGlobalState_();
    view = new EditorView({
      parent: els.source,
      state: EditorState.create({
        doc: l.text,
        selection: { anchor: l.start },
        extensions: [
          vim({ status: true }),
          snippetKeys,
          neovimSetup(),
          yamlFrontmatter({ content: markdown({ base: markdownLanguage }) }),
          syntaxHighlighting(markdownStyle),
          EditorView.lineWrapping,
          spotField,
          // The keyboard is the game: a click would skip the motions.
          EditorView.domEventHandlers({
            mousedown: (e, v) => {
              e.preventDefault();
              if (scene === 'play') v.focus();
              return true;
            },
          }),
          EditorView.updateListener.of((u) => {
            if (u.docChanged || u.selectionSet) schedule();
          }),
        ],
      }),
    });
    const v = view;
    for (const [find, replace] of l.history ?? []) {
      const from = v.state.doc.toString().indexOf(find);
      v.dispatch({ changes: { from, to: from + find.length, insert: replace }, annotations: isolateHistory.of('full') });
    }
    if (l.history) v.dispatch({ selection: { anchor: Math.min(l.start, v.state.doc.length) } });
    cm = getCM(v)!;
    cm.on('inputEvent', (e: { type?: string; key?: string }) => {
      if (e.type === 'handleKey' && e.key) countKey(e.key, vimState()?.insertMode ? 'insert' : 'normal');
    });
    let mode = 'normal';
    cm.on('vim-mode-change', (e: { mode: string }) => {
      if (mode === 'insert' && e.mode !== 'insert') {
        const k = keys();
        run.leftWith = k.at(-2) === 'j' && k.at(-1) === 'k' ? 'jk' : 'esc';
      }
      mode = e.mode;
      schedule();
    });
    // Keys typed into Vim's prompt (/, :) skip its key handler, so they're counted here.
    v.dom.addEventListener(
      'keydown',
      (e) => {
        if (!(e.target instanceof Element) || !e.target.closest('.cm-panels')) return;
        if (['Shift', 'Control', 'Alt', 'Meta', 'CapsLock'].includes(e.key) || (e.altKey && !e.ctrlKey)) return;
        const named: Record<string, string> = { Enter: '<CR>', Escape: '<Esc>', Backspace: '<BS>', Tab: '<Tab>', ' ': ' ' };
        countKey(named[e.key] ?? (e.key.length === 1 ? e.key : `<${e.key}>`), 'prompt');
      },
      true,
    );

    els.marqueeStage.textContent = `${stageNum(l)} · ${l.section}`;
    els.hudNum.textContent = stageNum(l);
    els.hudTitle.textContent = l.title;
    els.goal.textContent = l.goal;
    els.keys.replaceChildren(
      ...l.keys.map(([k, meaning]) => {
        const row = document.createElement('div');
        row.innerHTML = '<dt></dt><dd></dd>';
        row.querySelector('dt')!.textContent = k;
        row.querySelector('dd')!.textContent = meaning;
        return row;
      }),
    );
    els.body.dataset.boss = String(Boolean(l.boss));
    els.body.dataset.drill = String(isDrill(l));
    els.keysLabel.textContent = isDrill(l) ? 'Spots' : 'Keys';
    els.parLabel.textContent = isDrill(l) ? 'Best' : 'Par';
    els.timeLabel.textContent = isDrill(l) ? 'Left' : 'Time';
    els.ghostPanel.hidden = isDrill(l);
    els.toolPanel.hidden = !l.rule;
    say('');
    toolSay('');
    if (isDrill(l)) nextSpot(l.start);
    paintGoal();
    paintScore();
    paintGhost();
    paintTool();
  }

  /** Start a stage for real. */
  function play(l: Level) {
    epoch++;
    demo = false;
    setScene('play');
    build(l);
    pick = ALL.indexOf(l);
    history.replaceState(null, '', `#${l.id}`);
    paintList();
    view?.focus();
  }

  function setScene(s: Scene) {
    scene = s;
    els.body.dataset.scene = s;
    if (s !== 'attract') showScores(false);
    els.clear.hidden = s !== 'clear';
    if (s !== 'play') view?.contentDOM.blur();
  }

  // Attract mode: the cabinet plays a stage's ghost by itself until someone presses a key.
  async function attract() {
    const mine = ++epoch;
    setScene('attract');
    const pool = DEMOS.map((id) => LEVELS.find((l) => l.id === id)).filter((l): l is Level => Boolean(l));
    let i = Math.floor(Math.random() * pool.length);
    while (mine === epoch) {
      if (i % 2 === 1) {
        showScores(true);
        await wait(6500);
        showScores(false);
        if (mine !== epoch) return;
      }
      const l = pool[i++ % pool.length];
      build(l);
      demo = true;
      paintList();
      els.attractDemo.textContent = `Demo · ${stageNum(l)} ${l.title}`;
      await wait(1100);
      for (const k of ghostKeys(l.ghost)) {
        if (mine !== epoch) return;
        feed(k);
        await wait(/^[a-z ]$/i.test(k) ? 200 : 340);
      }
      await wait(2000);
    }
  }
  /** The attract cycle's high-score page: best keys against par for every stage, honest when empty. */
  function showScores(on: boolean) {
    els.scores.hidden = !on;
    els.body.dataset.scores = String(on);
    if (!on) return;
    els.attractDemo.textContent = 'Best scores';
    els.scoresCols.replaceChildren(
      ...chapters.map((c) => {
        const col = document.createElement('section');
        col.innerHTML = '<h3></h3><ol></ol>';
        col.querySelector('h3')!.textContent = c;
        col.querySelector('ol')!.append(
          ...LEVELS.filter((l) => l.section === c).map((l) => {
            const best = saved.levels[l.id];
            const li = document.createElement('li');
            li.dataset.done = String(Boolean(best));
            li.innerHTML = '<span class="s-num"></span><span class="s-title"></span><span class="s-keys"></span><span class="s-stars stars"></span>';
            li.querySelector('.s-num')!.textContent = stageNum(l);
            li.querySelector('.s-title')!.textContent = l.title;
            const p = ghostKeys(l.ghost).length;
            li.querySelector('.s-keys')!.textContent = best ? `${best.keys}/${p}` : `–/${p}`;
            li.querySelector('.s-stars')!.innerHTML = best ? stars(best.stars) : '';
            return li;
          }),
        );
        return col;
      }),
    );
  }

  /** One ghost key into Vim without a key event: text goes straight in while inserting. */
  function feed(k: string) {
    if (!cm || !view) return;
    // The demo's keys roll up in the HUD, as a cabinet shows its attract play.
    run.log.push({ key: k, mode: vimState()?.insertMode ? 'insert' : 'normal' });
    paintScore();
    if (vimState()?.insertMode && [...k].length === 1) view.dispatch(view.state.replaceSelection(k));
    else (Vim as unknown as { handleKey(cm: CM, key: string, origin: string): void }).handleKey(cm, k === ' ' ? '<Space>' : k, 'user');
    schedule();
  }

  function finish() {
    run.done = true;
    run.ended = Date.now();
    clearInterval(timer);
    view?.dispatch({ effects: setSpot.of(null) });
    if (demo) return;
    const n = run.log.length;
    const ms = run.ended - (run.started || run.ended);
    const skipped = missing(level.rule, sequence(run.log));
    if (!run.wrong && skipped.length) run.wrong = `a clear without ${skipped.join(', ')}`;
    const s = starsFor(n, par(), run.ghost, Boolean(run.wrong));
    const old = saved.levels[level.id];
    const better = Boolean(old) && (n < old.keys || s > old.stars);
    saved.levels[level.id] = old ? { stars: Math.max(old.stars, s), keys: Math.min(old.keys, n), ms: Math.min(old.ms, ms) } : { stars: s, keys: n, ms };
    persist();
    paintScore();
    const chapterDone = Boolean(level.boss) && LEVELS.filter((l) => l.section === level.section).every((l) => saved.levels[l.id]);
    pick = Math.min(LEVELS.indexOf(level) + 1, LEVELS.length - 1);
    void tally({ n, s, best: better, chapterDone });
  }

  function clearNote(n: number, p: number) {
    if (run.wrong && n >= p) {
      const cost = starsFor(n, p, run.ghost, false) > starsFor(n, p, run.ghost, true);
      return `Wrong tool: ${run.wrong}.${cost ? ' It cost a star.' : ''}`;
    }
    if (run.ghost) return 'The ghost was showing: two stars at most.';
    if (n < p) return run.wrong ? 'Not the way this stage teaches, but you beat the ghost.' : 'You beat the ghost.';
    return n === p && level.under ? 'There’s a way to beat par here.' : '';
  }

  // The stage-clear tally: a forest drench, the count rolling up against par, stars stamping in.
  async function tally(r: { n: number; s: number; best: boolean; chapterDone: boolean }) {
    const mine = ++epoch;
    setScene('clear');
    paintList();
    const p = par();
    els.clearLabel.textContent = r.chapterDone ? `${level.section} cleared` : level.boss ? 'Boss down' : 'Stage clear';
    els.clearKeys.textContent = '0';
    els.clearPar.textContent = '';
    els.clearStars.innerHTML = stars(0);
    els.clearNote.textContent = '';
    els.clearSplits.replaceChildren();
    els.clearBest.hidden = true;
    els.clear.dataset.chapter = String(r.chapterDone);
    els.clear.dataset.step = 'drench';
    sound.clear();
    await wait(420);
    if (mine !== epoch) return;
    els.clear.dataset.step = 'count';
    const steps = Math.min(r.n, 24);
    for (let k = 1; k <= steps; k++) {
      els.clearKeys.textContent = String(Math.round((k / steps) * r.n));
      els.clearKeys.classList.remove('tick');
      void els.clearKeys.offsetWidth;
      els.clearKeys.classList.add('tick');
      sound.tally(k, steps);
      await wait(Math.max(24, 560 / steps));
      if (mine !== epoch) return;
    }
    els.clearKeys.textContent = String(r.n);
    const diff = r.n - p;
    els.clearPar.textContent = `${r.n} keys, ${diff < 0 ? `${-diff} under par ${p}` : diff === 0 ? `level with par ${p}` : `${diff} over par ${p}`}`;
    await wait(280);
    for (let k = 0; k < r.s; k++) {
      if (mine !== epoch) return;
      els.clearStars.innerHTML = stars(k + 1);
      els.clearStars.querySelectorAll('.star')[k]?.classList.add('stamp');
      sound.star(k);
      await wait(320);
    }
    if (mine !== epoch) return;
    els.clearNote.textContent = clearNote(r.n, p);
    let prev = 0;
    els.clearSplits.replaceChildren(
      ...run.splits.map((t, k) => {
        const li = document.createElement('li');
        li.innerHTML = '<span></span><span></span>';
        li.firstElementChild!.textContent = level.targets[k]?.label ?? '';
        li.lastElementChild!.textContent = secs(t - prev);
        prev = t;
        return li;
      }),
    );
    if (r.best || r.chapterDone) {
      els.clearBest.textContent = r.chapterDone ? 'Chapter complete' : 'New best';
      els.clearBest.hidden = false;
      sound.best();
    }
    els.clear.dataset.step = 'done';
  }

  function nextSpot(from: number) {
    const spots = drillSpots(level.text).filter((p) => Math.abs(p - from) > 2);
    run.spot = spots[Math.floor(Math.random() * spots.length)];
    view?.dispatch({ effects: [setSpot.of(run.spot), EditorView.scrollIntoView(run.spot, { y: 'nearest' })] });
  }

  async function endDrill() {
    run.done = true;
    clearInterval(timer);
    view?.dispatch({ effects: setSpot.of(null) });
    const best = run.hits > saved.drill;
    if (best) {
      saved.drill = run.hits;
      persist();
    }
    paintScore();
    const mine = ++epoch;
    setScene('clear');
    paintList();
    els.clearLabel.textContent = 'Time’s up';
    els.clearKeys.textContent = String(run.hits);
    els.clearPar.textContent = run.hits ? `${(run.log.length / run.hits).toFixed(1)} keys a spot` : 'No spots this time';
    els.clearStars.innerHTML = '';
    els.clearNote.textContent = '';
    els.clearSplits.replaceChildren();
    els.clearBest.textContent = 'New best';
    els.clearBest.hidden = !best;
    els.clear.dataset.chapter = 'false';
    els.clear.dataset.step = 'drench';
    sound.clear();
    await wait(420);
    if (mine !== epoch) return;
    els.clear.dataset.step = 'done';
    if (best) sound.best();
  }

  /** A hairline ring that opens from the cursor when a target falls. */
  function burst(pos: number) {
    if (!view || reduced.matches) return;
    const at = view.coordsAtPos(pos);
    if (!at) return;
    const box = els.fx.getBoundingClientRect();
    const ring = Object.assign(document.createElement('span'), { className: 'ring' });
    ring.style.left = `${at.left - box.left + 4}px`;
    ring.style.top = `${(at.top + at.bottom) / 2 - box.top}px`;
    els.fx.append(ring);
    ring.addEventListener('animationend', () => ring.remove());
  }

  // Painting
  function say(text: string, tone: '' | 'caution' = '') {
    els.msg.textContent = text;
    els.msg.dataset.tone = tone;
  }
  function toolSay(text: string) {
    els.toolMsg.textContent = text;
  }

  function paintList() {
    const items: HTMLElement[] = [];
    let section = '';
    const front = frontier();
    ALL.forEach((l, i) => {
      if (l.section !== section) {
        section = l.section;
        const h = Object.assign(document.createElement('li'), { className: 'chapter' });
        const inChapter = LEVELS.filter((x) => x.section === section);
        const got = inChapter.reduce((n, x) => n + (saved.levels[x.id]?.stars ?? 0), 0);
        h.innerHTML = '<span class="chapter-name"></span><span class="chapter-stars"></span>';
        h.firstElementChild!.textContent = section;
        h.lastElementChild!.textContent = isDrill(l) ? '' : `${got}/${inChapter.length * 3}`;
        items.push(h);
      }
      const open = unlocked(i);
      const best = saved.levels[l.id];
      const li = document.createElement('li');
      const b = document.createElement('button');
      b.type = 'button';
      b.disabled = !open;
      b.setAttribute('aria-current', String(l.id === level.id && scene !== 'attract'));
      b.classList.toggle('is-picked', i === pick && scene !== 'play');
      b.dataset.state = best ? 'done' : i === front || isDrill(l) ? 'lit' : open ? 'open' : 'dark';
      if (l.boss) b.dataset.boss = 'true';
      b.innerHTML = '<span class="stage-num"></span><span class="stage-title"></span><span class="stage-stars stars"></span><span class="stage-best"></span>';
      b.querySelector('.stage-num')!.textContent = stageNum(l);
      b.querySelector('.stage-title')!.textContent = l.title;
      b.querySelector('.stage-stars')!.innerHTML = best ? stars(best.stars) : '';
      b.querySelector('.stage-best')!.textContent = isDrill(l) ? (saved.drill ? `best ${saved.drill}` : '') : best ? String(best.keys) : '';
      b.dataset.under = String(Boolean(best) && best.keys < ghostKeys(l.ghost).length);
      if (!open) b.querySelector('.stage-best')!.innerHTML = lock();
      b.addEventListener('click', () => play(l));
      li.append(b);
      items.push(li);
    });
    els.stages.replaceChildren(...items);
    els.stages.querySelector(scene === 'play' ? '[aria-current="true"]' : '.is-picked')?.scrollIntoView({ block: 'nearest' });
  }

  function paintGoal() {
    if (!view) return;
    if (isDrill(level)) {
      els.targets.replaceChildren();
      els.diffPanel.hidden = true;
      return;
    }
    els.targets.replaceChildren(
      ...level.targets.map((t, i) => {
        const li = document.createElement('li');
        li.textContent = t.label;
        li.dataset.state = i < run.step ? 'done' : i === run.step && !run.done ? 'current' : 'pending';
        return li;
      }),
    );
    const t = run.done ? null : level.targets[run.step];
    const spot = t && t.kind !== 'text' ? (t.kind === 'cursor' ? t.at : (t.at ?? null)) : null;
    view.dispatch({ effects: setSpot.of(spot) });
    if (t?.kind === 'text') {
      els.diffPanel.hidden = false;
      const doc = view.state.doc.toString();
      els.diff.innerHTML = doc === t.goal ? '<span class="meta">The buffer matches. Back to Normal mode to finish.</span>' : diffHtml(doc, t.goal);
    } else els.diffPanel.hidden = true;
  }

  function paintTool() {
    const rule = level.rule;
    if (!rule) return;
    const still = new Set(missing(rule, sequence(run.log)));
    els.toolWant.replaceChildren(
      ...(rule.want ?? []).map((w) => {
        const li = document.createElement('li');
        li.textContent = w.label;
        li.dataset.state = still.has(w.label) ? 'pending' : 'used';
        return li;
      }),
    );
    els.toolAvoid.textContent = rule.avoid ? `Not ${rule.avoid.label}.` : '';
    els.toolPanel.dataset.wrong = String(Boolean(run.wrong));
  }

  function paintTime() {
    if (isDrill(level)) {
      const left = run.started ? Math.max(0, DRILL_MS - (Date.now() - run.started)) : DRILL_MS;
      els.hudTime.textContent = run.done ? '0:00' : clock(left + 999);
    } else {
      const end = run.done ? run.ended : Date.now();
      els.hudTime.textContent = clock(run.started ? end - run.started : 0);
    }
  }

  let shown = '';
  function paintScore() {
    const n = run.log.length;
    const value = String(isDrill(level) ? run.hits : n);
    if (value !== shown) {
      shown = value;
      els.hudKeys.textContent = value;
      // The digit rolls in, as a counter's wheel would.
      els.hudKeys.classList.remove('tick');
      void els.hudKeys.offsetWidth;
      els.hudKeys.classList.add('tick');
    }
    if (isDrill(level)) {
      els.hudPar.textContent = saved.drill ? String(saved.drill) : '–';
      els.hudStars.innerHTML = '';
      els.body.dataset.over = 'false';
      els.body.dataset.wrong = 'false';
    } else {
      els.hudPar.textContent = String(par());
      els.body.dataset.over = String(n > par());
      els.body.dataset.wrong = String(Boolean(run.wrong));
      els.hudStars.innerHTML = stars(starsFor(n, par(), run.ghost, Boolean(run.wrong)));
    }
    paintTime();
  }

  function paintGhost() {
    if (isDrill(level)) return;
    els.ghost.hidden = !run.ghost;
    els.ghostBtn.disabled = run.ghost;
    if (!run.ghost) return;
    const tokens = ghostKeys(level.ghost);
    const typed = keys();
    let k = 0;
    while (k < tokens.length && typed[k] === tokens[k]) k++;
    els.ghost.replaceChildren(
      ...tokens.map((t, i) => Object.assign(document.createElement('kbd'), { textContent: LABELS[t] ?? t, className: i < k ? 'is-typed' : '' })),
    );
  }

  function showGhost() {
    if (scene !== 'play' || isDrill(level) || run.ghost) return;
    run.ghost = true;
    paintGhost();
    paintScore();
    view?.focus();
  }

  function paintMute() {
    els.mute.innerHTML = speaker(!saved.muted);
    els.mute.setAttribute('aria-pressed', String(saved.muted));
  }
  function toggleMute() {
    saved.muted = !saved.muted;
    sound.muted = saved.muted;
    persist();
    paintMute();
    if (scene === 'play') view?.focus();
  }

  /** The nearest unlocked stage in a direction, or `from` when there is none. */
  function seek(from: number, by: 1 | -1) {
    for (let i = from + by; i >= 0 && i < ALL.length; i += by) if (unlocked(i)) return i;
    return from;
  }
  function step(by: 1 | -1) {
    const i = seek(pick, by);
    if (i === pick) return;
    pick = i;
    sound.key();
    paintList();
  }
  const nextOf = (l: Level) => {
    const i = ALL.indexOf(l) + 1;
    return i < ALL.length && unlocked(i) ? ALL[i] : null;
  };

  // Phones have no key to press: a tap on the band starts too.
  document.querySelector('#attract')?.addEventListener('click', () => play(ALL[pick]));
  els.retry.addEventListener('click', () => play(level));
  els.ghostBtn.addEventListener('click', showGhost);
  els.mute.addEventListener('click', toggleMute);
  els.reset.addEventListener('click', () => {
    if (!confirm('Clear all stars and bests?')) return;
    saved.levels = {};
    saved.drill = 0;
    persist();
    play(LEVELS[0]);
  });

  // Alt (Option) plus a physical key works anywhere, as in the site editor. Between stages the
  // cabinet owns the keyboard: j and k pick, Enter plays.
  const alts: Record<string, () => void> = {
    KeyR: () => play(level),
    KeyN: () => {
      const n = nextOf(level);
      if (n) play(n);
    },
    KeyJ: () => {
      if (scene !== 'play') return step(1);
      const n = nextOf(level);
      if (n) play(n);
    },
    KeyK: () => (scene === 'play' ? play(ALL[seek(ALL.indexOf(level), -1)]) : step(-1)),
    KeyG: showGhost,
    KeyM: toggleMute,
  };
  window.addEventListener(
    'keydown',
    (e) => {
      const stop = () => {
        e.preventDefault();
        e.stopPropagation();
      };
      if (e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
        const fn = alts[e.code];
        if (fn) {
          stop();
          fn();
        }
        return;
      }
      if (scene === 'play' || e.metaKey || e.ctrlKey || ['Shift', 'Control', 'Alt', 'Meta', 'CapsLock', 'Tab'].includes(e.key)) return;
      if (e.key === 'Enter' && document.activeElement?.closest('button, a')) return;
      stop();
      if (e.key === 'j' || e.key === 'ArrowDown') return step(1);
      if (e.key === 'k' || e.key === 'ArrowUp') return step(-1);
      if (scene === 'clear') {
        if (e.key === 'r') return play(level);
        if (e.key === 'Escape') {
          epoch++;
          setScene('play');
          paintList();
          return void view?.focus();
        }
        if (e.key !== 'Enter') return;
      }
      play(ALL[pick]);
    },
    true,
  );

  // Narrow windows show one pane at a time.
  for (const b of document.querySelectorAll<HTMLButtonElement>('.tabs button')) {
    b.addEventListener('click', () => {
      els.body.dataset.pane = b.dataset.pane ?? 'play';
      for (const o of document.querySelectorAll<HTMLElement>('.tabs button')) o.setAttribute('aria-current', String(o === b));
      if (b.dataset.pane === 'play')
        requestAnimationFrame(() => {
          view?.requestMeasure();
          if (scene === 'play') view?.focus();
        });
    });
  }

  function fromHash() {
    const i = ALL.findIndex((l) => l.id === location.hash.slice(1));
    return i >= 0 && unlocked(i) ? ALL[i] : null;
  }
  window.addEventListener('hashchange', () => {
    const l = fromHash();
    if (l && (l !== level || scene !== 'play')) play(l);
  });

  paintMute();
  labelKeys();
  const linked = fromHash();
  pick = linked ? ALL.indexOf(linked) : Math.max(0, frontier());
  if (linked) play(linked);
  else void attract();

  // For the replay tests: the rule verdict of the attempt in play.
  return { verdict: () => ({ wrong: run.wrong, missing: missing(level.rule, sequence(run.log)), keys: keys() }) };
}
