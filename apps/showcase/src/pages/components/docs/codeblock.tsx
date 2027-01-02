import { CodeBlock as PatinaCodeBlock } from '@skonkwerks/patina';

import { type Code, codeText } from '../../../lib/docs/code.js';

/** Code to read and copy, colored while the site is built. */
export const CodeBlock = ({ code, label }: { code: Code; label: string }) => (
  <PatinaCodeBlock
    className='max-h-[32rem]'
    aria-label={label}
    code={codeText(code)}
    lines={code.map((line) =>
      line.map(([kind, text]) =>
        kind === 'plain' ? { text } : { kind, text },
      ),
    )}
  />
);
CodeBlock.displayName = 'CodeBlock';
