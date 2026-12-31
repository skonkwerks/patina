import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  IconAlertTriangle,
  IconCamera,
  IconHistory,
  IconInfoCircle,
  IconMapPin,
  IconTag,
  IconUsers,
} from '@tabler/icons-react';
import { useState } from 'react';
import { expect, waitFor } from 'storybook/test';

import { pressTab } from '../../internal/keyboard.testing.js';
import { Button } from '../button/index.js';
import { Tab, TabList, TabPanel, Tabs } from './index.js';

const meta = {
  title: 'Aria/Tabs',
  component: Tabs,
  args: {},
} satisfies Meta<typeof Tabs>;

export default meta;
type Story = StoryObj<typeof meta>;

const Panels = () => (
  <>
    <TabPanel id='overview'>
      <p className='text-canvas-foreground text-sm'>
        A summary of the project: its owner, its status and recent activity.
      </p>
    </TabPanel>
    <TabPanel id='files'>
      <p className='text-canvas-foreground text-sm'>
        Every file in the project.
      </p>
    </TabPanel>
    <TabPanel id='settings'>
      <p className='text-canvas-foreground text-sm'>
        Who can see the project and what they can change.
      </p>
    </TabPanel>
  </>
);

export const Default: Story = {
  render: (args) => (
    <Tabs {...args}>
      <TabList aria-label='Project'>
        <Tab id='overview'>Overview</Tab>
        <Tab id='files'>Files</Tab>
        <Tab id='settings'>Settings</Tab>
      </TabList>
      <Panels />
    </Tabs>
  ),
};

export const SecondSelected: Story = {
  ...Default,
  args: { defaultSelectedKey: 'files' },
};

/** A tab that cannot be chosen now is muted and skipped by the arrow keys. */
export const DisabledTab: Story = {
  ...Default,
  args: { disabledKeys: ['settings'] },
};

const Counter = () => {
  const [count, setCount] = useState(0);
  return (
    <div className='flex items-center gap-3'>
      <Button onPress={() => setCount((value) => value + 1)}>Add one</Button>
      <span className='text-canvas-foreground text-sm'>Count: {count}</span>
    </div>
  );
};

/** A panel kept mounted (`shouldForceMount`) keeps its state while another tab is shown. */
export const KeepsPanelState: Story = {
  render: (args) => {
    return (
      <Tabs {...args}>
        <TabList aria-label='Counter'>
          <Tab id='counter'>Counter</Tab>
          <Tab id='other'>Other</Tab>
        </TabList>
        <TabPanel id='counter' shouldForceMount>
          <Counter />
        </TabPanel>
        <TabPanel id='other'>
          <p className='text-canvas-foreground text-sm'>
            Go back: the count is still there.
          </p>
        </TabPanel>
      </Tabs>
    );
  },
};

const details = [
  { id: 'about', name: 'About', Icon: IconInfoCircle },
  { id: 'people', name: 'People', Icon: IconUsers },
  { id: 'place', name: 'Place', Icon: IconMapPin },
  { id: 'camera', name: 'Camera', Icon: IconCamera },
  { id: 'tags', name: 'Tags', Icon: IconTag },
  { id: 'history', name: 'History', Icon: IconHistory },
] as const;

/** What the signs at the ends of two of them say. */
const signs: Readonly<Record<string, string>> = {
  people: '2 faces without a name',
  place: 'No location',
};

/**
 * Six tabs of an icon each, in a column 300 pixels wide (`size='sm'`), two of them with a sign at
 * their end: they stand on one line and nothing is cut. Each one's name is its tooltip, on hover and
 * keyboard focus, and its accessible name, with the sign's words after it. A disabled tab shows none.
 */
