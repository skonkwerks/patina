import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/columnchart';

import { columnChartDoc } from '../../../lib/docs/columnchart.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const ColumnChartPage = () => (
  <ComponentPage doc={columnChartDoc} source={source} examples={examples} />
);
ColumnChartPage.displayName = 'ColumnChartPage';

export default ColumnChartPage;
