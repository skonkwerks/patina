import {
  CodeBlock,
  NumberField,
  OneTimeCodeField,
  PasswordField,
  TextArea,
  TextField,
  Token,
  TokenField,
} from '@skonkwerks/patina';

import { Example } from '../example.js';
import { GalleryPage } from '../gallerypage.js';
import SearchHint from '../keyboard/examples/basic.js';
import Notes from './notes.js';
import Search from './search.js';
import { startingTags } from './tags.js';

const field = 'w-72';

const TextPage = () => (
  <GalleryPage group='/components/text'>
    <Example
      title='Text fields'
      description='A description, an optional field, and an error'
      docs='textfield'
    >
      <div className={field}>
        <TextField
          label='Project name'
          description='Shown at the top of every page.'
          placeholder='Apollo'
        />
      </div>
      <div className={field}>
        <TextField
          label='Website'
          optionalText='(optional)'
          placeholder='https://example.com'
        />
      </div>
      <div className={field}>
        <TextField
          label='Slug'
          defaultValue='Apollo launch'
          errorMessage='Use lowercase letters, digits and dashes'
        />
      </div>
    </Example>
    <Example
      title='Text areas'
      description='Plain text areas, and one that takes dropped text'
      hint='Drag some text from another window onto Notes.'
      docs='textdroparea'
    >
      <div className={field}>
        <TextArea
          label='Description'
          description='A sentence or two about the project.'
        />
      </div>
      <Notes />
    </Example>
    <Example
      title='Passwords and codes'
      description='A password that can be shown, and a code from a text message'
      docs='passwordfield'
    >
      <div className={field}>
        <PasswordField label='Password' defaultValue='correct horse' />
      </div>
      <OneTimeCodeField label='Verification code' />
    </Example>
    <Example
      title='Numbers'
      description='Whole numbers and an amount of money'
      hint='The arrow keys step the value up and down.'
      docs='numberfield'
    >
      <div className={field}>
        <NumberField label='Seats' defaultValue={5} minValue={1} />
      </div>
      <div className={field}>
        <NumberField
          label='Budget'
          defaultValue={12000}
          minValue={0}
          step={500}
          formatOptions={{ style: 'currency', currency: 'USD' }}
        />
      </div>
    </Example>
    <Example
      title='Search'
      description='A search field'
      hint='Enter searches, and Escape clears the text.'
      docs='searchfield'
    >
      <Search />
    </Example>
    <Example
      title='Code'
      description='A file with its name, line numbers and a copy button'
      docs='codeblock'
    >
      <CodeBlock
        className='w-full max-w-lg'
        title='install.sh'
        language='sh'
        code={'npm install @skonkwerks/patina\nnpm run dev'}
        hasLineNumbers
      />
    </Example>
    <Example
      title='Tokens'
      docs='tokenfield'
      description='Tags typed into a field'
    >
      <div className='w-96'>
        <TokenField
          label='Tags'
          description='Type a tag, then a comma.'
          defaultValue={startingTags()}
        >
          {(segment) => <Token>{segment.text}</Token>}
        </TokenField>
      </div>
    </Example>
    <Example
      title='Keys'
      description='Keyboard shortcuts in a sentence'
      docs='keyboard'
    >
      <SearchHint />
    </Example>
  </GalleryPage>
);
TextPage.displayName = 'TextPage';

export default TextPage;
