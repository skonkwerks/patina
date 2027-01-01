'use client';

import { createContext } from 'react';

/**
 * Whether a strip's tiles draw the checkerboard behind their pictures (`MediaStrip`'s
 * `hasCheckerboard`). The strip provides it, so every tile of a strip has the same backdrop.
 */
export const MediaStripCheckerboardContext = createContext(false);
