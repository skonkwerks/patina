import Link from 'next/link';

import { SidePanel, SidePanelProvider } from '@skonkwerks/patina';

import { components } from '../../src/components';
import { Examples } from '../../src/examples';

/** One page per component, built ahead, and no other. */
export const dynamicParams = false;
export const generateStaticParams = () =>
  components.map((component) => ({ component }));

const ComponentPage = async ({
  params,
}: {
  params: Promise<{ component: string }>;
}) => {
  const { component } = await params;
  return (
    <main className='flex flex-col gap-8 p-6'>
      <Link href='/' className='underline'>
        All components
      </Link>
      <h1 className='text-xl font-semibold'>{component}</h1>
      <SidePanelProvider>
        <Examples component={component} />
        <SidePanel closeLabel='Close' />
      </SidePanelProvider>
    </main>
  );
};
ComponentPage.displayName = 'ComponentPage';

export default ComponentPage;
