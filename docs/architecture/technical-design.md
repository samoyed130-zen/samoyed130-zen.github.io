# 技術設計

## 構成（SPEC-T-01）

関連要求: REQ-N-01, REQ-N-06

```text
Markdown / YAML / 画像 → 検証 → Astroでビルド → 静的なHTML・CSS・画像 → GitHub Pages
```

サーバー処理、データベース、外部APIは使わない。閲覧者のブラウザで動くJavaScriptも配信しない。

| 技術 | 版 | 用途 | 決定 |
|---|---|---|---|
| Astro | 7系 | 静的サイト生成 | [ADR-0001](adr/0001-astro.md) |
| TypeScript | 6系 | 型検査。7系は `@astrojs/check` 0.9の対応範囲外 | ADR-0001 |
| `@astrojs/sitemap`、`@astrojs/check` | 現行版 | サイトマップ、型検査 | ADR-0001 |
| GitHub Pages | - | 配信 | [ADR-0002](adr/0002-github-pages.md) |
| sharp | 0.35系 | 共有画像の余白を作品の色で埋める変換と、画像の位置情報の検査。Astroも内部で使っている | SPEC-T-05 |
| yaml | 2系 | 自動検査で作品データを読む（開発時だけ） | SPEC-T-08 |
| 素のCSS | - | 見た目 | [ADR-0003](adr/0003-css-and-no-client-js.md) |
| Playwright、axe、Lighthouse CI、lychee | 現行版 | 検査 | [ADR-0004](adr/0004-testing-tools.md) |
| Node.js | 24系 | ビルド環境 | ADR-0001 |

## データ（SPEC-T-02）

関連要求: REQ-F-03, REQ-F-10, REQ-F-11

項目の正本は [content-model.md](../specifications/content-model.md)。Astroのコンテンツコレクションで読み込み、`src/content.config.ts` のスキーマで検証する。

| コレクション | 読み込み元 | 方式 |
|---|---|---|
| `works` | `src/content/works/<slug>/index.md` | `glob` |
| `profile` | `src/content/profile.yaml` | `file`（1件） |

- 日付、URL、文字数、件数はスキーマで検証する。
- `order` の重複のように複数ファイルにまたがる規則は、読み込み処理で検証する。
- ページは `getPublishedWorks()` だけを通して作品を取得する。`published: true` への絞り込みと並べ替えを、ここに集約する。

## ページと部品（SPEC-T-03）

関連要求: REQ-F-02, REQ-F-08, REQ-N-10

- `BaseLayout` が、言語、title、description、canonical、OGP、ヘッダー、フッターを受け持つ。
- 部品は [design-system.md](../specifications/design-system.md) の名前に合わせる。部品はデータを自分で取得せず、ページから受け取る。
- 画面の固定文言は `src/i18n/ja.ts` に集める。英語版を作るときは `en.ts` と `/en/` のページを足す。
- URLは `trailingSlash: 'always'` と `build.format: 'directory'` で統一する。

## 画像（SPEC-T-05）

関連要求: REQ-N-01, REQ-N-05, REQ-N-07

- 画像は `src/` に置き、Astroの画像機能で画面幅ごとの大きさとWebPを作る。最初に見える画像以外は遅延読み込みにする。
- OGP画像は作品画像からビルド時に1200×630pxで作る。切り抜かず、余白は背景色で埋める。Astroの標準の変換は拡大と余白の色に対応しないため、`src/lib/image-service.ts` で補う。
- 変換でメタデータが消えることは公式文書で確認できていない。出力画像に位置情報がないことを検査で保証する。

## Astro 7の注意点（SPEC-T-06）

関連要求: REQ-N-09

- インライン要素の間の改行が空白にならない。必要な空白は `{" "}` で明示する。
- HTMLの入れ子の誤りは自動修正されないため、正しい構造で書く。

## 仮の文章の扱い（SPEC-T-07）

関連要求: REQ-F-11

運営者の確認が必要な文章には `[要確認]` を付ける。手元のプレビューでは表示し、公開用のビルドでは1つでも残っていれば失敗させる。

## テスト設計（SPEC-T-08）

合格条件の正本は [acceptance-criteria.md](../planning/acceptance-criteria.md)。個別のテスト項目はPhase 5の `test-plan.md` で定める。関連要求: REQ-N-02, REQ-N-03, REQ-N-04, REQ-N-11, REQ-N-13

| 種類 | 内容 | 時期 |
|---|---|---|
| 型とデータ | `astro check`、スキーマ、`[要確認]` の残り | 変更のたび |
| 出力 | 必須リンク、メタ情報、非公開作品の混入、第三者への通信、画像の位置情報 | 変更のたび |
| 画面 | 5種類の幅、ライトとダーク、キーボード操作、axe | 変更のたび |
| 性能 | Lighthouse CI（3回の中央値） | 変更のたび |
| 内部リンク | lychee（オフライン） | 変更のたび |
| 外部リンク、既存サイトの稼働 | lychee、HTTP応答 | 週1回と公開後 |
| 人による確認 | 実機、読み上げ、文章、賞の伝わり方 | 初回公開前、大きな変更時 |

外部リンク切れは公開を止めず、通知だけにする。相手側の一時的な障害で更新できなくなるのを防ぐためである。
