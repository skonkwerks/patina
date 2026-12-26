import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Collection, I18nProvider, type Key } from 'react-aria-components';
import { expect, waitFor, within } from 'storybook/test';

import { Chip } from '../../chip/index.js';
import {
  contrastRatio,
  NON_TEXT_CONTRAST,
} from '../../internal/contrast.testing.js';
import { startEdgeOf, TRANSPARENT } from '../../internal/itemstate.testing.js';
import { pressTab } from '../../internal/keyboard.testing.js';
import { Button } from '../button/index.js';
import { Tree, TreeItem, type TreeProps } from './index.js';

const meta = {
  title: 'Aria/Tree',
  component: Tree,
  args: { 'aria-label': 'Files', defaultExpandedKeys: ['documents'] },
} satisfies Meta<typeof Tree>;

export default meta;
type Story = StoryObj<typeof meta>;

const Files = (args: TreeProps<object>) => (
  <Tree {...args} className='w-72'>
    <TreeItem id='documents' title='Documents'>
      <TreeItem id='project' title='Project'>
        <TreeItem id='report' title='Weekly report' />
        <TreeItem id='budget' title='Budget' />
      </TreeItem>
      <TreeItem id='letter' title='Cover letter' />
    </TreeItem>
    <TreeItem id='photos' title='Photos'>
      <TreeItem id='beach' title='Beach' />
      <TreeItem id='mountains' title='Mountains' />
    </TreeItem>
    <TreeItem id='notes' title='Notes' />
  </Tree>
);

/**
 * React Aria renders a tree's rows after its own first render, and in Storybook's page a play can
 * start in between: a Tab then focuses the empty tree, which keeps the focus. A play waits for the
 * rows before it acts.
 */
const rowsRendered = (canvas: {
  findByRole: (role: 'row', options: { name: string }) => Promise<HTMLElement>;
}) => canvas.findByRole('row', { name: 'Documents' });

/** The drawn mark of a row's selection checkbox: the label's last child, after the hidden input. */
const markOf = (checkbox: HTMLElement) =>
  checkbox.closest('label')?.querySelector(':scope > span:last-child');

/**
 * Rows open and close. Tab enters the tree; Up and Down move between visible rows; Right opens a
 * closed row; Left closes an open row, or moves to the parent of a closed one; Home and End reach
 * the first and last rows; typing a title's first letters moves to it. With nothing to select and
 * no actions, Enter opens and closes the focused row. Each level is indented one chevron's width
 * further.
 */
export const Default: Story = {
  render: (args) => <Files {...args} />,
  play: async ({ canvas, userEvent }) => {
    const row = (name: string) => canvas.getByRole('row', { name });
    await rowsRendered(canvas);
    const title = (name: string) =>
      within(row(name)).getByText(name).getBoundingClientRect().left;

    await userEvent.tab();
    await expect(row('Documents')).toHaveFocus();
    await expect(row('Documents')).toHaveAttribute('aria-expanded', 'true');

    await userEvent.keyboard('{ArrowDown}');
    await expect(row('Project')).toHaveFocus();
    await expect(row('Project')).toHaveAttribute('aria-expanded', 'false');
    await expect(title('Project') - title('Documents')).toBe(20);

    await userEvent.keyboard('{ArrowRight}');
    await expect(row('Project')).toHaveAttribute('aria-expanded', 'true');
    await expect(row('Project')).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    await expect(row('Weekly report')).toHaveFocus();
    await expect(title('Weekly report') - title('Project')).toBe(20);

    // Left from a row with no children moves to its parent; Left again closes the parent.
    await userEvent.keyboard('{ArrowLeft}');
    await expect(row('Project')).toHaveFocus();
    await userEvent.keyboard('{ArrowLeft}');
    await expect(row('Project')).toHaveAttribute('aria-expanded', 'false');
    await expect(canvas.queryByRole('row', { name: 'Weekly report' })).toBe(
      null,
    );
    await userEvent.keyboard('{Enter}');
    await expect(row('Project')).toHaveAttribute('aria-expanded', 'true');

    await userEvent.keyboard('{End}');
    await expect(row('Notes')).toHaveFocus();
    await userEvent.keyboard('{Home}');
    await expect(row('Documents')).toHaveFocus();
    await userEvent.keyboard('ph');
    await expect(row('Photos')).toHaveFocus();
  },
};

