'use client';

import { IconChartHistogram } from '@tabler/icons-react';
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
import { ChartMenu } from '../cartesianchart/chartmenu.js';
import { LEAST_TO_ZOOM } from '../cartesianchart/crosshair.js';
import { ChartFilters } from '../cartesianchart/filters.js';
import { ChartFooter } from '../cartesianchart/footer.js';
import { useKeepFocus } from '../cartesianchart/keepfocus.js';
import { usePlotSize } from '../cartesianchart/plotsize.js';
import { chartView } from '../cartesianchart/view.js';
import { useZoom } from '../cartesianchart/zoom.js';
import { ZoomControls } from '../cartesianchart/zoomcontrols.js';
import { ZoomWords } from '../cartesianchart/zoomwords.js';
import { useCursor } from './cursor.js';
import { LaneDrawing } from './drawing.js';
import { xFormatters } from './formatters.js';
import { HEADER, leastPlotHeight } from './geometry.js';
import { legendItemsOf } from './lanelegend.js';
import { useLaneLayout, useLaneSeries } from './lanes.js';
import { isDrawnSeries } from './model.js';
import { laneChartStyles } from './styles.js';
import { LaneTable } from './table.js';
import type { LaneChartProps } from './types.js';

/** How many lanes the plot keeps room for before there are any. */
const LANES_AWAITED = 3;
const LANE_HEIGHT = 64;

/**
 * Displays the values of several entities over time as a swimlane chart: one lane per entity,
 * rendered as steps on a shared scale, with transfers between lanes, intervals and markers. The API
 * matches `CartesianChart` where the two overlap; use that component for values that change
 * continuously, or to compare many series in one plot.
 *
 * - The cursor is the selected x value. The value of each lane at the cursor is displayed beside its
 *   name. Hovering moves the crosshair and tooltip only; pressing, the arrow keys and table rows
 *   move the cursor. Each new position is announced.
 * - Legend items toggle series visibility, and a segmented control switches between the chart and an
 *   equivalent table.
 * - The plot keeps its dimensions in the loading, empty and error states.
 */
