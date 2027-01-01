'use client';

import { useId } from 'react';

import {
  SearchField,
  type SearchFieldProps,
} from '../../aria/searchfield/index.js';
import { CountAnnouncement } from '../../internal/countannouncement.js';
import { textFilterStyles } from './styles.js';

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
      <CountAnnouncement text={shownCount} value={value} />
    </div>
  );
};
