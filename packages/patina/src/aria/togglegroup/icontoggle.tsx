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
    /** Required: the toggle's accessible name, since it shows only an icon. */
    'aria-label': string;
    /**
     * Shows the toggle's name as its tooltip, on hover and keyboard focus, as `IconButton`'s does.
     * The toggle then carries its own trigger, so no `TooltipTrigger` is put around it.
     */
    hasTooltip?: boolean;
    /**
     * Why the toggle cannot be pressed now, such as a list that is full. While it is given, the
     * toggle is disabled, stays on or off as it is, stays focusable, and says why in its tooltip,
     * in place of its name, so a caller gives the reason alone and no `isDisabled` beside it. A
     * toggle that can have a reason is always given the prop, `undefined` while there is none, and
     * no `TooltipTrigger` is put around it: it carries its own (see `hasTooltip`).
     */
    disabledReason?: string | undefined;
    /** The icon, given the state so it can show it (a heart that fills when on). */
    children: (state: { isSelected: boolean }) => ReactNode;
    /** The button element. */
    ref?: Ref<HTMLButtonElement>;
  } & (
    | { isPending?: false; pendingText?: undefined }
    | {
        /**
         * The write a press started is on its way, such as a favorite being saved: the spinner
         * stands in place of the icon, a press, Space, or Enter changes nothing and calls none of
         * the press or key handlers, and the toggle keeps the focus and its name and is reported
         * disabled. It stays on or off as it is: it moves when the write is answered and the
         * caller passes the stored state.
         */
        isPending: boolean;
        /**
         * What the toggle says while `isPending`, such as "Saving": its description, said with it
         * and not shown, so nothing beside it moves.
         */
        pendingText: string;
      }
  );

/**
 * A toggle showing only an icon, with a required name. On its own it is ghost by default: no outline
 * and no fill, the icon itself shows on or off. In a `ToggleGroup` it is a square segment, such as a
 * view switcher's grid and list icons. Its sizes match `IconButton`'s, so the two sit side by side,
 * and so does its pending state: the spinner in place of the icon, as a pending `IconButton` shows.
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
