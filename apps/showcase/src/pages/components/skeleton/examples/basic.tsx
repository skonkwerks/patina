import { Skeleton, SkeletonGroup } from '@skonkwerks/patina';

const LoadingArticle = () => (
  <SkeletonGroup
    pendingText='Loading the article'
    className='flex w-80 flex-col gap-4 text-sm'
  >
    <div className='flex items-center gap-3'>
      <Skeleton shape='circle' />
      <Skeleton lines={2} className='flex-1' />
    </div>
    <Skeleton shape='box' className='h-36 w-full' />
    <Skeleton lines={3} />
  </SkeletonGroup>
);
LoadingArticle.displayName = 'LoadingArticle';

export default LoadingArticle;
