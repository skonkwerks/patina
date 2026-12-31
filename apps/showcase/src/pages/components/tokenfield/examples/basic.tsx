import { Token, TokenField, TokenFieldValue } from '@skonkwerks/patina';

const initialValue = new TokenFieldValue([
  { type: 'text', text: 'Assign to ' },
  { type: 'token', text: '@Contoso' },
  { type: 'text', text: ' ' },
]);

const AssignmentField = () => (
  <TokenField className='w-80' label='Assignment' defaultValue={initialValue}>
    {(segment) => <Token>{segment.text}</Token>}
  </TokenField>
);
AssignmentField.displayName = 'AssignmentField';

export default AssignmentField;
