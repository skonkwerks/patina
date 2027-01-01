'use client';

import { type ReactNode, useRef, useState } from 'react';

import { PlotArea, type PlotAreaProps } from './plotarea.js';
import { useVisibleSpan } from './scrollspan.js';
import type { CartesianChartProps } from './types.js';
import { XAxisLabels } from './xaxislabels.js';
import { YAxisLabels } from './yaxislabels.js';

type ChartDrawingProps = Omit<
  PlotAreaProps,
  'sizeStyle' | 'span' | 'isScrollable' | 'tooltipLayer'
> &
  Readonly<{
    xTitle: string | undefined;
    yTitle: string | undefined;
    titlePlacement: NonNullable<
      CartesianChartProps['verticalAxisTitlePlacement']
    >;
    isFullHeight: boolean;
    chartMinHeight: number;
    chartMinWidth: number | undefined;
    /** What lies over the drawing, in its box: the table view. */
    children: ReactNode;
  }>;

/**
 * The drawing: the plot between its axes' labels, with their titles: y up the side and x along the
 * foot, or swapped when inverted. A plot with a least width scrolls sideways past its side axis.
 */
export const ChartDrawing = ({
  xTitle,
  yTitle,
  titlePlacement,
  isFullHeight,
  chartMinHeight,
  chartMinWidth,
  children,
  ...plot
}: ChartDrawingProps) => {
  const { plotRef, view, geometry, formatters, width, height, styles } = plot;
  const frameRef = useRef<HTMLDivElement>(null);
  const axisRef = useRef<HTMLDivElement>(null);
  const isScrollable = chartMinWidth !== undefined;
  const [tooltipLayer, setTooltipLayer] = useState<HTMLDivElement | null>(null);
  const { span, box, onScroll } = useVisibleSpan(
    frameRef,
    axisRef,
    plotRef,
    isScrollable,
    plot.isRightToLeft,
    width,
  );
  const xLine = {
    title: xTitle,
    scale: geometry.x,
    ticks: geometry.xTicks,
    format: formatters.xTick,
  };
  const yLine = {
    title: yTitle,
    scale: geometry.y,
    ticks: geometry.yTicks,
    format: formatters.yTick,
  };
  const [side, foot] = geometry.isInverted ? [xLine, yLine] : [yLine, xLine];
  const isTitleTurned = titlePlacement === 'side';
  return (
    <div className={styles.drawing({ isFullHeight })}>
      {side.title !== undefined && !isTitleTurned && (
        <div className={styles.yTitle()}>{side.title}</div>
      )}
      <div className={styles.sideTitled({ isFullHeight })}>
        {side.title !== undefined && isTitleTurned && (
          <div className={styles.sideTitle()}>{side.title}</div>
        )}
        <div className={styles.frameBox({ isFullHeight })}>
          <div
            ref={frameRef}
            onScroll={onScroll}
            className={styles.frame({ isFullHeight })}
          >
            {/* It stands before the labels do, so their width is measured as they come. */}
            <div ref={axisRef} className={styles.sideAxis()}>
              {view.isDrawn && (
                <YAxisLabels
                  scale={side.scale}
                  ticks={side.ticks}
                  format={side.format}
                  height={height}
                  styles={styles}
                />
              )}
            </div>
            <PlotArea
              {...plot}
              sizeStyle={
                isFullHeight
                  ? { minHeight: chartMinHeight, minWidth: chartMinWidth }
                  : { height, minWidth: chartMinWidth }
              }
              span={span}
              isScrollable={isScrollable}
              tooltipLayer={tooltipLayer}
            />
            {view.isDrawn ? (
              <XAxisLabels
                scale={foot.scale}
                ticks={foot.ticks}
                format={foot.format}
                width={width}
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
      </div>
      {foot.title !== undefined && (
        <div className={styles.xTitle()}>{foot.title}</div>
      )}
      {children}
    </div>
  );
};
