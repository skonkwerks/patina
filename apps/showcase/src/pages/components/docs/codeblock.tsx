import { IconCopy } from '@tabler/icons-react';

import { IconButton, ScrollArea } from '@skonkwerks/patina';

import { useCopy } from '../../../hooks/copy.js';
import { type Code, codeText } from '../../../lib/docs/code.js';
import { ColoredCode } from './coloredcode.js';

/** Code to read and copy. A line too long for the block scrolls sideways, from the keyboard too. */
export const CodeBlock = ({ code, label }: { code: Code; label: string }) => {
  const { hasFailed, copy } = useCopy(() => codeText(code), 'Code copied');
  return (
    <div className='flex flex-col gap-2'>
      <div className='bg-surface text-surface-foreground border-surface-border flex items-start rounded-lg border'>
        <ScrollArea aria-label={label} className='max-h-[32rem] min-w-0 flex-1'>
          <pre className='w-max p-4 font-mono text-[0.8125rem] leading-5'>
            <code>
              <ColoredCode code={code} />
            </code>
          </pre>
        </ScrollArea>
        <div className='p-2.5'>
          <IconButton size='sm' aria-label={`Copy: ${label}`} onPress={copy}>
            <IconCopy aria-hidden className='size-4' />
          </IconButton>
        </div>
      </div>
      {hasFailed && (
        <p role='alert' className='text-error text-sm'>
          The browser did not allow the copy. Select the code and copy it.
        </p>
      )}
    </div>
  );
};
CodeBlock.displayName = 'CodeBlock';
