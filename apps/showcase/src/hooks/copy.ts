import { useState } from 'react';

import { showToast } from '@skonkwerks/patina';

/** Writes text to the clipboard, or text that is still to come. */
const write = (text: string | Promise<string>) =>
  typeof text === 'string'
    ? navigator.clipboard.writeText(text)
    : // Safari allows a copy only while the press is handled, so it is given the promise itself.
      navigator.clipboard.write([
        new ClipboardItem({
          'text/plain': text.then(
            (words) => new Blob([words], { type: 'text/plain' }),
          ),
        }),
      ]);

/**
 * Copies what `read` gives, at once or once it is loaded, and says so in a toast. `hasFailed` is
 * whether the last copy failed, which the caller says beside the text, since a failure is never a
 * toast.
 */
export const useCopy = (
  read: () => string | Promise<string>,
  copiedTitle: string,
) => {
  const [hasFailed, setHasFailed] = useState(false);
  const copy = () => {
    try {
      write(read()).then(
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
  return { hasFailed, copy };
};
