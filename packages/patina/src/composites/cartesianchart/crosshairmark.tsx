import { zoneAt } from '../../internal/chart/zones.js';
import { type ChartGeometry, INVERT } from './geometry.js';
import { DIMMED, DOT_RADIUS, RING_WIDTH } from './marks.js';
import type { SeriesModel } from './model.js';
import { placedPoints } from './stack.js';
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

/** How far outside a scatter's or a bubble's mark the ring that picks it out stands. */
const HALO = 4;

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
 * The crosshair over the plot: a hairline across the x axis where the crosshair stands, a ringed dot
 * on each line and area there, and a ring around each point of a scatter or a bubble series. It is
 * its own SVG over the plot's, so a move redraws it alone. Hidden from assistive technology, as the
 * plot is.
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
  const { isInverted, across, x, y } = geometry;
  const at = x.at(crosshair);
  return (
    <svg
      aria-hidden
      width={width}
      height={height}
      className={styles.crosshairLayer()}
    >
      <g transform={isInverted ? INVERT : undefined}>
        <line
          x1={Math.round(at) + 0.5}
          x2={Math.round(at) + 0.5}
          y1={0}
          y2={across}
          className={styles.crosshair()}
        />
        {shown
          .filter(
            (series) => series.kind === 'scatter' || series.kind === 'bubble',
          )
          .flatMap((series) =>
            series.points.map((point, index) =>
              point.x === crosshair && point.y !== null && y.holds(point.y) ? (
                <circle
                  key={`${series.key}-${String(index)}`}
                  cx={at}
                  cy={y.at(point.y)}
                  r={
                    (series.kind === 'bubble'
                      ? geometry.radiusOf(series, point.size)
                      : DOT_RADIUS) + HALO
                  }
                  fill='none'
                  className={styles.crosshair()}
                />
              ) : null,
            ),
          )}
        {shown.map((series) => {
          const point =
            series.kind === 'line' || series.kind === 'area'
              ? // A stacked area also stands at x values it has no point of its own at.
                series.points.some((each) => each.x === crosshair)
                ? placedPoints(series).find((each) => each.x === crosshair)
                : undefined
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
      </g>
    </svg>
  );
};
