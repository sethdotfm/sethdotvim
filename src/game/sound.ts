// Every sound is synthesised with Web Audio, so nothing ships but code. Quiet by design: a tick per
// key sits well under the music of a clear. The context starts on the first key, as browsers require.

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let muted = false;

function audio() {
  if (muted) return null;
  if (!ctx) {
    ctx = new AudioContext();
    master = ctx.createGain();
    master.gain.value = 0.55;
    // A gentle low-pass keeps every voice soft, however bright its wave.
    const soft = ctx.createBiquadFilter();
    soft.type = 'lowpass';
    soft.frequency.value = 5200;
    master.connect(soft).connect(ctx.destination);
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

/** One note: a quick attack and an exponential fall, like a struck bar. */
function note(midi: number, { at = 0, len = 0.5, gain = 0.12, type = 'sine' as OscillatorType, detune = 0 } = {}) {
  const a = audio();
  if (!a || !master) return;
  const t = a.currentTime + at;
  const osc = a.createOscillator();
  const env = a.createGain();
  osc.type = type;
  osc.frequency.value = hz(midi);
  osc.detune.value = detune;
  env.gain.setValueAtTime(0.0001, t);
  env.gain.exponentialRampToValueAtTime(gain, t + 0.008);
  env.gain.exponentialRampToValueAtTime(0.0001, t + len);
  osc.connect(env).connect(master);
  osc.start(t);
  osc.stop(t + len + 0.05);
}

/** A bell: the note plus a quiet, slightly sharp octave, which reads as metal. */
function bell(midi: number, at = 0, gain = 0.1, len = 1.1) {
  note(midi, { at, len, gain });
  note(midi + 12, { at, len: len * 0.6, gain: gain * 0.35, detune: 6 });
}

export const sound = {
  get muted() {
    return muted;
  },
  set muted(on: boolean) {
    muted = on;
    if (on) void ctx?.suspend();
  },
  /** A key: a short, dry click whose pitch wanders a little so a run of keys doesn't drone. */
  key(insert = false) {
    note(insert ? 86 : 91, { len: 0.035, gain: insert ? 0.018 : 0.026, type: 'triangle', detune: (Math.random() - 0.5) * 60 });
  },
  /** A target reached: a rising fifth. */
  target() {
    bell(76, 0, 0.08, 0.7);
    bell(83, 0.07, 0.08, 0.9);
  },
  /** The wrong tool: a low, muffled knock. Felt more than heard. */
  wrong() {
    note(45, { len: 0.22, gain: 0.16, type: 'sine' });
    note(46, { len: 0.18, gain: 0.08, type: 'triangle' });
  },
  /** Past par: one soft step down. */
  over() {
    note(64, { len: 0.25, gain: 0.05, type: 'triangle' });
  },
  /** A tally step, rising with the count. */
  tally(step: number, of: number) {
    note(72 + Math.round((step / Math.max(1, of)) * 12), { len: 0.06, gain: 0.04, type: 'triangle' });
  },
  /** The nth star stamping in. */
  star(n: number) {
    bell([79, 83, 86][n] ?? 86, 0, 0.11, 1.2);
  },
  /** A stage clear: a major arpeggio that settles. */
  clear() {
    [60, 64, 67, 72].forEach((m, i) => bell(m, i * 0.09, 0.07, 1.4));
    note(48, { at: 0, len: 1.6, gain: 0.06 });
  },
  /** A new best or a chapter: a quick run up high. */
  best() {
    [84, 88, 91, 96].forEach((m, i) => bell(m, i * 0.05, 0.05, 0.6));
  },
};
