import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import sharp from 'sharp';
import { files, htmlFiles, htmlPath, notFoundPath } from '../scripts/test-site';

test('TEST-27 全ページで外部通信、Cookie、CSP違反、スクリプトがない', async ({ context, page }) => {
  const external: string[] = [];
  const violations: string[] = [];
  context.on('request', request => {
    const url = new URL(request.url());
    if (url.hostname !== 'localhost') external.push(url.href);
  });
  page.on('console', message => {
    if (/content security policy|\bCSP\b/i.test(message.text())) violations.push(message.text());
  });
  await page.exposeFunction('recordPolicyViolation', (detail: string) => violations.push(detail));
  await page.addInitScript(() => {
    const record = Reflect.get(window, 'recordPolicyViolation') as (detail: string) => void;
    document.addEventListener('securitypolicyviolation', event => {
      record(`${event.effectiveDirective}: ${event.blockedURI}`);
    });
  });

  for (const file of await htmlFiles()) {
    const route = htmlPath(file);
    const is404 = route === '/404.html';
    expect((await page.goto(is404 ? notFoundPath : route, { waitUntil: 'networkidle' }))?.status())
      .toBe(is404 ? 404 : 200);
    const policy = page.locator('meta[http-equiv="Content-Security-Policy" i]');
    await expect(policy).toHaveAttribute('content', /\S/);
    await expect(page.locator('script')).toHaveCount(0);
    expect(await context.cookies(), route).toEqual([]);
    expect(await page.evaluate(() => document.cookie), route).toBe('');
    expect(external, route).toEqual([]);
    expect(violations, route).toEqual([]);
  }
});

function hasGpsIfd(exif: Buffer) {
  const tiff = exif.subarray(exif.subarray(0, 6).equals(Buffer.from('Exif\0\0')) ? 6 : 0);
  const byteOrder = tiff.toString('ascii', 0, 2);
  if (byteOrder !== 'II' && byteOrder !== 'MM') throw new Error('EXIFのバイト順が不正です');
  const u16 = (offset: number) => byteOrder === 'II' ? tiff.readUInt16LE(offset) : tiff.readUInt16BE(offset);
  const u32 = (offset: number) => byteOrder === 'II' ? tiff.readUInt32LE(offset) : tiff.readUInt32BE(offset);
  if (u16(2) !== 42) throw new Error('EXIFのTIFFヘッダーが不正です');

  const visited = new Set<number>();
  for (let ifd = u32(4); ifd !== 0; ) {
    if (visited.has(ifd)) throw new Error('EXIFのIFDが循環しています');
    visited.add(ifd);
    const count = u16(ifd);
    for (let i = 0; i < count; i++) {
      if (u16(ifd + 2 + i * 12) === 0x8825) return true;
    }
    ifd = u32(ifd + 2 + count * 12);
  }
  return false;
}

test('TEST-27 元画像と出力画像にGPS情報がない', async () => {
  const images = (await Promise.all([files('src'), files('dist')])).flat()
    .filter(file => /\.(png|jpe?g|webp|avif|gif|tiff?|heic|heif|svg|bmp|ico|jxl|jp2)$/i.test(file));
  expect(images.length).toBeGreaterThan(0);
  for (const file of images) {
    const { exif, xmp } = await sharp(file).metadata();
    const xmpText = xmp?.toString('utf8') ??
      (file.toLowerCase().endsWith('.svg') ? await readFile(file, 'utf8') : '');
    expect(exif && hasGpsIfd(exif), file).toBeFalsy();
    const gpsProperty = /<\s*(?:[\w.-]+:)?GPS[A-Z\d]+(?=[\s/>])|\s(?:[\w.-]+:)?GPS[A-Z\d]+\s*=/i;
    expect(xmpText, file).not.toMatch(gpsProperty);
  }
});
