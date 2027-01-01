'use client';

import type { ReactNode } from 'react';

import { Tooltip, TooltipTrigger } from '../tooltip/index.js';

type ButtonTooltipProps = {
  /** Why the button cannot be pressed, shown at once on hover and focus; none while it can be. */
  reason: string | undefined;
  /** A hint shown while there is no reason, such as an icon button's name. */
  label?: string | undefined;
  children: ReactNode;
};

/**
 * A sidecar of `ButtonBase`, private to the button and toggle families: the one tooltip trigger
 * around a `Button`, an `IconButton`, a `Toggle` or an `IconToggle`: it shows the button's reason
 * while it has one (`disabledReason`), at once on hover and focus, and otherwise its `label` when
 * the caller gives one, such as an icon button's name, after React Aria's usual delay on hover.
 * The trigger is always rendered and only disabled while there is nothing to show, so the button
 * is one element for its whole life: a reason that comes or goes (a Save that has saved, Next on
 * the last item) never replaces the button that holds the focus or is being pressed. No
 * `TooltipTrigger` is put around such a button: React Aria (3.54.0, `useTooltipTrigger`) hands an
 * outer trigger's hover and focus on to the inner one, so both would open, and the outer one's
 * tooltip would show.
 */
const C = ({ reason, label, children }: ButtonTooltipProps) => {
  const text = reason ?? label;
  return (
    <TooltipTrigger
      isDisabled={text === undefined}
      delay={reason === undefined ? undefined : 0}
    >
      {children}
      {/* Only while there is something to say: React Aria closes a tooltip whose trigger is
          disabled under the pointer after its closing delay, and it would stand empty until then. */}
      {text !== undefined && <Tooltip>{text}</Tooltip>}
    </TooltipTrigger>
  );
};

C.displayName = 'ButtonTooltip';
export default C;
