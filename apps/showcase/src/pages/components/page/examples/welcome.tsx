import {
  Breadcrumb,
  BreadcrumbLink,
  Breadcrumbs,
  Page,
} from '@skonkwerks/patina';

const WelcomePage = () => (
  <Page
    layout='welcome'
    title='Page not found'
    breadcrumbs={
      <Breadcrumbs>
        <Breadcrumb>
          <BreadcrumbLink href='/'>Home</BreadcrumbLink>
        </Breadcrumb>
        <Breadcrumb>Page not found</Breadcrumb>
      </Breadcrumbs>
    }
  >
    <p className='text-sm'>The page does not exist or was moved.</p>
  </Page>
);
WelcomePage.displayName = 'WelcomePage';

export default WelcomePage;
