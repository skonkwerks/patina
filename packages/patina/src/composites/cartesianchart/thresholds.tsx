import { dashArray } from '../../internal/chart/dash.js';
import type { ChartGeometry } from './geometry.js';
import type { SeriesModel } from './model.js';
import type { cartesianChartStyles } from './styles.js';

/** A threshold's width, thinner than a line's, so it reads as a reference, not data. */
export const THRESHOLD_WIDTH = 1.5;

type ThresholdsProps = Readonly<{
  geometry: ChartGeometry;
  /** The x and y thresholds shown. */
  thresholds: readonly SeriesModel[];
  width: number;
  height: number;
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
 * title at the start; an x threshold's beside its line, on the side time runs to. A label is laid
 * out in the direction time runs, the locale's, so its words keep their order.
 */
export const Thresholds = ({
  geometry,
  thresholds,
  width,
  height,
  opacityOf,
  formatY,
  thresholdText,
  styles,
}: ThresholdsProps) => {
  const { x, y } = geometry;
  const startX = x.at(x.domain[0]);
  const endX = x.at(x.domain[1]);
  const isReversed = endX < startX;
  return thresholds.map((series) => {
    const isAcross = series.kind === 'y-threshold';
    const scale = isAcross ? y : x;
    if (!scale.holds(series.value)) {
      return null;
    }
    const at = scale.at(series.value);
    const label = isAcross
      ? thresholdText(series.name, formatY(series.value))
      : series.name;
    return (
      <g key={series.key}>
        {/* The line gives way to a series that stands out; its name stays legible text. */}
        <line
          opacity={opacityOf(series)}
          x1={isAcross ? 0 : at}
          x2={isAcross ? width : at}
          y1={isAcross ? at : 0}
          y2={isAcross ? at : height}
          stroke={series.color}
          strokeWidth={THRESHOLD_WIDTH}
          strokeLinecap='round'
          strokeDasharray={dashArray(series.dash, THRESHOLD_WIDTH)}
        />
        {/* Laid out in the direction time runs, a y threshold's label ends at the plot's end
            and reaches back into it, and an x threshold's starts beside its line and reaches on,
            so neither passes the plot's edge. */}
        <text
          x={isAcross ? endX : at + (isReversed ? -4 : 4)}
          y={isAcross ? at - 4 : 12}
          direction={isReversed ? 'rtl' : 'ltr'}
          textAnchor={isAcross ? 'end' : 'start'}
          className={styles.thresholdLabel()}
        >
          {label}
        </text>
      </g>
    );
  });
};
