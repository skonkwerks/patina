import { ColorSlider } from '@skonkwerks/patina';

const HueSlider = () => (
  <div className='flex w-72 flex-col gap-4'>
    <ColorSlider
      channel='hue'
      defaultValue='hsl(210, 90%, 50%)'
      hasValueOutput
    />
    <ColorSlider
      channel='alpha'
      defaultValue='hsla(210, 90%, 50%, 0.5)'
      hasValueOutput
    />
  </div>
);
HueSlider.displayName = 'HueSlider';

export default HueSlider;
