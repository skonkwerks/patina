'use client';

import { type HTMLAttributes, type KeyboardEvent, useState } from 'react';
import {
  mergeProps,
  useFocusRing,
  useHover,
  useLocale,
  useMove,
} from 'react-aria';

/** How far an arrow key moves a divider, in pixels, as it does a table's column edge. */
const KEY_STEP_PX = 10;

type DividerOptions = Readonly<{
  /** The direction the divider moves in. */
  axis: 'x' | 'y';
  onMoveStart: () => void;
  /** Called with how far the divider moved towards the end, in pixels. */
  onMove: (delta: number) => void;
  onMoveEnd: () => void;
  /** Called for an arrow key, with how far it moves the divider towards the end, in pixels. */
  onStep: (delta: number) => void;
  /** Called for Home and End. */
  onMoveTo: (edge: 'start' | 'end') => void;
  /** Called for Enter. */
  onToggle?: () => void;
}>;

type Divider = Readonly<{
  dividerProps: HTMLAttributes<HTMLElement>;
  isHovered: boolean;
  isFocusVisible: boolean;
  /** Whether the pointer is moving it. */
  isMoving: boolean;
}>;

/**
 * The behavior of a divider between two parts: a drag with the mouse, a finger or a pen, and the
 * arrow keys, by React Aria's `useMove`, then Home, End and Enter. In a right-to-left language, the
 * end is at the left.
 */
export const useDivider = ({
  axis,
  onMoveStart,
  onMove,
  onMoveEnd,
  onStep,
  onMoveTo,
  onToggle,
}: DividerOptions): Divider => {
  const { direction } = useLocale();
  const [isMoving, setIsMoving] = useState(false);
  const { focusProps, isFocusVisible } = useFocusRing();
  const { hoverProps, isHovered } = useHover({});
  const towardsEnd = axis === 'x' && direction === 'rtl' ? -1 : 1;
  const { moveProps } = useMove({
    onMoveStart: ({ pointerType }) => {
      if (pointerType !== 'keyboard') {
        setIsMoving(true);
        onMoveStart();
      }
    },
    onMove: ({ deltaX, deltaY, pointerType }) => {
      const delta = axis === 'x' ? deltaX * towardsEnd : deltaY;
      if (pointerType === 'keyboard') {
        // The arrow keys of the other direction move nothing.
        if (delta !== 0) {
          onStep(delta * KEY_STEP_PX);
        }
      } else {
        onMove(delta);
      }
    },
    onMoveEnd: ({ pointerType }) => {
      if (pointerType !== 'keyboard') {
        setIsMoving(false);
        onMoveEnd();
      }
    },
  });
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      onMoveTo(event.key === 'Home' ? 'start' : 'end');
    } else if (event.key === 'Enter' && onToggle && !event.repeat) {
      event.preventDefault();
      onToggle();
    }
  };
  return {
    dividerProps: mergeProps(moveProps, focusProps, hoverProps, { onKeyDown }),
    isHovered,
    isFocusVisible,
    isMoving,
  };
};
