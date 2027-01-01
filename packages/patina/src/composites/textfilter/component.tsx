'use client';

import { useEffect, useId, useState } from 'react';

import {
  SearchField,
  type SearchFieldProps,
} from '../../aria/searchfield/index.js';
import { textFilterStyles } from './styles.js';

/** How long the typing pauses before the count is announced. */
const ANNOUNCE_AFTER_MS = 2000;

/** A count announced, and the search it was announced for. */
type Announcement = Readonly<{ text: string; value: string }>;

export type TextFilterProps = Pick<SearchFieldProps, 'placeholder'> & {
  /** The visible label, such as "Find invoices". */
  label: string;
  /** The search text. */
  value: string;
  /** Called when the text changes or is cleared. */
  onChange: (value: string) => void;
  /**
   * The number of matches as text, such as "3 matches". Displayed after the field while it contains
   * text.
   */
  countText?: string;
};

/**
 * A search field for the rows of a collection, with the number of matches after it. The number is
 * announced two seconds after the last change, so that it does not interrupt typing. Pass it to
 * the `filter` slot of `Table`, with the properties from `useCollection`.
 */
export const TextFilter = ({
  label,
  value,
  onChange,
  countText,
  placeholder,
}: TextFilterProps) => {
  const countId = useId();
  const styles = textFilterStyles();
  const shownCount =
    value !== '' && countText !== undefined ? countText : undefined;
  const [announcement, setAnnouncement] = useState<Announcement>();
  useEffect(() => {
    if (shownCount === undefined) {
      return undefined;
    }
    const timer = setTimeout(() => {
      setAnnouncement({ text: shownCount, value });
    }, ANNOUNCE_AFTER_MS);
    return () => clearTimeout(timer);
    // The text as well as the count: a further search with the same count waits for its own pause.
  }, [value, shownCount]);
  // Only the announcement made for the search and count now shown stands in the live region: one
  // made for an earlier search goes the moment the text changes, so a new search never brings the
  // last one's count back, and the next is a new node, so the same count after a further search
  // ("3 matches", then "3 matches") is announced again.
  const current =
    announcement?.value === value && announcement.text === shownCount
      ? announcement
      : undefined;
  return (
    <div className={styles.root()}>
      <SearchField
        label={label}
        aria-describedby={shownCount === undefined ? undefined : countId}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete='off'
        className={styles.field()}
      />
      {shownCount !== undefined && (
        <span id={countId} className={styles.count()}>
          {shownCount}
        </span>
      )}
      <span aria-live='polite' className='sr-only'>
        {current !== undefined && <span>{current.text}</span>}
      </span>
    </div>
  );
};
