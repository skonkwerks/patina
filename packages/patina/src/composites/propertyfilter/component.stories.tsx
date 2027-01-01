import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, screen, waitFor, within } from 'storybook/test';

import {
  Cell,
  Column,
  Row,
  Table,
  TableBody,
  TableHeader,
} from '../../aria/table/index.js';
import { Header } from '../../header/index.js';
import { useCollection } from '../collection/index.js';
import {
  PropertyFilter,
  type PropertyFilterProperty,
  type PropertyFilterQuery,
} from './index.js';

const invoices = [
  {
    id: 'A-1',
    customer: 'Contoso',
    status: 'open',
    due: '2026-12-01',
    total: 120,
  },
  {
    id: 'A-2',
    customer: 'Fabrikam',
    status: 'paid',
    due: '2026-12-15',
    total: 86,
  },
  {
    id: 'A-3',
    customer: 'Northwind',
    status: 'late',
    due: '2026-11-02',
    total: 240,
  },
];

const properties: readonly PropertyFilterProperty<
  keyof (typeof invoices)[number]
>[] = [
  { key: 'customer', label: 'Customer', type: 'text' },
  {
    key: 'status',
    label: 'Status',
    type: 'enum',
    options: [
      { value: 'open', label: 'Open' },
      { value: 'paid', label: 'Paid' },
      { value: 'late', label: 'Overdue' },
    ],
  },
  { key: 'due', label: 'Due', type: 'date' },
  { key: 'total', label: 'Total', type: 'number' },
];
const Invoices = ({
  defaultQuery,
  onQueryChange,
}: {
  defaultQuery?: PropertyFilterQuery;
  onQueryChange?: (query: PropertyFilterQuery) => void;
}) => {
  const [query, setQuery] = useState(
    defaultQuery ?? { operation: 'and' as const, tokens: [] },
  );
  const collection = useCollection(invoices, {
    emptyState: { title: 'No invoices' },
    propertyFiltering: {
      properties,
      query,
      onQueryChange: (next) => {
        setQuery(next);
        onQueryChange?.(next);
      },
    },
  });
  return (
    <div className='flex flex-col gap-4'>
      <Header title='Invoices' />
      <Table
        aria-label='Invoices'
        {...collection.tableProps}
        filter={
          <PropertyFilter
            label='Filter invoices'
            placeholder='Status, customer or total'
            {...collection.propertyFilterProps}
          />
        }
      >
        <TableHeader>
          <Column id='id' isRowHeader>
            Invoice
          </Column>
          <Column id='customer'>Customer</Column>
          <Column id='status'>Status</Column>
        </TableHeader>
        <TableBody items={collection.items}>
          {({ id, customer, status }) => (
            <Row id={id}>
              <Cell>{id}</Cell>
              <Cell>{customer}</Cell>
              <Cell>{status}</Cell>
            </Row>
          )}
        </TableBody>
      </Table>
    </div>
  );
};

const meta = {
  title: 'Composites/PropertyFilter',
  component: Invoices,
  args: { onQueryChange: fn() },
} satisfies Meta<typeof Invoices>;

export default meta;
type Story = StoryObj<typeof meta>;
type Canvas = Parameters<NonNullable<Story['play']>>[0]['canvas'];

const boxOf = (canvas: Canvas) =>
  canvas.getByRole('combobox', { name: 'Filter invoices' });
const rowsOf = (canvas: Canvas) =>
  canvas.getAllByRole('rowheader').map((cell) => cell.textContent);
const option = (name: string) => screen.findByRole('option', { name });

/** Waits for the suggestions to close: while they are open, the page behind them is hidden. */
const closed = () =>
  waitFor(() => expect(screen.queryByRole('listbox')).toBeNull());

const TWO: PropertyFilterQuery = {
  operation: 'and',
  tokens: [
    { propertyKey: 'status', operator: '=', value: ['open', 'late'] },
    { propertyKey: 'total', operator: '>', value: 100 },
  ],
};

