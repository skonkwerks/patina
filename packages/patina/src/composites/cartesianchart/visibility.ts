'use client';

import { useMemo, useState } from 'react';

import type { SeriesModel } from './model.js';

/** Which parts to show: those named, or every one. */
export type Wanted = readonly string[] | 'all';

/**
 * Which of a chart's parts (its series, or a pie's segments) show, by id: the app's `asked` while it
 * gives them, or else the chart's own, every one but those the reader hid. The chart keeps the ids
 * hidden, not those shown, so a part that comes later shows, and one that goes and comes back is as
 * it was. `show` shows the parts it is asked for and hides the rest, `toggle` shows or hides one;
 * each tells the app the parts shown after it. Parts asked for before there are any are kept until
 * they come.
 */
export const useVisibility = (
  ids: readonly string[],
  asked: readonly string[] | undefined,
  onChange: ((visible: string[]) => void) | undefined,
) => {
  const [hidden, setHidden] = useState<ReadonlySet<string>>(() => new Set());
  const [awaited, setAwaited] = useState<Wanted | undefined>(undefined);

  const hideAllBut = (wanted: Wanted) =>
    setHidden(
      wanted === 'all'
        ? new Set()
        : new Set([
            ...[...hidden].filter((id) => !ids.includes(id)),
            ...ids.filter((id) => !wanted.includes(id)),
          ]),
    );
  if (awaited !== undefined && ids.length > 0) {
    setAwaited(undefined);
    hideAllBut(awaited);
  }
  const visible = useMemo(
    () => new Set(asked ?? ids.filter((id) => !hidden.has(id))),
    [ids, asked, hidden],
  );

  const show = (wanted: Wanted) => {
    if (ids.length === 0) {
      if (asked === undefined) {
        setAwaited(wanted);
      }
      // Every part cannot be named to the app before there is one.
      if (wanted !== 'all') {
        onChange?.([...wanted]);
      }
      return;
    }
    if (asked === undefined) {
      hideAllBut(wanted);
    }
    onChange?.(
      wanted === 'all' ? [...ids] : ids.filter((id) => wanted.includes(id)),
    );
  };

  const toggle = (id: string, isShown: boolean) =>
    show(ids.filter((each) => (each === id ? isShown : visible.has(each))));

  return { visible, show, toggle };
};

/**
 * Which series the chart shows (`useVisibility`), of those that lead a legend item. A series linked
 * to another shows and hides with its leader, and a band linked to two lines shows only while both
 * do.
 */
export const useVisibleSeries = (
  models: readonly SeriesModel[],
  visibleSeries: readonly string[] | undefined,
  onVisibleSeriesChange: ((visible: string[]) => void) | undefined,
) => {
  const { legendItems, keys } = useMemo(() => {
    const leaders = models.filter((model) => model.legendKey === model.key);
    return { legendItems: leaders, keys: leaders.map((model) => model.key) };
  }, [models]);
  const { visible, show, toggle } = useVisibility(
    keys,
    visibleSeries,
    onVisibleSeriesChange,
  );
  const shown = useMemo(
    () =>
      models.filter((model) =>
        model.shownWith.every((key) => visible.has(key)),
      ),
    [models, visible],
  );
  return { legendItems, visible, shown, show, toggle };
};
