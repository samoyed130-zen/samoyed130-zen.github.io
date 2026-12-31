import { readdir, readFile, stat } from 'node:fs/promises';
import { join } from 'node:path';

for (const entry of await readdir('src', { recursive: true, withFileTypes: true })) {
  if (!entry.isFile()) continue;
  const path = join(entry.parentPath, entry.name);
  if (/\.(md|ya?ml|astro|ts)$/i.test(path)) {
    const lines = (await readFile(path, 'utf8')).split(/\r\n?|\n/);
    lines.forEach((line, index) => {
      if (line.includes('[要確認]')) {
        console.error(`${path}:${index + 1} [要確認]`);
        process.exitCode = 1;
      }
    });
  } else if (/\.(png|jpe?g|webp|gif|svg|avif|tiff?|bmp|ico|heic)$/i.test(path)) {
    if ((await stat(path)).size > 5 * 1024 * 1024) {
      console.error(`${path} 画像が5MBを超えています`);
      process.exitCode = 1;
    }
  }
}
