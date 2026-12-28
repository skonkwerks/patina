import type { SVGProps } from 'react';

type BrandProps = Pick<SVGProps<SVGSVGElement>, 'className'>;

/**
 * Patina's mark, drawn in the text color around it: a P of two even strokes, the outer tracing the
 * bowl and the inner its counter, broken where the inner stem meets its curl.
 */
export const PatinaMark = ({ className }: BrandProps) => (
  <svg
    viewBox='0 0 50 64'
    fill='none'
    stroke='currentColor'
    strokeWidth={6.75}
    strokeLinecap='round'
    aria-hidden
    className={className}
  >
    <path d='M3.5 60.25V25A21.5 21.5 0 0 1 46.5 25A21.5 21.5 0 0 1 25 46.5' />
    <path d='M13.75 60.25V25A11.25 11.25 0 0 1 20.79 14.57' />
    <path d='M29.21 14.57A11.25 11.25 0 0 1 36.25 25A11.25 11.25 0 0 1 25 36.25' />
  </svg>
);
PatinaMark.displayName = 'PatinaMark';
