/*
 * For stories only; never built or shipped (`tsconfig.build.json` leaves out `*.testing.ts`).
 */

/**
 * A picture as an image source, as an application's photos are: a gradient from one color to
 * another, `width` by `height` (8 by 8 unless given, a square), so a story's tiles and strips
 * show real images without a file.
 */
export const gradientPicture = (
  [from, to]: readonly [string, string],
  [width, height]: readonly [number, number] = [8, 8],
) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${String(width)} ${String(height)}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs><rect width="${String(width)}" height="${String(height)}" fill="url(#g)"/></svg>`,
  )}`;
