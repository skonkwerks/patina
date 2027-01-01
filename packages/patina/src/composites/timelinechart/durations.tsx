'use client';

import { memo } from 'react';
import { usePress } from 'react-aria';

import type { RowModel } from './model.js';
import type { TimelineStyles } from './styles.js';
import type { TimelineWriter } from './writer.js';

/**
 * How long each row took, at its end, level with it. A press on one selects its row, where rows are
 * selected. Hidden from assistive technology, which hears it with the row's name and its bar.
 */
const RowDurations = ({
  rows,
  rowHeight,
  isSelectable,
  onToggle,
  writer,
  styles,
}: Readonly<{
  rows: readonly RowModel[];
  rowHeight: number;
  isSelectable: boolean;
  onToggle: (id: string) => void;
  writer: TimelineWriter;
  styles: TimelineStyles;
}>) => {
  const { pressProps } = usePress({
    isDisabled: !isSelectable,
    onPress: ({ y }) => {
      const row = rows[Math.floor(y / rowHeight)];
      if (row !== undefined) {
        onToggle(row.id);
      }
    },
  });
  return (
    <div aria-hidden {...(isSelectable ? pressProps : undefined)}>
      {rows.map((row) => (
        <div
          key={row.id}
          className={styles.duration({ isSelectable })}
          style={{ height: rowHeight }}
        >
          {row.isOverTarget ? (
            <span data-overtarget className={styles.overTarget()}>
              {writer.took(row)}
            </span>
          ) : (
            writer.took(row)
          )}
        </div>
      ))}
    </div>
  );
};

export const Durations = memo(RowDurations);
