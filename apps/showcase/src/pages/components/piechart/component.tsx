import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/PieChart';

import { pieChartDoc } from '../../../lib/docs/piechart.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const PieChartPage = () => (
  <ComponentPage doc={pieChartDoc} source={source} examples={examples} />
);
PieChartPage.displayName = 'PieChartPage';

export default PieChartPage;
