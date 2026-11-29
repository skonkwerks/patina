/*
 * For stories only; never built or shipped (`tsconfig.build.json` leaves out `*.testing.ts`).
 */

import { contrastRatio, edgeColor } from './contrast.testing.js';

/**
 * How a field box is drawn (`fieldBoxStyles`), as the browser draws it, for a story to compare a
 * read-only box with an editable one: its fill and its edge, and, read from the element that holds
 * the value (the box itself, or the input or the date segment inside it), the text color, its
 * contrast on the box's fill, the pointer over it, and its caret's color.
 */
export const fieldBoxLook = (box: HTMLElement, text: HTMLElement = box) => {
  const boxStyle = getComputedStyle(box);
  const textStyle = getComputedStyle(text);
  return {
    text: textStyle.color,
    fill: boxStyle.backgroundColor,
    edge: edgeColor(box),
    textContrast: contrastRatio(textStyle.color, boxStyle.backgroundColor),
    cursor: textStyle.cursor,
    caret: textStyle.caretColor,
  };
};
