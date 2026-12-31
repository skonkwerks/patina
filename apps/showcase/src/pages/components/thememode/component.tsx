import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/thememode';

import { themeModeDoc } from '../../../lib/docs/thememode.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const ThemeModePage = () => (
  <ComponentPage doc={themeModeDoc} source={source} examples={examples} />
);
ThemeModePage.displayName = 'ThemeModePage';

export default ThemeModePage;
