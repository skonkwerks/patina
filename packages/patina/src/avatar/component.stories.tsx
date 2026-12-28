import type { Meta, StoryObj } from '@storybook/react-vite';
import { I18nProvider } from 'react-aria-components';
import { expect, waitFor, within } from 'storybook/test';

import { gradientPicture } from '../internal/picture.testing.js';
import { Avatar, type AvatarDot, AvatarGroup } from './index.js';

const ana = gradientPicture(['#f2a65a', '#7c4dff']);
const ben = gradientPicture(['#3ec1d3', '#1a5fb4']);
const chen = gradientPicture(['#9be15d', '#00a86b']);
/** An address that is a picture by its type but not by its bytes, so it fails at once, offline. */
const broken = 'data:image/png;base64,AAAA';

const team = [
  { id: 'ana', name: 'Ana Silva', picture: ana },
  { id: 'ben', name: 'Ben Okafor', picture: ben },
  { id: 'chen', name: 'Chen Wei', picture: chen },
  { id: 'dana', name: 'Dana Reyes', picture: undefined },
  { id: 'eli', name: 'Eli Novak', picture: undefined },
  { id: 'fay', name: 'Fay Lund', picture: undefined },
];

/** The first two of the avatars found, or a failure that says too few were found. */
const firstTwo = <T,>(found: readonly T[]): readonly [T, T] => {
  const [first, second] = found;
  if (first === undefined || second === undefined) {
    throw new Error(
      `Expected at least two avatars, found ${String(found.length)}`,
    );
  }
  return [first, second];
};

/** The last of the avatars found, or a failure that says none were found. */
const lastOf = <T,>(found: readonly T[]): T => {
  const last = found.at(-1);
  if (last === undefined) {
    throw new Error('Expected an avatar, found none');
  }
  return last;
};

/** The drawing's text: the initials, or a group's count. */
const drawnText = (avatar: HTMLElement) =>
  avatar.querySelector('text')?.textContent;

/** The dot: the circle drawn over the avatar that is not its faint edge. */
const dotOf = (avatar: HTMLElement) =>
  avatar.querySelector(':scope > circle:not([fill="none"])');

/** The dot's center and radius, in the drawing's 100 by 100 units. */
const dotCenter = (avatar: HTMLElement) => {
  const dot = dotOf(avatar);
  return {
    cx: Number(dot?.getAttribute('cx')),
    cy: Number(dot?.getAttribute('cy')),
    r: Number(dot?.getAttribute('r')),
  };
};

/** What the dot's shape cuts out of it: the black shapes in its own mask. */
const shapeCuts = (avatar: HTMLElement) => [
  ...avatar.querySelectorAll('mask[id$="-dot"] [fill="black"]'),
];

/** The one shape cut out of the dot, or a failure that says how many were found. */
const shapeCut = (avatar: HTMLElement) => {
  const cuts = shapeCuts(avatar);
  const [cut] = cuts;
  if (cut === undefined || cuts.length > 1) {
    throw new Error(
      `Expected one cut in the dot, found ${String(cuts.length)}`,
    );
  }
  return {
    tag: cut.tagName,
    value: (name: string) => Number(cut.getAttribute(name)),
  };
};

/**
 * Where the cut for the avatar on top stands, if this avatar is under one: the center's x of the
 * circle in its mask that is wider than the avatar (the outline grown by the gap).
 */
const cutAt = (avatar: HTMLElement) => {
  const cut = [...avatar.querySelectorAll('mask[id$="-content"] circle')].find(
    (circle) => Number(circle.getAttribute('r')) > 50,
  );
  return cut === undefined ? undefined : Number(cut.getAttribute('cx'));
};

const meta = {
  title: 'Core/Avatar',
  component: Avatar,
  args: { name: 'Ana Silva' },
} satisfies Meta<typeof Avatar>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A picture, which fades in over the initials once it arrives. The name is the avatar's name. */
export const Picture: Story = {
  args: { src: ana },
  play: async ({ canvas }) => {
    const avatar = canvas.getByRole('img', { name: 'Ana Silva' });
    const picture = avatar.querySelector('image');
    await waitFor(() => expect(picture).toHaveClass('opacity-100'));
    // It is cropped to cover the outline rather than fitted inside it.
    await expect(picture?.getAttribute('preserveAspectRatio')).toBe(
      'xMidYMid slice',
    );
    // A faint edge over the picture, so a picture whose edges are the page's color keeps its shape.
    const edge = avatar.querySelector(':scope > circle[fill="none"]');
    await expect(edge?.getAttribute('vector-effect')).toBe(
      'non-scaling-stroke',
    );
  },
};

