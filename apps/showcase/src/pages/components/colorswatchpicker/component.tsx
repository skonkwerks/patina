import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/colorswatchpicker';

import { colorSwatchPickerDoc } from '../../../lib/docs/colorswatchpicker.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const ColorSwatchPickerPage = () => (
  <ComponentPage
    doc={colorSwatchPickerDoc}
    source={source}
    examples={examples}
  />
);
ColorSwatchPickerPage.displayName = 'ColorSwatchPickerPage';

export default ColorSwatchPickerPage;
