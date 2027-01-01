'use client';

import {
  type FocusEvent,
  type HTMLAttributes,
  type PointerEvent,
  useState,
} from 'react';
import { mergeProps, useFocusRing, usePress } from 'react-aria';

import { inPlot } from '../cartesianchart/crosshair.js';
import { type Ring, type Slice, sliceAt } from './geometry.js';

/** The slice a key moves to, from the one at `index` (-1 for none); it stops at either end. */
export const stepSlice = (
  index: number,
  count: number,
  key: string,
  isRightToLeft: boolean,
): number | undefined => {
  const [onward, back] = isRightToLeft
    ? ['ArrowLeft', 'ArrowRight']
    : ['ArrowRight', 'ArrowLeft'];
  switch (key) {
    case onward:
    case 'ArrowDown':
      return Math.min(count - 1, index + 1);
    case back:
    case 'ArrowUp':
      return Math.max(0, index - 1);
    case 'Home':
      return 0;
    case 'End':
      return count - 1;
    default:
      return undefined;
  }
};

/**
 * The slice pointed at: the one under the pointer, or the one the arrow keys moved to. Focus starts
 * on the first; leaving the plot, and Escape, point at none. After each move from the keyboard,
 * `spoken` is the slice whose words the live readout says. A press on a slice, or Enter or Space,
 * pins its tooltip; `unpin` closes it and leaves the slice pointed at. A slice that goes, hidden or
 * with new data, is neither pointed at nor pinned.
 */
export const usePointing = ({
  slices,
  ring,
  isRightToLeft,
  hasTooltip,
}: Readonly<{
  slices: readonly Slice[];
  ring: Ring;
  isRightToLeft: boolean;
  hasTooltip: boolean;
}>) => {
  const [activeKey, setActiveKey] = useState<string | undefined>(undefined);
  const [pinnedKey, setPinnedKey] = useState<string | undefined>(undefined);
  const [isSpoken, setIsSpoken] = useState(false);
  const { focusProps, isFocusVisible, isFocused } = useFocusRing();
  const indexOf = (key: string | undefined) =>
    slices.findIndex((slice) => slice.segment.key === key);
  const active = slices[indexOf(activeKey)];
  const pinned = hasTooltip ? slices[indexOf(pinnedKey)] : undefined;

  // A slice that goes is forgotten, not only unseen, so it is not back with new data.
  if (activeKey !== undefined && indexOf(activeKey) < 0) {
    setActiveKey(undefined);
  }
  if (pinnedKey !== undefined && indexOf(pinnedKey) < 0) {
    setPinnedKey(undefined);
  }

  const pointAt = (slice: Slice | undefined, byKey: boolean) => {
    setIsSpoken(byKey);
    setActiveKey(slice?.segment.key);
  };

  const { pressProps } = usePress({
    onPress: (event) => {
      const isPointer =
        event.pointerType !== 'keyboard' && event.pointerType !== 'virtual';
      const slice = isPointer
        ? sliceAt(slices, ring, event.x, event.y)
        : active;
      if (slice === undefined) {
        return;
      }
      if (isPointer) {
        pointAt(slice, false);
      }
      if (hasTooltip) {
        setPinnedKey(slice.segment.key);
      }
    },
  });

  const plotProps: HTMLAttributes<HTMLDivElement> = mergeProps(
    pressProps,
    focusProps,
    {
      tabIndex: 0,
      onPointerMove: inPlot((event: PointerEvent<HTMLDivElement>) => {
        const box = event.currentTarget.getBoundingClientRect();
        const slice = sliceAt(
          slices,
          ring,
          event.clientX - box.left,
          event.clientY - box.top,
        );
        // Off the ring, the keyboard's slice stays.
        if (slice !== undefined || !isFocused) {
          pointAt(slice, false);
        }
      }),
      onPointerLeave: () => {
        if (!isFocused) {
          pointAt(undefined, false);
        }
      },
      onKeyDown: inPlot((event: React.KeyboardEvent<HTMLDivElement>) => {
        if (event.key === 'Escape' && active !== undefined) {
          // Escape does this alone: a dialog around the chart stays open.
          event.preventDefault();
          event.stopPropagation();
          pointAt(undefined, true);
          return;
        }
        const next = stepSlice(
          indexOf(active?.segment.key),
          slices.length,
          event.key,
          isRightToLeft,
        );
        if (next !== undefined) {
          event.preventDefault();
          pointAt(slices[next], true);
        }
      }),
      onFocus: inPlot((event: FocusEvent<HTMLDivElement>) => {
        // A press takes the slice it lands on, or none.
        if (
          active === undefined &&
          event.currentTarget.matches(':focus-visible')
        ) {
          pointAt(slices[0], true);
        }
      }),
      onBlur: () => pointAt(undefined, false),
    },
  );

  /** With no slice, only what hears the focus leave. */
  const idleProps: HTMLAttributes<HTMLDivElement> = focusProps;

  return {
    active: pinned ?? active,
    pinned,
    unpin: () => {
      pointAt(pinned, false);
      setPinnedKey(undefined);
    },
    spoken: isSpoken ? active : undefined,
    isFocusVisible,
    plotProps: slices.length > 0 ? plotProps : idleProps,
  };
};
