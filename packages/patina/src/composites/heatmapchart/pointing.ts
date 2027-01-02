'use client';

import {
  type FocusEvent,
  type HTMLAttributes,
  type KeyboardEvent,
  type PointerEvent,
  useState,
} from 'react';
import { mergeProps, useFocusRing, usePress } from 'react-aria';

import { inPlot } from '../cartesianchart/crosshair.js';
import { type Grid, type Spot, spotAt, stepSpot } from './geometry.js';
import type { HeatmapModel } from './model.js';

/** A cell by its categories, which stay its own when new data moves it. */
type CellId = Readonly<{ x: string; y: string }>;

type PointingOptions = Readonly<{
  model: HeatmapModel;
  grid: Grid;
  /** Whether there are cells to point at. */
  isActive: boolean;
  hasTooltip: boolean;
  /** What a press does in place of pinning the tooltip. */
  onPress: ((spot: Spot) => void) | undefined;
}>;

/**
 * The cell pointed at: the one under the pointer, or the one the arrow keys moved to. Focus starts on
 * the first; leaving the plot, and Escape, point at none. After each move from the keyboard, `spoken`
 * is the cell whose words the live readout says. A press, or Enter or Space, pins the tooltip or is
 * the app's.
 */
export const usePointing = ({
  model,
  grid,
  isActive,
  hasTooltip,
  onPress,
}: PointingOptions) => {
  const [activeId, setActiveId] = useState<CellId | undefined>(undefined);
  // Kept apart: the pinned tooltip takes the focus from the plot, which then points at nothing.
  const [pinnedId, setPinnedId] = useState<CellId | undefined>(undefined);
  const [isSpoken, setIsSpoken] = useState(false);
  const { focusProps, isFocusVisible, isFocused } = useFocusRing();
  const spotOf = (id: CellId | undefined): Spot | undefined => {
    if (id === undefined || !isActive) {
      return undefined;
    }
    const row = model.rows.findIndex((each) => each.id === id.y);
    const column = model.columns.findIndex((each) => each.id === id.x);
    return row < 0 || column < 0 ? undefined : { row, column };
  };
  const pinned = hasTooltip ? spotOf(pinnedId) : undefined;
  const spot = pinned ?? spotOf(activeId);
  // A cell that goes is forgotten, not only unseen, so it is not back with new data.
  if (activeId !== undefined && spotOf(activeId) === undefined) {
    setActiveId(undefined);
  }
  if (pinnedId !== undefined && pinned === undefined) {
    setPinnedId(undefined);
  }

  const idOf = (at: Spot | undefined) =>
    at === undefined ? undefined : model.cells[at.row]?.[at.column];
  const pointAt = (next: Spot | undefined, byKey: boolean) => {
    const id = idOf(next);
    setIsSpoken(byKey);
    // The same cell stays the same, so a pointer moving inside it draws nothing again.
    setActiveId((last) => (last?.x === id?.x && last?.y === id?.y ? last : id));
  };
  const { pressProps } = usePress({
    onPress: (event) => {
      const isPointer =
        event.pointerType !== 'keyboard' && event.pointerType !== 'virtual';
      const pressed = isPointer ? spotAt(grid, event.x, event.y) : spot;
      if (pressed === undefined) {
        return;
      }
      if (isPointer) {
        pointAt(pressed, false);
      }
      if (onPress !== undefined) {
        onPress(pressed);
      } else if (hasTooltip) {
        setPinnedId(idOf(pressed));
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
        const next = spotAt(
          grid,
          event.clientX - box.left,
          event.clientY - box.top,
        );
        if (next !== undefined) {
          pointAt(next, false);
        }
      }),
      onPointerLeave: () => {
        if (!isFocused) {
          pointAt(undefined, false);
        }
      },
      onKeyDown: inPlot((event: KeyboardEvent<HTMLDivElement>) => {
        if (event.key === 'Escape' && spot !== undefined) {
          // Escape does this alone: a dialog around the chart stays open.
          event.preventDefault();
          event.stopPropagation();
          pointAt(undefined, true);
          return;
        }
        if (event.altKey || event.metaKey) {
          return;
        }
        const next = stepSpot(spot, grid, event);
        if (next !== undefined) {
          event.preventDefault();
          pointAt(next, true);
        }
      }),
      onFocus: inPlot((event: FocusEvent<HTMLDivElement>) => {
        // A press takes the cell it lands on.
        if (
          spot === undefined &&
          event.currentTarget.matches(':focus-visible')
        ) {
          pointAt({ row: 0, column: 0 }, true);
        }
      }),
      onBlur: () => pointAt(undefined, false),
    },
  );
  /** With no cell, only what hears the focus leave. */
  const idleProps: HTMLAttributes<HTMLDivElement> = focusProps;
  return {
    spot,
    isPinned: pinned !== undefined,
    unpin: () => {
      pointAt(pinned, false);
      setPinnedId(undefined);
    },
    isSpoken,
    isFocusVisible: isActive && isFocusVisible,
    plotProps: isActive ? plotProps : idleProps,
  };
};
