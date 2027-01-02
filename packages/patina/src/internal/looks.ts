/**
 * A component's render props without React Aria's state object and the item's id, for the styles.
 * `tailwind-variants` keys its cache by everything it is given, and an object as its JSON: a
 * collection's state would be written out with every item, for each item drawn, and an id would keep
 * two items that look the same from sharing an entry.
 */
export const lookOf = <T extends { state?: unknown; id?: unknown }>({
  state: _state,
  id: _id,
  ...look
}: T) => look;
