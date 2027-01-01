'use client';

import {
  type HTMLAttributes,
  type KeyboardEvent,
  type PointerEvent,
  type SyntheticEvent,
  useState,
} from 'react';
import { mergeProps, useFocusRing, usePress } from 'react-aria';

import {
  type CrosshairKey,
  crosshairStep,
  nearestPosition,
} from '../../internal/chart/positions.js';
import type { Scale } from '../../internal/chart/scale.js';
import type { Zoom } from './zoom.js';
import { type PagePlace, useZoomDrag } from './zoomdrag.js';

const CROSSHAIR_KEYS: readonly string[] = [
  'ArrowLeft',
  'ArrowRight',
  'Home',
  'End',
  'PageUp',
  'PageDown',
] satisfies readonly CrosshairKey[];

const isCrosshairKey = (key: string): key is CrosshairKey =>
  CROSSHAIR_KEYS.includes(key);

/** The arrows that follow an x axis running down the plot, as the keys they stand for. */
const DOWN_KEYS: Readonly<Record<string, CrosshairKey>> = {
  ArrowUp: 'ArrowLeft',
  ArrowDown: 'ArrowRight',
};

type CrosshairOptions = Readonly<{
  /** Every x a series has a value at, in order: where the crosshair may stand. */
  positions: readonly number[];
  /** The x axis' scale, to find the x nearest the pointer. */
  scale: Scale;
  isRightToLeft: boolean;
  /** Whether the x axis runs down the plot, so the pointer's height finds the x. */
  isInverted: boolean;
  /** Whether a press pins the tooltip: not in a chart without one. */
  hasTooltip: boolean;
  zoom: Zoom;
}>;

/**
 * A handler for what happens in the plot itself: React hands the plot the events of the pinned
 * tooltip too, whose popover it owns though the page has it elsewhere.
 */
export const inPlot =
  <E extends SyntheticEvent<HTMLElement>>(handler: (event: E) => void) =>
  (event: E) => {
    if (
      event.target instanceof Node &&
      event.currentTarget.contains(event.target)
    ) {
      handler(event);
    }
  };

/** The fewest x values there must be for a range of them to be narrower than all. */
export const LEAST_TO_ZOOM = 3;

/**
 * The crosshair: the x it stands at, moved by the pointer to the nearest x and by the keyboard from
 * one x to the next. Focus sets it on the last x, the newest in time; leaving it clears it, and so
 * does Escape. After each move from the keyboard, `spokenAt` is the x whose values the live
 * readout says, so a screen reader hears every series' value as the crosshair moves. A press on
 * the plot pins the tooltip (`pinned`): a pointer's, at the x it lands nearest, since a tap moves
 * no pointer first; Enter's, Space's or assistive technology's, where the crosshair stands.
 * `unpin` closes it and leaves the crosshair there. A pinned x no longer drawn (its series hidden,
 * or new data read) unpins. In a chart that zooms, a drag chooses a range (`choosing`), and in the
 * zoom mode a press takes the x for an end of one instead of pinning; Escape leaves the mode.
 */
