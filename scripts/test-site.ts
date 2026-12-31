import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { parse } from 'yaml';
import config from '../astro.config.mjs';

if (!config.site) throw new Error('astro.config.mjs に site が必要です');
export const site = new URL(config.site);
export const notFoundPath = '/__missing-test-page__/';

export async function files(root: string) {
  const entries = await readdir(root, { recursive: true, withFileTypes: true });
  return entries.filter(entry => entry.isFile()).map(entry => join(entry.parentPath, entry.name));
}

export function htmlPath(file: string) {
  return '/' + file.slice('dist/'.length).replaceAll('\\', '/').replace(/(^|\/)index\.html$/, '$1');
}

export async function htmlFiles() {
  return (await files('dist')).filter(file => file.endsWith('.html'));
}

export async function works() {
  const root = 'src/content/works';
  const directories = await readdir(root, { withFileTypes: true });
  return Promise.all(directories.filter(entry => entry.isDirectory()).map(async ({ name: slug }) => {
    const text = await readFile(join(root, slug, 'index.md'), 'utf8');
    const frontmatter = text.split(/^---\s*$/m)[1];
    const data = parse(frontmatter) as {
      published: boolean;
      order: number;
      awards?: { contest: string; name: string; description: string; url: string }[];
    };
    return { slug, ...data };
  }));
}
