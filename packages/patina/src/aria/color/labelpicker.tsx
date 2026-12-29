import { IconSlash } from '@tabler/icons-react';
import {
  ListBox,
  ListBoxItem,
  type ListBoxItemRenderProps,
} from 'react-aria-components';
import { tv } from 'tailwind-variants';

import { focusRing } from '../../internal/focus.js';
import { colorOverGrid } from './fill.js';
import { type ColorSwatchProps, colorSwatchStyles } from './swatch.js';
import { colorSwatchPickerItemStyles } from './swatchpickeritem.js';

/** A label an item can carry: a color with its name, such as a photo tool's red or green. */
export type ColorLabel = Readonly<{
  /** Stable within the set, and the picker's value while it is chosen. */
  id: string;
  /**
   * The label's name, such as "Red": its accessible name, and what typing its first letters
   * reaches.
   */
  name: string;
  /**
   * The label's color, as CSS: the app's own category hue as a variable its CSS sets, such as
   * `var(--label-red)` (a label is a category, so never a status tone such as the error color), or
   * a fixed color, such as `#e5484d`. Not a Tailwind theme name (`--color-*`): Tailwind writes one
   * out only for a class that uses it. It is drawn as it is given, never parsed, so
   * whatever the browser reads draws.
   */
  color: string;
}>;

/**
 * The items' keys: the item for no label is `none`, and a label's item is its id after `label:`,
 * so no id an app gives a label can be taken for none.
 */
const NONE = 'none';
const LABEL_KEY = 'label:';
const keyOf = (id: string) => `${LABEL_KEY}${id}`;

/**
 * The labels in a row that wraps, spaced as `ColorSwatchPicker`'s are, so focus rings never touch.
 * The item for no label is a swatch (`colorSwatchStyles`, its size and inner edge) with no color
 * and a slash across it, in the muted foreground, so it reads as "none" beside the colors.
 */
export const colorLabelPickerStyles = tv({
  slots: {
    root: 'flex flex-wrap gap-2',
    none: 'text-surface-foreground-muted flex items-center justify-center',
    noneIcon: 'size-4',
  },
});

export type ColorLabelPickerProps = {
  /** What the label is for, such as the vocabulary's word for a color label. */
  'aria-label': string;
  /** The labels, in order, after the item for none. */
  labels: readonly ColorLabel[];
  /** The chosen label's id, or `null` for none. */
  value: string | null;
  /** Called with the chosen label's id, or `null` when none is chosen. */
  onChange: (value: string | null) => void;
  /** The app's word for no label, such as "None": the first item's accessible name. */
  noneLabel: string;
  /** The size of every item, on the control scale (`sm` 28px, `md` 32px, `lg` 36px). */
  size?: ColorSwatchProps['size'];
  /** Placement only. */
  className?: string;
};

/** The frame of the chosen item, and the focus ring, as a `ColorSwatchPickerItem` draws them. */
const itemClassName = (state: ListBoxItemRenderProps) =>
  colorSwatchPickerItemStyles(state).root({ className: focusRing(state) });

/**
 * Choose one color label, or none, from an app's set, such as a photo's red, green or blue: a list
 * of one Tab stop, in which the arrow keys move between the items, Enter or Space chooses one, and
 * typing a label's first letters moves to it. The first item stands for no label; choosing it
 * clears the label, so the keyboard alone can clear it. Choosing the chosen label again keeps it,
 * as a `ColorSwatchPicker` keeps its color, so a double click never clears a label. Each item
 * is named for its label (`ColorLabel.name`), the first for none (`noneLabel`). The items look as
 * `ColorSwatchPicker`'s do, the chosen one framed; a `ColorSwatchPicker` is for choosing a color
 * itself, which always holds one.
 */
export const ColorLabelPicker = ({
  'aria-label': ariaLabel,
  labels,
  value,
  onChange,
  noneLabel,
  size,
  className,
}: ColorLabelPickerProps) => {
  const styles = colorLabelPickerStyles();
  return (
    <ListBox
      aria-label={ariaLabel}
      // A grid in rows, as it is drawn: React Aria's default orientation, `vertical`, so Right
      // goes on past a row's end and Down reaches the label below once the labels wrap.
      layout='grid'
      selectionMode='single'
      disallowEmptySelection
      selectedKeys={[value === null ? NONE : keyOf(value)]}
      onSelectionChange={(keys) => {
        // Single selection that is never empty: `all` cannot occur.
        const [key] = keys === 'all' ? [] : [...keys];
        onChange(
          typeof key === 'string' && key.startsWith(LABEL_KEY)
            ? key.slice(LABEL_KEY.length)
            : null,
        );
      }}
      className={styles.root({ className })}
    >
      <ListBoxItem
        id={NONE}
        textValue={noneLabel}
        aria-label={noneLabel}
        className={itemClassName}
      >
        {(state) => (
          <>
            <div
              className={colorSwatchStyles({ size, className: styles.none() })}
            >
              <IconSlash aria-hidden className={styles.noneIcon()} />
            </div>
            {state.isSelected && (
              <div
                className={colorSwatchPickerItemStyles(state).selectedFrame()}
              />
            )}
          </>
        )}
      </ListBoxItem>
      {labels.map((label) => (
        <ListBoxItem
          key={label.id}
          id={keyOf(label.id)}
          textValue={label.name}
          aria-label={label.name}
          className={itemClassName}
        >
          {(state) => (
            <>
              {/*
                The swatch's look without its own name: the item is named for the label. A block,
                as React Aria's swatch is, so it takes its size.
              */}
              <div
                aria-hidden
                className={colorSwatchStyles({ size })}
                style={{
                  background: colorOverGrid(label.color),
                }}
              />
              {state.isSelected && (
                <div
                  className={colorSwatchPickerItemStyles(state).selectedFrame()}
                />
              )}
            </>
          )}
        </ListBoxItem>
      ))}
    </ListBox>
  );
};
