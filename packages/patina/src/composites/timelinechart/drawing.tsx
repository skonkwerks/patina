'use client';

import {
  type PointerEvent,
  type ReactNode,
  useCallback,
  useRef,
  useState,
} from 'react';

import { usePlotSize } from '../cartesianchart/plotsize.js';
import { XAxisLabels } from '../cartesianchart/xaxislabels.js';
import { Durations } from './durations.js';
import { AXIS_HEIGHT, AXIS_TITLE_HEIGHT } from './geometry.js';
import { RowNames } from './names.js';
import { TimelinePlot, type TimelinePlotProps } from './plot.js';
import type { RowSelection } from './selection.js';
import type { TimelineChartProps } from './types.js';

type TimelineDrawingProps = Omit<
  TimelinePlotProps,
  | 'rangeRef'
  | 'headHeight'
  | 'stateHeight'
  | 'isScrollable'
  | 'fills'
  | 'selected'
> &
  Pick<
    TimelineChartProps,
    | 'eventsTitle'
    | 'rowsTitle'
    | 'durationTitle'
    | 'rowsLabel'
    | 'maxChartHeight'
    | 'chartMinWidth'
  > &
  Readonly<{
    selection: RowSelection;
    isFullHeight: boolean;
    chartMinHeight: number;
    xTitle: string | undefined;
    formatTick: (time: number) => string;
    /** The tables, in the drawing's box, while they are asked for. */
    children: ReactNode;
  }>;

/** How many rows' height a state's words stand in. */
const STATE_ROWS = 5;

/**
 * The drawing: the rows' names, the plot and the rows' durations, side by side in one element that
 * scrolls all three, under the axis.
 */
export const TimelineDrawing = ({
  selection,
  isFullHeight,
  chartMinHeight,
  maxChartHeight,
  chartMinWidth,
  eventsTitle,
  rowsTitle,
  durationTitle,
  rowsLabel,
  xTitle,
  formatTick,
  children,
  ...plot
}: TimelineDrawingProps) => {
  const { geometry, rowHeight, reach, writer, styles, view, state } = plot;
  const { rows, hasTrack, x } = geometry;
  const { isSelectable, selected } = selection;
  const rangeRef = useRef<HTMLDivElement>(null);
  const [namesRef, namesSize] = usePlotSize();
  const [durationsRef, durationsSize] = usePlotSize();
  const [hoveredRow, setHoveredRow] = useState<string | undefined>(undefined);
  const isScrollable = chartMinWidth !== undefined;
  const hasRows =
    view.hasData && !view.isAllHidden && state === undefined && rows.length > 0;
  const isTrackShown = view.isDrawn && state === undefined && hasTrack;
  const headHeight =
    AXIS_HEIGHT + (xTitle === undefined ? 0 : AXIS_TITLE_HEIGHT);
  const head = { height: headHeight };
  const trackCell = { top: headHeight, height: rowHeight };

  const pointed = reach.pointedRow ?? hoveredRow;
  const fills = [...new Set([selected, pointed])].map((id) => {
    const index =
      isSelectable && id !== undefined
        ? rows.findIndex((row) => row.id === id)
        : -1;
    return (
      index >= 0 && (
        <div
          key={id}
          aria-hidden
          className={styles.rowFill({
            isSelected: id === selected,
            isPointed: id === pointed,
          })}
          style={{ top: index * rowHeight, height: rowHeight }}
        />
      )
    );
  });
  /** What lights a row up from beside the plot. */
  const hoverProps = {
    onPointerMove: useCallback(
      (event: PointerEvent<HTMLDivElement>) => {
        if (event.pointerType !== 'touch') {
          const { top } = event.currentTarget.getBoundingClientRect();
          setHoveredRow(
            rows[Math.floor((event.clientY - top) / rowHeight)]?.id,
          );
        }
      },
      [rows, rowHeight],
    ),
    onPointerLeave: () => setHoveredRow(undefined),
  };

  return (
    <div className={styles.drawing({ isFullHeight })}>
      <div className={styles.frameBox({ isFullHeight })}>
        <div
          data-scroller
          className={styles.scroller({ isFullHeight })}
          style={{
            gridTemplateColumns: `fit-content(33.3%) minmax(${String(chartMinWidth ?? 0)}px, 1fr) auto`,
            minHeight: isFullHeight ? chartMinHeight : undefined,
            maxHeight: isFullHeight ? undefined : maxChartHeight,
            // The events' row stands there already: going to it scrolls no row.
            scrollPaddingTop:
              isTrackShown && reach.place?.band === 0
                ? 0
                : headHeight + (isTrackShown ? rowHeight : 0),
            scrollPaddingInline: isScrollable
              ? `${String(namesSize.width)}px ${String(durationsSize.width)}px`
              : undefined,
          }}
        >
          <div ref={namesRef} className={styles.names()}>
            <div className={styles.head()} style={head}>
              {hasRows && rowsTitle !== undefined && (
                <div className={styles.trackTitle()}>
                  <div className={styles.headTitle()}>{rowsTitle}</div>
                </div>
              )}
            </div>
            {isTrackShown && (
              <div className={styles.trackCell()} style={trackCell}>
                <span className={styles.trackTitle()}>{eventsTitle}</span>
              </div>
            )}
            {hasRows && (
              <div className={styles.rows()} {...hoverProps}>
                {fills}
                <RowNames
                  rows={rows}
                  rowHeight={rowHeight}
                  label={rowsLabel}
                  isSelectable={isSelectable}
                  selected={selected}
                  disallowEmptySelection={selection.disallowEmptySelection}
                  onSelect={selection.select}
                  writer={writer}
                  styles={styles}
                />
              </div>
            )}
          </div>
          <div className={styles.column()}>
            <div className={styles.head()} style={head}>
              {xTitle !== undefined && (
                <div className={styles.axisTitle()}>{xTitle}</div>
              )}
              {view.isDrawn && state === undefined && (
                <XAxisLabels
                  scale={x}
                  ticks={geometry.xTicks}
                  format={formatTick}
                  width={geometry.width}
                  styles={styles}
                />
              )}
              {reach.choosing !== undefined && (
                <div
                  ref={rangeRef}
                  className={styles.anchor()}
                  style={{ left: x.at(reach.choosing.to), ...head }}
                />
              )}
            </div>
            <TimelinePlot
              {...plot}
              rangeRef={rangeRef}
              headHeight={headHeight}
              stateHeight={
                isFullHeight
                  ? Math.max(0, chartMinHeight - headHeight)
                  : STATE_ROWS * rowHeight
              }
              isScrollable={isScrollable}
              selected={selected}
              fills={fills}
            />
          </div>
          <div ref={durationsRef} className={styles.durations()}>
            <div className={styles.head()} style={head}>
              {hasRows && durationTitle !== undefined && (
                <div className={styles.durationTitle()}>{durationTitle}</div>
              )}
            </div>
            {isTrackShown && (
              <div className={styles.trackCell()} style={trackCell} />
            )}
            {hasRows && (
              <div className={styles.rows()} {...hoverProps}>
                {fills}
                <Durations
                  rows={rows}
                  rowHeight={rowHeight}
                  isSelectable={isSelectable}
                  onToggle={selection.toggle}
                  writer={writer}
                  styles={styles}
                />
              </div>
            )}
          </div>
        </div>
      </div>
      {children}
    </div>
  );
};
