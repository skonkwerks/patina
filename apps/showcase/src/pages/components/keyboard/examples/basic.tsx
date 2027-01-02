import { Keyboard } from '@skonkwerks/patina';

const SearchHint = () => (
  <p className='text-sm'>
    Press <Keyboard>Ctrl</Keyboard> <Keyboard>K</Keyboard> to search, and{' '}
    <Keyboard>Esc</Keyboard> to close the search.
  </p>
);
SearchHint.displayName = 'SearchHint';

export default SearchHint;
