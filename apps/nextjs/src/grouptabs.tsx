'use client';

import { Tab, TabList, Tabs } from '@skonkwerks/patina';

/**
 * A tab for each group of components. Each is a link that loads its page anew, so the page comes
 * from the server and is hydrated.
 */
export const GroupTabs = ({
  groups,
  selected,
}: {
  groups: readonly Readonly<{ slug: string; title: string }>[];
  selected: string;
}) => (
  <Tabs selectedKey={selected}>
    <TabList aria-label='Groups' className='flex-wrap'>
      {groups.map(({ slug, title }) => (
        <Tab key={slug} id={slug} href={`/groups/${slug}`} data-page>
          {title}
        </Tab>
      ))}
      <Tab id='servercomponent' href='/servercomponent' data-page>
        Server component
      </Tab>
    </TabList>
  </Tabs>
);
GroupTabs.displayName = 'GroupTabs';
