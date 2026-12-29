import type { SeriesModel } from './model.js';
import { placedPoints } from './stack.js';
import { isInZoom, lineValuesIn, type ZoomSpan } from './zoomspan.js';

/** The kinds drawn from point to point, so on past the ends of a zoomed stretch. */
const JOINED_KINDS: readonly SeriesModel['kind'][] = ['line', 'area', 'range'];

/**
 * Every value the y axis must show for the series drawn: where their points stand in the stretch in
 * view, and where a line or a band crosses its ends.
 */
export const shownValues = (
  drawn: readonly SeriesModel[],
  zoom: ZoomSpan | undefined,
): readonly (number | null)[] =>
  drawn.flatMap((series) => {
    const points = placedPoints(series);
    const ends = series.placedRange ?? series.range;
    if (JOINED_KINDS.includes(series.kind)) {
      return [
        ...lineValuesIn(points, zoom),
        ...lineValuesIn(
          ends.map(({ x, low }) => ({ x, y: low })),
          zoom,
        ),
        ...lineValuesIn(
          ends.map(({ x, high }) => ({ x, y: high })),
          zoom,
        ),
      ];
    }
    return [
      ...points.filter(({ x }) => isInZoom(zoom, x)).map(({ y }) => y),
      ...ends
        .filter(({ x }) => isInZoom(zoom, x))
        .flatMap(({ low, high }) => [low, high]),
    ];
  });