/**
 * Multiple selection that toggles (React Aria's default): each row leads with its checkbox. Tab
 * enters at the selected row; Space selects the focused row; a press on a row or its checkbox
 * selects it, and again clears it.
 */
export const MultipleSelection: Story = {
  args: {
    selectionMode: 'multiple',
    defaultSelectedKeys: ['letter'],
    defaultExpandedKeys: ['documents', 'project'],
  },
  render: (args) => <Files {...args} />,
  play: async ({ canvas, userEvent }) => {
    const row = (name: string) => canvas.getByRole('row', { name });
    await rowsRendered(canvas);
    await expect(row('Cover letter')).toHaveAttribute('aria-selected', 'true');
    await expect(
      within(row('Cover letter')).getByRole('checkbox'),
    ).toBeChecked();
    // The tree's checkbox is the shared mark (`checkMarkStyles`), whose `control-border` edge the
    // contract story "Control edges" holds to 3:1 through `Checkbox` on every layer and hover fill,
    // in both modes. This keeps the tree on that mark: its unchecked edge is the token, at 3:1
    // against the tree's surface.
    const unchecked = markOf(within(row('Budget')).getByRole('checkbox'));
    await expect(unchecked?.className).toContain('border-control-border');
    await expect(
      unchecked &&
        contrastRatio(
          getComputedStyle(unchecked).borderTopColor,
          getComputedStyle(canvas.getByRole('treegrid')).backgroundColor,
        ),
    ).toBeGreaterThanOrEqual(NON_TEXT_CONTRAST);

    // The tree is entered at its selected row.
    await userEvent.tab();
    await expect(row('Cover letter')).toHaveFocus();
    await userEvent.keyboard('{ArrowUp}{ArrowUp}');
    await expect(row('Weekly report')).toHaveFocus();
    await userEvent.keyboard(' ');
    await expect(row('Weekly report')).toHaveAttribute('aria-selected', 'true');
    await expect(row('Cover letter')).toHaveAttribute('aria-selected', 'true');

    // Right on a row with no children moves into its checkbox, which then shows the focus ring;
    // Space on it clears the row's selection.
    const checkbox = within(row('Weekly report')).getByRole('checkbox');
    await userEvent.keyboard('{ArrowRight}');
    await expect(checkbox).toHaveFocus();
    const mark = markOf(checkbox);
    await expect(mark && getComputedStyle(mark).outlineWidth).toBe('2px');
    await userEvent.keyboard(' ');
    await expect(row('Weekly report')).toHaveAttribute(
      'aria-selected',
      'false',
    );
    await userEvent.keyboard('{ArrowLeft}');
    await expect(row('Weekly report')).toHaveFocus();

    await userEvent.click(within(row('Notes')).getByRole('checkbox'));
    await expect(row('Notes')).toHaveAttribute('aria-selected', 'true');
    await userEvent.click(within(row('Notes')).getByRole('checkbox'));
    await expect(row('Notes')).toHaveAttribute('aria-selected', 'false');
  },
};

/**
 * Selection that replaces, as in a list of files: no checkboxes; a press selects that row alone, and
 * Shift with an arrow key extends the selection. A selected row has its tint and a bar at its start
 * edge.
 */
export const ReplaceSelection: Story = {
  args: {
    selectionMode: 'multiple',
    selectionBehavior: 'replace',
    defaultExpandedKeys: ['documents', 'photos'],
  },
  render: (args) => <Files {...args} />,
  play: async ({ canvas, userEvent }) => {
    const row = (name: string) => canvas.getByRole('row', { name });
    await rowsRendered(canvas);
    await expect(canvas.queryAllByRole('checkbox')).toHaveLength(0);

    await userEvent.click(row('Beach'));
    await expect(row('Beach')).toHaveAttribute('aria-selected', 'true');
    await userEvent.click(row('Cover letter'));
    await expect(row('Cover letter')).toHaveAttribute('aria-selected', 'true');
    await expect(row('Beach')).toHaveAttribute('aria-selected', 'false');

    // With no checkbox, a selected row shows it by more than its tint: a 2px primary bar at its
    // start edge, at 3:1 against the surface; an unselected row's edge is transparent.
    const selected = startEdgeOf(row('Cover letter'));
    await expect(selected.width).toBe('2px');
    await expect(
      contrastRatio(
        selected.color,
        getComputedStyle(canvas.getByRole('treegrid')).backgroundColor,
      ),
    ).toBeGreaterThanOrEqual(NON_TEXT_CONTRAST);
    await expect(startEdgeOf(row('Beach'))).toEqual({
      width: '2px',
      color: TRANSPARENT,
    });

    await userEvent.keyboard('{Shift>}{ArrowDown}{/Shift}');
    await expect(row('Photos')).toHaveFocus();
    await expect(row('Photos')).toHaveAttribute('aria-selected', 'true');
    await expect(row('Cover letter')).toHaveAttribute('aria-selected', 'true');
  },
};

