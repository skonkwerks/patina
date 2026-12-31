import { pictures } from './pictures.js';
import PicturesCompared from './picturescompared.js';

/** Two pictures to compare. */
const C = () => <PicturesCompared pictures={pictures.slice(0, 2)} />;

C.displayName = 'SideBySide';
export default C;
