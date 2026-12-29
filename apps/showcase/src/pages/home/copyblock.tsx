import { IconCopy } from '@tabler/icons-react';
import { type ReactNode, useState } from 'react';

import { IconButton, showToast } from '@skonkwerks/patina';

/**
 * Text to paste elsewhere, in the code font, with a button that copies it. A copy the browser
 * refuses, or a browser with no clipboard, says so under the text, announced, since a failure is
 * never a toast.
 */
export const CopyBlock = ({
  text,
  copyLabel,
  copiedTitle,
  refusedText,
  children,
}: {
  /** What the button copies. */
  text: string;
  /** The button's name, such as "Copy the install commands". */
  copyLabel: string;
  /** The toast once it is copied. */
  copiedTitle: string;
  /** What to do when the browser refuses. */
  refusedText: string;
  /** The text as it is shown. */
  children: ReactNode;
}) => {
  const [hasFailed, setHasFailed] = useState(false);
  const copy = () => {
    try {
      navigator.clipboard.writeText(text).then(
        () => {
          setHasFailed(false);
          showToast({ title: copiedTitle, tone: 'success' });
        },
        () => setHasFailed(true),
      );
    } catch {
      // No clipboard at all (an insecure address, some embedded browsers) is a refusal too.
      setHasFailed(true);
    }
  };
  return (
    <div className='flex flex-col gap-2'>
      <div className='bg-surface text-surface-foreground border-surface-border flex items-start gap-2 rounded-lg border py-2 ps-4 pe-2'>
        <code className='flex min-w-0 flex-1 flex-col py-1.5 font-mono text-sm'>
          {children}
        </code>
        <IconButton aria-label={copyLabel} onPress={copy}>
          <IconCopy aria-hidden className='size-4' />
        </IconButton>
      </div>
      {hasFailed && (
        <p role='alert' className='text-error text-sm'>
          {refusedText}
        </p>
      )}
    </div>
  );
};
CopyBlock.displayName = 'CopyBlock';
