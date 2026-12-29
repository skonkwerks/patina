import { useMemo, useState } from 'react';

import type { SeriesModel } from './model.js';

/**
 * Which series the chart shows: the app's `visibleSeries` while it gives them, or else the chart's
 * own, every legend item but those the reader hid. The chart keeps the series hidden, not those
 * shown, so a series that comes later shows. A series linked to another shows and hides with its
 * leader. `toggle` shows or hides one legend item and tells the app the series shown after it.
 */
export const useVisibleSeries = (
  models: readonly SeriesModel[],
  visibleSeries: readonly string[] | undefined,
  onVisibleSeriesChange: ((visible: string[]) => void) | undefined,
) => {
  const [hidden, setHidden] = useState<ReadonlySet<string>>(() => new Set());
  const { legendItems, visible, shown } = useMemo(() => {
    const leaders = models.filter((model) => model.legendKey === model.key);
    const keys = leaders.map((model) => model.key);
    const shownKeys = new Set(
      visibleSeries ?? keys.filter((key) => !hidden.has(key)),
    );
    return {
      legendItems: leaders,
      visible: shownKeys,
      shown: models.filter((model) => shownKeys.has(model.legendKey)),
    };
  }, [models, visibleSeries, hidden]);

  const toggle = (key: string, isShown: boolean) => {
    if (visibleSeries === undefined) {
      const next = new Set(hidden);
      if (isShown) {
        next.delete(key);
      } else {
        next.add(key);
      }
      setHidden(next);
    }
    onVisibleSeriesChange?.(
      legendItems
        .map((model) => model.key)
        .filter((each) => (each === key ? isShown : visible.has(each))),
    );
  };

  return { legendItems, visible, shown, toggle };
};
