import { CodeBlock } from '@skonkwerks/patina';

const code = `{
  "name": "orders",
  "private": true,
  "type": "module"
}`;

const PackageFile = () => (
  <CodeBlock
    className='w-full max-w-lg'
    title='package.json'
    language='json'
    code={code}
  />
);
PackageFile.displayName = 'PackageFile';

export default PackageFile;
