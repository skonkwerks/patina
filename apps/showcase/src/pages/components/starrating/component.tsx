import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/starrating';

import { starRatingDoc } from '../../../lib/docs/starrating.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const StarRatingPage = () => (
  <ComponentPage doc={starRatingDoc} source={source} examples={examples} />
);
StarRatingPage.displayName = 'StarRatingPage';

export default StarRatingPage;