/** A filter is built from its suggestions by pointer, and the list closes once it is made. */
export const ByPointer: Story = {
  play: async ({ canvas, userEvent, args }) => {
    const box = boxOf(canvas);
    await userEvent.click(box);
    await userEvent.click(await option('Status'));
    await expect(box).toHaveValue('Status ');
    await userEvent.click(await option('Status = Equals'));
    await expect(box).toHaveValue('Status = ');
    await userEvent.click(await option('Status = Paid'));
    await expect(args.onQueryChange).toHaveBeenLastCalledWith({
      operation: 'and',
      tokens: [{ propertyKey: 'status', operator: '=', value: ['paid'] }],
    });
    await expect(box).toHaveValue('');
    await expect(box).toHaveFocus();
    await closed();
    await expect(rowsOf(canvas)).toEqual(['A-2']);
    await expect(canvas.getByText('1 match')).toBeVisible();
    await expect(box).toHaveAccessibleDescription('1 match');
    await expect(
      canvas.getByRole('row', { name: 'Status = Paid' }),
    ).toBeVisible();
    // A press brings the suggestions back, though the box has the focus already.
    await userEvent.click(box);
    await expect(await screen.findByRole('listbox')).toBeVisible();
    await userEvent.keyboard('{Escape}');
    await closed();
  },
};

/** The same by keyboard: the arrow keys and Enter for suggestions, and Enter for what is typed. */
export const ByKeyboard: Story = {
  play: async ({ canvas, userEvent }) => {
    const box = boxOf(canvas);
    await userEvent.type(box, 'sta');
    await option('Status');
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{Enter}');
    await expect(box).toHaveValue('Status ');
    await userEvent.type(box, '!= op{Enter}');
    await closed();
    await expect(rowsOf(canvas)).toEqual(['A-2', 'A-3']);
    await userEvent.type(box, 'Total > 100{Enter}');
    await closed();
    await expect(rowsOf(canvas)).toEqual(['A-3']);
    // Text that is not a number makes no filter, and stays to be corrected.
    await userEvent.type(box, 'Total > many{Enter}');
    await expect(box).toHaveValue('Total > many');
    await userEvent.keyboard('{Escape}');
    await closed();
    await expect(canvas.getAllByRole('row', { name: /^Total/ })).toHaveLength(
      1,
    );
  },
};

/** Text without a property is looked for in every one. It stays typed when the focus leaves. */
export const AnyProperty: Story = {
  play: async ({ canvas, userEvent, args }) => {
    const box = boxOf(canvas);
    await userEvent.type(box, 'overd');
    await userEvent.tab();
    await expect(box).toHaveValue('overd');
    await expect(args.onQueryChange).not.toHaveBeenCalled();
    await userEvent.click(box);
    await userEvent.click(await option('Use: “overd”'));
    await closed();
    await expect(rowsOf(canvas)).toEqual(['A-3']);
    await userEvent.type(box, 'x');
    await userEvent.keyboard('{Escape}');
    await closed();
    await userEvent.click(canvas.getByRole('button', { name: 'Clear text' }));
    await expect(box).toHaveValue('');
    await expect(box).toHaveFocus();
  },
};

/** A date is chosen in the editor, which opens once its operator is. */
export const Dates: Story = {
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.type(boxOf(canvas), 'Due ');
    await userEvent.click(await option('Due < Before'));
    const editor = await screen.findByRole('dialog', { name: 'Add filter' });
    await expect(screen.queryByRole('listbox')).toBeNull();
    const month = within(editor).getByRole('spinbutton', { name: /month/ });
    await userEvent.click(month);
    await userEvent.keyboard('12012026');
    await userEvent.click(
      within(editor).getByRole('button', { name: 'Apply' }),
    );
    await expect(args.onQueryChange).toHaveBeenLastCalledWith({
      operation: 'and',
      tokens: [{ propertyKey: 'due', operator: '<', value: '2026-12-01' }],
    });
    await expect(rowsOf(canvas)).toEqual(['A-3']);
    await expect(
      canvas.getByRole('row', { name: 'Due < Dec 1, 2026' }),
    ).toBeVisible();
    await waitFor(() => expect(boxOf(canvas)).toHaveFocus());
  },
};

/** A press on a filter edits it in place, and the focus goes back to it. */
export const Edited: Story = {
  args: { defaultQuery: TWO },
  play: async ({ canvas, userEvent, args }) => {
    await expect(rowsOf(canvas)).toEqual(['A-1', 'A-3']);
    const chip = canvas.getByRole('row', { name: 'Status = Open or Overdue' });
    await userEvent.click(chip);
    const editor = await screen.findByRole('dialog', { name: 'Edit filter' });
    await userEvent.click(
      within(editor).getByRole('button', { name: /^Value/ }),
    );
    await userEvent.click(await option('Overdue'));
    await userEvent.keyboard('{Escape}');
    await userEvent.click(
      within(editor).getByRole('button', { name: 'Apply' }),
    );
    await expect(args.onQueryChange).toHaveBeenLastCalledWith({
      operation: 'and',
      tokens: [
        { propertyKey: 'status', operator: '=', value: ['open'] },
        { propertyKey: 'total', operator: '>', value: 100 },
      ],
    });
    await expect(rowsOf(canvas)).toEqual(['A-1']);
    await waitFor(() =>
      expect(canvas.getByRole('row', { name: 'Status = Open' })).toHaveFocus(),
    );
  },
};

