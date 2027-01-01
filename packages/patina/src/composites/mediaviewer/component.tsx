'use client';

import { type ReactNode, useState } from 'react';

import type { Layer } from '../../internal/layer.js';
import { ScrollBars } from '../../scrollbars/bars.js';
import {
  Carousel,
  type CarouselBaseProps,
  type CarouselItem,
  type CarouselName,
  type CarouselPending,
  useCarouselKeyboard,
} from '../carousel/index.js';
import { mediaViewerStyles } from './styles.js';

/** The properties shared by `MediaViewer` and `MediaViewerDialog`. */
export type MediaViewerContentProps<T extends CarouselItem> = Omit<
  CarouselBaseProps<T>,
  'state' | 'role' | 'className'
> & {
  /**
   * Renders the caption of the current slide, on one line below the frame. Longer text is
   * truncated.
   */
  renderCaption?: (item: T) => ReactNode;
  /** Renders the controls of the current slide, at the end of the caption line. */
  renderActions?: (item: T) => ReactNode;
  /** Renders additional information about the current slide, in a scrollable area of fixed size. */
  renderDetails?: (item: T) => ReactNode;
  /**
   * The position of the details: `below` the caption line, or at the `end` as a column beside the
   * frame. The height below is 6rem, or `--media-viewer-details-height`; the width at the end is
   * 20rem, or `--media-viewer-details-width`. Defaults to `below`.
   */
  detailsPlacement?: 'below' | 'end';
};

export type MediaViewerProps<T extends CarouselItem> =
  MediaViewerContentProps<T> &
    CarouselName &
    CarouselPending &
    Pick<CarouselBaseProps<T>, 'state' | 'role'> & {
      /** Additional class names for the size and layout. The height is 32rem unless set. */
      className?: string;
      /** The surface the viewer is rendered on. Defaults to `surface`. */
      layer?: Layer;
    };

/**
 * Displays pictures or videos one at a time, with a caption, actions and details for the current
 * one. It extends `Carousel` with the same state, navigation and keyboard interaction. The size is
 * fixed: the frame, buttons and details keep their position when slides differ in shape or text
 * length.
 */
export const MediaViewer = <T extends CarouselItem>({
  renderCaption,
  renderActions,
  renderDetails,
  detailsPlacement = 'below',
  className,
  layer,
  ...carousel
}: MediaViewerProps<T>) => {
  const { current } = carousel.state;
  const keyboard = useCarouselKeyboard(carousel.state, {
    isPending: carousel.isPending,
  });
  const styles = mediaViewerStyles({ detailsPlacement });
  const [area, setArea] = useState<HTMLDivElement | null>(null);
  const details = renderDetails && (
    // A Tab stop, so a longer text can be scrolled from the keyboard: an area that scrolls is
    // reachable by the keyboard only when it takes the focus, and not every browser makes it.
    <div className={styles.detailsFrame()}>
      <div ref={setArea} tabIndex={0} className={styles.details()}>
        {current && renderDetails(current)}
      </div>
      <ScrollBars scroller={area} layer={layer} />
    </div>
  );
  return (
    // The viewer's own area takes the arrow keys, as its carousel does: the carousel prevents a
    // press it takes, so one press never turns it twice.
    <div className={styles.root({ className })} {...keyboard}>
      <div className={styles.main()}>
        <Carousel {...carousel} className={styles.carousel()} />
        {(renderCaption !== undefined || renderActions !== undefined) && (
          <div className={styles.captionLine()}>
            <div className={styles.caption()}>
              {current && renderCaption?.(current)}
            </div>
            {renderActions && (
              <div className={styles.actions()}>
                {current && renderActions(current)}
              </div>
            )}
          </div>
        )}
        {detailsPlacement === 'below' && details}
      </div>
      {detailsPlacement === 'end' && details}
    </div>
  );
};
