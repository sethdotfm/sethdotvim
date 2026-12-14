// Authored SVG, one stroke weight: stars for scores, a speaker for sound.

const STAR = 'M10 2.4l2.3 4.9 5.3.7-3.9 3.7 1 5.3L10 14.4 5.3 17l1-5.3L2.4 8l5.3-.7z';

/** Three stars, `n` of them earned. */
export const stars = (n: number) =>
  [0, 1, 2]
    .map((i) => `<svg class="star${i < n ? ' is-on' : ''}" viewBox="0 0 20 20" aria-hidden="true"><path d="${STAR}"/></svg>`)
    .join('') + `<span class="sr">${n} of 3 stars</span>`;

export const speaker = (on: boolean) =>
  `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3.5 7.5h3l4-3.5v12l-4-3.5h-3z"/>${
    on ? '<path d="M13.5 7.2a4 4 0 0 1 0 5.6M15.6 5.1a7 7 0 0 1 0 9.8"/>' : '<path d="M13.5 8l4 4M17.5 8l-4 4"/>'
  }</svg><span class="sr">${on ? 'Sound on' : 'Sound off'}</span>`;

/** A locked stage. */
export const lock = () =>
  '<svg class="lock" viewBox="0 0 20 20" aria-hidden="true"><rect x="5" y="9" width="10" height="7.5" rx="1.5"/><path d="M7.5 9V6.8a2.5 2.5 0 0 1 5 0V9"/></svg><span class="sr">Locked</span>';
