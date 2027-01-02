'use client';

import { TableBody } from '../../aria/table/body.js';
import { Cell } from '../../aria/table/cell.js';
import { Column } from '../../aria/table/column.js';
import { Table } from '../../aria/table/component.js';
import { TableHeader } from '../../aria/table/header.js';
import { Row } from '../../aria/table/row.js';
import type { HeatmapModel } from './model.js';
import type { HeatmapStyles } from './styles.js';

type HeatmapTableProps = Readonly<{
  model: HeatmapModel;
  /** The heading of the rows' names. */
  rowTitle: string;
  write: (value: number | null) => string;
  emptyText: string;
  'aria-label': string;
  'aria-labelledby': string | undefined;
  styles: HeatmapStyles;
}>;

/**
 * The chart as a table with the same rows and columns, the rows' names staying in view as it scrolls.
 * It lies over the drawing, in the same box, and scrolls inside it.
 */
export const HeatmapTable = ({
  model,
  rowTitle,
  write,
  emptyText,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledby,
  styles,
}: HeatmapTableProps) => (
  <div className={styles.table()}>
    <Table
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledby}
      emptyState={emptyText}
      isCompact
      hasStickyHeader
      stickyColumns={{ first: 1 }}
    >
      <TableHeader>
        <Column id='row' isRowHeader>
          {rowTitle}
        </Column>
        {model.columns.map(({ id, label }) => (
          // A column's id, which the names' (`row`) can never be.
          <Column key={id} id={`column-${id}`} align='end'>
            {label}
          </Column>
        ))}
      </TableHeader>
      <TableBody>
        {model.rows.map(({ id, label }, row) => (
          <Row key={id} id={id}>
            <Cell>{label}</Cell>
            {(model.cells[row] ?? []).map(({ x, value }) => (
              <Cell key={`column-${x}`} align='end'>
                <span className={styles.tableValue()}>{write(value)}</span>
              </Cell>
            ))}
          </Row>
        ))}
      </TableBody>
    </Table>
  </div>
);
