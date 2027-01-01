'use client';

import { type ReactNode, type Ref, use } from 'react';
import type { ToggleButtonProps as AriaToggleButtonProps } from 'react-aria-components';

import ToggleBase from './base.js';
import { GroupContext } from './context.js';
import { type ToggleStyleProps, toggleStyles } from './styles.js';

export type ToggleProps = Omit<AriaToggleButtonProps, 'className'> &
  ToggleStyleProps & {
    /** The label, optionally with an icon. */
    children: ReactNode;
    /**
     * The explanation of why the toggle is disabled, displayed in a tooltip on hover and focus.
     * Setting it disables the toggle, which stays focusable. Pass `undefined` when there is no
     * reason.
     */
    disabledReason?: string | undefined;
    /** A ref to the button element. */
    ref?: Ref<HTMLButtonElement>;
  };

/**
 * A button with a label that is either on or off. In a `ToggleGroup`, it is an option of the
 * group.
 */
export const Toggle = ({ variant, size, ...props }: ToggleProps) => {
  const group = use(GroupContext);
  return (
    <ToggleBase
      {...props}
      hasTrigger={'disabledReason' in props}
      styles={(state) =>
        toggleStyles({
          ...state,
          variant,
          size: size ?? group.size,
          isInGroup: group.isInGroup,
        })
      }
    />
  );
};
