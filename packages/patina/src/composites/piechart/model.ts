import { PALETTE_SIZE } from '../cartesianchart/model.js';
import type { PieChartSegment, PieChartSegmentProps } from './types.js';

/** A segment as the chart draws it. */
export type SegmentModel = Readonly<{
  /** Its own within the chart, even where two segments have the same id. */
  key: string;
  /** What `visibleSegments` names it by. */
  id: string;
  /** The app's `id`, if it gave one. */
  givenId: string | undefined;
  name: string;
  /** `null` for no data, a value that is no number included. */
  value: number | null;
  color: string;
}>;

/** The series' segments, and what the app should fix in them. */
export type SegmentModels = Readonly<{
  segments: readonly SegmentModel[];
  warnings: readonly string[];
}>;

/**
 * The segments as the chart draws them. The palette's colors go in order to the segments without
 * one of their own, so hiding a segment repaints none; past its last color a segment takes the
 * text's, since a color used twice would name two segments alike.
 */
export const toSegments = (data: readonly PieChartSegment[]): SegmentModels => {
  const seen = new Map<string, number>();
  const repeated = new Set<string>();
  let slot = 0;
  const segments = data.map((segment): SegmentModel => {
    const id = segment.id ?? segment.name;
    const count = (seen.get(id) ?? 0) + 1;
    seen.set(id, count);
    if (count > 1) {
      repeated.add(id);
    }
    if (segment.color === undefined) {
      slot += 1;
    }
    return {
      // A count of its own part keeps a repeat's key apart from any id.
      key: JSON.stringify([id, count]),
      id,
      givenId: segment.id,
      name: segment.name,
      value:
        segment.y !== null && Number.isFinite(segment.y) ? segment.y : null,
      color:
        segment.color ??
        (slot <= PALETTE_SIZE
          ? `var(--patina-clr-chart-${String(slot)})`
          : 'currentColor'),
    };
  });
  const warnings = [...repeated].map(
    (id) =>
      `PieChart has more than one segment with the id "${id}": they show and hide together. Give each its own id.`,
  );
  if (slot > PALETTE_SIZE) {
    warnings.push(
      `PieChart has ${String(slot)} segments without a color, and the palette has ${String(PALETTE_SIZE)}. Give them colors, or draw fewer segments.`,
    );
  }
  return { segments, warnings };
};

/** Whether a segment has a slice: a value above zero. */
export const hasSlice = (
  segment: SegmentModel,
): segment is SegmentModel & Readonly<{ value: number }> =>
  segment.value !== null && segment.value > 0;

/** The sum of the segments' slices. */
export const totalOf = (segments: readonly SegmentModel[]) =>
  segments.filter(hasSlice).reduce((sum, { value }) => sum + value, 0);

/** A segment as the app's functions are given it. */
export const segmentPropsOf = (
  { givenId, name, value }: SegmentModel,
  totalValue: number,
): PieChartSegmentProps => ({
  ...(givenId === undefined ? undefined : { segmentId: givenId }),
  segmentName: name,
  segmentValue: value ?? 0,
  totalValue,
});
