/*
 * For stories only; never built or shipped (`tsconfig.build.json` leaves out `*.testing.ts`).
 */

import { contrastRatio, edgeColor } from './contrast.testing.js';

/**
 * How a field box is drawn (`fieldBoxStyles`), as the browser draws it, for a story to compare a
 * read-only box with an editable one: its text color, its fill, its edge, the contrast of the text
 * on the fill, the pointer over it, and its caret's color.
 */
export const fieldBoxLook = (box: HTMLElement) => {
  const style = getComputedStyle(box);
  return {
    text: style.color,
    fill: style.backgroundColor,
    edge: edgeColor(box),
    textContrast: contrastRatio(style.color, style.backgroundColor),
    cursor: style.cursor,
    caret: style.caretColor,
  };
};
