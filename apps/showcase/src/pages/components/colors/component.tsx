import { ColorField, ColorSwatch } from '@skonkwerks/patina';

import { Example } from '../example.js';
import { GalleryPage } from '../gallerypage.js';
import ChannelSliders from './channelsliders.js';
import Palette from './palette.js';
import Pickers from './pickers.js';
import WheelAndArea from './wheelandarea.js';

const ColorsPage = () => (
  <GalleryPage group='/components/colors'>
    <Example
      title='Color pickers'
      description='A fill and a label color'
      hint='Press a swatch to open the controls for its color.'
      docs='colorpicker'
    >
      <Pickers />
    </Example>
    <Example
      title='Wheels and areas'
      description='A hue around its saturation and brightness'
      hint='Drag a thumb, or step it with the arrow keys.'
      docs='colorarea'
    >
      <WheelAndArea />
    </Example>
    <Example
      title='Color sliders'
      description='The red, green, blue and alpha of one color'
      docs='colorslider'
    >
      <ChannelSliders />
    </Example>
    <Example
      title='Color fields'
      docs='colorfield'
      description='A brand color as hex'
    >
      <div className='w-72'>
        <ColorField
          label='Brand color'
          description='Six hex digits, such as #1E66F5.'
          defaultValue='#8839ef'
        />
      </div>
    </Example>
    <Example
      title='Swatches'
      description='Swatches in three sizes, translucent and named, and a palette'
      docs='colorswatchpicker'
    >
      <div className='flex items-center gap-2'>
        <ColorSwatch color='#1e66f5' size='sm' />
        <ColorSwatch color='#1e66f5' />
        <ColorSwatch color='#1e66f5' size='lg' />
        <ColorSwatch color='#1e66f580' size='lg' />
        <ColorSwatch color='#40a02b' colorName='Fern' size='lg' />
      </div>
      <Palette />
    </Example>
  </GalleryPage>
);
ColorsPage.displayName = 'ColorsPage';

export default ColorsPage;
