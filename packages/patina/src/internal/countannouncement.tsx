'use client';

import { useEffect, useState } from 'react';

/** How long a filter stays as it is before the count is announced. */
const ANNOUNCE_AFTER_MS = 2000;

/** A count announced, and the filter it was announced for. */
type Announcement = Readonly<{ text: string; value: unknown }>;

/**
 * Announces how many rows a filter matches, once the person has paused. Only the announcement made
 * for the filter and count now shown stands in the live region: one made for an earlier filter goes
 * the moment the filter changes, so a new one never brings the last one's count back, and the next
 * is a new node, so the same count after a further change ("3 matches", then "3 matches") is
 * announced again.
 */
export const CountAnnouncement = ({
  text,
  value,
}: Readonly<{
  /** The count, or undefined while none is shown. */
  text: string | undefined;
  /** The filter the count is of, compared by identity. */
  value: unknown;
}>) => {
  const [announcement, setAnnouncement] = useState<Announcement>();
  useEffect(() => {
    if (text === undefined) {
      return undefined;
    }
    const timer = setTimeout(() => {
      setAnnouncement({ text, value });
    }, ANNOUNCE_AFTER_MS);
    return () => clearTimeout(timer);
    // The filter as well as the count: a further change with the same count waits for its own pause.
  }, [value, text]);
  const current =
    announcement !== undefined &&
    announcement.value === value &&
    announcement.text === text
      ? announcement
      : undefined;
  return (
    <span aria-live='polite' className='sr-only'>
      {current !== undefined && <span>{current.text}</span>}
    </span>
  );
};
CountAnnouncement.displayName = 'CountAnnouncement';
