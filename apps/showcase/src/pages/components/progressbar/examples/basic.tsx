import { ProgressBar } from '@skonkwerks/patina';

const UploadProgress = () => (
  <div className='flex w-72 flex-col gap-4'>
    <ProgressBar aria-label='Upload' value={60} />
    <ProgressBar aria-label='Processing' isIndeterminate />
  </div>
);
UploadProgress.displayName = 'UploadProgress';

export default UploadProgress;
