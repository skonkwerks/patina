import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/table';

import { tableDoc } from '../../../lib/docs/table.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const TablePage = () => (
  <ComponentPage doc={tableDoc} source={source} examples={examples} />
);
TablePage.displayName = 'TablePage';

export default TablePage;
