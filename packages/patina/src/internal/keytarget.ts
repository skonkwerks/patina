/**
 * Which elements keep keys or presses for themselves, so a component around them that takes keys
 * or presses on its own element, such as a carousel or a zoomable picture, leaves them to them.
 */

import type { SyntheticEvent } from 'react';

/**
 * Whether an event comes from inside the element that handles it on the page too, and not in React
 * alone, which also hands an element the events of what is opened from inside it and drawn
 * elsewhere, such as a menu, whose keys and presses are its own.
 */
export const isFromWithin = (event: SyntheticEvent): boolean =>
  event.target instanceof Node && event.currentTarget.contains(event.target);

/** What of an element decides whether it keeps keys or a press for itself. */
export type KeyTarget = Readonly<{
  localName: string;
  /** An `input`'s type; none for any other element. */
  type: string | undefined;
  isContentEditable: boolean;
}>;

/** Input types whose control has no use for the left and right arrow keys. */
const INPUTS_WITHOUT_ARROWS = new Set([
  'button',
  'checkbox',
  'color',
  'file',
  'hidden',
  'image',
  'reset',
  'submit',
]);

/**
 * Whether the focused element uses the left and right arrow keys itself: a text field's caret, a
 * native select or range, radio buttons, editable text, and a video's or an audio's own player,
 * which seeks with them. React Aria's controls that use them (a slider, a radio group, a toolbar)
 * stop the key where they handle it, so it never reaches an element around them. Two components
 * leave such an element its keys: the carousel its left and right arrows, and the zoomable picture
 * all four arrows and its zoom keys (`+`, `-`, `0`, `1`), since every element that takes typed text
 * is one of these, and the others (a range, a radio, a player) have no use for those keys.
 */
export const usesArrowKeys = (target: KeyTarget): boolean => {
  if (target.isContentEditable) {
    return true;
  }
  if (target.localName === 'input') {
    return !INPUTS_WITHOUT_ARROWS.has(target.type ?? 'text');
  }
  return ['textarea', 'select', 'video', 'audio'].includes(target.localName);
};

/**
 * Whether a press on the element is its own: an input, a select, a text area, or editable text, as
 * Motion's own drag listener leaves them alone (`isElementTextInput`), so a press can focus a field
 * and a drag in one select its text. A drag around one starts nowhere on it: neither a carousel's
 * drag of its strip nor a zoomed picture's pan, which would cancel the press's default.
 */
export const keepsItsPress = (target: KeyTarget): boolean =>
  target.isContentEditable ||
  ['input', 'select', 'textarea'].includes(target.localName);

/**
 * What of the element a key press or a press came from decides whether it keeps the key or the
 * press: none for a target that is not an element.
 */
export const keyTargetOf = (target: EventTarget): KeyTarget | null =>
  target instanceof HTMLElement
    ? {
        localName: target.localName,
        type: target instanceof HTMLInputElement ? target.type : undefined,
        isContentEditable: target.isContentEditable,
      }
    : null;
