import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  IconCheck,
  IconHeart,
  IconHeartFilled,
  IconInfoCircle,
  IconLayoutGrid,
  IconList,
} from '@tabler/icons-react';
import { useState } from 'react';
import type { Key } from 'react-aria-components';
import { expect, waitFor, within } from 'storybook/test';

import { Button } from '../button/index.js';
import { I18nProvider } from '../i18n/index.js';
import { IconToggle, Toggle, ToggleGroup } from './index.js';

const meta = {
  title: 'Aria/ToggleGroup',
  component: ToggleGroup,
  args: {
    'aria-label': 'View',
    defaultSelectedKeys: ['list'],
    children: (
      <>
        <Toggle id='list'>List</Toggle>
        <Toggle id='grid'>Grid</Toggle>
        <Toggle id='board'>Board</Toggle>
      </>
    ),
  },
} satisfies Meta<typeof ToggleGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Single choice: one pressed at a time, never none. */
export const Single: Story = {};

/**
 * A column (`orientation='vertical'`): the segments stack, the top and bottom corners are rounded,
 * assistive technology hears a vertical group, and Up and Down move between the segments.
 */
export const Vertical: Story = {
  args: { orientation: 'vertical' },
  play: async ({ canvas, userEvent }) => {
    const group = canvas.getByRole('radiogroup', { name: 'View' });
    await expect(group).toHaveAttribute('aria-orientation', 'vertical');
    const list = canvas.getByRole('radio', { name: 'List' });
    const grid = canvas.getByRole('radio', { name: 'Grid' });
    await expect(grid.getBoundingClientRect().left).toBe(
      list.getBoundingClientRect().left,
    );
    await expect(grid.getBoundingClientRect().top).toBeGreaterThan(
      list.getBoundingClientRect().top,
    );
    await userEvent.tab();
    await expect(list).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    await expect(grid).toHaveFocus();
    await userEvent.keyboard('{ArrowUp}');
    await expect(list).toHaveFocus();
  },
};

/**
 * Right to left: the segments run from the right, the first one's right corners and the last one's
 * left corners are rounded, and each segment overlaps the border of the one before it.
 */
export const RightToLeft: Story = {
  render: (args) => (
    <I18nProvider locale='ar-EG'>
      <div dir='rtl'>
        <ToggleGroup {...args} />
      </div>
    </I18nProvider>
  ),
  play: async ({ canvas }) => {
    const list = canvas.getByRole('radio', { name: 'List' });
    const grid = canvas.getByRole('radio', { name: 'Grid' });
    const board = canvas.getByRole('radio', { name: 'Board' });
    await expect(list.getBoundingClientRect().left).toBeGreaterThan(
      grid.getBoundingClientRect().left,
    );
    await expect(getComputedStyle(list).borderTopRightRadius).not.toBe('0px');
    await expect(getComputedStyle(list).borderTopLeftRadius).toBe('0px');
    await expect(getComputedStyle(board).borderTopLeftRadius).not.toBe('0px');
    await expect(getComputedStyle(board).borderTopRightRadius).toBe('0px');
    await expect(
      grid.getBoundingClientRect().right - list.getBoundingClientRect().left,
    ).toBeCloseTo(1, 0);
  },
};

/** Multiple: any number pressed, including none. */
export const Multiple: Story = {
  args: {
    'aria-label': 'Text style',
    selectionMode: 'multiple',
    defaultSelectedKeys: ['bold'],
    children: (
      <>
        <Toggle id='bold'>Bold</Toggle>
        <Toggle id='italic'>Italic</Toggle>
        <Toggle id='underline'>Underline</Toggle>
      </>
    ),
  },
};

export const Disabled: Story = { args: { isDisabled: true } };

/** One segment that cannot be pressed. */
export const DisabledSegment: Story = {
  args: {
    children: (
      <>
        <Toggle id='list'>List</Toggle>
        <Toggle id='grid'>Grid</Toggle>
        <Toggle id='board' isDisabled>
          Board
        </Toggle>
      </>
    ),
  },
};

export const Controlled: Story = {
  render: function Render(args) {
    const [selected, setSelected] = useState<Set<Key>>(() => new Set(['grid']));
    return (
      <div className='flex flex-col gap-2'>
        <ToggleGroup
          {...args}
          selectedKeys={selected}
          onSelectionChange={setSelected}
        />
        <p className='text-surface-foreground-muted text-xs'>
          Pressed: {[...selected].join(', ') || 'none'}
        </p>
      </div>
    );
  },
};

