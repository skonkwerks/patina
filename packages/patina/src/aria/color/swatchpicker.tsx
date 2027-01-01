'use client';

import {
  ColorSwatchPicker as AriaColorSwatchPicker,
  type ColorSwatchPickerProps as AriaColorSwatchPickerProps,
} from 'react-aria-components';
import { tv } from 'tailwind-variants';

import { SwatchSizeContext } from './context.js';
import type { ColorSwatchProps } from './swatch.js';

/** The swatches in a wrapping row (`grid`) or a column (`stack`), spaced so focus rings never touch. */
export const colorSwatchPickerStyles = tv({
  base: 'flex gap-2',
  variants: {
    layout: { grid: 'flex-wrap', stack: 'flex-col' },
  },
});

export type ColorSwatchPickerProps = Omit<
  AriaColorSwatchPickerProps,
  'className' | 'style'
> & {
  /** The size of the swatches: `sm` is 28, `md` 32 and `lg` 36 pixels. Defaults to `md`. */
  size?: ColorSwatchProps['size'];
  /** Additional class names for layout, such as margins. */
  className?: string;
};

/**
 * A list of colors for selecting one.
 */
export const ColorSwatchPicker = ({
  size,
  className,
  ...props
}: ColorSwatchPickerProps) => (
  <SwatchSizeContext value={size}>
    <AriaColorSwatchPicker
      {...props}
      className={({ layout }) => colorSwatchPickerStyles({ layout, className })}
    />
  </SwatchSizeContext>
);
