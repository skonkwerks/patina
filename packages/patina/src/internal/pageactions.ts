'use client';

import { createContext, type ReactNode } from 'react';

/**
 * The app's controls for the end of every page's first row, opposite its trail, which the shell
 * around the page gives it (`AppShell`'s `pageActions`); nothing outside a shell.
 */
export const PageActionsContext = createContext<ReactNode>(null);
