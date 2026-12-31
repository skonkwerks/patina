import { InfoButton, useSidePanel } from '@skonkwerks/patina';

const OrdersHelp = () => {
  const panel = useSidePanel<true>();
  return (
    <>
      <InfoButton
        aria-label='Help with orders'
        aria-expanded={panel.isShowing}
        aria-controls={panel.panelId}
        onPress={(event) =>
          panel.toggle(true, { title: 'Orders', trigger: event.target })
        }
      />
      {panel.render(
        <p className='text-sm'>
          Orders are listed by date, the most recent first.
        </p>,
      )}
    </>
  );
};
OrdersHelp.displayName = 'OrdersHelp';

export default OrdersHelp;
