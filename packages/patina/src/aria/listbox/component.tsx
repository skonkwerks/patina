'use client';

import {
  ListBox as AriaListBox,
  type ListBoxProps as AriaListBoxProps,
} from 'react-aria-components';
import { tv } from 'tailwind-variants';

import { focusRing } from '../../internal/focus.js';
import { ListBoxLayerContext } from './layer.js';

/**
 * The list on the page: a framed column of options on the surface. It carries the shared focus ring
 * for when it holds the focus itself, which it does while it is empty; otherwise the focus is on an
 * option.
 */
export const listBoxStyles = tv({
  extend: focusRing,
  base: 'bg-surface border-surface-border flex flex-col overflow-auto rounded-lg border p-1',
});

/**
 * The line a list of options shows while it has none, defined once for the standalone `ListBox`
 * (it has no options), a `ComboBox`'s and a `MultiSelect`'s (nothing matches the typed text): an
 * option's room, in the muted text of the layer the list stands on.
 */
export const listBoxEmptyStyles = tv({
  base: 'px-2 py-1.5 text-sm',
  variants: {
    layer: {
      overlay: 'text-overlay-foreground-muted',
      surface: 'text-surface-foreground-muted',
    },
  },
  defaultVariants: { layer: 'overlay' },
});

export type ListBoxProps<T extends object> = Omit<
  AriaListBoxProps<T>,
  | 'className'
  | 'renderEmptyState'
  | 'layout'
  | 'orientation'
  | 'aria-label'
  | 'aria-labelledby'
> &
  (
    | {
        /** The accessible name. Either `aria-label` or `aria-labelledby` is required. */
        'aria-label': string;
        'aria-labelledby'?: undefined;
      }
    | {
        'aria-label'?: undefined;
        /** The `id` of the element that names the list. */
        'aria-labelledby': string;
      }
  ) & {
    /** The text displayed when the list has no options. */
    emptyLabel?: string;
    /**
     * Additional class names for layout, such as a height. The list scrolls when its options do not
     * fit.
     */
    className?: string;
  };

/**
 * A list of options that is always visible, with single or multiple selection.
 */
export const ListBox = <T extends object>({
  emptyLabel,
  className,
  ...rest
}: ListBoxProps<T>) => (
  <ListBoxLayerContext value='surface'>
    <AriaListBox
      {...rest}
      className={({ isFocusVisible }) =>
        listBoxStyles({ isFocusVisible, className })
      }
      renderEmptyState={
        emptyLabel === undefined
          ? undefined
          : () => (
              <p className={listBoxEmptyStyles({ layer: 'surface' })}>
                {emptyLabel}
              </p>
            )
      }
    />
  </ListBoxLayerContext>
);
