'use client';

import {
  IconAlertCircle,
  IconAlertTriangle,
  IconInfoCircle,
} from '@tabler/icons-react';
import type { ReactNode } from 'react';
import { Dialog as AriaDialog, DialogTrigger } from 'react-aria-components';

import { ButtonBase } from '../../aria/button/base.js';
import { ScrollingPopover } from '../../aria/popover/scrolling.js';
import type { StatusTone } from '../../internal/statustone.js';
import {
  stateDetailsControlStyles,
  stateDetailsDialogStyles,
  stateDetailsStyles,
} from './styles.js';

/**
 * The tones of `StateDetails`.
 */
export type StateDetailsTone = Extract<
  StatusTone,
  'error' | 'warning' | 'info'
>;

export type StateDetailsProps = {
  /** The accessible name of the button and the popover, such as "Why it failed". */
  'aria-label': string;
  /** The severity, which determines the icon and its color. */
  tone: StateDetailsTone;
  /** The content of the popover. */
  children: ReactNode;
  /**
   * Whether the accessible name is displayed in a tooltip on hover and focus. Defaults to `true`.
   */
  hasTooltip?: boolean;
};

/** The icon a tone's control shows. */
const toneIcon = (tone: StateDetailsTone, className: string): ReactNode => {
  switch (tone) {
    case 'error':
      return <IconAlertCircle aria-hidden className={className} />;
    case 'warning':
      return <IconAlertTriangle aria-hidden className={className} />;
    case 'info':
      return <IconInfoCircle aria-hidden className={className} />;
  }
};

/**
 * An icon button that opens a popover with the details of a status, such as the reason for a
 * failure. Place it next to the status, such as a `Chip` in a table row.
 */
export const StateDetails = ({
  'aria-label': ariaLabel,
  tone,
  children,
  hasTooltip = true,
}: StateDetailsProps) => {
  const styles = stateDetailsStyles();
  return (
    <DialogTrigger>
      <ButtonBase
        aria-label={ariaLabel}
        tooltip={hasTooltip ? ariaLabel : undefined}
        styles={(state) =>
          stateDetailsControlStyles({
            ...state,
            variant: 'ghost',
            size: 'sm',
            statusTone: tone,
          })
        }
        pendingIndicator='replace'
        spinnerSize='sm'
      >
        {toneIcon(tone, styles.icon())}
      </ButtonBase>
      <ScrollingPopover
        placement='bottom start'
        className={styles.popover()}
        scrollerClassName={styles.scroller()}
      >
        <AriaDialog
          aria-label={ariaLabel}
          className={stateDetailsDialogStyles()}
          // A Tab stop, which React Aria's dialog is not, so the keyboard can always scroll the
          // words around it: from a link in them, Shift+Tab comes back to it.
          render={(props) => <section {...props} tabIndex={0} />}
        >
          {children}
        </AriaDialog>
      </ScrollingPopover>
    </DialogTrigger>
  );
};
