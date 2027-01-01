import type { Meta, StoryObj } from '@storybook/react-vite';
import { IconInfoCircle, IconStar } from '@tabler/icons-react';
import { type ReactNode, useState, useSyncExternalStore } from 'react';
import { expect, waitFor, within } from 'storybook/test';

import { ActionMenu } from '../../composites/actionmenu/index.js';
import { Header } from '../../header/index.js';
import { nextFrames } from '../../internal/frame.testing.js';
import { announcerCleared } from '../../internal/liveannouncer.testing.js';
import { PhoneLayoutContext, usePhoneLayout } from '../../internal/phone.js';
import { drawnBarsFaults } from '../../scrollbars/bars.testing.js';
import { Button } from '../button/index.js';
import { IconButton } from '../iconbutton/index.js';
import { MenuItem } from '../menu/index.js';
import { TextField } from '../textfield/index.js';
import { IconToggle } from '../togglegroup/index.js';
import {
  Dialog,
  DialogCancel,
  DialogModal,
  type DialogProps,
  DialogTrigger,
} from './index.js';

const meta = {
  title: 'Aria/Dialog',
  component: Dialog,
  args: {
    title: 'Rename project',
    closeLabel: 'Close',
  },
} satisfies Meta<typeof Dialog>;

export default meta;
type Story = StoryObj<typeof meta>;

const Body = () => (
  <p className='text-overlay-foreground-muted text-sm'>
    The new name shows everywhere the project is listed. Links to the project
    keep working.
  </p>
);

/** A trigger button, and the dialog it opens in a modal. */
const OpenDialog = ({
  isDismissable = true,
  ...args
}: DialogProps & { isDismissable?: boolean }) => (
  <DialogTrigger>
    <Button variant='solid' tone='primary'>
      Open dialog
    </Button>
    <DialogModal isDismissable={isDismissable}>
      <Dialog {...args}>
        <Body />
        <div className='flex justify-end gap-2'>
          <DialogCancel>Cancel</DialogCancel>
          <Button variant='solid' tone='primary' slot='close'>
            Rename
          </Button>
        </div>
      </Dialog>
    </DialogModal>
  </DialogTrigger>
);

export const Default: Story = {
  render: (args) => <OpenDialog {...args} />,
};

/** Inside an app laid out for a phone, as `AppShell`'s `hasPhoneLayout` provides it. */
const InPhoneLayout = ({ children }: { children: ReactNode }) => {
  const phone = usePhoneLayout(true);
  return <PhoneLayoutContext value={phone}>{children}</PhoneLayoutContext>;
};

/**
 * A phone `KeepsItsShapeWhenTurned` turns while a dialog is open: upright, it lays out for a
 * phone; turned, for a tablet, as an iPhone across 48rem does.
 */
const turnable = { isUpright: true, listeners: new Set<() => void>() };
const turn = () => {
  turnable.isUpright = !turnable.isUpright;
  for (const listener of turnable.listeners) {
    listener();
  }
};
const TurningPhone = ({ children }: { children: ReactNode }) => {
  const isUpright = useSyncExternalStore(
    (listener) => {
      turnable.listeners.add(listener);
      return () => turnable.listeners.delete(listener);
    },
    () => turnable.isUpright,
    () => turnable.isUpright,
  );
  return (
    <PhoneLayoutContext value={{ isEnabled: true, isPhone: isUpright }}>
      {children}
    </PhoneLayoutContext>
  );
};

/** A dialog with a field to type in, and Cancel. */
const RenameDialog = (args: DialogProps) => (
  <DialogTrigger>
    <Button variant='solid' tone='primary'>
      Open dialog
    </Button>
    <DialogModal>
      <Dialog {...args}>
        <TextField label='Name' />
        <div className='flex justify-end gap-2'>
          <DialogCancel>Cancel</DialogCancel>
        </div>
      </Dialog>
    </DialogModal>
  </DialogTrigger>
);

