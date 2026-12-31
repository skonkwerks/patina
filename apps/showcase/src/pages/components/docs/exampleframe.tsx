/** An example in a window of its own, for one that takes the whole window. */
export const ExampleFrame = ({
  slug,
  file,
  title,
  height,
  width,
}: {
  slug: string;
  file: string;
  title: string;
  height: number;
  width?: number | undefined;
}) => (
  <iframe
    src={`/examples/${slug}/${file}`}
    title={`${title}, example`}
    loading='lazy'
    className='border-surface-border block w-full max-w-full rounded-md border'
    style={{ height, width }}
  />
);
ExampleFrame.displayName = 'ExampleFrame';
