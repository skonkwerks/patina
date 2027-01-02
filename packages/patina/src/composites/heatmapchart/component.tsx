'use client';

import { IconGridDots } from '@tabler/icons-react';
import { use, useEffect, useMemo, useRef, useState } from 'react';
import { useLocale } from 'react-aria-components';

import { ChartMenuContext } from '../../internal/chartmenu.js';
import { warnInDevelopment } from '../../internal/devwarning.js';
import { useMessages } from '../../internal/messages.js';
import { PendingStatus } from '../../spinner/pendingstatus.js';
import { ChartMenu } from '../cartesianchart/chartmenu.js';
import { ChartFooter } from '../cartesianchart/footer.js';
import { useKeepFocus } from '../cartesianchart/keepfocus.js';
import { usePlotSize } from '../cartesianchart/plotsize.js';
import { colorScaleOf } from './colors.js';
import type { Spot } from './geometry.js';
import { ScaleKey } from './key.js';
import { toModel } from './model.js';
import { HeatmapPlot } from './plot.js';
import { usePointing } from './pointing.js';
import { heatmapChartStyles } from './styles.js';
import { HeatmapTable } from './table.js';
import type { HeatmapChartProps } from './types.js';

/** The height of a row, and the least it takes in a chart that fills its container, in pixels. */
const ROW_HEIGHT = 32;
const LEAST_ROW_HEIGHT = 16;
/** The least width of a column, in pixels: one a finger can press. */
const LEAST_COLUMN_WIDTH = 24;
/** How many rows the plot keeps room for before there are any. */
const ROWS_AWAITED = 7;

const NO_COLOR_SCALE = {};
const NOTHING_VISIBLE: ReadonlySet<string> = new Set();
const ignore = () => undefined;

/**
 * Displays a value for each combination of two categories as a grid of colored cells, such as orders by
 * weekday and hour. The API matches `CartesianChart` where the two overlap.
 *
 * Use it to find patterns and extremes among many values. Use `CartesianChart` to compare values
 * precisely, and `Table` to read them.
 *
 * The plot is a single tab stop with arrow key navigation between the cells; the value of each is
 * announced. A table view exposes the same data as text. The plot keeps its dimensions in the loading,
 * empty and error states when `chartHeight` or `isFullHeight` is set.
 */
