'use client';

import { useState } from 'react';

import { TableBody } from '../../aria/table/body.js';
import { Cell } from '../../aria/table/cell.js';
import { Column } from '../../aria/table/column.js';
import { Table } from '../../aria/table/component.js';
import { TableHeader } from '../../aria/table/header.js';
import { Row } from '../../aria/table/row.js';
import type { Messages } from '../../internal/messages.js';
import { ScrollArea } from '../../scrollbars/component.js';
import { Pagination } from '../pagination/component.js';
import type { LanesAt, LaneWriter } from './at.js';
import type { Shown } from './model.js';
import { stopInEffect } from './stops.js';
import type { LaneStyles } from './styles.js';
import type { LaneChartTooltip } from './types.js';

/** How many times stand on a page of the table. */
const PAGE_SIZE = 100;

type LaneTableProps = Readonly<{
  shown: Shown;
  stops: readonly number[];
  /** The time chosen, while it is in view; its row is marked, and the table opens on its page. */
  cursor: number | undefined;
  onCursor: (x: number) => void;
  valuesAt: (x: number) => LanesAt;
  xLabel: string;
  formatX: (x: number) => string;
  options: LaneChartTooltip | undefined;
  writer: LaneWriter;
  words: Messages['laneChart'];
  emptyText: string;
  'aria-label': string;
  'aria-labelledby': string | undefined;
  styles: LaneStyles;
}>;

/**
 * The chart as a table: a row for each time something changed, a column for each lane's value from
 * then on, and one for each flow, interval and marker series, in the tooltip's words. Pressing a
 * row chooses its time. It lies over the drawing, in the same box, and scrolls inside it.
 */
export const LaneTable = ({
  shown,
  stops,
  cursor,
  onCursor,
  valuesAt,
  xLabel,
  formatX,
  options,
  writer,
  words,
  emptyText,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledby,
  styles,
}: LaneTableProps) => {
  const current = cursor === undefined ? -1 : stopInEffect(stops, cursor);
  const [askedPage, setAskedPage] = useState(
    () => Math.floor(Math.max(0, current) / PAGE_SIZE) + 1,
  );
  const pageCount = Math.ceil(stops.length / PAGE_SIZE);
  const page = Math.min(askedPage, Math.max(1, pageCount));
  const events = [...shown.flows, ...shown.intervals, ...shown.markers];
  return (
    <ScrollArea className={styles.table()}>
      <Table
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledby}
        emptyState={emptyText}
        isCompact
        onRowAction={(key) => onCursor(Number(key))}
        pagination={
          pageCount > 1 ? (
            <Pagination
              aria-label={words.pagesLabel}
              pageCount={pageCount}
              page={page}
              onChange={setAskedPage}
            />
          ) : undefined
        }
      >
        <TableHeader>
          <Column id='x' isRowHeader>
            {xLabel}
          </Column>
          {shown.lanes.map((lane) => (
            <Column
              key={lane.order}
              id={`lane-${String(lane.order)}`}
              align='end'
            >
              {writer.laneTitle(lane)}
            </Column>
          ))}
          {events.map((model, index) => (
            <Column
              key={`event-${String(index)}`}
              id={`event-${String(index)}`}
            >
              {model.name}
            </Column>
          ))}
        </TableHeader>
        <TableBody>
          {stops.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map((x) => {
            const at = valuesAt(x);
            // An interval is written where it starts and ends, not in every row between.
            const said = writer.events({
              ...at,
              intervals: at.intervals.filter(
                ({ item }) => item.start === x || item.end === x,
              ),
            });
            const isCurrent = stops[current] === x;
            return (
              <Row
                key={x}
                id={x}
                textValue={formatX(x)}
                data-current={isCurrent ? '' : undefined}
              >
                <Cell>
                  {formatX(x)}
                  {isCurrent && (
                    <>
                      {' '}
                      <span className={styles.tableCursor()}>
                        {words.cursorRowText}
                      </span>
                    </>
                  )}
                </Cell>
                {at.lanes.map(({ key, item }) => {
                  const point = options?.point?.({ item });
                  return (
                    <Cell key={`lane-${key}`} align='end'>
                      <span className={styles.tableValue()}>
                        {point?.value ?? writer.value(item)}
                      </span>
                      {point?.description !== undefined && (
                        <span className={styles.tableDescription()}>
                          {point.description}
                        </span>
                      )}
                      {point?.subItems?.map((part) => (
                        <span
                          key={part.id}
                          className={styles.tableDescription()}
                        >
                          {part.key} {part.value}
                        </span>
                      ))}
                    </Cell>
                  );
                })}
                {events.map((model, index) => (
                  <Cell key={`event-${String(index)}`}>
                    {said
                      .filter((event) => event.model === model)
                      .map(({ key, text }) => (
                        <span key={key} className={styles.tableEvent()}>
                          {text}
                        </span>
                      ))}
                  </Cell>
                ))}
              </Row>
            );
          })}
        </TableBody>
      </Table>
    </ScrollArea>
  );
};
