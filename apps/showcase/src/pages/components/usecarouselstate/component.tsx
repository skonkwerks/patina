import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/usecarouselstate';

import { useCarouselStateDoc } from '../../../lib/docs/usecarouselstate.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const UseCarouselStatePage = () => (
  <ComponentPage
    doc={useCarouselStateDoc}
    source={source}
    examples={examples}
  />
);
UseCarouselStatePage.displayName = 'UseCarouselStatePage';

export default UseCarouselStatePage;
