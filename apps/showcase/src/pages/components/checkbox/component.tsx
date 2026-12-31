import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/checkbox';

import { checkboxDoc } from '../../../lib/docs/checkbox.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const CheckboxPage = () => (
  <ComponentPage doc={checkboxDoc} source={source} examples={examples} />
);
CheckboxPage.displayName = 'CheckboxPage';

export default CheckboxPage;
