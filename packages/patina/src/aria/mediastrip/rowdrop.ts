import type { DragAndDropHooks } from 'react-aria-components';

type Rule = DragAndDropHooks['ListDropTargetDelegate'];

/**
 * The drag hooks a strip laid out as one row (`horizontal`) passes on. React Aria's drop rule for
 * a sideways grid reads its tiles as columns running top to bottom, so a tile dropped on another
 * would land before or after it by the upper or lower half under the pointer. A strip's row is one
 * tile high, so these hooks keep React Aria's rule, tell it the row is a stack, and take every
 * point at the tiles' middle height: a drop lands before or after a tile by its near or far half
 * along the row (mirrored right to left), on the tile or in the strip's edge above or below it.
 * The arrow keys keep the grid's. Hooks with a drop rule of their own (`dropTargetDelegate`) keep
 * it, since React Aria uses that rule in place of this one.
 *
 * The strip keeps `layout='grid'`, though React Aria documents the layout as what decides the
 * drop rule too: its stack rule alone still weighs the height, so a drop in the strip's edge under
 * a tile's near half would land after it, and the strip needs a rule of its own in either layout.
 * `stack` would also change the keyboard unless `keyboardNavigationBehavior='tab'` were passed as
 * well: in `stack` the arrows move among a tile's controls, such as its drag handle; in `grid`,
 * Tab does.
 *
 * This leans on React Aria's implementation, not its documented interface (react-aria-components
 * 1.23.0, react-aria 3.54.0): the documented delegate, `dropTargetDelegate`, needs the collection
 * only `GridList` holds, and `GridList` builds its rule from the hooks' `ListDropTargetDelegate`,
 * a class `react-aria-components` does not export. `Aria/MediaStrip`'s `ReorderableRow` and
 * `ReorderableRowRightToLeft` check it; run them on every upgrade of React Aria.
 */
export const rowDropHooks = <T>(
  hooks: DragAndDropHooks<T>,
): DragAndDropHooks<T> => {
  // React Aria adds its rule only to hooks that take drops (`onReorder`, `onDrop` and the like),
  // though the type always has it: hooks that only drag go on as they are.
  if (!('ListDropTargetDelegate' in hooks)) {
    return hooks;
  }
  const ListRule = hooks.ListDropTargetDelegate;
  class RowRule extends ListRule {
    /** The strip, whose tiles give the height every point is taken at. */
    private readonly strip: ConstructorParameters<Rule>[1];

    constructor(...[collection, ref, options]: ConstructorParameters<Rule>) {
      super(collection, ref, { ...options, layout: 'stack' });
      this.strip = ref;
    }

    // React Aria's stack rule still weighs height: a point above or below a tile counts as before
    // or past it. The row's tiles share one band, so the point is moved to its middle, and only
    // its place along the row decides. The point is relative to the strip's box, as React Aria
    // gives it.
    override getDropTargetFromPoint(
      ...[x, y, isValidDropTarget]: Parameters<
        InstanceType<Rule>['getDropTargetFromPoint']
      >
    ) {
      const strip = this.strip.current;
      const tile = strip?.querySelector('[role="row"][data-key]');
      if (!strip || !tile) {
        return super.getDropTargetFromPoint(x, y, isValidDropTarget);
      }
      const band = tile.getBoundingClientRect();
      const middle =
        band.top + band.height / 2 - strip.getBoundingClientRect().top;
      return super.getDropTargetFromPoint(x, middle, isValidDropTarget);
    }
  }
  return { ...hooks, ListDropTargetDelegate: RowRule };
};
