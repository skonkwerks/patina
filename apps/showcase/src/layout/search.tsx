import { IconSearch } from '@tabler/icons-react';
import { useNavigate } from '@tanstack/react-router';
import { Fragment, useState } from 'react';
import { Text } from 'react-aria-components';

import {
  Button,
  CommandPalette,
  DialogTrigger,
  IconButton,
  MenuItem,
  useSidebar,
} from '@skonkwerks/patina';

import {
  catalogEntry,
  searchComponents,
  sectionLink,
  whereShown,
} from '../lib/componentsearch.js';

/** The shortcut's keys on the button: quieter than its label, at its end. */
const SHORTCUT_KEYS =
  'border-surface-border text-surface-foreground-muted ms-auto rounded border px-1.5 text-xs';

/** The key that opens the search with the platform's command modifier. */
const SHORTCUT_KEY = 'k';

/**
 * The shortcut as this platform writes it: ⌘K on Apple's systems, Ctrl K elsewhere. Which modifier
 * is the platform's follows `CommandPalette`'s own rule (`isApplePlatform` in its `shortcut.ts`),
 * which the package does not export.
 */
const shortcutText = () =>
  /Mac|iPhone|iPad|iPod/i.test(navigator.userAgent)
    ? `⌘${SHORTCUT_KEY.toUpperCase()}`
    : `Ctrl ${SHORTCUT_KEY.toUpperCase()}`;

/**
 * The site's search for a component, at the top of the sidebar: a button (an icon on the rail)
 * and Command+K (Control+K elsewhere) open a palette that finds a component by its name, a word of
 * it, another name for it or a name with a typo, and goes to the gallery section that shows it.
 * While nothing is typed it lists every component by name.
 */
export const ComponentSearch = () => {
  const { isCollapsed } = useSidebar();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const changeOpen = (next: boolean) => {
    setIsOpen(next);
    // Opened again, it starts with nothing typed.
    if (!next) {
      setQuery('');
    }
  };
  const go = (name: string) => {
    const entry = catalogEntry(name);
    if (entry !== undefined) {
      void navigate(sectionLink(entry));
    }
  };
  return (
    <div className={isCollapsed ? 'flex justify-center pb-2' : 'px-3 pb-2'}>
      <DialogTrigger isOpen={isOpen} onOpenChange={changeOpen}>
        {isCollapsed ? (
          <IconButton aria-label='Search components' hasTooltip>
            <IconSearch aria-hidden />
          </IconButton>
        ) : (
          // "Search" beside the shortcut fits the sidebar's width; the name says what it searches.
          <Button
            aria-label='Search components'
            className='w-full justify-start'
          >
            <IconSearch aria-hidden className='size-4 shrink-0' />
            Search
            <kbd aria-hidden className={SHORTCUT_KEYS}>
              {shortcutText()}
            </kbd>
          </Button>
        )}
        <CommandPalette
          isOpen={isOpen}
          onOpenChange={changeOpen}
          title='Components'
          closeLabel='Close'
          searchLabel='Search components'
          placeholder='date picker'
          emptyText='No matching components'
          shortcutKey={SHORTCUT_KEY}
          inputValue={query}
          onInputChange={setQuery}
          items={searchComponents(query)}
          onAction={(key) => go(String(key))}
        >
          {(entry) => (
            <MenuItem id={entry.name} textValue={entry.name}>
              <Text slot='label'>{entry.name}</Text>
              <Text
                slot='description'
                className='text-overlay-foreground-muted ms-auto ps-4 text-xs'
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
            </MenuItem>
          )}
        </CommandPalette>
      </DialogTrigger>
    </div>
  );
};
