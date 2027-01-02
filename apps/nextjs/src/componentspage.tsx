import { SidePanel, SidePanelProvider } from '@skonkwerks/patina';

import { type Doc, groups } from './docs';
import { Examples } from './examples';
import { GroupTabs } from './grouptabs';

/** The groups' tabs, and the examples of some components under them. */
export const ComponentsPage = ({
  docs,
  group,
}: {
  docs: readonly Doc[];
  /** The selected group's name in this app's addresses. */
  group: string;
}) => (
  <SidePanelProvider>
    {/* As in an app's shell, the panel stands beside the page, which scrolls. */}
    <div className='flex h-dvh'>
      <main className='relative flex min-w-0 flex-1 flex-col gap-10 overflow-y-auto p-6'>
        <GroupTabs groups={groups} selected={group} />
        {docs.map((doc) => (
          <section key={doc.slug} className='flex min-w-0 flex-col gap-6'>
            <h2 className='border-canvas-border border-b pb-2 text-xl font-semibold'>
              <a href={`/${doc.slug}`} data-page className='hover:underline'>
                {doc.title}
              </a>
            </h2>
            <Examples {...doc} />
          </section>
        ))}
      </main>
      <SidePanel closeLabel='Close' />
    </div>
  </SidePanelProvider>
);
ComponentsPage.displayName = 'ComponentsPage';
