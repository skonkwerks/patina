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
  type: 'dragstart' | 'dragenter' | 'dragover' | 'drop' | 'dragend',
  dataTransfer: DataTransfer,
  place?: Place,
) =>
  target.dispatchEvent(
    new DragEvent(type, {
      ...place,
      bubbles: true,
      // Every drag event but the drag's end can be cancelled, as in the browser.
      cancelable: type !== 'dragend',
      composed: true,
      dataTransfer,
    }),
  );
