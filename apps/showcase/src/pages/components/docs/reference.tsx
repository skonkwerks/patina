import { IconChevronRight } from '@tabler/icons-react';
import { useRouterState } from '@tanstack/react-router';
import { type ReactNode, useState } from 'react';
import {
  Button,
  Disclosure,
  DisclosureGroup,
  DisclosurePanel,
  Heading,
  type Key,
} from 'react-aria-components';

import { COLUMNS } from './columns.js';

type ReferenceGroup = Readonly<{
  id: string;
  title: string;
  /** Whether it starts open. */
  isOpen?: boolean | undefined;
  content: ReactNode;
}>;

/**
 * A reference as one framed list: what is always shown, then groups that open and close, so a
 * reader finds the group first and its entries after. A link to a group opens it, and the browser's
 * own search finds text in a closed one, which React Aria's panel then opens.
 */
export const Reference = ({
  headings,
  groups,
  children,
}: {
  /** The names of the columns, where there is room for them. */
  headings?: readonly string[];
  groups: readonly ReferenceGroup[];
  children?: ReactNode;
}) => {
  const [expanded, setExpanded] = useState<ReadonlySet<Key>>(
    () => new Set(groups.filter((group) => group.isOpen).map(({ id }) => id)),
  );
  // Each press of a link is a location of its own, so a second press opens a group closed since.
  const location = useRouterState({ select: (state) => state.location });
  const [followed, setFollowed] = useState<typeof location | undefined>(
    undefined,
  );
  if (location !== followed) {
    setFollowed(location);
    if (groups.some(({ id }) => id === location.hash)) {
      setExpanded(new Set([...expanded, location.hash]));
    }
  }
  return (
    <div className='bg-surface text-surface-foreground border-surface-border divide-surface-border divide-y overflow-hidden rounded-lg border'>
      {headings !== undefined && (
        <div
          aria-hidden
          className='bg-neutral/40 hidden px-4 py-2.5 text-sm font-semibold lg:block'
        >
          <div className={COLUMNS}>
            {headings.map((heading) => (
              <span key={heading}>{heading}</span>
            ))}
          </div>
        </div>
      )}
      {children}
      {groups.length > 0 && (
        <DisclosureGroup
          allowsMultipleExpanded
          expandedKeys={expanded}
          onExpandedChange={setExpanded}
          className='divide-surface-border divide-y'
        >
          {groups.map(({ id, title, content }) => (
            <Disclosure key={id} id={id} className='group/reference'>
              {/* The link's target: a `Disclosure` keeps its `id` to itself. */}
              <Heading id={id} level={4} className='flex scroll-mt-6'>
                <Button
                  slot='trigger'
                  className='hover:bg-neutral/40 group-expanded/reference:bg-neutral/40 outline-focus-ring flex w-full items-center gap-2 px-4 py-2.5 text-start text-sm font-semibold outline-0 -outline-offset-2 focus-visible:outline-2 forced-colors:outline-[Highlight]'
                >
                  <IconChevronRight
                    aria-hidden
                    className='text-surface-foreground-muted group-expanded/reference:rotate-90 size-4 shrink-0 transition-transform motion-reduce:transition-none'
                  />
                  {title}
                </Button>
              </Heading>
              <DisclosurePanel className='group-expanded/reference:border-surface-border group-expanded/reference:border-t'>
                {content}
              </DisclosurePanel>
            </Disclosure>
          ))}
        </DisclosureGroup>
      )}
    </div>
  );
};
Reference.displayName = 'Reference';
