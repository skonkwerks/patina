import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/breadcrumbs';

import { breadcrumbsDoc } from '../../../lib/docs/breadcrumbs.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const BreadcrumbsPage = () => (
  <ComponentPage doc={breadcrumbsDoc} source={source} examples={examples} />
);
BreadcrumbsPage.displayName = 'BreadcrumbsPage';

export default BreadcrumbsPage;
