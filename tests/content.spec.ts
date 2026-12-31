import { expect, test } from '@playwright/test';
import { execFile } from 'node:child_process';
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { stripVTControlCharacters } from 'node:util';
import { parse, stringify } from 'yaml';
import { files, works } from '../scripts/test-site';

const sourceWork = 'src/content/works/hanabee/index.md';
const astro = resolve('node_modules/astro/bin/astro.mjs');
const results = resolve('test-results');

function run(cwd: string, script: string, ...args: string[]) {
  return new Promise<{ code: number | string; output: string }>(resolveRun => {
    execFile(process.execPath, [script, ...args], {
      cwd,
      env: { ...process.env, ASTRO_TELEMETRY_DISABLED: '1', FORCE_COLOR: '0' },
      timeout: 90_000,
    }, (error, stdout, stderr) => {
      resolveRun({ code: error?.code ?? (error ? 'terminated' : 0), output: stripVTControlCharacters(stdout + stderr) });
    });
  });
}

async function withProject(runTest: (root: string) => Promise<void>) {
  await mkdir(results, { recursive: true });
  const root = await mkdtemp(join(results, 'content-'));
  try {
    const inputs = ['src', 'public', 'astro.config.mjs', 'tsconfig.json', 'package.json', 'scripts/check-content.mjs'];
    await Promise.all(inputs.map(input => cp(input, join(root, input), { recursive: true })));
    await runTest(root);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
}

async function readWork(root: string) {
  const markdown = await readFile(join(root, sourceWork), 'utf8');
  const [, frontmatter, body] = markdown.split(/^---[^\S\r\n]*\r?$/m, 3);
  return { data: parse(frontmatter), body };
}

function markdown(data: object, body: string) {
  return `---\n${stringify(data)}---\n${body}`;
}

test('TEST-03 正常なデータを読み込み、必須項目の欠落を項目名付きで拒否する', async () => {
  test.setTimeout(180_000);
  const fields = [
    'title', 'tagline', 'category', 'order', 'published', 'releasedAt',
    'theme', 'tech', 'platform', 'play', 'cover', 'credits',
  ];
  await withProject(async root => {
    const result = await run(root, astro, 'sync');
    expect(result.code, result.output).toBe(0);
  });

  // 一時プロジェクトを共有せず、同時起動数を3に制限する。
  for (let start = 0; start < fields.length; start += 3) {
    const batch = await Promise.allSettled(fields.slice(start, start + 3).map(field => withProject(async root => {
      const { data, body } = await readWork(root);
      expect(data).toHaveProperty(field);
      delete data[field];
      await writeFile(join(root, sourceWork), markdown(data, body));
      const result = await run(root, astro, 'sync');
      expect(result.code, result.output).toBe(1);
      expect(result.output).toContain('[InvalidContentEntryDataError]');
      expect(result.output.replaceAll('**', '')).toMatch(new RegExp(`^\\s*${field}:\\s`, 'm'));
    })));
    for (const result of batch) if (result.status === 'rejected') throw result.reason;
  }
});

test('TEST-11 非公開作品の名前、slug、画像が出力されない', async () => {
  test.setTimeout(180_000);
  await withProject(async root => {
    const { data, body } = await readWork(root);
    const title = 'Unpublished Fixture 91cf';
    const slug = 'unpublished-fixture-91cf';
    const image = 'private-cover-91cf.png';
    const folder = join(root, 'src/content/works', slug);
    await mkdir(folder);
    await cp(join(root, 'src/content/works/hanabee', data.cover.src), join(folder, image));
    const order = Math.max(...(await works()).map(work => work.order)) + 1;
    Object.assign(data, { title, order, published: false, cover: { ...data.cover, src: './' + image } });
    await writeFile(join(folder, 'index.md'), markdown(data, body));

    const result = await run(root, astro, 'build');
    expect(result.code, result.output).toBe(0);
    const output = join(root, 'dist');
    const artifacts = await files(output);
    expect(artifacts).toContain(join(output, 'index.html'));
    expect(artifacts).toContain(join(output, 'sitemap-index.xml'));
    for (const file of artifacts) {
      const relativePath = file.slice(output.length + 1);
      const text = /\.(html|xml)$/i.test(relativePath) ? await readFile(file, 'utf8') : '';
      for (const token of [title, slug, image, image.replace(/\.png$/, '')]) {
        expect(relativePath).not.toContain(token);
        expect(text, relativePath).not.toContain(token);
      }
    }
  });
});

test('公開前の検査が追加した要確認マーカーを拒否する', async () => {
  await withProject(async root => {
    const original = await readFile(join(root, sourceWork), 'utf8');
    const line = original.split('\n').length + 1;
    await writeFile(join(root, sourceWork), original + '\n[要確認]\n');
    const result = await run(root, 'scripts/check-content.mjs');
    expect(result.code, result.output).toBe(1);
    expect(result.output.replaceAll('\\', '/')).toContain(`${sourceWork}:${line} [要確認]`);
  });
});
