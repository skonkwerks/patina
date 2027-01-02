import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';

import { Button } from '../aria/button/index.js';
import { Chip } from '../chip/index.js';
import { Card } from './index.js';

const meta = {
  title: 'Core/Card',
  component: Card,
  args: {
    title: 'Team plan',
    description: 'For teams of up to 20 people.',
    children: 'Shared projects, 100 GB of storage and email support.',
  },
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { className: 'max-w-sm' },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('heading', { level: 2, name: 'Team plan' }),
    ).toBeVisible();
  },
};

/** Every part, with a nested heading level. */
export const EveryPart: Story = {
  args: {
    className: 'max-w-sm',
    level: 3,
    badges: <Chip tone='success'>Current</Chip>,
    actions: <Button size='sm'>Edit</Button>,
    media: <div className='bg-primary/20 h-32' />,
    footer: (
      <Button variant='solid' tone='primary'>
        Upgrade
      </Button>
    ),
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('heading', { level: 3, name: 'Team plan' }),
    ).toBeVisible();
    await expect(canvas.getByText('Current')).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'Edit' })).toBeVisible();
  },
};

/** Content alone: no empty header is drawn above it. */
export const ContentOnly: Story = {
  args: {
    title: undefined,
    description: undefined,
    className: 'max-w-sm',
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.queryByRole('heading')).toBeNull();
    const card = canvasElement.querySelector('.rounded-lg');
    await expect(card?.firstElementChild?.childElementCount).toBe(1);
  },
};

/** An empty text, or a condition that is false, leaves out its own part alone. */
export const EmptyParts: Story = {
  args: {
    title: '',
    description: 'For teams of up to 20 people.',
    actions: <Button size='sm'>Edit</Button>,
    children: false,
    className: 'max-w-sm',
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText(/For teams/)).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'Edit' })).toBeVisible();
    await expect(canvas.queryByRole('heading')).toBeNull();
    const card = canvasElement.querySelector('.rounded-lg');
    await expect(card?.firstElementChild?.childElementCount).toBe(1);
  },
};

/** In a row, the cards are equally tall and their footers align. */
export const FootersAlign: Story = {
  render: () => (
    <div className='grid w-[40rem] grid-cols-2 gap-4'>
      <Card title='Personal' footer={<Button>Choose Personal</Button>}>
        One person.
      </Card>
      <Card
        title='Team'
        description='For teams of up to 20 people.'
        footer={<Button>Choose Team</Button>}
      >
        Shared projects, 100 GB of storage, email support, and a history of
        every change for 90 days.
      </Card>
    </div>
  ),
  play: async ({ canvas }) => {
    const top = (name: string) =>
      canvas.getByRole('button', { name }).getBoundingClientRect().top;
    await expect(top('Choose Personal')).toBeCloseTo(top('Choose Team'), 0);
  },
};

/** A long title and its actions stay inside a narrow card. */
export const Narrow: Story = {
  args: {
    title: 'Quarterly_report_for_every_region_and_channel_2026',
    actions: <Button size='sm'>Edit</Button>,
    className: 'w-48',
  },
  play: async ({ canvasElement }) => {
    const card = canvasElement.querySelector('.rounded-lg');
    await expect(card?.scrollWidth).toBe(card?.clientWidth);
  },
};
