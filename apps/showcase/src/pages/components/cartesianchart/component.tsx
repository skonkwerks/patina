import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/cartesianchart';

import { cartesianChartDoc } from '../../../lib/docs/cartesianchart.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const CartesianChartPage = () => (
  <ComponentPage doc={cartesianChartDoc} source={source} examples={examples} />
);
CartesianChartPage.displayName = 'CartesianChartPage';

export default CartesianChartPage;
