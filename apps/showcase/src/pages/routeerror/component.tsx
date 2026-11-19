import { type ErrorComponentProps, useRouter } from '@tanstack/react-router';

import { focusPageHeading, LoadFailure, Page } from '@skonkwerks/patina';

import { Trail } from '../../layout/trail.js';

/**
 * A route that failed to render. It is the router's default error component, so it renders inside
 * the shell in place of the failed page, the sidebar still usable. Retry clears the boundary and
 * renders the route again; this page and its Retry go either way (the page comes back, or a new
 * error page takes this one's place), so once the route has rendered again the page's heading takes
 * the focus, which would otherwise fall to the document.
 */
const RouteErrorPage = ({ error, reset }: ErrorComponentProps) => {
  const router = useRouter();
  return (
    <Page
      breadcrumbs={<Trail crumbs={[{ label: 'Something went wrong' }]} />}
      title='Something went wrong'
    >
      <LoadFailure
        message={`This page could not be shown: ${error instanceof Error ? error.message : 'an unknown error'}`}
        retryLabel='Retry'
        onRetry={() => {
          reset();
          void router.invalidate().then(() => focusPageHeading());
        }}
      />
    </Page>
  );
};
RouteErrorPage.displayName = 'RouteErrorPage';

export default RouteErrorPage;
