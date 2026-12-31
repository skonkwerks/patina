import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, waitFor, within } from 'storybook/test';

import { Button } from '../../aria/button/index.js';
import { showToast, toastQueue, ToastRegion } from '../../aria/toast/index.js';
import { announcerCleared } from '../../internal/liveannouncer.testing.js';
import { TABLET_UP } from '../../internal/phone.js';
import { drawnBarsFaults } from '../../scrollbars/bars.testing.js';
import { SelectionTray } from '../selectiontray/index.js';
import { useSidePanel } from '../sidepanel/index.js';
import { AppShell } from './component.js';
import { PhoneShell, Shell } from './demo.testing.js';

const meta = {
  title: 'Composites/AppShell',
  component: Shell,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof Shell>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The shell: the sidebar, the page, and the side panel, which an Edit or the help control opens. */
export const Default: Story = {};

/**
 * Visually hidden text at the end of a page far longer than the shell scrolls inside the main
 * area, never stretching the window: the window's own scroll stays its height.
 */
export const HiddenTextStaysInTheMainArea: Story = {
  render: () => (
    <div className='h-[34rem]'>
      <AppShell sidebar={<nav aria-label='Places' />} panelCloseLabel='Close'>
        <div className='h-[200rem]'>A long page</div>
        {/* A page's control at its end, as a real page has, so the keyboard reaches the scroll. */}
        <Button>Done</Button>
        <span className='sr-only'>The end of the page</span>
      </AppShell>
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText('The end of the page')).toBeInTheDocument();
    const page = canvasElement.ownerDocument;
    await expect(page.documentElement.scrollHeight).toBeLessThanOrEqual(
      page.defaultView?.innerHeight ?? 0,
    );
  },
};

/** Opening moves the focus to the panel's close control; Escape closes it and returns the focus. */
export const OpensAndCloses: Story = {
  play: async ({ canvas, userEvent }) => {
    const edit = canvas.getByRole('button', { name: 'Edit Alpha' });
    await userEvent.click(edit);
    const panel = await canvas.findByRole('complementary', {
      name: 'Edit Alpha',
    });
    const close = within(panel).getByRole('button', { name: 'Close' });
    await waitFor(() => expect(close).toHaveFocus());
    await userEvent.keyboard('{Escape}');
    await waitFor(() =>
      expect(canvas.queryByRole('complementary')).not.toBeInTheDocument(),
    );
    await waitFor(() => expect(edit).toHaveFocus());
  },
};

/**
 * Open, the panel's frame fits it exactly: none of its content is cut, and nothing in it can
 * scroll it sideways. The two widths match only once the panel has finished opening.
 */
export const FrameFitsThePanel: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Edit Alpha' }));
    const panel = await canvas.findByRole('complementary', {
      name: 'Edit Alpha',
    });
    await waitFor(() => expect(panel.scrollWidth).toBe(panel.clientWidth));
    await expect(panel.clientWidth).toBe(384);
  },
};

/** A page whose help is longer than the panel is high. */
const PageWithLongHelp = () => {
  const help = useSidePanel<true>();
  return (
    <>
      <Button
        onPress={({ target }) =>
          help.open(true, { title: 'Long help', trigger: target })
        }
      >
        Show the help
      </Button>
      {help.render(
        <>
          <div className='h-[200rem]'>How projects work</div>
          {/* A control at its end, so the keyboard reaches the scroll. */}
          <Button>Contact support</Button>
        </>,
      )}
    </>
  );
};

/** Content longer than the panel scrolls under its title, under Patina's scrollbar. */
export const LongPanelScrolls: Story = {
  render: () => (
    <div className='h-[34rem]'>
      <AppShell sidebar={<nav aria-label='Places' />} panelCloseLabel='Close'>
        <PageWithLongHelp />
      </AppShell>
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(
      canvas.getByRole('button', { name: 'Show the help' }),
    );
    const panel = await canvas.findByRole('complementary', {
      name: 'Long help',
    });
    await waitFor(() => expect(panel.clientWidth).toBe(384));
    const body = within(panel).getByText('How projects work').parentElement;
    if (!body) {
      throw new Error('The panel has no body.');
    }
    await expect(await drawnBarsFaults(body)).toEqual([]);
  },
};

