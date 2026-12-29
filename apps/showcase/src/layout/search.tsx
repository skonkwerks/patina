import { IconSearch } from '@tabler/icons-react';
import { useNavigate } from '@tanstack/react-router';
import { useState } from 'react';

import {
  CommandPalette,
  DialogTrigger,
  IconButton,
  MenuItem,
} from '@skonkwerks/patina';

import {
  catalogEntry,
  searchComponents,
  sectionLink,
} from '../lib/componentsearch.js';
import { SearchResult } from './searchresult.js';

/**
 * The site's search for a component on a phone, in the top bar: an icon button that opens a palette
 * over the page, which finds a component by its name, a word of it, another name for it or a name
 * with a typo, and goes to the gallery section that shows it. While nothing is typed it lists every
 * component by name.
 */
export const PhoneSearch = () => {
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
  // The navigation, which the palette waits for before it closes: on a phone the palette is a
  // sheet, which slides away only once the router has rendered the page and put its scroll
  // positions back.
  const go = (name: string) => {
    const entry = catalogEntry(name);
    return entry === undefined ? undefined : navigate(sectionLink(entry));
  };
  return (
    <DialogTrigger isOpen={isOpen} onOpenChange={changeOpen}>
      <IconButton aria-label='Search components' size='lg' className='ms-auto'>
        <IconSearch aria-hidden className='size-5' />
      </IconButton>
      <CommandPalette
        isOpen={isOpen}
        onOpenChange={changeOpen}
        title='Components'
        closeLabel='Close'
        searchLabel='Search components'
        placeholder='Search components'
        emptyText='No matching components'
        inputValue={query}
        onInputChange={setQuery}
        items={searchComponents(query)}
        onAction={(key) => go(String(key))}
      >
        {(entry) => (
          <MenuItem id={entry.name} textValue={entry.name}>
            <SearchResult entry={entry} />
          </MenuItem>
        )}
      </CommandPalette>
    </DialogTrigger>
  );
};