export const HeatmapChart = ({
  series,
  xAxis,
  yAxis,
  colorScale = NO_COLOR_SCALE,
  formatValue,
  hasCellValues = false,
  onCellPress,
  hasTooltip = true,
  tooltip,
  hasLegend = true,
  legendTitle,
  legendActions,
  filter,
  hasTableView = true,
  chartHeight,
  isFullHeight = false,
  chartMinHeight = 80,
  chartMinWidth,
  initialWidth,
  isPending = false,
  pendingText,
  error,
  emptyState,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledby,
  'aria-description': ariaDescription,
  layer = 'surface',
  className,
}: HeatmapChartProps) => {
  const { locale, direction } = useLocale();
  const { chart: shared, heatmapChart: words } = useMessages();
  const menuPlace = use(ChartMenuContext);
  const rootRef = useRef<HTMLDivElement>(null);
  const [isTableShown, setIsTableShown] = useState(false);

  const model = useMemo(
    () => toModel(series, xAxis, yAxis),
    [series, xAxis, yAxis],
  );
  const warning = model.warnings.join('\n');
  useEffect(() => {
    if (warning !== '') {
      warnInDevelopment(warning);
    }
  }, [warning]);
  const scale = useMemo(
    () => colorScaleOf(model.values, colorScale, layer),
    [model, colorScale, layer],
  );
  const format = useMemo(() => {
    const numbers = new Intl.NumberFormat(locale);
    return formatValue ?? ((value: number) => numbers.format(value));
  }, [formatValue, locale]);
  const write = (value: number | null) =>
    value === null ? shared.noValueText : format(value);

  const hasData = model.values.length > 0;
  const rows = hasData ? model.rows.length : ROWS_AWAITED;
  const columns = hasData ? model.columns.length : 1;
  const minWidth =
    chartMinWidth ?? (hasData ? columns * LEAST_COLUMN_WIDTH : undefined);
  const leastHeight = Math.max(chartMinHeight, rows * LEAST_ROW_HEIGHT);
  const [plotRef, size] = usePlotSize({ initialWidth, minWidth });
  const height = isFullHeight
    ? Math.max(leastHeight, Math.floor(size.height))
    : (chartHeight ?? rows * ROW_HEIGHT);
  const width = Math.floor(size.width);
  const isRightToLeft = direction === 'rtl';
  const grid = useMemo(
    () => ({ width, height, rows, columns, isRightToLeft }),
    [width, height, rows, columns, isRightToLeft],
  );

  const failure = error ? error : undefined;
  const isTableView = hasTableView && isTableShown && hasData;
  const state = hasData
    ? undefined
    : (failure ??
      (isPending && pendingText !== undefined ? (
        <PendingStatus text={pendingText} />
      ) : (
        emptyState
      )));
  const cellAt = ({ row, column }: Spot) => model.cells[row]?.[column];
  const pointing = usePointing({
    model,
    grid,
    isActive: hasData && !isTableView,
    hasTooltip,
    onPress:
      onCellPress &&
      ((spot) => {
        const cell = cellAt(spot);
        if (cell !== undefined) {
          onCellPress(cell);
        }
      }),
  });
  const cell = pointing.spot === undefined ? undefined : cellAt(pointing.spot);
  const written =
    pointing.spot === undefined || cell === undefined
      ? undefined
      : {
          cell,
          name: words.cellText(
            model.rows[pointing.spot.row]?.label ?? cell.y,
            model.columns[pointing.spot.column]?.label ?? cell.x,
          ),
          value: write(cell.value),
          color: cell.value === null ? undefined : scale.colorOf(cell.value),
        };

  const hasViewChoice = hasTableView && menuPlace === undefined;
  const hasFooter =
    hasData && (hasLegend || Boolean(legendActions) || hasViewChoice);
  const keepFocus = useKeepFocus(
    rootRef,
    [hasData, hasFooter, isTableView, hasViewChoice].join(),
  );
  const styles = useMemo(
    () =>
      heatmapChartStyles({
        layer,
        isPending,
        isTableView,
        isScrollable: true,
        isFullHeight,
      }),
    [layer, isPending, isTableView, isFullHeight],
  );
  const seriesName = series?.name ?? '';
  return (
    <div
      ref={rootRef}
      // Not a Tab stop: it takes the focus when the part that held it goes away.
      tabIndex={-1}
      {...keepFocus}
      className={styles.root({ className })}
    >
      {Boolean(filter?.additionalFilters) && (
        <div className={styles.filters({ align: filter?.align })}>
          {filter?.additionalFilters}
        </div>
      )}
      {hasData && failure !== undefined && (
        <div className={styles.notice()}>{failure}</div>
      )}
      <div className={styles.drawing()}>
        {hasData && yAxis?.title !== undefined && (
          <div aria-hidden className={styles.yTitle()}>
            {yAxis.title}
          </div>
        )}
        <HeatmapPlot
          plotRef={plotRef}
          model={model}
          grid={grid}
          scale={scale}
          pointing={pointing}
          written={written}
          formatCell={hasCellValues ? format : undefined}
          sizeStyle={
            isFullHeight
              ? { minHeight: leastHeight, minWidth }
              : { height, minWidth }
          }
          state={state}
          hasTooltip={hasTooltip && !isTableView}
          options={tooltip}
          seriesName={seriesName}
          roleDescription={words.roleDescription}
          closeLabel={shared.closeLabel}
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledby}
          aria-description={ariaDescription}
          styles={styles}
        />
        {hasData && xAxis?.title !== undefined && (
          <div aria-hidden className={styles.xTitle()}>
            {xAxis.title}
          </div>
        )}
        {isTableView && (
          <HeatmapTable
            model={model}
            rowTitle={yAxis?.title ?? words.rowColumnLabel}
            write={write}
            emptyText={shared.noValueText}
            aria-label={ariaLabel ?? shared.tableLabel}
            aria-labelledby={ariaLabelledby}
            styles={styles}
          />
        )}
      </div>
      {menuPlace !== undefined && (
        <ChartMenu
          place={menuPlace}
          hasTableView={hasTableView}
          isTableShown={isTableShown}
          onTableShownChange={setIsTableShown}
          messages={shared}
        />
      )}
      {hasFooter && (
        <ChartFooter
          legend={
            hasLegend && (
              <ScaleKey
                scale={scale}
                hasMissing={
                  model.values.length < model.rows.length * model.columns.length
                }
                value={cell?.value}
                title={legendTitle ?? seriesName}
                format={format}
                messages={shared}
                words={words}
                styles={styles}
              />
            )
          }
          legendItems={undefined}
          visible={NOTHING_VISIBLE}
          onToggle={ignore}
          onHighlight={ignore}
          legendTitle={undefined}
          legendActions={legendActions}
          chartIcon={<IconGridDots aria-hidden className={styles.viewIcon()} />}
          hasTableView={hasViewChoice}
          isTableShown={isTableShown}
          onTableShownChange={setIsTableShown}
          messages={shared}
          layer={layer}
          styles={styles}
        />
      )}
    </div>
  );
};
