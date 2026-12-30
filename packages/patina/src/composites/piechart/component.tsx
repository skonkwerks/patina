import { IconChartDonut } from '@tabler/icons-react';
import {
  use,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useLocale } from 'react-aria-components';

import { ChartMenuContext } from '../../internal/chartmenu.js';
import { warnInDevelopment } from '../../internal/devwarning.js';
import { useMessages } from '../../internal/messages.js';
import { PendingStatus } from '../../spinner/pendingstatus.js';
import { ChartMenu } from '../cartesianchart/chartmenu.js';
import { ChartFooter } from '../cartesianchart/footer.js';
import { useKeepFocus } from '../cartesianchart/keepfocus.js';
import { usePlotSize } from '../cartesianchart/plotsize.js';
import { useVisibility } from '../cartesianchart/visibility.js';
import { placeLabels, ringIn, slicesOf } from './geometry.js';
import { useLabelSizes } from './labelsizes.js';
import { LegendEntry } from './legendentry.js';
import {
  hasSlice,
  type SegmentModel,
  segmentPropsOf,
  toSegments,
  totalOf,
} from './model.js';
import { PiePlot } from './plot.js';
import { shareWriter } from './share.js';
import { pieChartStyles } from './styles.js';
import { SegmentTable } from './table.js';
import type { PieChartProps } from './types.js';
import { useUnnamed } from './unnamed.js';
import type { SegmentWriter } from './words.js';

const NO_SEGMENTS: readonly never[] = [];

/**
 * The parts of a whole as a pie, or as a donut with a figure in its middle, after the interface of
 * Cloudscape's `PieChart`: for a few segments that together make the whole, each unit in exactly
 * one. A single share is a `Gauge`; parts beside each other in a row are a `SegmentedBar`; a whole
 * that changes over time is a stacked `CartesianChart`. Its interface matches `CartesianChart`
 * wherever the two have the same part.
 *
 * Each slice is labelled beside the ring where there is room, and the legend names every segment
 * with its value and its percentage, as a toggle that shows or hides it, so no segment is told by
 * its color alone. Percentages are of the segments shown. Pointing at a slice shows its tooltip and
 * a press pins it; from the keyboard, Tab reaches the plot, the arrow keys move from slice to slice
 * and Enter pins. A choice of Chart and Table shows the same values as a table.
 *
 * The chart keeps its size in every state, as `CartesianChart` does: with nothing to draw it shows
 * `pendingText`, `error` or `emptyState`, never an empty ring; a refresh keeps the drawing.
 */
