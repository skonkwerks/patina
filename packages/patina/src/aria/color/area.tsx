'use client';

import {
  ColorArea as AriaColorArea,
  type ColorAreaProps as AriaColorAreaProps,
} from 'react-aria-components';
import { tv } from 'tailwind-variants';

import { DISABLED } from '../../internal/disabled.js';
import { ColorThumb } from './thumb.js';

/**
 * A square 192px wide by default, as wide as a color wheel; a caller sets another width through
 * `className` and the height follows. An inner edge in `control-border` shows its extent where its
 * gradient is as light or as dark as the layer. A disabled area fades once, with the thumb it holds.
 */
export const colorAreaStyles = tv({
  base: 'inset-ring-control-border relative aspect-square w-48 shrink-0 rounded-md inset-ring',
  variants: {
    isDisabled: { true: DISABLED },
  },
});

export type ColorAreaProps = Omit<
  AriaColorAreaProps,
  'className' | 'children'
> & {
  /** Additional class names for layout and size. */
  className?: string;
};

/**
 * A two-dimensional area for adjusting two channels of a color.
 */
export const ColorArea = ({ className, ...props }: ColorAreaProps) => (
  <AriaColorArea
    {...props}
    className={({ isDisabled }) => colorAreaStyles({ isDisabled, className })}
  >
    <ColorThumb />
  </AriaColorArea>
);
