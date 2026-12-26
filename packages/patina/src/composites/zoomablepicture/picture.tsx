import {
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';

import { CAROUSEL_OWN_DRAG } from '../carousel/index.js';
import type { ZoomablePictureProps } from './component.js';
import Controls from './controls.js';
import { type Anchor, useRoomGestures } from './gestures.js';
import {
  anchoredScroll,
  centeredOffset,
  clampScale,
  fitScale,
  isFitted,
  wantsFullSize,
} from './rules.js';
import { zoomablePictureStyles } from './styles.js';

type Size = Readonly<{ width: number; height: number }>;

/**
 * A sidecar of `ZoomablePicture`, private to the family: the picture's zoom. It holds the scale
 * (fitted until one is chosen, the fitted one following the room's measured size), keeps the
 * anchored point in place as the scale changes, asks for the full size once the fitted picture's
 * pixels are not enough, and lays out the room, the picture's box, and the controls. Each of its
 * facts belongs to the picture (`src`) or the full-size picture (`fullSizeSrc`) it came from, so a
 * new picture starts fitted and asks for its own full size, and a new full-size picture is not
 * drawn until it has loaded, while the room, and the focus in it, stay.
 */
const C = ({
  src,
  alt,
  width,
  height,
  fullSizeSrc,
  onFullSizeWanted,
  isCurrent = true,
  className,
}: ZoomablePictureProps) => {
  const room = useRef<HTMLDivElement>(null);
  const [roomSize, setRoomSize] = useState<Size>({ width: 0, height: 0 });
  // The scale chosen for a picture, or none while it fits; and the full-size picture that loaded.
  const [zoom, setZoom] = useState<Readonly<{ src: string; scale: number }>>();
  const [loadedFullSizeSrc, setLoadedFullSizeSrc] = useState<string>();
  // Read and written in handlers and effects only, never in render: the fitted picture's own
  // width once it has loaded, the picture the full size was asked for, and where the next change
  // of scale keeps its point.
  const fittedNaturalWidth =
    useRef<Readonly<{ src: string; width: number }>>(undefined);
  const askedForFullSize = useRef<string>(undefined);
  const pendingAnchor = useRef<
    (Anchor & Readonly<{ scaleBefore: number }>) | null
  >(null);

  const picture = { width, height };
  const fit = fitScale(roomSize, picture);
  // A zoom is the picture's while it is shown: one made for another picture, or for this one
  // before it was turned away from, is dropped, so a picture shown again starts fitted, as one
  // shown first.
  if (zoom !== undefined && (zoom.src !== src || !isCurrent)) {
    setZoom(undefined);
  }
  const chosen = zoom?.src === src ? zoom.scale : undefined;
  const scale = chosen === undefined ? fit : clampScale(chosen, fit);
  const isZoomed = !isFitted(scale, fit);
  const styles = zoomablePictureStyles({ isZoomed });

  /**
   * Asks the app for the full-size picture, once, when the picture shown at `atScale` needs more
   * pixels than the fitted one has. It is decided only against a measured room: an unmeasured one
   * fits at the actual size, which would ask for a picture never shown.
   */
  const askIfWanted = (atScale: number) => {
    const element = room.current;
    const fitted = fittedNaturalWidth.current;
    if (
      askedForFullSize.current !== src &&
      element !== null &&
      element.clientWidth > 0 &&
      element.clientHeight > 0 &&
      fitted?.src === src &&
      wantsFullSize(atScale, width, fitted.width)
    ) {
      askedForFullSize.current = src;
      onFullSizeWanted?.();
    }
  };

  /** The scale shown in a room of `size`: the chosen one, kept to that room's fit. */
  const scaleIn = (size: Size) => {
    const fitted = fitScale(size, picture);
    return chosen === undefined ? fitted : clampScale(chosen, fitted);
  };

  // The room's size, which the fitted scale follows: a subscription React does not render. A room
  // measured, or resized, may show more of a fitted picture than it has.
  const onRoomSized = useEffectEvent((size: Size) => {
    setRoomSize(size);
    askIfWanted(scaleIn(size));
  });
  useEffect(() => {
    const element = room.current;
    if (!element) {
      return;
    }
    const observer = new ResizeObserver(([entry]) => {
      if (entry) {
        onRoomSized({
          width: entry.contentRect.width,
          height: entry.contentRect.height,
        });
      }
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const changeScale = (next: number, anchor?: Anchor) => {
    const element = room.current;
    const clamped = clampScale(next, fit);
    if (element) {
      pendingAnchor.current = {
        x: anchor?.x ?? element.clientWidth / 2,
        y: anchor?.y ?? element.clientHeight / 2,
        scaleBefore: scale,
      };
    }
    setZoom(isFitted(clamped, fit) ? undefined : { src, scale: clamped });
    askIfWanted(clamped);
  };

  // After a change of scale, before the browser paints: the room scrolls so the anchored point of
  // the picture stays where it was.
  useLayoutEffect(() => {
    const element = room.current;
    const anchor = pendingAnchor.current;
    pendingAnchor.current = null;
    if (!element || anchor === null) {
      return;
    }
    const axis = (
      scroll: number,
      at: number,
      roomLength: number,
      length: number,
    ) =>
      anchoredScroll({
        scroll,
        anchor: at,
        offsetBefore: centeredOffset(roomLength, length * anchor.scaleBefore),
        offsetAfter: centeredOffset(roomLength, length * scale),
        scaleBefore: anchor.scaleBefore,
        scaleAfter: scale,
      });
    element.scrollLeft = axis(
      element.scrollLeft,
      anchor.x,
      element.clientWidth,
      width,
    );
    element.scrollTop = axis(
      element.scrollTop,
      anchor.y,
      element.clientHeight,
      height,
    );
  }, [scale, width, height]);

  const gestures = useRoomGestures({ room, scale, fit, isZoomed, changeScale });
  const showsFullSize =
    fullSizeSrc !== undefined && loadedFullSizeSrc === fullSizeSrc;
  // A room with no size (a box with no height) shows nothing, so it has no controls to tab to.
  const isMeasured = roomSize.width > 0 && roomSize.height > 0;
  return (
    // The keys and the drag are the picture's on its controls as on its room: while zoomed in, an
    // arrow on Zoom in pans the picture, and a drag there drags no carousel around it.
    <div
      className={styles.root({ className })}
      {...{ [CAROUSEL_OWN_DRAG]: isZoomed ? '' : undefined }}
      {...gestures}
    >
      <div
        ref={room}
        role='group'
        aria-label={alt}
        // A Tab stop only while zoomed in, and focusable always, so a room that fits again while
        // it holds the focus keeps it rather than letting it fall to the page.
        tabIndex={isZoomed ? 0 : -1}
        // The scroll arithmetic is left to right in every reading direction: a picture is not text.
        dir='ltr'
        className={styles.room()}
      >
        <div
          className={styles.box()}
          style={{ width: width * scale, height: height * scale }}
        >
          <img
            src={src}
            alt={alt}
            draggable={false}
            className={styles.picture()}
            onLoad={(event) => {
              fittedNaturalWidth.current = {
                src,
                width: event.currentTarget.naturalWidth,
              };
              const element = room.current;
              if (element) {
                askIfWanted(
                  scaleIn({
                    width: element.clientWidth,
                    height: element.clientHeight,
                  }),
                );
              }
            }}
          />
          {fullSizeSrc !== undefined && (
            <img
              key={fullSizeSrc}
              src={fullSizeSrc}
              alt=''
              aria-hidden
              draggable={false}
              className={styles.picture()}
              style={{ opacity: showsFullSize ? 1 : 0 }}
              onLoad={() => setLoadedFullSizeSrc(fullSizeSrc)}
            />
          )}
        </div>
      </div>
      {isMeasured && (
        <Controls
          scale={scale}
          fit={fit}
          isZoomed={isZoomed}
          onZoom={changeScale}
        />
      )}
    </div>
  );
};

C.displayName = 'ZoomablePicturePicture';
export default C;
