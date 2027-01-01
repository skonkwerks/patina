'use client';

import { TableBody } from '../../aria/table/body.js';
import { Cell } from '../../aria/table/cell.js';
import { Column } from '../../aria/table/column.js';
import { Table } from '../../aria/table/component.js';
import { TableHeader } from '../../aria/table/header.js';
import { Row } from '../../aria/table/row.js';
import { ScrollArea } from '../../scrollbars/component.js';
import type { SegmentModel } from './model.js';
import type { pieChartStyles } from './styles.js';
import type { SegmentWriter } from './words.js';

type SegmentTableProps = Readonly<{
  segments: readonly SegmentModel[];
  isShown: (segment: SegmentModel) => boolean;
  writer: SegmentWriter;
  /** The segments' total, written. */
  total: string;
  'aria-label': string;
  'aria-labelledby': string | undefined;
  styles: ReturnType<typeof pieChartStyles>;
}>;

/**
 * The chart as a table: a row for each segment, a hidden one included and marked, with its value and
 * its percentage of the segments shown, then their total. It lies over the drawing, in the same
 * box, and scrolls inside it.
 */
export const SegmentTable = ({
  segments,
  isShown,
  writer,
  total,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledby,
  styles,
}: SegmentTableProps) => {
  const { words } = writer;
  return (
    <ScrollArea className={styles.table()}>
      <Table
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledby}
        emptyState={words.noValueText}
        isCompact
      >
        <TableHeader>
          <Column id='name' isRowHeader>
            {words.nameColumnLabel}
          </Column>
          <Column id='value' align='end'>
            {words.valueColumnLabel}
          </Column>
          <Column id='percentage' align='end'>
            {words.percentageColumnLabel}
          </Column>
        </TableHeader>
        <TableBody>
          {segments.map((segment) => (
            <Row key={segment.key} id={segment.key}>
              <Cell>
                {segment.name}
                {!isShown(segment) && (
                  <>
                    {' '}
                    <span className={styles.hiddenMark()}>
                      {words.hiddenText}
                    </span>
                  </>
                )}
              </Cell>
              <Cell align='end'>
                <span className={styles.tableValue()}>
                  {writer.value(segment)}
                </span>
              </Cell>
              <Cell align='end'>
                <span className={styles.tableValue()}>
                  {isShown(segment) ? writer.share(segment) : undefined}
                </span>
              </Cell>
            </Row>
          ))}
          {/* No segment's key is `total`: each is a list, written as JSON. */}
          <Row id='total'>
            <Cell>
              <span className={styles.totalCell()}>
                {segments.every(isShown)
                  ? words.totalLabel
                  : words.totalShownLabel}
              </span>
            </Cell>
            <Cell align='end'>
              <span className={styles.totalCell()}>{total}</span>
            </Cell>
            <Cell align='end'>{undefined}</Cell>
          </Row>
        </TableBody>
      </Table>
    </ScrollArea>
  );
};
