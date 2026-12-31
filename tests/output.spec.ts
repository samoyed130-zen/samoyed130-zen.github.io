import { expect, test } from '@playwright/test';
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';
import { parse } from 'yaml';
import { files, htmlFiles, htmlPath, notFoundPath, site, works } from '../scripts/test-site';

test('TEST-02 作品一覧と公開作品が一致する', async ({ page, request }) => {
  const expected = (await works()).filter(work => work.published).map(work => `/works/${work.slug}/`);
  expect((await page.goto('/works/'))?.status()).toBe(200);
  const links = await page.locator('main a[href]').evaluateAll(anchors => anchors.map(anchor => (anchor as HTMLAnchorElement).href));
  const paths = links.map(link => new URL(link))
    .filter(url => [new URL(page.url()).origin, site.origin].includes(url.origin))
    .map(url => url.pathname)
    .filter(path => path.startsWith('/works/') && path !== '/works/');
  expect([...new Set(paths)].sort())
    .toEqual(expected.sort());
  for (const path of expected) expect((await request.get(path)).status(), path).toBe(200);
});

test('TEST-08 全ページからプロフィールの3サービスに移動できる', async ({ page }) => {
  const { profile } = parse(await readFile('src/content/profile.yaml', 'utf8'));
  const urls: string[] = profile.links.map((link: { url: string }) => link.url);
  expect(new Set(urls).size).toBe(3);
  for (const file of await htmlFiles()) {
    await page.goto(htmlPath(file) === '/404.html' ? notFoundPath : htmlPath(file));
    const links = await page.locator('a[href]').evaluateAll(anchors => anchors.map(anchor => (anchor as HTMLAnchorElement).href));
    expect(links, file).toEqual(expect.arrayContaining(urls));
  }
});

test('TEST-09 賞ごとの説明文と公式結果リンクがある', async ({ page }) => {
  for (const work of (await works()).filter(work => work.published && work.awards?.length)) {
    expect((await page.goto(`/works/${work.slug}/`))?.status()).toBe(200);
    for (const award of work.awards!) {
      const card = page.locator('.award-card')
        .filter({ has: page.getByRole('heading', { name: award.contest, exact: true }) })
        .filter({ has: page.getByText(award.name, { exact: true }) });
      await expect(card.getByText(award.description, { exact: true })).toBeVisible();
      await expect(card.getByRole('link', { name: '公式結果' })).toHaveAttribute('href', award.url);
    }
  }
});

test('TEST-12 存在しないURLは404と本文の案内を返す', async ({ page }) => {
  expect((await page.goto(notFoundPath))?.status()).toBe(404);
  const main = page.getByRole('main');
  await expect(main.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/');
  await expect(main.getByRole('link', { name: 'Works' })).toHaveAttribute('href', '/works/');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
  await expect(page.locator('link[rel="canonical"], meta[property^="og:"]')).toHaveCount(0);
});

test('TEST-25 メタ情報、OGP画像とサイトマップが正しい', async ({ page }) => {
  const titles = new Set<string>();
  const descriptions = new Set<string>();
  const canonicals = new Set<string>();
  for (const file of await htmlFiles()) {
    const route = htmlPath(file);
    if (route === '/404.html') continue;
    expect((await page.goto(route))?.status()).toBe(200);
    const title = await page.title();
    const description = await page.locator('meta[name="description"]').getAttribute('content');
    const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
    expect(title.trim()).toBeTruthy();
    expect(description?.trim()).toBeTruthy();
    expect(canonical).toBe(new URL(route, site).href);
    expect(titles.has(title), file).toBe(false);
    expect(descriptions.has(description!), file).toBe(false);
    expect(canonicals.has(canonical!), file).toBe(false);
    titles.add(title);
    descriptions.add(description!);
    canonicals.add(canonical!);

    const image = new URL((await page.locator('meta[property="og:image"]').getAttribute('content'))!);
    expect(image.origin).toBe(site.origin);
    const { width, height, format } = await sharp(join('dist', decodeURIComponent(image.pathname))).metadata();
    expect({ width, height, format }, image.href).toEqual({ width: 1200, height: 630, format: 'jpeg' });
  }

  async function locations(file: string, element: 'sitemap' | 'url') {
    const xml = await readFile(file, 'utf8');
    return page.evaluate(({ xml, element }) => {
      const document = new DOMParser().parseFromString(xml, 'application/xml');
      if (document.querySelector('parsererror')) throw new Error('サイトマップXMLが不正です');
      return Array.from(document.querySelectorAll(`${element} > loc`), loc => loc.textContent!.trim());
    }, { xml, element });
  }

  const urls = [];
  for (const location of await locations('dist/sitemap-index.xml', 'sitemap')) {
    const sitemap = new URL(location);
    expect(sitemap.origin).toBe(site.origin);
    urls.push(...await locations(join('dist', decodeURIComponent(sitemap.pathname)), 'url'));
  }
  expect(urls.sort()).toEqual([...canonicals].sort());
});

test('TEST-31 内部リンク、画像、アンカーが出力に存在する', async ({ page }) => {
  const output = new Set((await files('dist')).map(file => '/' + file.slice('dist/'.length).replaceAll('\\', '/')));
  const documents = new Map<string, { ids: string[]; links: string[] }>();
  for (const file of await htmlFiles()) {
    await page.setContent(await readFile(file, 'utf8'));
    documents.set(htmlPath(file), await page.evaluate(() => ({
      ids: Array.from(document.querySelectorAll('[id], a[name]'), node => node.id || node.getAttribute('name')!),
      links: [
        ...Array.from(document.querySelectorAll('a[href], link[href], img[src], source[src], meta[property="og:image"]'),
          node => node.getAttribute('href') ?? node.getAttribute('src') ?? node.getAttribute('content')!),
        ...Array.from(document.querySelectorAll('img[srcset], source[srcset]'),
          node => node.getAttribute('srcset')!.split(',').map(candidate => candidate.trim().split(/\s+/)[0])).flat(),
      ],
    })));
  }

  for (const [route, { links }] of documents) {
    for (const link of links) {
      const target = new URL(link, new URL(route, site));
      if (target.origin !== site.origin) continue;
      // 同じホスト上の別リポジトリが公開するサイト。
      if (/^https?:\/\//i.test(link) && /^\/(portfolio|pulsar|Hanabee)(\/|$)/.test(target.pathname)) continue;
      const path = decodeURIComponent(target.pathname);
      const directory = path.endsWith('/') ? path : path + '/';
      expect(output.has(path) || output.has(directory + 'index.html'), `${route} → ${link}`).toBe(true);
      const document = documents.get(path.replace(/\/index\.html$/, '/')) ?? documents.get(directory);
      if (target.hash && document) expect(document.ids, `${route} → ${link}`).toContain(decodeURIComponent(target.hash.slice(1)));
    }
  }
});

test('SPEC-S-10 別サイトと重なる最上位パスがない', async () => {
  const entries = (await readdir('dist')).map(name => name.toLowerCase());
  for (const name of ['portfolio', 'pulsar', 'hanabee']) expect(entries).not.toContain(name);
});
