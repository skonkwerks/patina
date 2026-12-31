import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, waitFor, within } from 'storybook/test';

import { Button } from '../../aria/button/index.js';
import { Dialog, DialogModal, DialogTrigger } from '../../aria/dialog/index.js';
import { SelectionTray, type SelectionTrayProps } from './index.js';

const PRODUCTS = [
  { id: 'lamp', name: 'Desk lamp', color: 'bg-info' },
  { id: 'chair', name: 'Oak chair', color: 'bg-success' },
  { id: 'shelf', name: 'Wall shelf', color: 'bg-warning' },
  {
    id: 'rug',
    name: 'Handwoven rug in undyed wool, 200 by 300 centimeters',
    color: 'bg-primary',
  },
  { id: 'clock', name: 'Kitchen clock', color: 'bg-info' },
];
const MAX = 4;

type ShopProps = Pick<
  SelectionTrayProps,
  'layer' | 'isExpanded' | 'onExpandedChange'
> & {
  initial?: readonly string[];
  /** Whether the action takes the picked products, as adding them to a cart does. */
  isCart?: boolean;
};

/** A shop's products, each with a button that picks it, and the tray of the picked ones. */
const Shop = ({ initial = [], isCart = false, ...tray }: ShopProps) => {
  const [picked, setPicked] = useState(initial);
  return (
    <div>
      <h1 data-page-heading tabIndex={-1} className='p-4 text-lg'>
        Products
      </h1>
      <div className='flex flex-wrap gap-2 p-4'>
        {PRODUCTS.map(({ id, name }) => (
          <Button
            key={id}
            isDisabled={picked.length >= MAX && !picked.includes(id)}
            onPress={() => setPicked((ids) => [...new Set([...ids, id])])}
          >
            {`Pick ${name}`}
          </Button>
        ))}
      </div>
      <SelectionTray
        {...tray}
        title='Compare'
        maxCount={MAX}
        items={picked.flatMap((id) =>
          PRODUCTS.filter((product) => product.id === id).map((product) => ({
            id,
            name: product.name,
            picture: <span className={`size-full ${product.color}`} />,
          })),
        )}
        action={
          <Button
            size='sm'
            variant='solid'
            tone='primary'
            onPress={isCart ? () => setPicked([]) : undefined}
            disabledReason={
              picked.length < 2 ? 'Pick two products or more.' : undefined
            }
          >
            {`Compare (${picked.length})`}
          </Button>
        }
        onRemove={(id) => setPicked((ids) => ids.filter((one) => one !== id))}
        onClose={() => setPicked([])}
      />
    </div>
  );
};

const meta = {
  title: 'Composites/SelectionTray',
  component: Shop,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof Shop>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Nothing shows until an item is picked. Picking one keeps the focus where it is and is announced;
 * the places left say how many more fit, and none is left at the most. Folded, the tray is its
 * title row, action included.
 */
export const Default: Story = {
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.queryByRole('region')).not.toBeInTheDocument();
    const pick = (name: string) =>
      canvas.getByRole('button', { name: `Pick ${name}` });
    await userEvent.click(pick('Desk lamp'));
    const tray = within(await canvas.findByRole('region', { name: 'Compare' }));
    await expect(pick('Desk lamp')).toHaveFocus();
    await expect(canvas.getByRole('status')).toHaveTextContent(
      'Desk lamp added, 1 of 4',
    );
    await expect(tray.getByText('Add up to 3 more')).toBeVisible();
    await expect(
      tray.getByRole('button', { name: 'Compare (1)' }),
    ).toHaveAttribute('aria-disabled', 'true');

    await userEvent.click(pick('Oak chair'));
    await userEvent.click(pick('Wall shelf'));
    await expect(tray.getByText('Add 1 more')).toBeVisible();
    await userEvent.click(pick(PRODUCTS[3]?.name ?? ''));
    await expect(tray.getAllByRole('row')).toHaveLength(4);
    await expect(tray.queryByText(/^Add/)).not.toBeInTheDocument();

    const fold = tray.getByRole('button', { name: 'Picked items' });
    await expect(fold).toHaveAttribute('aria-expanded', 'true');
    await userEvent.click(fold);
    await expect(fold).toHaveAttribute('aria-expanded', 'false');
    await waitFor(() => expect(tray.queryAllByRole('row')).toHaveLength(0));
    await expect(
      tray.getByRole('button', { name: 'Compare (4)' }),
    ).toBeVisible();
    await userEvent.click(fold);
    await waitFor(() => expect(tray.getAllByRole('row')).toHaveLength(4));
  },
};

