import { fromPixels, type MaskFormat, toPixels } from './pixels.js';
import {
  EMPTY_SNAPSHOT,
  type Raster,
  type Size,
  type Snapshot,
  snapshotOf,
} from './raster.js';

/**
 * Gives `work` a canvas of the picture's own size, off the page, and lets go of its pixels after: a
 * browser limits what all canvases hold together, and may free a dropped one only much later.
 */
const withCanvas = async <T>(
  { width, height }: Size,
  work: (
    context: CanvasRenderingContext2D,
    canvas: HTMLCanvasElement,
  ) => T | Promise<T>,
): Promise<T> => {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  try {
    const context = canvas.getContext('2d', { willReadFrequently: true });
    if (context === null) {
      throw new Error('The browser has no canvas for a picture of this size');
    }
    return await work(context, canvas);
  } finally {
    canvas.width = 0;
    canvas.height = 0;
  }
};

/**
 * Whether the browser can hold a mask of this size: past its limit a canvas draws nothing, and says
 * so nowhere, so its last pixel is painted and read back.
 */
const canHold = (size: Size): Promise<boolean> =>
  withCanvas(size, (context) => {
    const last = [size.width - 1, size.height - 1, 1, 1] as const;
    context.fillRect(...last);
    return context.getImageData(...last).data[3] === 255;
  }).catch(() => false);

/**
 * Reads a mask made earlier, scaled to the picture's size without smoothing. It rejects when the
 * image cannot be loaded, or comes from another origin that does not allow its pixels to be read.
 */
const readMask = async (
  mask: string | Blob,
  size: Size,
  format: MaskFormat,
): Promise<Raster> => {
  const url = typeof mask === 'string' ? mask : URL.createObjectURL(mask);
  try {
    const image = new Image();
    image.crossOrigin = 'anonymous';
    image.src = url;
    await image.decode();
    return await withCanvas(size, (context) => {
      context.imageSmoothingEnabled = false;
      context.drawImage(image, 0, 0, size.width, size.height);
      const { data } = context.getImageData(0, 0, size.width, size.height);
      return fromPixels(data, format);
    });
  } finally {
    if (typeof mask !== 'string') {
      URL.revokeObjectURL(url);
    }
  }
};

/** The mask to start from, or `size` when the browser cannot hold one as large as the picture. */
export type Prepared =
  'size' | Readonly<{ first: Snapshot; hasMaskError: boolean }>;

/** The mask to paint on: the one made earlier, or an empty one. */
export const prepareMask = async (
  size: Size,
  mask: string | Blob | undefined,
  format: MaskFormat,
): Promise<Prepared> => {
  if (!(await canHold(size))) {
    return 'size';
  }
  if (mask === undefined) {
    return { first: EMPTY_SNAPSHOT, hasMaskError: false };
  }
  try {
    const raster = await readMask(mask, size, format);
    return { first: snapshotOf(raster, size), hasMaskError: false };
  } catch {
    return { first: EMPTY_SNAPSHOT, hasMaskError: true };
  }
};

/** The mask as a PNG of the picture's own size. */
export const writeMask = (
  raster: Raster,
  size: Size,
  format: MaskFormat,
): Promise<Blob> =>
  withCanvas(size, async (context, canvas) => {
    context.putImageData(
      new ImageData(toPixels(raster, format), size.width, size.height),
      0,
      0,
    );
    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(resolve, 'image/png');
    });
    if (blob === null) {
      throw new Error('The browser could not encode a mask of this size');
    }
    return blob;
  });
