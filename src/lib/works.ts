import { getCollection } from 'astro:content';

export async function getPublishedWorks() {
  const works = await getCollection('works');
  const orders = new Map<number, string>();
  for (const { id, data } of works) {
    if (orders.has(data.order)) {
      throw new Error(`order ${data.order} が重複しています（${orders.get(data.order)}、${id}）`);
    }
    orders.set(data.order, id);

    // image() の画像寸法はコレクション取得後に解決される。
    for (const { src } of [data.cover, ...(data.gallery ?? [])]) {
      if (!(Math.max(src.width, src.height) >= 960)) {
        throw new Error(`${id} の作品画像は長辺960px以上が必要です（${src.src}）`);
      }
    }
  }
  return works.filter(work => work.data.published).sort((a, b) => a.data.order - b.data.order);
}
