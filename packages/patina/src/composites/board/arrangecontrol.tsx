'use client';

import {
  IconArrowDown,
  IconArrowLeft,
  IconArrowRight,
  IconArrowUp,
  IconCheck,
  IconGripVertical,
} from '@tabler/icons-react';
import { useEffect, useEffectEvent, useRef } from 'react';
import {
  mergeProps,
  useFocusWithin,
  useInteractOutside,
  useKeyboard,
  useLocale,
  useMove,
} from 'react-aria';

import { IconButton } from '../../aria/iconbutton/index.js';
import { IconToggle } from '../../aria/togglegroup/index.js';
import { useMessages } from '../../internal/messages.js';
import { useBoardCell } from './context.js';
import { scrollAtEdges } from './edgescroll.js';
import type { ArrangeKind, Direction } from './places.js';
import { ResizeGrip } from './resizegrip.js';
import { arrangeControlStyles } from './styles.js';

/** How far the pointer moves, in pixels, before a press is a drag. */
const DRAG_THRESHOLD = 4;

const ARROWS = [
  ['left', IconArrowLeft],
  ['right', IconArrowRight],
  ['up', IconArrowUp],
  ['down', IconArrowDown],
] as const satisfies readonly (readonly [Direction, typeof IconArrowUp])[];

/** The pointer's way so far, and what it is measured against. */
type Drag = {
  x: number;
  y: number;
  /** Where the board stood in the window when the pointer took the item. */
  boardTop: number;
  /** How far down the page was when the pointer took the item. */
  pageTop: number;
  /** How far the page had scrolled since, at the pointer's last move, which `y` includes. */
  scrolled: number;
  isUnderWay: boolean;
};

/**
 * The control that moves or resizes an item, in three ways. Dragged, by React Aria's `useMove`, the
 * item follows the pointer. Pressed, it holds the item for the arrow keys, and shows the same steps
 * as buttons, for a person who can neither drag nor type. Enter, the check, or going elsewhere
 * keeps the change, and Escape puts the item back.
 *
 * `useMove` documents its props as one set for one element. Here the press goes to the control and
 * the keys to the whole, so that they also work from the arrow buttons. That relies on React Aria
 * 3.54.0 giving the press as `onPointerDown` and the keys as `onKeyDown`: check it on every
 * upgrade. The `Dragged` and `FromTheKeyboard` stories fail if it changes.
 */
