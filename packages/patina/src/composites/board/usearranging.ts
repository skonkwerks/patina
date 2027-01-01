'use client';

import { useEffect, useRef, useState } from 'react';
import { useLocale } from 'react-aria';

import { useMessages } from '../../internal/messages.js';
import type { ArrangeMeans } from './context.js';
import { leastSpansOf } from './layout.js';
import {
  arranged,
  type ArrangeKind,
  type Direction,
  type Placed,
  stepped,
} from './places.js';
import { useStatus } from './status.js';
import type { BoardEntry, BoardPosition } from './types.js';

type Arranging = Readonly<{
  id: string;
  kind: ArrangeKind;
  means: ArrangeMeans;
  /** Where the item stood when the pointer took it. */
  origin: BoardPosition;
  /** Where the person has taken it. */
  target: BoardPosition;
}>;

const MIRRORED = {
  left: 'right',
  right: 'left',
  up: 'up',
  down: 'down',
} as const satisfies Record<Direction, Direction>;

type ArrangingOptions = Readonly<{
  isReadOnly: boolean;
  /** The places in the layout, before any change under way. */
  places: readonly Placed[];
  items: readonly BoardEntry[];
  columns: number;
  fullColumns: number;
  /** How far apart two columns and two rows start, in pixels. */
  pitch: Readonly<{ x: number; y: number }>;
  onArranged: (places: readonly Placed[]) => void;
}>;

/**
 * An item being moved or resized. The board is drawn at `preview`; the layout changes once, when
 * the person finishes, and not at all when they cancel. `status` says each step for assistive
 * technology, which cannot see the board change.
 */
export const useArranging = ({
  isReadOnly,
  places,
  items,
  columns,
  fullColumns,
  pitch,
  onArranged,
}: ArrangingOptions) => {
  const words = useMessages().board;
  const { direction: reading } = useLocale();
  const [status, say] = useStatus();
  const [held, setHeld] = useState<Arranging | undefined>(undefined);
  // The same, for the handlers: a pointer can move and let go before the board is drawn again.
  const latest = useRef<Arranging | undefined>(undefined);
  // The places the handlers start from: a change just kept, until the board is drawn with it.
  const base = useRef(places);
  useEffect(() => {
    base.current = places;
  });
  const hold = (next: Arranging | undefined) => {
    latest.current = next;
    setHeld(next);
  };

  const isPossible = (given: Arranging | undefined) =>
    given !== undefined &&
    !isReadOnly &&
    places.some((place) => place.id === given.id);
  const arranging = isPossible(held) ? held : undefined;
  // The app took the item off the board, or made the board read-only, while a person held it.
  if (held !== undefined && arranging === undefined) {
    setHeld(undefined);
  }
  const now = () => (isPossible(latest.current) ? latest.current : undefined);

  const entryOf = (id: string) => items.find((item) => item.id === id);
  const placesFor = (given: Arranging | undefined, from: readonly Placed[]) =>
    given === undefined
      ? from
      : arranged(
          from,
          given.id,
          given.kind,
          given.target,
          columns,
          leastSpansOf(entryOf(given.id), columns, fullColumns),
        );

  const aim = (current: Arranging, target: BoardPosition) => {
    const { target: last } = current;
    if (
      target.column !== last.column ||
      target.row !== last.row ||
      target.columnSpan !== last.columnSpan ||
      target.rowSpan !== last.rowSpan
    ) {
      hold({ ...current, target });
    }
  };

  /** Ends what is under way and keeps it. */
  const keep = () => {
    const current = now();
    const from = base.current;
    const kept = placesFor(current, from);
    hold(undefined);
    base.current = kept;
    if (kept !== from) {
      onArranged(kept);
    }
  };

  return {
    arranging,
    preview: placesFor(arranging, places),
    status,
    say,
    begin: (id: string, kind: ArrangeKind, means: ArrangeMeans) => {
      // Taking one item while another is held keeps the other's change first.
      keep();
      const origin = base.current.find((place) => place.id === id);
      if (origin !== undefined) {
        hold({ id, kind, means, origin, target: origin });
        say(means === 'steps' ? words.stepsText : '');
      }
    },
    dragTo: (x: number, y: number) => {
      const current = now();
      if (current === undefined) {
        return;
      }
      const { kind, origin } = current;
      const across = Math.round((reading === 'rtl' ? -x : x) / pitch.x);
      const down = Math.round(y / pitch.y);
      aim(
        current,
        kind === 'move'
          ? {
              ...origin,
              column: origin.column + across,
              row: Math.max(0, origin.row + down),
            }
          : {
              ...origin,
              columnSpan: origin.columnSpan + across,
              rowSpan: origin.rowSpan + down,
            },
      );
    },
    step: (direction: Direction) => {
      const current = now();
      const entry = current && entryOf(current.id);
      if (current === undefined || entry === undefined) {
        return;
      }
      const { id, kind, target } = current;
      const next = stepped(
        base.current,
        id,
        kind,
        target,
        // The columns are counted from the start edge, which is at the right from right to left.
        reading === 'rtl' ? MIRRORED[direction] : direction,
        columns,
        leastSpansOf(entry, columns, fullColumns),
      );
      if (next === undefined) {
        say(words.edgeText);
        return;
      }
      aim(current, next);
      const place = placesFor({ ...current, target: next }, base.current).find(
        (other) => other.id === id,
      );
      if (place !== undefined) {
        say(
          kind === 'move'
            ? words.placeText(entry.title, place.column + 1, place.row + 1)
            : words.sizeText(entry.title, place.columnSpan, place.rowSpan),
        );
      }
    },
    finish: () => {
      const current = now();
      keep();
      if (current?.means === 'steps') {
        say(words.finishedText(entryOf(current.id)?.title ?? ''));
      }
    },
    cancel: () => {
      hold(undefined);
      say(words.cancelledText);
    },
  };
};
