import type { Meta, StoryContext, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import type { Key } from 'react-aria-components';
import { expect, waitFor, within } from 'storybook/test';

import { nextFrames } from '../../internal/frame.testing.js';
import { ListBoxItem, ListBoxSection } from '../listbox/index.js';
import { Select, type SelectProps } from './index.js';

type Option = { id: string; name: string; isDisabled?: boolean };

const regions: Option[] = [
  { id: 'us-east', name: 'US East' },
  { id: 'us-west', name: 'US West' },
  { id: 'eu-central', name: 'EU Central' },
  { id: 'ap-south', name: 'Asia Pacific South' },
];

const meta = {
  title: 'Aria/Select',
  component: Select<Option>,
  args: {
    label: 'Region',
    items: regions,
    children: (item: Option) => (
      <ListBoxItem id={item.id} isDisabled={item.isDisabled}>
        {item.name}
      </ListBoxItem>
    ),
  },
  decorators: [
    (Story) => (
      <div className='w-64'>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<SelectProps<Option>>;

export default meta;
type Story = StoryObj<SelectProps<Option>>;

/**
 * The play context. The props' pending union keeps Storybook from inferring it for a story, so
 * each play function names it.
 */
type Context = StoryContext;

export const Default: Story = {};

export const WithPlaceholder: Story = {
  args: { placeholder: 'Choose a region' },
};

/**
 * A chosen region: the trigger shows its text alone. The option's check mark belongs to the list,
 * never to the trigger.
 */
export const WithValue: Story = {
  args: { defaultValue: 'eu-central' },
  play: async ({ canvas }: Context) => {
    const trigger = canvas.getByRole('button', { name: /Region/ });
    await expect(trigger).toHaveTextContent(/^EU Central$/);
    await expect(trigger.querySelectorAll('svg')).toHaveLength(1);
  },
};

export const WithDescription: Story = {
  args: { description: 'Where your data is stored.' },
};

/** A muted count beside the label, formatted by the caller. */
export const WithCount: Story = { args: { count: '(4)' } };

/**
 * While the choices are still being read: the spinner and its words stand at the end of the label
 * row, on the label's line, and describe the trigger.
 */
export const Pending: Story = {
  args: { isPending: true, pendingText: 'Loading regions…', items: [] },
  play: async ({ canvas }: Context) => {
    const trigger = canvas.getByRole('button', { name: /Region/ });
    await expect(trigger).toHaveAccessibleDescription('Loading regions…');
    const words = canvas.getByText('Loading regions…');
    const [label] = canvas.getAllByText('Region', {
      ignore: '[aria-hidden="true"] *, script, style, option',
    });
    if (label === undefined) {
      throw new Error('No label');
    }
    const middle = (element: Element) => {
      const box = element.getBoundingClientRect();
      return (box.top + box.bottom) / 2;
    };
    await expect(Math.abs(middle(words) - middle(label))).toBeLessThanOrEqual(
      1,
    );
    await expect(words.getBoundingClientRect().left).toBeGreaterThan(
      label.getBoundingClientRect().right,
    );
  },
};

export const WithError: Story = {
  args: { errorMessage: 'Choose a region to continue.' },
};

export const Required: Story = { args: { isRequired: true } };

export const Disabled: Story = {
  args: { isDisabled: true, defaultValue: 'us-east' },
};

/** One choice that cannot be chosen. */
export const DisabledItem: Story = {
  args: {
    items: regions.map((region) =>
      region.id === 'ap-south' ? { ...region, isDisabled: true } : region,
    ),
  },
};

type Area = { id: string; name: string; regions: Option[] };

const areas: Area[] = [
  { id: 'americas', name: 'Americas', regions: regions.slice(0, 2) },
  { id: 'elsewhere', name: 'Europe and Asia', regions: regions.slice(2) },
];

/** Choices in titled groups, the shared `ListBoxSection`; the chosen one is checked. */
export const Sections: Story = {
  render: () => (
    <Select<Area> label='Region' items={areas} defaultValue='eu-central'>
      {(area) => (
        <ListBoxSection id={area.id} title={area.name} items={area.regions}>
          {(region) => <ListBoxItem id={region.id}>{region.name}</ListBoxItem>}
        </ListBoxSection>
      )}
    </Select>
  ),
};

const mumbai = 'Asia Pacific South (Mumbai, the first region in India)';
const singapore = 'Asia Pacific South (Singapore, the first region in Asia)';

/**
 * Long options that begin alike: the list grows to show each on one line, up to the window's edge,
 * past which a label wraps rather than being cut, so the two can be told apart; the trigger keeps
 * one line.
 */
export const LongOptions: Story = {
  args: {
    items: [
      { id: 'mumbai', name: mumbai },
      { id: 'singapore', name: singapore },
    ],
  },
  play: async ({ canvas, canvasElement, userEvent }: Context) => {
    const page = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole('button', { name: /Region/ }));
    const listBox = await page.findByRole('listbox');
    for (const name of [mumbai, singapore]) {
      const label = within(listBox).getByText(name);
      // All of the text is shown: nothing runs past the label's box to be cut off.
      await expect(label.scrollWidth).toBeLessThanOrEqual(label.clientWidth);
      await expect(label.getClientRects().length).toBeGreaterThan(0);
    }
  },
};

/**
 * A trigger sized to its value, narrower than an option one word long: the list grows to its
 * longest option, so every option stays on one line.
 */
export const ContentSizedTrigger: Story = {
  args: {
    label: 'Order',
    className: 'w-fit',
    items: [
      { id: 'name', name: 'Name' },
      { id: 'randomized', name: 'Randomized' },
      { id: 'newest', name: 'Newest' },
    ],
    defaultValue: 'name',
  },
  play: async ({ canvas, canvasElement, userEvent }: Context) => {
    const page = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole('button', { name: /Order/ }));
    const listBox = await page.findByRole('listbox');
    for (const name of ['Name', 'Randomized', 'Newest']) {
      const lines = canvasElement.ownerDocument.createRange();
      lines.selectNodeContents(within(listBox).getByText(name));
      await expect(lines.getClientRects()).toHaveLength(1);
    }
  },
};

/** Options narrower than the trigger: the list is still as wide as the trigger. */
export const ListAsWideAsTheTrigger: Story = {
  play: async ({ canvas, canvasElement, userEvent }: Context) => {
    const page = within(canvasElement.ownerDocument.body);
    const trigger = canvas.getByRole('button', { name: /Region/ });
    await userEvent.click(trigger);
    const listBox = await page.findByRole('listbox');
    const popover = listBox.parentElement;
    if (popover === null) {
      throw new Error('The list box stands in no popover.');
    }
    await expect(Math.round(popover.getBoundingClientRect().width)).toBe(
      Math.round(trigger.getBoundingClientRect().width),
    );
  },
};

/** No visible label, as in a toolbar: the select carries `aria-label`. */
export const WithoutVisibleLabel: Story = {
  args: { label: undefined, 'aria-label': 'Region' },
};

export const Controlled: Story = {
  render: function Render(args: SelectProps<Option>) {
    const [value, setValue] = useState<Key | null>('us-west');
    return (
      <div className='flex flex-col gap-2'>
        <Select {...args} value={value} onChange={setValue} />
        <p className='text-surface-foreground-muted text-xs'>
          Chosen: {value === null ? 'nothing' : String(value)}
        </p>
      </div>
    );
  },
};

/** The list's cap, 18rem at 16 pixels, and a pixel for the browser's rounding of its height. */
const LIST_CAP_PX = 18 * 16 + 1;

/** Enough regions to overflow the list. */
const manyRegions: Option[] = Array.from({ length: 40 }, (_, index) => ({
  id: `region-${String(index + 1)}`,
  name: `Region ${String(index + 1)}`,
}));

/**
 * A long list scrolls inside a popover that holds still, capped at 18rem; the keyboard moving
 * past its bottom edge scrolls it by a row, keeping the focused option in view, never a page at a
 * time.
 */
export const LongListScrollsByRow: Story = {
  args: { items: manyRegions },
  play: async ({ canvas, canvasElement, userEvent }: Context) => {
    const page = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole('button'));
    const list = await page.findByRole('listbox');
    await expect(list.getBoundingClientRect().height).toBeLessThanOrEqual(
      LIST_CAP_PX,
    );
    await expect(list.scrollHeight).toBeGreaterThan(list.clientHeight);
    const [first] = within(list).getAllByRole('option');
    const rowHeight = first?.getBoundingClientRect().height ?? 0;
    // Down until the list scrolls, which it does once the focus passes its bottom edge.
    for (
      let press = 0;
      press < manyRegions.length && list.scrollTop === 0;
      press++
    ) {
      await userEvent.keyboard('{ArrowDown}');
      await nextFrames(canvasElement.ownerDocument.defaultView ?? window);
    }
    await waitFor(() => expect(list.scrollTop).toBeGreaterThan(0));
    await expect(list.scrollTop).toBeLessThanOrEqual(rowHeight * 2);
  },
};

/**
 * A press on the scrollbar Patina draws over a long list leaves the focus on the list's focused
 * option, so the arrow keys go on from it.
 */
export const ScrollbarKeepsTheFocus: Story = {
  args: { items: manyRegions },
  play: async ({ canvas, canvasElement, userEvent }: Context) => {
    const page = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole('button'));
    const list = await page.findByRole('listbox');
    await userEvent.keyboard('{ArrowDown}');
    const focused = canvasElement.ownerDocument.activeElement;
    await expect(focused?.getAttribute('role')).toBe('option');
    const bars = list.parentElement?.querySelector('[data-scroll-bars]');
    const thumb = bars?.firstElementChild?.firstElementChild;
    if (!(thumb instanceof HTMLElement)) {
      throw new Error('the list has no scrollbar');
    }
    await userEvent.hover(list);
    await waitFor(() => expect(bars).toHaveAttribute('data-shown'));
    // The list keeps its rows, and the focused option's ring, out of the bars' track.
    const track = thumb.parentElement?.getBoundingClientRect();
    await expect(focused?.getBoundingClientRect().right).toBeLessThanOrEqual(
      track?.left ?? 0,
    );
    await userEvent.pointer([
      { keys: '[MouseLeft>]', target: thumb },
      { keys: '[/MouseLeft]' },
    ]);
    await expect(focused).toHaveFocus();
  },
};
