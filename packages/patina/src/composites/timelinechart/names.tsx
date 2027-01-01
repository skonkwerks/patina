'use client';

import { memo } from 'react';
import { GridList, GridListItem } from 'react-aria-components';

import { TimelineSeriesKey } from './key.js';
import type { RowModel } from './model.js';
import type { RowSelection } from './selection.js';
import { rowItemStyles, type TimelineStyles } from './styles.js';
import type { TimelineWriter } from './writer.js';

type RowNamesProps = Readonly<{
  rows: readonly RowModel[];
  rowHeight: number;
  /** The list's name. */
  label: string | undefined;
  isSelectable: boolean;
  selected: string | undefined;
  disallowEmptySelection: boolean;
  onSelect: RowSelection['select'];
  writer: TimelineWriter;
  styles: TimelineStyles;
}>;

const RowName = ({
  row,
  styles,
}: Readonly<{ row: RowModel; styles: TimelineStyles }>) => (
  <>
    <TimelineSeriesKey
      series={row.series}
      className={styles.rowKey()}
      styles={styles}
    />
    <span className={styles.rowName()}>
      <span className={styles.rowNameMain()}>{row.data.name}</span>
      {row.data.description !== undefined && (
        <>
          {' '}
          <span data-description className={styles.rowDescription()}>
            {row.data.description}
          </span>
        </>
      )}
    </span>
  </>
);

/**
 * The rows' names, each level with its row of the plot. In a chart whose rows are selected they are
 * a list, React Aria's, one Tab stop whose arrow keys move through them; each says how long its row
 * took and how it ended too, which the eye reads in the plot. Otherwise they are plain text, which a
 * screen reader hears from the plot's stops.
 */
const Names = ({
  rows,
  rowHeight,
  label,
  isSelectable,
  selected,
  disallowEmptySelection,
  onSelect,
  writer,
  styles,
}: RowNamesProps) => {
  const style = { height: rowHeight };
  if (!isSelectable) {
    return (
      <div aria-hidden className={styles.list()}>
        {rows.map((row) => (
          <div key={row.id} className={styles.row()} style={style}>
            <RowName row={row} styles={styles} />
          </div>
        ))}
      </div>
    );
  }
  return (
    <GridList
      aria-label={label ?? ''}
      selectionMode='single'
      selectedKeys={selected === undefined ? [] : [selected]}
      disallowEmptySelection={disallowEmptySelection}
      onSelectionChange={(keys) => {
        const [key] = keys === 'all' ? [] : keys;
        onSelect(key === undefined ? undefined : String(key));
      }}
      // React Aria keeps each row's item while the row and these are the same.
      items={rows}
      dependencies={[rowHeight, writer, styles]}
      className={styles.list()}
    >
      {(row) => (
        <GridListItem
          id={row.id}
          textValue={writer.rowName(row)}
          // The row's whole name; what is typed to find it is `textValue`.
          aria-label={[
            writer.rowName(row),
            writer.took(row),
            writer.overTarget(row),
            writer.status(row),
          ]
            .filter((text) => text !== undefined)
            .join(' ')}
          style={style}
          className={({ isFocusVisible, isSelected }) =>
            rowItemStyles({
              isFocusVisible,
              isSelected,
              className: styles.row(),
            })
          }
        >
          <RowName row={row} styles={styles} />
        </GridListItem>
      )}
    </GridList>
  );
};

export const RowNames = memo(Names);