/**
 * A group with its own label and description, as a setting that takes effect at once has: the
 * shared field header above it, as a `RadioGroup`'s, the label naming it and the description
 * describing it.
 */
export const WithLabel: Story = {
  args: {
    'aria-label': undefined,
    label: 'View',
    description: 'How the list shows its items.',
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('radiogroup', {
        name: 'View',
        description: 'How the list shows its items.',
      }),
    ).toBeInTheDocument();
  },
};

/**
 * A group whose description comes and goes, as a setting's may: with none it has no header at
 * all, and with it the header stands above it, while the toggles stay the same elements.
 */
const DescriptionThatComesAndGoes = () => {
  const [hasDescription, setHasDescription] = useState(false);
  return (
    <div className='flex flex-col items-start gap-3'>
      <ToggleGroup
        aria-label='View'
        description={
          hasDescription ? 'How the list shows its items.' : undefined
        }
        defaultSelectedKeys={['list']}
      >
        <Toggle id='list'>List</Toggle>
        <Toggle id='grid'>Grid</Toggle>
      </ToggleGroup>
      <Button onPress={() => setHasDescription((shown) => !shown)}>
        Toggle the description
      </Button>
    </div>
  );
};

/**
 * Its header's parts come and go while the toggles stay the same elements, so a choice made in an
 * uncontrolled group, and the toggle that holds the focus, are kept.
 */
export const HeaderComesAndGoes: Story = {
  render: () => <DescriptionThatComesAndGoes />,
  play: async ({ canvas, userEvent }) => {
    const grid = canvas.getByRole('radio', { name: 'Grid' });
    await userEvent.click(grid);
    await expect(grid).toBeChecked();
    await userEvent.click(
      canvas.getByRole('button', { name: 'Toggle the description' }),
    );
    await expect(
      canvas.getByRole('radiogroup', {
        name: 'View',
        description: 'How the list shows its items.',
      }),
    ).toBeInTheDocument();
    await expect(canvas.getByRole('radio', { name: 'Grid' })).toBe(grid);
    await expect(grid).toBeChecked();
  },
};

/** With a label, the caller's `aria-labelledby` is read after it, as a React Aria field's is. */
export const LabelAndLabelledBy: Story = {
  render: () => (
    <div className='flex flex-col items-start gap-2'>
      <span id='for-whom' className='text-canvas-foreground-muted text-sm'>
        for the team
      </span>
      <ToggleGroup
        label='View'
        aria-labelledby='for-whom'
        defaultSelectedKeys={['list']}
      >
        <Toggle id='list'>List</Toggle>
        <Toggle id='grid'>Grid</Toggle>
      </ToggleGroup>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('radiogroup', { name: 'View for the team' }),
    ).toBeInTheDocument();
  },
};

/** The group sets one size for all its toggles: `sm` 28px, `md` 32px (the default), `lg` 36px. */
export const Sizes: Story = {
  render: (args) => (
    <div className='flex flex-col items-start gap-3'>
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <ToggleGroup
          key={size}
          {...args}
          label={undefined}
          aria-label={`View, size ${size}`}
          size={size}
        />
      ))}
    </div>
  ),
};

/** Standalone toggles: outline (fills when pressed), ghost, and icon-only. */
export const Standalone: Story = {
  render: () => (
    <div className='flex items-center gap-3'>
      <Toggle defaultSelected>Pinned</Toggle>
      <Toggle variant='ghost'>Muted</Toggle>
      <IconToggle aria-label='Done' variant='outline' defaultSelected>
        {() => <IconCheck aria-hidden className='size-4' />}
      </IconToggle>
    </div>
  ),
};

/** A standalone ghost toggle that shows only an icon, in two sizes. */
export const IconToggles: Story = {
  render: () => (
    <div className='flex items-center gap-3'>
      <IconToggle aria-label='Mark as done'>
        {({ isSelected }) =>
          isSelected ? (
            <IconCheck aria-hidden className='text-success size-4' />
          ) : (
            <IconCheck aria-hidden className='size-4 opacity-40' />
          )
        }
      </IconToggle>
      <IconToggle aria-label='Show details' size='sm' defaultSelected>
        {({ isSelected }) => (
          <IconInfoCircle
            aria-hidden
            className={isSelected ? 'text-info h-4 w-4' : 'h-4 w-4 opacity-40'}
          />
        )}
      </IconToggle>
      <IconToggle aria-label='Locked' isDisabled>
        {() => <IconInfoCircle aria-hidden className='size-4' />}
      </IconToggle>
    </div>
  ),
};

