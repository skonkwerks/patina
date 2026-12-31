import { ZoomablePicture } from '@skonkwerks/patina';

const AnnotatedPicture = () => (
  <div className='h-80'>
    <ZoomablePicture
      src='/media/harbor.svg'
      alt='Harbor at noon'
      width={1600}
      height={900}
    >
      <div
        aria-hidden
        className='border-error pointer-events-none absolute top-[56%] left-[67%] h-[22%] w-[16%] rounded border-2'
      />
    </ZoomablePicture>
  </div>
);
AnnotatedPicture.displayName = 'AnnotatedPicture';

export default AnnotatedPicture;
