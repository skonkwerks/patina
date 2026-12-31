import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/colorpicker';

import { colorPickerDoc } from '../../../lib/docs/colorpicker.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const ColorPickerPage = () => (
  <ComponentPage doc={colorPickerDoc} source={source} examples={examples} />
);
ColorPickerPage.displayName = 'ColorPickerPage';

export default ColorPickerPage;
