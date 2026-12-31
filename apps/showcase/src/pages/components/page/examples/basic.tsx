import {
  Breadcrumb,
  BreadcrumbLink,
  Breadcrumbs,
  Button,
  Page,
} from '@skonkwerks/patina';

const OrdersPage = () => (
  <Page
    title='Orders'
    count='(24)'
    breadcrumbs={
      <Breadcrumbs>
        <Breadcrumb>
          <BreadcrumbLink href='/'>Home</BreadcrumbLink>
        </Breadcrumb>
        <Breadcrumb>Orders</Breadcrumb>
      </Breadcrumbs>
    }
    actions={<Button>Export</Button>}
  >
    <p className='text-sm'>The content of the page.</p>
  </Page>
);
OrdersPage.displayName = 'OrdersPage';

export default OrdersPage;
