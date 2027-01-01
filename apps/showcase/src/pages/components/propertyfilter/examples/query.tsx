import { useState } from 'react';

import {
  PropertyFilter,
  type PropertyFilterProperty,
  type PropertyFilterQuery,
} from '@skonkwerks/patina';

const properties: PropertyFilterProperty[] = [
  { key: 'customer', label: 'Customer', type: 'text', operators: ['=', ':'] },
  {
    key: 'status',
    label: 'Status',
    type: 'enum',
    options: [
      { value: 'open', label: 'Open' },
      { value: 'shipped', label: 'Shipped' },
      { value: 'returned', label: 'Returned' },
    ],
  },
  { key: 'placed', label: 'Placed', type: 'date' },
];

const ServerQuery = () => {
  const [query, setQuery] = useState<PropertyFilterQuery>({
    operation: 'and',
    tokens: [
      { propertyKey: 'status', operator: '=', value: ['open', 'shipped'] },
      { propertyKey: 'placed', operator: '>=', value: '2026-12-01' },
    ],
  });
  return (
    <div className='flex w-full flex-col gap-4'>
      <PropertyFilter
        label='Filter orders'
        properties={properties}
        query={query}
        onChange={setQuery}
      />
      <pre className='text-surface-foreground-muted overflow-auto text-xs'>
        {JSON.stringify(query, null, 2)}
      </pre>
    </div>
  );
};
ServerQuery.displayName = 'ServerQuery';

export default ServerQuery;
