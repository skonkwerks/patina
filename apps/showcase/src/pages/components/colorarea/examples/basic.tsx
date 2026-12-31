import { ColorArea } from '@skonkwerks/patina';

const SaturationArea = () => (
  <ColorArea
    defaultValue='hsb(220, 80%, 90%)'
    xChannel='saturation'
    yChannel='brightness'
  />
);
SaturationArea.displayName = 'SaturationArea';

export default SaturationArea;