/** One panel at a time: the help control and another Edit replace what it shows. */
export const SwapsContent: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Edit Alpha' }));
    await canvas.findByRole('complementary', { name: 'Edit Alpha' });
    const help = canvas.getByRole('button', { name: 'Help with projects' });
    await userEvent.click(help);
    await canvas.findByRole('complementary', { name: 'Help' });
    await expect(canvas.getAllByRole('complementary')).toHaveLength(1);
    await expect(help).toHaveAttribute('aria-expanded', 'true');
    await userEvent.click(canvas.getByRole('button', { name: 'Edit Beta' }));
    await canvas.findByRole('complementary', { name: 'Edit Beta' });
    await expect(help).toHaveAttribute('aria-expanded', 'false');
  },
};

/** While a save is pending nothing closes or replaces the panel; the save's success closes it. */
export const HoldsWhilePending: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    const edit = canvas.getByRole('button', { name: 'Edit Alpha' });
    await userEvent.click(edit);
    const panel = await canvas.findByRole('complementary', {
      name: 'Edit Alpha',
    });
    await userEvent.click(within(panel).getByRole('button', { name: 'Save' }));
    // Escape in the panel, and another Edit, change nothing while the save is pending.
    await userEvent.keyboard('{Escape}');
    const editBeta = canvas.getByRole('button', { name: 'Edit Beta' });
    await userEvent.click(editBeta);
    await expect(
      canvas.getByRole('complementary', { name: 'Edit Alpha' }),
    ).toBeInTheDocument();
    await expect(
      within(panel).getByRole('button', { name: 'Close' }),
    ).toBeDisabled();
    // The save's success closes the panel. The person moved to Edit Beta meanwhile, so the focus
    // stays where they are.
    await waitFor(() =>
      expect(canvas.queryByRole('complementary')).not.toBeInTheDocument(),
    );
    await expect(editBeta).toHaveFocus();
    await expect(edit).not.toHaveFocus();
    await announcerCleared(canvasElement.ownerDocument);
  },
};

/** A panel showing a project that leaves the list closes, and the person keeps their place. */
export const ClosesWhenGone: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Edit Beta' }));
    await canvas.findByRole('complementary', { name: 'Edit Beta' });
    const listed = canvas.getByRole('switch', { name: 'Beta is listed' });
    await userEvent.click(listed);
    await waitFor(() =>
      expect(canvas.queryByRole('complementary')).not.toBeInTheDocument(),
    );
    await expect(listed).toHaveFocus();
  },
};

/**
 * A modal sheet opened from the panel's content stands over the open panel: Escape closes the
 * modal alone, and the focus returns into the panel.
 */
export const ModalOverPanel: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    const page = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole('button', { name: 'Edit Alpha' }));
    const panel = await canvas.findByRole('complementary', {
      name: 'Edit Alpha',
    });
    const review = within(panel).getByRole('button', {
      name: 'Review changes',
    });
    await userEvent.click(review);
    await expect(
      await page.findByRole('dialog', { name: 'Review changes' }),
    ).toBeVisible();
    await userEvent.keyboard('{Escape}');
    await waitFor(() =>
      expect(page.queryByRole('dialog')).not.toBeInTheDocument(),
    );
    await expect(
      canvas.getByRole('complementary', { name: 'Edit Alpha' }),
    ).toBeInTheDocument();
    // React Aria restores the focus to the modal's opener as the modal leaves.
    await waitFor(() => expect(review).toHaveFocus());
    await announcerCleared(canvasElement.ownerDocument);
  },
};

/**
 * Escape goes first to the control the person is in: in a search field holding text it clears the
 * text and the panel stays; the next Escape closes the panel.
 */
export const EscapeInField: Story = {
  play: async ({ canvas, userEvent }) => {
    const edit = canvas.getByRole('button', { name: 'Edit Alpha' });
    await userEvent.click(edit);
    const panel = await canvas.findByRole('complementary', {
      name: 'Edit Alpha',
    });
    const search = within(panel).getByRole('searchbox', {
      name: 'Find a member',
    });
    await userEvent.click(search);
    await userEvent.keyboard('ann');
    await userEvent.keyboard('{Escape}');
    await expect(search).toHaveValue('');
    await expect(
      canvas.getByRole('complementary', { name: 'Edit Alpha' }),
    ).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    await waitFor(() =>
      expect(canvas.queryByRole('complementary')).not.toBeInTheDocument(),
    );
    await waitFor(() => expect(edit).toHaveFocus());
  },
};

