import { InfoButton, useSidePanel } from '@skonkwerks/patina';

/** The section's help control, which opens its help in the shell's side panel and closes it again. */
const C = () => {
  const panel = useSidePanel<true>();
  return (
    <>
      <InfoButton
        aria-label='Help with recent activity'
        aria-expanded={panel.isShowing}
        aria-controls={panel.panelId}
        onPress={(event) =>
          panel.toggle(true, {
            title: 'Recent activity',
            trigger: event.target,
          })
        }
      />
      {panel.render(
        <p className='text-sm'>
          Recent activity lists the changes made to the project in the last
          seven days, newest first.
        </p>,
      )}
    </>
  );
};
C.displayName = 'ActivityHelp';

export default C;
