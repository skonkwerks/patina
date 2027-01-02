import type { Raster } from './raster.js';

/**
 * How the PNG of a mask marks the painted pixels: `white` for white on black, or `transparent` for
 * transparent in opaque black.
 */
export type MaskFormat = 'white' | 'transparent';

/** From this value of 255, a pixel of a mask from elsewhere, which may have soft edges, counts. */
const HALF = 128;

/** The mask's pixels as an image's: red, green, blue and alpha, each 0 or 255. */
export const toPixels = (raster: Raster, format: MaskFormat) => {
  const pixels = new Uint8ClampedArray(raster.length * 4);
  // Painted and unpainted, as bytes in memory order; each pixel is then written at once.
  const [painted, unpainted] = new Uint32Array(
    new Uint8Array(
      format === 'white'
        ? [255, 255, 255, 255, 0, 0, 0, 255]
        : [0, 0, 0, 0, 0, 0, 0, 255],
    ).buffer,
  );
  const words = new Uint32Array(pixels.buffer);
  raster.forEach((pixel, index) => {
    words[index] = (pixel === 1 ? painted : unpainted) ?? 0;
  });
  return pixels;
};

/** The mask an image's pixels are, in the same format. */
export const fromPixels = (
  pixels: Uint8ClampedArray,
  format: MaskFormat,
): Raster => {
  const raster = new Uint8Array(pixels.length / 4);
  raster.forEach((_, index) => {
    const at = index * 4;
    const alpha = pixels[at + 3] ?? 0;
    // White is read from the green channel, the strongest in brightness; a transparent pixel of a
    // white mask is not painted.
    const isPainted =
      format === 'transparent'
        ? alpha < HALF
        : alpha >= HALF && (pixels[at + 1] ?? 0) >= HALF;
    raster[index] = isPainted ? 1 : 0;
  });
  return raster;
};