/** Another property in the editor takes another kind of value, which Apply waits for. */
export const EditedProperty: Story = {
  args: { defaultQuery: TWO },
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('row', { name: 'Total > 100' }));
    const editor = await screen.findByRole('dialog', { name: 'Edit filter' });
    await userEvent.click(
      within(editor).getByRole('button', { name: /Property/ }),
    );
    await userEvent.click(await option('Customer'));
    await userEvent.click(
      within(editor).getByRole('button', { name: 'Apply' }),
    );
    await expect(args.onQueryChange).not.toHaveBeenCalled();
    await userEvent.type(
      within(editor).getByRole('textbox', { name: 'Value' }),
      'Northwind{Enter}',
    );
    await expect(
      await canvas.findByRole('row', { name: 'Customer = Northwind' }),
    ).toBeVisible();
    await expect(rowsOf(canvas)).toEqual(['A-3']);
  },
};

/** Either filter may be enough; one is removed; and clearing them all leaves the focus in the box. */
export const JoinedAndCleared: Story = {
  args: {
    defaultQuery: {
      operation: 'and',
      tokens: [
        { propertyKey: 'status', operator: '=', value: ['paid'] },
        { propertyKey: 'total', operator: '>', value: 200 },
      ],
    },
  },
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByText('No matches')).toBeVisible();
    await userEvent.click(
      canvas.getByRole('button', { name: /Rows to display/ }),
    );
    await userEvent.click(await option('Match any'));
    await expect(rowsOf(canvas)).toEqual(['A-2', 'A-3']);
    const chip = canvas.getByRole('row', { name: 'Status = Paid' });
    await userEvent.click(within(chip).getByRole('button'));
    await expect(rowsOf(canvas)).toEqual(['A-3']);
    await expect(
      canvas.queryByRole('button', { name: /Rows to display/ }),
    ).toBeNull();
    await userEvent.click(
      canvas.getByRole('button', { name: 'Clear filters' }),
    );
    await expect(rowsOf(canvas)).toEqual(['A-1', 'A-2', 'A-3']);
    await expect(boxOf(canvas)).toHaveFocus();
  },
};

/** A query kept from before its properties changed is still shown, and is mended in the editor. */
export const Outdated: Story = {
  args: {
    defaultQuery: {
      operation: 'or',
      tokens: [
        { propertyKey: 'due', operator: '=', value: 'yesterday' },
        { propertyKey: 'gone', operator: '=', value: 'contoso' },
      ],
    },
  },
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('row', { name: 'Due = yesterday' }));
    const date = await screen.findByRole('dialog', { name: 'Edit filter' });
    await expect(
      within(date).getByRole('spinbutton', { name: /month/ }),
    ).toBeVisible();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await userEvent.click(canvas.getByRole('row', { name: '= contoso' }));
    const editor = await screen.findByRole('dialog', { name: 'Edit filter' });
    await userEvent.click(
      within(editor).getByRole('button', { name: 'Apply' }),
    );
    await expect(args.onQueryChange).toHaveBeenLastCalledWith({
      operation: 'or',
      tokens: [
        { propertyKey: 'due', operator: '=', value: 'yesterday' },
        { operator: ':', value: 'contoso' },
      ],
    });
  },
};

/** The button of a table without matches clears the filters. */
export const NoMatches: Story = {
  args: {
    defaultQuery: {
      operation: 'and',
      tokens: [{ propertyKey: 'total', operator: '>', value: 999 }],
    },
  },
  play: async ({ canvas, userEvent }) => {
    await expect(
      canvas.getByText('Nothing matches the filters.'),
    ).toBeVisible();
    const [, inTable] = canvas.getAllByRole('button', {
      name: 'Clear filters',
    });
    if (inTable === undefined) {
      throw new Error('The empty table has no button.');
    }
    await userEvent.click(inTable);
    await expect(rowsOf(canvas)).toHaveLength(3);
    await expect(canvas.getByRole('heading', { level: 1 })).toHaveFocus();
  },
};
