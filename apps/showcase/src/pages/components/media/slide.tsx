import type { Picture } from './pictures.js';

/** A slide: the picture whole inside the frame. */
const C = ({ picture }: { picture: Picture }) => (
  <img
    alt={picture.title}
    src={picture.src}
    className='size-full object-contain'
  />
);

C.displayName = 'Slide';
export default C;
