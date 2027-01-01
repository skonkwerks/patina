'use client';

import { use, useEffect, useEffectEvent, useRef, useState } from 'react';

import { FrameContext, useFrameControls } from '../../internal/framecontext.js';
import { CAROUSEL_OWN_DRAG } from '../carousel/index.js';
import type { ZoomablePictureProps } from './component.js';
import Controls from './controls.js';
import { useRoomGestures } from './gestures.js';
import { clampScale, fitScale, wantsFullSize } from './rules.js';
import { zoomablePictureStyles } from './styles.js';
import { usePictureView } from './view.js';

type Size = Readonly<{ width: number; height: number }>;

/**
 * A sidecar of `ZoomablePicture`, private to the family: the picture in its room. It measures the
 * room, which the fitted scale follows, shows the view (`usePictureView`), asks for the full size
 * once the fitted picture's pixels are not enough for the scale shown, and lays out the room, the
 * picture's box, and the controls. Each of its facts belongs to the picture (`src`) or the
 * full-size picture (`fullSizeSrc`) it came from, so a new picture asks for its own full size, and
 * a new full-size picture is not drawn until it has loaded, while the room, and the focus in it,
 * stay.
 */
const C = ({
  src,
  alt,
  width,
  height,
  fullSizeSrc,
  onFullSizeWanted,
  onError,
  onFullSizeError,
  children,
  isCurrent = true,
  view,
  viewKey,
  isMovedAlone = false,
  onViewChange,
  actions,
  className,
}: ZoomablePictureProps) => {
  const [roomSize, setRoomSize] = useState<Size>({ width: 0, height: 0 });
  // Whether the picture stands in a carousel's frame, which then draws its controls: known once
  // the room is measured, since a dialog a slide opens is in the slide for React and not on the page.
  const frame = use(FrameContext);
  const [isInFrame, setIsInFrame] = useState(false);
  // The full-size picture that loaded.
  const [loadedFullSizeSrc, setLoadedFullSizeSrc] = useState<string>();
  // Read and written in handlers and effects only, never in render: the fitted picture's own
  // width once it has loaded, and the picture the full size was asked for.
  const fittedNaturalWidth =
    useRef<Readonly<{ src: string; width: number }>>(undefined);
  const askedForFullSize = useRef<string>(undefined);

  const picture = { width, height };
  const fit = fitScale(roomSize, picture);
  const { room, scale, isZoomed, chosen, changeScale, onScroll, moveAlone } =
    usePictureView({
      roomWidth: roomSize.width,
      roomHeight: roomSize.height,
      src,
      width,
      height,
      fit,
      isCurrent,
      view,
      viewKey,
      isMovedAlone,
      onViewChange,
    });
  const styles = zoomablePictureStyles({
    isZoomed,
    isMovedAlone: isMovedAlone && viewKey !== undefined,
  });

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
    setIsInFrame(
      frame !== null && room.current !== null && frame.contains(room.current),
    );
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
  }, [room]);

  // A room with no size (a box with no height) shows nothing, so it has no controls to tab to.
  const isMeasured = roomSize.width > 0 && roomSize.height > 0;
  // The scale shown, whoever chose it (a person here, or the app, whose view another picture may
  // have zoomed), may want more pixels than the fitted picture has: the app is told outside React,
  // once the scale is drawn, so a zoom the app does not take asks for nothing. Only a scale drawn
  // in a measured room counts: until the room is measured, the scale is the actual size, and the
  // fitted picture may have loaded first, when React runs a mount's effects after its image's load.
  const onScaleShown = useEffectEvent(() => askIfWanted(scale));
  useEffect(() => {
    if (isMeasured) {
      onScaleShown();
    }
  }, [scale, isMeasured]);

  const gestures = useRoomGestures({
    room,
    scale,
    fit,
    isZoomed,
    isMovedAlone,
    changeScale,
    moveAlone,
  });
  const controls = { scale, fit, isZoomed, onZoom: changeScale, actions };
  // Of pictures that share a view, the one with the smallest fit is zoomed in whenever any is, so
  // its controls are the ones that can always take the view out again.
  const drawsControls = useFrameControls({
    controls: isMeasured ? (
      <Controls {...controls} onKeyDown={gestures.onKeyDown} />
    ) : null,
    isInFrame,
    sharing: view === undefined ? undefined : onViewChange,
    order: fit,
  });
  const showsFullSize =
    fullSizeSrc !== undefined && loadedFullSizeSrc === fullSizeSrc;
  return (
    // The keys and the drag are the picture's on its controls as on its room: while zoomed in, an
    // arrow on Zoom in pans the picture. Controls a carousel's frame draws take the keys with them.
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
        onScroll={onScroll}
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
            onError={() => onError?.()}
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
              onError={() => onFullSizeError?.()}
            />
          )}
          {children}
        </div>
      </div>
      {isMeasured && drawsControls && <Controls {...controls} />}
    </div>
  );
};

C.displayName = 'ZoomablePicturePicture';
export default C;