export const LaneChart = ({
  series,
  xAxis,
  yAxis,
  now,
  cursor: heldCursor,
  defaultCursor,
  onCursorChange,
  tooltip,
  hasTooltip = true,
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
  laneHeight,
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
  ref,
}: LaneChartProps) => {
  const { locale, direction } = useLocale();
  const isRightToLeft = direction === 'rtl';
  const { chart: shared, laneChart: words } = useMessages();
  const menuPlace = use(ChartMenuContext);
  const idPrefix = useId().replace(/[^\w-]/g, '');
  const rootRef = useRef<HTMLDivElement>(null);

  const { models, visible, show, toggle, shown } = useLaneSeries({
    series,
    now,
    yAxis,
    visibleSeries,
    onVisibleSeriesChange,
    isLaneHeightUnused:
      laneHeight !== undefined && (chartHeight !== undefined || isFullHeight),
  });
  const [highlighted, setHighlighted] = useState<string | undefined>(undefined);
  // A legend item that goes while it is pointed at says nothing of it, so its highlight ends here.
  if (
    highlighted !== undefined &&
    !models.some((model) => model.key === highlighted)
  ) {
    setHighlighted(undefined);
  }
  const [isTableShown, setIsTableShown] = useState(false);

  const [plotRef, size] = usePlotSize({
    initialWidth,
    minWidth: chartMinWidth,
    isBrowserOnly: xAxis?.timeZone === 'local',
  });
  const width = Math.floor(size.width);
  const zoom = useZoom({ isZoomable, zoomRange, onZoomRangeChange });
  const laneCount =
    models.filter((model) => model.kind === 'lane').length || LANES_AWAITED;
  const leastHeight = Math.max(
    isFullHeight ? chartMinHeight : 0,
    leastPlotHeight(shown.lanes.length || laneCount),
  );
  const height = Math.max(
    leastHeight,
    isFullHeight
      ? Math.floor(size.height)
      : // A hidden lane leaves its room to the others, so the legend stays where it is.
        (chartHeight ?? HEADER + laneCount * (laneHeight ?? LANE_HEIGHT)),
  );
  const { geometry, writer, widest, valuesAt, moreText } = useLaneLayout({
    shown,
    xAxis,
    yAxis,
    now,
    zoom: zoom.span,
    width,
    height,
    isRightToLeft,
  });
  const cursor = useCursor({
    held: heldCursor,
    defaultCursor,
    onCursorChange,
    geometry,
    isRightToLeft,
    hasTooltip,
    zoom,
  });
  const between =
    cursor.inView === undefined || geometry.stops.includes(cursor.inView)
      ? undefined
      : cursor.inView;
  const { tick: formatTick, full: formatX } = useMemo(
    () => xFormatters(locale, geometry, between, xAxis),
    [locale, geometry, between, xAxis],
  );

  const view = chartView({
    hasData: models.some(
      (model) =>
        model.kind === 'lane' && model.steps.some((step) => step.y !== null),
    ),
    isHidden: shown.lanes.length === 0,
    legendItems: models,
    positions: geometry.stops,
    width,
    error,
    isPending,
    pendingText,
    emptyState,
    // A press or a key chooses a time here even with no tooltip to follow it.
    hasTooltip: true,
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
    isZoomable && view.isInteractive && geometry.stops.length >= LEAST_TO_ZOOM;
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
    setCursor: cursor.setCursor,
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
  const isScrollable = chartMinWidth !== undefined;
  const styles = useMemo(
    () => laneChartStyles({ layer, isPending, isTableView, isScrollable }),
    [layer, isPending, isTableView, isScrollable],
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
        legendItems={models}
        visible={visible}
        onVisibleChange={show}
        messages={shared}
        styles={styles}
      />
      {view.hasData && view.failure !== undefined && (
        <div className={styles.notice()}>{view.failure}</div>
      )}
      <LaneDrawing
        plotRef={plotRef}
        view={view}
        geometry={geometry}
        shown={shown}
        height={height}
        leastHeight={leastHeight}
        isFullHeight={isFullHeight}
        chartMinWidth={chartMinWidth}
        isRightToLeft={isRightToLeft}
        xTitle={xAxis?.title}
        formatTick={formatTick}
        formatX={formatX}
        writer={writer}
        widest={widest}
        valuesAt={valuesAt}
        moreText={moreText}
        // A hidden series has nothing to stand out with, so pointing at it dims nothing.
        highlighted={
          highlighted !== undefined && isDrawnSeries(shown, highlighted)
            ? highlighted
            : undefined
        }
        cursor={cursor}
        now={now}
        hasTooltip={hasTooltip}
        tooltip={tooltip}
        zoom={zoom}
        words={words}
        shared={shared}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledby}
        aria-description={ariaDescription}
        styles={styles}
      >
        {isTableView && (
          <LaneTable
            shown={shown}
            stops={geometry.stops}
            cursor={cursor.inView}
            onCursor={cursor.setCursor}
            valuesAt={valuesAt}
            xLabel={
              xAxis?.title ??
              (xAxis?.type === 'datetime'
                ? shared.timeColumnLabel
                : shared.categoryColumnLabel)
            }
            formatX={formatX}
            options={tooltip}
            writer={writer}
            words={words}
            emptyText={shared.emptyRangeText}
            aria-label={ariaLabel ?? shared.tableLabel}
            aria-labelledby={ariaLabelledby}
            styles={styles}
          />
        )}
      </LaneDrawing>
      {isZoomable && (
        <ZoomWords
          event={zoom.lastEvent}
          messages={shared}
          xFull={formatX}
          className={styles.live()}
        />
      )}
      {menuPlace !== undefined && (
        <ChartMenu
          place={menuPlace}
          hasTableView={hasTableView}
          isTableShown={isTableShown}
          onTableShownChange={showTable}
          messages={shared}
          zoomActions={
            view.hasZoomControlsShown
              ? {
                  zoom,
                  canChooseRange,
                  onEnter: enterZoomMode,
                  messages: shared,
                }
              : undefined
          }
        />
      )}
      {hasFooter && (
        <ChartFooter
          legendItems={
            hasLegendShown
              ? legendItemsOf(models, visible, idPrefix, words, styles)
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
                    ? shared.zoomTableReason
                    : canChooseRange
                      ? undefined
                      : shared.zoomNarrowReason
                }
                messages={shared}
                styles={styles}
              />
            )
          }
          chartIcon={
            <IconChartHistogram aria-hidden className={styles.viewIcon()} />
          }
          hasTableView={hasTableView && menuPlace === undefined}
          isTableShown={isTableShown}
          onTableShownChange={showTable}
          messages={shared}
          layer={layer}
          styles={styles}
        />
      )}
    </div>
  );
};