export const useCrosshair = ({
  positions,
  scale,
  isRightToLeft,
  isInverted,
  hasTooltip,
  zoom,
}: CrosshairOptions) => {
  const [pinnedAt, setPinnedAt] = useState<number | undefined>(undefined);
  const pinned =
    pinnedAt !== undefined && positions.includes(pinnedAt)
      ? pinnedAt
      : undefined;
  const [active, setActive] = useState<number | undefined>(undefined);
  // An x no longer drawn (its series hidden, or new data read) leaves no crosshair behind.
  const crosshair =
    active !== undefined && positions.includes(active) ? active : undefined;
  const { focusProps, isFocusVisible, isFocused } = useFocusRing();
  // Forgotten, not only unseen, so neither is back when new data has that x again.
  if (pinnedAt !== pinned) {
    setPinnedAt(undefined);
  }
  if (active !== crosshair) {
    setActive(undefined);
  }
  // Whether the keyboard moved the crosshair last, so the readout says where it stands.
  const [isSpoken, setIsSpoken] = useState(false);

  const moveTo = (index: number, byKey: boolean) => {
    setIsSpoken(byKey);
    setActive(index < 0 ? undefined : positions[index]);
  };

  const nearestTo = (element: HTMLElement, place: PagePlace) => {
    const box = element.getBoundingClientRect();
    return positions[
      nearestPosition(
        positions,
        scale.valueAt(
          isInverted ? place.clientY - box.top : place.clientX - box.left,
        ),
      )
    ];
  };
  const { drag, wasDragged, onPointerDown } = useZoomDrag({
    isEnabled: zoom.isZoomable && positions.length >= LEAST_TO_ZOOM,
    nearestTo,
    onSelect: zoom.select,
  });

  /** A press at an x: an end of the range to zoom into, while one is chosen, or a pin. */
  const pressAt = (x: number) => {
    if (zoom.isChoosing) {
      zoom.choose(x);
    } else if (hasTooltip) {
      setPinnedAt(x);
    }
  };

  const { pressProps } = usePress({
    onPress: (event) => {
      if (event.pointerType === 'keyboard' || event.pointerType === 'virtual') {
        if (crosshair !== undefined) {
          pressAt(crosshair);
        }
        return;
      }
      if (wasDragged()) {
        return;
      }
      // The press's place is from the plot's start, as the scale measures it.
      const x =
        positions[
          nearestPosition(
            positions,
            scale.valueAt(isInverted ? event.y : event.x),
          )
        ];
      if (x !== undefined) {
        setIsSpoken(false);
        setActive(x);
        pressAt(x);
      }
    },
  });

  const ownProps = {
    tabIndex: 0,
    onPointerDown: inPlot(onPointerDown),
    onPointerMove: inPlot((event: PointerEvent<HTMLDivElement>) => {
      const x = nearestTo(event.currentTarget, event);
      moveTo(x === undefined ? -1 : positions.indexOf(x), false);
    }),
    onPointerLeave: () => {
      if (!isFocused) {
        moveTo(-1, false);
      }
    },
    onKeyDown: inPlot((event: KeyboardEvent<HTMLDivElement>) => {
      if (event.key === 'Escape' && zoom.isChoosing) {
        // Escape does this alone: a dialog around the chart stays open.
        event.preventDefault();
        event.stopPropagation();
        zoom.exit();
        return;
      }
      if (event.key === 'Escape' && crosshair !== undefined) {
        event.preventDefault();
        event.stopPropagation();
        moveTo(-1, true);
        return;
      }
      const key = isInverted ? (DOWN_KEYS[event.key] ?? event.key) : event.key;
      if (!isCrosshairKey(key)) {
        return;
      }
      event.preventDefault();
      const index = crosshair === undefined ? -1 : positions.indexOf(crosshair);
      moveTo(
        crosshairStep(
          index,
          positions.length,
          key,
          isRightToLeft && !isInverted,
        ),
        true,
      );
    }),
    onFocus: inPlot(() => {
      if (crosshair === undefined && positions.length > 0) {
        moveTo(positions.length - 1, true);
      }
    }),
    onBlur: () => {
      moveTo(-1, false);
    },
  };

  /** The plot's handlers and focus stop, while it has a crosshair to move. */
  const plotProps: HTMLAttributes<HTMLDivElement> = mergeProps(
    pressProps,
    focusProps,
    ownProps,
  );

  /** With nothing to move through, only what hears the focus leave. */
  const idleProps: HTMLAttributes<HTMLDivElement> = focusProps;

  /** Closes the pinned tooltip and leaves the crosshair where it was pinned, without a readout. */
  const unpin = () => {
    if (pinned !== undefined) {
      setIsSpoken(false);
      setActive(pinned);
    }
    setPinnedAt(undefined);
  };

  // The range being chosen: a drag's, or from the first end pressed to where the crosshair stands.
  const choosing =
    drag ??
    (zoom.isChoosing && crosshair !== undefined
      ? { from: zoom.start ?? crosshair, to: crosshair }
      : undefined);

  return {
    crosshair: drag?.to ?? crosshair,
    choosing,
    pinned: choosing === undefined ? pinned : undefined,
    unpin,
    spokenAt: isSpoken ? crosshair : undefined,
    isFocusVisible,
    plotProps,
    idleProps,
  };
};
