import { LinkButton, Page } from '@skonkwerks/patina';

import { type Crumb, Trail } from '../layout/trail.js';

/**
 * The site's one not-found page: for an address with no page, and for a page whose subject is not
 * there, such as a deleted project, which passes its own trail.
 */
export const NotFoundPage = ({
  crumbs = [{ label: 'No page here' }],
}: {
  /** The trail after Home, ending with this page. */
  crumbs?: readonly Crumb[];
}) => (
  <Page
    layout='welcome'
    breadcrumbs={<Trail crumbs={crumbs} />}
    title='No page here'
    description='An address with no page'
  >
    <div className='flex gap-2'>
      <LinkButton href='/' variant='solid' tone='primary'>
        Go home
      </LinkButton>
      <LinkButton href='/components'>See every component</LinkButton>
    </div>
  </Page>
);
