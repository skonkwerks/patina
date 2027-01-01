'use client';

import { createContext } from 'react';
import type { Key } from 'react-aria-components';

/**
 * The key of the menu item whose command is running, which a `CommandPalette` sets while its
 * command's promise is pending; the item shows the pending spinner. None outside a palette.
 */
export const MenuPendingContext = createContext<Key | null>(null);