/**
 * A dialog keeps the shape it opened in until it closes: opened as a sheet on an upright phone, it
 * stays the same dialog when the phone is turned, with what the person typed and the focus where
 * they were; opened again on the turned phone, it is centered, narrower than the window.
 */
export const KeepsItsShapeWhenTurned: Story = {
  beforeEach: () => {
    turnable.isUpright = true;
  },
  render: (args) => (
    <TurningPhone>
      <RenameDialog {...args} />
    </TurningPhone>
  ),
  play: async ({ canvas, canvasElement, userEvent }) => {
    const page = within(canvasElement.ownerDocument.body);
    const view = canvasElement.ownerDocument.defaultView ?? window;
    await userEvent.click(canvas.getByRole('button', { name: 'Open dialog' }));
    const dialog = await page.findByRole('dialog', { name: 'Rename project' });
    await waitFor(() => expect(dialog.closest('[inert]')).toBeNull());
    const field = within(dialog).getByRole('textbox', { name: 'Name' });
    await userEvent.click(field);
    await userEvent.type(field, 'Atlas');
    turn();
    await nextFrames(view);
    await expect(page.getByRole('dialog', { name: 'Rename project' })).toBe(
      dialog,
    );
    await expect(field).toHaveValue('Atlas');
    await expect(field).toHaveFocus();
    await userEvent.click(
      within(dialog).getByRole('button', { name: 'Cancel' }),
    );
    await waitFor(() =>
      expect(page.queryByRole('dialog')).not.toBeInTheDocument(),
    );
    await userEvent.click(canvas.getByRole('button', { name: 'Open dialog' }));
    const centered = await page.findByRole('dialog', {
      name: 'Rename project',
    });
    await expect(centered.getBoundingClientRect().width).toBeLessThan(
      view.innerWidth,
    );
  },
};

/**
 * On a phone, in an app laid out for one, a dialog is a sheet: it rises from the window's bottom
 * edge, the window's full width, and stays in view; closing it gives the focus back to its opener.
 */
export const SheetOnAPhone: Story = {
  globals: { viewport: { value: 'mobile2', isRotated: false } },
  render: (args) => (
    <InPhoneLayout>
      <OpenDialog {...args} />
    </InPhoneLayout>
  ),
  play: async ({ canvas, canvasElement, userEvent }) => {
    const page = within(canvasElement.ownerDocument.body);
    const view = canvasElement.ownerDocument.defaultView;
    const opener = canvas.getByRole('button', { name: 'Open dialog' });
    await userEvent.click(opener);
    const dialog = await page.findByRole('dialog', { name: 'Rename project' });
    // Once it has slid up: as wide as the window, and wholly in view.
    await waitFor(async () => {
      const box = dialog.getBoundingClientRect();
      await expect(Math.round(box.width)).toBe(view?.innerWidth);
      await expect(box.top).toBeGreaterThan(0);
      await expect(box.bottom).toBeLessThanOrEqual(view?.innerHeight ?? 0);
    });
    // Inert until it has slid up (`SheetFocusGate`), then it takes the focus and presses.
    await waitFor(() => expect(dialog.closest('[inert]')).toBeNull());
    // Cancel closes it. (Escape does too, as React Aria's sheet has it, though a key that
    // user-event simulates does not reach the sheet: Playwright's real key press checks it.)
    await userEvent.click(
      within(dialog).getByRole('button', { name: 'Cancel' }),
    );
    await waitFor(() =>
      expect(page.queryByRole('dialog')).not.toBeInTheDocument(),
    );
    await waitFor(() => expect(opener).toHaveFocus());
  },
};

export const WithDescription: Story = {
  args: { description: 'Started 3 days ago · Marketing' },
  render: (args) => <OpenDialog {...args} />,
};

