import type { Key } from 'react-aria-components';

/**
 * The items with the moved ones placed together, in their order, before or after the target, as a
 * drop between rows asks. A target that is one of the moved items, or not in the list, leaves the
 * order as it was.
 */
export const moveItems = <T extends { id: string }>(
  items: readonly T[],
  moved: ReadonlySet<Key>,
  target: Key,
  position: 'before' | 'after',
): T[] => {
  const moving = items.filter((item) => moved.has(item.id));
  const rest = items.filter((item) => !moved.has(item.id));
  const index = rest.findIndex((item) => item.id === target);
  if (index === -1) {
    return [...items];
  }
  const at = position === 'before' ? index : index + 1;
  return [...rest.slice(0, at), ...moving, ...rest.slice(at)];
};
