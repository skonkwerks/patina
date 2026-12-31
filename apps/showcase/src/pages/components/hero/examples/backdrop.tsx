import { Hero } from '@skonkwerks/patina';

const IllustratedHero = () => (
  <Hero
    level={4}
    title='Harbor tours'
    description='Daily departures from May to October.'
    backdrop={
      <img src='/media/harbor.svg' alt='' className='size-full object-cover' />
    }
  />
);
IllustratedHero.displayName = 'IllustratedHero';

export default IllustratedHero;