/**
 * Without a picture, the initials: the first letter of the first word and of the last, drawn in the
 * SVG, so they scale with it. An accented letter stays whole.
 */
export const Initials: Story = {
  render: () => (
    <div className='flex gap-3'>
      <Avatar name='Ana Silva' />
      <Avatar name='Cher' />
      <Avatar name='élodie du pont' />
      <Avatar name='王小明' />
      <Avatar name='Patina Labs' initials='PL' radius='md' />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(
      drawnText(canvas.getByRole('img', { name: 'Ana Silva' })),
    ).toBe('AS');
    await expect(drawnText(canvas.getByRole('img', { name: 'Cher' }))).toBe(
      'C',
    );
    await expect(
      drawnText(canvas.getByRole('img', { name: 'élodie du pont' })),
    ).toBe('ÉP');
    await expect(drawnText(canvas.getByRole('img', { name: '王小明' }))).toBe(
      '王',
    );
  },
};

/** A picture that fails to load gives way to the initials, and is not drawn again. */
export const PictureFails: Story = {
  args: { src: broken },
  play: async ({ canvas }) => {
    const avatar = canvas.getByRole('img', { name: 'Ana Silva' });
    await waitFor(() => expect(avatar.querySelector('image')).toBeNull());
    await expect(drawnText(avatar)).toBe('AS');
  },
};

/** `initials=''` draws the person icon, as for an anonymous visitor; the name still names it. */
export const PersonIcon: Story = {
  args: { name: 'Guest', initials: '' },
  play: async ({ canvas }) => {
    const avatar = canvas.getByRole('img', { name: 'Guest' });
    await expect(avatar.querySelector('text')).toBeNull();
    await expect(avatar.querySelector('svg')).not.toBeNull();
  },
};

/** The three sizes, and a larger one set through `--avatar-size`, all drawn sharp. */
export const Sizes: Story = {
  render: () => (
    <div className='flex items-end gap-3'>
      <Avatar name='Ana Silva' src={ana} size='sm' />
      <Avatar name='Ben Okafor' src={ben} />
      <Avatar name='Chen Wei' src={chen} size='lg' />
      <Avatar name='Dana Reyes' className='[--avatar-size:4rem]' />
    </div>
  ),
  play: async ({ canvas }) => {
    const width = (name: string) =>
      canvas.getByRole('img', { name }).getBoundingClientRect().width;
    await expect([
      width('Ana Silva'),
      width('Ben Okafor'),
      width('Chen Wei'),
      width('Dana Reyes'),
    ]).toEqual([24, 32, 40, 64]);
  },
};

/**
 * A dot at each corner, in each tone, cut into the outline with a gap. A presence takes a shape as
 * well as a tone, so it is told apart without its color: online solid, away a crescent, busy a
 * bar, offline a ring. Its words are read after the name. `end` is the reading direction's end:
 * the right here.
 */
