import { TextArea } from '@skonkwerks/patina';

const CommentField = () => (
  <TextArea className='w-72' label='Comment' optionalText='Optional' rows={4} />
);
CommentField.displayName = 'CommentField';

export default CommentField;
