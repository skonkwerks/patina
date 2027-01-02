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
import type { TimelineGeometry } from './geometry.js';
import type { RowSelection } from './selection.js';
import type { TimelineStyles } from './styles.js';
import type { TimelineWriter } from './writer.js';

/** How many rows stand on a page of a table. */
const PAGE_SIZE = 100;

type TablesProps = Readonly<{
  geometry: TimelineGeometry;
  hasTarget: boolean;
  selection: RowSelection;
  writer: TimelineWriter;
  words: Messages['timelineChart'];
  shared: Messages['chart'];
  /** Each table's own name, in place of the chart's. */
  rowsLabel: string | undefined;
  eventsTitle: string | undefined;
  'aria-label': string;
  'aria-labelledby': string | undefined;
  styles: TimelineStyles;
}>;

type TableOfProps = TablesProps & {
  /** Whether it is the only table, which then scrolls its own rows under its header. */
  isAlone: boolean;
};

/** A page of a table's rows, and the control that turns them. */
const usePages = <T,>(all: readonly T[], label: string, first = 0) => {
  const [askedPage, setAskedPage] = useState(
    () => Math.floor(Math.max(0, first) / PAGE_SIZE) + 1,
  );
  const pageCount = Math.ceil(all.length / PAGE_SIZE);
  const page = Math.min(askedPage, Math.max(1, pageCount));
  return {
    page: all.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    pagination:
      pageCount > 1 ? (
        <Pagination
          aria-label={label}
          pageCount={pageCount}
          page={page}
          onChange={setAskedPage}
        />
      ) : undefined,
  };
};

const SpansTable = ({
  geometry,
  hasTarget,
  selection,
  writer,
  words,
  shared,
  rowsLabel,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledby,
  styles,
  isAlone,
}: TableOfProps) => {
  const { rows } = geometry;
  const { isSelectable, selected, disallowEmptySelection, select } = selection;
  const { page, pagination } = usePages(
    rows,
    words.pagesLabel,
    rows.findIndex((row) => row.id === selected),
  );
  const hasStatus = rows.some((row) => writer.status(row) !== undefined);
  const hasSteps = rows.some(({ data }) =>
    data.ticks?.some(({ at }) => Number.isFinite(at)),
  );
  return (
    <Table
      aria-label={rowsLabel ?? ariaLabel}
      aria-labelledby={rowsLabel === undefined ? ariaLabelledby : undefined}
      emptyState={shared.emptyRangeText}
      isCompact
      hasStickyHeader={isAlone}
      pagination={pagination}
      selectionMode={isSelectable ? 'single' : 'none'}
      selectedKeys={selected === undefined ? [] : [selected]}
      disallowEmptySelection={disallowEmptySelection}
      onSelectionChange={(keys) => {
        const [key] = keys === 'all' ? [] : keys;
        select(key === undefined ? undefined : String(key));
      }}
    >
      <TableHeader>
        <Column id='name' isRowHeader>
          {words.nameColumnLabel}
        </Column>
        <Column id='series'>{words.seriesColumnLabel}</Column>
        <Column id='start'>{words.startColumnLabel}</Column>
        <Column id='end'>{words.endColumnLabel}</Column>
        <Column id='duration'>{words.durationColumnLabel}</Column>
        {hasStatus && <Column id='status'>{words.statusColumnLabel}</Column>}
        {hasTarget && <Column id='target'>{writer.targetName}</Column>}
        {hasSteps && <Column id='steps'>{words.stepsColumnLabel}</Column>}
      </TableHeader>
      <TableBody>
        {page.map((row) => (
          <Row key={row.id} id={row.id} textValue={writer.rowName(row)}>
            <Cell>
              {row.data.name}
              {row.data.description !== undefined && (
                <>
                  {' '}
                  <span className={styles.tableDescription()}>
                    {row.data.description}
                  </span>
                </>
              )}
            </Cell>
            <Cell>{row.series.name}</Cell>
            <Cell>{writer.time(row.data.start)}</Cell>
            <Cell>{writer.end(row)}</Cell>
            <Cell>{writer.duration(row)}</Cell>
            {hasStatus && <Cell>{writer.status(row)}</Cell>}
            {hasTarget && <Cell>{writer.target(row)}</Cell>}
            {hasSteps && (
              <Cell>
                {(row.data.ticks ?? [])
                  .map((tick, index) => ({ ...tick, key: index }))
                  .filter((tick) => Number.isFinite(tick.at))
                  .sort((a, b) => a.at - b.at)
                  .map((tick) => (
                    <span key={tick.key} className={styles.tableStep()}>
                      {[tick.name, writer.afterStart(row, tick.at)]
                        .filter((text) => text !== undefined)
                        .join(' ')}
                    </span>
                  ))}
              </Cell>
            )}
          </Row>
        ))}
      </TableBody>
    </Table>
  );
};

const EventsTable = ({
  geometry,
  writer,
  words,
  shared,
  eventsTitle,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledby,
  isAlone,
}: TableOfProps) => {
  const marks = (geometry.bands[0]?.stops ?? []).flatMap((stop) =>
    stop.kind === 'span' ? [] : stop.marks,
  );
  const { page, pagination } = usePages(marks, words.pagesLabel);
  return (
    <Table
      aria-label={eventsTitle ?? ariaLabel}
      aria-labelledby={eventsTitle === undefined ? ariaLabelledby : undefined}
      emptyState={shared.emptyRangeText}
      isCompact
      hasStickyHeader={isAlone}
      pagination={pagination}
    >
      <TableHeader>
        <Column id='name' isRowHeader>
          {words.nameColumnLabel}
        </Column>
        <Column id='series'>{words.seriesColumnLabel}</Column>
        <Column id='time'>{shared.timeColumnLabel}</Column>
      </TableHeader>
      <TableBody>
        {page.map((mark) => {
          const [name, series] =
            mark.kind === 'event'
              ? [mark.event.name, mark.series.name]
              : [
                  mark.kind === 'threshold' ? mark.series.name : '',
                  shared.noValueText,
                ];
          return (
            <Row key={mark.key} id={mark.key} textValue={name}>
              <Cell>{name}</Cell>
              <Cell>{series}</Cell>
              <Cell>{writer.time(mark.at)}</Cell>
            </Row>
          );
        })}
      </TableBody>
    </Table>
  );
};

/**
 * The chart as tables: the rows in view, which it selects as the drawing does, and under them the
 * events and the thresholds, in the tooltip's words. They lie over the drawing, in the same box.
 * One table alone scrolls its rows under its header; two scroll together.
 */
export const TimelineTables = (props: TablesProps) => {
  const { geometry, styles } = props;
  const hasSpans = geometry.rows.length > 0 || !geometry.hasTrack;
  if (!hasSpans || !geometry.hasTrack) {
    return (
      <div className={styles.table()}>
        {hasSpans ? (
          <SpansTable {...props} isAlone />
        ) : (
          <EventsTable {...props} isAlone />
        )}
      </div>
    );
  }
  return (
    <ScrollArea className={styles.table()}>
      <div className={styles.tables()}>
        <SpansTable {...props} isAlone={false} />
        <EventsTable {...props} isAlone={false} />
      </div>
    </ScrollArea>
  );
};
