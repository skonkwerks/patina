'use client';

import { IconSettings } from '@tabler/icons-react';

import { IconButton } from '../../aria/iconbutton/index.js';
import { useMessages } from '../../internal/messages.js';
import { useSidePanel } from '../sidepanel/index.js';
import PreferencesForm from './form.js';
import type { CollectionPreferencesValue } from './types.js';

export type CollectionPreferencesProps = {
  /** The current preferences. The form displays a control for each property that is set. */
  preferences: CollectionPreferencesValue;
  /**
   * Called when the user saves the form. Store the preferences synchronously, such as in browser
   * storage, because the panel closes immediately.
   */
  onConfirm: (preferences: CollectionPreferencesValue) => void;
  /**
   * The page sizes to select from, which must include the current `pageSize`. Without it, the page
   * size is not displayed.
   */
  pageSizeOptions?: readonly number[];
  /**
   * The accessible name of the button. Set it when a page contains several tables. Defaults to the
   * `collectionPreferences.triggerLabel` message.
   */
  'aria-label'?: string;
  /** The title of the side panel. Defaults to the accessible name of the button. */
  title?: string;
};

/**
 * A button that opens the display preferences of a table in the side panel: the page size, line
 * wrapping, striped rows and columns, compact rows and sticky columns. Changes take effect when they are saved. Pass it to the
 * `preferences` slot of `Table`. It requires an `AppShell`, which contains the side panel.
 */
export const CollectionPreferences = ({
  preferences,
  onConfirm,
  pageSizeOptions,
  'aria-label': ariaLabel,
  title,
}: CollectionPreferencesProps) => {
  const words = useMessages().collectionPreferences;
  const panel = useSidePanel<true>();
  const name = ariaLabel ?? words.triggerLabel;
  return (
    <>
      <IconButton
        aria-label={name}
        hasTooltip
        aria-expanded={panel.isShowing}
        aria-controls={panel.panelId}
        onPress={(event) =>
          panel.toggle(true, {
            title: title ?? name,
            trigger: event.target,
          })
        }
      >
        <IconSettings aria-hidden className='size-4' />
      </IconButton>
      {panel.render(
        <PreferencesForm
          preferences={preferences}
          pageSizeOptions={pageSizeOptions}
          onSave={(saved) => {
            onConfirm(saved);
            panel.close();
          }}
          onCancel={() => panel.close()}
        />,
      )}
    </>
  );
};