/** A disabled row is faded and skipped by the arrow keys. */
export const DisabledItems: Story = {
  args: { disabledKeys: ['photos'], defaultExpandedKeys: [] },
  render: (args) => <Files {...args} />,
  play: async ({ canvas, userEvent }) => {
    const row = (name: string) => canvas.getByRole('row', { name });
    await rowsRendered(canvas);
    await expect(row('Photos')).toHaveAttribute('aria-disabled', 'true');
    await userEvent.tab();
    await expect(row('Documents')).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    await expect(row('Notes')).toHaveFocus();
  },
};

/**
 * The tree is one Tab stop, its selection checkboxes included: Tab leaves it for the next control,
 * and Shift+Tab comes back to the row it left from.
 */
export const OneTabStop: Story = {
  args: { selectionMode: 'multiple' },
  render: (args) => (
    <div className='flex flex-col items-start gap-3'>
      <Button>Before</Button>
      <Files {...args} />
      <Button>After</Button>
    </div>
  ),
  play: async ({ canvas, canvasElement, userEvent }) => {
    const document = canvasElement.ownerDocument;
    const row = (name: string) => canvas.getByRole('row', { name });
    await rowsRendered(canvas);

    pressTab(document);
    await expect(canvas.getByRole('button', { name: 'Before' })).toHaveFocus();
    pressTab(document);
    await waitFor(() => expect(row('Documents')).toHaveFocus());
    await userEvent.keyboard('{ArrowDown}');
    await expect(row('Project')).toHaveFocus();

    pressTab(document);
    await expect(canvas.getByRole('button', { name: 'After' })).toHaveFocus();
    pressTab(document, { isShift: true });
    await waitFor(() => expect(row('Project')).toHaveFocus());
  },
};

/** Rows with an action: Enter, or a press, opens the row. A row's action is separate from opening its children. */
export const WithActions: Story = {
  render: function Render(args) {
    const [opened, setOpened] = useState<Key | null>(null);
    return (
      <div className='flex flex-col gap-2'>
        <Files {...args} onAction={setOpened} />
        <p role='status' className='text-canvas-foreground-muted text-xs'>
          {opened === null ? 'Nothing opened' : `Opened ${String(opened)}`}
        </p>
      </div>
    );
  },
  play: async ({ canvas, userEvent }) => {
    await rowsRendered(canvas);
    await userEvent.tab();
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}{Enter}');
    await expect(canvas.getByRole('status')).toHaveTextContent('Opened photos');
    await userEvent.click(canvas.getByRole('row', { name: 'Notes' }));
    await expect(canvas.getByRole('status')).toHaveTextContent('Opened notes');
  },
};

/** The box of an element's own text, not of the element, which may be wider than its text. */
const textBox = (element: HTMLElement) => {
  const range = element.ownerDocument.createRange();
  range.selectNodeContents(element);
  return range.getBoundingClientRect();
};
const textRight = (element: HTMLElement) => textBox(element).right;
const textWidth = (element: HTMLElement) => textBox(element).width;

type Album = 'albums' | 'holidays' | 'garden' | 'archive';
const albumTitles: Record<Album, string> = {
  albums: 'Albums',
  holidays: 'Holidays by the sea in the long summer',
  garden: 'Garden',
  archive: 'Archive',
};

/**
 * Rows whose units have views of their own, as an owner tool lists folders: a press selects a row,
 * and a double click or Enter opens it (`onAction`); the chevron at the row's end opens the same
 * view with one press. A row's chips and values follow its title on its one line, and the row's
 * name is its title alone. When the line runs out of room, the title alone gives way. Tab never
 * stops at an open chevron: Right moves into a row with no children, or into an open row, and
 * reaches it; Left on a row with no parent that is not open reaches it too; and Left from it goes
 * back to the row. A disabled row's chevron is disabled.
 */
