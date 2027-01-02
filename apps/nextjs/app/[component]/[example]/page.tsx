import { docs } from '../../../src/docs';
import { Example } from '../../../src/examples';

export const dynamicParams = false;
export const generateStaticParams = () =>
  docs.flatMap(({ slug, examples }) =>
    examples
      .filter(({ frame }) => frame !== undefined)
      .map(({ file }) => ({ component: slug, example: file })),
  );

/** An example that takes the whole window, for its frame on the component's page. */
const ExamplePage = async ({
  params,
}: {
  params: Promise<{ component: string; example: string }>;
}) => {
  const { component, example } = await params;
  return (
    <div className='h-dvh'>
      <Example slug={component} file={example} />
    </div>
  );
};
ExamplePage.displayName = 'ExamplePage';

export default ExamplePage;