/** Header extras: something between the title and the close control, and an action beside it. */
export const WithHeaderContent: Story = {
  args: {
    title: 'Photo',
    headerContent: (
      <span className='text-overlay-foreground-muted self-center text-sm'>
        3 of 12
      </span>
    ),
    headerActions: (
      <IconButton aria-label='Details' size='sm'>
        <IconInfoCircle aria-hidden className='h-4 w-4' />
      </IconButton>
    ),
  },
  render: (args) => <OpenDialog {...args} />,
};

/** The right edge of an element's text as drawn, which can be past the element's own. */
const textRight = (element: HTMLElement) => {
  const range = element.ownerDocument.createRange();
  range.selectNodeContents(element);
  return Math.max(...[...range.getClientRects()].map((line) => line.right));
};

/**
 * A title, and a description, of one long word in a dialog as narrow as a phone: each breaks inside
 * the word and keeps clear of the header's controls, which keep their size and their place at the
 * top. A small `ActionMenu` is as large as the controls beside it.
 */
export const LongWordInTheTitle: Story = {
  args: {
    title: '20240101T120000F000000-ABCDE-00.MOV',
    description: '20240101T120000F000000_20240101T120000F000000.MOV',
    headerActions: (
      <>
        <IconToggle size='sm' aria-label='Favorite'>
          {() => <IconStar aria-hidden className='size-4' />}
        </IconToggle>
        <ActionMenu
          size='sm'
          aria-label='Actions for the video'
          onAction={() => undefined}
        >
          <MenuItem id='rename'>Rename</MenuItem>
        </ActionMenu>
      </>
    ),
  },
  render: (args) => (
    <DialogTrigger defaultOpen>
      <Button>Open dialog</Button>
      <DialogModal className='max-w-[300px]'>
        <Dialog {...args}>
          <Body />
        </Dialog>
      </DialogModal>
    </DialogTrigger>
  ),
  play: async ({ canvasElement }) => {
    const page = within(canvasElement.ownerDocument.body);
    const dialog = within(await page.findByRole('dialog'));
    const controls = ['Favorite', 'Actions for the video', 'Close'].map(
      (name) => dialog.getByRole('button', { name }).getBoundingClientRect(),
    );
    const left = Math.min(...controls.map((control) => control.left));
    const title = dialog.getByRole('heading');
    await expect(textRight(title)).toBeLessThanOrEqual(left);
    await expect(textRight(dialog.getByText(/_20240101T/))).toBeLessThanOrEqual(
      left,
    );
    for (const { width, height, top } of controls) {
      await expect([width, height]).toEqual([28, 28]);
      await expect(top).toBeLessThanOrEqual(title.getBoundingClientRect().top);
    }
  },
};

/** Not dismissable: Escape and a press on the scrim do nothing; only the close control or Cancel closes it. */
export const NotDismissable: Story = {
  render: (args) => <OpenDialog {...args} isDismissable={false} />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const page = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole('button', { name: 'Open dialog' }));
    const dialog = await page.findByRole('dialog', { name: 'Rename project' });
    await userEvent.keyboard('{Escape}');
    await expect(dialog).toBeInTheDocument();
    // A press on the scrim, outside the dialog's box.
    await userEvent.pointer({
      target: canvasElement.ownerDocument.body,
      coords: { clientX: 4, clientY: 4 },
      keys: '[MouseLeft]',
    });
    await expect(dialog).toBeInTheDocument();
    await userEvent.click(
      within(dialog).getByRole('button', { name: 'Close' }),
    );
    await waitFor(() =>
      expect(page.queryByRole('dialog')).not.toBeInTheDocument(),
    );
  },
};

