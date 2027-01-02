import type { Meta, StoryObj } from '@storybook/react-vite';
import { IconPhoto } from '@tabler/icons-react';
import { useId } from 'react';
import { expect } from 'storybook/test';

import { Button } from '../aria/button/index.js';
import { Chip } from '../chip/index.js';
import { InfoButton } from '../composites/infobutton/index.js';
import { Header } from './index.js';

const meta = {
  title: 'Core/Header',
  component: Header,
  args: { title: 'Projects' },
  parameters: { layout: 'padded' },
} satisfies Meta<typeof Header>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A page's heading: the title with its count, the info control, a badge, and the page's actions. */
export const PageHeading: Story = {
  args: {
    count: '(12)',
    description: 'Everything the team is working on this quarter.',
    info: <InfoButton aria-label='Help with projects' />,
    badges: <Chip tone='success'>Synced</Chip>,
    actions: (
      <>
        <Button>Import</Button>
        <Button variant='solid' tone='primary'>
          New project
        </Button>
      </>
    ),
  },
};

/** A section's heading, one size smaller and an `h2`, with its own action. */
export const Section: Story = {
  args: {
    variant: 'section',
    title: 'Recent activity',
    count: '(4)',
    actions: <Button size='sm'>View all</Button>,
  },
};

/** A section whose heading names its list, with an id of its own from `useId()`, as an app's is. */
const RecentProjects = () => {
  const titleId = useId();
  return (
    <section>
      <Header variant='section' title='Recent projects' titleId={titleId} />
      <ul aria-labelledby={titleId} className='text-canvas-foreground text-sm'>
        <li>Spring launch</li>
        <li>Annual report</li>
      </ul>
    </section>
  );
};

/**
 * A section's heading names what the section holds, through `titleId` and `aria-labelledby`, as a
 * carousel or a list named by its visible label is.
 */
export const NamesWhatItHeads: Story = {
  render: () => <RecentProjects />,
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('list', { name: 'Recent projects' }),
    ).toBeInTheDocument();
  },
};

/** A section inside a section passes `level={3}`, which keeps the outline correct. */
export const NestedSection: Story = {
  args: { variant: 'section', level: 3, title: 'Uploads this week' },
};

/** Artwork before the title and description, in a square as tall as both. */
export const WithMedia: Story = {
  args: {
    title: 'Spring launch',
    description: 'Campaign assets and their review state.',
    media: (
      <span className='bg-surface-hover text-surface-foreground-muted flex items-center justify-center rounded-md'>
        <IconPhoto aria-hidden className='size-6' />
      </span>
    ),
  },
};

/** How many lines the first word of a heading is broken over. */
const linesOfFirstWord = (heading: HTMLElement) => {
  const text = heading.firstChild;
  const range = document.createRange();
  if (text) {
    range.setStart(text, 0);
    range.setEnd(text, text.textContent?.split(/[\s-]/)[0]?.length ?? 0);
  }
  return new Set([...range.getClientRects()].map(({ top }) => top)).size;
};

const filters = <div className='h-8 w-[34rem] max-w-full'>Filters</div>;

/**
 * Actions too wide to stand beside the title's longest word go under it, so no word is broken and
 * the description keeps the whole width; beside a title they leave room for, they stay. A word
 * longer than the header itself is broken rather than cut off.
 */
export const WideActions: Story = {
  render: () => (
    <div className='flex flex-col gap-8'>
      <section className='w-[37rem]'>
        <Header
          title='Shipments'
          count='(118)'
          description='Everything on its way to a customer today.'
          actions={filters}
        />
      </section>
      <section className='w-[37rem]'>
        <Header title='Returns' media={<IconPhoto />} actions={filters} />
      </section>
      <section className='w-[24rem]'>
        <Header
          title='Invoices waiting for an approval'
          description='Sent this month.'
          actions={<Button>New invoice</Button>}
        />
      </section>
      <section className='w-48'>
        <Header
          title='quarterly_report_final_version.xlsx'
          media={<IconPhoto />}
          actions={<Button>Open</Button>}
        />
      </section>
    </div>
  ),
  play: async ({ canvas }) => {
    const parts = (name: RegExp) => {
      const heading = canvas.getByRole('heading', { name });
      const header = heading.closest('header');
      return { heading, header, actions: header?.firstChild?.lastChild };
    };
    const isUnder = ({ heading, actions }: ReturnType<typeof parts>) =>
      actions instanceof HTMLElement &&
      actions.getBoundingClientRect().top >=
        heading.getBoundingClientRect().bottom;

    const crowded = parts(/Shipments/);
    await expect(linesOfFirstWord(crowded.heading)).toBe(1);
    await expect(isUnder(crowded)).toBe(true);
    const description = canvas.getByText(/on its way/);
    await expect(description.scrollWidth).toBe(description.clientWidth);

    const withMedia = parts(/Returns/);
    await expect(linesOfFirstWord(withMedia.heading)).toBe(1);
    await expect(isUnder(withMedia)).toBe(true);

    await expect(isUnder(parts(/Invoices/))).toBe(false);

    const { heading, header } = parts(/quarterly/);
    await expect(linesOfFirstWord(heading)).toBeGreaterThan(1);
    await expect(header?.scrollWidth).toBe(header?.clientWidth);
  },
};

/** A long title wraps beside the actions rather than being cut. */
export const LongTitle: Story = {
  args: {
    title:
      'Quarterly review of every supplier contract that renews before the end of the year',
    actions: <Button>Export</Button>,
  },
};

const LONG_DESCRIPTION =
  'Jobs submitted by applications, with their state, their owner and when each was last run';

/**
 * Actions that crowd the title's column: the description stays on one line, cut with an ellipsis.
 * No hover tooltip holds the rest, since nothing is available on hover only; the description is
 * one short phrase, and instructions belong in the page's help.
 */
export const LongDescription: Story = {
  args: {
    title: 'Jobs',
    description: LONG_DESCRIPTION,
    actions: (
      <>
        <Button>Filter</Button>
        <Button>Export</Button>
      </>
    ),
  },
  decorators: [
    (Story) => (
      <div className='max-w-sm'>
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas }) => {
    const description = canvas.getByText(LONG_DESCRIPTION);
    const style = getComputedStyle(description);
    // One line: no taller than its line, and its text runs past its width.
    await expect(
      description.getBoundingClientRect().height,
    ).toBeLessThanOrEqual(Number.parseFloat(style.lineHeight) + 1);
    await expect(description.scrollWidth).toBeGreaterThan(
      description.clientWidth,
    );
    await expect(style.textOverflow).toBe('ellipsis');
    await expect(description).not.toHaveAttribute('title');
  },
};
