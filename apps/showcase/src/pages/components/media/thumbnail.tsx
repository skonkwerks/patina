import type { Picture } from './pictures.js';

/** A picture filling a square, as a thumbnail or a tile's media; its words are beside it. */
const C = ({ picture }: { picture: Picture }) => (
  <img
    alt=''
    src={picture.src}
    draggable={false}
    className='size-full object-cover'
  />
);

C.displayName = 'Thumbnail';
export default C;
