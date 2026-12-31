import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';

import { InlineMetadata } from './index.js';

const meta = {
  title: 'Core/InlineMetadata',
  component: InlineMetadata,
  args: {
    items: [
      { id: 'owner', value: 'Ada Lovelace' },
      { id: 'updated', value: 'Updated 2 hours ago' },
      { id: 'size', value: '14 files' },
    ],
  },
} satisfies Meta<typeof InlineMetadata>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Extra-small, under a row's name. */
export const UnderAName: Story = {
  render: (args) => (
    <div className='flex flex-col gap-0.5'>
      <span className='text-surface-foreground text-sm font-medium'>
        Quarterly report
      </span>
      <InlineMetadata {...args} />
    </div>
  ),
};

/** Body size, for a line that stands on its own. */
export const BodySize: Story = { args: { size: 'md' } };

/**
 * A line that is the content itself, a chart's legend of figures and their shares: in the body text
 * color, with the pipe between them still muted.
 */
export const Figures: Story = {
  args: {
    size: 'md',
    isMuted: false,
    items: [
      { id: 'web', value: 'Web 1,204 (48%)' },
      { id: 'mobile', value: 'Mobile 903 (36%)' },
      { id: 'api', value: 'API 401 (16%)' },
    ],
  },
  play: async ({ canvas, canvasElement }) => {
    const colorOf = (className: string) => {
      const probe = canvasElement.ownerDocument.createElement('span');
      probe.className = className;
      canvasElement.append(probe);
      const { color } = getComputedStyle(probe);
      probe.remove();
      return color;
    };
    await expect(
      getComputedStyle(canvas.getByText('Web 1,204 (48%)')).color,
    ).toBe(colorOf('text-surface-foreground'));
    const pipe = canvas
      .getByRole('list')
      .querySelector<HTMLElement>('[aria-hidden]');
    if (pipe === null) {
      throw new Error('The line draws no separator.');
    }
    await expect(getComputedStyle(pipe).borderInlineStartColor).toBe(
      colorOf('text-surface-foreground-muted'),
    );
  },
};

export const SingleItem: Story = {
  args: { items: [{ id: 'owner', value: 'Ada Lovelace' }] },
};

/** A value can be an element, such as a command in code. */
export const WithElementValue: Story = {
  args: {
    items: [
      { id: 'runtime', value: 'Node 24' },
      { id: 'command', value: <code>pnpm storybook</code> },
    ],
  },
};

/** Long values wrap to the next line and each is cut where it ends. */
export const Narrow: Story = {
  decorators: [
    (Story) => (
      <div className='w-48'>
        <Story />
      </div>
    ),
  ],
};
