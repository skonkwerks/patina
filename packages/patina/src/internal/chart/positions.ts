/**
 * Every x value the series stand at, once each and in order: the places the crosshair stops at,
 * under the pointer and with the arrow keys.
 */
export const crosshairPositions = (xs: Iterable<number>): readonly number[] =>
  [...new Set(xs)].filter(Number.isFinite).sort((a, b) => a - b);

/**
 * The index of the position nearest a value, such as the one under the pointer; `-1` with no
 * positions. Halfway between two, the later wins.
 */
export const nearestPosition = (
  positions: readonly number[],
  value: number,
) => {
  if (positions.length === 0) {
    return -1;
  }
  let low = 0;
  let high = positions.length - 1;
  while (low < high) {
    const middle = Math.floor((low + high) / 2);
    const at = positions[middle];
    if (at !== undefined && at < value) {
      low = middle + 1;
    } else {
      high = middle;
    }
  }
  const after = positions[low];
  const before = positions[low - 1];
  if (
    before !== undefined &&
    after !== undefined &&
    value - before < after - value
  ) {
    return low - 1;
  }
  return low;
};

/** The keys that move the crosshair, as React Aria names them. */
export type CrosshairKey =
  'ArrowLeft' | 'ArrowRight' | 'Home' | 'End' | 'PageUp' | 'PageDown';

/**
 * Where a key moves the crosshair, from the position it stands at (`-1` when it stands at none, so
 * the first key lands on the first or last position): one position along with the arrows, to the
 * first or last with Home and End, and a tenth of the positions with Page Up and Page Down. When
 * time runs right to left, the arrows follow it, so the right arrow goes back in time. The move
 * stops at the ends.
 */
export const crosshairStep = (
  index: number,
  count: number,
  key: CrosshairKey,
  isRightToLeft = false,
) => {
  if (count === 0) {
    return -1;
  }
  const last = count - 1;
  const page = Math.max(1, Math.round(count / 10));
  const forward = isRightToLeft ? 'ArrowLeft' : 'ArrowRight';
  if (index < 0) {
    return key === 'End' || key === (isRightToLeft ? 'ArrowRight' : 'ArrowLeft')
      ? last
      : 0;
  }
  const next = (() => {
    switch (key) {
      case 'Home':
        return 0;
      case 'End':
        return last;
      case 'PageUp':
        return index - page;
      case 'PageDown':
        return index + page;
      default:
        return key === forward ? index + 1 : index - 1;
    }
  })();
  return Math.min(last, Math.max(0, next));
};
