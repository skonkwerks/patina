import { IconSearch } from '@tabler/icons-react';
import { useNavigate } from '@tanstack/react-router';
import { useRef, useState } from 'react';
import {
  ComboBox as AriaComboBox,
  Group,
  Input,
  ListBox,
  ListBoxItem,
} from 'react-aria-components';

import {
  comboBoxStyles,
  listBoxEmptyStyles,
  listBoxItemStyles,
  Popover,
  searchFieldBoxStyles,
  searchFieldStyles,
} from '@skonkwerks/patina';

import {
  catalogEntry,
  searchComponents,
  sectionLink,
} from '../lib/componentsearch.js';
import { SearchResult } from './searchresult.js';
import { shortcutText, useFocusShortcut } from './shortcut.js';

/** The most components the list shows; the best matches come first. */
const MOST_SHOWN = 8;

/**
 * The list under the field: lined up with the field's end and as wide as its longest result, so a
 * result stays on one line; never narrower than the field, never wider than the window allows.
 */
const RESULTS =
  'flex w-max min-w-(--trigger-width) max-w-[min(32rem,calc(100vw-2rem))] flex-col overflow-hidden';

/** The shortcut's keys at the field's end: quieter than its text. */
const SHORTCUT_KEYS =
  'border-input-border text-input-placeholder rounded border px-1.5 text-xs';

/**
 * The site's search for a component, opposite every page's trail: a search field whose list, under
 * it as the person types, holds the components it finds by name, a word of the name, another name
 * for it or a name with a typo, the best first. Choosing one goes to the gallery section that shows
 * it and empties the field; Enter, while no result is picked by the arrow keys, chooses the best.
 * Command+K (Control+K elsewhere) puts the focus in the field. A combo box in React Aria's sense:
 * the focus stays in the field while the arrow keys move through the list, and Escape closes the
 * list, then empties the field. The results are options with no check mark, since nothing stays
 * chosen.
 */
export const HeaderSearch = () => {
  const navigate = useNavigate();
  const field = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  useFocusShortcut(field);
  const found =
    query.trim() === '' ? [] : searchComponents(query).slice(0, MOST_SHOWN);
  const go = (name: string) => {
    const entry = catalogEntry(name);
    if (entry !== undefined) {
      setQuery('');
      void navigate(sectionLink(entry));
    }
  };
  const styles = searchFieldStyles();
  const list = comboBoxStyles();
  return (
    <AriaComboBox
      aria-label='Search components'
      items={found}
      inputValue={query}
      onInputChange={setQuery}
      menuTrigger='input'
      allowsCustomValue
      allowsEmptyCollection
      selectedKey={null}
      onSelectionChange={(key) => {
        if (key !== null) {
          go(String(key));
        }
      }}
      className='w-56 lg:w-72'
    >
      <Group className={searchFieldBoxStyles()}>
        <IconSearch aria-hidden className={styles.icon()} />
        <Input
          ref={field}
          placeholder='Search components'
          className={styles.input()}
          onKeyDown={(event) => {
            // No result picked by the arrow keys: the best one, as a search's Enter goes.
            const [best] = found;
            if (
              event.key === 'Enter' &&
              best !== undefined &&
              !event.currentTarget.hasAttribute('aria-activedescendant')
            ) {
              go(best.name);
            }
          }}
        />
        <kbd aria-hidden className={SHORTCUT_KEYS}>
          {shortcutText()}
        </kbd>
      </Group>
      <Popover placement='bottom end' className={RESULTS}>
        <ListBox
          className={list.listBox()}
          renderEmptyState={() => (
            <p className={listBoxEmptyStyles()}>No matching components</p>
          )}
        >
          {(entry: (typeof found)[number]) => (
            <ListBoxItem
              id={entry.name}
              textValue={entry.name}
              className={(state) => listBoxItemStyles(state).base()}
            >
              <SearchResult entry={entry} />
            </ListBoxItem>
          )}
        </ListBox>
      </Popover>
    </AriaComboBox>
  );
};
