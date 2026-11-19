import { IconPencil } from '@tabler/icons-react';

import {
  Button,
  Header,
  Page,
  PropertyList,
  showToast,
} from '@skonkwerks/patina';

import { useEditSwap } from '../../../hooks/editswap.js';
import { useSettings } from '../../../hooks/settings/hook.js';
import { Trail } from '../../../layout/trail.js';
import { timeZones } from '../../../lib/settings.js';
import SettingsForm from './settingsform.js';

/**
 * The sample tracker's settings page: one section that shows what is saved, with Edit, which turns
 * it into its form in place; Save or Cancel turns it back, with the focus on Edit again.
 */
const SettingsPage = () => {
  const { settings, saveSettings } = useSettings();
  const swap = useEditSwap();
  const timeZone =
    timeZones.find((zone) => zone.id === settings.timeZone)?.name ??
    settings.timeZone;
  return (
    <Page
      breadcrumbs={
        <Trail
          crumbs={[
            { label: 'Sample app', href: '/tracker' },
            { label: 'Settings' },
          ]}
        />
      }
      title='Settings'
      description='Your profile, and what the tracker sends you'
    >
      <section className='flex max-w-2xl flex-col gap-4 pb-10'>
        <Header
          variant='section'
          title='Profile and emails'
          actions={
            swap.isEditing ? undefined : (
              <Button {...swap.openerProps} onPress={swap.edit}>
                <IconPencil aria-hidden className='size-4' />
                Edit
              </Button>
            )
          }
        />
        {swap.isEditing ? (
          <SettingsForm
            saved={settings}
            onSaved={(next) => {
              saveSettings(next);
              showToast({ title: 'Settings saved', tone: 'success' });
              swap.leave();
            }}
            onCancel={swap.leave}
          />
        ) : (
          <PropertyList
            emptyValue='None'
            items={[
              { id: 'name', label: 'Name', value: settings.name },
              { id: 'email', label: 'Email', value: settings.email },
              { id: 'timeZone', label: 'Time zone', value: timeZone },
              {
                id: 'weekStart',
                label: 'Week starts on',
                value: settings.weekStart === 'monday' ? 'Monday' : 'Sunday',
              },
              {
                id: 'digest',
                label: 'Weekly digest',
                value: settings.emailsDigest ? 'Emailed' : 'Not emailed',
              },
              {
                id: 'mentions',
                label: 'Mentions',
                value: settings.emailsMentions ? 'Emailed' : 'Not emailed',
              },
            ]}
          />
        )}
      </section>
    </Page>
  );
};
SettingsPage.displayName = 'SettingsPage';

export default SettingsPage;
