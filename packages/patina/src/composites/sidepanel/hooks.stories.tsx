import type { Meta, StoryObj } from '@storybook/react-vite';
import { useRef, useState } from 'react';
import { expect, waitFor, within } from 'storybook/test';

import { Button } from '../../aria/button/index.js';
import { Switch } from '../../aria/switch/index.js';
import { AppShell } from '../appshell/index.js';
import { useSidePanel, useSidePanelHold } from './index.js';

const customers = ['Contoso', 'Fabrikam'];

/** A part of the content with a write of its own, pending while its switch is on. */
const Write = ({ name }: { name: string }) => {
  const [isPending, setIsPending] = useState(false);
  useSidePanelHold(isPending);
  return (
    <Switch isSelected={isPending} onChange={setIsPending}>
      {name}
    </Switch>
  );
};

/** Customers whose details open in the panel from a button each, and requests the page sends. */
const Customers = () => {
  const panel = useSidePanel<string>();
  // A request in flight, answered by the page's own button.
  const answer = useRef<(() => void) | null>(null);
  const showing = (title: string, trigger: Element) => ({ title, trigger });
  return (
    <div className='flex flex-col items-start gap-2'>
      <h1 tabIndex={-1}>Customers</h1>
      {customers.map((customer) => (
        <Button
          key={customer}
          aria-expanded={panel.surface === customer}
          aria-controls={panel.panelId}
          onPress={({ target }) =>
            panel.toggle(customer, showing(customer, target))
          }
        >
          {customer}
        </Button>
      ))}
      <Button
        onPress={({ target }) => {
          panel.open('Loading', showing('Loading', target));
          void Promise.resolve().then(() => panel.close());
        }}
      >
        Open and close
      </Button>
      <Button
        onPress={() => {
          answer.current = () => panel.close({ surface: 'Contoso' });
        }}
      >
        Save Contoso
      </Button>
      <Button onPress={() => answer.current?.()}>Answer the save</Button>
      <Button onPress={() => panel.close({ surface: undefined })}>
        Answer for no item
      </Button>
      {panel.render(
        <div key={panel.surface} className='flex flex-col gap-2'>
          <p>Details of {panel.surface}</p>
          <Write name='Saving' />
          <Write name='Uploading' />
        </div>,
      )}
    </div>
  );
};

const meta = {
  title: 'Composites/useSidePanel',
  component: Customers,
  parameters: { layout: 'fullscreen' },
  render: () => (
    <AppShell sidebar={<nav aria-label='Places' />} panelCloseLabel='Close'>
      <Customers />
    </AppShell>
  ),
} satisfies Meta<typeof Customers>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A button for each item: another item's shows that item, and the same one's closes the panel. */
export const TogglesEachItem: Story = {
  play: async ({ canvas, userEvent }) => {
    const contoso = canvas.getByRole('button', { name: 'Contoso' });
    const fabrikam = canvas.getByRole('button', { name: 'Fabrikam' });
    await userEvent.click(contoso);
    await canvas.findByRole('complementary', { name: 'Contoso' });
    await userEvent.click(fabrikam);
    const panel = await canvas.findByRole('complementary', {
      name: 'Fabrikam',
    });
    await expect(panel).toHaveTextContent('Details of Fabrikam');
    await expect(contoso).toHaveAttribute('aria-expanded', 'false');
    await expect(fabrikam).toHaveAttribute('aria-expanded', 'true');
    await userEvent.click(fabrikam);
    await waitFor(() => expect(canvas.queryByRole('complementary')).toBeNull());
  },
};

/**
 * Two writes pending in the same content: the panel is kept until both end, whichever ends first.
 */
export const HeldByEachWrite: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Contoso' }));
    const panel = await canvas.findByRole('complementary', { name: 'Contoso' });
    const saving = within(panel).getByRole('switch', { name: 'Saving' });
    const uploading = within(panel).getByRole('switch', { name: 'Uploading' });
    const close = within(panel).getByRole('button', { name: 'Close' });
    await userEvent.click(saving);
    await userEvent.click(uploading);
    await userEvent.click(uploading);
    await expect(close).toBeDisabled();
    // Another item's button is refused, and what is shown stays.
    await userEvent.click(canvas.getByRole('button', { name: 'Fabrikam' }));
    await expect(panel).toHaveTextContent('Details of Contoso');
    await userEvent.click(saving);
    await expect(close).toBeEnabled();
  },
};

/** One handler opens the panel, waits, and closes it: the closing counts, though it is an old one. */
export const ClosesFromTheHandlerThatOpened: Story = {
  play: async ({ canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'Open and close' });
    await userEvent.click(button);
    await waitFor(() => expect(canvas.queryByRole('complementary')).toBeNull());
    await expect(button).toHaveFocus();
  },
};

/** A request about one item, answered once the panel shows another, closes nothing. */
export const ClosesOnlyTheItemNamed: Story = {
  play: async ({ canvas, userEvent }) => {
    const answer = canvas.getByRole('button', { name: 'Answer the save' });
    await userEvent.click(canvas.getByRole('button', { name: 'Contoso' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Save Contoso' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Fabrikam' }));
    await userEvent.click(answer);
    await userEvent.click(
      canvas.getByRole('button', { name: 'Answer for no item' }),
    );
    await expect(
      await canvas.findByRole('complementary', { name: 'Fabrikam' }),
    ).toHaveTextContent('Details of Fabrikam');
    await userEvent.click(canvas.getByRole('button', { name: 'Contoso' }));
    await canvas.findByRole('complementary', { name: 'Contoso' });
    await userEvent.click(answer);
    await waitFor(() => expect(canvas.queryByRole('complementary')).toBeNull());
  },
};
