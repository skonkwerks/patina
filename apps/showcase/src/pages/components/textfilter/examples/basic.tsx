import { useState } from 'react';

import { TextFilter } from '@skonkwerks/patina';

const customers = ['Adventure Works', 'Contoso', 'Fabrikam', 'Northwind'];

const CustomerFilter = () => {
  const [value, setValue] = useState('');
  const matches = customers.filter((name) =>
    name.toLowerCase().includes(value.toLowerCase()),
  );
  return (
    <div className='flex flex-col gap-3'>
      <TextFilter
        label='Find customers'
        placeholder='Contoso'
        value={value}
        onChange={setValue}
        countText={
          matches.length === 1 ? '1 match' : `${String(matches.length)} matches`
        }
      />
      <ul className='text-sm leading-6'>
        {matches.map((name) => (
          <li key={name}>{name}</li>
        ))}
      </ul>
    </div>
  );
};
CustomerFilter.displayName = 'CustomerFilter';

export default CustomerFilter;
