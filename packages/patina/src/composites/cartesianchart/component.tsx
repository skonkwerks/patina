import { useId, useMemo, useRef, useState } from 'react';
import { useLocale } from 'react-aria-components';

import { useMessages } from '../../internal/messages.js';
import { ChartFooter } from './footer.js';
import { chartFormatters } from './formatters.js';
import { chartGeometry } from './geometry.js';
import { useKeepFocus } from './keepfocus.js';
import { toModel } from './model.js';
import { PlotArea } from './plotarea.js';
import { usePlotSize } from './plotsize.js';
import { cartesianChartStyles } from './styles.js';
import { ChartTable } from './table.js';
import type { CartesianChartProps } from './types.js';
import { chartView } from './view.js';
import { useVisibleSeries } from './visibility.js';
import { XAxisLabels } from './xaxislabels.js';
import { YAxisLabels } from './yaxislabels.js';

/**
 * A chart of series along an x axis (time, numbers or categories) against a y axis: lines, areas,
 * columns and bands, with thresholds, after the interface of Cloudscape's `CartesianChart`, so an
 * app can move between the two with little change. Patina draws it in SVG from its own tokens,
 * the series in the chart palette's colors, with d3 for its math alone.
 *
 * A crosshair follows the pointer to the nearest x, with a tooltip of every series' value there;
 * from the keyboard, Tab reaches the plot and the arrow keys move the crosshair from one x to the
 * next (Home and End to the first and last, Page Up and Page Down a tenth at a time), the tooltip
 * following and a live readout saying it. The legend names each series beside its key, as a
 * toggle that shows or hides it, so no series is told by its color alone. A choice of Chart and
 * Table shows the same values as a table, in the drawing's place.
 *
 * The chart keeps its size in every state: while its first data is read it shows its frame with
 * `pendingText`; while it reads new data it keeps its drawing, dimmed; with nothing to draw it
 * shows `emptyState`, or `error` when the read failed. A failed refresh keeps the drawing as last
 * read, with `error` above it. When a part that holds the focus goes with a state, the chart takes
 * the focus, so it never falls to the page.
 */
export const CartesianChart = ({
  series,
  xAxis,
  yAxis,
  tooltip,
  hasTooltip = true,
  hasLegend = true,
  legendTitle,
  hasTableView = true,
  filter,
  visibleSeries,
  onVisibleSeriesChange,
  chartHeight = 240,
  isFullHeight = false,
  chartMinHeight = 80,
  hasBaselineEmphasis = false,
  isPending = false,
  pendingText,
  error,
  emptyState,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledby,
  'aria-description': ariaDescription,
  layer = 'surface',
  className,
}: CartesianChartProps) => {
  const { locale, direction } = useLocale();
  const isRightToLeft = direction === 'rtl';
  const messages = useMessages().chart;
  const idPrefix = useId().replace(/[^\w-]/g, '');

  const rootRef = useRef<HTMLDivElement>(null);
  const models = useMemo(() => toModel(series), [series]);
  const { legendItems, visible, shown, toggle } = useVisibleSeries(
    models,
    visibleSeries,
    onVisibleSeriesChange,
  );
  const [highlighted, setHighlighted] = useState<string | undefined>(undefined);
  const [isTableShown, setIsTableShown] = useState(false);

  const [plotRef, size] = usePlotSize();
  const width = Math.floor(size.width);
  const height = isFullHeight
    ? Math.max(chartMinHeight, Math.floor(size.height))
    : chartHeight;

  const geometry = useMemo(
    () => chartGeometry({ shown, xAxis, yAxis, width, height, isRightToLeft }),
    [shown, xAxis, yAxis, width, height, isRightToLeft],
  );
  const formatters = useMemo(
    () => chartFormatters(locale, geometry, xAxis, yAxis),
    [locale, geometry, xAxis, yAxis],
  );
  const view = chartView({
    models,
    shown,
    legendItems,
    positions: geometry.positions,
    width,
    error,
    isPending,
    pendingText,
    emptyState,
    hasTooltip,
    hasLegend,
    hasTableView,
    isTableShown,
  });
  const { isDrawn, isTableView, hasFooter, hasLegendShown } = view;
  const keepFocus = useKeepFocus(
    rootRef,
    [view.isInteractive, hasFooter, hasLegendShown, isTableView].join(),
  );
  const styles = useMemo(
    () => cartesianChartStyles({ layer, isPending, isTableView }),
    [layer, isPending, isTableView],
  );

  return (
    <div
      ref={rootRef}
      // Not a Tab stop: it takes the focus when the part that held it goes away.
      tabIndex={-1}
      {...keepFocus}
      className={styles.root({ isFullHeight, className })}
    >
      {/* A falsy slot, such as `isShown && <Picker />`, is none, as a falsy `error` is. */}
      {filter?.additionalFilters ? (
        <div className={styles.filters()}>{filter.additionalFilters}</div>
      ) : undefined}
      {view.hasData && view.failure !== undefined && (
        <div className={styles.notice()}>{view.failure}</div>
      )}
      <div className={styles.drawing({ isFullHeight })}>
        {yAxis?.title !== undefined && (
          <div className={styles.yTitle()}>{yAxis.title}</div>
        )}
        <div className={styles.frame({ isFullHeight })}>
          {isDrawn ? (
            <YAxisLabels
              scale={geometry.y}
              ticks={geometry.yTicks}
              format={formatters.yTick}
              height={height}
              styles={styles}
            />
          ) : (
            <div />
          )}
          <PlotArea
            plotRef={plotRef}
            view={view}
            geometry={geometry}
            shown={shown}
            width={width}
            height={height}
            sizeStyle={
              isFullHeight ? { minHeight: chartMinHeight } : { height }
            }
            isRightToLeft={isRightToLeft}
            // A hidden series has nothing to stand out with, so pointing at it dims nothing.
            highlighted={
              highlighted !== undefined && visible.has(highlighted)
                ? highlighted
                : undefined
            }
            hasBaselineEmphasis={hasBaselineEmphasis}
            hasTooltip={hasTooltip}
            tooltip={tooltip}
            formatters={formatters}
            messages={messages}
            aria-label={ariaLabel}
            aria-labelledby={ariaLabelledby}
            aria-description={ariaDescription}
            idPrefix={idPrefix}
            styles={styles}
          />
          {isDrawn ? (
            <XAxisLabels
              scale={geometry.x}
              ticks={geometry.xTicks}
              format={formatters.xTick}
              width={width}
              styles={styles}
            />
          ) : (
            <div className={styles.xLabels()} />
          )}
        </div>
        {xAxis?.title !== undefined && (
          <div className={styles.xTitle()}>{xAxis.title}</div>
        )}
        {isTableView && (
          <ChartTable
            shown={shown}
            positions={geometry.positions}
            xLabel={
              xAxis?.title ??
              (xAxis?.type === 'datetime'
                ? messages.timeColumnLabel
                : messages.categoryColumnLabel)
            }
            formatters={formatters}
            tooltip={tooltip}
            words={messages}
            aria-label={ariaLabel ?? messages.tableLabel}
            aria-labelledby={ariaLabelledby}
            styles={styles}
          />
        )}
      </div>
      {hasFooter && (
        <ChartFooter
          legendItems={hasLegendShown ? legendItems : undefined}
          visible={visible}
          onToggle={toggle}
          onHighlight={setHighlighted}
          legendTitle={legendTitle}
          hasTableView={hasTableView}
          isTableShown={isTableShown}
          onTableShownChange={setIsTableShown}
          messages={messages}
          layer={layer}
          styles={styles}
        />
      )}
    </div>
  );
};
