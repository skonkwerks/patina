import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/pagination';

import { paginationDoc } from '../../../lib/docs/pagination.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const PaginationPage = () => (
  <ComponentPage doc={paginationDoc} source={source} examples={examples} />
);
PaginationPage.displayName = 'PaginationPage';

export default PaginationPage;
