import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/chip';

import { chipDoc } from '../../../lib/docs/chip.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const ChipPage = () => (
  <ComponentPage doc={chipDoc} source={source} examples={examples} />
);
ChipPage.displayName = 'ChipPage';

export default ChipPage;
