import { ImageComparison } from '@skonkwerks/patina';

const Vertical = () => (
  <ImageComparison
    aria-label='Harbor, original and edited'
    className='max-w-xl'
    orientation='vertical'
    defaultPosition={0.4}
    before={
      <img
        src='/media/harbor.svg'
        alt='A harbor in black and white'
        className='grayscale'
      />
    }
    after={<img src='/media/harbor.svg' alt='The same harbor in color' />}
  />
);
Vertical.displayName = 'Vertical';

export default Vertical;
