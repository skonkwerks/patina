'use client';

import { useState } from 'react';

import { useMessages } from '../../internal/messages.js';
import { Alert } from '../alert/index.js';
import { type PaintedMask, usePainting } from './painting.js';
import type { MaskFormat } from './pixels.js';
import { BRUSH_SIZES } from './raster.js';
import { maskPainterStyles } from './styles.js';
import Surface from './surface.js';
import Tools from './tools.js';

export type { MaskFormat, PaintedMask };

/** The props of the painter that the dialog has too. */
export type MaskPainterPictureProps = {
  /** The URL of the picture. A different URL starts an empty mask. */
  src: string;
  /** The alternative text of the picture. */
  alt: string;
  /**
   * The initial mask, as a URL or a `Blob`, in the `maskFormat`. It is scaled to the size of the
   * picture. A URL of another origin requires CORS.
   */
  defaultMask?: string | Blob;
  /**
   * The format of the mask: `white` for white painted pixels on black, or `transparent` for
   * transparent painted pixels in opaque black. Every pixel is fully painted or not at all. Defaults
   * to `white`.
   */
  maskFormat?: MaskFormat;
  /**
   * The initial width of the brush, as a percentage of the shorter side of the picture, from 1 to
   * 50. Defaults to `10`.
   */
  defaultBrushSize?: number;
  /**
   * Called when the picture cannot be loaded, or has more pixels than the browser supports. A
   * message is displayed in place of the picture.
   */
  onError?: () => void;
  /**
   * Called when `defaultMask` cannot be loaded. A message is displayed, and the mask starts empty.
   */
  onMaskError?: () => void;
};

export type MaskPainterProps = MaskPainterPictureProps & {
  /**
   * Called with the mask when the picture has loaded and after each change. Call `toBlob` to create
   * the image.
   */
  onChange?: (mask: PaintedMask) => void;
  /** Additional class names for layout, such as a height. The default is `h-[32rem]`. */
  className?: string;
} & (
    | {
        /** The accessible name of the painting area. */
        'aria-label': string;
        'aria-labelledby'?: undefined;
      }
    | {
        'aria-label'?: undefined;
        /** The id of the element that names the painting area, such as a heading. */
        'aria-labelledby': string;
      }
  );

/** One picture's painter: another picture has another, with nothing painted and nothing to undo. */
const Painter = ({
  src,
  alt,
  defaultMask,
  maskFormat = 'white',
  defaultBrushSize = 10,
  onChange,
  onError,
  onMaskError,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledby,
  className,
}: MaskPainterProps) => {
  const words = useMessages().maskPainter;
  const [brushSize, setBrushSize] = useState(
    Math.min(Math.max(defaultBrushSize, BRUSH_SIZES.min), BRUSH_SIZES.max),
  );
  const [isErasing, setIsErasing] = useState(false);
  const painting = usePainting({
    defaultMask,
    maskFormat,
    onChange,
    onError,
    onMaskError,
  });
  return (
    <div
      className={maskPainterStyles().root({ className })}
      onKeyDown={(event) => {
        if (
          (event.ctrlKey || event.metaKey) &&
          !event.shiftKey &&
          event.key.toLowerCase() === 'z'
        ) {
          event.preventDefault();
          painting.undo();
        }
      }}
    >
      <Tools
        painting={painting}
        brushSize={brushSize}
        onBrushSizeChange={setBrushSize}
        isErasing={isErasing}
        onErasingChange={setIsErasing}
      />
      {painting.hasMaskError && (
        <Alert tone='warning'>{words.maskErrorText}</Alert>
      )}
      {painting.error === undefined ? (
        <Surface
          painting={painting}
          src={src}
          alt={alt}
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledby}
          brushSize={brushSize}
          isErasing={isErasing}
        />
      ) : (
        <Alert tone='error'>
          {painting.error === 'size'
            ? words.tooLargeText
            : words.pictureErrorText}
        </Alert>
      )}
    </div>
  );
};
Painter.displayName = 'MaskPainterPicture';

/**
 * Displays a picture on which the user paints an area with a brush, and creates an image of that
 * area with the width and height of the picture.
 */
export const MaskPainter = (props: MaskPainterProps) => (
  <Painter key={props.src} {...props} />
);
