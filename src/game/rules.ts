// The right tool for the job. A stage's rule names the keys its clear must use and the ones that
// give its lesson away; using the wrong tool costs a star unless the clear beats par.

export type Mode = 'normal' | 'insert' | 'prompt';
export interface Logged {
  key: string;
  mode: Mode;
}

/** The key log split by where each key went. In `cmds`, the character an f, t, r, m, quote or q
    reads is `_`, so a typed letter never reads as a motion; `full` keeps it in braces: `f{x}`. */
export interface Seq {
  cmds: string;
  full: string;
  ins: string;
  prompt: string;
}

export interface Check {
  re: RegExp;
  label: string;
  /** Which part of the log to test; `cmds` when left out. */
  in?: keyof Seq;
}
export interface Rule {
  want?: Check[];
  avoid?: Check;
}

const TAKES_ARG = new Set(['f', 'F', 't', 'T', 'r', 'm', '`', "'", '"', 'q', '@']);
const OPERATORS = new Set(['c', 'd', 'y', 'v', 'V', '<C-v>', '>', '<']);

export function sequence(log: Logged[]): Seq {
  const seq: Seq = { cmds: '', full: '', ins: '', prompt: '' };
  let arg = false;
  let recording = false;
  let prev: string[] = [];
  for (const { key, mode } of log) {
    if (mode !== 'normal') {
      arg = false;
      prev = [];
      if (mode === 'insert') seq.ins += key;
      else seq.prompt += key;
      continue;
    }
    if (arg) {
      arg = false;
      seq.cmds += '_';
      seq.full += `{${key}}`;
      prev = [];
      continue;
    }
    seq.cmds += key;
    seq.full += key;
    // In ci" or da` the quote names a text object, not a register or mark.
    const object = (prev.at(-1) === 'i' || prev.at(-1) === 'a') && OPERATORS.has(prev.at(-2) ?? '');
    if (key === 'q' && recording) recording = false;
    else if (TAKES_ARG.has(key) && !object) {
      arg = true;
      if (key === 'q') recording = true;
    }
    prev = [...prev.slice(-2), key];
  }
  return seq;
}

/** The first wrong tool in the log, if any. */
export const avoided = (rule: Rule | undefined, seq: Seq) => (rule?.avoid && rule.avoid.re.test(seq[rule.avoid.in ?? 'cmds']) ? rule.avoid.label : null);

/** The tools a clear still needs. */
export const missing = (rule: Rule | undefined, seq: Seq) => (rule?.want ?? []).filter((w) => !w.re.test(seq[w.in ?? 'cmds'])).map((w) => w.label);
