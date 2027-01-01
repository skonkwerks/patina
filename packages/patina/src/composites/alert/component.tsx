'use client';

import {
  IconAlertCircle,
  IconAlertTriangle,
  IconCheck,
  IconInfoCircle,
  IconX,
} from '@tabler/icons-react';
import type { ReactNode } from 'react';

import { IconButton } from '../../aria/iconbutton/index.js';
import type { StatusTone } from '../../internal/statustone.js';
import { alertStyles } from './styles.js';

export type { StatusTone };

export type AlertProps = {
  /**
   * The type of message, which determines the color, the icon and the live region. Defaults to
   * `info`.
   */
  tone?: StatusTone;
  /** A short heading. */
  title?: ReactNode;
  /** The message. */
  children?: ReactNode;
  /** Buttons under the message, such as a retry button. */
  actions?: ReactNode;
  /** An icon that replaces the default icon of the tone. */
  icon?: ReactNode;
  /** Additional class names for layout, such as margins. */
  className?: string;
} & (
  | { onDismiss?: undefined; closeLabel?: undefined }
  | {
      /**
       * Called when the user presses the close button, which is displayed when this is set. Remove
       * the alert, and move focus to an element that remains on the page.
       */
      onDismiss: () => void;
      /** The accessible name of the close button. Required with `onDismiss`. */
      closeLabel: string;
    }
);

/** The icon a tone leads with, when the caller gives none. */
const toneIcon = (tone: StatusTone): ReactNode => {
  switch (tone) {
    case 'success':
      return <IconCheck aria-hidden />;
    case 'warning':
      return <IconAlertTriangle aria-hidden />;
    case 'error':
      return <IconAlertCircle aria-hidden />;
    case 'info':
    case 'neutral':
      return <IconInfoCircle aria-hidden />;
  }
};

/**
 * A message in the page, such as an error, a warning or a confirmation. It is announced when it is
 * added to the page: `error` and `warning` interrupt as `role="alert"`, and other tones wait as
 * `role="status"`.
 */
export const Alert = ({
  tone = 'info',
  title,
  children,
  actions,
  icon,
  className,
  onDismiss,
  closeLabel,
}: AlertProps) => {
  const styles = alertStyles({ tone, hasClose: onDismiss !== undefined });
  return (
    <div
      role={tone === 'warning' || tone === 'error' ? 'alert' : 'status'}
      className={styles.root({ className })}
    >
      <div aria-hidden className={styles.icon()}>
        {icon ?? toneIcon(tone)}
      </div>
      <div className={styles.main()}>
        {title !== undefined && <div className={styles.title()}>{title}</div>}
        {children !== undefined && (
          <div className={styles.text()}>{children}</div>
        )}
        {actions !== undefined && (
          <div className={styles.actions()}>{actions}</div>
        )}
      </div>
      {onDismiss !== undefined && (
        <IconButton
          size='sm'
          radius='full'
          aria-label={closeLabel}
          onPress={onDismiss}
          className={styles.close()}
        >
          <IconX aria-hidden className='size-4' />
        </IconButton>
      )}
    </div>
  );
};
