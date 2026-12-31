import { ZoomablePicture } from '@skonkwerks/patina';

const HarborPicture = () => (
  <div className='h-80'>
    <ZoomablePicture
      src='/media/harbor.svg'
      alt='Harbor at noon'
      width={1600}
      height={900}
    />
  </div>
);
HarborPicture.displayName = 'HarborPicture';

export default HarborPicture;
