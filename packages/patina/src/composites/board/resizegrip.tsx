'use client';

type ResizeGripProps = { className: string };

/**
 * The mark of a corner that is dragged to resize, as a browser draws on a text box: two lines across
 * the corner. Tabler has no such icon.
 */
export const ResizeGrip = ({ className }: ResizeGripProps) => (
  <svg
    aria-hidden
    viewBox='0 0 16 16'
    fill='none'
    stroke='currentColor'
    strokeWidth={1.5}
    strokeLinecap='round'
    className={className}
  >
    <path d='M14 4 4 14M14 9.5 9.5 14' />
  </svg>
);
ResizeGrip.displayName = 'BoardResizeGrip';
