import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/card';

import { cardDoc } from '../../../lib/docs/card.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const CardPage = () => (
  <ComponentPage doc={cardDoc} source={source} examples={examples} />
);
CardPage.displayName = 'CardPage';

export default CardPage;
