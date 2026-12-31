import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/bubblechart';

import { bubbleChartDoc } from '../../../lib/docs/bubblechart.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const BubbleChartPage = () => (
  <ComponentPage doc={bubbleChartDoc} source={source} examples={examples} />
);
BubbleChartPage.displayName = 'BubbleChartPage';

export default BubbleChartPage;
