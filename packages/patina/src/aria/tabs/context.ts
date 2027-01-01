'use client';

import { createContext } from 'react';

/** The size of a list's tabs, from the `TabList` to each `Tab` in it, private to the family. */
export const TabSizeContext = createContext<'sm' | 'md'>('md');
