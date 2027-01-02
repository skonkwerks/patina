'use client';

import { useEffect, useEffectEvent, useId, useRef } from 'react';
import { useLocale } from 'react-aria-components';

import { useMessages } from '../../internal/messages.js';
import { Spinner } from '../../spinner/index.js';
import { useBrush } from './brush.js';
import type { Painting } from './painting.js';
import { maskPainterStyles } from './styles.js';

type SurfaceProps = {
  painting: Painting;
  src: string;
  alt: string;
  'aria-label': string | undefined;
  'aria-labelledby': string | undefined;
  /** The brush's width, as a percentage of the picture's shorter side. */
  brushSize: number;
  isErasing: boolean;
};

const asPercent = (value: number, of: number) =>
  `${String((value / of) * 100)}%`;

/**
 * A sidecar of `MaskPainter`, private to the family: the picture, what is painted over it, and the
 * brush. It is an application for assistive technology, whose keys then reach the brush, and a live
 * region says how much is painted whenever that changes.
 */
const C = ({
  painting,
  src,
  alt,
  brushSize,
  isErasing,
  ...name
}: SurfaceProps) => {
  const { size, canvas, share, onPictureLoad, onPictureError } = painting;
  const words = useMessages().maskPainter;
  const { locale } = useLocale();
  const keyboardId = useId();
  const box = useRef<HTMLDivElement>(null);
  const picture = useRef<HTMLImageElement>(null);
  const styles = maskPainterStyles({ isReady: size !== undefined });
  const radius =
    size === undefined
      ? 0
      : (Math.min(size.width, size.height) * brushSize) / 200;
  const { shownPlace, brushProps } = useBrush({
    painting,
    box,
    radius,
    isErasing,
  });

  // A picture of a page rendered on a server may have loaded, or failed, before React listened.
  const onMount = useEffectEvent((image: HTMLImageElement) => {
    if (image.complete) {
      onPictureLoad({ width: image.naturalWidth, height: image.naturalHeight });
    }
  });
  useEffect(() => {
    if (picture.current) {
      onMount(picture.current);
    }
  }, []);

  // To a tenth of a percent, rounded down: some is never none of it, nor nearly all the whole.
  const tenths = Math.floor(share * 1000) / 1000;
  const percent = new Intl.NumberFormat(locale, {
    style: 'percent',
    maximumFractionDigits: 1,
  }).format(share > 0 ? Math.max(tenths, 0.001) : 0);
  return (
    <>
      <div
        {...name}
        {...brushProps}
        role='application'
        aria-describedby={keyboardId}
        aria-busy={size === undefined}
        tabIndex={size === undefined ? -1 : 0}
        className={styles.room()}
      >
        {size === undefined && <Spinner />}
        <div
          ref={box}
          // The picture is not text: it runs left to right in every reading direction.
          dir='ltr'
          className={styles.box()}
          style={
            size && {
              aspectRatio: `${String(size.width)} / ${String(size.height)}`,
              width: `min(100cqw, 100cqh * ${String(size.width / size.height)})`,
            }
          }
        >
          <img
            ref={picture}
            src={src}
            alt={alt}
            draggable={false}
            className={styles.picture()}
            onLoad={({ currentTarget }) =>
              onPictureLoad({
                width: currentTarget.naturalWidth,
                height: currentTarget.naturalHeight,
              })
            }
            onError={onPictureError}
          />
          {size && (
            <canvas
              ref={canvas}
              aria-hidden
              width={size.width}
              height={size.height}
              className={styles.mask()}
            />
          )}
          {size && shownPlace && (
            <div
              aria-hidden
              data-brush=''
              className={styles.brush()}
              style={{
                left: asPercent(shownPlace.x, size.width),
                top: asPercent(shownPlace.y, size.height),
                width: asPercent(radius * 2, size.width),
                height: asPercent(radius * 2, size.height),
              }}
            />
          )}
        </div>
      </div>
      <span id={keyboardId} className='sr-only'>
        {words.keyboardText}
      </span>
      <span role='status' className='sr-only'>
        {size !== undefined && words.paintedText(percent)}
      </span>
    </>
  );
};

C.displayName = 'MaskPainterSurface';
export default C;
