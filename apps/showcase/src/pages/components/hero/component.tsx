import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/hero';

import { heroDoc } from '../../../lib/docs/hero.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const HeroPage = () => (
  <ComponentPage doc={heroDoc} source={source} examples={examples} />
);
HeroPage.displayName = 'HeroPage';

export default HeroPage;
