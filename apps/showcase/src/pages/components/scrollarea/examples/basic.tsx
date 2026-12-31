import { ScrollArea } from '@skonkwerks/patina';

const years = Array.from({ length: 20 }, (_, index) => 2026 - index);

const YearList = () => (
  <ScrollArea
    aria-label='Years'
    className='border-surface-border h-40 w-40 rounded-md border'
  >
    <ul className='p-3 text-sm leading-7'>
      {years.map((year) => (
        <li key={year}>{year}</li>
      ))}
    </ul>
  </ScrollArea>
);
YearList.displayName = 'YearList';

export default YearList;