export const Dots: Story = {
  render: () => (
    <div className='flex gap-4'>
      <Avatar
        name='Ana Silva'
        src={ana}
        size='lg'
        dot={{ tone: 'error', label: '3 unread' }}
      />
      <Avatar
        name='Ben Okafor'
        src={ben}
        size='lg'
        dot={{ tone: 'success', label: 'Online', placement: 'bottom end' }}
      />
      <Avatar
        name='Chen Wei'
        size='lg'
        dot={{
          tone: 'warning',
          label: 'Away',
          shape: 'crescent',
          placement: 'bottom start',
        }}
      />
      <Avatar
        name='Dana Reyes'
        size='lg'
        dot={{
          tone: 'neutral',
          label: 'Offline',
          shape: 'ring',
          placement: 'bottom end',
        }}
      />
      <Avatar
        name='Eli Novak'
        size='lg'
        dot={{
          tone: 'error',
          label: 'Busy',
          shape: 'bar',
          placement: 'bottom end',
        }}
      />
      <Avatar
        name='Patina Labs'
        size='lg'
        radius='md'
        dot={{ tone: 'info', label: 'New', placement: 'top start' }}
      />
    </div>
  ),
  play: async ({ canvas }) => {
    for (const words of [
      '3 unread',
      'Online',
      'Away',
      'Offline',
      'Busy',
      'New',
    ]) {
      await expect(canvas.getByText(words)).toHaveClass('sr-only');
    }
    const topEnd = dotCenter(canvas.getByRole('img', { name: 'Ana Silva' }));
    await expect(topEnd.cx).toBeGreaterThan(50);
    await expect(topEnd.cy).toBeLessThan(50);
    const bottomStart = dotCenter(
      canvas.getByRole('img', { name: 'Chen Wei' }),
    );
    await expect(bottomStart.cx).toBeLessThan(50);
    await expect(bottomStart.cy).toBeGreaterThan(50);
    // On a circle the dot sits on the outline at 45 degrees; on a square, at its rounded corner.
    await expect(topEnd.cx).toBeCloseTo(50 + 50 * Math.SQRT1_2, 5);
    const topStart = dotCenter(
      canvas.getByRole('img', { name: 'Patina Labs' }),
    );
    await expect(topStart.cx).toBeCloseTo(20 * (1 - Math.SQRT1_2), 5);
    await expect(topStart.cy).toBeCloseTo(20 * (1 - Math.SQRT1_2), 5);
    // A solid dot, the default, cuts nothing out of itself.
    await expect(
      dotOf(canvas.getByRole('img', { name: 'Ana Silva' }))?.getAttribute(
        'mask',
      ),
    ).toBeNull();
    // A ring: a hole at the dot's center, smaller than the dot.
    const offline = canvas.getByRole('img', { name: 'Dana Reyes' });
    const hole = shapeCut(offline);
    await expect(hole.tag).toBe('circle');
    await expect([hole.value('cx'), hole.value('cy')]).toEqual([
      dotCenter(offline).cx,
      dotCenter(offline).cy,
    ]);
    await expect(hole.value('r')).toBeLessThan(dotCenter(offline).r);
    // A crescent: a bite toward the top left that takes the dot's center but not all of it.
    const away = canvas.getByRole('img', { name: 'Chen Wei' });
    const bite = shapeCut(away);
    const awayDot = dotCenter(away);
    await expect(bite.tag).toBe('circle');
    await expect(bite.value('cx')).toBeLessThan(awayDot.cx);
    await expect(bite.value('cy')).toBeLessThan(awayDot.cy);
    const reach = Math.hypot(
      bite.value('cx') - awayDot.cx,
      bite.value('cy') - awayDot.cy,
    );
    await expect(reach).toBeLessThan(bite.value('r'));
    await expect(reach + awayDot.r).toBeGreaterThan(bite.value('r'));
    // A bar: across the dot's middle, wider than it is tall, inside the dot.
    const busy = canvas.getByRole('img', { name: 'Eli Novak' });
    const bar = shapeCut(busy);
    const busyDot = dotCenter(busy);
    await expect(bar.tag).toBe('rect');
    await expect(bar.value('x') + bar.value('width') / 2).toBeCloseTo(
      busyDot.cx,
      5,
    );
    await expect(bar.value('y') + bar.value('height') / 2).toBeCloseTo(
      busyDot.cy,
      5,
    );
    await expect(bar.value('width')).toBeGreaterThan(bar.value('height'));
    await expect(bar.value('width')).toBeLessThan(2 * busyDot.r);
  },
};

/** In a right-to-left language, `end` is the left. */
export const DotsRightToLeft: Story = {
  render: () => (
    <I18nProvider locale='ar-EG'>
      <div dir='rtl' className='flex gap-4'>
        <Avatar
          name='دانا كوهين'
          size='lg'
          dot={{ tone: 'success', label: 'متصل', placement: 'bottom end' }}
        />
      </div>
    </I18nProvider>
  ),
  play: async ({ canvas }) => {
    const avatar = canvas.getByRole('img', { name: 'دانا كوهين' });
    await expect(dotCenter(avatar).cx).toBeLessThan(50);
    await expect(drawnText(avatar)).toBe('دك');
  },
};

/**
 * Beside the name it stands for, the avatar is skipped by assistive technology; its dot's words
 * are not.
 */
export const Decorative: Story = {
  render: () => (
    <div className='text-canvas-foreground flex items-center gap-2 text-sm'>
      <Avatar
        name='Ana Silva'
        src={ana}
        isDecorative
        dot={{ tone: 'success', label: 'Online', placement: 'bottom end' }}
      />
      Ana Silva
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('img')).toBeNull();
    await expect(canvas.getByText('Online')).toBeInTheDocument();
  },
};

/**
 * A group: each avatar tucked under the one before, a crescent of it showing, the first on top.
 * The rest past `maxVisible` are one more avatar, their count.
 */
