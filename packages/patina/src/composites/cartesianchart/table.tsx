import { TableBody } from '../../aria/table/body.js';
import { Cell } from '../../aria/table/cell.js';
import { Column } from '../../aria/table/column.js';
import { Table } from '../../aria/table/component.js';
import { TableHeader } from '../../aria/table/header.js';
import { Row } from '../../aria/table/row.js';
import { ScrollArea } from '../../scrollbars/component.js';
import type { ChartFormatters } from './formatters.js';
import type { SeriesModel } from './model.js';
import type { cartesianChartStyles } from './styles.js';
import type { CartesianChartTooltip } from './types.js';
import { marksAt, valueAt, type ValueWords, writtenValue } from './values.js';

type Styles = ReturnType<typeof cartesianChartStyles>;

type ChartTableProps = Readonly<{
  /** The series shown, whose values fill the columns. */
  shown: readonly SeriesModel[];
  /** Every x a series has a value at, one row each, in order. */
  positions: readonly number[];
  /** The x column's heading. */
  xLabel: string;
  formatters: ChartFormatters;
  /** The app's tooltip, whose `point` writes a value and its description in the table as well. */
  tooltip: CartesianChartTooltip | undefined;
  words: ValueWords;
  'aria-label': string;
  'aria-labelledby': string | undefined;
  styles: Styles;
}>;

/**
 * The chart as a table: a row for each x, headed by it, and a column for each series shown, holding
 * what the tooltip says at that x in the same words; an x threshold's column says its place in the
 * row it stands nearest. It is the chart's twin for a reader who cannot see the drawing, or who
 * wants the numbers: it is read cell by cell, and copied as text. It lies over the drawing, in the
 * same box, and scrolls inside it. It is a surface, as Patina's tables are, on whatever layer the
 * chart stands.
 */
export const ChartTable = ({
  shown,
  positions,
  xLabel,
  formatters,
  tooltip,
  words,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledby,
  styles,
}: ChartTableProps) => {
  // A series' column id, which the x column's (`x`) can never be, whatever the series is named.
  const columnId = (model: SeriesModel) => `series-${model.key}`;
  return (
    <ScrollArea className={styles.table()}>
      <Table
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledby}
        emptyState={words.noValueText}
        isCompact
      >
        <TableHeader>
          <Column id='x' isRowHeader>
            {xLabel}
          </Column>
          {shown.map((model) => (
            <Column key={model.key} id={columnId(model)} align='end'>
              {model.name}
            </Column>
          ))}
        </TableHeader>
        <TableBody>
          {positions.map((x) => (
            <Row key={x} id={x}>
              <Cell>{formatters.xFull(x)}</Cell>
              {shown.map((model) => {
                if (
                  model.kind === 'x-threshold' &&
                  !marksAt(model, x, positions)
                ) {
                  return <Cell key={columnId(model)} align='end' />;
                }
                const item = valueAt(model, x);
                const point = tooltip?.point?.({ item });
                return (
                  <Cell key={columnId(model)} align='end'>
                    <span className={styles.tableValue()}>
                      {point?.value ?? writtenValue(item, formatters, words)}
                    </span>
                    {point?.description !== undefined && (
                      <span className={styles.tableDescription()}>
                        {point.description}
                      </span>
                    )}
                  </Cell>
                );
              })}
            </Row>
          ))}
        </TableBody>
      </Table>
    </ScrollArea>
  );
};
