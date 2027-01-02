import { ComponentsPage } from '../../src/componentspage';
import { docs, groups } from '../../src/docs';

export const dynamicParams = false;
export const generateStaticParams = () =>
  docs.map(({ slug }) => ({ component: slug }));

/** One component alone, where a failure in another cannot hide its own. */
const ComponentPage = async ({
  params,
}: {
  params: Promise<{ component: string }>;
}) => {
  const { component } = await params;
  const shown = docs.filter(({ slug }) => slug === component);
  return (
    <ComponentsPage
      group={groups.find(({ href }) => href === shown[0]?.group)?.slug ?? ''}
      docs={shown}
    />
  );
};
ComponentPage.displayName = 'ComponentPage';

export default ComponentPage;
