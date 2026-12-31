import type { ReactNode, Ref } from 'react';
import {
  GridList as AriaGridList,
  type GridListProps as AriaGridListProps,
} from 'react-aria-components';
import { tv } from 'tailwind-variants';

import { EmptyState, type EmptyStateProps } from '../../emptystate/index.js';
import { focusRing } from '../../internal/focus.js';
import { PendingStatus } from '../../spinner/index.js';
import type { FileDrop } from '../draganddrop/index.js';
import { renderGridListDropIndicator } from './dropindicator.js';

/** The frame around the grid: where the error notice stands, and the pending status inside the grid. */
export const gridListFrameStyles = tv({
  slots: {
    root: 'flex min-h-0 flex-col gap-3',
    pending: 'text-surface-foreground-muted p-4',
  },
});

/**
 * The grid itself. It carries the shared focus ring for when it holds the focus itself, which it
 * does while it is empty; otherwise the focus is on an item.
 */
export const gridListStyles = tv({
  extend: focusRing,
  // Empty, the list is a block whatever layout `className` gives its items, so the empty state,
  // which React Aria draws in one row, spans the list rather than one column of a grid of tiles.
  base: 'bg-surface rounded-lg p-0 data-[empty]:block',
  variants: {
    // A list that takes files has a dashed frame while it takes them. The frame is two pixels
    // whether or not the drop is enabled, so enabling it never moves the items.
    fileDrop: {
      none: 'border-surface-border border',
      enabled: 'border-surface-border border-2 border-dashed',
      disabled: 'border-surface-border border-2',
    },
    isDropTarget: { true: '', false: '' },
  },
  compoundVariants: [
    {
      fileDrop: 'enabled',
      isDropTarget: true,
      class: 'border-primary bg-primary/10',
    },
    // A list whose whole frame is the drop target (dragged items over its empty space, such as
    // results dropped onto the candidates) is ringed; a drop between items draws the shared
    // insertion line instead (`renderGridListDropIndicator`).
    {
      fileDrop: 'none',
      isDropTarget: true,
      class: 'border-primary ring-primary ring-1',
    },
  ],
});

const fileDropVariant = (fileDrop: FileDrop | undefined) => {
  if (!fileDrop) {
    return 'none';
  }
  return fileDrop.isDisabled ? 'disabled' : 'enabled';
};

export type GridListProps<T extends object> = Omit<
  AriaGridListProps<T>,
  'className'
> & {
  /** Additional class names for the layout of the list, such as grid columns. */
  className?: string;
  /** The accessible name of the list. */
  'aria-label': string;
  /**
   * Whether `onSelectionChange` is also called when the user selects the items that are already
   * selected. Defaults to `false`.
   */
  allowDuplicateSelectionEvents?: boolean;
  /** The properties of the `EmptyState` displayed when the list has no items. */
  emptyState: EmptyStateProps;
  /**
   * An error displayed above the list, such as a `LoadFailure`. While it is set, the empty state
   * is not displayed, and existing items remain visible.
   */
  error?: ReactNode;
  /** A ref to the element of the list. */
  ref?: Ref<HTMLDivElement>;
} & (
    | { isPending?: false; pendingText?: undefined }
    | {
        /**
         * Whether the items are loading for the first time. `pendingText` is displayed instead of
         * the empty state.
         */
        isPending: boolean;
        /**
         * The text displayed and announced while `isPending` is `true`, such as "Loading files".
         * Required with `isPending`.
         */
        pendingText: string;
      }
  ) &
  (
    | {
        fileDrop?: undefined;
        /**
         * Enables dragging and reordering, from React Aria's `useDragAndDrop`. It cannot be combined
         * with `fileDrop`.
         */
        dragAndDropHooks?: AriaGridListProps<T>['dragAndDropHooks'];
      }
    | {
        /**
         * Accepts files dropped on the list, from `useFileDrop`. It cannot be combined with
         * `dragAndDropHooks`.
         */
        fileDrop: FileDrop;
        dragAndDropHooks?: undefined;
      }
  );

/**
 * The project's list of units: React Aria grid semantics (one Tab stop, arrow keys between items,
 * selection when enabled) with token styling. Items are `GridListItem`s, usually one file each. The
 * list is always rendered; loading and empty are states of its body, and a failed load or refresh
 * shows above it, so its frame never changes. Empty is shown only after a load that succeeded with
 * no items. A list given `fileDrop` takes files dropped on it, with the frame that says so.
 * `className` styles the grid itself; size and place the whole control from its parent.
 */
export const GridList = <T extends object>({
  children,
  emptyState,
  error,
  isPending = false,
  pendingText,
  fileDrop,
  ...props
}: GridListProps<T>) => {
  const frame = gridListFrameStyles();
  const hooks = fileDrop ? fileDrop.hooks : props.dragAndDropHooks;
  // Every reorderable or droppable list draws the shared insertion line, unless its hooks bring a
  // drop indicator of their own, so no caller can forget the visible insertion target. A plain
  // object each render: React Aria calls the hooks' functions and never compares the object.
  const dragAndDropHooks =
    hooks && !hooks.renderDropIndicator
      ? { ...hooks, renderDropIndicator: renderGridListDropIndicator }
      : hooks;
  return (
    <div className={frame.root()}>
      {/* A failed load shows above the list in every case: over an empty body after a failed first
        load, and over the cached items after a failed refresh, which stay usable. Retry is outside
        the grid, so it is an ordinary Tab stop. */}
      {error}
      <AriaGridList
        {...props}
        dragAndDropHooks={dragAndDropHooks}
        className={(renderProps) =>
          gridListStyles({
            fileDrop: fileDropVariant(fileDrop),
            isDropTarget: renderProps.isDropTarget,
            isFocusVisible: renderProps.isFocusVisible,
            className: props.className,
          })
        }
        // After a failed load the body has no empty state at all, so React Aria renders no empty row;
        // the failure above the list says why.
        renderEmptyState={
          error
            ? undefined
            : () =>
                // The props give the text whenever the list is pending; destructuring loses that pairing.
                isPending && pendingText !== undefined ? (
                  <PendingStatus
                    text={pendingText}
                    className={frame.pending()}
                  />
                ) : (
                  <EmptyState {...emptyState} />
                )
        }
      >
        {children}
      </AriaGridList>
    </div>
  );
};
