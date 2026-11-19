import { IconBell, IconClick, IconHome, IconTable } from '@tabler/icons-react';
import { useNavigate } from '@tanstack/react-router';
import { useState } from 'react';

import {
  Button,
  CommandPalette,
  MenuSeparator,
  showToast,
} from '@skonkwerks/patina';

import Command from './command.js';

const ICON = 'h-4 w-4 shrink-0';

/** A Commands button, the palette it opens, and a line that says which command ran. */
const C = () => {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [ran, setRan] = useState('No command run yet');
  // A command that goes to another page takes this page away, the button that opened the palette
  // with it; the shell then gives the new page's heading the focus (useFocusAfterNavigation).
  const go = (to: '/' | '/components/actions' | '/components/collections') =>
    void navigate({ to });
  const run = (key: string) => {
    switch (key) {
      case 'home':
        go('/');
        return;
      case 'actions':
        go('/components/actions');
        return;
      case 'collections':
        go('/components/collections');
        return;
      default:
        showToast({ title: 'Hello from the command palette' });
        setRan('Ran: Show a notification');
    }
  };
  return (
    <div className='flex flex-col items-start gap-2'>
      <Button onPress={() => setIsOpen(true)}>Commands</Button>
      <CommandPalette
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        title='Commands'
        closeLabel='Close'
        searchLabel='Search commands'
        emptyText='No matching commands'
        onAction={(key) => run(String(key))}
      >
        <Command
          id='home'
          name='Go home'
          icon={<IconHome aria-hidden className={ICON} />}
        />
        <Command
          id='actions'
          name='Go to the actions'
          icon={<IconClick aria-hidden className={ICON} />}
        />
        <Command
          id='collections'
          name='Go to the collections'
          icon={<IconTable aria-hidden className={ICON} />}
        />
        <MenuSeparator />
        <Command
          id='toast'
          name='Show a notification'
          icon={<IconBell aria-hidden className={ICON} />}
        />
      </CommandPalette>
      <p role='status' className='text-surface-foreground-muted text-sm'>
        {ran}
      </p>
    </div>
  );
};
C.displayName = 'Palette';

export default C;
