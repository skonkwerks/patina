import { readdirSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

const MEDIA = path.join(process.cwd(), '../showcase/public/media');

export const dynamic = 'force-static';
export const dynamicParams = false;
export const generateStaticParams = () =>
  readdirSync(MEDIA, { recursive: true, encoding: 'utf8' })
    .filter((file) => file.endsWith('.svg'))
    .map((file) => ({ path: file.split(path.sep) }));

/**
 * The showcase's pictures, which its examples show, each a static file of the build. A link to their
 * folder from `public/` would do on a computer, but Vercel cannot pack one.
 */
export const GET = async (
  _request: Request,
  { params }: { params: Promise<{ path: string[] }> },
) => {
  const file = await readFile(path.join(MEDIA, ...(await params).path));
  return new Response(new Uint8Array(file), {
    headers: { 'Content-Type': 'image/svg+xml' },
  });
};
