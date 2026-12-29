import { ToggleButton, ToggleButtonGroup } from 'react-aria-components';

import type { Layer } from '../../internal/layer.js';
import type { SeriesModel } from './model.js';
import { SeriesKey } from './serieskey.js';
import { type cartesianChartStyles, legendItemStyles } from './styles.js';

type Styles = ReturnType<typeof cartesianChartStyles>;

type LegendProps = Readonly<{
  /** The series that lead a legend item: none linked to another. */
  items: readonly SeriesModel[];
  visible: ReadonlySet<string>;
  onToggle: (key: string, isVisible: boolean) => void;
  onHighlight: (key: string | undefined) => void;
  title: string | undefined;
  label: string;
  layer: Layer;
  styles: Styles;
}>;

/**
 * The legend under the plot: each series' key and name, a toggle pressed while its series is shown,
 * which shows or hides the series and the ones linked to it. The toggles are React Aria's
 * `ToggleButtonGroup`, a toolbar: one Tab stop, and the arrow keys move between them. Pointing at
 * an item or focusing it makes the other series give way, so its own stands out.
 */
export const Legend = ({
  items,
  visible,
  onToggle,
  onHighlight,
  title,
  label,
  layer,
  styles,
}: LegendProps) => (
  <div className={styles.legend()}>
    {title !== undefined && (
      <div aria-hidden className={styles.legendTitle()}>
        {title}
      </div>
    )}
    <ToggleButtonGroup
      selectionMode='multiple'
      selectedKeys={visible}
      onSelectionChange={(selected) => {
        for (const series of items) {
          if (selected.has(series.key) !== visible.has(series.key)) {
            onToggle(series.key, selected.has(series.key));
          }
        }
      }}
      aria-label={title ?? label}
      className={styles.legendItems()}
    >
      {items.map((series) => (
        <ToggleButton
          key={series.key}
          id={series.key}
          onHoverStart={() => onHighlight(series.key)}
          onHoverEnd={() => onHighlight(undefined)}
          onFocus={() => onHighlight(series.key)}
          onBlur={() => onHighlight(undefined)}
          className={({ isSelected, isFocusVisible }) =>
            legendItemStyles({ isSelected, isFocusVisible, layer })
          }
        >
          <SeriesKey
            series={series}
            className={styles.legendKey({
              isHidden: !visible.has(series.key),
            })}
          />
          <span>{series.name}</span>
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  </div>
);
