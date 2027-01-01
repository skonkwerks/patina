'use client';

import {
  type HTMLAttributes,
  type KeyboardEvent,
  type PointerEvent,
  useState,
} from 'react';
import {
  mergeProps,
  useFocusRing,
  useFocusVisible,
  usePress,
} from 'react-aria';

import { inPlot } from '../cartesianchart/crosshair.js';
import type { Zoom } from '../cartesianchart/zoom.js';
import { useZoomDrag } from '../cartesianchart/zoomdrag.js';
import { stopAt, type TimelineGeometry } from './geometry.js';
import type { RowSelection } from './selection.js';
import {
  firstPlace,
  placeAfterKey,
  type StopPlace,
  stopUnder,
} from './stops.js';

type ReachOptions = Readonly<{
  geometry: TimelineGeometry;
  rowHeight: number;
  hasTooltip: boolean;
  isRightToLeft: boolean;
  selection: RowSelection;
  zoom: Zoom;
}>;

/** The stop reached, by a mark in it, and what reached it. */
type Active = Readonly<{
  key: string;
  by: 'pointer' | 'focus' | 'keyboard';
  /** Where along the plot the pointer came to it, in pixels, where its tooltip stands. */
  x?: number | undefined;
}>;

/**
 * The stop the pointer or the keyboard is at, and the one whose tooltip is pinned. Each is kept by
 * a mark's key, so new data, a new size or a zoom moves it with its mark, and it goes only when its
 * mark does. A press goes where the pointer would be: on a row it selects the row, in a chart whose
 * rows are selected, or else pins the tooltip, as it does on an event. While a range is chosen to
 * zoom into, a press takes the time under the pointer, and a key its stop's.
 */