/** A dialog whose Rename runs for two seconds, during which nothing dismisses it. */
const PendingDialog = (args: DialogProps) => {
  const [isSaving, setIsSaving] = useState(false);
  return (
    <DialogTrigger>
      <Button variant='solid' tone='primary'>
        Open dialog
      </Button>
      <DialogModal isDismissDisabled={isSaving}>
        <Dialog {...args}>
          <Body />
          <div className='flex justify-end gap-2'>
            <DialogCancel>Cancel</DialogCancel>
            <Button
              variant='solid'
              tone='primary'
              isPending={isSaving}
              onPress={() => {
                setIsSaving(true);
                setTimeout(() => setIsSaving(false), 2000);
              }}
            >
              Rename
            </Button>
          </div>
        </Dialog>
      </DialogModal>
    </DialogTrigger>
  );
};

/** While a save is pending nothing dismisses the dialog: not Escape, the scrim, the close control or Cancel. */
export const DismissDisabledWhilePending: Story = {
  render: (args) => <PendingDialog {...args} />,
};

const properties = [
  'Name',
  'Owner',
  'Client',
  'Budget',
  'Start date',
  'End date',
  'Region',
  'Channel',
  'Audience',
  'Goal',
  'Review lead',
  'Notes',
];

/**
 * A dialog taller than 90% of the window scrolls whole, its header with it, under Patina's
 * scrollbar, which stands over the padding at its end. Its content keeps its own height.
 */
export const TallerThanTheWindow: Story = {
  args: { title: 'Terms' },
  render: (args) => (
    <DialogTrigger>
      <Button>Read the terms</Button>
      <DialogModal>
        <Dialog {...args}>
          <div data-testid='terms' className='h-[150vh] overflow-hidden'>
            <Body />
          </div>
        </Dialog>
      </DialogModal>
    </DialogTrigger>
  ),
  play: async ({ canvas, canvasElement, userEvent }) => {
    const page = within(canvasElement.ownerDocument.body);
    const view = canvasElement.ownerDocument.defaultView ?? window;
    await userEvent.click(
      canvas.getByRole('button', { name: 'Read the terms' }),
    );
    const dialog = await page.findByRole('dialog', { name: 'Terms' });
    const scroller = dialog.parentElement;
    if (!scroller) {
      throw new Error('The dialog stands in no scroller.');
    }
    await expect(await drawnBarsFaults(scroller)).toEqual([]);
    await expect(scroller.clientHeight).toBeLessThanOrEqual(
      view.innerHeight * 0.9,
    );
    await expect(
      within(dialog).getByTestId('terms').getBoundingClientRect().height,
    ).toBeCloseTo(view.innerHeight * 1.5, 0);
  },
};

/**
 * The modal drawer: the window's full height at the right edge, for a set of fields about one
 * thing. Its title and close control stay at the top while its body scrolls.
 */
export const ModalDrawer: Story = {
  args: { title: 'Project properties' },
  render: (args) => (
    <DialogTrigger>
      <Button variant='solid' tone='primary'>
        Edit properties
      </Button>
      <DialogModal placement='right'>
        <Dialog {...args}>
          {properties.map((property) => (
            <TextField key={property} label={property} />
          ))}
          <div className='flex justify-end gap-2'>
            <DialogCancel>Cancel</DialogCancel>
            <Button variant='solid' tone='primary' slot='close'>
              Save
            </Button>
          </div>
        </Dialog>
      </DialogModal>
    </DialogTrigger>
  ),
  play: async ({ canvas, canvasElement, userEvent }) => {
    const page = within(canvasElement.ownerDocument.body);
    await userEvent.click(
      canvas.getByRole('button', { name: 'Edit properties' }),
    );
    const dialog = await page.findByRole('dialog', {
      name: 'Project properties',
    });
    const close = within(dialog).getByRole('button', { name: 'Close' });
    // Its body scrolls under Patina's scrollbar once it holds more than the window's height.
    const body = close
      .closest('section')
      ?.querySelector<HTMLElement>('.scrollbar-drawn');
    if (!body) {
      throw new Error('The drawer has no body that scrolls.');
    }
    await expect(await drawnBarsFaults(body)).toEqual([]);
    // Scrolled to its last field, the drawer still shows its title and close control.
    within(dialog).getByRole('textbox', { name: 'Notes' }).scrollIntoView();
    await waitFor(() =>
      expect(close.getBoundingClientRect().top).toBeGreaterThanOrEqual(0),
    );
    await userEvent.click(close);
    await waitFor(() =>
      expect(page.queryByRole('dialog')).not.toBeInTheDocument(),
    );
    // React Aria announced the dialog by its title, now gone.
    await announcerCleared(canvasElement.ownerDocument);
  },
};

