import { type ReactNode, type Ref, use, useId, useState } from 'react';
import {
  ToggleButton as AriaToggleButton,
  type ToggleButtonProps as AriaToggleButtonProps,
  ToggleGroupStateContext,
} from 'react-aria-components';

import { Spinner } from '../../spinner/index.js';
import { spinnerSizeFor } from '../button/base.js';
import { GroupContext } from './context.js';
import { iconToggleStyles, type ToggleStyleProps } from './styles.js';

export type IconToggleProps = Omit<
  AriaToggleButtonProps,
  'className' | 'children'
> &
  ToggleStyleProps & {
    /** Required: the toggle's accessible name, since it shows only an icon. */
    'aria-label': string;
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
  isPending = false,
  pendingText,
  isSelected,
  defaultSelected = false,
  onChange,
  onPress,
  onPressStart,
  onPressEnd,
  onPressUp,
  onPressChange,
  onKeyDown,
  onKeyUp,
  children,
  ...props
}: IconToggleProps) => {
  const group = use(GroupContext);
  const groupState = use(ToggleGroupStateContext);
  const pendingId = useId();
  // React Aria's toggle has no pending state, and its own state changes on every press, so the
  // toggle's state is held here, and a change while pending is not passed on. In a `ToggleGroup`
  // the group's state decides instead, so while pending the toggle is given that state with every
  // way to change it taken out. This relies on React Aria's implementation (react-aria 3.54.0,
  // `useToggleButtonGroupItem` changes the group only through the state's `setSelected` and
  // `toggleKey`); check it on every upgrade: the `Pending` story's pending segment fails if it
  // changes.
  const [ownSelected, setOwnSelected] = useState(defaultSelected);
  const stateWhilePending =
    isPending && groupState
      ? {
          ...groupState,
          setSelected: () => undefined,
          setSelectedKeys: () => undefined,
          toggleKey: () => undefined,
        }
      : groupState;
  const toggleSize = size ?? group.size;
  return (
    <ToggleGroupStateContext value={stateWhilePending}>
      <AriaToggleButton
        {...props}
        isSelected={isSelected ?? ownSelected}
        onChange={(next) => {
          if (isPending) {
            return;
          }
          setOwnSelected(next);
          onChange?.(next);
        }}
        // While pending, no press or key handler runs, as React Aria's pending Button drops them.
        onPress={isPending ? undefined : onPress}
        onPressStart={isPending ? undefined : onPressStart}
        onPressEnd={isPending ? undefined : onPressEnd}
        onPressUp={isPending ? undefined : onPressUp}
        onPressChange={isPending ? undefined : onPressChange}
        onKeyDown={isPending ? undefined : onKeyDown}
        onKeyUp={isPending ? undefined : onKeyUp}
        aria-disabled={isPending || props['aria-disabled']}
        aria-describedby={
          isPending
            ? [props['aria-describedby'], pendingId].filter(Boolean).join(' ')
            : props['aria-describedby']
        }
        data-pending={isPending || undefined}
        className={(renderProps) =>
          iconToggleStyles({
            ...renderProps,
            variant: variant ?? (group.isInGroup ? 'outline' : 'ghost'),
            size: toggleSize,
            isInGroup: group.isInGroup,
            isPending,
          })
        }
      >
        {(renderProps) =>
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
            children(renderProps)
          )
        }
      </AriaToggleButton>
    </ToggleGroupStateContext>
  );
};
