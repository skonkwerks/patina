'use client';

import { createContext } from 'react';

import type { Layer } from '../internal/layer.js';

/** What a `StatGroup` gives its stats: its layout and the layer it stands on. */
export type StatGroupValue = Readonly<{
  layout: 'grid' | 'list' | 'plain';
  layer: Layer;
}>;

/** Set by `StatGroup`; `null` for a stat outside one, which draws a description list of its own. */
export const StatGroupContext = createContext<StatGroupValue | null>(null);
