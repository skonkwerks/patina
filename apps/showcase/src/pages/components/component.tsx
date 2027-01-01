import { Link, Page, Toggle, ToggleGroup } from '@skonkwerks/patina';

import { useStoredPreference } from '../../hooks/storedpreference.js';
import { Trail } from '../../layout/trail.js';
import { componentDocs } from '../../lib/docs/registry.js';
import { galleryGroups, sectionId } from '../../lib/gallery.js';
import { ComponentLinks } from './componentlinks.js';

/** How the components are listed: in one alphabetical list, or under the group each belongs to. */
type Arrangement = 'name' | 'group';

const isArrangement = (value: unknown): value is Arrangement =>
  value === 'name' || value === 'group';

/** Every component with a page, each a link to it, alphabetically or by group. */
const ComponentsPage = () => {
  const [arrangement, setArrangement] = useStoredPreference(
    'patina.components.arrangement',
    'name',
    isArrangement,
  );
  return (
    <Page
      breadcrumbs={<Trail crumbs={[{ label: 'Components' }]} />}
      title='Components'
      description='Examples and API reference for every component and hook'
      actions={
        <ToggleGroup
          aria-label='Arrange components'
          selectedKeys={[arrangement]}
          onSelectionChange={(keys) =>
            setArrangement(keys.has('group') ? 'group' : 'name')
          }
        >
          <Toggle id='name'>A–Z</Toggle>
          <Toggle id='group'>Grouped</Toggle>
        </ToggleGroup>
      }
    >
      {arrangement === 'name' ? (
        <div className='pb-10'>
          <ComponentLinks docs={componentDocs} />
        </div>
      ) : (
        <div className='flex flex-col gap-10 pb-10'>
          {galleryGroups.map(({ href, title }) => (
            <section
              key={href}
              aria-labelledby={sectionId(title)}
              className='flex flex-col gap-3'
            >
              <h2
                id={sectionId(title)}
                className='border-canvas-border border-b pb-2 text-lg font-semibold'
              >
                <Link
                  href={href}
                  className='text-canvas-foreground hover:text-canvas-foreground no-underline hover:underline'
                >
                  {title}
                </Link>
              </h2>
              <ComponentLinks
                docs={componentDocs.filter((doc) => doc.group === href)}
              />
            </section>
          ))}
        </div>
      )}
    </Page>
  );
};
ComponentsPage.displayName = 'ComponentsPage';

export default ComponentsPage;