export const ArrangeControl = ({ kind }: { kind: ArrangeKind }) => {
  const words = useMessages().board;
  const { direction: reading } = useLocale();
  const { entry, cell, board, arranging, begin, dragTo, step, finish, cancel } =
    useBoardCell();
  const root = useRef<HTMLDivElement>(null);
  const handle = useRef<HTMLButtonElement>(null);
  const drag = useRef<Drag | undefined>(undefined);
  const wasDragged = useRef(false);

  const isMine = arranging?.id === entry.id && arranging.kind === kind;
  const isDragging = isMine && arranging.means === 'pointer';
  const isStepping = isMine && arranging.means === 'steps';

  /** The item follows the pointer by its box's own style, so a move draws no component again. */
  const follow = () => {
    const box = board.current;
    if (drag.current === undefined || box === null) {
      return;
    }
    // The board moves under a still pointer when the page, or a scroller around the board, scrolls.
    const y =
      drag.current.y -
      drag.current.scrolled -
      (box.getBoundingClientRect().top - drag.current.boardTop);
    cell.current?.style.setProperty(
      '--board-drag-x',
      `${String(drag.current.x)}px`,
    );
    cell.current?.style.setProperty('--board-drag-y', `${String(y)}px`);
    dragTo(drag.current.x, y);
  };
  const letGo = () => {
    drag.current = undefined;
    cell.current?.style.removeProperty('--board-drag-x');
    cell.current?.style.removeProperty('--board-drag-y');
  };

  const { moveProps } = useMove({
    onMoveStart: ({ pointerType }) => {
      const view = board.current?.ownerDocument.defaultView;
      if (pointerType !== 'keyboard' && board.current && view) {
        drag.current = {
          x: 0,
          y: 0,
          boardTop: board.current.getBoundingClientRect().top,
          pageTop: view.scrollY,
          scrolled: 0,
          isUnderWay: false,
        };
      }
    },
    onMove: ({ pointerType, deltaX, deltaY }) => {
      if (pointerType === 'keyboard') {
        step(
          deltaX === 0
            ? deltaY < 0
              ? 'up'
              : 'down'
            : deltaX < 0
              ? 'left'
              : 'right',
        );
        return;
      }
      if (drag.current === undefined) {
        return;
      }
      drag.current.x += deltaX;
      drag.current.y += deltaY;
      drag.current.scrolled =
        (board.current?.ownerDocument.defaultView?.scrollY ?? 0) -
        drag.current.pageTop;
      if (drag.current.isUnderWay) {
        follow();
      } else if (Math.hypot(drag.current.x, drag.current.y) >= DRAG_THRESHOLD) {
        drag.current.isUnderWay = true;
        wasDragged.current = true;
        // Escape is heard here, and not every press gives the control the focus.
        handle.current?.focus({ preventScroll: true });
        begin(entry.id, kind, 'pointer');
        follow();
      }
    },
    onMoveEnd: ({ pointerType }) => {
      if (pointerType !== 'keyboard' && drag.current !== undefined) {
        const { isUnderWay } = drag.current;
        letGo();
        if (isUnderWay) {
          finish();
        }
      }
    },
  });

  const onScroll = useEffectEvent(follow);
  useEffect(() => {
    const page = handle.current?.ownerDocument;
    if (!isDragging || !handle.current || !page) {
      return;
    }
    // The page or a scroller within it, by the wheel or at an edge: a scroll does not bubble.
    const follows = () => onScroll();
    page.addEventListener('scroll', follows, { capture: true });
    const stop = scrollAtEdges(handle.current);
    return () => {
      page.removeEventListener('scroll', follows, { capture: true });
      stop();
    };
  }, [isDragging]);

  const { keyboardProps } = useKeyboard({
    onKeyDown: (event) => {
      if (event.key === 'Escape' && isMine) {
        letGo();
        // The arrow that may have the focus goes.
        handle.current?.focus();
        cancel();
      } else {
        event.continuePropagation();
      }
    },
  });
  const { focusWithinProps } = useFocusWithin({
    onBlurWithin: (event) => {
      // Safari reports no new place for a press on a button; a press elsewhere is seen below.
      if (isStepping && event.relatedTarget !== null) {
        finish();
      }
    },
  });
  useInteractOutside({
    ref: root,
    isDisabled: !isStepping,
    onInteractOutside: () => finish(),
  });

  const styles = arrangeControlStyles({
    kind,
    opensToStart: isStepping && arranging.isPastMiddle,
  });
  const label =
    kind === 'move'
      ? words.moveLabel(entry.title)
      : words.resizeLabel(entry.title);
  const arrowLabels =
    kind === 'move'
      ? {
          left: words.leftLabel,
          right: words.rightLabel,
          up: words.upLabel,
          down: words.downLabel,
        }
      : {
          left: reading === 'rtl' ? words.widerLabel : words.narrowerLabel,
          right: reading === 'rtl' ? words.narrowerLabel : words.widerLabel,
          up: words.shorterLabel,
          down: words.tallerLabel,
        };
  return (
    <div
      ref={root}
      className={styles.root()}
      {...mergeProps(
        focusWithinProps,
        keyboardProps,
        isStepping ? { onKeyDown: moveProps.onKeyDown } : {},
      )}
    >
      <span className={styles.handle()}>
        <IconToggle
          onPointerDown={moveProps.onPointerDown}
          ref={handle}
          size='sm'
          aria-label={label}
          isSelected={isStepping}
          onPressStart={() => {
            wasDragged.current = false;
          }}
          onChange={(isHeld) => {
            if (wasDragged.current) {
              return;
            }
            if (isHeld) {
              // Safari gives a pressed button no focus, and the arrow keys need it here.
              handle.current?.focus();
              begin(entry.id, kind, 'steps');
            } else {
              finish();
            }
          }}
        >
          {() =>
            kind === 'move' ? (
              <IconGripVertical aria-hidden className={styles.icon()} />
            ) : (
              <ResizeGrip className={styles.icon()} />
            )
          }
        </IconToggle>
      </span>
      {isStepping && (
        <div role='group' aria-label={label} className={styles.arrows()}>
          {ARROWS.map(([direction, Icon]) => (
            <IconButton
              key={direction}
              size='sm'
              aria-label={arrowLabels[direction]}
              onPress={() => step(direction)}
            >
              <Icon aria-hidden className='h-4 w-4' />
            </IconButton>
          ))}
          <IconButton
            size='sm'
            tone='primary'
            aria-label={words.finishLabel}
            onPress={() => {
              handle.current?.focus();
              finish();
            }}
          >
            <IconCheck aria-hidden className='h-4 w-4' />
          </IconButton>
        </div>
      )}
    </div>
  );
};
ArrangeControl.displayName = 'BoardArrangeControl';
