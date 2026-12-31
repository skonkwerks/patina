import {
  ActionMenu,
  Chip,
  GridList,
  GridListRow,
  MenuItem,
} from '@skonkwerks/patina';

const invoices = [
  {
    id: '12',
    title: 'Invoice 12',
    customer: 'Contoso',
    total: '$120.00',
    isPaid: true,
  },
  {
    id: '13',
    title: 'Invoice 13',
    customer: 'Fabrikam',
    total: '$86.00',
    isPaid: false,
  },
];

const InvoiceList = () => (
  <GridList aria-label='Invoices' emptyState={{ title: 'No invoices' }}>
    {invoices.map(({ id, title, customer, total, isPaid }) => (
      <GridListRow
        key={id}
        id={id}
        title={title}
        badges={
          <Chip tone={isPaid ? 'success' : 'warning'}>
            {isPaid ? 'Paid' : 'Due'}
          </Chip>
        }
        metadata={[{ id: 'customer', value: customer }]}
        endContent={total}
        actions={
          <ActionMenu
            aria-label={`Actions for ${title}`}
            onAction={() => undefined}
          >
            <MenuItem id='send'>Send</MenuItem>
          </ActionMenu>
        }
      />
    ))}
  </GridList>
);
InvoiceList.displayName = 'InvoiceList';

export default InvoiceList;
