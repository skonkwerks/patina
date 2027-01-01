'use client';

import { type ReactNode, type Ref, use, useId } from 'react';
import type { ToggleButtonProps as AriaToggleButtonProps } from 'react-aria-components';

import { Spinner } from '../../spinner/index.js';
import { spinnerSizeFor } from '../button/base.js';
import ToggleBase from './base.js';
import { GroupContext } from './context.js';
import { iconToggleStyles, type ToggleStyleProps } from './styles.js';

export type IconToggleProps = Omit<
  AriaToggleButtonProps,
  'className' | 'children'
> &
  ToggleStyleProps & {
    /** The accessible name. Required because the toggle has no visible text. */
    'aria-label': string;
    /**
     * Whether the accessible name is displayed in a tooltip on hover and focus. Defaults to
     * `false`.
     */
    hasTooltip?: boolean;
    /**
     * The explanation of why the toggle is disabled, displayed in a tooltip on hover and focus.
     * Setting it disables the toggle, which stays focusable. Pass `undefined` when there is no
     * reason.
     */
    disabledReason?: string | undefined;
    /** Renders the icon for the current state, such as a filled icon when it is on. */
    children: (state: { isSelected: boolean }) => ReactNode;
    /** A ref to the button element. */
    ref?: Ref<HTMLButtonElement>;
  } & (
    | { isPending?: false; pendingText?: undefined }
    | {
        /**
         * Whether a change is being saved. A progress indicator replaces the icon, and the toggle
         * cannot be changed.
         */
        isPending: boolean;
        /**
         * The description for assistive technology while `isPending` is `true`, such as "Saving".
         * Required with `isPending`.
         */
        pendingText: string;
      }
  );

/**
 * A `Toggle` that displays only an icon.
 */
export const IconToggle = ({
  variant,
  size,
  hasTooltip = false,
  isPending = false,
  pendingText,
  children,
  ...props
}: IconToggleProps) => {
  const group = use(GroupContext);
  const pendingId = useId();
  const toggleSize = size ?? group.size;
  return (
    <ToggleBase
      {...props}
      tooltip={hasTooltip ? props['aria-label'] : undefined}
      hasTrigger={hasTooltip || 'disabledReason' in props}
      isPending={isPending}
      aria-describedby={
        isPending
          ? [props['aria-describedby'], pendingId].filter(Boolean).join(' ')
          : props['aria-describedby']
      }
      styles={(state) =>
        iconToggleStyles({
          ...state,
          variant: variant ?? (group.isInGroup ? 'outline' : 'ghost'),
          size: toggleSize,
          isInGroup: group.isInGroup,
          isPending,
        })
      }
    >
      {(state) =>
        // The spinner stands in place of the icon inside the fixed square, so nothing beside it
        // moves; the pending words are said, not shown.
        isPending ? (
          <>
            <Spinner size={spinnerSizeFor(toggleSize)} />
            <span id={pendingId} className='sr-only'>
              {pendingText}
            </span>
          </>
        ) : (
          children(state)
        )
      }
    </ToggleBase>
  );
};
