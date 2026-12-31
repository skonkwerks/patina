import { Link } from '@skonkwerks/patina';

const GalleryLink = () => (
  <p className='text-sm'>
    Find examples in the <Link href='/components'>component gallery</Link>.
  </p>
);
GalleryLink.displayName = 'GalleryLink';

export default GalleryLink;
