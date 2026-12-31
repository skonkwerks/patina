import {
  animate,
  motion,
  useDragControls,
  useMotionValue,
  useReducedMotion,
} from 'motion/react';
import {
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { type Key, useLocale } from 'react-aria-components';

import { FrameSlideContext } from '../../internal/framecontext.js';
import { FrameControls } from '../../internal/framecontrols.js';
import { keepsItsPress, keyTargetOf } from '../../internal/keytarget.js';
import {
  dragBounds,
  stripPosition,
  swipeIndex,
  turnOrigin,
  turnStart,
} from './rules.js';
import type { CarouselItem } from './state.js';
import { carouselStyles } from './styles.js';
import type { CarouselShape, CarouselSlideState } from './types.js';
import { CAROUSEL_OWN_DRAG } from './types.js';

/**
 * The spring a turn and a drag that springs back move with: quick, and settling after a slight
 * overshoot (its damping ratio is about 0.7), so a turn to an end shows a sliver past it for a
 * moment, as a drag past an end gives.
 */
const SPRING = {
  type: 'spring',
  mass: 1.5,
  stiffness: 300,
  damping: 30,
} as const;

/** How much a drag past an end gives, as a fraction of the pointer's travel, before it springs back. */
const END_GIVE = 0.1;

type FrameProps<T extends CarouselItem> = {
  items: readonly T[];
  index: number;
  renderSlide: (item: T, slide: CarouselSlideState) => ReactNode;
  /** A slide's name, given the slide and its position from 1. */
  slideLabel: (item: T, position: number) => string;
  slideRoleDescription: string;
  allowsDragging: boolean;
  shape: CarouselShape | undefined;
  /** Turns to the slide at this index, which a drag landed on. */
  onTurn: (index: number) => void;
  /** Called once the current slide's controls, which the frame draws, have gone. */
  onControlsGone: () => void;
};

/**
 * A sidecar of `Carousel`, private to the carousel family: the frame and the strip of slides that
 * slides inside it. Only the current slide and its two neighbors are mounted, each the frame's
 * width, at its place along the strip; the others are not drawn at all, so a large set reads three
 * slides, not every one. The neighbors are inert, so only the current slide is in the
 * accessibility tree and the focus order. The strip stands where it shows the current slide, set
 * outside React's render: a jump the first time, when the frame's width changes, and when the
 * same slide moved to another place because one arrived or left before it, which turns nothing (a
 * turn still on its way is carried along with it, and finishes); a spring for a change of slide,
 * from the side the slide turned from stands on in the set as it is now (`turnOrigin`), whatever
 * arrived or left with the turn, which for a turn of many places at once (the scrubber's End, an
 * awaited slide arriving) starts from the neighbor on that side, since the slides between are not
 * drawn; and a jump for any of it under reduced motion. What the current slide offers as its
 * controls (`FrameControls`, such as a zoomable picture's) stands over the strip and does not move
 * with it. A horizontal drag
 * moves the strip as far as either neighbor and no further, giving a little past an end; let go
 * past 15% of the width, it turns to the neighbor, and otherwise springs back. The browser's own
 * drag of a picture or a link inside a slide is cancelled, since it would end the strip's. A drag
 * or a swipe that starts on something in a slide that takes presses (a slide that opens its
 * picture, a link) does not press it as well: the press is cancelled as the drag starts, and the
 * click a mouse drag ends with is stopped at the strip. A press on a text field in a slide, or
 * inside a slide's element marked `CAROUSEL_OWN_DRAG` (such as a zoomed picture that pans), starts
 * no drag of the strip. The frame's width is measured by a `ResizeObserver`, which reports it
 * after layout without the page being made to lay out again, and the strip stays hidden until the
 * first measure has placed it.
 */
const C = <T extends CarouselItem>({
  items,
  index,
  renderSlide,
  slideLabel,
  slideRoleDescription,
  allowsDragging,
  shape,
  onTurn,
  onControlsGone,
}: FrameProps<T>) => {
  const isRightToLeft = useLocale().direction === 'rtl';
  const reduceMotion = useReducedMotion() ?? false;
  const frame = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const x = useMotionValue(0);
  const opacity = useMotionValue(0);
  // The strip's drag is started here, not by Motion's own listener, so a press that a slide's
  // element keeps for itself (`CAROUSEL_OWN_DRAG`) starts none.
  const dragControls = useDragControls();
  // What the strip was last placed for, so the next placement knows whether the slide changed (a
  // spring), only its place (a shift), or the width (a jump), and, from the set as it was, which
  // way a turn goes. It records what the strip, which React does not render, already shows.
  const placedFor = useRef<{
    id: Key | undefined;
    index: number;
    items: readonly T[];
    width: number;
    isRightToLeft: boolean;
  } | null>(null);
  // Whether the pointer that is down, or was last released, moved the strip: the click a browser
  // sends when that mouse is released is then the end of a drag, not a press. Motion reports the
  // drag and the browser the click, two sources React holds no state for.
  const wasDragged = useRef(false);
  const id = items[index]?.id;
  const count = items.length;
  const isDraggable = allowsDragging && width > 0 && count > 1;
  const styles = carouselStyles({ hasShape: shape !== undefined, isDraggable });

  // The frame's width, which the strip's places follow.
  useEffect(() => {
    const element = frame.current;
    if (!element) {
      return;
    }
    const observer = new ResizeObserver(([entry]) => {
      if (entry) {
        setWidth(entry.contentRect.width);
      }
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  // The strip's motion outlives a change of the set, so it is ended with the frame alone; a frame
  // whose effects run again, such as one hidden and shown again, then places its strip anew.
  useLayoutEffect(
    () => () => {
      x.stop();
      placedFor.current = null;
    },
    [x],
  );

  // Before the browser paints, so a turn, a resize, or the first measure never shows the strip
  // in its old place for a frame.
  useLayoutEffect(() => {
    if (width <= 0) {
      return;
    }
    const previous = placedFor.current;
    placedFor.current = { id, index, items, width, isRightToLeft };
    const isSameFrame =
      previous?.width === width && previous.isRightToLeft === isRightToLeft;
    if (isSameFrame && previous.id === id && previous.index === index) {
      // The set changed elsewhere: the strip stands, or is on its way, where it should.
      return;
    }
    opacity.set(1);
    const target = stripPosition(index, width, isRightToLeft);
    const from = isSameFrame
      ? turnOrigin(previous, items, { id, index })
      : undefined;
    const isTurn = previous?.id !== id;
    if (from === undefined || reduceMotion || (!isTurn && !x.isAnimating())) {
      // A jump ends whatever still moves the strip, such as a spring back from a drag.
      x.jump(target);
      return;
    }
    // A turn of many places starts from the neighbor of the slide turned to, which is drawn, rather
    // than crossing the slides between, which are not. Any other sets out from where the strip
    // stands, moved by as much as its slides moved when some arrived or left before them, and as
    // fast as it is going, so a turn still on its way goes on.
    const shift =
      stripPosition(from, width, isRightToLeft) -
      stripPosition(previous?.index ?? from, width, isRightToLeft);
    const start = isTurn
      ? turnStart(from, index, width, isRightToLeft)
      : undefined;
    const velocity = start === undefined ? x.getVelocity() : 0;
    if (start !== undefined || shift !== 0) {
      x.jump(start ?? x.get() + shift);
    }
    animate(x, target, { ...SPRING, velocity });
  }, [id, index, items, width, isRightToLeft, reduceMotion, x, opacity]);
  const first = Math.max(index - 1, 0);
  return (
    <div className={styles.room()}>
      <div
        ref={frame}
        className={styles.frame()}
        style={
          shape && {
            aspectRatio: `${shape.width} / ${shape.height}`,
            // The largest box of the shape the room holds, the room being the size container.
            width: `min(100cqw, 100cqh * ${shape.width} / ${shape.height})`,
          }
        }
      >
        <FrameControls frame={frame} onGone={onControlsGone}>
          <motion.div
            className={styles.strip()}
            style={{ x, opacity }}
            drag={isDraggable ? 'x' : false}
            dragListener={false}
            dragControls={dragControls}
            dragConstraints={dragBounds(index, count, width, isRightToLeft)}
            dragElastic={END_GIVE}
            dragMomentum={false}
            // A picture or a link would otherwise start the browser's own drag, which ends this one.
            onDragStartCapture={(event) => event.preventDefault()}
            // In the capture phase, before anything in the slide handles the press and stops it: a
            // drag that starts on a control in a slide turns the carousel as one elsewhere does.
            onPointerDownCapture={(event) => {
              wasDragged.current = false;
              const target = event.target;
              const isOwnDrag =
                target instanceof Element &&
                target.closest(`[${CAROUSEL_OWN_DRAG}]`) !== null;
              // A press on a text field in a slide is its own (`keepsItsPress`), as Motion's own
              // listener left it: it starts no drag, so it can focus the field and select text.
              const keyTarget = keyTargetOf(target);
              const isItsOwn = keyTarget !== null && keepsItsPress(keyTarget);
              if (isDraggable && !isOwnDrag && !isItsOwn) {
                dragControls.start(event);
              }
            }}
            onDragStart={(event) => {
              wasDragged.current = true;
              // From here the pointer moves the strip and presses nothing, as when a browser takes a
              // pointer over for a gesture of its own, which it says with `pointercancel`. React
              // Aria's press under the pointer ends on that without pressing; otherwise, after a
              // swipe, which no click follows, it would press the control itself 80ms after the
              // finger is lifted. It is sent to the document alone, where React Aria listens for it,
              // without bubbling, so it never reaches the window, where Motion's drag listens.
              // React Aria's `useLongPress` cancels a press the same way. This relies on React
              // Aria's implementation (react-aria 3.54.0, `usePress`: a `pointercancel` on the
              // document ends the press, whichever pointer it names); check it on every upgrade.
              // The `SwipeFromAControl` story fails if it changes.
              frame.current?.ownerDocument.dispatchEvent(
                new PointerEvent('pointercancel', {
                  pointerId:
                    event instanceof PointerEvent ? event.pointerId : undefined,
                }),
              );
            }}
            // A mouse drag ends with the browser's click on what is under the pointer, which the
            // press, cancelled above, no longer takes, but a link would still follow; it is stopped
            // here. A click from the keyboard or assistive technology (`detail` 0) is never a
            // drag's, and is left alone.
            onClickCapture={(event) => {
              if (wasDragged.current && event.detail > 0) {
                event.stopPropagation();
                event.preventDefault();
              }
            }}
            onDragEnd={(_event, info) => {
              const next = swipeIndex(
                index,
                count,
                info.offset.x,
                width,
                isRightToLeft,
              );
              if (next !== index) {
                onTurn(next);
                return;
              }
              // Back to the slide it was on, ending the drag's own release animation.
              const target = stripPosition(index, width, isRightToLeft);
              if (reduceMotion) {
                x.jump(target);
              } else {
                void animate(x, target, SPRING);
              }
            }}
          >
            {items.slice(first, index + 2).map((item, offset) => {
              const slide = first + offset;
              return (
                <div
                  key={item.id}
                  role='group'
                  aria-roledescription={slideRoleDescription}
                  aria-label={slideLabel(item, slide + 1)}
                  inert={slide !== index}
                  className={styles.slide()}
                  style={{ insetInlineStart: slide * width }}
                >
                  <FrameSlideContext value={slide === index}>
                    {renderSlide(item, { isCurrent: slide === index })}
                  </FrameSlideContext>
                </div>
              );
            })}
          </motion.div>
        </FrameControls>
      </div>
    </div>
  );
};

C.displayName = 'CarouselFrame';
export default C;
