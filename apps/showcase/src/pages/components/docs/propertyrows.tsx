import type { ReactNode } from 'react';

import type { ComponentSource } from '../../../lib/docs/types.js';
import type { Property, Word } from '../../../lib/properties.js';
import { ColoredCode } from './coloredcode.js';
import { COLUMNS } from './columns.js';
import { InlineText } from './inlinetext.js';

const CODE = 'font-mono text-[0.8125rem] break-words';

/** One entry of the reference: its name, two columns beside it, and its description under them. */
const Row = ({
  name,
  isRequired = false,
  description,
  children,
}: {
  name: string;
  isRequired?: boolean;
  description: string;
  children: ReactNode;
}) => (
  <li className='flex flex-col gap-1 px-4 py-3 text-sm'>
    <div className={COLUMNS}>
      <span className='min-w-0'>
        <code className={`${CODE} font-semibold`}>{name}</code>
        {isRequired && (
          <span className='text-error ms-2 text-xs font-medium'>Required</span>
        )}
      </span>
      {children}
    </div>
    <p className='text-surface-foreground-muted max-w-prose leading-6'>
      <InlineText text={description} />
    </p>
  </li>
);

const LIST = 'divide-surface-border divide-y';

/** Properties, one under another, in the reference's columns: name, type and default. */
export const PropertyRows = ({
  label,
  properties,
  types,
  linked,
}: {
  label: string;
  properties: readonly Property[];
  /** The properties' types as colored code, by their text. */
  types: ComponentSource['types'];
  /** The types described on the page. */
  linked: ReadonlySet<string>;
}) => (
  <ul aria-label={label} className={LIST}>
    {properties.map(({ name, type, isRequired, defaultText, description }) => (
      <Row
        key={name}
        name={name}
        isRequired={isRequired}
        description={description}
      >
        <code className={CODE}>
          <ColoredCode code={types[type] ?? []} linked={linked} />
        </code>
        {defaultText !== undefined && (
          <span>
            <span className='text-surface-foreground-muted lg:sr-only'>
              Default:{' '}
            </span>
            <InlineText text={defaultText} />
          </span>
        )}
      </Row>
    ))}
  </ul>
);
PropertyRows.displayName = 'PropertyRows';

/** A component's messages, one under another: key, English default and what it is for. */
export const MessageRows = ({ words }: { words: readonly Word[] }) => (
  <ul aria-label='Messages' className={LIST}>
    {words.map(({ name, english, description }) => (
      <Row key={name} name={name} description={description}>
        {english !== undefined && (
          <span className='lg:col-span-2'>&quot;{english}&quot;</span>
        )}
      </Row>
    ))}
  </ul>
);
MessageRows.displayName = 'MessageRows';
