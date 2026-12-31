import { Button, SpinnerProvider } from '@skonkwerks/patina';

const CustomSpinner = () => (
  <SpinnerProvider
    renderGlyph={(props) => (
      <svg
        {...props}
        viewBox='0 0 24 24'
        fill='none'
        stroke='currentColor'
        strokeWidth='3'
      >
        <path d='M12 3v6M12 15v6' />
      </svg>
    )}
  >
    <Button isPending>Save</Button>
  </SpinnerProvider>
);
CustomSpinner.displayName = 'CustomSpinner';

export default CustomSpinner;
