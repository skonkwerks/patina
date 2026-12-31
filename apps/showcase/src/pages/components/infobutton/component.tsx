import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/infobutton';

import { infoButtonDoc } from '../../../lib/docs/infobutton.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const InfoButtonPage = () => (
  <ComponentPage doc={infoButtonDoc} source={source} examples={examples} />
);
InfoButtonPage.displayName = 'InfoButtonPage';

export default InfoButtonPage;
