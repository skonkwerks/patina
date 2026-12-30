import type { Placement } from 'react-aria';

import { hasSlice, type SegmentModel, totalOf } from './model.js';

/** A full turn, in radians. Angles run clockwise from the top. */
const TURN = 2 * Math.PI;
/** Cloudscape's proportions: the ring's diameter of the plot's smaller side, and its hole's. */
const RING_SIZE = 0.6;
const HOLE_SIZE = 0.8;
/** The gap between two slices, and the least arc seen of one, in pixels. */
export const GAP = 2;
const LEAST_ARC = 3;
/** How far a label stands from the ring, clear of the mark on the slice pointed at. */
const LABEL_GAP = 12;

/** Where the ring stands in the plot, in pixels; a pie's hole is 0. */
export type Ring = Readonly<{
  x: number;
  y: number;
  radius: number;
  hole: number;
}>;

export const ringIn = (
  width: number,
  height: number,
  type: 'pie' | 'donut',
): Ring => {
  const radius = (Math.min(width, height) * RING_SIZE) / 2;
  return {
    x: width / 2,
    y: height / 2,
    radius,
    hole: type === 'donut' ? radius * HOLE_SIZE : 0,
  };
};

/** A segment's slice: the angles it runs between, and whether it is drawn at the least size. */
export type Slice = Readonly<{
  segment: SegmentModel & Readonly<{ value: number }>;
  start: number;
  end: number;
  isLeast: boolean;
}>;

/**
 * The slices, clockwise from the top in the segments' order, each as wide as its share. A slice too
 * thin to see takes the least angle that shows 3px of arc between its gaps, at the hole's edge or,
 * in a pie, half way out, and the largest gives it up. Where the largest has not enough to give,
 * every slice takes the least angle and shares out the rest.
 */
export const slicesOf = (
  shown: readonly SegmentModel[],
  { radius, hole }: Ring,
): readonly Slice[] => {
  const segments = shown.filter(hasSlice);
  const total = totalOf(segments);
  const least = Math.min(
    (GAP + LEAST_ARC) / (hole > 0 ? hole : radius / 2),
    TURN / Math.max(1, segments.length),
  );
  const own = segments.map(({ value }) => (value / total) * TURN);
  const lacking = own.reduce(
    (sum, angle) => sum + Math.max(0, least - angle),
    0,
  );
  const largest = own.indexOf(Math.max(...own));
  const canGive = (own[largest] ?? 0) - lacking >= least;
  const angles = own.map((angle, index) => {
    if (!canGive) {
      return least + (angle / TURN) * (TURN - least * segments.length);
    }
    return index === largest ? angle - lacking : Math.max(least, angle);
  });
  let from = 0;
  return segments.map((segment, index) => {
    const start = from;
    from += angles[index] ?? 0;
    return {
      segment,
      start,
      end: from,
      isLeast: segments.length > 1 && (own[index] ?? 0) < least,
    };
  });
};

const middleOf = ({ start, end }: Slice) => (start + end) / 2;

/** Whether a slice's middle is on the right half of the ring, and on its upper half. */
export const sideOf = (slice: Slice) => {
  const middle = middleOf(slice);
  return { isRight: Math.sin(middle) >= 0, isUpper: Math.cos(middle) > 0 };
};

/** The side of its slice a tooltip opens on: away from the ring's center. */
export const tooltipPlacement = (slice: Slice): Placement => {
  const { isRight, isUpper } = sideOf(slice);
  return `${isRight ? 'right' : 'left'} ${isUpper ? 'bottom' : 'top'}`;
};

/** The point beside a slice's middle, `gap` pixels out from the ring. */
export const besideSlice = (slice: Slice, ring: Ring, gap = 0) => {
  const middle = middleOf(slice);
  const out = ring.radius + gap;
  return {
    x: ring.x + out * Math.sin(middle),
    y: ring.y - out * Math.cos(middle),
  };
};

/** The slice at a place in the plot, if one is there. */
export const sliceAt = (
  slices: readonly Slice[],
  ring: Ring,
  x: number,
  y: number,
) => {
  const [right, down] = [x - ring.x, y - ring.y];
  const out = Math.hypot(right, down);
  if (out > ring.radius || out < ring.hole) {
    return undefined;
  }
  const angle = (Math.atan2(right, -down) + TURN) % TURN;
  return slices.find(({ start, end }) => angle >= start && angle < end);
};

type Size = Readonly<{ width: number; height: number }>;
export type LabelPlace = Readonly<{ left: number; top: number }>;

/**
 * Where each label stands beside its slice: right of the ring for a slice on its right half, left
 * for one on its left, above its point at the top and under it at the foot, so it keeps clear of
 * the ring. The largest slices' labels are placed first; one that would leave the plot or overlap
 * another is not drawn (`null`). A label not measured yet has no place.
 */
export const placeLabels = (
  labelled: readonly Slice[],
  sizes: ReadonlyMap<string, Size>,
  ring: Ring,
  plot: Size,
): ReadonlyMap<string, LabelPlace | null> => {
  const places = new Map<string, LabelPlace | null>();
  const taken: (LabelPlace & Size)[] = [];
  const bySize = [...labelled].sort(
    (a, b) => b.segment.value - a.segment.value,
  );
  for (const slice of bySize) {
    const { key } = slice.segment;
    const size = sizes.get(key);
    if (size !== undefined) {
      const point = besideSlice(slice, ring, LABEL_GAP);
      const left = sideOf(slice).isRight ? point.x : point.x - size.width;
      const top = point.y - (size.height * (1 + Math.cos(middleOf(slice)))) / 2;
      const fits =
        left >= 0 &&
        top >= 0 &&
        left + size.width <= plot.width &&
        top + size.height <= plot.height &&
        taken.every(
          (other) =>
            left >= other.left + other.width ||
            other.left >= left + size.width ||
            top >= other.top + other.height ||
            other.top >= top + size.height,
        );
      places.set(key, fits ? { left, top } : null);
      if (fits) {
        taken.push({ left, top, ...size });
      }
    }
  }
  return places;
};
