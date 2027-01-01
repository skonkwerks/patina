'use client';

import { dashArray } from '../../internal/chart/dash.js';
import { type ChartGeometry, INVERT } from './geometry.js';
import type { SeriesModel } from './model.js';
import type { cartesianChartStyles } from './styles.js';

/** A threshold's width, thinner than a line's, so it reads as a reference, not data. */
export const THRESHOLD_WIDTH = 1.5;

type ThresholdsProps = Readonly<{
  geometry: ChartGeometry;
  /** The x and y thresholds shown. */
  thresholds: readonly SeriesModel[];
  opacityOf: (series: SeriesModel) => number;
  formatY: (value: number) => string;
  /** A y threshold's label, its name and its value (`Messages.chart.thresholdText`). */
  thresholdText: (name: string, value: string) => string;
  styles: ReturnType<typeof cartesianChartStyles>;
}>;

/**
 * The thresholds: a line across the plot at a y value or up it at an x, dashed in the layer's
 * quieter text color unless the threshold has its own `color` and `dashStyle`, and named at its
 * end in the text's color, a y threshold with its value ("Target 800 ms"). A y threshold's name
 * stands where time ends, the right or the left when it runs right to left, away from the y axis'
 * title at the start; an x threshold's beside its line, on the side with more room. A label is laid
 * out in the direction time runs, the locale's, so its words keep their order.
 */
export const Thresholds = ({
  geometry,
  thresholds,
  opacityOf,
  formatY,
  thresholdText,
  styles,
}: ThresholdsProps) => {
  const { isInverted, along, across, x, y } = geometry;
  // The axis along the chart's foot, whose far end is where the page's text ends.
  const foot = isInverted ? y : x;
  const startX = foot.at(foot.domain[0]);
  const endX = foot.at(foot.domain[1]);
  const isReversed = endX < startX;
  return thresholds.map((series) => {
    const isAcross = series.kind === 'y-threshold';
    const scale = isAcross ? y : x;
    if (!scale.holds(series.value)) {
      return null;
    }
    const at = scale.at(series.value);
    // Whether the line lies level on the page, once an inverted chart has swapped its axes.
    const isLevel = isAcross !== isInverted;
    // An upright line's label stands on the side of it with more room.
    const isPastMiddle = Math.abs(at - startX) > Math.abs(endX - startX) / 2;
    const beside = isPastMiddle === isReversed ? 4 : -4;
    const label = isAcross
      ? thresholdText(series.name, formatY(series.value))
      : series.name;
    return (
      <g key={series.key}>
        {/* The line gives way to a series that stands out; its name stays legible text. */}
        <line
          opacity={opacityOf(series)}
          x1={isAcross ? 0 : at}
          x2={isAcross ? along : at}
          y1={isAcross ? at : 0}
          y2={isAcross ? at : across}
          stroke={series.color}
          strokeWidth={THRESHOLD_WIDTH}
          strokeLinecap='round'
          strokeDasharray={dashArray(series.dash, THRESHOLD_WIDTH)}
        />
        {/* Laid out in the direction the page reads, a level line's label ends at the plot's end
            and reaches back into it, and an upright one's stands on the roomier side of its line,
            so neither passes the plot's edge. */}
        <text
          // Swapped again, so the words stand as on any chart.
          transform={isInverted ? INVERT : undefined}
          x={isLevel ? endX : at + beside}
          y={isLevel ? at - 4 : 12}
          direction={isReversed ? 'rtl' : 'ltr'}
          textAnchor={isLevel || isPastMiddle ? 'end' : 'start'}
          className={styles.thresholdLabel()}
        >
          {label}
        </text>
      </g>
    );
  });
};
