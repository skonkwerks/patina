/**
 * The zoomable picture's arithmetic, kept apart from the component so it can be checked on its
 * own. A scale is the picture's shown size over its own size in pixels: 1 is the actual size.
 */

/** The largest scale: four times the actual size. */
export const MAX_SCALE = 4;

/** How much one zoom step enlarges or reduces the picture. */
const STEP = 1.5;

/** Two scales this close are the same step, so a step never lands a hair beside another. */
const SAME = 0.001;

/**
 * The scale at which the whole picture fits the room, never more than the actual size: a picture
 * smaller than its room is shown at its own size, not enlarged past it. A room with no width or no
 * height (not measured yet, or in a box with no set height) fits at the actual size.
 */
export const fitScale = (
  room: Readonly<{ width: number; height: number }>,
  picture: Readonly<{ width: number; height: number }>,
): number => {
  if (
    picture.width <= 0 ||
    picture.height <= 0 ||
    room.width <= 0 ||
    room.height <= 0
  ) {
    return 1;
  }
  return Math.min(room.width / picture.width, room.height / picture.height, 1);
};

/**
 * The scales a zoom control steps through, from the fitted scale up: the fitted scale, then each
 * step up to the actual size, which is always one of them, then each step up to the largest.
 */
export const zoomSteps = (fitted: number): number[] => {
  // A scale of 0 or less would never step up to the actual size; such a fit is the actual size.
  const fit = fitted > 0 ? fitted : 1;
  const steps = [fit];
  let scale = fit * STEP;
  while (scale < 1 - SAME) {
    steps.push(scale);
    scale *= STEP;
  }
  if (Math.abs(fit - 1) > SAME) {
    steps.push(1);
  }
  scale = STEP;
  while (scale < MAX_SCALE - SAME) {
    steps.push(scale);
    scale *= STEP;
  }
  steps.push(MAX_SCALE);
  return steps;
};

/** The next step in from `scale`, or the largest when it is already there. */
export const zoomedIn = (scale: number, fit: number): number =>
  zoomSteps(fit).find((step) => step > scale + SAME) ?? MAX_SCALE;

/** The next step out from `scale`, or the fitted scale when it is already there. */
export const zoomedOut = (scale: number, fit: number): number =>
  zoomSteps(fit)
    .reverse()
    .find((step) => step < scale - SAME) ?? fit;

/** A scale kept between the fitted one and the largest, as a wheel or a pinch gives it. */
export const clampScale = (scale: number, fit: number): number =>
  Math.min(Math.max(scale, fit), MAX_SCALE);

/** Whether `scale` is the actual size, within the tolerance the steps share. */
export const isActualSize = (scale: number): boolean =>
  Math.abs(scale - 1) <= SAME;

/** Whether `scale` is the fitted one: the picture is not zoomed in. */
export const isFitted = (scale: number, fit: number): boolean =>
  scale <= fit + SAME;

/**
 * Where the room scrolls to after the picture's scale changes, along one axis, so the point of the
 * picture at `anchor` in the room (the pointer, or the room's middle) stays at it. `offset` is how
 * far the picture stands from the room's start where it is smaller than the room, and centered.
 */
export const anchoredScroll = (
  axis: Readonly<{
    scroll: number;
    anchor: number;
    offsetBefore: number;
    offsetAfter: number;
    scaleBefore: number;
    scaleAfter: number;
  }>,
): number => {
  const point =
    (axis.scroll + axis.anchor - axis.offsetBefore) / axis.scaleBefore;
  return Math.max(point * axis.scaleAfter + axis.offsetAfter - axis.anchor, 0);
};

/**
 * How far a picture `size` wide stands from the start of a room `room` wide: centered when smaller.
 */
export const centeredOffset = (room: number, size: number): number =>
  Math.max((room - size) / 2, 0);

/**
 * The point of a picture `length` long at the middle of a room `room` long, along one axis, as a
 * share of the picture (0 at its start, 1 at its end), when the room is scrolled by `scroll`, kept
 * to the scroll it can have. A share holds for a room of another size and a picture of another
 * size, so two pictures shown side by side can show the same point. A centered picture, smaller
 * than its room, has its middle there: one half.
 */
export const centerAt = (
  scroll: number,
  room: number,
  length: number,
): number => {
  if (length <= 0) {
    return 0.5;
  }
  const kept = Math.min(Math.max(scroll, 0), Math.max(length - room, 0));
  return (kept + room / 2 - centeredOffset(room, length)) / length;
};

/**
 * Where a room `room` long scrolls to, along one axis, so the point of a picture `length` long at
 * `center` (a share of it, as `centerAt` gives) is at the room's middle, or as near it as the
 * picture reaches: a room never scrolls past either end.
 */
export const scrollFor = (
  center: number,
  room: number,
  length: number,
): number =>
  Math.min(
    Math.max(center * length + centeredOffset(room, length) - room / 2, 0),
    Math.max(length - room, 0),
  );

/**
 * The center of a view shared by pictures with offsets after a zoom, along one axis: the point under
 * `anchor` (the pointer) stays there, for a picture that shows `center` and its own `offset`, and
 * with no anchor the center stays. It is not kept to what this picture's room can show, which
 * another picture's may, so zooming out and in again brings every picture back to where it was.
 */
export const zoomedCenter = (
  axis: Readonly<{
    center: number;
    offset: number;
    anchor: number | undefined;
    room: number;
    lengthBefore: number;
    lengthAfter: number;
  }>,
): number => {
  if (axis.anchor === undefined) {
    return axis.center;
  }
  const own =
    axis.center +
    axis.offset +
    (axis.anchor - axis.room / 2) *
      (1 / axis.lengthBefore - 1 / axis.lengthAfter);
  return Math.min(Math.max(own, 0), 1) - axis.offset;
};

/**
 * Whether a picture shown at `scale` shows more pixels than the fitted picture has, so the larger
 * one is wanted: its width at that scale is past the fitted picture's own.
 */
export const wantsFullSize = (
  scale: number,
  width: number,
  fittedNaturalWidth: number | undefined,
): boolean =>
  fittedNaturalWidth !== undefined && scale * width > fittedNaturalWidth + 0.5;
