import { Radio, RadioGroup, Slider } from '@skonkwerks/patina';

import { Example } from '../example.js';
import { GalleryPage } from '../gallerypage.js';
import ProductRating from '../starrating/examples/basic.js';
import Autosave from './autosave.js';
import Lists from './lists.js';
import Notifications from './notifications.js';
import { FIELD } from './options.js';
import Regions from './regions.js';
import Teams from './teams.js';

const ChoicesPage = () => (
  <GalleryPage group='/components/choices'>
    <Example
      title='Checkboxes'
      description='A select-all over a group of checkboxes'
      hint='Check one channel to see the select-all turn to a dash.'
      docs='checkbox'
    >
      <Notifications />
    </Example>
    <Example
      title='Radio groups'
      description='One choice of several, stacked and in a row'
      docs='radiogroup'
    >
      <div className={FIELD}>
        <RadioGroup
          label='Visibility'
          description='You can change this later.'
          defaultValue='team'
        >
          <Radio value='private' description='Only you can see it.'>
            Private
          </Radio>
          <Radio value='team' description='Everyone on your team can see it.'>
            Team
          </Radio>
          <Radio value='public' description='Anyone with the link can see it.'>
            Public
          </Radio>
        </RadioGroup>
      </div>
      <div className={FIELD}>
        <RadioGroup label='Size' orientation='horizontal' defaultValue='medium'>
          <Radio value='small'>Small</Radio>
          <Radio value='medium'>Medium</Radio>
          <Radio value='large'>Large</Radio>
        </RadioGroup>
      </div>
    </Example>
    <Example
      title='Switches'
      docs='switch'
      description='A setting that applies at once'
    >
      <Autosave />
    </Example>
    <Example
      title='Selects and combo boxes'
      description='A region, picked from a list or typed'
      hint='Type in Backup region to narrow its list.'
      docs='select'
    >
      <Regions />
    </Example>
    <Example
      title='Multiple selects'
      description='Teams, from a list that can be searched'
      docs='multiselect'
    >
      <Teams />
    </Example>
    <Example
      title='List boxes and tags'
      description='Flavors in a list, and labels that can be removed'
      hint='Remove a label with its button, or with Delete or Backspace.'
      docs='listbox'
    >
      <Lists />
    </Example>
    <Example
      title='Star ratings'
      description='A rating from one to five stars'
      docs='starrating'
    >
      <ProductRating />
    </Example>
    <Example
      title='Sliders'
      description='A volume and an opacity'
      hint='Drag a thumb, or step it with the arrow keys.'
      docs='slider'
    >
      <div className={FIELD}>
        <Slider label='Volume' defaultValue={40} hasValueOutput />
      </div>
      <div className={FIELD}>
        <Slider
          label='Opacity'
          hasValueOutput
          minValue={0}
          maxValue={1}
          step={0.01}
          defaultValue={0.75}
          formatOptions={{ style: 'percent' }}
        />
      </div>
    </Example>
  </GalleryPage>
);
ChoicesPage.displayName = 'ChoicesPage';

export default ChoicesPage;
