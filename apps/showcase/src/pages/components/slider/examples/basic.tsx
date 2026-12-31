import { Slider } from '@skonkwerks/patina';

const Opacity = () => (
  <Slider
    className='w-72'
    label='Opacity'
    hasValueOutput
    defaultValue={0.6}
    minValue={0}
    maxValue={1}
    step={0.05}
    formatOptions={{ style: 'percent' }}
  />
);
Opacity.displayName = 'Opacity';

export default Opacity;
