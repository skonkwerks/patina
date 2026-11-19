import { InfoButton, useSidePanel } from '@skonkwerks/patina';

/** The API key field's help, opened in the shell's side panel by the info control beside its label. */
const C = () => {
  const panel = useSidePanel<true>();
  return (
    <>
      <InfoButton
        aria-label='Help with the API key'
        aria-expanded={panel.isShowing}
        aria-controls={panel.panelId}
        onPress={(event) =>
          panel.toggle(true, { title: 'API key', trigger: event.target })
        }
      />
      {panel.render(
        <div className='flex flex-col gap-3 text-sm'>
          <p>
            The key lets the app read your projects. Make one in your account's
            settings, under Keys, and paste it here.
          </p>
          <p>A key is shown once. Make a new one if you lose it.</p>
        </div>,
      )}
    </>
  );
};
C.displayName = 'KeyHelp';

export default C;
