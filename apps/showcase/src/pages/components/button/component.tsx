import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/button';

import { buttonDoc } from '../../../lib/docs/button.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const ButtonPage = () => (
  <ComponentPage doc={buttonDoc} source={source} examples={examples} />
);
ButtonPage.displayName = 'ButtonPage';

export default ButtonPage;
