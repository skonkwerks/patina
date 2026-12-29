import { Fragment } from 'react';

import { INSTALL_COMMAND_LINE, INSTALL_COMMANDS } from '../../lib/install.js';
import { CopyBlock } from './copyblock.js';

/**
 * The install commands, with a button that copies them as one shell command, ready to paste. They
 * show one a line, each but the last ending in `&&`, so commands selected and copied by hand run as
 * the button's do.
 */
const C = () => (
  <CopyBlock
    text={INSTALL_COMMAND_LINE}
    copyLabel='Copy the install commands'
    copiedTitle='Install commands copied'
    refusedText='Select the commands and copy them yourself: the browser refused'
  >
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
  </CopyBlock>
);
C.displayName = 'InstallCommand';

export default C;
