import { readdirSync } from 'node:fs';
import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// 作品を足したときも自動で対象に入るよう、ビルド結果からページを集める。
const PAGES = readdirSync('dist', { recursive: true, encoding: 'utf8' })
  .filter(file => file.endsWith('.html'))
  .map(file => '/' + file.replaceAll('\\', '/').replace(/(^|\/)index\.html$/, '$1'))
  .sort();

const VIEWPORTS = [320, 390, 768, 1280, 1920] as const;
const VIEWPORT_HEIGHT = 900;
const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const COLOR_SCHEMES = ['light', 'dark'] as const;

async function waitForFonts(page: Page) {
  await page.evaluate(() => document.fonts.ready);
}

for (const width of VIEWPORTS) {
  for (const path of PAGES) {
    test(`TEST-22 横はみ出し検査 ${width}px ${path}`, async ({ page }) => {
      await page.setViewportSize({ width, height: VIEWPORT_HEIGHT });
      await page.goto(path);
      await waitForFonts(page);

      const layout = await page.evaluate(() => {
        const doc = document.documentElement;
        const viewportWidth = doc.clientWidth;
        const scrollWidth = doc.scrollWidth;
        const issues: string[] = [];

        // 大きな見出しは overflow-x: clip のため、切れても横スクロールには表れない。
        for (const heading of document.querySelectorAll('.display')) {
          if (heading.scrollWidth > heading.clientWidth + 1 && getComputedStyle(heading).display !== 'inline') {
            issues.push(`"${heading.textContent?.trim()}" が切れている (${heading.scrollWidth} > ${heading.clientWidth})`);
          }
        }

        const elements = document.querySelectorAll('h1, h2, p, a, li, dd');
        for (const el of elements) {
          if (el.classList.contains('skip')) continue;

          const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
          let node = walker.nextNode();
          while (node) {
            const text = node.textContent?.trim() ?? '';
            if (text.length > 0) {
              const range = document.createRange();
              range.selectNodeContents(node);
              const rects = range.getClientRects();
              for (const rect of rects) {
                if (rect.width === 0 || rect.height === 0) continue;
                if (rect.left < -0.5 || rect.right > viewportWidth + 0.5) {
                  const tag = el.tagName.toLowerCase();
                  const cls = el.className ? `.${String(el.className).trim().replace(/\s+/g, '.')}` : '';
                  const snippet = text.slice(0, 30);
                  issues.push(
                    `${tag}${cls} "${snippet}" (left=${rect.left.toFixed(1)}, right=${rect.right.toFixed(1)}, viewport=${viewportWidth})`,
                  );
                  break;
                }
              }
            }
            node = walker.nextNode();
          }
        }

        return { scrollWidth, viewportWidth, issues };
      });

      expect(
        layout.scrollWidth,
        `${path} (${width}px) に横スクロールがあります: scrollWidth=${layout.scrollWidth}, clientWidth=${layout.viewportWidth}`,
      ).toBeLessThanOrEqual(layout.viewportWidth);

      expect(
        layout.issues,
        `${path} (${width}px) で文字が左右からはみ出しています:\n${layout.issues.join('\n')}`,
      ).toEqual([]);
    });
  }
}

for (const colorScheme of COLOR_SCHEMES) {
  for (const path of PAGES) {
    test(`TEST-23 TEST-24 axe検査 ${colorScheme} ${path}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
      await page.goto(path);
      await waitForFonts(page);

      const results = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
      expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
    });
  }
}

test('TEST-23 キーボード操作とフォーカス表示', async ({ page }) => {
  await page.goto('/');
  await waitForFonts(page);

  await page.keyboard.press('Tab');
  const firstFocus = await page.evaluate(() => {
    const el = document.activeElement;
    return {
      isSkip: el?.classList.contains('skip') ?? false,
      text: el?.textContent?.trim() ?? '',
      outlineWidth: el ? Number.parseFloat(getComputedStyle(el).outlineWidth) : 0,
      outlineStyle: el ? getComputedStyle(el).outlineStyle : 'none',
      boxShadow: el ? getComputedStyle(el).boxShadow : 'none',
    };
  });
  expect(firstFocus.isSkip).toBe(true);
  expect(firstFocus.text).toBe('本文へ移動');
  expect(
    (firstFocus.outlineWidth > 0 && firstFocus.outlineStyle !== 'none') ||
      firstFocus.boxShadow !== 'none',
    `本文へ移動リンクにフォーカス枠がありません: ${JSON.stringify(firstFocus)}`,
  ).toBe(true);

  await page.keyboard.press('Enter');
  const mainId = await page.evaluate(() => document.activeElement?.id ?? '');
  expect(mainId).toBe('main');

  // 先頭から全リンクを順に確かめる。
  await page.goto('about:blank');
  await page.goto('/');
  await waitForFonts(page);
  await page.keyboard.press('Tab');
  const hrefs = await page.locator('a[href]:not(.skip)').evaluateAll(links => links.map(link => link.getAttribute('href')));
  const linkCount = hrefs.length;
  const checkedLinks: string[] = [];
  for (let i = 0; i < linkCount; i++) {
    await page.keyboard.press('Tab');
    const info = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el) return null;
      const style = getComputedStyle(el);
      const outlineWidth = Number.parseFloat(style.outlineWidth);
      const hasVisibleFocus =
        (outlineWidth > 0 && style.outlineStyle !== 'none') || style.boxShadow !== 'none';
      return {
        tag: el.tagName.toLowerCase(),
        text: el.textContent?.trim().slice(0, 30) ?? '',
        href: el.getAttribute('href') ?? '',
        hasVisibleFocus,
        outlineWidth,
        outlineStyle: style.outlineStyle,
        boxShadow: style.boxShadow,
      };
    });
    expect(info, `${i + 1}番目のTabでフォーカス要素がありません`).not.toBeNull();
    expect(info!.tag).toBe('a');
    expect(
      info!.hasVisibleFocus,
      `フォーカス枠が見えません: ${JSON.stringify(info)}`,
    ).toBe(true);
    checkedLinks.push(info!.href);
  }
  expect(checkedLinks).toEqual(hrefs);
});

for (const path of PAGES) {
  test(`TEST-23 動きの抑制 ${path}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(path);
    await waitForFonts(page);

    const runningAnimations = await page.evaluate(() =>
      document
        .getAnimations()
        .filter((animation) => animation.playState === 'running')
        .map((animation) => (animation.effect as KeyframeEffect | null)?.getKeyframes() ?? []),
    );
    expect(runningAnimations).toEqual([]);
  });
}
