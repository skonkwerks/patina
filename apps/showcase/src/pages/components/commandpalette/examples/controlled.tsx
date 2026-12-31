import { useState } from 'react';

import { Button, CommandPalette, MenuItem } from '@skonkwerks/patina';

const commands = [
  { id: 'orders', name: 'Go to orders' },
  { id: 'reports', name: 'Go to reports' },
  { id: 'create', name: 'Create an order' },
];

const SearchedCommands = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [lastCommand, setLastCommand] = useState('none');
  const [search, setSearch] = useState('');
  const matches = commands.filter(({ name }) =>
    name.toLowerCase().includes(search.toLowerCase()),
  );
  return (
    <div className='flex flex-col items-start gap-3'>
      <Button onPress={() => setIsOpen(true)}>Open commands</Button>
      <CommandPalette
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        title='Commands'
        searchLabel='Search commands'
        closeLabel='Close'
        emptyText='No matching commands'
        inputValue={search}
        onInputChange={setSearch}
        onAction={(key) => setLastCommand(String(key))}
      >
        {matches.map(({ id, name }) => (
          <MenuItem key={id} id={id}>
            {name}
          </MenuItem>
        ))}
      </CommandPalette>
      <p className='text-sm'>Last command: {lastCommand}</p>
    </div>
  );
};
SearchedCommands.displayName = 'SearchedCommands';

export default SearchedCommands;
