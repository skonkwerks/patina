import { type ReactNode, type Ref, use } from 'react';
import type { ToggleButtonProps as AriaToggleButtonProps } from 'react-aria-components';

import ToggleBase from './base.js';
import { GroupContext } from './context.js';
import { type ToggleStyleProps, toggleStyles } from './styles.js';

export type ToggleProps = Omit<AriaToggleButtonProps, 'className'> &
  ToggleStyleProps & {
    /** The toggle's label: its words, with an icon beside them where it helps. */
    children: ReactNode;
    /**
     * Why the toggle cannot be pressed now, as `Button`'s: while it is given, the toggle is
     * disabled, stays on or off as it is, stays focusable, and says why on hover and focus, so a
     * caller gives the reason alone and no `isDisabled` beside it. A toggle that can have a
     * reason is always given the prop, `undefined` while there is none, and no `TooltipTrigger` is
     * put around it: it carries its own.
     */
    disabledReason?: string | undefined;
    /** The button element. */
    ref?: Ref<HTMLButtonElement>;
  };

/** A toggle with a text label: on its own, or one segment of a `ToggleGroup` (which also sets its size). A toggle that shows only an icon is an `IconToggle`. */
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
