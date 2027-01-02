import { useRef, useState } from 'react';
import { Collection, type Key } from 'react-aria-components';

import {
  Cell,
  Column,
  PendingStatus,
  Row,
  Table,
  TableBody,
  TableHeader,
} from '@skonkwerks/patina';

type Place = {
  id: string;
  name: string;
  orders: number;
  /** The places in this one, or `null` until they are loaded. */
  places?: readonly Place[] | null;
};

const initialPlaces: readonly Place[] = [
  {
    id: 'west',
    name: 'West',
    orders: 420,
    places: [
      {
        id: 'seattle',
        name: 'Seattle',
        orders: 260,
        places: [
          { id: 'pier', name: 'Pier 57', orders: 180 },
          { id: 'market', name: 'Market Street', orders: 80 },
        ],
      },
      { id: 'portland', name: 'Portland', orders: 160 },
    ],
  },
  { id: 'east', name: 'East', orders: 310, places: null },
  { id: 'online', name: 'Online', orders: 95 },
];

/** Stands for a request. */
const loadEast = () =>
  new Promise<readonly Place[]>((resolve) => {
    setTimeout(
      () =>
        resolve([
          { id: 'boston', name: 'Boston', orders: 190 },
          { id: 'albany', name: 'Albany', orders: 120 },
        ]),
      1500,
    );
  });

const renderPlace = ({ id, name, orders, places }: Place) => (
  <Row id={id}>
    <Cell>{name}</Cell>
    <Cell align='end'>{orders}</Cell>
    {places === null ? (
      <Row id={`${id}-pending`} isDisabled>
        <Cell>
          <PendingStatus text='Loading stores' />
        </Cell>
        <Cell>{undefined}</Cell>
      </Row>
    ) : (
      <Collection items={places ?? []}>{renderPlace}</Collection>
    )}
  </Row>
);

const OrdersByPlace = () => {
  const [places, setPlaces] = useState(initialPlaces);
  const [expandedKeys, setExpandedKeys] = useState<Set<Key>>(
    () => new Set(['west']),
  );
  const hasRequested = useRef(false);
  const expand = (keys: Set<Key>) => {
    setExpandedKeys(keys);
    if (keys.has('east') && !hasRequested.current) {
      hasRequested.current = true;
      void loadEast().then((loaded) =>
        setPlaces((current) =>
          current.map((place) =>
            place.id === 'east' ? { ...place, places: loaded } : place,
          ),
        ),
      );
    }
  };
  return (
    <Table
      aria-label='Orders by place'
      emptyState={{ title: 'No orders' }}
      treeColumn='name'
      expandedKeys={expandedKeys}
      onExpandedChange={expand}
      selectionMode='multiple'
    >
      <TableHeader>
        <Column id='name' isRowHeader>
          Place
        </Column>
        <Column id='orders' align='end'>
          Orders
        </Column>
      </TableHeader>
      <TableBody items={places}>{renderPlace}</TableBody>
    </Table>
  );
};
OrdersByPlace.displayName = 'OrdersByPlace';

export default OrdersByPlace;