export const useReach = ({
  geometry,
  rowHeight,
  hasTooltip,
  isRightToLeft,
  selection,
  zoom,
}: ReachOptions) => {
  const { bands, placeOf, x: scale, from, to } = geometry;
  const { focusProps, isFocusVisible, isFocused } = useFocusRing();
  // Whether what the reader last used was the keyboard, wherever the focus was.
  const { isFocusVisible: isByKeyboard } = useFocusVisible();
  const [active, setActive] = useState<Active | undefined>(undefined);
  const [pin, setPin] = useState<Pick<Active, 'key' | 'x'> | undefined>(
    undefined,
  );
  // Where the keyboard last was, while the plot has the focus.
  const [heldKey, setHeldKey] = useState<string | undefined>(undefined);
  const [pointedTime, setPointedTime] = useState<number | undefined>(undefined);

  const place = active === undefined ? undefined : placeOf.get(active.key);
  const pinned =
    pin === undefined || !hasTooltip ? undefined : placeOf.get(pin.key);
  // What is no longer drawn is forgotten, so it is not back when new data has it again.
  if (active !== undefined && place === undefined) {
    setActive(undefined);
  }
  if (pin !== undefined && pinned === undefined) {
    setPin(undefined);
  }

  const go = (next: StopPlace | undefined, by: Active['by'], x?: number) => {
    const stop = stopAt(bands, next);
    if (stop === undefined) {
      setActive(undefined);
    } else if (stop.key !== active?.key || by !== active.by) {
      setActive({ key: stop.key, by, x });
    }
    if (by === 'keyboard') {
      setHeldKey(stop?.key);
    }
  };
  const timeAt = (element: HTMLElement, clientX: number) =>
    Math.round(
      Math.min(
        to,
        Math.max(
          from,
          scale.valueAt(clientX - element.getBoundingClientRect().left),
        ),
      ),
    );
  /** The stop under a point of the window; none past the last row. */
  const under = (
    element: HTMLElement,
    clientX: number,
    clientY: number,
  ): StopPlace | undefined => {
    const { left, top } = element.getBoundingClientRect();
    // The events' row stays in view as the others scroll under it.
    const track = element
      .querySelector('[data-track]')
      ?.getBoundingClientRect();
    const band =
      track !== undefined && clientY < track.bottom
        ? 0
        : Math.floor((clientY - top) / rowHeight);
    const found = bands[band];
    if (found === undefined) {
      return undefined;
    }
    const distance = clientX - left;
    return { band, stop: stopUnder(found, distance, scale.at) };
  };
  const { drag, wasDragged, onPointerDown } = useZoomDrag({
    isEnabled: zoom.isZoomable && geometry.hasNarrowerRange,
    nearestTo: (element, at) => timeAt(element, at.clientX),
    onSelect: zoom.select,
  });

  /** What a press or Enter does at a stop. */
  const act = (at: StopPlace | undefined, by: Active['by'], x?: number) => {
    const stop = stopAt(bands, at);
    if (at === undefined || stop === undefined) {
      return;
    }
    const row = bands[at.band]?.row;
    if (row !== undefined && selection.isSelectable) {
      go(at, by, x);
      selection.toggle(row.id);
    } else {
      go(at, hasTooltip ? 'focus' : by, x);
      setPin(hasTooltip ? { key: stop.key, x } : undefined);
    }
  };
  const { pressProps } = usePress({
    onPress: (event) => {
      if (event.pointerType === 'keyboard' || event.pointerType === 'virtual') {
        const stop = stopAt(bands, place);
        if (!zoom.isChoosing) {
          act(place, 'keyboard');
        } else if (
          stop !== undefined &&
          (stop.kind !== 'span' || Number.isFinite(stop.at))
        ) {
          zoom.choose(stop.place);
        }
        return;
      }
      if (wasDragged() || !(event.target instanceof HTMLElement)) {
        return;
      }
      const box = event.target.getBoundingClientRect();
      const [clientX, clientY] = [box.left + event.x, box.top + event.y];
      if (zoom.isChoosing) {
        zoom.choose(timeAt(event.target, clientX));
      } else {
        act(
          under(event.target, clientX, clientY),
          'pointer',
          clientX - box.left,
        );
      }
    },
  });

  const plotProps: HTMLAttributes<HTMLDivElement> = mergeProps(
    pressProps,
    focusProps,
    {
      tabIndex: 0,
      onPointerDown: inPlot(onPointerDown),
      onPointerMove: inPlot((event: PointerEvent<HTMLDivElement>) => {
        go(
          under(event.currentTarget, event.clientX, event.clientY),
          'pointer',
          event.clientX - event.currentTarget.getBoundingClientRect().left,
        );
        setPointedTime(
          zoom.isChoosing
            ? timeAt(event.currentTarget, event.clientX)
            : undefined,
        );
      }),
      onPointerLeave: () => {
        setPointedTime(undefined);
        if (active?.by === 'pointer' || !isFocused) {
          // The keyboard goes on from where it was.
          go(
            isFocused && heldKey !== undefined
              ? placeOf.get(heldKey)
              : undefined,
            'focus',
          );
        }
      },
      onKeyDown: inPlot((event: KeyboardEvent<HTMLDivElement>) => {
        if (event.key === 'Escape') {
          if (zoom.isChoosing || place !== undefined) {
            // Escape does this alone: a dialog around the chart stays open.
            event.preventDefault();
            event.stopPropagation();
          }
          if (zoom.isChoosing) {
            zoom.exit();
          } else {
            setActive(undefined);
            setHeldKey(undefined);
          }
          return;
        }
        const start = place ?? firstPlace(bands, selection.selected);
        const next = start && placeAfterKey(bands, start, event, isRightToLeft);
        if (next !== undefined) {
          event.preventDefault();
          setPointedTime(undefined);
          go(next, 'keyboard');
        }
      }),
      onFocus: inPlot(() => {
        if (place === undefined) {
          // A press moves the focus here too, and goes to its own stop.
          go(
            firstPlace(bands, selection.selected),
            isByKeyboard ? 'keyboard' : 'focus',
          );
        }
      }),
      onBlur: () => {
        setActive(undefined);
        setHeldKey(undefined);
      },
    },
  );
  /** With nothing to move through, only what hears the focus leave. */
  const idleProps: HTMLAttributes<HTMLDivElement> = focusProps;

  // A row without a start has no time to end a range at.
  const focused = stopAt(bands, place);
  const focusedTime =
    focused !== undefined && Number.isFinite(focused.at)
      ? focused.place
      : undefined;
  const end = pointedTime ?? focusedTime;
  const choosing =
    drag ??
    (zoom.isChoosing && end !== undefined
      ? { from: zoom.start ?? end, to: end }
      : undefined);
  const isPinned = choosing === undefined && pinned !== undefined;
  return {
    place: isPinned ? pinned : place,
    /** Where the pointer came to the stop. */
    enteredX: isPinned ? pin?.x : active?.x,
    pinned: isPinned ? pinned : undefined,
    unpin: () => {
      go(pinned, 'focus', pin?.x);
      setPin(undefined);
    },
    /** The row under the pointer. */
    pointedRow:
      active?.by === 'pointer' && place !== undefined
        ? bands[place.band]?.row?.id
        : undefined,
    isSpoken: active?.by === 'keyboard' && !isPinned,
    choosing,
    isFocusVisible,
    plotProps,
    idleProps,
  };
};

export type Reach = ReturnType<typeof useReach>;