export const OpensAView: Story = {
  args: {
    'aria-label': 'Albums',
    selectionMode: 'single',
    selectionBehavior: 'replace',
    defaultExpandedKeys: [],
    disabledKeys: ['trash'],
  },
  render: function Render(args) {
    const [opened, setOpened] = useState<Key | null>(null);
    const open = (album: Album) => ({
      label: `Open ${albumTitles[album]}`,
      onPress: () => setOpened(album),
    });
    return (
      <div className='flex flex-col items-start gap-3'>
        <Tree {...args} onAction={setOpened} className='w-80'>
          <TreeItem
            id='albums'
            title={albumTitles.albums}
            metadata={[{ id: 'count', value: '1,204 photos' }]}
            openAction={open('albums')}
          >
            <TreeItem
              id='holidays'
              title={albumTitles.holidays}
              badges={<Chip tone='warning'>Offline</Chip>}
              metadata={[{ id: 'count', value: '312 photos' }]}
              openAction={open('holidays')}
            />
            <TreeItem
              id='garden'
              title={albumTitles.garden}
              metadata={[{ id: 'count', value: '48 photos' }]}
              openAction={open('garden')}
            />
          </TreeItem>
          <TreeItem
            id='archive'
            title={albumTitles.archive}
            badges={<Chip tone='error'>Could not be listed</Chip>}
            openAction={open('archive')}
          />
          <TreeItem
            id='trash'
            title='Trash'
            openAction={{
              label: 'Open Trash',
              onPress: () => setOpened('trash'),
            }}
          />
        </Tree>
        <p role='status' className='text-canvas-foreground-muted text-xs'>
          {opened === null ? 'Nothing opened' : `Opened ${String(opened)}`}
        </p>
        <Button>After</Button>
      </div>
    );
  },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const document = canvasElement.ownerDocument;
    const row = (name: string) => canvas.getByRole('row', { name });
    const openButton = (album: Album) =>
      canvas.getByRole('button', { name: `Open ${albumTitles[album]}` });
    const status = canvas.getByRole('status');
    await canvas.findByRole('row', { name: 'Albums' });

    // The chips and values are on the row's line, after its title, and the row's name is its title.
    const archive = row('Archive');
    const archiveTitle = within(archive).getByText('Archive');
    const archiveChip = within(archive).getByText('Could not be listed');
    await expect(archiveChip.getBoundingClientRect().left).toBeGreaterThan(
      archiveTitle.getBoundingClientRect().right,
    );
    await expect(
      Math.abs(
        archiveChip.getBoundingClientRect().top -
          archiveTitle.getBoundingClientRect().top,
      ),
    ).toBeLessThan(archiveTitle.getBoundingClientRect().height);
    // 8px after the title's text, as a grid list row's chips stand.
    const archiveChips = archiveChip.parentElement;
    if (archiveChips === null) {
      throw new Error("The archive's chip stands in no row of chips.");
    }
    await expect(
      archiveChips.getBoundingClientRect().left - textRight(archiveTitle),
    ).toBeCloseTo(8, 0);
    await expect(archive.getBoundingClientRect().height).toBe(32);
    // The open chevron ends the row, at its end padding.
    await expect(
      archive.getBoundingClientRect().right -
        openButton('archive').getBoundingClientRect().right,
    ).toBe(8);

    // A press on the chevron opens the row's view, and selects nothing.
    await userEvent.click(openButton('archive'));
    await expect(status).toHaveTextContent('Opened archive');
    await expect(archive).toHaveAttribute('aria-selected', 'false');

    // A press on the row selects it; a double click opens it.
    await userEvent.click(row('Albums'));
    await expect(row('Albums')).toHaveAttribute('aria-selected', 'true');
    await expect(status).toHaveTextContent('Opened archive');
    await userEvent.dblClick(row('Albums'));
    await expect(status).toHaveTextContent('Opened albums');
    await expect(row('Albums')).toHaveFocus();

    // Right opens a closed row and keeps the focus on it.
    await userEvent.keyboard('{ArrowRight}');
    await expect(row('Albums')).toHaveAttribute('aria-expanded', 'true');
    await expect(row('Albums')).toHaveFocus();

    // In a row with no children, Right reaches the chevron at once; Enter there opens its view, and
    // Left goes back to the row.
    await userEvent.keyboard('{ArrowDown}{ArrowDown}');
    await expect(row('Garden')).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(openButton('garden')).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(status).toHaveTextContent('Opened garden');
    await userEvent.keyboard('{ArrowLeft}');
    await expect(row('Garden')).toHaveFocus();

    // In an open row, Right moves into it and reaches its chevron; Down from there goes to the next
    // row, and Enter on the chevron opens the row's view.
    await userEvent.keyboard('{ArrowUp}{ArrowUp}');
    await expect(row('Albums')).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(openButton('albums')).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    await expect(row('Holidays by the sea in the long summer')).toHaveFocus();
    await userEvent.keyboard('{ArrowUp}{ArrowRight}');
    await expect(openButton('albums')).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(status).toHaveTextContent('Opened albums');
    await userEvent.keyboard('{ArrowLeft}');
    await expect(row('Albums')).toHaveFocus();
    await expect(row('Albums')).toHaveAttribute('aria-expanded', 'true');

    // Left on a row with no parent that is not open reaches its chevron, its last control; Left
    // again goes back to the row.
    await userEvent.keyboard('{End}');
    await expect(row('Archive')).toHaveFocus();
    await userEvent.keyboard('{ArrowLeft}');
    await expect(openButton('archive')).toHaveFocus();
    await userEvent.keyboard('{ArrowLeft}');
    await expect(row('Archive')).toHaveFocus();

    // The chevrons are not Tab stops: Tab leaves the tree for the next control.
    pressTab(document);
    await expect(canvas.getByRole('button', { name: 'After' })).toHaveFocus();

    // On a line too narrow for all of it, the title alone gives way: the chip and the count are
    // whole, to the fraction of a pixel.
    const holidays = row('Holidays by the sea in the long summer');
    const holidaysTitle = within(holidays).getByText(albumTitles.holidays);
    const holidaysChip = within(holidays).getByText('Offline');
    const holidaysCount = within(holidays).getByText('312 photos');
    await expect(holidaysTitle.scrollWidth).toBeGreaterThan(
      holidaysTitle.clientWidth,
    );
    await expect(holidaysChip.scrollWidth).toBe(holidaysChip.clientWidth);
    await expect(
      holidaysCount.getBoundingClientRect().width,
    ).toBeGreaterThanOrEqual(textWidth(holidaysCount) - 0.01);

    // A short title's values stand 8px after its text, not after a wider box.
    const garden = row('Garden');
    await expect(
      within(garden).getByText('48 photos').getBoundingClientRect().left -
        textRight(within(garden).getByText('Garden')),
    ).toBeCloseTo(8, 0);

    // A disabled row's chevron is disabled, and opens nothing.
    const trash = canvas.getByRole('button', { name: 'Open Trash' });
    await expect(trash).toBeDisabled();
    await userEvent.click(trash);
    await expect(status).toHaveTextContent('Opened albums');
  },
};

