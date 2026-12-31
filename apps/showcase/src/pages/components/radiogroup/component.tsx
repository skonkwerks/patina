import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/radiogroup';

import { radioGroupDoc } from '../../../lib/docs/radiogroup.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const RadioGroupPage = () => (
  <ComponentPage doc={radioGroupDoc} source={source} examples={examples} />
);
RadioGroupPage.displayName = 'RadioGroupPage';

export default RadioGroupPage;
