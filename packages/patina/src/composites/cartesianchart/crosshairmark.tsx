import { zoneAt } from '../../internal/chart/zones.js';
import type { ChartGeometry } from './geometry.js';
import { DIMMED, DOT_RADIUS, RING_WIDTH } from './marks.js';
import type { SeriesModel } from './model.js';
import type { cartesianChartStyles } from './styles.js';

type CrosshairMarkProps = Readonly<{
  geometry: ChartGeometry;
  /** The series shown, in their order. */
  shown: readonly SeriesModel[];
  width: number;
  height: number;
  /** The legend key of the series that stands out, which the others' dots make way for. */
  highlighted: string | undefined;
  /** The x value the crosshair stands at, if any. */
  crosshair: number | undefined;
  styles: ReturnType<typeof cartesianChartStyles>;
}>;

/** A dot's color at a point: its zone's, where the series has zones, as the line through it. */
const colorAt = (series: SeriesModel, x: number, y: number) => {
  const zone = zoneAt(
    series.zones.map((each) => ({
      ...(each.value === undefined ? {} : { value: each.value }),
      style: each,
    })),
    series.zoneAxis === 'x' ? x : y,
  );
  return zone?.color ?? series.color;
};

/**
 * The crosshair over the plot: a hairline up it where the crosshair stands, and a ringed dot on
 * each line and area there. It is its own SVG over the plot's, so a move redraws it alone. Hidden
 * from assistive technology, as the plot is.
 */
export const CrosshairMark = ({
  geometry,
  shown,
  width,
  height,
  highlighted,
  crosshair,
  styles,
}: CrosshairMarkProps) => {
  if (crosshair === undefined) {
    return null;
  }
  const { x, y } = geometry;
  const at = x.at(crosshair);
  return (
    <svg
      aria-hidden
      width={width}
      height={height}
      className={styles.crosshairLayer()}
    >
      <line
        x1={Math.round(at) + 0.5}
        x2={Math.round(at) + 0.5}
        y1={0}
        y2={height}
        className={styles.crosshair()}
      />
      {shown.map((series) => {
        const point =
          series.kind === 'line' || series.kind === 'area'
            ? series.points.find((each) => each.x === crosshair)
            : undefined;
        if (point === undefined || point.y === null || !y.holds(point.y)) {
          return null;
        }
        return (
          <circle
            key={series.key}
            cx={at}
            cy={y.at(point.y)}
            r={DOT_RADIUS + RING_WIDTH / 2}
            fill={colorAt(series, crosshair, point.y)}
            strokeWidth={RING_WIDTH}
            opacity={
              highlighted === undefined || highlighted === series.legendKey
                ? 1
                : DIMMED
            }
            className={styles.ring()}
          />
        );
      })}
    </svg>
  );
};
