import { Hero, LinkButton } from '@skonkwerks/patina';

import { HeroArtwork } from '../../../components/brand/heroartwork.js';

/**
 * A hero opening a product's page: the headline, a lead, two ways in, over the home page's contour
 * artwork, which takes the theme's colors.
 */
const HeroBanner = () => (
  <Hero
    level={3}
    title='Ship the launch with confidence'
    description={
      <p>
        Plans, owners and status for every launch, in one place, kept current by
        the people doing the work.
      </p>
    }
    actions={
      <>
        <LinkButton href='/tracker' variant='solid' tone='primary'>
          Open the sample app
        </LinkButton>
        <LinkButton href='/components'>Browse components</LinkButton>
      </>
    }
    backdrop={<HeroArtwork />}
    className='w-full'
  />
);

HeroBanner.displayName = 'HeroBanner';
export default HeroBanner;
