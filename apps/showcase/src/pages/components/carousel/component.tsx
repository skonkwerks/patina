import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/carousel';

import { carouselDoc } from '../../../lib/docs/carousel.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const CarouselPage = () => (
  <ComponentPage doc={carouselDoc} source={source} examples={examples} />
);
CarouselPage.displayName = 'CarouselPage';

export default CarouselPage;
