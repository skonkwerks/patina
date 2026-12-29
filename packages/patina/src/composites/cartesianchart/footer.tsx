import { IconChartLine, IconTable } from '@tabler/icons-react';

import { ToggleGroup } from '../../aria/togglegroup/component.js';
import { Toggle } from '../../aria/togglegroup/toggle.js';
import type { Layer } from '../../internal/layer.js';
import type { Messages } from '../../internal/messages.js';
import { Legend } from './legend.js';
import type { SeriesModel } from './model.js';
import type { cartesianChartStyles } from './styles.js';

type ChartFooterProps = Readonly<{
  /** The legend's items, or none when the chart has no legend to show. */
  legendItems: readonly SeriesModel[] | undefined;
  visible: ReadonlySet<string>;
  onToggle: (key: string, isVisible: boolean) => void;
  onHighlight: (key: string | undefined) => void;
  legendTitle: string | undefined;
  /** Whether the chart offers its table, and whether the table shows now. */
  hasTableView: boolean;
  isTableShown: boolean;
  onTableShownChange: (isShown: boolean) => void;
  messages: Messages['chart'];
  layer: Layer;
  styles: ReturnType<typeof cartesianChartStyles>;
}>;

/**
 * The row under the drawing: the legend, and at its end the choice of Chart or Table, which shows
 * the chart's data as a table in the drawing's place. Each choice keeps its words, and the one
 * pressed says which view stands.
 */
export const ChartFooter = ({
  legendItems,
  visible,
  onToggle,
  onHighlight,
  legendTitle,
  hasTableView,
  isTableShown,
  onTableShownChange,
  messages,
  layer,
  styles,
}: ChartFooterProps) => (
  <div className={styles.footer()}>
    {legendItems !== undefined && (
      <Legend
        items={legendItems}
        visible={visible}
        onToggle={onToggle}
        onHighlight={onHighlight}
        title={legendTitle}
        label={messages.legendLabel}
        layer={layer}
        styles={styles}
      />
    )}
    {hasTableView && (
      <ToggleGroup
        aria-label={messages.viewLabel}
        size='sm'
        selectedKeys={[isTableShown ? 'table' : 'chart']}
        onSelectionChange={(keys) => onTableShownChange(keys.has('table'))}
        className={styles.viewChoice()}
      >
        <Toggle id='chart'>
          <IconChartLine aria-hidden className={styles.viewIcon()} />
          {messages.chartLabel}
        </Toggle>
        <Toggle id='table'>
          <IconTable aria-hidden className={styles.viewIcon()} />
          {messages.tableLabel}
        </Toggle>
      </ToggleGroup>
    )}
  </div>
);
