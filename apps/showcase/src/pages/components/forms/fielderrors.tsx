import { TextField } from '@skonkwerks/patina';

/** A field with its own error under it, as the app gives it, beside one that is fine. */
const C = () => (
  <>
    <div className='w-72'>
      <TextField
        label='Slug'
        description='Lowercase letters, digits and dashes.'
        defaultValue='Apollo launch'
        errorMessage='Enter a slug of lowercase letters, digits and dashes'
      />
    </div>
    <div className='w-72'>
      <TextField
        label='Display name'
        description='Shown beside your comments.'
        defaultValue='Ada'
      />
    </div>
  </>
);
C.displayName = 'FieldErrors';

export default C;
