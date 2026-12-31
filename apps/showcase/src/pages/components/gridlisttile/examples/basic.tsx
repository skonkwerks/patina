import { GridList, GridListTile } from '@skonkwerks/patina';

const warehouses = [
  { id: 'berlin', name: 'Berlin', stock: '1,240 items' },
  { id: 'oslo', name: 'Oslo', stock: '860 items' },
  { id: 'porto', name: 'Porto', stock: '2,015 items' },
];

const WarehouseTiles = () => (
  <GridList
    aria-label='Warehouses'
    layout='grid'
    className='grid w-full grid-cols-1 gap-3 sm:grid-cols-3'
    items={warehouses}
    emptyState={{ title: 'No warehouses' }}
  >
    {({ name, stock }) => (
      <GridListTile textValue={name}>
        <span className='text-sm font-medium'>{name}</span>
        <span className='text-xs'>{stock}</span>
      </GridListTile>
    )}
  </GridList>
);
WarehouseTiles.displayName = 'WarehouseTiles';

export default WarehouseTiles;