/** In a right-to-left layout, the open chevron ends the row at its left, pointing left. */
export const OpenChevronRightToLeft: Story = {
  render: (args) => (
    <I18nProvider locale='ar-EG'>
      <div dir='rtl'>
        <Tree {...args} aria-label='Albums' className='w-72'>
          <TreeItem
            id='garden'
            title='Garden'
            openAction={{ label: 'Open Garden', onPress: () => undefined }}
          />
        </Tree>
      </div>
    </I18nProvider>
  ),
  play: async ({ canvas }) => {
    const garden = await canvas.findByRole('row', { name: 'Garden' });
    const open = canvas.getByRole('button', { name: 'Open Garden' });
    await expect(
      open.getBoundingClientRect().left - garden.getBoundingClientRect().left,
    ).toBe(8);
    const icon = open.querySelector('svg');
    // Tailwind's mirror is the `scale` property.
    await expect(icon && getComputedStyle(icon).scale).toBe('-1 1');
  },
};

type Folder = { id: string; title: string; children: Folder[] };

const folders: Folder[] = [
  {
    id: 'src',
    title: 'src',
    children: [
      {
        id: 'components',
        title: 'components',
        children: [
          { id: 'button', title: 'button.tsx', children: [] },
          { id: 'dialog', title: 'dialog.tsx', children: [] },
        ],
      },
      { id: 'main', title: 'main.tsx', children: [] },
    ],
  },
  { id: 'readme', title: 'README.md', children: [] },
];

