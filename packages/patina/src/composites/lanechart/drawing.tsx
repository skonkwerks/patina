'use client';

import { type ReactNode, useRef, useState } from 'react';

import { useVisibleSpan } from '../cartesianchart/scrollspan.js';
import { XAxisLabels } from '../cartesianchart/xaxislabels.js';
import { Gutter } from './gutter.js';
import type { LaneModel } from './model.js';
import { LanePlotArea, type LanePlotAreaProps } from './plotarea.js';

type LaneDrawingProps = Omit<
  LanePlotAreaProps,
  'sizeStyle' | 'span' | 'isScrollable' | 'tooltipLayer'
> &
  Readonly<{
    height: number;
    /** The least the plot takes of its container's height. */
    leastHeight: number;
    isFullHeight: boolean;
    chartMinWidth: number | undefined;
    isRightToLeft: boolean;
    xTitle: string | undefined;
    formatTick: (x: number) => string;
    widest: ReadonlyMap<LaneModel, string>;
    /** What lies over the drawing, in its box: the table view. */
    children: ReactNode;
  }>;

/** The drawing: the lanes' names, the plot beside them, and time along its foot. */
export const LaneDrawing = ({
  height,
  leastHeight,
  isFullHeight,
  chartMinWidth,
  isRightToLeft,
  xTitle,
  formatTick,
  widest,
  children,
  ...plot
}: LaneDrawingProps) => {
  const { plotRef, view, geometry, shown, cursor, styles } = plot;
  const frameRef = useRef<HTMLDivElement>(null);
  const axisRef = useRef<HTMLDivElement>(null);
  const [tooltipLayer, setTooltipLayer] = useState<HTMLDivElement | null>(null);
  const isScrollable = chartMinWidth !== undefined;
  const { span, box, onScroll } = useVisibleSpan(
    frameRef,
    axisRef,
    plotRef,
    isScrollable,
    isRightToLeft,
    geometry.width,
  );
  const hasLanes = view.hasData && !view.isAllHidden;
  return (
    <div className={styles.drawing({ isFullHeight })}>
      <div className={styles.frameBox({ isFullHeight })}>
        <div
          ref={frameRef}
          onScroll={onScroll}
          className={styles.frame({ isFullHeight })}
        >
          {/* It stands before the plot does, so its width is known as the plot is measured. */}
          <div ref={axisRef} className={styles.sideAxis()}>
            {hasLanes && (
              <Gutter
                lanes={shown.lanes}
                geometry={geometry}
                atCursor={
                  cursor.cursor === null
                    ? undefined
                    : plot.valuesAt(cursor.cursor)
                }
                widest={widest}
                writer={plot.writer}
                styles={styles}
              />
            )}
          </div>
          <LanePlotArea
            {...plot}
            sizeStyle={
              isFullHeight
                ? { minHeight: leastHeight, minWidth: chartMinWidth }
                : { height, minWidth: chartMinWidth }
            }
            span={span}
            isScrollable={isScrollable}
            tooltipLayer={tooltipLayer}
          />
          {view.isDrawn ? (
            <XAxisLabels
              scale={geometry.x}
              ticks={geometry.xTicks}
              format={formatTick}
              width={geometry.width}
              styles={styles}
            />
          ) : (
            <div className={styles.xLabels()} />
          )}
        </div>
        {box !== undefined && (
          <div
            ref={setTooltipLayer}
            className={styles.tooltipLayer()}
            style={box}
          />
        )}
      </div>
      {xTitle !== undefined && <div className={styles.xTitle()}>{xTitle}</div>}
      {children}
    </div>
  );
};
