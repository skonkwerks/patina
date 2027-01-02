'use client';

import {
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';

import { type Prepared, prepareMask, writeMask } from './maskimage.js';
import type { MaskFormat } from './pixels.js';
import {
  EMPTY_SNAPSHOT,
  forEachRun,
  forEachSpan,
  type Point,
  type Raster,
  rasterOf,
  type Size,
  type Snapshot,
  snapshotOf,
} from './raster.js';

/** The painted area of a picture at one moment. */
export type PaintedMask = Readonly<{
  /** Whether nothing is painted. */
  isEmpty: boolean;
  /**
   * Creates a PNG of the mask in the `maskFormat`, with the width and height of the picture. It
   * rejects if the browser cannot encode it.
   */
  toBlob: () => Promise<Blob>;
}>;

/** The picture once it can be painted on. */
type Ready = Readonly<{ size: Size; hasMaskError: boolean }>;

type PaintingOptions = Readonly<{
  defaultMask: string | Blob | undefined;
  maskFormat: MaskFormat;
  onChange: ((mask: PaintedMask) => void) | undefined;
  onError: (() => void) | undefined;
  onMaskError: (() => void) | undefined;
}>;

/** The stroke being drawn. */
type Live = {
  radius: number;
  isErasing: boolean;
  last: Point;
  isTouching: boolean;
};

/**
 * What is painted on one picture. Its state is the mask after each step (a stroke, or a clear), from
 * the one the painter was opened with, so Undo goes back to the one before. Two things follow it
 * outside React, changed in handlers and effects only: the raster, a byte for each of the picture's
 * pixels, and the canvas that shows it, drawn in whole pixels so both are the same.
 */
export const usePainting = ({
  defaultMask,
  maskFormat,
  onChange,
  onError,
  onMaskError,
}: PaintingOptions) => {
  const canvas = useRef<HTMLCanvasElement>(null);
  const raster = useRef<Raster>(new Uint8Array());
  const live = useRef<Live>(undefined);
  const drawnColor = useRef('');
  const isRefused = useRef(false);
  const [size, setSize] = useState<Size>();
  const [error, setError] = useState<'picture' | 'size'>();
  const [ready, setReady] = useState<Ready>();
  const [history, setHistory] = useState<readonly Snapshot[]>([]);
  const shown = history.at(-1) ?? EMPTY_SNAPSHOT;

  const maskOf = (of: Size, snapshot: Snapshot): PaintedMask => ({
    isEmpty: snapshot.paintedCount === 0,
    toBlob: () => writeMask(rasterOf(snapshot, of), of, maskFormat),
  });

  /** Says once why the picture cannot be painted on, however many events say so. */
  const refuse = (why: 'picture' | 'size') => {
    if (!isRefused.current) {
      isRefused.current = true;
      setError(why);
      onError?.();
    }
  };

  const onPrepared = useEffectEvent((of: Size, prepared: Prepared) => {
    if (prepared === 'size') {
      refuse('size');
      return;
    }
    const { first, hasMaskError } = prepared;
    raster.current = rasterOf(first, of);
    setHistory([first]);
    setReady({ size: of, hasMaskError });
    onChange?.(maskOf(of, first));
    if (hasMaskError) {
      onMaskError?.();
    }
  });
  const startPreparing = useEffectEvent((of: Size) =>
    prepareMask(of, defaultMask, maskFormat),
  );
  // The browser's canvas and image decoder prepare the mask, once the picture says its size.
  useEffect(() => {
    if (size === undefined) {
      return;
    }
    let isCurrent = true;
    void startPreparing(size).then((prepared) => {
      if (isCurrent) {
        onPrepared(size, prepared);
      }
    });
    return () => {
      isCurrent = false;
    };
  }, [size]);

  /** The canvas' context, and the color its token has now, which it then draws in. */
  const contextNow = () => {
    const context = canvas.current?.getContext('2d');
    if (!canvas.current || !context) {
      return undefined;
    }
    const { color } = getComputedStyle(canvas.current);
    context.fillStyle = color;
    return { context, color };
  };

  const redraw = (of: Size) => {
    const now = contextNow();
    if (now) {
      const { context, color } = now;
      drawnColor.current = color;
      context.clearRect(0, 0, of.width, of.height);
      forEachRun(raster.current, of, (row, start, end) => {
        context.fillRect(start, row, end - start, 1);
      });
    } else {
      // The browser had room for the picture's pixels, and has none left for the canvas that shows them.
      refuse('size');
    }
  };
  const onReady = useEffectEvent(redraw);
  useLayoutEffect(() => {
    if (ready) {
      onReady(ready.size);
    }
  }, [ready]);

  /** Takes `next` for the history, whose last mask the raster already holds. */
  const settle = (of: Size, next: readonly Snapshot[]) => {
    setHistory(next);
    onChange?.(maskOf(of, next.at(-1) ?? EMPTY_SNAPSHOT));
  };

  /** Shows a mask in place of what is drawn. */
  const show = (of: Size, snapshot: Snapshot) => {
    raster.current = rasterOf(snapshot, of);
    redraw(of);
  };

  const extend = (points: readonly Point[]) => {
    const current = live.current;
    const now = contextNow();
    if (!ready || !current || !now) {
      return;
    }
    const { context } = now;
    const draw = (row: number, start: number, end: number) => {
      if (current.isErasing) {
        context.clearRect(start, row, end - start, 1);
      } else {
        context.fillRect(start, row, end - start, 1);
      }
    };
    // The spans of one event's points nearly all overlap, so each row is drawn once for them all.
    const rows = new Map<number, { start: number; end: number }>();
    for (const point of points) {
      forEachSpan(
        current.last,
        point,
        current.radius,
        ready.size,
        (row, start, end) => {
          const from = row * ready.size.width;
          raster.current.fill(
            current.isErasing ? 0 : 1,
            from + start,
            from + end,
          );
          const held = rows.get(row);
          if (held && start <= held.end && end >= held.start) {
            held.start = Math.min(held.start, start);
            held.end = Math.max(held.end, end);
            return;
          }
          if (held) {
            draw(row, held.start, held.end);
          }
          rows.set(row, { start, end });
        },
      );
      current.last = point;
    }
    rows.forEach(({ start, end }, row) => draw(row, start, end));
    current.isTouching ||= rows.size > 0;
  };

  return {
    canvas,
    size: ready?.size,
    error,
    hasMaskError: ready?.hasMaskError ?? false,
    /** The painted share of the picture, from 0 to 1. */
    share: ready
      ? shown.paintedCount / (ready.size.width * ready.size.height)
      : 0,
    canUndo: history.length > 1,
    onPictureLoad: (of: Size) => {
      if (of.width === 0 || of.height === 0) {
        refuse('picture');
      } else {
        setSize((known) => known ?? of);
      }
    },
    onPictureError: () => refuse('picture'),
    begin: (point: Point, radius: number, isErasing: boolean) => {
      if (!ready) {
        return;
      }
      // The theme may have changed since the canvas was drawn.
      if (contextNow()?.color !== drawnColor.current) {
        redraw(ready.size);
      }
      live.current = { radius, isErasing, last: point, isTouching: false };
      extend([point]);
    },
    extend,
    /** Ends the stroke; one that never reached the picture is no step to undo. */
    end: () => {
      const current = live.current;
      live.current = undefined;
      if (ready && current?.isTouching) {
        settle(ready.size, [
          ...history,
          snapshotOf(raster.current, ready.size),
        ]);
      }
    },
    /** Takes back the stroke being drawn, as when the browser takes the touch for its own. */
    cancel: () => {
      if (ready && live.current) {
        live.current = undefined;
        show(ready.size, shown);
      }
    },
    undo: () => {
      if (ready && !live.current && history.length > 1) {
        const next = history.slice(0, -1);
        show(ready.size, next.at(-1) ?? EMPTY_SNAPSHOT);
        settle(ready.size, next);
      }
    },
    clear: () => {
      if (ready && !live.current && shown.paintedCount > 0) {
        show(ready.size, EMPTY_SNAPSHOT);
        settle(ready.size, [...history, EMPTY_SNAPSHOT]);
      }
    },
  };
};

export type Painting = ReturnType<typeof usePainting>;
