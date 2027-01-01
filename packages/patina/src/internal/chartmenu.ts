'use client';

import { createContext } from 'react';

/** Where a chart's controls go when what holds the chart keeps a menu for them. */
export type ChartMenuPlace = Readonly<{
  /** The element the chart draws its menu in, once it is on the page. */
  element: HTMLElement | null;
  /** The name of the menu's control. */
  label: string;
}>;

/**
 * The menu a holder, such as a `BoardItem`, keeps in its title bar for the chart inside it. Without
 * one, a chart draws its controls in the row under its drawing.
 */
export const ChartMenuContext = createContext<ChartMenuPlace | undefined>(
  undefined,
);
