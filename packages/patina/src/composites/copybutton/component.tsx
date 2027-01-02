'use client';

import { IconAlertCircle, IconCheck, IconCopy } from '@tabler/icons-react';
import { useEffect, useState } from 'react';

import {
  IconButton,
  type IconButtonProps,
} from '../../aria/iconbutton/index.js';
import { useMessages } from '../../internal/messages.js';
import { copyButtonStyles } from './styles.js';

/** How long the outcome stands in place of the copy icon, in milliseconds. */
const OUTCOME_MS = 2000;

const ICONS = { none: IconCopy, copied: IconCheck, failed: IconAlertCircle };

type CopyResult = Readonly<{
  outcome: keyof typeof ICONS;
  /** The text that was copied. */
  value: string;
  /** Counts the presses while an outcome is displayed, so each one is announced. */
  attempt: number;
}>;

const NO_RESULT: CopyResult = { outcome: 'none', value: '', attempt: 0 };

export type CopyButtonProps = Omit<
  IconButtonProps,
  'children' | 'aria-label' | 'onPress' | 'isPending'
> & {
  /** The text to write to the clipboard. */
  value: string;
  /**
   * The accessible name. Include what is copied, such as "Copy order number". Defaults to the
   * `copyButton.copyLabel` message.
   */
  'aria-label'?: string;
  /** Called after the text is written to the clipboard. */
  onCopy?: () => void;
  /**
   * Called when the text cannot be written to the clipboard, such as when the browser denies access
   * or the page is not served over HTTPS.
   */
  onCopyError?: (error: unknown) => void;
};

/**
 * An icon button that copies text to the clipboard. A check mark replaces the icon for two seconds
 * after the text is copied, or an error icon when it cannot be copied. Both outcomes are announced
 * by assistive technology.
 */
export const CopyButton = ({
  value,
  'aria-label': ariaLabel,
  onCopy,
  onCopyError,
  ...rest
}: CopyButtonProps) => {
  const words = useMessages().copyButton;
  const [result, setResult] = useState<CopyResult>(NO_RESULT);
  // The outcome is the copied text's alone, so a new value starts without one.
  const outcome = result.value === value ? result.outcome : 'none';
  useEffect(() => {
    if (result.outcome === 'none') {
      return undefined;
    }
    const timer = setTimeout(() => setResult(NO_RESULT), OUTCOME_MS);
    return () => clearTimeout(timer);
  }, [result]);
  const finish = (next: 'copied' | 'failed') =>
    setResult((previous) => ({
      outcome: next,
      value,
      attempt: previous.attempt + 1,
    }));
  const copy = async () => {
    try {
      // Undefined on a page not served over HTTPS, which throws here as a refusal does.
      await navigator.clipboard.writeText(value);
    } catch (error) {
      finish('failed');
      onCopyError?.(error);
      return;
    }
    finish('copied');
    onCopy?.();
  };
  const Icon = ICONS[outcome];
  const announcements = {
    copied: words.copiedText,
    failed: words.failedText,
  };
  return (
    <>
      <IconButton
        {...rest}
        aria-label={ariaLabel ?? words.copyLabel}
        onPress={() => void copy()}
      >
        <Icon aria-hidden className={copyButtonStyles({ outcome })} />
      </IconButton>
      {/* Always on the page, so a change of its text is announced. */}
      <span role='status' className='sr-only'>
        {outcome !== 'none' && (
          <span key={result.attempt}>{announcements[outcome]}</span>
        )}
      </span>
    </>
  );
};
