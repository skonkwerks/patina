import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/themeswatch';

import { themeSwatchDoc } from '../../../lib/docs/themeswatch.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const ThemeSwatchPage = () => (
  <ComponentPage doc={themeSwatchDoc} source={source} examples={examples} />
);
ThemeSwatchPage.displayName = 'ThemeSwatchPage';

export default ThemeSwatchPage;