type PlayContext = Parameters<NonNullable<Story['play']>>[0];

/**
 * From the keyboard: into the list, to Beta's row and right to its Edit (as a keyboard reaches a
 * row's action), Enter; Tab to the panel's Remove, Enter; Tab to the confirmation's Yes, Enter.
 * Ends once the panel has closed.
 */
const removeBetaFromKeyboard = async ({
  canvas,
  canvasElement,
  userEvent,
}: PlayContext) => {
  const tabTo = async (control: HTMLElement) => {
    for (let step = 0; step < 8 && !control.matches(':focus'); step += 1) {
      await userEvent.tab();
    }
    await expect(control).toHaveFocus();
  };
  canvas.getByRole('switch', { name: 'Beta is listed' }).focus();
  await userEvent.tab();
  await userEvent.keyboard('{ArrowDown}{ArrowRight}');
  await expect(canvas.getByRole('button', { name: 'Edit Beta' })).toHaveFocus();
  await userEvent.keyboard('{Enter}');
  const panel = await canvas.findByRole('complementary', { name: 'Edit Beta' });
  await waitFor(() =>
    expect(within(panel).getByRole('button', { name: 'Close' })).toHaveFocus(),
  );
  await tabTo(within(panel).getByRole('button', { name: 'Remove' }));
  await userEvent.keyboard('{Enter}');
  const confirmation = await within(
    canvasElement.ownerDocument.body,
  ).findByRole('dialog', { name: 'Beta' });
  await expect(confirmation).toHaveTextContent(
    'Are you sure you want to remove this project?',
  );
  await tabTo(within(confirmation).getByRole('button', { name: 'Yes' }));
  await userEvent.keyboard('{Enter}');
  await waitFor(() =>
    expect(canvas.queryByRole('complementary')).not.toBeInTheDocument(),
  );
};

/**
 * The panel's confirmed Remove takes away the Edit that opened it, with the panel's closing: the
 * focus goes to the page's heading rather than falling to the document.
 */
export const RemoveFromKeyboard: Story = {
  play: async (context) => {
    const { canvas, canvasElement } = context;
    await removeBetaFromKeyboard(context);
    await expect(
      canvas.queryByRole('button', { name: 'Edit Beta' }),
    ).not.toBeInTheDocument();
    await expect(
      canvas.getByRole('heading', { level: 1, name: 'Projects' }),
    ).toHaveFocus();
    await announcerCleared(canvasElement.ownerDocument);
  },
};

/**
 * The removal lands later, once the list is read again: the Edit that opened the panel is still on
 * the page when the panel closes, and the focus goes to the heading all the same, where it stays
 * when the row leaves.
 */
export const RemoveLandsLater: Story = {
  args: { refetchMs: 500 },
  play: async (context) => {
    const { canvas, canvasElement } = context;
    await removeBetaFromKeyboard(context);
    const heading = canvas.getByRole('heading', { level: 1, name: 'Projects' });
    await expect(heading).toHaveFocus();
    await expect(
      canvas.getByRole('button', { name: 'Edit Beta' }),
    ).toBeInTheDocument();
    await waitFor(() =>
      expect(
        canvas.queryByRole('button', { name: 'Edit Beta' }),
      ).not.toBeInTheDocument(),
    );
    await expect(heading).toHaveFocus();
    await announcerCleared(canvasElement.ownerDocument);
  },
};

/** The toast region's distance from the window's right edge, in pixels. */
const rightGap = (region: Element) =>
  Math.round(
    region.ownerDocument.documentElement.clientWidth -
      region.getBoundingClientRect().right,
  );

/**
 * A notification stands at the right edge, clear of the side panel while it is open, as the
 * shell's `notifications` slot says: React Aria renders the toast region into the document's body,
 * and the panel sets the offset where it can read it. It follows the panel's width as it changes
 * while open, as an app's `--side-panel-width` may at another window size.
 */
