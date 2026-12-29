import { Fragment } from 'react';
import { Text } from 'react-aria-components';

import type { CatalogEntry } from '../lib/catalog.js';
import { whereShown } from '../lib/componentsearch.js';

/**
 * One component a search found, inside an option or a command: its name, the option's name, then
 * where the site shows it, the option's description, its values apart by a spaced pipe that
 * assistive technology does not read.
 */
export const SearchResult = ({ entry }: { entry: CatalogEntry }) => (
  <>
    <Text slot='label' className='whitespace-nowrap'>
      {entry.name}
    </Text>
    <Text
      slot='description'
      className='text-overlay-foreground-muted ms-auto min-w-0 self-center truncate ps-6 text-xs'
    >
      {whereShown(entry).map((value, at) => (
        <Fragment key={value}>
          {at > 0 && (
            <>
              {' '}
              <span aria-hidden>|</span>{' '}
            </>
          )}
          {value}
        </Fragment>
      ))}
    </Text>
  </>
);
