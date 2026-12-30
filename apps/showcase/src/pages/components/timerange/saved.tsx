import type { TimeRange } from '@skonkwerks/patina';

/** The picker's value, as an app would save it. */
const C = ({ value }: { value: TimeRange | null }) => (
  <p
    role='status'
    className='text-surface-foreground-muted font-mono text-xs break-words'
  >
    {value === null ? 'No range chosen' : JSON.stringify(value)}
  </p>
);
C.displayName = 'SavedRange';

export default C;
