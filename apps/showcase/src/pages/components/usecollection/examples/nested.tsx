import { Collection } from 'react-aria-components';

import {
  Cell,
  Column,
  Row,
  Table,
  TableBody,
  TableHeader,
  TextFilter,
  useCollection,
  type UseCollectionNode,
} from '@skonkwerks/patina';

type Place = {
  id: string;
  name: string;
  orders: number;
  places?: readonly Place[];
};

const places: readonly Place[] = [
  {
    id: 'west',
    name: 'West',
    orders: 420,
    places: [
      { id: 'portland', name: 'Portland', orders: 160 },
      { id: 'seattle', name: 'Seattle', orders: 260 },
    ],
  },
  {
    id: 'east',
    name: 'East',
    orders: 310,
    places: [
      { id: 'albany', name: 'Albany', orders: 120 },
      { id: 'boston', name: 'Boston', orders: 190 },
    ],
  },
  { id: 'online', name: 'Online', orders: 95 },
];

const renderPlace = ({ item, children }: UseCollectionNode<Place>) => (
  <Row id={item.id}>
    <Cell>{item.name}</Cell>
    <Cell align='end'>{item.orders}</Cell>
    <Collection items={children}>{renderPlace}</Collection>
  </Row>
);

const SearchedPlaces = () => {
  const collection = useCollection(places, {
    emptyState: { title: 'No places' },
    nesting: {
      getChildren: (place) => place.places,
      getKey: (place) => place.id,
      defaultExpandedKeys: ['west'],
    },
  });
  return (
    <Table
      aria-label='Orders by place'
      {...collection.tableProps}
      treeColumn='name'
      filter={<TextFilter label='Find places' {...collection.filterProps} />}
    >
      <TableHeader>
        <Column id='name' isRowHeader allowsSorting>
          Place
        </Column>
        <Column id='orders' align='end' allowsSorting>
          Orders
        </Column>
      </TableHeader>
      <TableBody items={collection.nodes}>{renderPlace}</TableBody>
    </Table>
  );
};
SearchedPlaces.displayName = 'SearchedPlaces';

export default SearchedPlaces;
