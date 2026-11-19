import type { SpinnerGlyphProps } from '@skonkwerks/patina';

/**
 * The page's own spinner drawing: four dots on a ring, fading, in the text's color. It is still;
 * the spinner it is given to turns it, and stops it for a person who asked for less motion.
 */
const C = (props: SpinnerGlyphProps) => (
  <svg viewBox='0 0 24 24' fill='currentColor' {...props}>
    <circle cx='12' cy='3' r='2.5' />
    <circle cx='21' cy='12' r='2.5' opacity='0.75' />
    <circle cx='12' cy='21' r='2.5' opacity='0.5' />
    <circle cx='3' cy='12' r='2.5' opacity='0.25' />
  </svg>
);

C.displayName = 'DotsGlyph';
export default C;
