import { useState } from 'react';

import { Pagination } from '@skonkwerks/patina';

const ManyPages = () => {
  const [page, setPage] = useState(12);
  return (
    <Pagination
      aria-label='Order pages'
      pageCount={48}
      page={page}
      onChange={setPage}
    />
  );
};
ManyPages.displayName = 'ManyPages';

export default ManyPages;