export const NotificationsClearThePanel: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    const body = within(canvasElement.ownerDocument.body);
    const key = showToast({ title: 'Project saved' });
    try {
      const region = (await body.findByText('Project saved')).closest(
        '[role="region"]',
      );
      if (region === null) {
        throw new Error('The toast has no region.');
      }
      await expect(region.parentElement).toBe(canvasElement.ownerDocument.body);
      await expect(rightGap(region)).toBe(16);

      await userEvent.click(canvas.getByRole('button', { name: 'Edit Alpha' }));
      const panel = await canvas.findByRole('complementary', {
        name: 'Edit Alpha',
      });
      await waitFor(() =>
        expect(rightGap(region)).toBe(
          Math.round(panel.getBoundingClientRect().width) + 16,
        ),
      );

      // The app's panel width changes while the panel is open: 18rem, 288px.
      const page = canvasElement.ownerDocument.documentElement;
      page.style.setProperty('--side-panel-width', '18rem');
      try {
        await waitFor(() => expect(rightGap(region)).toBe(288 + 16));
      } finally {
        page.style.removeProperty('--side-panel-width');
      }

      await userEvent.keyboard('{Escape}');
      await waitFor(() => expect(rightGap(region)).toBe(16));
    } finally {
      toastQueue.close(key);
    }
  },
};

const TrayShell = () => {
  const [items, setItems] = useState([{ id: 'lamp', name: 'Desk lamp' }]);
  return (
    <div className='h-dvh'>
      <AppShell
        sidebar={<nav aria-label='Main' className='w-40' />}
        panelCloseLabel='Close'
        notifications={<ToastRegion />}
        tray={
          <SelectionTray
            title='Compare'
            items={items}
            maxCount={4}
            action={null}
            onRemove={() => setItems([])}
            onClose={() => setItems([])}
          />
        }
      >
        <div className='h-[200vh]'>A long page</div>
      </AppShell>
    </div>
  );
};

/**
 * A tray stands under the page, which gives it the room and still scrolls to its end, and a
 * notification stands above it. Closed, it leaves the page its full height.
 */
export const TrayUnderThePage: Story = {
  parameters: { layout: 'fullscreen' },
  render: () => <TrayShell />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const page = canvasElement.ownerDocument;
    const height = page.documentElement.clientHeight;
    const main = canvas.getByRole('main');
    const tray = canvas.getByRole('region', { name: 'Compare' });
    const bottom = (element: Element) =>
      Math.round(element.getBoundingClientRect().bottom);
    await expect(bottom(tray)).toBe(height);
    const top = Math.round(tray.getBoundingClientRect().top);
    await expect(bottom(main)).toBe(top);
    const key = showToast({ title: 'Project saved' });
    try {
      const region = (
        await within(page.body).findByText('Project saved')
      ).closest('[role="region"]');
      if (region === null) {
        throw new Error('The toast has no region.');
      }
      await waitFor(() => expect(bottom(region)).toBe(top - 16));
      await userEvent.click(
        canvas.getByRole('button', { name: 'Clear and close' }),
      );
      await expect(bottom(main)).toBe(height);
      await waitFor(() => expect(bottom(region)).toBe(height - 16));
    } finally {
      toastQueue.close(key);
    }
  },
};

/** A phone's width: the viewport Storybook names `mobile2` (414 by 896 pixels). */
const PHONE = { viewport: { value: 'mobile2', isRotated: false } };

/**
 * On a phone the sidebar leaves the row for a tab bar at the bottom: the app's main places as tabs,
 * the current one marked, and the Menu last. The top bar holds the brand; the page actions, a
 * search here, are left out. Pressing a tab goes to its place.
 */
