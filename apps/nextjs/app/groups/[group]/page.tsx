import { ComponentsPage } from '../../../src/componentspage';
import { docs, groups } from '../../../src/docs';

export const dynamicParams = false;
export const generateStaticParams = () =>
  groups.map(({ slug }) => ({ group: slug }));

/** Every component of a group on one page, to look through. */
const GroupPage = async ({
  params,
}: {
  params: Promise<{ group: string }>;
}) => {
  const { group } = await params;
  return (
    <ComponentsPage
      group={group}
      docs={docs.filter((doc) => doc.group === `/components/${group}`)}
    />
  );
};
GroupPage.displayName = 'GroupPage';

export default GroupPage;