const FolderItem = ({ folder }: { folder: Folder }) => (
  <TreeItem id={folder.id} title={folder.title}>
    <Collection items={folder.children}>
      {(child) => <FolderItem folder={child} />}
    </Collection>
  </TreeItem>
);

/** Rows from data: `items` on the tree, and a `Collection` of each row's children. The open rows are controlled. */
export const Dynamic: Story = {
  render: function Render(args) {
    const [expanded, setExpanded] = useState<Set<Key>>(() => new Set(['src']));
    return (
      <div className='flex flex-col gap-2'>
        <Tree
          {...args}
          aria-label='Project files'
          items={folders}
          expandedKeys={expanded}
          onExpandedChange={setExpanded}
          className='w-72'
        >
          {(folder) => <FolderItem folder={folder} />}
        </Tree>
        <p className='text-canvas-foreground-muted text-xs'>
          Open: {[...expanded].join(', ') || 'none'}
        </p>
      </div>
    );
  },
};

/**
 * A row whose line is too short even for its chip and its values: the title is gone, the chip is
 * whole, the count is cut with an ellipsis, and nothing is drawn under the open chevron or past the
 * row. A row with two chips that do not fit together keeps the first whole and clips the second
 * at the line's end.
 */
export const NarrowRow: Story = {
  render: (args) => (
    <Tree
      {...args}
      aria-label='Albums'
      defaultExpandedKeys={['albums', 'trips']}
      className='w-72'
    >
      <TreeItem id='albums' title='Albums'>
        <TreeItem id='trips' title='Trips'>
          <TreeItem
            id='coast'
            title='Along the coast in the spring'
            badges={<Chip tone='error'>Could not be listed</Chip>}
            metadata={[{ id: 'count', value: '1,204 photos' }]}
            openAction={{ label: 'Open the coast', onPress: () => undefined }}
          />
          <TreeItem
            id='hills'
            title='Hills'
            badges={
              <>
                <Chip tone='warning'>Offline</Chip>
                <Chip tone='error'>Could not be listed</Chip>
              </>
            }
            openAction={{ label: 'Open the hills', onPress: () => undefined }}
          />
        </TreeItem>
      </TreeItem>
    </Tree>
  ),
  play: async ({ canvas }) => {
    const row = await canvas.findByRole('row', {
      name: 'Along the coast in the spring',
    });
    const title = within(row).getByText('Along the coast in the spring');
    const chip = within(row).getByText('Could not be listed');
    const count = within(row).getByText('1,204 photos');
    const open = canvas.getByRole('button', { name: 'Open the coast' });
    await expect(title.getBoundingClientRect().width).toBe(0);
    await expect(chip.scrollWidth).toBe(chip.clientWidth);
    await expect(count.scrollWidth).toBeGreaterThan(count.clientWidth);
    await expect(count.clientWidth).toBeGreaterThan(0);
    await expect(getComputedStyle(count).textOverflow).toBe('ellipsis');
    const text = title.parentElement;
    if (text === null) {
      throw new Error("The coast's title stands in no line.");
    }
    await expect(text.getBoundingClientRect().right).toBeLessThanOrEqual(
      open.getBoundingClientRect().left,
    );
    await expect(canvas.getByRole('treegrid').scrollWidth).toBe(
      canvas.getByRole('treegrid').clientWidth,
    );

    // Two chips that do not fit together: the first is whole, and the second is clipped at the
    // line's end, before the chevron (a shared limit of `Chip` in a row, not cut with an ellipsis).
    const hills = canvas.getByRole('row', { name: 'Hills' });
    const offline = within(hills).getByText('Offline');
    const unlisted = within(hills).getByText('Could not be listed');
    const line = within(hills).getByText('Hills').parentElement;
    if (line === null) {
      throw new Error("The hills' title stands in no line.");
    }
    await expect(offline.scrollWidth).toBe(offline.clientWidth);
    await expect(unlisted.getBoundingClientRect().right).toBeGreaterThan(
      line.getBoundingClientRect().right,
    );
    await expect(line.getBoundingClientRect().right).toBeLessThanOrEqual(
      canvas
        .getByRole('button', { name: 'Open the hills' })
        .getBoundingClientRect().left,
    );
  },
};