export const IconsInANarrowColumn: Story = {
  render: (args) => (
    <Tabs {...args} disabledKeys={['history']} className='w-[300px]'>
      <TabList aria-label='Details' size='sm'>
        {details.map(({ id, name, Icon }) => (
          <Tab
            key={id}
            id={id}
            tooltip={name}
            end={
              id in signs
                ? {
                    content: (
                      <IconAlertTriangle className='text-warning size-4' />
                    ),
                    label: signs[id] ?? '',
                  }
                : undefined
            }
          >
            <Icon aria-hidden className='size-4' />
          </Tab>
        ))}
      </TabList>
      {details.map(({ id, name }) => (
        <TabPanel key={id} id={id}>
          <p className='text-canvas-foreground text-sm'>{name}</p>
        </TabPanel>
      ))}
    </Tabs>
  ),
  play: async ({ canvas, canvasElement, userEvent }) => {
    const document = canvasElement.ownerDocument;
    const list = canvas.getByRole('tablist', { name: 'Details' });
    const tab = (name: string) => canvas.getByRole('tab', { name });
    await expect(list.scrollWidth).toBeLessThanOrEqual(list.clientWidth);
    const last = tab('History').getBoundingClientRect();
    await expect(last.right).toBeLessThanOrEqual(
      list.getBoundingClientRect().right,
    );
    await expect(last.top).toBe(tab('About').getBoundingClientRect().top);

    // Tab reaches the list, and the arrows move in it; each tab the keyboard is on shows its name.
    pressTab(document);
    await expect(tab('About')).toHaveFocus();
    await waitFor(() =>
      expect(tab('About')).toHaveAccessibleDescription('About'),
    );
    await userEvent.keyboard('{ArrowRight}');
    const people = tab('People, 2 faces without a name');
    await expect(people).toHaveFocus();
    await expect(people).toHaveAttribute('aria-selected', 'true');
    await waitFor(() =>
      expect(people).toHaveAccessibleDescription(
        'People, 2 faces without a name',
      ),
    );
    // One Tab stop for the whole list, and none on the disabled tab.
    await expect(tab('About')).toHaveAttribute('tabindex', '-1');
    await expect(tab('History')).not.toHaveAttribute('tabindex');
    // The mouse resting on a tab shows its name too. React Aria opens a tooltip for a pointer it has
    // seen move, so it moves over the list first.
    await userEvent.hover(list);
    await userEvent.hover(tab('Camera'));
    await waitFor(
      () => expect(tab('Camera')).toHaveAccessibleDescription('Camera'),
      { timeout: 3000 },
    );
    // A press still selects.
    await userEvent.click(tab('Camera'));
    await expect(canvas.getByRole('tabpanel')).toHaveTextContent('Camera');
  },
};

/**
 * A tab that shows its name in text, with a count at its end: its accessible name is its text, then
 * the count's words. In a list where the tabs share the width, the count stands at the tab's end.
 */
export const WithASignAtItsEnd: Story = {
  render: (args) => (
    <Tabs {...args} className='w-96'>
      <TabList aria-label='Project'>
        <Tab
          id='files'
          className='flex-1'
          end={{
            content: <span className='text-xs tabular-nums'>12</span>,
            label: '12 files',
          }}
        >
          Files
        </Tab>
        <Tab id='settings' className='flex-1'>
          Settings
        </Tab>
      </TabList>
      <TabPanel id='files'>
        <p className='text-canvas-foreground text-sm'>Every file.</p>
      </TabPanel>
      <TabPanel id='settings'>
        <p className='text-canvas-foreground text-sm'>What can change.</p>
      </TabPanel>
    </Tabs>
  ),
  play: async ({ canvas }) => {
    const files = canvas.getByRole('tab', { name: /^Files ?, 12 files$/ });
    const count = canvas.getByText('12');
    // At the tab's end, inside its padding of 12 pixels.
    await expect(
      files.getBoundingClientRect().right - count.getBoundingClientRect().right,
    ).toBeCloseTo(12, 0);
  },
};

const Collapsing = () => {
  const [isNarrow, setIsNarrow] = useState(false);
  return (
    <>
      <Tabs>
        <TabList aria-label='Details'>
          <Tab id='about' tooltip={isNarrow ? 'About' : undefined}>
            {isNarrow ? (
              <IconInfoCircle aria-hidden className='size-4' />
            ) : (
              'About'
            )}
          </Tab>
          <Tab id='history'>History</Tab>
        </TabList>
        <TabPanel id='about'>
          <p className='text-canvas-foreground text-sm'>About</p>
        </TabPanel>
        <TabPanel id='history'>
          <p className='text-canvas-foreground text-sm'>History</p>
        </TabPanel>
      </Tabs>
      <button type='button' hidden onClick={() => setIsNarrow(true)}>
        Narrow
      </button>
    </>
  );
};

/** A tab whose text gives way to an icon while the keyboard is on it keeps the focus and its name. */
export const TextGivesWayToAnIcon: Story = {
  render: () => <Collapsing />,
  play: async ({ canvas, canvasElement }) => {
    pressTab(canvasElement.ownerDocument);
    const about = canvas.getByRole('tab', { name: 'About' });
    await expect(about).toHaveFocus();
    canvas.getByText('Narrow').click();
    await waitFor(() => expect(about).toHaveAttribute('aria-label', 'About'));
    await expect(about).toHaveFocus();
  },
};
