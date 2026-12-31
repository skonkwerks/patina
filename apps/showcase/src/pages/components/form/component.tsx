import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/form';

import { formDoc } from '../../../lib/docs/form.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const FormPage = () => (
  <ComponentPage doc={formDoc} source={source} examples={examples} />
);
FormPage.displayName = 'FormPage';

export default FormPage;
