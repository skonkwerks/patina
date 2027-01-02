'use client';

import { IconChevronLeft, IconChevronRight } from '@tabler/icons-react';
import { use, useState } from 'react';
import { useLocale } from 'react-aria-components';

import { ButtonBase } from '../../aria/button/base.js';
import { IconButton } from '../../aria/iconbutton/index.js';
import { ScrollToTopContext } from '../../aria/table/context.js';
import { useMessages } from '../../internal/messages.js';
import { pagePlaces } from './pages.js';
import { paginationPageStyles, paginationStyles } from './styles.js';

export type PaginationProps = {
  /** The accessible name, such as "Invoice pages". */
  'aria-label': string;
  /** The number of pages. */
  pageCount: number;
  /** The current page, starting at `1` (controlled). */
  page?: number;
  /** The initial page, starting at `1` (uncontrolled). Defaults to 1. */
  defaultPage?: number;
  /** Called when the user selects a page. */
  onChange?: (page: number) => void;
  /**
   * The accessible name of the previous button. Defaults to the `pagination.previousLabel` message.
   */
  previousLabel?: string;
  /** The accessible name of the next button. Defaults to the `pagination.nextLabel` message. */
  nextLabel?: string;
  /**
   * Returns the accessible name of a page button. Defaults to the `pagination.pageLabel` message.
   */
  pageLabel?: (page: number) => string;
  /**
   * The explanation on the disabled previous button. Defaults to the `pagination.firstPageReason`
   * message.
   */
  firstPageReason?: string;
  /**
   * The explanation on the disabled next button. Defaults to the `pagination.lastPageReason`
   * message.
   */
  lastPageReason?: string;
};

/**
 * Navigates between the pages of a collection with previous and next buttons and page numbers. The
 * first and last pages are always displayed, with up to seven positions between them around the
 * current page; omitted pages are replaced by an ellipsis. Pass it to the `pagination` slot of
 * `Table`, with the properties from `useCollection`.
 */
export const Pagination = ({
  'aria-label': ariaLabel,
  pageCount,
  page,
  defaultPage = 1,
  onChange,
  previousLabel,
  nextLabel,
  pageLabel,
  firstPageReason,
  lastPageReason,
}: PaginationProps) => {
  const words = useMessages().pagination;
  const number = new Intl.NumberFormat(useLocale().locale);
  const scrollToTop = use(ScrollToTopContext);
  const [ownPage, setOwnPage] = useState(defaultPage);
  const current = page ?? ownPage;
  const choose = (chosen: number) => {
    if (page === undefined) {
      setOwnPage(chosen);
    }
    onChange?.(chosen);
    scrollToTop?.();
  };
  const nameOf = pageLabel ?? words.pageLabel;
  const styles = paginationStyles();
  const pageButton = (shown: number) => (
    <li key={shown}>
      <ButtonBase
        aria-label={nameOf(shown)}
        aria-current={shown === current ? 'page' : undefined}
        onPress={() => choose(shown)}
        styles={(state) =>
          paginationPageStyles({ ...state, isCurrent: shown === current })
        }
        pendingIndicator='replace'
        spinnerSize='sm'
      >
        {number.format(shown)}
      </ButtonBase>
    </li>
  );
  return (
    <ul aria-label={ariaLabel} className={styles.root()}>
      <li>
        <IconButton
          aria-label={previousLabel ?? words.previousLabel}
          // On the first page the arrow says why it cannot be pressed, and stays focusable.
          disabledReason={
            current <= 1
              ? (firstPageReason ?? words.firstPageReason)
              : undefined
          }
          onPress={() => choose(current - 1)}
        >
          <IconChevronLeft aria-hidden className='size-4 rtl:rotate-180' />
        </IconButton>
      </li>
      {pagePlaces(current, pageCount).map((place, index) =>
        place === 'gap' ? (
          // At most one ellipsis stands before the current page, always second in the row, and
          // one after it.
          <li
            key={index === 1 ? 'gap-before' : 'gap-after'}
            aria-hidden
            className={styles.gap()}
          >
            …
          </li>
        ) : (
          pageButton(place)
        ),
      )}
      <li>
        <IconButton
          aria-label={nextLabel ?? words.nextLabel}
          disabledReason={
            current >= pageCount
              ? (lastPageReason ?? words.lastPageReason)
              : undefined
          }
          onPress={() => choose(current + 1)}
        >
          <IconChevronRight aria-hidden className='size-4 rtl:rotate-180' />
        </IconButton>
      </li>
    </ul>
  );
};
