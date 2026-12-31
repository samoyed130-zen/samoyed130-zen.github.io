# ディレクトリ構成（SPEC-T-10）

関連要求: REQ-F-10, REQ-N-09

```text
.github/
  workflows/
    ci.yml               検査と公開
    links.yml            外部リンクの定期検査
  dependabot.yml         依存の更新通知
docs/                    仕様と設計
public/                  加工せず配信するもの（robots.txt）
src/
  content/
    works/
      rebound/           index.md と画像
      pulsar/
      hanabee/
    profile.yaml
  assets/                プロフィール画像、アイコン、共通OGP画像
  components/            画面の部品
  layouts/               BaseLayout
  lib/                   作品の取得、画像の変換
  i18n/                  画面の固定文言
  pages/                 URLに対応するページ
  styles/                色や余白の定義、全体のCSS
  content.config.ts      コンテンツの検証規則
tests/                   自動テスト
astro.config.mjs
package.json / package-lock.json / tsconfig.json
```

**普段の更新で触るのは `src/content/` だけ**とする。

見られて困る下書きは、このリポジトリの外に置く（SPEC-O-02）。
