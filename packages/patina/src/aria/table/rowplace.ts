import type { Key, RowRenderProps } from 'react-aria-components';

type RowPlace = Pick<RowRenderProps, 'id' | 'state'>;
type RowCollection = RowPlace['state']['collection'];

/** The even rows of each collection, which a table makes anew whenever its rows change. */
const evenRows = new WeakMap<RowCollection, ReadonlySet<Key>>();

const evenRowsOf = (collection: RowCollection): ReadonlySet<Key> => {
  const known = evenRows.get(collection);
  if (known !== undefined) {
    return known;
  }
  const keys = new Set<Key>();
  let isEven = false;
  for (const { key } of collection.getChildren?.(collection.body.key) ?? []) {
    if (isEven) {
      keys.add(key);
    }
    isEven = !isEven;
  }
  evenRows.set(collection, keys);
  return keys;
};

/** Whether a row is the first of its table. */
export const isFirstRow = ({ id, state }: RowPlace) =>
  id === state.collection.getFirstKey();

/** Whether a row is the second, the fourth and so on, the expanded rows' own rows counted. */
export const isEvenRow = ({ id, state }: RowPlace) =>
  id !== undefined && evenRowsOf(state.collection).has(id);
