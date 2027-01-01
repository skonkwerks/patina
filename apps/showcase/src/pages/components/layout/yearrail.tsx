import { ScrollArea } from '@skonkwerks/patina';

/** The years a photo library holds, newest first. */
const YEARS = Array.from({ length: 24 }, (_, index) => 2026 - index);

/**
 * A rail of years beside a timeline: a small area that scrolls, with the thin scrollbar Patina
 * draws, which shows while the pointer is over it, while it scrolls and while the keyboard is in
 * it. Its content holds nothing the keyboard reaches, so it is named, and the keyboard reaches
 * and scrolls it.
 */
const YearRail = () => (
  <ScrollArea aria-label='Years' className='h-48 w-28'>
    <ul className='flex flex-col'>
      {YEARS.map((year) => (
        <li key={year} className='py-1 text-sm'>
          {String(year)}
        </li>
      ))}
    </ul>
  </ScrollArea>
);

YearRail.displayName = 'YearRail';
export default YearRail;
