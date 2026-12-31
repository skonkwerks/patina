import { Button, Header } from '@skonkwerks/patina';

const OrdersHeader = () => (
  <Header
    variant='section'
    level={4}
    title='Orders'
    count='(24)'
    description='Orders received this week'
    actions={<Button size='sm'>Export</Button>}
  />
);
OrdersHeader.displayName = 'OrdersHeader';

export default OrdersHeader;
