import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/spinner';

import { spinnerDoc } from '../../../lib/docs/spinner.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const SpinnerPage = () => (
  <ComponentPage doc={spinnerDoc} source={source} examples={examples} />
);
SpinnerPage.displayName = 'SpinnerPage';

export default SpinnerPage;