/**
 * A favorite saved when it is pressed (`isPending`, with `pendingText`, until the save is
 * answered): the spinner stands in place of the heart, in the same square, and the toggle says it
 * is saving; a press or Space changes nothing and calls none of its press or key handlers; it
 * keeps the focus and its name and is reported disabled. The heart fills once the save is
 * answered, here by the button beside it. A pending toggle that holds its own state, and a pending
 * segment of a group, are not changed by a press either.
 */
export const Pending: Story = {
  render: function Render() {
    const [isFavorite, setIsFavorite] = useState(false);
    const [saving, setSaving] = useState<boolean>();
    const [presses, setPresses] = useState(0);
    const [keys, setKeys] = useState(0);
    const stored = isFavorite ? 'A favorite' : 'Not a favorite';
    const write = saving === undefined ? '' : ', saving';
    return (
      <div className='flex flex-col items-start gap-3'>
        <div className='flex items-center gap-3'>
          <IconToggle
            aria-label='Favorite'
            isSelected={isFavorite}
            onChange={setSaving}
            onPress={() => setPresses((count) => count + 1)}
            onKeyDown={() => setKeys((count) => count + 1)}
            isPending={saving !== undefined}
            pendingText='Saving'
          >
            {({ isSelected }) =>
              isSelected ? (
                <IconHeartFilled aria-hidden className='text-primary size-4' />
              ) : (
                <IconHeart aria-hidden className='size-4' />
              )
            }
          </IconToggle>
          <Button
            onPress={() => {
              if (saving !== undefined) {
                setIsFavorite(saving);
              }
              setSaving(undefined);
            }}
          >
            Answer the save
          </Button>
        </div>
        <p className='text-canvas-foreground-muted text-xs'>
          {`${stored}${write}; pressed ${presses}; keys ${keys}`}
        </p>
        <IconToggle aria-label='Pinned' isPending pendingText='Saving'>
          {() => <IconCheck aria-hidden className='size-4' />}
        </IconToggle>
        <ToggleGroup aria-label='Layout' defaultSelectedKeys={['list']}>
          <IconToggle id='list' aria-label='List'>
            {() => <IconList aria-hidden className='size-4' />}
          </IconToggle>
          <IconToggle
            id='grid'
            aria-label='Grid'
            isPending
            pendingText='Saving'
          >
            {() => <IconLayoutGrid aria-hidden className='size-4' />}
          </IconToggle>
        </ToggleGroup>
      </div>
    );
  },
  play: async ({ canvas, userEvent }) => {
    const heart = canvas.getByRole('button', { name: 'Favorite' });
    const said = (text: string) =>
      expect(canvas.getByText(/^(A|Not a) favorite/)).toHaveTextContent(text);
    const width = heart.getBoundingClientRect().width;
    await expect(heart).toHaveAttribute('aria-pressed', 'false');
    await expect(heart).not.toHaveAttribute('aria-disabled');
    await expect(heart).not.toHaveAccessibleDescription('Saving');
    await expect(heart.querySelector('.tabler-icon-heart')).not.toBe(null);

    await userEvent.click(heart);
    await said('Not a favorite, saving; pressed 1; keys 0');
    await expect(heart).toHaveAttribute('aria-pressed', 'false');
    await expect(heart).toHaveAttribute('aria-disabled', 'true');
    await expect(heart).toHaveAccessibleDescription('Saving');
    await expect(heart).toHaveAccessibleName('Favorite');
    await expect(heart).toHaveFocus();
    await expect(heart.querySelector('[class*="tabler-icon-heart"]')).toBe(
      null,
    );
    await expect(heart.querySelector('svg')).not.toBe(null);
    await expect(heart.getBoundingClientRect().width).toBe(width);
    await expect(getComputedStyle(heart).cursor).toBe('progress');

    // While the save is on its way, neither a press nor Space changes it or calls its handlers;
    // each is checked on its own, since two changes would cancel out.
    await userEvent.click(heart);
    await said('Not a favorite, saving; pressed 1; keys 0');
    await userEvent.keyboard(' ');
    await said('Not a favorite, saving; pressed 1; keys 0');
    await expect(heart).toHaveAttribute('aria-pressed', 'false');
    await expect(heart).toHaveFocus();

    // The save is answered: the heart fills.
    await userEvent.click(
      canvas.getByRole('button', { name: 'Answer the save' }),
    );
    await said('A favorite; pressed 1; keys 0');
    await expect(heart).toHaveAttribute('aria-pressed', 'true');
    await expect(heart).not.toHaveAttribute('aria-disabled');
    await expect(heart).not.toHaveAccessibleDescription('Saving');
    await expect(heart.querySelector('.tabler-icon-heart-filled')).not.toBe(
      null,
    );

    // A pending toggle that holds its own state stays as it is.
    const pinned = canvas.getByRole('button', { name: 'Pinned' });
    await userEvent.click(pinned);
    await expect(pinned).toHaveAttribute('aria-pressed', 'false');

    // A pending segment of a group is not chosen by a press; the others still are.
    const grid = canvas.getByRole('radio', { name: 'Grid' });
    await expect(grid).toHaveAttribute('aria-disabled', 'true');
    await userEvent.click(grid);
    await expect(grid).toHaveAttribute('aria-checked', 'false');
    await expect(canvas.getByRole('radio', { name: 'List' })).toHaveAttribute(
      'aria-checked',
      'true',
    );
  },
};

