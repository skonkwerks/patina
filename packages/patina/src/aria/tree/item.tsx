'use client';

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
import { lookOf } from '../../internal/looks.js';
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
  /** The title, which is also the accessible name and used for type-ahead. */
  title: string;
  /** `Chip`s or icons displayed after the title. */
  badges?: ReactNode;
  /** Values displayed after the badges, such as the number of files. */
  metadata?: readonly InlineMetadataItem[];
  /**
   * Displays a button with a chevron at the end of the item that opens its page. Set `onAction` of
   * the tree to the same action.
   */
  openAction?: OpenAction;
  /** The nested `TreeItem`s. */
  children?: ReactNode;
};

/**
 * An item of a `Tree`, which can contain further items.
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
    className={(renderProps) => treeItemStyles(lookOf(renderProps))}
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
