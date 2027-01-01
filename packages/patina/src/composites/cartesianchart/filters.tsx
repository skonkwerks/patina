'use client';

import type { Messages } from '../../internal/messages.js';
import type { SeriesModel } from './model.js';
import { SeriesFilter } from './seriesfilter.js';
import type { cartesianChartStyles } from './styles.js';
import type { CartesianChartFilter } from './types.js';

type ChartFiltersProps = Readonly<{
  filter: CartesianChartFilter | undefined;
  legendItems: readonly Pick<SeriesModel, 'key' | 'name'>[];
  visible: ReadonlySet<string>;
  onVisibleChange: (visible: readonly string[]) => void;
  messages: Messages['chart'];
  styles: ReturnType<typeof cartesianChartStyles>;
}>;

/**
 * The row at the chart's top: the choice of the series shown, then the app's own controls, at the
 * row's end or from its start (`filter.align`); nothing when the chart has neither. A falsy slot,
 * such as `isShown && <Picker />`, is none.
 */
export const ChartFilters = ({
  filter,
  legendItems,
  visible,
  onVisibleChange,
  messages,
  styles,
}: ChartFiltersProps) => {
  const hasSeriesFilter =
    filter?.seriesFilter === true && legendItems.length > 0;
  if (!hasSeriesFilter && !filter?.additionalFilters) {
    return null;
  }
  return (
    <div className={styles.filters({ align: filter.align })}>
      {hasSeriesFilter && (
        <SeriesFilter
          items={legendItems}
          visible={visible}
          onChange={onVisibleChange}
          messages={messages}
          className={styles.seriesFilter()}
        />
      )}
      {filter.additionalFilters}
    </div>
  );
};
