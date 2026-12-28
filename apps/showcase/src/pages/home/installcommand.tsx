import { IconCopy } from '@tabler/icons-react';
import { Fragment, useState } from 'react';

import { IconButton, showToast } from '@skonkwerks/patina';

import { INSTALL_COMMAND_LINE, INSTALL_COMMANDS } from '../../lib/install.js';

/**
 * The install commands, with a button that copies them as one shell command, ready to paste. They
 * show one a line, each but the last ending in `&&`, so commands selected and copied by hand run as
 * the button's do. A copy the browser refuses, or a browser with no clipboard, says so beside the
 * commands, announced, since a failure is never a toast.
 */
const C = () => {
  const [hasFailed, setHasFailed] = useState(false);
  const copy = () => {
    try {
      navigator.clipboard.writeText(INSTALL_COMMAND_LINE).then(
        () => {
          setHasFailed(false);
          showToast({ title: 'Install commands copied', tone: 'success' });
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
          {/* A command wraps between its words, never inside a package's name. */}
          {INSTALL_COMMANDS.map((command, line) => (
            <span key={command}>
              {(line < INSTALL_COMMANDS.length - 1 ? `${command} &&` : command)
                .split(' ')
                .map((word, index) => (
                  <Fragment key={word}>
                    {index === 0 ? null : ' '}
                    <span className='whitespace-nowrap'>{word}</span>
                  </Fragment>
                ))}
            </span>
          ))}
        </code>
        <IconButton aria-label='Copy the install commands' onPress={copy}>
          <IconCopy aria-hidden className='size-4' />
        </IconButton>
      </div>
      {hasFailed && (
        <p role='alert' className='text-error text-sm'>
          Select the commands and copy them yourself: the browser refused
        </p>
      )}
    </div>
  );
};
C.displayName = 'InstallCommand';

export default C;
