/** The size of a pane: a number of pixels, or a percentage of the split panes' own. */
export type SplitPaneSize = number | `${number}%`;

/** The size in pixels, where the split panes are `total` pixels wide or tall. */
export const pixelsOf = (size: SplitPaneSize, total: number) =>
  typeof size === 'number' ? size : (Number.parseFloat(size) / 100) * total;

/** `pixels` in the unit of `like`, so a pane given a percentage keeps one. */
export const sizeLike = (
  like: SplitPaneSize,
  pixels: number,
  total: number,
): SplitPaneSize =>
  typeof like === 'number'
    ? Math.round(pixels)
    : `${Math.round((pixels / total) * 10_000) / 100}%`;

/** A pane's limits, in pixels. */
export type PaneLimits = Readonly<{
  min: number;
  max: number;
  isCollapsible: boolean;
}>;

/** A pane as it stands on the page: its limits, and its size in pixels, 0 when collapsed. */
export type MeasuredPane = PaneLimits &
  Readonly<{ size: number; isCollapsed: boolean }>;

const clamp = (value: number, { min, max }: Pick<PaneLimits, 'min' | 'max'>) =>
  Math.min(Math.max(value, min), max);

/** Where a divider can stand between two panes of `pair` pixels, as the size of the first. */
export const dividerRange = (
  before: PaneLimits,
  after: PaneLimits,
  pair: number,
) => ({
  min: Math.max(before.min, pair - after.max),
  max: Math.min(before.max, pair - after.min),
});

/** What moving a divider asks for. */
type Resized = Readonly<{
  /** The panes' sizes in pixels, all of them expanded as asked; a collapse leaves them at a minimum. */
  sizes: readonly number[];
  /** The pane that is to collapse or expand, by its index. */
  change?: Readonly<{ index: number; isCollapsed: boolean }>;
}>;

/**
 * Expands the pane at `index` to `wanted` pixels, with room from the other panes in the order given,
 * each down to its minimum. Null where they have too little for its own minimum.
 */
const expand = (
  panes: readonly MeasuredPane[],
  index: number,
  wanted: number,
  givers: readonly number[],
): Resized | null => {
  const pane = panes[index];
  if (pane === undefined) {
    return null;
  }
  const spare = (at: number) => {
    const giver = panes[at];
    return giver === undefined || giver.isCollapsed
      ? 0
      : Math.max(giver.size - giver.min, 0);
  };
  const room = givers.reduce((sum, at) => sum + spare(at), 0);
  if (room < pane.min) {
    return null;
  }
  const size = Math.min(clamp(wanted, pane), room);
  const sizes = panes.map((each) => each.size);
  sizes[index] = size;
  let needed = size;
  for (const at of givers) {
    const given = Math.min(spare(at), needed);
    sizes[at] = (sizes[at] ?? 0) - given;
    needed -= given;
  }
  return { sizes, change: { index, isCollapsed: false } };
};

/**
 * Moves the divider before the pane at `index`, so that the pane before it is `wanted` pixels, as
 * near as the limits of the two allow. A collapsible pane collapses at half its minimum size or
 * less, and expands beyond it. Null where nothing can move.
 */
export const moveDivider = (
  panes: readonly MeasuredPane[],
  index: number,
  wanted: number,
): Resized | null => {
  const before = panes[index - 1];
  const after = panes[index];
  if (before === undefined || after === undefined) {
    return null;
  }
  const pair = before.size + after.size;
  const indexes = [...panes.keys()];
  const earlier = indexes.slice(0, index).reverse();
  const later = indexes.slice(index);
  if (before.isCollapsed && wanted > before.min / 2) {
    return expand(panes, index - 1, wanted, [...later, ...earlier.slice(1)]);
  }
  if (after.isCollapsed && pair - wanted > after.min / 2) {
    return expand(panes, index, pair - wanted, [...earlier, ...later.slice(1)]);
  }
  if (before.isCollapsed || after.isCollapsed) {
    return null;
  }
  const range = dividerRange(before, after, pair);
  if (range.min > range.max) {
    return null;
  }
  const size = clamp(wanted, range);
  const sizes = panes.map((each) => each.size);
  sizes[index - 1] = size;
  sizes[index] = pair - size;
  if (before.isCollapsible && wanted <= before.min / 2) {
    return { sizes, change: { index: index - 1, isCollapsed: true } };
  }
  if (after.isCollapsible && pair - wanted <= after.min / 2) {
    return { sizes, change: { index, isCollapsed: true } };
  }
  return { sizes };
};
