import { getCollection } from 'astro:content';

export async function getProfile() {
  const entries = await getCollection('profile');
  if (entries.length !== 1 || entries[0].id !== 'profile') {
    throw new Error('profile は同名の項目が1件必要です');
  }
  return entries[0].data;
}
