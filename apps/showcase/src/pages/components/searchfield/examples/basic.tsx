import { useState } from 'react';

import { SearchField } from '@skonkwerks/patina';

const OrderSearch = () => {
  const [query, setQuery] = useState('');
  return (
    <div className='flex w-72 flex-col gap-3 text-sm'>
      <SearchField
        aria-label='Search orders'
        placeholder='Search orders'
        value={query}
        onChange={setQuery}
      />
      <p>Query: {query === '' ? 'none' : query}</p>
    </div>
  );
};
OrderSearch.displayName = 'OrderSearch';

export default OrderSearch;
