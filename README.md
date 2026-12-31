# samoyed130-zen.github.io

個人サイト（https://samoyed130-zen.github.io/ ）のリポジトリです。2026-12-31に公開しました。変更はブランチで作り、Pull Requestの検査に通してからmainに反映します。

## 開発環境

Node.js 24系を用意し、リポジトリのルートで `npm install` を実行します。

- `npm run dev` で開発サーバーを起動します。停止は Ctrl+C です。
- `npm run check` で型を検査します。
- `npm run build` で型検査後に静的サイトを `dist/` に出力します。
- `npm run build:release` で、仮の文章が残っていないかも確かめてビルドします（公開用）。
- `npm run preview` でビルド結果を確認します。
- `npm test` でビルド結果を検査します。先にビルドが必要で、手元ではMicrosoft Edgeを使います。
- `npm run test:performance` で性能を検査します（1〜2分）。

## 文書と正本

| 文書 | 正本とする内容 | 状態 |
|---|---|---|
| [vision.md](docs/product/vision.md) | 目的、ペルソナ、コンセプト、成功指標 | 承認済み |
| [scope.md](docs/product/scope.md) | MVPの範囲、掲載作品、確定事項と仮定 | 承認済み |
| [user-stories.md](docs/product/user-stories.md) | ユーザーストーリー、ジャーニー | 承認済み |
| [requirements.md](docs/product/requirements.md) | 機能要件、非機能要件 | 承認済み |
| [acceptance-criteria.md](docs/planning/acceptance-criteria.md) | 受入基準 | 承認済み |
| [sitemap.md](docs/specifications/sitemap.md) | URL、ナビゲーション | 承認済み |
| [page-specifications.md](docs/specifications/page-specifications.md) | 各ページの内容、操作、状態 | 承認済み |
| [content-model.md](docs/specifications/content-model.md) | コンテンツの項目と検証規則 | 承認済み |
| [design-system.md](docs/specifications/design-system.md) | 色、文字、余白、部品 | 承認済み |
| [content-guidelines.md](docs/operations/content-guidelines.md) | 公開ルール、書き方 | 承認済み |
| [technical-design.md](docs/architecture/technical-design.md) | 構成、データ、部品、テスト設計 | 承認済み |
| [directory-structure.md](docs/architecture/directory-structure.md) | ディレクトリ構成 | 承認済み |
| [deployment.md](docs/architecture/deployment.md) | ビルド、公開、復元 | 承認済み |
| [security.md](docs/architecture/security.md) | セキュリティ、プライバシーの対策 | 承認済み |
| [adr/](docs/architecture/adr/) | 技術的な意思決定と理由 | 承認済み |
| [roadmap.md](docs/planning/roadmap.md) | 段階、承認の区切り、リスク | 承認済み |
| [tasks.md](docs/planning/tasks.md) | 実装タスク、依存、完了条件 | 承認済み |
| [test-plan.md](docs/planning/test-plan.md) | テストの方法と時期 | 承認済み |
| [maintenance.md](docs/operations/maintenance.md) | 公開後の運用 | 承認済み |
| [ai-workflow.md](docs/operations/ai-workflow.md) | AIとの分担、進め方 | 承認済み |

同じ内容を複数の文書に書かず、IDで参照します。進み具合は [tasks.md](docs/planning/tasks.md) を参照してください。

## ID体系

`US-`（ストーリー）→ `REQ-F-` / `REQ-N-`（要求）→ `AC-`（受入基準）→ `SPEC-` → `TASK-` → `TEST-`

番号は再利用しません。廃止した項目は削除せず「廃止」と記します。
