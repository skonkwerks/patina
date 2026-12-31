import { Link, Tooltip, TooltipTrigger } from '@skonkwerks/patina';

const DescribedLink = () => (
  <TooltipTrigger>
    <Link href='/components'>Components</Link>
    <Tooltip>Opens the component gallery</Tooltip>
  </TooltipTrigger>
);
DescribedLink.displayName = 'DescribedLink';

export default DescribedLink;
