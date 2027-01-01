'use client';

import { arc } from 'd3-shape';

import { DIMMED } from '../cartesianchart/marks.js';
import { GAP, type Ring as RingPlace, type Slice } from './geometry.js';
import type { pieChartStyles } from './styles.js';
import type { SegmentWriter } from './words.js';

/** The mark on the slice pointed at: how far out from the ring it runs, and how thick. */
const MARK_GAP = 3;
const MARK_WIDTH = 3;

type RingProps = Readonly<{
  slices: readonly Slice[];
  ring: RingPlace;
  width: number;
  height: number;
  active: Slice | undefined;
  /** The segment the reader points at in the legend, which the others make way for. */
  highlighted: string | undefined;
  writer: SegmentWriter;
  styles: ReturnType<typeof pieChartStyles>;
}>;

/**
 * The slices, drawn in SVG, each a picture named by its segment, its value and its percentage. The
 * gap between two is a line in the layer's color along their edges. The one pointed at carries an
 * arc outside it.
 */
export const Ring = ({
  slices,
  ring,
  width,
  height,
  active,
  highlighted,
  writer,
  styles,
}: RingProps) => {
  // A segment with no slice has nothing to stand out with, so pointing at it dims nothing.
  const isDimming = slices.some(({ segment }) => segment.key === highlighted);
  const path = (slice: Slice, inner: number, outer: number) =>
    arc<Slice>()
      .innerRadius(inner)
      .outerRadius(outer)
      .startAngle(slice.start)
      .endAngle(slice.end)(slice) ?? undefined;
  return (
    <svg width={width} height={height} className={styles.pie()}>
      <g transform={`translate(${String(ring.x)},${String(ring.y)})`}>
        {slices.map((slice) => {
          const { segment } = slice;
          return (
            <path
              key={segment.key}
              role='img'
              aria-roledescription={writer.words.segmentRoleDescription}
              aria-label={[
                segment.name,
                writer.value(segment),
                writer.share(segment),
              ].join(' ')}
              d={path(slice, ring.hole, ring.radius)}
              fill={segment.color}
              fillOpacity={
                isDimming && highlighted !== segment.key ? DIMMED : 1
              }
              strokeWidth={GAP}
              className={styles.slice()}
            />
          );
        })}
        {active !== undefined && (
          <path
            aria-hidden
            d={path(
              active,
              ring.radius + MARK_GAP,
              ring.radius + MARK_GAP + MARK_WIDTH,
            )}
            className={styles.sliceMark()}
          />
        )}
      </g>
    </svg>
  );
};