export const PieChart = ({
  series,
  innerAreaTitle,
  innerAreaDescription,
  segmentTitle,
  segmentDescription,
  formatValue,
  hasTooltip = true,
  tooltip,
  hasLegend = true,
  legendTitle,
  legendActions,
  visibleSegments,
  onVisibleSegmentsChange,
  filter,
  chartHeight = 240,
  isFullHeight = false,
  chartMinHeight = 80,
  chartMinWidth,
  isPending = false,
  pendingText,
  error,
  emptyState,
  noMatchState,
  hasTableView = true,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledby,
  'aria-description': ariaDescription,
  layer = 'surface',
  className,
  ref,
}: PieChartProps) => {
  const { locale, direction } = useLocale();
  const words = useMessages().pieChart;
  const menuPlace = use(ChartMenuContext);
  const rootRef = useRef<HTMLDivElement>(null);

  const data = series?.data ?? NO_SEGMENTS;
  const { segments, warnings } = useMemo(() => toSegments(data), [data]);
  const warning = warnings.join('\n');
  useEffect(() => {
    if (warning !== '') {
      warnInDevelopment(warning);
    }
  }, [warning]);

  const ids = useMemo(
    () => [...new Set(segments.map((segment) => segment.id))],
    [segments],
  );
  const { visible, show, toggle } = useVisibility(
    ids,
    visibleSegments,
    onVisibleSegmentsChange,
  );
  useImperativeHandle(ref, () => ({
    setVisibleSegments: (wanted) => show(wanted),
    showAllSegments: () => show('all'),
  }));
  const isShown = (segment: SegmentModel) => visible.has(segment.id);
  const shown = segments.filter(isShown);
  // The segments the reader hid from a legend that names only what the labels do not: each keeps
  // its item there, so it can be shown again.
  const [hiddenHere, setHiddenHere] = useState<ReadonlySet<string>>(
    () => new Set(),
  );
  const [highlighted, setHighlighted] = useState<string | undefined>(undefined);
  const [isTableShown, setIsTableShown] = useState(false);

  const format =
    formatValue ??
    ((value: number) => new Intl.NumberFormat(locale).format(value));
  const total = totalOf(shown);
  const writer: SegmentWriter = {
    value: ({ value }) => (value === null ? words.noValueText : format(value)),
    share: shareWriter(shown, locale, words),
    total,
    words,
  };

  const [plotRef, size] = usePlotSize();
  const width = Math.floor(size.width);
  const height = isFullHeight
    ? Math.max(chartMinHeight, Math.floor(size.height))
    : chartHeight;
  const type = series?.type ?? 'pie';
  const ring = ringIn(width, height, type);
  const slices = slicesOf(shown, ring);

  const hasData = segments.some(hasSlice);
  const failure = error ? error : undefined;
  const isTableView = hasTableView && isTableShown && hasData;
  // What stands in the plot's place while it has no slice.
  const state = hasData
    ? slices.length === 0
      ? (noMatchState ?? words.allHiddenText)
      : undefined
    : (failure ??
      (isPending && pendingText !== undefined ? (
        <PendingStatus text={pendingText} />
      ) : (
        emptyState
      )));

  const labels = slices
    .filter((slice) => !slice.isLeast)
    .map((slice) => {
      const props = segmentPropsOf(slice.segment, total);
      return {
        slice,
        title: segmentTitle?.(props) ?? slice.segment.name,
        description: segmentDescription?.(props) ?? '',
      };
    })
    .filter(({ title, description }) => title !== '' || description !== '');
  const [measureLabel, labelSizes] = useLabelSizes();
  const places = placeLabels(
    labels.map(({ slice }) => slice),
    labelSizes,
    ring,
    { width, height },
  );
  const named = new Set(
    labels
      .filter(
        ({ slice, title }) =>
          title !== '' && places.get(slice.segment.key) !== null,
      )
      .map(({ slice }) => slice.segment.key),
  );
  const unnamed = useUnnamed(
    slices.map(({ segment }) => segment.key).filter((key) => !named.has(key)),
    // What decides which labels fit, but for the height the legend itself takes.
    JSON.stringify([
      width,
      isFullHeight,
      ...labels.map(({ slice, title, description }) => [
        slice.segment.key,
        slice.segment.value,
        title,
        description,
      ]),
    ]),
  );
  const legendSegments = hasLegend
    ? segments
    : segments.filter((segment) =>
        isShown(segment)
          ? unnamed.has(segment.key)
          : hiddenHere.has(segment.id),
      );
  // An item that goes while it is pointed at says nothing of it, so its highlight ends here.
  if (
    highlighted !== undefined &&
    !legendSegments.some((segment) => segment.key === highlighted)
  ) {
    setHighlighted(undefined);
  }
  const hasLegendShown = legendSegments.length > 0;
  const hasViewChoice = hasTableView && menuPlace === undefined;
  const hasFooter =
    hasData && (hasLegendShown || Boolean(legendActions) || hasViewChoice);

  const isScrollable = chartMinWidth !== undefined;
  const keepFocus = useKeepFocus(
    rootRef,
    [
      slices.length > 0,
      hasFooter,
      isTableView,
      hasViewChoice,
      ...legendSegments.map((segment) => segment.key),
    ].join(),
  );
  const styles = pieChartStyles({
    layer,
    isPending,
    isTableView,
    isScrollable,
    isFullHeight,
  });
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
        <PiePlot
          plotRef={plotRef}
          ring={ring}
          slices={slices}
          width={width}
          height={height}
          sizeStyle={
            isFullHeight
              ? { minHeight: chartMinHeight, minWidth: chartMinWidth }
              : { height, minWidth: chartMinWidth }
          }
          isScrollable={isScrollable}
          isRightToLeft={direction === 'rtl'}
          state={state}
          highlighted={highlighted}
          labels={labels}
          places={places}
          measureLabel={measureLabel}
          center={
            type === 'donut'
              ? { title: innerAreaTitle, description: innerAreaDescription }
              : undefined
          }
          hasTooltip={hasTooltip && !isTableView}
          options={tooltip}
          writer={writer}
          seriesName={series?.name}
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledby}
          aria-description={ariaDescription}
          styles={styles}
        />
        {isTableView && (
          <SegmentTable
            segments={segments}
            isShown={isShown}
            writer={writer}
            total={format(total)}
            aria-label={ariaLabel ?? words.tableLabel}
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
          messages={words}
        />
      )}
      {hasFooter && (
        <ChartFooter
          legendItems={
            hasLegendShown
              ? legendSegments.map((segment) => ({
                  key: segment.key,
                  content: (
                    <LegendEntry
                      segment={segment}
                      isHidden={!isShown(segment)}
                      writer={writer}
                      styles={styles}
                    />
                  ),
                }))
              : undefined
          }
          visible={new Set(shown.map((segment) => segment.key))}
          onToggle={(key, isVisible) => {
            const segment = segments.find((each) => each.key === key);
            if (segment !== undefined) {
              setHiddenHere(new Set([...hiddenHere, segment.id]));
              toggle(segment.id, isVisible);
            }
          }}
          onHighlight={setHighlighted}
          legendTitle={legendTitle}
          legendActions={legendActions}
          chartIcon={
            <IconChartDonut aria-hidden className={styles.viewIcon()} />
          }
          hasTableView={hasViewChoice}
          isTableShown={isTableShown}
          onTableShownChange={setIsTableShown}
          messages={words}
          layer={layer}
          styles={styles}
        />
      )}
    </div>
  );
};
