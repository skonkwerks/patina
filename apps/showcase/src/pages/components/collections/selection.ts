import type { Selection } from 'react-aria-components';

/** The names of the selected items, in the list's order. */
export const chosenNames = <T extends { id: string }>(
  items: readonly T[],
  selected: Selection,
  name: (item: T) => string,
): string[] =>
  items.filter((item) => selected === 'all' || selected.has(item.id)).map(name);
