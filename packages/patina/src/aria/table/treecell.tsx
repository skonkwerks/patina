'use client';

import { IconChevronRight } from '@tabler/icons-react';
import type { ReactNode, SyntheticEvent } from 'react';
import { Button } from 'react-aria-components';
import { tv } from 'tailwind-variants';

/**
 * A cell of the column that displays the hierarchy. The chevron of a row with rows under it, or the
 * empty place of one without, is indented one chevron's width for each level below the first, as a
 * `Tree`'s is, so the content of a level lines up. The chevron's press area is larger than it, for a
 * finger.
 */
export const tableTreeCellStyles = tv({
  slots: {
    root: 'flex items-center gap-1',
    toggle:
      'relative z-10 ms-[calc((var(--table-row-level)_-_1)_*_var(--spacing)_*_5)] flex size-5 shrink-0 cursor-pointer items-center justify-center before:absolute before:-inset-1.5',
    chevron:
      'text-surface-foreground-muted size-4 transition-transform motion-reduce:transition-none rtl:rotate-180',
    // Positioned, for an editable cell's button, which covers the content and not the chevron. It
    // takes the cell's padding in, so that button covers it too, and truncating cuts no focus ring.
    content: 'relative -ms-2 -me-4 min-w-0 flex-1 ps-2 pe-4',
  },
  variants: {
    isExpanded: { true: { chevron: 'rotate-90 rtl:rotate-90' } },
    hasChildItems: { false: { toggle: 'cursor-auto' } },
    isDisabled: { true: { toggle: 'cursor-not-allowed' } },
    allowsWrapping: { false: { content: 'truncate' } },
    isCompact: {
      false: { content: '-my-3 py-3' },
      true: { content: '-my-1.5 py-1.5' },
    },
  },
});

/**
 * Keeps a double click to the chevron: React Aria's row acts on a double click where a single one
 * selects.
 */
const keepDoubleClick = (event: SyntheticEvent) => event.stopPropagation();

type TreeCellProps = Readonly<{
  hasChildItems: boolean;
  isExpanded: boolean;
  isDisabled: boolean;
  allowsWrapping: boolean;
  isCompact: boolean;
  children: ReactNode;
}>;

/** The content of a cell of the tree column, after the control that expands its row. */
export const TreeCell = ({ children, ...state }: TreeCellProps) => {
  const styles = tableTreeCellStyles(state);
  return (
    <div className={styles.root()}>
      {state.hasChildItems ? (
        <Button
          slot='chevron'
          onDoubleClick={keepDoubleClick}
          className={styles.toggle()}
        >
          <IconChevronRight aria-hidden className={styles.chevron()} />
        </Button>
      ) : (
        <span aria-hidden className={styles.toggle()} />
      )}
      <div className={styles.content()}>{children}</div>
    </div>
  );
};
