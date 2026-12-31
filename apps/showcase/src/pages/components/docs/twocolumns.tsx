import { InlineText } from './inlinetext.js';

const CELL = 'px-4 py-2.5 text-start align-top leading-6';

/** A short table to read, not to work in, so a plain one: what a row is about, and what is said of it. */
export const TwoColumns = ({
  headings,
  rows,
}: {
  headings: readonly [string, string];
  rows: readonly (readonly [string, string])[];
}) => (
  <div className='bg-surface text-surface-foreground border-surface-border overflow-hidden rounded-lg border'>
    <table className='w-full table-fixed text-sm'>
      <thead>
        <tr className='border-surface-border border-b'>
          {headings.map((heading) => (
            <th key={heading} scope='col' className={`${CELL} font-semibold`}>
              {heading}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className='divide-surface-border divide-y'>
        {rows.map(([about, said]) => (
          <tr key={about}>
            <th scope='row' className={`${CELL} font-normal break-words`}>
              <InlineText text={about} />
            </th>
            <td className={CELL}>
              <InlineText text={said} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);
TwoColumns.displayName = 'TwoColumns';
