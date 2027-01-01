'use client';

import type { ReactNode } from 'react';
import { ToggleButton, ToggleButtonGroup } from 'react-aria-components';

import type { Layer } from '../../internal/layer.js';
import { type cartesianChartStyles, legendItemStyles } from './styles.js';

type Styles = ReturnType<typeof cartesianChartStyles>;

/** One item of a chart's legend: what it toggles, and what it shows, its key and its words. */
export type LegendItem = Readonly<{
  key: string;
  content: ReactNode;
  /** The id of words that describe it, such as why pressing it shows nothing. */
  describedBy?: string | undefined;
}>;

type LegendProps = Readonly<{
  items: readonly LegendItem[];
  visible: ReadonlySet<string>;
  onToggle: (key: string, isVisible: boolean) => void;
  onHighlight: (key: string | undefined) => void;
  title: string | undefined;
  label: string;
  layer: Layer;
  styles: Styles;
}>;

/**
 * The legend under a chart's plot: each series' or segment's key and name, a toggle pressed while
 * it is shown, which shows or hides it. The toggles are React Aria's
 * `ToggleButtonGroup`, a toolbar: one Tab stop, and the arrow keys move between them. Pointing at
 * an item or focusing it makes the others give way, so its own stands out.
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
        for (const { key } of items) {
          if (selected.has(key) !== visible.has(key)) {
            onToggle(key, selected.has(key));
          }
        }
      }}
      aria-label={title ?? label}
      className={styles.legendItems()}
    >
      {items.map(({ key, content, describedBy }) => (
        <ToggleButton
          key={key}
          id={key}
          aria-describedby={describedBy}
          onHoverStart={() => onHighlight(key)}
          onHoverEnd={() => onHighlight(undefined)}
          onFocus={() => onHighlight(key)}
          onBlur={() => onHighlight(undefined)}
          className={({ isSelected, isFocusVisible }) =>
            legendItemStyles({ isSelected, isFocusVisible, layer })
          }
        >
          {content}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  </div>
);
