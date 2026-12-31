import { readFile } from 'node:fs/promises';

/**
 * @param {string} path
 * @param {'releasedAt'} key
 * @returns {Promise<string | undefined>}
 */
export async function readDate(path, key) {
  const source = await readFile(path, 'utf8');
  const field = new RegExp(`^[ \\t]*${key}[ \\t]*:[ \\t]*([^#\\r\\n]+)`, 'm');
  return field.exec(source)?.[1].trim();
}
