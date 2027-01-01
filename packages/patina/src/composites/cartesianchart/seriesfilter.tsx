'use client';

import type { Messages } from '../../internal/messages.js';
import { MultiSelect } from '../multiselect/component.js';
import type { SeriesModel } from './model.js';

type SeriesFilterProps = Readonly<{
  /** The series that lead a legend item. */
  items: readonly Pick<SeriesModel, 'key' | 'name'>[];
  visible: ReadonlySet<string>;
  onChange: (visible: readonly string[]) => void;
  messages: Messages['chart'];
  className: string;
}>;

/**
 * The choice of the series shown, in the chart's filter row: the legend's own choice, as a list
 * that can be searched, for a chart with more series than a legend is quick to read.
 */
export const SeriesFilter = ({
  items,
  visible,
  onChange,
  messages,
  className,
}: SeriesFilterProps) => {
  const chosen = items.filter((series) => visible.has(series.key));
  return (
    <MultiSelect
      aria-label={messages.seriesFilterLabel}
      summary={messages.seriesFilterText(chosen.length, items.length)}
      searchLabel={messages.seriesSearchLabel}
      noMatchesLabel={messages.seriesNoMatchesText}
      clearLabel={messages.seriesClearLabel}
      clearDisabledReason={messages.seriesClearReason}
      options={items.map(({ key, name }) => ({ id: key, label: name }))}
      selectedKeys={new Set(chosen.map((series) => series.key))}
      onSelectionChange={(keys) => {
        const has = (key: string) => keys === 'all' || keys.has(key);
        onChange(items.map((series) => series.key).filter(has));
      }}
      className={className}
    />
  );
};
