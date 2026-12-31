import type { ReactNode } from 'react';
import { Disclosure as AriaDisclosure } from 'react-aria-components';

import { Button, DisclosurePanel } from '@skonkwerks/patina';

import type { Code } from '../../../lib/docs/code.js';
import { CodeBlock } from './codeblock.js';
import { InlineText } from './inlinetext.js';
import { Subsection } from './section.js';

/** One example: what it shows, the live component, and its code, open on the page's first. */
export const LiveExample = ({
  title,
  text,
  code,
  isCodeShown,
  children,
}: {
  title: string;
  text: string;
  code: Code;
  isCodeShown: boolean;
  children: ReactNode;
}) => (
  <Subsection title={title}>
    <p className='text-canvas-foreground max-w-prose text-sm leading-6'>
      <InlineText text={text} />
    </p>
    <div className='bg-surface text-surface-foreground border-surface-border rounded-lg border p-6'>
      {children}
    </div>
    {/* React Aria's own, since a section's `DisclosureHeader` is a heading larger than the example's. */}
    <AriaDisclosure
      defaultExpanded={isCodeShown}
      className='flex flex-col items-start gap-2'
    >
      {({ isExpanded }) => (
        <>
          <Button slot='trigger' size='sm' variant='ghost'>
            {isExpanded ? 'Hide code' : 'Show code'}
          </Button>
          <div className='w-full'>
            <DisclosurePanel>
              <CodeBlock code={code} label={`${title}, code`} />
            </DisclosurePanel>
          </div>
        </>
      )}
    </AriaDisclosure>
  </Subsection>
);
LiveExample.displayName = 'LiveExample';
