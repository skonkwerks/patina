'use client';

import {
  SeparatorContext,
  ToggleButtonGroupContext,
  Toolbar as AriaToolbar,
  type ToolbarProps as AriaToolbarProps,
} from 'react-aria-components';
import { tv } from 'tailwind-variants';

/**
 * The toolbar's frame: its controls in a row that wraps, or in a column. It is as wide as its
 * controls, so a separator across a column is as wide as the column's widest control.
 */
export const toolbarStyles = tv({
  base: 'flex w-fit max-w-full flex-wrap gap-2',
  variants: {
    orientation: {
      horizontal: 'flex-row items-center',
      vertical: 'flex-col items-start',
    },
  },
  defaultVariants: { orientation: 'horizontal' },
});

export type ToolbarProps = Omit<AriaToolbarProps, 'className'> & {
  /** The accessible name, such as "Text formatting". */
  'aria-label': string;
  /** Additional class names for layout, such as margins. */
  className?: string;
};

/**
 * A row or column of controls with a single tab stop.
 */
export const Toolbar = ({
  className,
  orientation = 'horizontal',
  ...rest
}: ToolbarProps) => (
  <SeparatorContext
    value={{
      orientation: orientation === 'horizontal' ? 'vertical' : 'horizontal',
    }}
  >
    <ToggleButtonGroupContext value={{ orientation }}>
      <AriaToolbar
        {...rest}
        orientation={orientation}
        className={toolbarStyles({ orientation, className })}
      />
    </ToggleButtonGroupContext>
  </SeparatorContext>
);