export const PhoneTabBar: Story = {
  globals: PHONE,
  render: () => <PhoneShell />,
  play: async ({ canvas, userEvent }) => {
    // One navigation shows: the tab bar's. The column the sidebar takes from a tablet up is hidden.
    const navs = canvas.getAllByRole('navigation', { name: 'Main' });
    await expect(navs).toHaveLength(1);
    const tabBar = within(navs[0] ?? document.body);
    const tabs = tabBar.getAllByRole('link');
    await expect(tabs).toHaveLength(3);
    for (const [index, name] of ['Projects', 'Jobs (3)', 'Nodes'].entries()) {
      await expect(tabs[index]).toHaveAccessibleName(name);
    }
    await expect(tabBar.getByRole('button', { name: 'Menu' })).toBeVisible();
    await expect(
      tabBar.getByRole('link', { name: 'Projects' }),
    ).toHaveAttribute('aria-current', 'page');
    // The current tab is drawn apart from the others: its color, and a mark that is not the color
    // alone (the bar along its top edge).
    const colorOf = (name: string) =>
      getComputedStyle(tabBar.getByRole('link', { name })).color;
    const markOf = (name: string) =>
      getComputedStyle(tabBar.getByRole('link', { name }), '::before').opacity;
    await expect(colorOf('Projects')).not.toBe(colorOf('Jobs (3)'));
    await expect(markOf('Projects')).toBe('1');
    await expect(markOf('Jobs (3)')).toBe('0');
    await expect(canvas.getByText('Studio')).toBeVisible();
    await expect(
      canvas.queryByRole('button', { name: 'Search' }),
    ).not.toBeInTheDocument();
    await userEvent.click(tabBar.getByRole('link', { name: 'Jobs (3)' }));
    await expect(
      await canvas.findByRole('heading', { name: 'Jobs', level: 1 }),
    ).toBeVisible();
    await expect(
      tabBar.getByRole('link', { name: 'Jobs (3)' }),
    ).toHaveAttribute('aria-current', 'page');
    await expect(colorOf('Jobs (3)')).not.toBe(colorOf('Projects'));
    await expect(markOf('Jobs (3)')).toBe('1');
    await expect(markOf('Projects')).toBe('0');
  },
};

/**
 * The Menu button opens the sidebar's places in a sheet, Settings among them; choosing one goes
 * there, and the sheet closes once the page has changed, giving the focus back to the Menu button,
 * which is then marked, as Settings has no link of its own in the bar. Choosing the page already
 * shown closes the sheet too.
 */
export const PhoneMenu: Story = {
  globals: PHONE,
  render: () => <PhoneShell />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const page = within(canvasElement.ownerDocument.body);
    const menu = canvas.getByRole('button', { name: 'Menu' });
    const bar = within(canvas.getByRole('navigation', { name: 'Main' }));
    const colorOf = (element: Element) => getComputedStyle(element).color;
    const nodes = bar.getByRole('link', { name: 'Nodes' });
    const markOf = (element: Element) =>
      getComputedStyle(element, '::before').opacity;
    // On Projects, a page with its own link in the bar, Menu is not marked.
    await expect(colorOf(menu)).toBe(colorOf(nodes));
    await expect(markOf(menu)).toBe('0');
    await expect(menu).toHaveAccessibleName('Menu');
    await userEvent.click(menu);
    const sheet = await page.findByRole('dialog', { name: 'Menu' });
    await expect(menu).toHaveAttribute('aria-expanded', 'true');
    const settings = await within(sheet).findByRole('link', {
      name: 'Settings',
    });
    // Inert until it has slid up (`SheetFocusGate`), then it takes the focus and presses.
    await waitFor(() => expect(sheet.closest('[inert]')).toBeNull());
    await userEvent.click(settings);
    await waitFor(() =>
      expect(page.queryByRole('dialog')).not.toBeInTheDocument(),
    );
    await expect(
      canvas.getByRole('heading', { name: 'Settings', level: 1 }),
    ).toBeVisible();
    await waitFor(() => expect(menu).toHaveFocus());
    // Settings is reached only through the menu, so Menu is marked, by its shape and in words.
    await expect(colorOf(menu)).not.toBe(colorOf(nodes));
    await expect(markOf(menu)).toBe('1');
    // Read as "Menu, current page" (the browser may put a space before the comma).
    await expect(menu).toHaveAccessibleName(/^Menu ?, current page$/);
    // The page already shown, chosen in the menu, changes no page and closes the menu too.
    await userEvent.click(menu);
    const again = await page.findByRole('dialog', { name: 'Menu' });
    await waitFor(() => expect(again.closest('[inert]')).toBeNull());
    await userEvent.click(
      within(again).getByRole('link', { name: 'Settings' }),
    );
    await waitFor(() =>
      expect(page.queryByRole('dialog')).not.toBeInTheDocument(),
    );
    await waitFor(() => expect(menu).toHaveFocus());
  },
};

