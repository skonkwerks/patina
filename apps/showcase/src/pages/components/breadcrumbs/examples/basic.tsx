import { Breadcrumb, BreadcrumbLink, Breadcrumbs } from '@skonkwerks/patina';

const PagePath = () => (
  <Breadcrumbs aria-label='Example path'>
    <Breadcrumb>
      <BreadcrumbLink href='/'>Home</BreadcrumbLink>
    </Breadcrumb>
    <Breadcrumb>
      <BreadcrumbLink href='/components'>Components</BreadcrumbLink>
    </Breadcrumb>
    <Breadcrumb>
      <BreadcrumbLink>Breadcrumbs</BreadcrumbLink>
    </Breadcrumb>
  </Breadcrumbs>
);
PagePath.displayName = 'PagePath';

export default PagePath;