/**
 * Days, each with a menu whose Archive opens a dialog; archiving a day removes its row, menu and
 * all.
 */
const Days = () => {
  const [days, setDays] = useState(['Monday', 'Tuesday', 'Wednesday']);
  const [day, setDay] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div className='flex w-80 flex-col gap-3'>
      <Header title='Days' />
      <ul className='flex flex-col gap-2'>
        {days.map((each) => (
          <li key={each} className='flex items-center justify-between'>
            <span className='text-canvas-foreground text-sm'>{each}</span>
            <ActionMenu
              aria-label={`Actions for ${each}`}
              onAction={() => {
                setDay(each);
                setIsOpen(true);
              }}
            >
              <MenuItem id='archive'>Archive…</MenuItem>
            </ActionMenu>
          </li>
        ))}
      </ul>
      <DialogModal isOpen={isOpen} onOpenChange={setIsOpen}>
        <Dialog title={`Archive ${day}`} closeLabel='Close'>
          {({ close }) => (
            <>
              <p className='text-overlay-foreground-muted text-sm'>
                {`${day}'s photos move to the archive.`}
              </p>
              <div className='flex justify-end gap-2'>
                <DialogCancel>Cancel</DialogCancel>
                <Button
                  variant='solid'
                  tone='primary'
                  onPress={() => {
                    close({ isOpenerRemoved: true });
                    setDays((all) => all.filter((other) => other !== day));
                  }}
                >
                  Archive
                </Button>
              </div>
            </>
          )}
        </Dialog>
      </DialogModal>
    </div>
  );
};

/**
 * A write that removes its own opener: a day archived from its own menu takes the menu with its
 * row, so the dialog closes with `close({ isOpenerRemoved: true })` and gives the focus to the
 * page's heading once it has gone, rather than letting it fall to the document. Cancel leaves the
 * row, and the focus goes back to its menu's button.
 */
export const RemovesItsOpener: Story = {
  render: () => <Days />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const window = canvasElement.ownerDocument.defaultView ?? globalThis.window;
    const page = within(canvasElement.ownerDocument.body);
    const heading = canvas.getByRole('heading', { level: 1, name: 'Days' });
    const menuButton = canvas.getByRole('button', {
      name: 'Actions for Tuesday',
    });
    const archiveFromMenu = async () => {
      await userEvent.click(menuButton);
      await userEvent.click(
        await page.findByRole('menuitem', { name: 'Archive…' }),
      );
      return page.findByRole('dialog', { name: 'Archive Tuesday' });
    };

    // Cancel: the row stays, and the focus goes back to its menu's button.
    await userEvent.click(
      within(await archiveFromMenu()).getByRole('button', { name: 'Cancel' }),
    );
    await waitFor(async () => {
      await expect(page.queryByRole('dialog')).not.toBeInTheDocument();
    });
    await waitFor(async () => {
      await expect(menuButton).toHaveFocus();
    });

    // Archive: the row and its menu leave, and the heading takes the focus.
    await userEvent.click(
      within(await archiveFromMenu()).getByRole('button', { name: 'Archive' }),
    );
    await waitFor(async () => {
      await expect(page.queryByRole('dialog')).not.toBeInTheDocument();
    });
    await expect(menuButton).not.toBeInTheDocument();
    await waitFor(async () => {
      await expect(heading).toHaveFocus();
    });
    await nextFrames(window);
    await expect(heading).toHaveFocus();
    await announcerCleared(canvasElement.ownerDocument);
  },
};
