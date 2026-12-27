/*
 * For stories only; never built or shipped (`tsconfig.build.json` leaves out `*.testing.ts`).
 *
 * The browser's drag and drop events, for stories of a collection whose items are dragged, such as
 * a reorderable strip. They are dispatched, not real input: a story sends each where and when the
 * browser would.
 */

/** A place on the page, as a pointer's coordinates. */
export type Place = { clientX: number; clientY: number };

/**
 * A drag's data as the browser keeps it in a drag. A constructed `DataTransfer` keeps the data
 * but not what the page sets on `effectAllowed` and `dropEffect`, which stay `none`; in a drag
 * they keep what was set, and React Aria reads them to allow the drop.
 */
export const dragData = () => {
  const dataTransfer = new DataTransfer();
  const effects = { effectAllowed: 'uninitialized', dropEffect: 'none' };
  for (const name of ['effectAllowed', 'dropEffect'] as const) {
    Object.defineProperty(dataTransfer, name, {
      get: () => effects[name],
      set: (value: string) => {
        effects[name] = value;
      },
    });
  }
  return dataTransfer;
};

/**
 * Sends one of a drag's events to `target`, carrying the drag's data, at `place` when the event
 * has one. Returns whether it went ahead: `false` when it was cancelled, as a cancelled
 * `dragstart` starts no drag.
 */
export const sendDragEvent = (
  target: Element,
  type:
    'dragstart' | 'dragenter' | 'dragover' | 'dragleave' | 'drop' | 'dragend',
  dataTransfer: DataTransfer,
  place?: Place,
) =>
  target.dispatchEvent(
    new DragEvent(type, {
      ...place,
      bubbles: true,
      // Every drag event but a leave and the drag's end can be cancelled, as in the browser.
      cancelable: type !== 'dragleave' && type !== 'dragend',
      composed: true,
      dataTransfer,
    }),
  );

/**
 * Drags `dataTransfer` onto `target` and drops it there only where the browser would: when the
 * target accepted the drag on `dragover`, by cancelling it and leaving a `dropEffect` other than
 * `none` (React Aria cancels every `dragover`, and refuses a drag by its `dropEffect`). Returns
 * whether it dropped, so a story checks a refused drag by what a person meets, not by a drop no
 * browser fires.
 */
export const dropWhereAccepted = (
  target: Element,
  dataTransfer: DataTransfer,
  place?: Place,
) => {
  sendDragEvent(target, 'dragenter', dataTransfer, place);
  const isAccepted =
    !sendDragEvent(target, 'dragover', dataTransfer, place) &&
    dataTransfer.dropEffect !== 'none';
  if (isAccepted) {
    sendDragEvent(target, 'drop', dataTransfer, place);
  } else {
    // A refused drag goes on past the target, as the browser reports, so React Aria stops taking
    // the target as dragged over and reads the next drag onto it afresh.
    sendDragEvent(target, 'dragleave', dataTransfer, place);
  }
  return isAccepted;
};

/**
 * React Aria's drag type for several items in one drag, each a map of type to data. A copy of a
 * value React Aria does not export (`CUSTOM_DRAG_TYPE`, `dnd/constants.mjs` in `react-aria`), so an
 * upgrade that changes it is caught by `TextDropArea`'s `Default`: its drag of two pieces of text
 * would then read as one, and be inserted where the story expects it refused.
 */
export const REACT_ARIA_ITEMS_TYPE = 'application/vnd.react-aria.items+json';
