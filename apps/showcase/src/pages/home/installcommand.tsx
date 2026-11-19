import { IconCopy } from '@tabler/icons-react';
import { Fragment, useState } from 'react';

import { IconButton, showToast } from '@skonkwerks/patina';

const COMMAND =
  'npm install @skonkwerks/patina react react-dom react-aria-components @tabler/icons-react motion tailwindcss';

/**
 * The install command, with a button that copies it. A copy the browser refuses, or a browser with
 * no clipboard, says so beside the command, announced, since a failure is never a toast.
 */
const C = () => {
  const [hasFailed, setHasFailed] = useState(false);
  const copy = () => {
    try {
      navigator.clipboard.writeText(COMMAND).then(
        () => {
          setHasFailed(false);
          showToast({ title: 'Install command copied', tone: 'success' });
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
        <code className='min-w-0 flex-1 py-1.5 font-mono text-sm'>
          {/* It wraps between its words, never inside a package's name. */}
          {COMMAND.split(' ').map((word, index) => (
            <Fragment key={word}>
              {index === 0 ? null : ' '}
              <span className='whitespace-nowrap'>{word}</span>
            </Fragment>
          ))}
        </code>
        <IconButton aria-label='Copy the install command' onPress={copy}>
          <IconCopy aria-hidden className='size-4' />
        </IconButton>
      </div>
      {hasFailed && (
        <p role='alert' className='text-error text-sm'>
          Select the command and copy it yourself: the browser refused
        </p>
      )}
    </div>
  );
};
C.displayName = 'InstallCommand';

export default C;
