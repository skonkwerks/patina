import { IconChartLine } from '@tabler/icons-react';
import {
  use,
  useEffect,
  useId,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useLocale } from 'react-aria-components';

import { ChartMenuContext } from '../../internal/chartmenu.js';
import { useMessages } from '../../internal/messages.js';
import { ChartMenu } from './chartmenu.js';
import { LEAST_TO_ZOOM } from './crosshair.js';
import { ChartDrawing } from './drawing.js';
import { ChartFilters } from './filters.js';
import { ChartFooter } from './footer.js';
import { chartFormatters } from './formatters.js';
import { chartGeometry } from './geometry.js';
import { useKeepFocus } from './keepfocus.js';
import { toModel } from './model.js';
import { usePlotSize } from './plotsize.js';
import { SeriesKey } from './serieskey.js';
import { stackSeries } from './stack.js';
import { cartesianChartStyles } from './styles.js';
import { ChartTable } from './table.js';
import type { CartesianChartProps } from './types.js';
import { hasValues } from './values.js';
import { chartView } from './view.js';
import { useVisibleSeries } from './visibility.js';
import { useZoom } from './zoom.js';
import { ZoomControls } from './zoomcontrols.js';
import { ZoomWords } from './zoomwords.js';

/**
 * A chart of series along an x axis (time, numbers or categories) against a y axis: lines, areas,
 * columns, bands, scatters and bubbles, with error bars and thresholds, after the interface of
 * Cloudscape's `CartesianChart`, so an app can move between the two with little change. Patina
 * draws it in SVG from its own tokens, the series in the chart palette's colors, with d3 for its
 * math alone.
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
  sizeAxis,
  tooltip,
  hasTooltip = true,
  stacking,
  isInverted = false,
  hasLegend = true,
  legendTitle,
  legendActions,
  hasTableView = true,
  filter,
  visibleSeries,
  onVisibleSeriesChange,
  isZoomable = false,
  hasZoomControls = true,
  zoomRange,
  onZoomRangeChange,
  chartHeight = 240,
  isFullHeight = false,
  chartMinHeight = 80,
  chartMinWidth,
  verticalAxisTitlePlacement = 'top',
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
  ref,
}: CartesianChartProps) => {
  const { locale, direction } = useLocale();
  const isRightToLeft = direction === 'rtl';
  const messages = useMessages().chart;
  const menuPlace = use(ChartMenuContext);
  const idPrefix = useId().replace(/[^\w-]/g, '');

  const rootRef = useRef<HTMLDivElement>(null);
  const models = useMemo(() => toModel(series), [series]);
  const {
    legendItems,
    visible,
    shown: visibleModels,
    show,
    toggle,
  } = useVisibleSeries(models, visibleSeries, onVisibleSeriesChange);
  const isFirstOnTop = yAxis?.reversedStacks ?? true;
  const shownModels = useMemo(
    () =>
      stacking === 'normal'
        ? stackSeries(visibleModels, isFirstOnTop)
        : visibleModels,
    [stacking, visibleModels, isFirstOnTop],
  );
  const [highlighted, setHighlighted] = useState<string | undefined>(undefined);
  // A legend item that goes while it is pointed at says nothing of it, so its highlight ends here.
  if (
    highlighted !== undefined &&
    !legendItems.some((item) => item.key === highlighted)
  ) {
    setHighlighted(undefined);
  }
  const [isTableShown, setIsTableShown] = useState(false);

  const [plotRef, size] = usePlotSize();
  const width = Math.floor(size.width);
  const zoom = useZoom({ isZoomable, zoomRange, onZoomRangeChange });
  const height = isFullHeight
    ? Math.max(chartMinHeight, Math.floor(size.height))
    : chartHeight;

  const geometry = useMemo(
    () =>
      chartGeometry({
        isInverted,
        shown: shownModels,
        xAxis,
        yAxis,
        zoom: zoom.span,
        width,
        height,
        isRightToLeft,
      }),
    [
      isInverted,
      shownModels,
      xAxis,
      yAxis,
      zoom.span,
      width,
      height,
      isRightToLeft,
    ],
  );
  // An x threshold out of the stretch in view is neither drawn nor named.
  const shown = useMemo(
    () =>
      shownModels.filter(
        (model) =>
          model.kind !== 'x-threshold' || geometry.isInView(model.value),
      ),
    [shownModels, geometry],
  );
  const formatters = useMemo(
    () =>
      chartFormatters(
        locale,
        geometry,
        xAxis,
        yAxis,
        sizeAxis,
        messages.detailText,
      ),
    [locale, geometry, xAxis, yAxis, sizeAxis, messages.detailText],
  );
  const view = chartView({
    hasData: models.some(hasValues),
    isHidden: shownModels.length === 0,
    legendItems,
    positions: geometry.positions,
    width,
    error,
    isPending,
    pendingText,
    emptyState,
    hasTooltip,
    hasLegend,
    hasLegendActions: Boolean(legendActions),
    isZoomable,
    hasZoomControls,
    hasTableView,
    hasMenu: menuPlace !== undefined,
    isTableShown,
  });
  const { isTableView, hasFooter, hasLegendShown } = view;
  const canChooseRange =
    isZoomable &&
    view.isInteractive &&
    geometry.positions.length >= LEAST_TO_ZOOM;
  const enterZoomMode = () => {
    if (canChooseRange) {
      setIsTableShown(false);
      zoom.enter();
    }
  };
  const showTable = (isTable: boolean) => {
    zoom.exit();
    setIsTableShown(isTable);
  };
  useImperativeHandle(ref, () => ({
    setVisibleSeries: (wanted) => show(wanted),
    showAllSeries: () => show('all'),
    enterZoomMode,
    exitZoomMode: zoom.exit,
    resetZoom: zoom.reset,
  }));
  // The plot takes the focus once it stands: the table may have been in its place.
  const isChoosingInPlot = zoom.isChoosing && !isTableView;
  useEffect(() => {
    if (isChoosingInPlot) {
      plotRef.current?.focus({ preventScroll: true });
    }
  }, [isChoosingInPlot, plotRef]);
  const keepFocus = useKeepFocus(
    rootRef,
    [
      view.isInteractive,
      hasFooter,
      hasLegendShown,
      isTableView,
      menuPlace !== undefined,
    ].join(),
  );
  const styles = useMemo(
    () =>
      cartesianChartStyles({
        layer,
        isPending,
        isTableView,
        isScrollable: chartMinWidth !== undefined,
      }),
    [layer, isPending, isTableView, chartMinWidth],
  );

  return (
    <div
      ref={rootRef}
      // Not a Tab stop: it takes the focus when the part that held it goes away.
      tabIndex={-1}
      {...keepFocus}
      className={styles.root({ isFullHeight, className })}
    >
      <ChartFilters
        filter={filter}
        legendItems={legendItems}
        visible={visible}
        onVisibleChange={show}
        messages={messages}
        styles={styles}
      />
      {view.hasData && view.failure !== undefined && (
        <div className={styles.notice()}>{view.failure}</div>
      )}
      <ChartDrawing
        plotRef={plotRef}
        view={view}
        geometry={geometry}
        shown={shown}
        width={width}
        height={height}
        xTitle={xAxis?.title}
        yTitle={yAxis?.title}
        titlePlacement={verticalAxisTitlePlacement}
        isFullHeight={isFullHeight}
        chartMinHeight={chartMinHeight}
        chartMinWidth={chartMinWidth}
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
        zoom={zoom}
        formatters={formatters}
        messages={messages}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledby}
        aria-description={ariaDescription}
        idPrefix={idPrefix}
        styles={styles}
      >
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
      </ChartDrawing>
      {isZoomable && (
        <ZoomWords
          event={zoom.lastEvent}
          messages={messages}
          xFull={formatters.xFull}
          className={styles.live()}
        />
      )}
      {menuPlace !== undefined && (
        <ChartMenu
          place={menuPlace}
          hasTableView={hasTableView}
          isTableShown={isTableShown}
          onTableShownChange={showTable}
          messages={messages}
          zoomActions={
            view.hasZoomControlsShown
              ? { zoom, canChooseRange, onEnter: enterZoomMode, messages }
              : undefined
          }
        />
      )}
      {hasFooter && (
        <ChartFooter
          legendItems={
            hasLegendShown
              ? legendItems.map((item) => {
                  const isHidden = !visible.has(item.key);
                  return {
                    key: item.key,
                    content: (
                      <>
                        <SeriesKey
                          series={item}
                          className={styles.legendKey({ isHidden })}
                        />
                        <span className={styles.legendName({ isHidden })}>
                          {item.name}
                        </span>
                      </>
                    ),
                  };
                })
              : undefined
          }
          visible={visible}
          onToggle={toggle}
          onHighlight={setHighlighted}
          legendTitle={legendTitle}
          legendActions={legendActions}
          controls={
            view.hasZoomControlsShown &&
            menuPlace === undefined && (
              <ZoomControls
                zoom={zoom}
                disabledReason={
                  isTableView
                    ? messages.zoomTableReason
                    : canChooseRange
                      ? undefined
                      : messages.zoomNarrowReason
                }
                messages={messages}
                styles={styles}
              />
            )
          }
          chartIcon={
            <IconChartLine aria-hidden className={styles.viewIcon()} />
          }
          hasTableView={hasTableView && menuPlace === undefined}
          isTableShown={isTableShown}
          onTableShownChange={showTable}
          messages={messages}
          layer={layer}
          styles={styles}
        />
      )}
    </div>
  );
};
