import {
  type HTMLAttributes,
  type KeyboardEvent,
  type PointerEvent,
  useState,
} from 'react';
import { mergeProps, useFocusRing, usePress } from 'react-aria';

import {
  type CrosshairKey,
  crosshairStep,
  nearestPosition,
} from '../../internal/chart/positions.js';
import type { Scale } from '../../internal/chart/scale.js';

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

type CrosshairOptions = Readonly<{
  /** Every x a series has a value at, in order: where the crosshair may stand. */
  positions: readonly number[];
  /** The x axis' scale, to find the x nearest the pointer. */
  scale: Scale;
  isRightToLeft: boolean;
}>;

/**
 * The crosshair: the x it stands at, moved by the pointer to the nearest x and by the keyboard from
 * one x to the next. Focus sets it on the last x, the newest in time; leaving it clears it, and so
 * does Escape. After each move from the keyboard, `spokenAt` is the x whose values the live
 * readout says, so a screen reader hears every series' value as the crosshair moves. A press on
 * the plot pins the tooltip (`pinned`): a pointer's, at the x it lands nearest, since a tap moves
 * no pointer first; Enter's, Space's or assistive technology's, where the crosshair stands.
 * `unpin` closes it and leaves the crosshair there. A pinned x no longer drawn (its series hidden,
 * or new data read) unpins.
 */
export const useCrosshair = ({
  positions,
  scale,
  isRightToLeft,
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
  // Whether the keyboard moved the crosshair last, so the readout says where it stands.
  const [isSpoken, setIsSpoken] = useState(false);

  const moveTo = (index: number, byKey: boolean) => {
    setIsSpoken(byKey);
    setActive(index < 0 ? undefined : positions[index]);
  };

  const { pressProps } = usePress({
    onPress: (event) => {
      if (event.pointerType === 'keyboard' || event.pointerType === 'virtual') {
        if (crosshair !== undefined) {
          setPinnedAt(crosshair);
        }
        return;
      }
      // The press's place is from the plot's start, as the scale measures it.
      const x = positions[nearestPosition(positions, scale.valueAt(event.x))];
      if (x !== undefined) {
        setIsSpoken(false);
        setActive(x);
        setPinnedAt(x);
      }
    },
  });

  const ownProps = {
    tabIndex: 0,
    onPointerMove: (event: PointerEvent<HTMLDivElement>) => {
      const box = event.currentTarget.getBoundingClientRect();
      moveTo(
        nearestPosition(positions, scale.valueAt(event.clientX - box.left)),
        false,
      );
    },
    onPointerLeave: () => {
      if (!isFocused) {
        moveTo(-1, false);
      }
    },
    onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => {
      if (event.key === 'Escape' && crosshair !== undefined) {
        event.preventDefault();
        moveTo(-1, true);
        return;
      }
      if (!isCrosshairKey(event.key)) {
        return;
      }
      event.preventDefault();
      const index = crosshair === undefined ? -1 : positions.indexOf(crosshair);
      moveTo(
        crosshairStep(index, positions.length, event.key, isRightToLeft),
        true,
      );
    },
    onFocus: () => {
      if (crosshair === undefined && positions.length > 0) {
        moveTo(positions.length - 1, true);
      }
    },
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

  /** Closes the pinned tooltip and leaves the crosshair where it was pinned, without a readout. */
  const unpin = () => {
    if (pinned !== undefined) {
      setIsSpoken(false);
      setActive(pinned);
    }
    setPinnedAt(undefined);
  };

  return {
    crosshair,
    pinned,
    unpin,
    spokenAt: isSpoken ? crosshair : undefined,
    isFocusVisible,
    plotProps,
  };
};
