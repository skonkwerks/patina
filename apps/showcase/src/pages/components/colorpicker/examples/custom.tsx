import { ColorArea, ColorPicker, ColorSlider } from '@skonkwerks/patina';

const OverlayColor = () => (
  <ColorPicker label='Overlay color' defaultValue='hsba(220, 80%, 90%, 0.5)'>
    <ColorArea colorSpace='hsb' xChannel='saturation' yChannel='brightness' />
    <ColorSlider colorSpace='hsb' channel='hue' />
    <ColorSlider channel='alpha' />
  </ColorPicker>
);
OverlayColor.displayName = 'OverlayColor';

export default OverlayColor;