/** From a tablet's width up, the page actions stand in the page's first row; no tab bar shows. */
export const PageActionsFromATablet: Story = {
  render: () => <PhoneShell />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Search' })).toBeVisible();
    await expect(
      canvas.queryByRole('button', { name: 'Menu' }),
    ).not.toBeInTheDocument();
    await expect(
      canvas.getAllByRole('navigation', { name: 'Main' }),
    ).toHaveLength(1);
  },
};

/**
 * An app without the phone layout, as an owner tool is: at a phone's width the sidebar stays a
 * column beside the page, with no tab bar or top bar, the page actions stay in reach, and a dialog
 * opens centered, narrower than the window.
 */
export const NoPhoneLayout: Story = {
  globals: PHONE,
  render: () => <PhoneShell hasPhoneLayout={false} />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const page = within(canvasElement.ownerDocument.body);
    const column = canvas.getByRole('navigation', { name: 'Main' });
    await expect(column).toBeVisible();
    await expect(
      within(column).getByRole('link', { name: 'Settings' }),
    ).toBeVisible();
    await expect(
      canvas.queryByRole('button', { name: 'Menu' }),
    ).not.toBeInTheDocument();
    await expect(canvas.queryByText('Studio')).not.toBeInTheDocument();
    await expect(canvas.getByRole('button', { name: 'Search' })).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Rename' }));
    const dialog = await page.findByRole('dialog', { name: 'Rename' });
    await expect(dialog.getBoundingClientRect().width).toBeLessThan(
      canvasElement.ownerDocument.defaultView?.innerWidth ?? 0,
    );
  },
};

/**
 * A window the story widens and narrows again: the browser's own `matchMedia`, but for the tablet's
 * width, which answers as the story says and tells its listeners when the story changes it. The
 * story's viewport stays a phone's, so this turns the shell's classification alone.
 */
const widening = { isWide: false, listeners: new Set<() => void>() };
const setWide = (isWide: boolean) => {
  widening.isWide = isWide;
  for (const listener of widening.listeners) {
    listener();
  }
};
const stubTabletQuery = () => {
  const real = window.matchMedia.bind(window);
  window.matchMedia = (query: string) => {
    if (query !== TABLET_UP) {
      return real(query);
    }
    // A query that always matches, or never does, with its listeners kept here.
    const list = real(
      widening.isWide ? '(min-width: 0px)' : '(max-width: 0px)',
    );
    Object.defineProperty(list, 'addEventListener', {
      value: (_type: string, listener: () => void) =>
        widening.listeners.add(listener),
    });
    Object.defineProperty(list, 'removeEventListener', {
      value: (_type: string, listener: () => void) =>
        widening.listeners.delete(listener),
    });
    return list;
  };
  return () => {
    window.matchMedia = real;
    widening.isWide = false;
    widening.listeners.clear();
  };
};

/**
 * Widening the window with the menu open takes the tab bar away and closes the menu, giving its
 * focus to the page's heading; narrowing again brings the tab bar back with the menu closed.
 */
export const MenuClosesWhenWidened: Story = {
  globals: PHONE,
  beforeEach: stubTabletQuery,
  render: () => <PhoneShell />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const page = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole('button', { name: 'Menu' }));
    const sheet = await page.findByRole('dialog', { name: 'Menu' });
    await waitFor(() => expect(sheet.closest('[inert]')).toBeNull());
    setWide(true);
    await waitFor(() =>
      expect(page.queryByRole('dialog')).not.toBeInTheDocument(),
    );
    await expect(
      canvas.getByRole('heading', { name: 'Projects', level: 1 }),
    ).toHaveFocus();
    setWide(false);
    const menu = await canvas.findByRole('button', { name: 'Menu' });
    await expect(menu).toHaveAttribute('aria-expanded', 'false');
    await expect(page.queryByRole('dialog')).not.toBeInTheDocument();
  },
};
