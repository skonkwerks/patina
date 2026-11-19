import { useNavigate } from '@tanstack/react-router';

import { GridList, GridListRow, Page } from '@skonkwerks/patina';

import { Trail } from '../../layout/trail.js';
import { galleryGroups } from '../../lib/gallery.js';

/** Every group of components, each opening its gallery page. */
const ComponentsPage = () => {
  const navigate = useNavigate();
  return (
    <Page
      breadcrumbs={<Trail crumbs={[{ label: 'Components' }]} />}
      title='Components'
      description='Every component Patina offers, by group'
    >
      <GridList
        selectionMode='single'
        selectionBehavior='replace'
        aria-label='Groups of components'
        emptyState={{ title: 'No groups' }}
        onAction={(href) => void navigate({ href: String(href) })}
      >
        {galleryGroups.map((group) => (
          <GridListRow
            key={group.href}
            id={group.href}
            title={group.title}
            description={group.description}
            openAction={{
              label: `Open ${group.title}`,
              onPress: () => void navigate({ href: group.href }),
            }}
          />
        ))}
      </GridList>
    </Page>
  );
};
ComponentsPage.displayName = 'ComponentsPage';

export default ComponentsPage;
