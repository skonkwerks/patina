import { IconTimeline } from '@tabler/icons-react';
import {
  use,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';

import { ChartMenuContext } from '../../internal/chartmenu.js';
import { useMessages } from '../../internal/messages.js';
import { ChartMenu } from '../cartesianchart/chartmenu.js';
import { ChartFilters } from '../cartesianchart/filters.js';
import { ChartFooter } from '../cartesianchart/footer.js';
import { useKeepFocus } from '../cartesianchart/keepfocus.js';
import { usePlotSize } from '../cartesianchart/plotsize.js';
import { chartView } from '../cartesianchart/view.js';
import { useZoom } from '../cartesianchart/zoom.js';
import { ZoomControls } from '../cartesianchart/zoomcontrols.js';
import { ZoomWords } from '../cartesianchart/zoomwords.js';
import { TimelineDrawing } from './drawing.js';
import { hasDataIn } from './geometry.js';
import { TimelineSeriesKey } from './key.js';
import { useReach } from './reach.js';
import { useTimelineLayout, useTimelineSeries } from './rows.js';
import { useRowSelection } from './selection.js';
import { timelineChartStyles } from './styles.js';
import { TimelineTables } from './tables.js';
import type { TimelineChartProps } from './types.js';

/**
 * A timeline chart, as a Gantt chart is: things that started and ended, a row for each, on one time
 * axis, such as the runs of a job, deliveries or the steps of a release. Each row is named at its start and says how long it took at its end; an open
 * one runs to `now`. Moments that belong to no row stand on a row of their own at the top. It
 * shows when each ran, for how long, and what overlapped. For values over time, use
 * `CartesianChart`, and for a few levels in lanes, `LaneChart`; the three share every part they have in
 * common.
 *
 * Pointing at a bar, a step or an event shows its tooltip, and a press pins it. With
 * `selectionMode='single'` a press on a row selects it instead, for a page that shows its details
 * beside the chart, and the names are a list the keyboard moves through. From the keyboard, Tab
 * reaches the plot: Up and Down move between rows, Left and Right along one, a live readout says
 * each, and Enter pins or selects.
 *
 * The legend shows and hides each series, a choice of Chart and Table shows the same as tables, and
 * the chart zooms and keeps its place in every state as `CartesianChart` does. Zoomed, it draws only
 * the rows in the range.
 */
export const TimelineChart = ({
  series,
  rowOrder = 'series',
  eventsTitle,
  xAxis,
  timeFormatter,
  durationFormatter,
  now,
  target,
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
  rangeKey,
  selectionMode,
  rowsLabel,
  selectedKeys,
  defaultSelectedKeys,
  onSelectionChange,
  disallowEmptySelection,
  rowsTitle,
  durationTitle,
  rowHeight = 32,
  maxChartHeight,
  isFullHeight = false,
  chartMinHeight = 80,
  chartMinWidth,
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
}: TimelineChartProps) => {
  const { chart: shared, timelineChart: words } = useMessages();
  const menuPlace = use(ChartMenuContext);
  const rootRef = useRef<HTMLDivElement>(null);

  const { model, visible, show, toggle, shown } = useTimelineSeries({
    series,
    rowOrder,
    now,
    target,
    eventsTitle,
    visibleSeries,
    onVisibleSeriesChange,
  });
  const models = model.series;
  const [highlighted, setHighlighted] = useState<string | undefined>(undefined);
  // A legend item that goes while it is pointed at says nothing of it, so its highlight ends here.
  if (
    highlighted !== undefined &&
    !models.some((each) => each.key === highlighted)
  ) {
    setHighlighted(undefined);
  }
  const [isTableShown, setIsTableShown] = useState(false);

  const [plotRef, size] = usePlotSize();
  const width = Math.floor(size.width);
  const zoom = useZoom({ isZoomable, zoomRange, onZoomRangeChange, rangeKey });
  const { geometry, writer, formatTick, isRightToLeft } = useTimelineLayout({
    shown,
    xAxis,
    zoom: zoom.span,
    width,
    timeFormatter,
    durationFormatter,
    targetName: target?.name,
  });
  const selection = useRowSelection({
    selectionMode,
    selectedKeys,
    defaultSelectedKeys,
    onSelectionChange,
    disallowEmptySelection,
  });
  const reach = useReach({
    geometry,
    rowHeight,
    hasTooltip,
    isRightToLeft,
    selection,
    zoom,
  });

  const stoppable = geometry.bands.filter(({ stops }) => stops.length > 0);
  // A threshold alone is nothing to zoom into, unless thresholds are all that is shown.
  const isRangeEmpty =
    stoppable.length === 0 ||
    (zoom.span !== undefined &&
      shown.series.some((each) => each.kind !== 'threshold') &&
      !hasDataIn(shown, { min: geometry.from, max: geometry.to }));
  const chart = chartView({
    hasData: hasDataIn(model, xAxis),
    isHidden: shown.series.length === 0,
    legendItems: models,
    positions: isRangeEmpty ? [] : stoppable,
    width,
    error,
    isPending,
    pendingText,
    emptyState,
    // A press or a key selects a row even with no tooltip to follow it.
    hasTooltip: hasTooltip || selection.isSelectable,
    hasLegend,
    hasLegendActions: Boolean(legendActions),
    isZoomable,
    hasZoomControls,
    hasTableView,
    hasMenu: menuPlace !== undefined,
    isTableShown,
  });
  const state =
    chart.state ??
    (chart.isAllHidden
      ? shared.allHiddenText
      : !isRangeEmpty
        ? undefined
        : // What is shown has nothing here, though a hidden series may.
          zoom.span === undefined
          ? emptyState
          : shared.emptyRangeText);
  // Words in the plot's place are read as words, not as a part of a picture.
  const view = state === undefined ? chart : { ...chart, plotRole: undefined };
  const { isTableView, hasFooter, hasLegendShown } = view;
  const canChooseRange =
    isZoomable && view.isInteractive && geometry.hasNarrowerRange;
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
      selection.isSelectable && geometry.rows.length > 0,
    ].join(),
  );
  const isScrollable = chartMinWidth !== undefined;
  const styles = useMemo(
    () => timelineChartStyles({ layer, isPending, isTableView, isScrollable }),
    [layer, isPending, isTableView, isScrollable],
  );
  const legendItems = models.map((each) => {
    const isHidden = !visible.has(each.key);
    return {
      key: each.key,
      content: (
        <>
          <TimelineSeriesKey
            series={each}
            className={styles.legendKey({ isHidden })}
            styles={styles}
          />
          <span className={styles.legendName({ isHidden })}>{each.name}</span>
        </>
      ),
    };
  });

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
      <TimelineDrawing
        plotRef={plotRef}
        view={view}
        state={state}
        geometry={geometry}
        rowHeight={rowHeight}
        // A hidden series has nothing to stand out with, so pointing at it dims nothing.
        highlighted={
          highlighted !== undefined && visible.has(highlighted)
            ? highlighted
            : undefined
        }
        reach={reach}
        selection={selection}
        zoom={zoom}
        hasTooltip={hasTooltip}
        options={tooltip}
        writer={writer}
        formatTick={formatTick}
        xTitle={xAxis?.title}
        eventsTitle={eventsTitle}
        rowsTitle={rowsTitle}
        durationTitle={durationTitle}
        rowsLabel={rowsLabel}
        maxChartHeight={maxChartHeight}
        isFullHeight={isFullHeight}
        chartMinHeight={chartMinHeight}
        chartMinWidth={chartMinWidth}
        words={words}
        shared={shared}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledby}
        aria-description={ariaDescription}
        styles={styles}
      >
        {isTableView && (
          <TimelineTables
            geometry={geometry}
            hasTarget={target !== undefined}
            selection={selection}
            writer={writer}
            words={words}
            shared={shared}
            rowsLabel={rowsLabel}
            eventsTitle={eventsTitle}
            aria-label={ariaLabel ?? shared.tableLabel}
            aria-labelledby={ariaLabelledby}
            styles={styles}
          />
        )}
      </TimelineDrawing>
      {isZoomable && (
        <ZoomWords
          event={zoom.lastEvent}
          messages={shared}
          xFull={writer.time}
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
          legendItems={hasLegendShown ? legendItems : undefined}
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
          chartIcon={<IconTimeline aria-hidden className={styles.viewIcon()} />}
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
