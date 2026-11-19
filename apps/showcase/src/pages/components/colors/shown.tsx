import { ColorSwatch } from '@skonkwerks/patina';

import { type HeldColor, type ShownFormat, textOf } from './color.js';

/** A swatch and the color as text, under a control that edits it. */
const C = ({ color, format }: { color: HeldColor; format?: ShownFormat }) => (
  <p
    role='status'
    className='text-surface-foreground-muted flex items-center gap-2 text-sm'
  >
    <ColorSwatch color={color} size='sm' />
    {textOf(color, format)}
  </p>
);
C.displayName = 'Shown';

export default C;
