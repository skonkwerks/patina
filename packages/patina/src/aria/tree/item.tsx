import { IconChevronRight } from '@tabler/icons-react';
import type { ReactNode } from 'react';
import {
  Button,
  TreeItem as AriaTreeItem,
  TreeItemContent,
  type TreeItemProps as AriaTreeItemProps,
} from 'react-aria-components';
import { tv } from 'tailwind-variants';

import {
  InlineMetadata,
  type InlineMetadataItem,
} from '../../inlinemetadata/index.js';
import { rowStateStyles } from '../../internal/itemstate.js';
import type { OpenAction } from '../../internal/openaction.js';
import { SelectionCheckbox } from '../../internal/selectioncheckbox.js';
import { IconButton } from '../iconbutton/index.js';

/**
 * A row of a `Tree`: 32px high, with the shared row states (`internal/itemstate.ts`) a `GridList`
 * row draws, so a selected row reads the same in both: its fill and its start bar. The start padding
 * is 2px less than the end's, for the edge that carries the bar, and only the end corners are
 * rounded, so the bar is a straight edge, as the navigation's marker is.
 */
export const treeItemStyles = tv({
  extend: rowStateStyles,
  base: 'text-surface-foreground relative flex min-h-8 cursor-default items-center gap-1 rounded-e-md ps-1.5 pe-2 text-sm select-none',
});

/**
 * The parts of a row. The chevron of a row with children, or the empty place of one without, is
 * indented one chevron's width for each level below the first, so the titles of a level line up and
 * the selection checkboxes stay in one column before them. The checkbox itself is the shared
 * selection checkbox (`internal/selectioncheckbox.tsx`), at a list row's size. The title, its chips
 * and its values share the one line a row has, 8px apart, and the open chevron ends the row,
 * pointing to the reading end. The title takes the room the chips and values leave, up to its own
 * width, so when the line runs out of room the title gives way first; on a line too short even for
 * the chips and values, the title is gone and the values are cut with an ellipsis. Each chip keeps
 * its width: one wider than the line alone is cut with its own ellipsis, and on a line too short
 * for several chips together, the chips past its end are clipped there, with no ellipsis. Nothing
 * is drawn under the chevron.
 */
export const treeItemContentStyles = tv({
  slots: {
    selection: 'me-1',
    toggle:
      'ms-[calc((var(--tree-item-level)_-_1)_*_var(--spacing)_*_5)] flex size-5 shrink-0 items-center justify-center rounded',
    chevron:
      'text-surface-foreground-muted size-4 transition-transform motion-reduce:transition-none',
    text: 'flex min-w-0 flex-1 items-center gap-2 overflow-hidden',
    // Grows into the room left after the chips and values, never past its own width.
    title: 'max-w-max min-w-0 flex-1 truncate py-1',
    openIcon: 'size-4 rtl:-scale-x-100',
  },
  variants: {
    isExpanded: { true: { chevron: 'rotate-90' } },
  },
});

export type TreeItemProps = Omit<
  AriaTreeItemProps,
  'className' | 'style' | 'children' | 'textValue'
> & {
  /** The row's text: what it shows, its accessible name, and what typing a few letters matches. */
  title: string;
  /**
   * After the title, on the same line: the unit's chips (its category and its states) and
   * markers.
   */
  badges?: ReactNode;
  /**
   * After the chips, on the same line: the unit's values, muted and separated by pipes, such as a
   * folder's count of files.
   */
  metadata?: readonly InlineMetadataItem[];
  /**
   * For a row whose unit has a view of its own (its page): the row then ends with a chevron, which
   * opens that view with one press (`OpenAction`). On the row itself, the tree's `onAction` opens
   * the same view (Enter, or a double click in a tree whose selection replaces). Tab never stops at
   * the chevron, since React Aria takes Tab past the tree. Right moves the focus into a row with no
   * children, or into an open row, to its checkbox first when it has one and then to the chevron;
   * Left on a row with no parent that is not open goes to the chevron as well, the row's last
   * control. A disabled row's chevron is disabled with it.
   */
  openAction?: OpenAction;
  /** The rows nested under this one: `TreeItem`s, or a `Collection` of them. */
  children?: ReactNode;
};

/**
 * One row of a `Tree`, with the rows nested under it as its children: a chevron that opens and
 * closes the row, then its title, chips and values on one line, then the chevron that opens the
 * row's view. A row with children shows the first chevron, which opens and closes it under the
 * pointer; React Aria names it and keeps it out of the Tab order, since Right and Left open and
 * close the row from the keyboard. In a tree whose selection toggles (the default
 * `selectionBehavior`), the row leads with its selection checkbox, which React Aria names and ties
 * to the row; Right on a row with no children moves the focus into it, and Left back to the row.
 */
export const TreeItem = ({
  title,
  badges,
  metadata,
  openAction,
  children,
  ...rest
}: TreeItemProps) => (
  <AriaTreeItem
    {...rest}
    textValue={title}
    className={(renderProps) => treeItemStyles(renderProps)}
  >
    <TreeItemContent>
      {({
        selectionMode,
        selectionBehavior,
        hasChildItems,
        isExpanded,
        isDisabled,
        state,
      }) => {
        const styles = treeItemContentStyles({ isExpanded });
        return (
          <>
            {selectionMode !== 'none' && selectionBehavior === 'toggle' && (
              // Right on a row with no children moves the focus into its checkbox, which then
              // draws the focus ring in the row's place.
              <SelectionCheckbox mark='check' className={styles.selection()} />
            )}
            {hasChildItems ? (
              <Button slot='chevron' className={styles.toggle()}>
                <IconChevronRight aria-hidden className={styles.chevron()} />
              </Button>
            ) : (
              <span aria-hidden className={styles.toggle()} />
            )}
            {/* A block, since the values are a list. */}
            <div className={styles.text()}>
              <span className={styles.title()}>{title}</span>
              {badges}
              {metadata && metadata.length > 0 && (
                <InlineMetadata items={metadata} />
              )}
            </div>
            {openAction && (
              // React Aria disables a grid list row's buttons with a disabled row, and not a tree
              // row's, so this one is disabled here, by the same rule: unless only the row's
              // selection is disabled (`disabledBehavior='selection'`).
              <IconButton
                size='sm'
                aria-label={openAction.label}
                onPress={openAction.onPress}
                isDisabled={
                  isDisabled &&
                  state.selectionManager.disabledBehavior === 'all'
                }
              >
                <IconChevronRight aria-hidden className={styles.openIcon()} />
              </IconButton>
            )}
          </>
        );
      }}
    </TreeItemContent>
    {children}
  </AriaTreeItem>
);