const ToggleReasons = () => {
  const [picked, setPicked] = useState<readonly string[]>(['North pier']);
  const isFull = picked.length >= 2;
  return (
    <div className='flex items-center gap-2'>
      {['North pier', 'South pier', 'Lighthouse'].map((name) => (
        <IconToggle
          key={name}
          aria-label={`Pick ${name}`}
          hasTooltip
          isSelected={picked.includes(name)}
          disabledReason={
            isFull && !picked.includes(name)
              ? 'Two are picked, the most there can be.'
              : undefined
          }
          onChange={(isPicked) =>
            setPicked((all) =>
              isPicked ? [...all, name] : all.filter((other) => other !== name),
            )
          }
        >
          {({ isSelected }) =>
            isSelected ? (
              <IconHeartFilled aria-hidden className='size-4' />
            ) : (
              <IconHeart aria-hidden className='size-4' />
            )
          }
        </IconToggle>
      ))}
      <Toggle disabledReason='Nothing has been archived.'>Archived</Toggle>
      <ToggleGroup aria-label='View' defaultSelectedKeys={['list']}>
        <Toggle id='list'>List</Toggle>
        <Toggle id='map' disabledReason='No order has an address.'>
          Map
        </Toggle>
      </ToggleGroup>
    </div>
  );
};

/**
 * Disabled with a reason: the toggle stays focusable and as it is, on its own or in a group, says
 * why in place of its name, and is the same element when the reason goes. With none, its tooltip is
 * its name.
 */
export const DisabledWithReason: Story = {
  render: () => <ToggleReasons />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const page = within(canvasElement.ownerDocument.body);
    const toggle = (name: string) => canvas.getByRole('button', { name });
    const tooltip = async () => (await page.findByRole('tooltip')).textContent;
    const south = toggle('Pick South pier');
    const lighthouse = toggle('Pick Lighthouse');

    await userEvent.tab();
    await userEvent.tab();
    await expect(south).toHaveFocus();
    await expect(await tooltip()).toBe('Pick South pier');
    await userEvent.keyboard(' ');
    await expect(south).toHaveAttribute('aria-pressed', 'true');

    await userEvent.tab();
    await expect(lighthouse).toHaveFocus();
    await expect(lighthouse).toHaveAttribute('aria-disabled', 'true');
    await waitFor(async () =>
      expect(await tooltip()).toBe('Two are picked, the most there can be.'),
    );
    await userEvent.keyboard(' ');
    await userEvent.click(lighthouse);
    await expect(lighthouse).toHaveAttribute('aria-pressed', 'false');

    await userEvent.click(south);
    await expect(toggle('Pick Lighthouse')).toBe(lighthouse);
    await expect(lighthouse).not.toHaveAttribute('aria-disabled');
    await userEvent.click(lighthouse);
    await expect(lighthouse).toHaveAttribute('aria-pressed', 'true');

    const archived = toggle('Archived');
    lighthouse.focus();
    await userEvent.tab();
    await expect(archived).toHaveFocus();
    await waitFor(async () =>
      expect(await tooltip()).toBe('Nothing has been archived.'),
    );
    await userEvent.click(archived);
    await expect(archived).toHaveAttribute('aria-pressed', 'false');
    const map = canvas.getByRole('radio', { name: 'Map' });
    await userEvent.click(map);
    await expect(map).toHaveAttribute('aria-checked', 'false');
    await expect(canvas.getByRole('radio', { name: 'List' })).toHaveAttribute(
      'aria-checked',
      'true',
    );
  },
};
