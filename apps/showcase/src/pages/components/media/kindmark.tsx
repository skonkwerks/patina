import { IconBrush, IconPhoto } from '@tabler/icons-react';

import { IconMark } from '@skonkwerks/patina';

import type { Picture } from './pictures.js';

/** The mark of a picture's kind, at the end of its caption. */
const C = ({ picture }: { picture: Picture }) => (
  <IconMark aria-label={picture.kind}>
    {picture.kind === 'Photo' ? (
      <IconPhoto aria-hidden />
    ) : (
      <IconBrush aria-hidden />
    )}
  </IconMark>
);

C.displayName = 'KindMark';
export default C;
