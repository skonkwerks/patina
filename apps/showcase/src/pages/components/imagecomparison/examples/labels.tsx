import { ImageComparison } from '@skonkwerks/patina';

const Labels = () => (
  <ImageComparison
    aria-label='Harbor, original and edited'
    className='max-w-xl'
    beforeText='Original'
    afterText='Edited'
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
Labels.displayName = 'Labels';

export default Labels;
