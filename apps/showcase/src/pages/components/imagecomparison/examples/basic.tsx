import { ImageComparison } from '@skonkwerks/patina';

const Basic = () => (
  <ImageComparison
    aria-label='Harbor, original and edited'
    className='max-w-xl'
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
Basic.displayName = 'Basic';

export default Basic;
