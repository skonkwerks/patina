import type { Meta, StoryObj } from '@storybook/react-vite';
import { Collection } from 'react-aria-components';
import { expect, fn, screen, waitFor } from 'storybook/test';

import { PendingStatus } from '../../spinner/index.js';
import { TextField } from '../textfield/index.js';
import {
  Cell,
  Column,
  EditableCell,
  Row,
  Table,
  TableBody,
  TableHeader,
  type TableProps,
} from './index.js';

type Place = { id: string; name: string; orders: number; places?: Place[] };

const places: Place[] = [
  {
    id: 'west',
    name: 'West',
    orders: 120,
    places: [
      {
        id: 'seattle',
        name: 'Seattle',
        orders: 80,
        places: [{ id: 'pier', name: 'Pier 57', orders: 30 }],
      },
      { id: 'portland', name: 'Portland', orders: 40 },
    ],
  },
  { id: 'east', name: 'East', orders: 60 },
];

const PlaceRow = ({ place }: { place: Place }) => (
  <Row id={place.id}>
    <Cell>{place.name}</Cell>
    <Cell align='end'>{place.orders}</Cell>
    <Collection items={place.places ?? []}>
      {(child) => <PlaceRow place={child} />}
    </Collection>
  </Row>
);
PlaceRow.displayName = 'PlaceRow';

const PlaceTable = (
  props: Pick<
    TableProps,
    | 'selectionMode'
    | 'defaultExpandedKeys'
    | 'onExpandedChange'
    | 'onRowAction'
    | 'onSelectionChange'
    | 'selectionBehavior'
  >,
) => (
  <Table
    aria-label='Orders by place'
    emptyState={{ title: 'No orders' }}
    treeColumn='name'
    {...props}
  >
    <TableHeader>
      <Column id='name' isRowHeader>
        Place
      </Column>
      <Column id='orders' align='end'>
        Orders
      </Column>
    </TableHeader>
    <TableBody items={places}>
      {(place) => <PlaceRow place={place} />}
    </TableBody>
  </Table>
);
PlaceTable.displayName = 'PlaceTable';

const meta = {
  title: 'Aria/Table/Expandable rows',
  component: PlaceTable,
} satisfies Meta<typeof PlaceTable>;
export default meta;

type Story = StoryObj<typeof meta>;

/** The row a text stands in. Its name also has its chevron's, as it is named by the cell. */
const rowOf = (text: HTMLElement) => {
  const row = text.closest('tr');
  if (row === null) {
    throw new Error('The text stands in no row');
  }
  return row;
};

/** The chevron expands a row, and the rows under it are indented by level. */
export const Default: Story = {
  args: { onRowAction: fn() },
  play: async ({ args, canvas, userEvent }) => {
    const west = rowOf(canvas.getByText('West'));
    await expect(west).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(canvas.getByRole('button', { name: 'Expand West' }));
    await expect(west).toHaveAttribute('aria-expanded', 'true');
    const seattle = rowOf(canvas.getByText('Seattle'));
    await expect(seattle).toHaveAttribute('aria-level', '2');
    await expect(
      canvas.getByText('Seattle').getBoundingClientRect().left -
        canvas.getByText('West').getBoundingClientRect().left,
    ).toBeCloseTo(20, 0);
    // A row with none under it has no chevron, and its content lines up with its level's.
    await expect(
      canvas.getByText('Portland').getBoundingClientRect().left,
    ).toBeCloseTo(canvas.getByText('Seattle').getBoundingClientRect().left, 0);
    await expect(args.onRowAction).not.toHaveBeenCalled();
    await userEvent.click(
      canvas.getByRole('button', { name: 'Collapse West' }),
    );
    await waitFor(() => expect(canvas.queryByText('Seattle')).toBeNull());
  },
};

/** The right arrow key expands the focused row, and the left one collapses it. */
export const WithTheKeyboard: Story = {
  play: async ({ canvas, userEvent }) => {
    const west = rowOf(canvas.getByText('West'));
    await userEvent.tab();
    await expect(west).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}{ArrowDown}');
    await expect(rowOf(canvas.getByText('Seattle'))).toHaveFocus();
    await userEvent.keyboard('{ArrowLeft}');
    await expect(west).toHaveFocus();
    await userEvent.keyboard('{ArrowLeft}');
    await expect(west).toHaveAttribute('aria-expanded', 'false');
  },
};

