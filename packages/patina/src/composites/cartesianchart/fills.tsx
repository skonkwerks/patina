import {
  areaPath,
  columnPlace,
  rangePath,
} from '../../internal/chart/paths.js';
import {
  AREA_OPACITY,
  columnPath,
  type MarksProps,
  RANGE_OPACITY,
  zoned,
} from './marks.js';

/** The fills, behind the thresholds and the lines: bands, then areas' washes, then columns. */
export const Fills = (props: MarksProps) => {
  const { geometry, drawn, opacityOf } = props;
  const { x, y, baseline, columns, slotWidth } = geometry;
  return (
    <>
      {drawn
        .filter((series) => series.kind === 'range')
        .map((series) => (
          <g key={series.key} opacity={opacityOf(series)}>
            {zoned(series, props, (color) => (
              <path
                d={rangePath(series.range, x, y, series.curve)}
                fill={color}
                fillOpacity={RANGE_OPACITY}
              />
            ))}
          </g>
        ))}
      {drawn
        .filter((series) => series.kind === 'area')
        .map((series) => (
          <g key={series.key} opacity={opacityOf(series)}>
            {zoned(series, props, (color) => (
              <path
                d={areaPath(series.points, x, y, baseline, series.curve)}
                fill={color}
                fillOpacity={AREA_OPACITY}
              />
            ))}
          </g>
        ))}
      {columns.map((series, index) => {
        const place = columnPlace(slotWidth, columns.length, index);
        return (
          <g key={series.key} opacity={opacityOf(series)}>
            {zoned(series, props, (color) =>
              series.points.map((point) =>
                point.y === null ||
                !y.holds(point.y) ||
                !x.holds(point.x) ? null : (
                  <path
                    key={point.x}
                    d={columnPath(
                      x.at(point.x) + place.offset,
                      place.width,
                      y.at(point.y),
                      baseline,
                    )}
                    fill={color}
                  />
                ),
              ),
            )}
          </g>
        );
      })}
    </>
  );
};
