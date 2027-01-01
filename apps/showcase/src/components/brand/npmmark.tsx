import type { SVGProps } from 'react';

/** npm's square mark, in the text color around it, to stand beside the other icons. */
export const NpmMark = ({
  className,
}: Pick<SVGProps<SVGSVGElement>, 'className'>) => (
  <svg
    viewBox='0 0 2500 2500'
    fill='currentColor'
    fillRule='evenodd'
    aria-hidden
    className={className}
  >
    <path d='M0 0h2500v2500H0zM1241.5 268.5h-973v1962.9h972.9V763.5h495v1467.9h495V268.5z' />
  </svg>
);
NpmMark.displayName = 'NpmMark';
