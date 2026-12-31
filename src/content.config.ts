import { defineCollection } from 'astro:content';
import { readDate } from './lib/read-date.mjs';
import { file, glob, type Loader } from 'astro/loaders';
import { z } from 'astro/zod';

const withoutMarker = (value: string) => value.replace(/\[要確認\]\s*/gu, '');
const text = z.string().refine(value => withoutMarker(value).trim().length > 0, '入力が必要です');
const limited = (max: number) => text.refine(
  value => Array.from(withoutMarker(value)).length <= max, `${max}字以内で入力してください`,
);
const url = z.httpUrl();
const list = z.array(text).min(1);
// YAML が引用符なしの日付を Date に変換すると、存在しない日が翌月に繰り越される。
// スキーマには変換前の表記を渡し、引用符付きの場合と同じ規則で検証する。
function withDate(loader: Loader, key: 'releasedAt'): Loader {
  return {
    ...loader,
    load(context) {
      return loader.load({
        ...context,
        async parseData(entry) {
          if (entry.data[key] instanceof Date && entry.filePath) {
            const value = await readDate(entry.filePath, key);
            return context.parseData({ ...entry, data: { ...entry.data, [key]: value } });
          }
          return context.parseData(entry);
        },
      });
    },
  };
}

const date = z.iso.date();

function luminance(hex: string) {
  const channel = (offset: number) => {
    const value = parseInt(hex.slice(offset, offset + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
}

function contrast(a: string, b: string) {
  const x = luminance(a);
  const y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

const color = z.string().regex(/^#[0-9a-f]{6}$/i, '#RRGGBB で入力してください');
const theme = z.strictObject({ ground: color, accent: color })
  .refine(t => contrast(t.ground, '#FFFFFF') >= 4.5, '地の色と白のコントラスト比は4.5以上必要です')
  .refine(t => contrast(t.ground, t.accent) >= 4.5, '地の色と差し色のコントラスト比は4.5以上必要です')
  .refine(t => contrast(t.accent, '#111112') >= 4.5, 'ボタンと文字のコントラスト比は4.5以上必要です');

const works = defineCollection({
  loader: withDate(glob({ base: './src/content/works', pattern: '*/index.md' }), 'releasedAt'),
  schema: ({ image }) => {
    const picture = z.strictObject({ src: image(), alt: text });
    return z.strictObject({
      title: text,
      tagline: limited(40).regex(/^[^\r\n]+$/),
      category: z.enum(['game', 'web', 'cg', 'music', 'tool']),
      order: z.int(),
      published: z.boolean(),
      releasedAt: date,
      theme,
      tech: list,
      platform: text,
      play: z.strictObject({ label: text, url }),
      cover: picture,
      gallery: z.array(picture.extend({ caption: text })).optional(),
      articles: z.array(z.strictObject({ title: text, url })).optional(),
      sourceUrl: url.optional(),
      awards: z.array(z.strictObject({ contest: text, name: text, description: text, url })).optional(),
      credits: z.array(text),
    });
  },
});

const profile = defineCollection({
  loader: file('./src/content/profile.yaml'),
  schema: ({ image }) => z.strictObject({
    displayName: text,
    intro: limited(80),
    avatar: z.strictObject({ src: image(), alt: text, credit: text }),
    interests: list,
    tools: list,
    links: z.array(z.strictObject({ name: text, url, primary: z.boolean() }))
      .refine(links => links.filter(link => link.primary).length === 1, '主な窓口は1件だけ指定してください'),
  }),
});

export const collections = { works, profile };
