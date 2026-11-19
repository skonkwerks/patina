import { useState } from 'react';

import { SearchField } from '@skonkwerks/patina';

/** A search field that says what was searched for once Enter is pressed. */
const C = () => {
  const [searched, setSearched] = useState<string | null>(null);
  return (
    <div className='flex w-72 flex-col gap-2'>
      <SearchField label='Search projects' onSubmit={setSearched} />
      <p role='status' className='text-surface-foreground-muted text-sm'>
        {searched === null
          ? 'Press Enter to search'
          : `Searched for "${searched}"`}
      </p>
    </div>
  );
};
C.displayName = 'Search';

export default C;