export const Group: Story = {
  render: () => (
    <AvatarGroup aria-label='Project members' items={team} maxVisible={4}>
      {(person) => <Avatar name={person.name} src={person.picture} />}
    </AvatarGroup>
  ),
  play: async ({ canvas }) => {
    const group = canvas.getByRole('group', { name: 'Project members' });
    const avatars = within(group).getAllByRole('img');
    await expect(
      avatars.map((avatar) => avatar.getAttribute('aria-label')),
    ).toEqual(['Ana Silva', 'Ben Okafor', 'Chen Wei', 'Dana Reyes', '2 more']);
    await expect(
      drawnText(within(group).getByRole('img', { name: '2 more' })),
    ).toBe('+2');
    // The first is cut by nothing; each after it is cut where the one before stands, to its left.
    const [firstAvatar] = firstTwo(avatars);
    await expect(cutAt(firstAvatar)).toBeUndefined();
    for (const avatar of avatars.slice(1)) {
      await expect(cutAt(avatar)).toBe(50 - 65);
    }
    // A tucked avatar's text is centered in the part that shows, to the right of the cut.
    const textX = (avatar: HTMLElement) =>
      Number(avatar.querySelector('text')?.getAttribute('x'));
    await expect(
      textX(within(group).getByRole('img', { name: 'Chen Wei' })),
    ).toBeGreaterThan(50);
    await expect(
      textX(within(group).getByRole('img', { name: '2 more' })),
    ).toBeGreaterThan(50);
    // Each after the first stands 35% of its width under the one before.
    const [first, second] = firstTwo(
      avatars.map((avatar) => avatar.getBoundingClientRect()),
    );
    await expect(second.left - first.left).toBeCloseTo(32 * 0.65, 0);
  },
};

/** Squares with rounded corners, for organizations, in a group of the small size. */
export const GroupOfSquares: Story = {
  render: () => (
    <AvatarGroup
      aria-label='Teams'
      items={team.slice(0, 3)}
      size='sm'
      radius='md'
    >
      {(person) => <Avatar name={person.name} src={person.picture} />}
    </AvatarGroup>
  ),
};

/**
 * In a right-to-left language the group runs from the right, each cut where the one before
 * stands, to its right.
 */
export const GroupRightToLeft: Story = {
  render: () => (
    <I18nProvider locale='ar-EG'>
      <div dir='rtl'>
        <AvatarGroup aria-label='أعضاء المشروع' items={team} maxVisible={3}>
          {(person) => <Avatar name={person.name} src={person.picture} />}
        </AvatarGroup>
      </div>
    </I18nProvider>
  ),
  play: async ({ canvas }) => {
    const avatars = within(canvas.getByRole('group')).getAllByRole('img');
    const [, secondAvatar] = firstTwo(avatars);
    await expect(cutAt(secondAvatar)).toBe(50 + 65);
    const [first, second] = firstTwo(
      avatars.map((avatar) => avatar.getBoundingClientRect()),
    );
    await expect(second.right).toBeLessThan(first.right);
    // A tucked avatar's text is centered in the part that shows, to the left of the cut.
    await expect(
      Number(lastOf(avatars).querySelector('text')?.getAttribute('x')),
    ).toBeLessThan(50);
    // The count in the locale's own digits.
    await expect(drawnText(lastOf(avatars))).toBe('+٣');
  },
};

const reviewers: readonly Readonly<{
  id: string;
  name: string;
  picture?: string;
  dot: AvatarDot;
}>[] = [
  {
    id: 'ana',
    name: 'Ana Silva',
    picture: ana,
    dot: { tone: 'success', label: 'Online' },
  },
  {
    id: 'ben',
    name: 'Ben Okafor',
    picture: ben,
    dot: { tone: 'success', label: 'Online' },
  },
  {
    id: 'chen',
    name: 'Chen Wei',
    picture: chen,
    dot: { tone: 'warning', label: 'Away', shape: 'crescent' },
  },
  {
    id: 'dana',
    name: 'Dana Reyes',
    dot: { tone: 'error', label: 'Busy', shape: 'bar' },
  },
];

/**
 * In a group the avatars overlap, so a dot would be cut or covered: an avatar given one draws none,
 * and its words are not read. A presence belongs where each person shows in full.
 */
export const GroupWithoutDots: Story = {
  render: () => (
    <AvatarGroup aria-label='Reviewers' items={reviewers} size='lg'>
      {(person) => (
        <Avatar name={person.name} src={person.picture} dot={person.dot} />
      )}
    </AvatarGroup>
  ),
  play: async ({ canvas }) => {
    const avatars = within(canvas.getByRole('group')).getAllByRole('img');
    await expect(avatars).toHaveLength(4);
    for (const avatar of avatars) {
      await expect(dotOf(avatar)).toBeNull();
    }
    for (const words of ['Online', 'Away', 'Busy']) {
      await expect(canvas.queryByText(words)).toBeNull();
    }
  },
};