/**
 * Removing an item, by its control or by Delete, moves the focus to a card beside it. The last one
 * takes the tray with it, and the focus goes back to where it was before the tray.
 */
export const RemovedOneByOne: Story = {
  args: { initial: ['lamp', 'chair', 'shelf'] },
  play: async ({ canvas, userEvent }) => {
    const tray = within(canvas.getByRole('region', { name: 'Compare' }));
    const card = (name: string) => tray.getByRole('row', { name });
    const pickClock = canvas.getByRole('button', {
      name: 'Pick Kitchen clock',
    });
    pickClock.focus();
    await userEvent.click(
      within(card('Oak chair')).getByRole('button', { name: /^Remove/ }),
    );
    await waitFor(() => expect(card('Wall shelf')).toHaveFocus());
    await expect(canvas.getByRole('status')).toHaveTextContent(
      'Oak chair removed, 2 of 4',
    );
    await userEvent.keyboard('{Delete}');
    await waitFor(() => expect(card('Desk lamp')).toHaveFocus());
    await userEvent.keyboard('{Delete}');
    await waitFor(() =>
      expect(canvas.queryByRole('region')).not.toBeInTheDocument(),
    );
    await expect(pickClock).toHaveFocus();
    await expect(canvas.getByRole('status')).toHaveTextContent(
      'Desk lamp removed, 0 of 4',
    );
  },
};

/** Closing it clears what was picked; the focus goes back to where it was before the tray. */
export const Closed: Story = {
  play: async ({ canvas, userEvent }) => {
    const pick = canvas.getByRole('button', { name: 'Pick Oak chair' });
    await userEvent.click(pick);
    await userEvent.click(
      await canvas.findByRole('button', { name: 'Clear and close' }),
    );
    await expect(canvas.queryByRole('region')).not.toBeInTheDocument();
    await expect(pick).toHaveFocus();
    // Picked again, it opens again.
    await userEvent.click(pick);
    await expect(
      await canvas.findByRole('region', { name: 'Compare' }),
    ).toBeVisible();
  },
};

/**
 * An action that takes the picked items, as adding them to a cart does, empties the tray: the focus
 * goes back to where it was before the tray.
 */
export const EmptiedByItsAction: Story = {
  args: { initial: ['lamp', 'chair'], isCart: true },
  play: async ({ canvas, userEvent }) => {
    const pick = canvas.getByRole('button', { name: 'Pick Desk lamp' });
    const compare = () => canvas.getByRole('button', { name: /^Compare \(/ });
    pick.focus();
    await userEvent.click(compare());
    await expect(canvas.queryByRole('region')).not.toBeInTheDocument();
    await expect(pick).toHaveFocus();

    const clock = canvas.getByRole('button', { name: 'Pick Kitchen clock' });
    await userEvent.click(
      canvas.getByRole('button', { name: 'Pick Oak chair' }),
    );
    await userEvent.click(clock);
    await userEvent.click(compare());
    await expect(clock).toHaveFocus();
  },
};

/**
 * In a dialog, on its layer and as narrow as a phone: the title row fits, and the cards scroll
 * sideways inside the tray, with one empty place after them.
 */
export const InANarrowDialog: Story = {
  render: () => (
    <DialogTrigger defaultOpen>
      <Button>Open the shop</Button>
      <DialogModal className='max-w-[358px]'>
        <Dialog title='Shop' closeLabel='Close'>
          <Shop layer='overlay' initial={['lamp', 'rug']} />
        </Dialog>
      </DialogModal>
    </DialogTrigger>
  ),
  play: async ({ canvasElement }) => {
    const page = within(canvasElement.ownerDocument.body);
    const element = await page.findByRole('region', { name: 'Compare' });
    const tray = within(element);
    const box = element.getBoundingClientRect();
    for (const name of ['Compare (2)', 'Picked items', 'Clear and close']) {
      const { left, right } = tray
        .getByRole('button', { name })
        .getBoundingClientRect();
      await expect(left).toBeGreaterThanOrEqual(box.left);
      await expect(right).toBeLessThanOrEqual(box.right);
    }
    await expect(element.scrollWidth).toBeLessThanOrEqual(element.clientWidth);
    const places = [...element.querySelectorAll('p')].filter(
      (place) => place.getClientRects().length > 0,
    );
    await expect(places.map((place) => place.textContent)).toEqual([
      'Add up to 2 more',
    ]);
  },
};
