import { GridList, GridListRow, GridListSection } from '@skonkwerks/patina';

const OrderList = () => (
  <GridList
    aria-label='Orders'
    className='w-full'
    emptyState={{ title: 'No orders' }}
  >
    <GridListSection title='Open' count='(2)'>
      <GridListRow id='1042' title='Order 1042' description='Contoso' />
      <GridListRow id='1043' title='Order 1043' description='Fabrikam' />
    </GridListSection>
    <GridListSection title='Shipped' count='(1)'>
      <GridListRow id='1040' title='Order 1040' description='Northwind' />
    </GridListSection>
  </GridList>
);
OrderList.displayName = 'OrderList';

export default OrderList;
