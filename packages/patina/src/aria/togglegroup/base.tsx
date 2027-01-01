'use client';

import { type ReactNode, use, useState } from 'react';
import {
  ToggleButton as AriaToggleButton,
  type ToggleButtonProps as AriaToggleButtonProps,
  type ToggleButtonRenderProps,
  ToggleGroupStateContext,
} from 'react-aria-components';

import ButtonTooltip from '../button/tooltip.js';

type ToggleBaseProps = Omit<AriaToggleButtonProps, 'className' | 'children'> & {
  /** The look, given React Aria's render state with `isDisabled` true while a reason disables it. */
  styles: (state: ToggleButtonRenderProps) => string;
  /** See `ToggleProps.disabledReason`. */
  disabledReason?: string | undefined;
  /** Shown on hover and focus while there is no reason, such as an icon toggle's name. */
  tooltip?: string | undefined;
  /**
   * Whether the toggle carries its own tooltip trigger. It is the same for the toggle's whole life,
   * whatever the trigger has to say, since the toggle is another element with one than without.
   */
  hasTrigger: boolean;
  /** A press changes nothing for now, and calls no handler, while the toggle keeps the focus. */
  isPending?: boolean;
  children: ReactNode | ((state: ToggleButtonRenderProps) => ReactNode);
};

/**
 * A sidecar of the toggle family, private to it: the behavior `Toggle` and `IconToggle` share. It
 * is React Aria's toggle, which can be held as it is, by a pending write or by a reason it cannot
 * be pressed: it then keeps the focus, is reported disabled, and changes nothing. Its tooltip says
 * the reason, as a button's does.
 */
const C = ({
  styles,
  disabledReason,
  tooltip,
  hasTrigger,
  isPending = false,
  isSelected,
  defaultSelected = false,
  isDisabled,
  onChange,
  onPress,
  onPressStart,
  onPressEnd,
  onPressUp,
  onPressChange,
  onClick,
  onKeyDown,
  onKeyUp,
  ...props
}: ToggleBaseProps) => {
  const groupState = use(ToggleGroupStateContext);
  // A toggle with a reason is disabled by it.
  const reason = disabledReason || undefined;
  const explainsDisabled = reason !== undefined;
  const isHeld = isPending || explainsDisabled;
  // React Aria's toggle has no such state, and its own state changes on every press, so the
  // toggle's state is held here, and a change while held is not passed on. In a `ToggleGroup`
  // the group's state decides instead, so while held the toggle is given that state with every
  // way to change it taken out. This relies on React Aria's implementation (react-aria 3.54.0,
  // `useToggleButtonGroupItem` changes the group only through the state's `setSelected` and
  // `toggleKey`); check it on every upgrade: the `Pending` story's pending segment fails if it
  // changes.
  const [ownSelected, setOwnSelected] = useState(defaultSelected);
  const stateWhileHeld =
    isHeld && groupState
      ? {
          ...groupState,
          setSelected: () => undefined,
          setSelectedKeys: () => undefined,
          toggleKey: () => undefined,
        }
      : groupState;
  const toggle = (
    <AriaToggleButton
      {...props}
      isSelected={isSelected ?? ownSelected}
      onChange={(next) => {
        if (isHeld) {
          return;
        }
        setOwnSelected(next);
        onChange?.(next);
      }}
      // While held, no press or key handler runs, as React Aria's pending Button drops them.
      onPress={isHeld ? undefined : onPress}
      onPressStart={isHeld ? undefined : onPressStart}
      onPressEnd={isHeld ? undefined : onPressEnd}
      onPressUp={isHeld ? undefined : onPressUp}
      onPressChange={isHeld ? undefined : onPressChange}
      onClick={isHeld ? undefined : onClick}
      onKeyDown={isHeld ? undefined : onKeyDown}
      onKeyUp={isHeld ? undefined : onKeyUp}
      // Disabled by its reason, it stays focusable, so the reason can be read.
      isDisabled={explainsDisabled ? false : isDisabled}
      aria-disabled={isHeld || props['aria-disabled']}
      data-pending={isPending || undefined}
      className={(state) =>
        styles({ ...state, isDisabled: state.isDisabled || explainsDisabled })
      }
    />
  );
  return (
    <ToggleGroupStateContext value={stateWhileHeld}>
      {hasTrigger ? (
        <ButtonTooltip reason={reason} label={tooltip}>
          {toggle}
        </ButtonTooltip>
      ) : (
        toggle
      )}
    </ToggleGroupStateContext>
  );
};

C.displayName = 'ToggleBase';
export default C;
