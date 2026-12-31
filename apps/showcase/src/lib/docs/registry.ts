import { pieChartDoc } from './piechart.js';
import type { ComponentDoc } from './types.js';

/** Every component with a page of its own. */
export const componentDocs: readonly ComponentDoc[] = [pieChartDoc];

/** A component's own page, if it has one. */
export const docOf = (name: string) =>
  componentDocs.find((doc) => doc.name === name);
