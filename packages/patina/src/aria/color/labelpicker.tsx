'use client';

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

/**
 * A label of a `ColorLabelPicker`.
 */
export type ColorLabel = Readonly<{
  /** The unique identifier. */
  id: string;
  /** The accessible name, such as "Red". */
  name: string;
  /** A CSS color, such as `#e5484d` or `var(--label-red)`. */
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
  /** The accessible name. */
  'aria-label': string;
  /** The available labels. */
  labels: readonly ColorLabel[];
  /** The `id` of the selected label, or `null`. */
  value: string | null;
  /** Called with the `id` of the selected label, or `null`. */
  onChange: (value: string | null) => void;
  /** The accessible name of the option without a label, such as "None". */
  noneLabel: string;
  /** The size of the options: `sm` is 28, `md` 32 and `lg` 36 pixels. Defaults to `md`. */
  size?: ColorSwatchProps['size'];
  /** Additional class names for layout, such as margins. */
  className?: string;
};

/** The frame of the chosen item, and the focus ring, as a `ColorSwatchPickerItem` draws them. */
const itemClassName = (state: ListBoxItemRenderProps) =>
  colorSwatchPickerItemStyles(state).root({ className: focusRing(state) });

/**
 * A list of color labels for selecting one or none.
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