/** Selecting a row does not select the rows under it. */
export const Selection: Story = {
  args: { selectionMode: 'multiple', defaultExpandedKeys: ['west', 'seattle'] },
  play: async ({ canvas, userEvent }) => {
    const west = rowOf(canvas.getByText('West'));
    await userEvent.click(west);
    await expect(west).toHaveAttribute('aria-selected', 'true');
    await expect(rowOf(canvas.getByText('Seattle'))).toHaveAttribute(
      'aria-selected',
      'false',
    );
    await expect(rowOf(canvas.getByText('Pier 57'))).toBeVisible();
  },
};

/** A row whose rows are not loaded yet has a disabled row that says so, which is never selected. */
export const NotLoadedYet: Story = {
  args: { onExpandedChange: fn(), onSelectionChange: fn() },
  render: ({ onExpandedChange, onSelectionChange }) => (
    <Table
      aria-label='Orders by place'
      emptyState={{ title: 'No orders' }}
      treeColumn='name'
      onExpandedChange={onExpandedChange}
      selectionMode='multiple'
      onSelectionChange={onSelectionChange}
    >
      <TableHeader>
        <Column id='name' isRowHeader>
          Place
        </Column>
      </TableHeader>
      <TableBody>
        <Row id='west'>
          <Cell>West</Cell>
          <Row id='west-pending' isDisabled>
            <Cell>
              <PendingStatus text='Loading the places' />
            </Cell>
          </Row>
        </Row>
      </TableBody>
    </Table>
  ),
  play: async ({ args, canvas, userEvent }) => {
    const west = rowOf(canvas.getByText('West'));
    await expect(west).toHaveAttribute('aria-expanded', 'false');
    await userEvent.tab();
    await userEvent.keyboard('{ArrowRight}');
    await expect(args.onExpandedChange).toHaveBeenCalled();
    await expect(west).toHaveAttribute('aria-expanded', 'true');
    await expect(await canvas.findByText('Loading the places')).toBeVisible();
    await expect(rowOf(canvas.getByText('Loading the places'))).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    await userEvent.click(canvas.getByText('Loading the places'));
    await expect(args.onSelectionChange).not.toHaveBeenCalled();
  },
};

/** Typing the start of a row's name moves the focus to it, in the tree column as in any other. */
export const TypeAhead: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await userEvent.keyboard('ea');
    await expect(rowOf(canvas.getByText('East'))).toHaveFocus();
  },
};

/** An editable cell in the tree column: its button covers the cell but for the chevron. */
export const EditableTreeCell: Story = {
  render: () => (
    <Table
      aria-label='Orders by place'
      emptyState={{ title: 'No orders' }}
      treeColumn='name'
    >
      <TableHeader>
        <Column id='name' isRowHeader>
          Place
        </Column>
      </TableHeader>
      <TableBody>
        <Row id='west'>
          <EditableCell
            aria-label='Name of West'
            value='West'
            onSave={() => undefined}
            renderField={(field) => <TextField {...field} />}
          >
            West
          </EditableCell>
          <Row id='seattle'>
            <Cell>Seattle</Cell>
          </Row>
        </Row>
      </TableBody>
    </Table>
  ),
  play: async ({ canvas, userEvent }) => {
    const edit = canvas.getByRole('button', { name: /^Name of West/ });
    const cell = edit.closest('td');
    await expect(edit.getBoundingClientRect().right).toBeCloseTo(
      cell?.getBoundingClientRect().right ?? 0,
      0,
    );
    await userEvent.click(canvas.getByRole('button', { name: /^Expand/ }));
    await expect(canvas.getByText('Seattle')).toBeVisible();
    await userEvent.click(edit);
    await expect(
      await screen.findByRole('textbox', { name: 'Name of West' }),
    ).toHaveFocus();
  },
};
