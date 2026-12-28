/*
 * An avatar's geometry, in its SVG's units: the avatar is 100 by 100, whatever its size on the
 * page.
 */

/** The corner radius of a rounded square. */
export const SQUARE_CORNER = 20;
/** The dot's radius: about a quarter of the avatar across. */
export const DOT_RADIUS = 12;
/** The gap a cutout leaves around what stands in it: the dot, or the avatar on top in a group. */
export const GAP = 5;
/**
 * How far along the next avatar in a group stands; the styles' `ms-[…*-0.35]` tucks it 35 under.
 */
export const GROUP_STEP = 65;

/**
 * How far in from the avatar's corner its edge passes at 45 degrees, where a dot sits on the
 * outline: half the width on a circle, the corner's radius on a square, times 1 - cos 45°.
 */
export const edgeInset = (isCircle: boolean) =>
  (isCircle ? 50 : SQUARE_CORNER) * (1 - Math.SQRT1_2);

/**
 * Where an avatar's text is centered across: the middle, or, under the avatar before it in a
 * group, the middle of the part that shows (from the cut's edge to the far side), so the initials
 * and the count stay whole. The cut stands toward the start: the left, or the right in a
 * right-to-left language.
 */
export const textCenterX = (isUnder: boolean, isRtl: boolean) => {
  if (!isUnder) {
    return 50;
  }
  const cutEdge = 100 - GROUP_STEP + GAP;
  const middle = (cutEdge + 100) / 2;
  return isRtl ? 100 - middle : middle;
};

/**
 * The text's size for its number of characters: smaller as it grows, and smaller again under the
 * avatar before it in a group, where it has only the part that shows.
 */
export const textSize = (characters: number, isUnder: boolean) => {
  const size =
    characters <= 1 ? 46 : characters === 2 ? 40 : characters === 3 ? 33 : 27;
  return isUnder ? Math.round(size * 0.85) : size;
};
